// 漫畫櫃 (manhuagui.com / 看漫画) module for Hopeapp — generic comic
// capability (capabilities: ["search", "comic"], manifest comic:true).
// Pure web route, no login, no Cloudflare (live-verified 2026-12-02
// from datacenter IPs). Chapter pages embed a Dean Edwards packer
// script whose dictionary is LZ-string base64; both are public
// algorithms, implemented below in pure JS (the site script itself is
// parsed as data, never executed). Unpacked payload is
// SMH.imgData({files, path, sl:{e,m}}); page images live on
// us.hamreus.com and require a Referer (403 without). comicPages
// returns plain image URLs with the chapter page as referer; no band
// descramble. resolveMedia throws: comics are read, not played.
var SITE = "https://www.manhuagui.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
var IMG_HOST = "https://us.hamreus.com";
var COVER_HOST = "https://cf.mhgui.com";

var CATEGORIES = [
  { id: "all", name: "全部漫画" },
  { id: "lianzai", name: "连载中" },
  { id: "wanjie", name: "已完结" },
  { id: "japan", name: "日本漫画" },
  { id: "china", name: "内地漫画" },
  { id: "korea", name: "韩国漫画" },
  { id: "hongkong", name: "港台漫画" },
  { id: "europe", name: "欧美漫画" },
  { id: "other", name: "其它地区" },
  { id: "shaonian", name: "少年" },
  { id: "shaonv", name: "少女" },
  { id: "qingnian", name: "青年" },
  { id: "ertong", name: "儿童" },
  { id: "rexue", name: "热血" },
  { id: "maoxian", name: "冒险" },
  { id: "mohuan", name: "魔幻" },
  { id: "shengui", name: "神鬼" },
  { id: "gaoxiao", name: "搞笑" },
  { id: "mengxi", name: "萌系" },
  { id: "aiqing", name: "爱情" },
  { id: "kehuan", name: "科幻" },
  { id: "mofa", name: "魔法" },
  { id: "gedou", name: "格斗" },
  { id: "wuxia", name: "武侠" },
  { id: "jizhan", name: "机战" },
  { id: "zhanzheng", name: "战争" },
  { id: "jingji", name: "竞技" },
  { id: "tiyu", name: "体育" },
  { id: "xiaoyuan", name: "校园" },
  { id: "shenghuo", name: "生活" },
  { id: "lizhi", name: "励志" },
  { id: "lishi", name: "历史" },
  { id: "weiniang", name: "伪娘" },
  { id: "zhainan", name: "宅男" },
  { id: "funv", name: "腐女" },
  { id: "danmei", name: "耽美" },
  { id: "baihe", name: "百合" },
  { id: "hougong", name: "后宫" },
  { id: "zhiyu", name: "治愈" },
  { id: "meishi", name: "美食" },
  { id: "tuili", name: "推理" },
  { id: "xuanyi", name: "悬疑" },
  { id: "kongbu", name: "恐怖" },
  { id: "sige", name: "四格" },
  { id: "zhichang", name: "职场" },
  { id: "zhentan", name: "侦探" },
  { id: "shehui", name: "社会" },
  { id: "yinyue", name: "音乐" },
  { id: "wudao", name: "舞蹈" },
  { id: "zazhi", name: "杂志" },
  { id: "heidao", name: "黑道" },
  { id: "tongyong", name: "通用" }
];
var CATEGORY_SET = {};
var CATEGORY_NAMES = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CATEGORY_SET[CATEGORIES[ci].id] = true;
  CATEGORY_NAMES[CATEGORIES[ci].id] = CATEGORIES[ci].name;
}

var SORT_VALUES = { "": "", update: "update", view: "view", rate: "rate" };

function decodeHtml(text) {
  if (!text) {
    return "";
  }
  var value = String(text);
  value = value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  value = value.replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&#43;/g, "+");
  value = value.replace(/&nbsp;/g, " ");
  return value.trim();
}

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function fetchHtml(path, referer) {
  var res = host.fetch({
    url: SITE + path,
    headers: { Referer: referer || (SITE + "/"), "User-Agent": USER_AGENT },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String((res && res.body) || "");
  if (!body || body.indexOf("<") < 0) {
    throw new Error("漫畫櫃沒有返回頁面");
  }
  return body;
}

function isNotFoundPage(html) {
  return html.indexOf("您正访问的页面不存在") >= 0 || html.indexOf("<title>页面不存在</title>") >= 0;
}

function validCategory(category) {
  return !!CATEGORY_SET[String(category)];
}

function categories() {
  return CATEGORIES.slice();
}

function filters(category) {
  return [
    {
      id: "sort",
      name: "排序",
      options: [
        { id: "", name: "最新发布" },
        { id: "update", name: "最新更新" },
        { id: "view", name: "人气最旺" },
        { id: "rate", name: "评分最高" }
      ]
    }
  ];
}

function normSort(filtersArg) {
  var raw = filtersArg ? String(filtersArg.sort || "") : "";
  var value = SORT_VALUES[raw];
  return value === undefined ? "" : value;
}

function coverUrl(comicId, big) {
  return COVER_HOST + "/cpic/" + (big ? "h" : "b") + "/" + comicId + ".jpg";
}

function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var pattern = /<a[^>]*class="bcover"[^>]*href="\/comic\/(\d+)\/"[^>]*title="([^"]*)"[^>]*>([\s\S]{0,300}?)<\/a>/g;
  var match;
  while ((match = pattern.exec(html)) !== null) {
    var id = match[1];
    if (seen[id]) {
      continue;
    }
    seen[id] = true;
    var title = decodeHtml(match[2]);
    var cover = coverUrl(id, false);
    var imgMatch = /<img[^>]*src="([^"]+)"/.exec(match[3] || "");
    if (imgMatch) {
      var src = imgMatch[1];
      if (src.indexOf("//") === 0) {
        src = "https:" + src;
      }
      if (/^https?:\/\//.test(src)) {
        cover = src;
      }
      if (!title) {
        var altMatch = /<img[^>]*alt="([^"]*)"/.exec(match[3] || "");
        title = altMatch ? decodeHtml(altMatch[1]) : "";
      }
    }
    if (!title) {
      title = "漫画" + id;
    }
    items.push({
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: title,
      name: title,
      cover: cover,
      categoryName: category ? (CATEGORY_NAMES[category] || "") : ""
    });
  }
  return items;
}

function pagerHasMore(html, page) {
  var m = /第\s*<strong>(\d+)<\/strong>\s*\/\s*<strong>(\d+)<\/strong>/.exec(html);
  if (m) {
    return page < parseInt(m[2], 10);
  }
  return null;
}

function catalogPage(page, category, filtersArg) {
  if (!validCategory(category)) {
    throw new Error("漫畫櫃沒有分類 " + category);
  }
  var current = page > 0 ? page : 1;
  var sort = normSort(filtersArg);
  var base = String(category) === "all" ? "/list/" : "/list/" + category + "/";
  var path;
  if (!sort) {
    path = current <= 1 ? base : base + "index_p" + current + ".html";
  } else {
    path = current <= 1 ? base + sort + ".html" : base + sort + "_p" + current + ".html";
  }
  var html = fetchHtml(path);
  if (isNotFoundPage(html)) {
    return { items: [], hasMore: false };
  }
  var items = cardsFromHtml(html, String(category));
  var hasMore = pagerHasMore(html, current);
  if (hasMore === null) {
    var nextMarker = sort ? (sort + "_p" + (current + 1) + ".html") : ("index_p" + (current + 1) + ".html");
    hasMore = items.length > 0 && html.indexOf(nextMarker) >= 0;
  }
  return { items: items, hasMore: items.length > 0 && hasMore };
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = page > 0 ? page : 1;
  var encoded = encodeURIComponent(keyword);
  var path = current <= 1 ? "/s/" + encoded + ".html" : "/s/" + encoded + "_p" + current + ".html";
  var html = fetchHtml(path);
  if (isNotFoundPage(html)) {
    return { items: [], hasMore: false };
  }
  var items = cardsFromHtml(html, "");
  var hasMore = items.length > 0 && html.indexOf("_p" + (current + 1) + ".html") >= 0;
  return { items: items, hasMore: hasMore };
}

function chapterNumber(label) {
  var m = /第\s*(\d+(?:\.\d+)?)\s*[话話回卷]/.exec(label || "");
  if (m) {
    return parseFloat(m[1]);
  }
  m = /(\d+(?:\.\d+)?)\s*[话話回]/.exec(label || "");
  if (m) {
    return parseFloat(m[1]);
  }
  m = /^\s*(\d+(?:\.\d+)?)\s*$/.exec(label || "");
  return m ? parseFloat(m[1]) : -1;
}

// Episode-title rule: a chapter title that is purely a chapter
// number ("第3话", "第12回", "Chapter 5", "698話") carries no real
// name, so it is shown as the plain number only ("3", "12", "5",
// "698"). Titles with a real name ("第679回 G-5真漢子",
// "第00话前传") and volumes ("第01卷") are left untouched.
function plainChapterTitle(title) {
  var t = String(title || "").trim();
  var m = /^第\s*(\d+(?:\.\d+)?)\s*[話话章回]$/.exec(t) ||
          /^(\d+(?:\.\d+)?)\s*[話话回]$/.exec(t) ||
          /^Chapter\s+(\d+(?:\.\d+)?)$/i.exec(t);
  if (!m) {
    return t;
  }
  var n = parseFloat(m[1]);
  return isNaN(n) ? t : String(n);
}

function parseChapters(html, albumId) {
  var byId = {};
  var order = [];
  var pattern = new RegExp("<a[^>]*href=\"/comic/" + albumId + "/(\\d+)\\.html\"[^>]*title=\"([^\"]*)\"[^>]*class=\"status[^\"]*\"[^>]*>([\\s\\S]*?)</a>", "g");
  var match;
  while ((match = pattern.exec(html)) !== null) {
    var cid = match[1];
    if (byId[cid]) {
      continue;
    }
    var label = decodeHtml(match[2]);
    if (!label) {
      label = stripTags(match[3]).replace(/\d+p$/, "").trim();
    }
    var entry = {
      cid: cid,
      num: chapterNumber(label),
      isVol: /卷/.test(label),
      label: label,
      docIndex: order.length
    };
    byId[cid] = entry;
    order.push(entry);
  }
  // The site lists chapters newest-first, volumes （单行本） grouped
  // apart from chapters （单话）. Reading order: numbered chapters
  // ascending, then unnumbered extras, then volumes ascending.
  // Ties keep reversed document order (site order is descending).
  order.sort(function (x, y) {
    if (x.isVol !== y.isVol) {
      return x.isVol ? 1 : -1;
    }
    var xn = x.num < 0 ? 999999 : x.num;
    var yn = y.num < 0 ? 999999 : y.num;
    if (xn !== yn) {
      return xn - yn;
    }
    return y.docIndex - x.docIndex;
  });
  var chapters = [];
  order.forEach(function (e, idx) {
    chapters.push({
      id: host.chapterId(albumId, e.cid),
      source: host.source,
      title: e.label ? plainChapterTitle(e.label) : String(idx + 1),
      currentEpisode: idx + 1,
      pageUrl: SITE + "/comic/" + albumId + "/" + e.cid + ".html",
      referer: SITE + "/comic/" + albumId + "/",
      vip: false
    });
  });
  return chapters;
}

function detail(sourceId) {
  var albumId = String(sourceId || "").trim();
  if (!/^\d+$/.test(albumId)) {
    throw new Error("漫畫櫃沒有找到這一部漫畫");
  }
  var html = fetchHtml("/comic/" + albumId + "/");
  if (isNotFoundPage(html)) {
    throw new Error("漫畫櫃沒有找到這一部漫畫");
  }
  var titleMatch = /<div class="book-title"><h1>([^<]+)<\/h1>/.exec(html);
  var title = titleMatch ? decodeHtml(titleMatch[1]) : "";
  if (!title) {
    throw new Error("漫畫櫃沒有找到這一部漫畫");
  }
  var cover = coverUrl(albumId, true);
  var coverMatch = /<p class="hcover"><img[^>]*src="([^"]+)"/.exec(html);
  if (coverMatch) {
    var src = coverMatch[1];
    if (src.indexOf("//") === 0) {
      src = "https:" + src;
    }
    if (/^https?:\/\//.test(src)) {
      cover = src;
    }
  }
  var tags = [];
  function addTag(t) {
    t = decodeHtml(t);
    if (t && tags.indexOf(t) < 0) {
      tags.push(t);
    }
  }
  var genreMatch = /漫画剧情：<\/strong>([\s\S]*?)<\/span>/.exec(html);
  if (genreMatch) {
    var genreRe = /<a[^>]*>([^<]+)<\/a>/g;
    var gm;
    while ((gm = genreRe.exec(genreMatch[1])) !== null) {
      addTag(gm[1]);
    }
  }
  var authorMatch = /漫画作者：<\/strong><a[^>]*>([^<]+)<\/a>/.exec(html);
  if (authorMatch) {
    addTag(authorMatch[1]);
  }
  var regionMatch = /漫画地区：<\/strong><a[^>]*>([^<]+)<\/a>/.exec(html);
  if (regionMatch) {
    addTag(regionMatch[1]);
  }
  var intro = "";
  var introMatch = /id="intro-all"[^>]*>([\s\S]*?)<\/div>/.exec(html) || /id="intro-cut"[^>]*>([\s\S]*?)<\/div>/.exec(html);
  if (introMatch) {
    intro = stripTags(introMatch[1]);
  }
  var chapters = parseChapters(html, albumId);
  var drama = {
    id: host.dramaId(albumId),
    source: host.source,
    sourceId: albumId,
    title: title,
    name: title,
    intro: intro,
    cover: cover,
    tags: tags,
    categoryName: "",
    totalEpisode: chapters.length
  };
  return { drama: drama, chapters: chapters };
}

// ---- LZ-string decompressFromBase64 (public algorithm) ----
var LZ_KEY = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";

function lzDecompressFromBase64(input) {
  if (input == null) {
    return "";
  }
  if (input === "") {
    return null;
  }
  var length = input.length;
  var resetValue = 32;
  function getNextValue(index) {
    return LZ_KEY.indexOf(input.charAt(index));
  }
  var dictionary = [];
  var enlargeIn = 4;
  var dictSize = 4;
  var numBits = 3;
  var entry = "";
  var result = [];
  var i;
  var w;
  var bits;
  var resb;
  var maxpower;
  var power;
  var c;
  var next;
  var data = { val: getNextValue(0), position: resetValue, index: 1 };
  for (i = 0; i < 3; i++) {
    dictionary[i] = i;
  }
  function readBits(count) {
    var value = 0;
    var max = Math.pow(2, count);
    var p = 1;
    while (p !== max) {
      resb = data.val & data.position;
      data.position >>= 1;
      if (data.position === 0) {
        data.position = resetValue;
        data.val = getNextValue(data.index++);
      }
      value |= (resb > 0 ? 1 : 0) * p;
      p <<= 1;
    }
    return value;
  }
  switch (next = readBits(2)) {
    case 0:
      c = String.fromCharCode(readBits(8));
      break;
    case 1:
      c = String.fromCharCode(readBits(16));
      break;
    case 2:
      return "";
  }
  dictionary[3] = c;
  w = c;
  result.push(c);
  while (true) {
    if (data.index > length) {
      return "";
    }
    switch (next = readBits(numBits)) {
      case 0:
        dictionary[dictSize++] = String.fromCharCode(readBits(8));
        next = dictSize - 1;
        enlargeIn--;
        break;
      case 1:
        dictionary[dictSize++] = String.fromCharCode(readBits(16));
        next = dictSize - 1;
        enlargeIn--;
        break;
      case 2:
        return result.join("");
    }
    if (enlargeIn === 0) {
      enlargeIn = Math.pow(2, numBits);
      numBits++;
    }
    if (dictionary[next]) {
      entry = dictionary[next];
    } else if (next === dictSize) {
      entry = w + w.charAt(0);
    } else {
      return null;
    }
    result.push(entry);
    dictionary[dictSize++] = w + entry.charAt(0);
    enlargeIn--;
    w = entry;
    if (enlargeIn === 0) {
      enlargeIn = Math.pow(2, numBits);
      numBits++;
    }
  }
}

// ---- Dean Edwards packer unpack (public algorithm) ----
function packerUnpack(packed, radix, count, dict) {
  function encode(c) {
    return (c < radix ? "" : encode(parseInt(c / radix, 10))) +
      ((c = c % radix) > 35 ? String.fromCharCode(c + 29) : c.toString(36));
  }
  var result = String(packed);
  var c = count;
  while (c--) {
    if (dict[c]) {
      result = result.replace(new RegExp("\\b" + encode(c) + "\\b", "g"), dict[c]);
    }
  }
  return result;
}

function unescapeJsString(text) {
  return String(text).replace(/\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|.)/g, function (whole, esc) {
    if (esc.charAt(0) === "x") {
      return String.fromCharCode(parseInt(esc.slice(1), 16));
    }
    if (esc.charAt(0) === "u") {
      return String.fromCharCode(parseInt(esc.slice(1), 16));
    }
    switch (esc) {
      case "n": return "\n";
      case "r": return "\r";
      case "t": return "\t";
      case "b": return "\b";
      case "f": return "\f";
      case "v": return "\v";
      case "0": return "\0";
      default: return esc;
    }
  });
}

function extractJsonObject(text, start) {
  var depth = 0;
  var inString = false;
  var escaped = false;
  for (var i = start; i < text.length; i++) {
    var ch = text.charAt(i);
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === "\"") {
        inString = false;
      }
      continue;
    }
    if (ch === "\"") {
      inString = true;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        return text.slice(start, i + 1);
      }
    }
  }
  return "";
}

function imgDataFromHtml(html) {
  var jsonText = "";
  var direct = html.indexOf("SMH.imgData(");
  if (direct >= 0) {
    var brace = html.indexOf("{", direct);
    if (brace >= 0) {
      jsonText = extractJsonObject(html, brace);
    }
  }
  if (!jsonText) {
    var anchor = html.indexOf("\\x65\\x76\\x61\\x6c");
    var scope = anchor >= 0 ? html.slice(anchor) : html;
    var m = /\('((?:[^'\\]|\\.)*)',(\d+),(\d+),'((?:[^'\\]|\\.)*)'/.exec(scope);
    if (!m) {
      throw new Error("漫畫櫃這一話沒有頁面數據");
    }
    var dictText = lzDecompressFromBase64(m[4]);
    if (dictText === null || dictText === undefined) {
      throw new Error("漫畫櫃頁面數據解碼失敗");
    }
    var dict = String(dictText).split("|");
    var unpacked = packerUnpack(unescapeJsString(m[1]), parseInt(m[2], 10), parseInt(m[3], 10), dict);
    var pos = unpacked.indexOf("imgData(");
    if (pos < 0) {
      throw new Error("漫畫櫃頁面數據解碼失敗");
    }
    var start = unpacked.indexOf("{", pos);
    jsonText = start >= 0 ? extractJsonObject(unpacked, start) : "";
  }
  if (!jsonText) {
    throw new Error("漫畫櫃頁面數據解碼失敗");
  }
  try {
    return JSON.parse(jsonText);
  } catch (e) {
    throw new Error("漫畫櫃頁面數據解析失敗");
  }
}

function encodePathSegment(segment) {
  // File names in imgData may already be percent-encoded (%E5...);
  // encoding again would double-encode. Raw segments (e.g. Chinese
  // chapter names in path) still need encoding.
  if (segment.indexOf("%") >= 0) {
    return segment;
  }
  return encodeURIComponent(segment);
}

function imageUrl(path, file, sl) {
  if (/^https?:\/\//.test(file)) {
    return file;
  }
  var full = String(path || "") + String(file || "");
  var encoded = full.split("/").map(encodePathSegment).join("/");
  var url = IMG_HOST + encoded;
  if (sl && sl.e !== undefined && sl.m) {
    url += "?e=" + sl.e + "&m=" + sl.m;
  }
  return url;
}

function comicPages(task) {
  var chapter = (task && task.chapter) || {};
  var pageUrl = String(chapter.pageUrl || "");
  var albumId = "";
  var cid = "";
  var pm = /\/comic\/(\d+)\/(\d+)\.html/.exec(pageUrl);
  if (pm) {
    albumId = pm[1];
    cid = pm[2];
  } else {
    var id = String(chapter.id || "");
    var parts = id.split(":");
    if (parts.length >= 3) {
      albumId = parts[parts.length - 2];
      cid = parts[parts.length - 1];
    }
  }
  if (!/^\d+$/.test(albumId) || !/^\d+$/.test(cid)) {
    throw new Error("漫畫櫃這一話缺少頁面地址");
  }
  var chapterUrl = SITE + "/comic/" + albumId + "/" + cid + ".html";
  var html = fetchHtml("/comic/" + albumId + "/" + cid + ".html", SITE + "/comic/" + albumId + "/");
  if (isNotFoundPage(html)) {
    throw new Error("漫畫櫃這一話不存在");
  }
  var data = imgDataFromHtml(html);
  var files = (data && data.files) || [];
  if (!files.length) {
    throw new Error("漫畫櫃這一話沒有頁面清單");
  }
  var pages = [];
  for (var i = 0; i < files.length; i++) {
    pages.push({
      url: imageUrl(data.path, String(files[i]), data.sl),
      referer: chapterUrl
    });
  }
  return { pages: pages };
}

function resolveMedia(task) {
  throw new Error("漫画模組不支援播放，請用漫畫閱讀器");
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  filters: filters,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia,
  comicPages: comicPages
};
