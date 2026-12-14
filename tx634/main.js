// 634影视 (634.tv) module for Hopeapp.
// MacCMS v10 + stui template behind Cloudflare. Ported from the
// iDuanju tx634 plugin logic (logic reference only, rewritten to
// the Hopeapp contract):
//   list    /index.php/vod/show/by/{time|hits|score}/id/{tid}/page/{p}.html
//   search  /index.php/vod/search/wd/{kw}.html (page>=2: /page/{p}/wd/{kw}.html)
//   suggest /index.php/ajax/suggest?mid=1&wd={kw}  (JSON list)
//   detail  /index.php/vod/detail/id/{id}.html
//   play    /index.php/vod/play/id/{id}/sid/{sid}/nid/1.html
//           -> player_aaaa.url = plaintext m3u8 (encrypt 0; 1/2 decoded
//           defensively). Up to 3 sid lines; resolveMedia measures each
//           line's bitrate (first segment bytes / target duration) and
//           returns them best-first as selectable media.variants.
// Covers for fresh titles sit on a bare IP:port host; the same
// /video/m3u8/... path is served by t27.cdn2020.com, so those URLs are
// rewritten to the mirror (verified live). Covers on unknown hosts are
// dropped rather than emitted.
// If Cloudflare ever serves a JS challenge, fetchHtml throws
// CF_CHALLENGE so the app's browserFetch self-heal can offer in-app
// verification.
var SITE = "https://634.tv";
var USER_AGENT = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
var IMG_MIRROR = "https://t27.cdn2020.com";
var MAX_SID = 3;
var RESOLVE_BUDGET_MS = 40000;

// tid -> site name. 1-12 per the reference plugin; 13-18/20/22 from the
// site nav and 23-27 probed live 2026-12-03 (19/21/28+ are invalid
// tids returning a system-tip page with no cards).
var CATEGORIES = [
  { id: "1", name: "麻豆视频" },
  { id: "2", name: "日本视频" },
  { id: "3", name: "欧美视频" },
  { id: "4", name: "动漫视频" },
  { id: "5", name: "国产视频" },
  { id: "6", name: "麻豆原创" },
  { id: "7", name: "91制片厂" },
  { id: "8", name: "天美传媒" },
  { id: "9", name: "蜜桃影像" },
  { id: "10", name: "星空传媒" },
  { id: "11", name: "皇家华人" },
  { id: "12", name: "精东影业" },
  { id: "13", name: "乐播传媒" },
  { id: "14", name: "成人头条" },
  { id: "15", name: "兔子先生" },
  { id: "16", name: "杏吧原创" },
  { id: "17", name: "玩偶姐姐" },
  { id: "18", name: "糖心Vlog" },
  { id: "20", name: "萝莉社" },
  { id: "22", name: "华语原创" },
  { id: "23", name: "中文字幕" },
  { id: "24", name: "日本无码" },
  { id: "25", name: "日本有码" },
  { id: "26", name: "丝袜美腿" },
  { id: "27", name: "强奸乱伦" }
];

var CATEGORY_NAMES = {};
for (var catIdx = 0; catIdx < CATEGORIES.length; catIdx++) {
  CATEGORY_NAMES[CATEGORIES[catIdx].id] = CATEGORIES[catIdx].name;
}

var SORT_OPTIONS = [
  { id: "", name: "預設" },
  { id: "time", name: "最新" },
  { id: "hits", name: "人氣" },
  { id: "score", name: "評分" }
];

function validSort(sort) {
  return sort === "time" || sort === "hits" || sort === "score";
}

function decodeHtml(text) {
  if (!text) {
    return "";
  }
  var value = String(text);
  value = value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  value = value.replace(/&quot;/g, "\"").replace(/&#0?39;/g, "'").replace(/&#x27;/gi, "'");
  value = value.replace(/&nbsp;/g, " ").replace(/\\\//g, "/");
  return value.trim();
}

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function checkChallenge(body) {
  var head = String(body || "").slice(0, 16384);
  if (head.indexOf("Just a moment") >= 0 ||
      head.indexOf("challenges.cloudflare.com") >= 0 ||
      head.indexOf("_cf_chl_opt") >= 0) {
    throw new Error("634影视 CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
}

function fetchHtml(url, referer) {
  var res = host.fetch({
    url: url,
    headers: { Referer: referer || SITE + "/", "User-Agent": USER_AGENT },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String(res.body || "");
  checkChallenge(body);
  return body;
}

function fetchText(url, referer, timeoutMs) {
  var res = host.fetch({
    url: url,
    headers: { Referer: referer || SITE + "/", "User-Agent": USER_AGENT },
    timeoutMs: timeoutMs || 15000,
    limit: 8 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  return String(res.body || "");
}

function validCategory(category) {
  return CATEGORY_NAMES[String(category)] !== undefined;
}

function categoryName(category) {
  return CATEGORY_NAMES[String(category)] || "";
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function filters(category) {
  if (category !== "" && category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  return [{
    id: "sort",
    name: "排序",
    options: SORT_OPTIONS.map(function (o) {
      return { id: o.id, name: o.name };
    })
  }];
}

function filterSort(filters) {
  if (!filters || typeof filters !== "object") {
    return "";
  }
  var value = filters.sort;
  if (value === undefined || value === null) {
    return "";
  }
  var text = String(value).trim();
  return validSort(text) ? text : "";
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// —— Cover repair (ported from the reference plugin) ——
// Fresh-title covers sit on a bare IP:port host the app cannot use;
// /video/m3u8/... paths are mirrored on t27.cdn2020.com (verified
// live). /images/... paths have no public mirror and are dropped;
// detail() then falls back to the m3u8 directory poster.
var IMG_OK = ["thjpg16.vip", "thjpg12.top", "thjpg15.vip", "98jpg1.vip", "98jpg2.vip",
  "qmjpg20.xyz", "cctv05.com", "thm3u8.co", "cdn2020.com", "97img.com", "jpm3u8.vip",
  "hs100.top", "98cdn.vip", "634.tv"];

function hostAllowed(h) {
  h = String(h || "").toLowerCase();
  if (!h || /^\d{1,3}(\.\d{1,3}){3}$/.test(h)) {
    return false;
  }
  for (var i = 0; i < IMG_OK.length; i++) {
    var d = IMG_OK[i];
    if (h === d || h.slice(-(d.length + 1)) === "." + d) {
      return true;
    }
  }
  return false;
}

function absUrl(u) {
  var value = decodeHtml(u || "").trim();
  if (!value || /^(?:data|javascript|about):/i.test(value)) {
    return "";
  }
  if (value.indexOf("//") === 0) {
    return "https:" + value;
  }
  if (/^https?:\/\//i.test(value)) {
    return value;
  }
  if (value.charAt(0) === "/") {
    return SITE + value;
  }
  return SITE + "/" + value;
}

function coverFix(u) {
  var value = absUrl(u);
  if (!value) {
    return "";
  }
  var m = value.match(/^https?:\/\/([^\/]+)(\/[^\s]*)?$/i);
  if (!m) {
    return "";
  }
  var hostname = m[1].split(":")[0];
  var path = m[2] || "/";
  if (hostAllowed(hostname)) {
    return value;
  }
  if (path.indexOf("/video/m3u8/") === 0) {
    return IMG_MIRROR + path;
  }
  return "";
}

function attrOf(tag, name) {
  var m = new RegExp(name + "\\s*=\\s*\"([^\"]*)\"").exec(tag);
  return m ? m[1] : "";
}

// List/search cards:
// <a class="stui-vodlist__thumb lazyload" href="/index.php/vod/play/id/{id}/sid/1/nid/1.html"
//    title="..." data-original="cover">...</a>
function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var pattern = /<a[^>]*class="[^"]*stui-vodlist__thumb[^"]*"[^>]*>[\s\S]*?<\/a>/g;
  var match;
  while ((match = pattern.exec(html)) !== null) {
    var block = match[0];
    var openTag = block.slice(0, block.indexOf(">") + 1);
    var href = attrOf(openTag, "href");
    var idMatch = /\/vod\/play\/id\/(\d+)\//.exec(href);
    if (!idMatch) {
      continue;
    }
    var sourceId = idMatch[1];
    if (seen[sourceId]) {
      continue;
    }
    seen[sourceId] = true;
    var title = stripTags(attrOf(openTag, "title"));
    if (!title) {
      continue;
    }
    var cover = coverFix(attrOf(openTag, "data-original"));
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: "",
      tags: [],
      categoryName: categoryName(category)
    });
  }
  return items;
}

function listPage(html, page, category) {
  var items = cardsFromHtml(html, category);
  var hasMore = items.length > 0 && html.indexOf("/page/" + (page + 1) + ".html") >= 0;
  return { items: items, hasMore: hasMore };
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("634影视没有分类 " + category);
  }
  var current = pageOf(page);
  var sort = filterSort(filters) || "time";
  var url = SITE + "/index.php/vod/show/by/" + sort + "/id/" + category + "/page/" + current + ".html";
  var html = fetchHtml(url);
  var result = listPage(html, current, category);
  if (!result.items.length && current === 1 && html.indexOf("stui-vodlist") < 0) {
    throw new Error("634影视分类页没有解析到条目，可能站点改版");
  }
  return result;
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var encoded = encodeURIComponent(keyword);
  var path = current <= 1
    ? "/index.php/vod/search/wd/" + encoded + ".html"
    : "/index.php/vod/search/page/" + current + "/wd/" + encoded + ".html";
  var html = fetchHtml(SITE + path);
  return listPage(html, current, "");
}

// —— Detail ——

function parseDetail(html) {
  var title = "";
  var h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  if (h1) {
    var h1Html = h1[1].replace(/<span[^>]*class="[^"]*score[^"]*"[^>]*>[\s\S]*?<\/span>/i, "");
    title = stripTags(h1Html).replace(/\s+[0-9]+(\.[0-9]+)?$/, "").trim();
  }
  if (!title) {
    var t = /<title>([^<]*)<\/title>/i.exec(html);
    if (t) {
      title = stripTags(t[1]).split("详情介绍")[0].trim();
    }
  }
  var score = "";
  var scoreMatch = /<span[^>]*class="[^"]*score[^"]*"[^>]*>\s*([0-9]+(?:\.[0-9]+)?)\s*<\/span>/i.exec(html);
  if (scoreMatch) {
    score = scoreMatch[1];
  }
  var pic = "";
  var pm = /stui-content__thumb[\s\S]{0,800}?data-original="([^"]+)"/i.exec(html) ||
    /<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i.exec(html);
  if (pm) {
    pic = coverFix(pm[1]);
  }
  var fields = {};
  var block = /stui-content__detail[\s\S]{0,2500}?<\/div>\s*<\/div>/i.exec(html);
  if (block) {
    var txt = stripTags(block[0]);
    var keys = ["类型", "地区", "年份", "主演", "导演", "更新"];
    for (var i = 0; i < keys.length; i++) {
      var r = new RegExp(keys[i] + "：\\s*([^\\s]+(?:\\s+[^\\s：]+)*?)(?=\\s+(?:类型|地区|年份|主演|导演|更新|简介)：|$)").exec(txt);
      if (r) {
        var v = stripTags(r[1]);
        if (v && v !== "未知" && v !== "详情") {
          fields[keys[i]] = v;
        }
      }
    }
  }
  return { title: title, cover: pic, score: score, fields: fields };
}

function detail(sourceId) {
  var id = String(sourceId || "").trim();
  if (!/^\d+$/.test(id)) {
    throw new Error("634影视条目 ID 无效");
  }
  var html = fetchHtml(SITE + "/index.php/vod/detail/id/" + id + ".html");
  var d = parseDetail(html);
  if (!d.title) {
    throw new Error("634影视没有找到这一条影片");
  }
  if (!d.cover) {
    // Cover sat on an unmirrored host: fall back to the poster next to
    // the sid-1 m3u8 (one extra request, only when needed).
    try {
      var pd = parsePlayer(fetchHtml(playPageUrl(id, 1)));
      if (pd && pd.url) {
        var streamUrl = absUrl(decodePlayerUrl(pd));
        var cand = streamUrl.slice(0, streamUrl.lastIndexOf("/")) + "/vod.jpg";
        if (coverFix(cand)) {
          d.cover = cand;
        }
      }
    } catch (error) {}
  }
  var f = d.fields;
  var lines = [];
  if (f["主演"]) {
    lines.push("主演：" + f["主演"]);
  }
  if (f["导演"]) {
    lines.push("导演：" + f["导演"]);
  }
  if (f["类型"]) {
    lines.push("类型：" + f["类型"]);
  }
  if (f["地区"]) {
    lines.push("地区：" + f["地区"]);
  }
  if (f["年份"]) {
    lines.push("年份：" + f["年份"]);
  }
  if (f["更新"]) {
    lines.push("更新：" + f["更新"]);
  }
  if (d.score) {
    lines.push("评分：" + d.score);
  }
  var intro = lines.join("\n");
  var tags = [];
  if (f["类型"]) {
    var parts = f["类型"].split(/[,，、\s]+/);
    for (var i = 0; i < parts.length; i++) {
      var tag = parts[i].trim();
      if (tag && tags.indexOf(tag) < 0) {
        tags.push(tag);
      }
    }
  }
  var drama = {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: d.title,
    name: d.title,
    desc: intro,
    intro: intro,
    cover: d.cover,
    coverUrl: d.cover,
    tags: tags,
    categoryName: tags.length ? tags[0] : "",
    onlineDate: (/^\d{4}-\d{2}-\d{2}/.exec(f["更新"] || "") || [""])[0],
    totalEpisode: 1,
    episodeCount: 1
  };
  var chapters = [{
    id: host.chapterId(id, "1"),
    source: host.source,
    title: "1",
    currentEpisode: 1,
    pageUrl: playPageUrl(id, 1),
    referer: SITE + "/"
  }];
  return { drama: drama, chapters: chapters };
}

// —— Playback ——

function playPageUrl(id, sid) {
  return SITE + "/index.php/vod/play/id/" + id + "/sid/" + sid + "/nid/1.html";
}

function parsePlayer(html) {
  var i = String(html || "").indexOf("player_aaaa");
  if (i < 0) {
    return null;
  }
  var s = html.indexOf("{", i);
  if (s < 0) {
    return null;
  }
  var depth = 0;
  var inStr = false;
  var esc = false;
  for (var k = s; k < html.length; k++) {
    var c = html.charAt(k);
    if (inStr) {
      if (esc) {
        esc = false;
      } else if (c === "\\") {
        esc = true;
      } else if (c === "\"") {
        inStr = false;
      }
      continue;
    }
    if (c === "\"") {
      inStr = true;
    } else if (c === "{") {
      depth++;
    } else if (c === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(html.slice(s, k + 1));
        } catch (error) {
          return null;
        }
      }
    }
  }
  return null;
}

// player_aaaa.url is plaintext when encrypt is 0 (verified live);
// 1 = base64, 2 = URI-escaped on other MacCMS installs — decode
// defensively when the host provides the helpers.
function decodePlayerUrl(pd) {
  var url = String((pd && pd.url) || "");
  if (!url) {
    return "";
  }
  var encrypt = Number(pd.encrypt) || 0;
  try {
    if (encrypt === 1 && typeof host.base64Decode === "function" && typeof host.utf8Decode === "function") {
      url = host.utf8Decode(host.base64Decode(url));
    } else if (encrypt === 2) {
      url = decodeURIComponent(url);
    }
  } catch (error) {}
  return decodeHtml(url);
}

function resolveAgainst(base, ref) {
  ref = String(ref || "").trim();
  if (/^https?:\/\//i.test(ref)) {
    return ref;
  }
  if (ref.indexOf("//") === 0) {
    return "https:" + ref;
  }
  var origin = /^https?:\/\/[^\/]+/i.exec(base);
  if (ref.charAt(0) === "/") {
    return (origin ? origin[0] : "") + ref;
  }
  return base.slice(0, base.lastIndexOf("/") + 1) + ref;
}

// Estimate a line's bitrate like the reference plugin: fetch the
// playlist, take the first segment's byte size over the target
// duration. Any failure leaves kbps at 0 (line keeps sid order).
function measureKbps(m3u8Url) {
  try {
    var body = fetchText(m3u8Url, SITE + "/", 10000);
    for (var level = 0; level < 2; level++) {
      var target = Number((/TARGETDURATION:(\d+)/.exec(body) || [0, 10])[1]) || 10;
      var lines = body.split("\n");
      var seg = "";
      for (var i = 0; i < lines.length; i++) {
        var t = lines[i].trim();
        if (t && t.charAt(0) !== "#") {
          seg = t;
          break;
        }
      }
      if (!seg) {
        return 0;
      }
      var segUrl = resolveAgainst(m3u8Url, seg);
      if (/\.m3u8($|\?)/i.test(segUrl) && level === 0) {
        body = fetchText(segUrl, SITE + "/", 10000);
        m3u8Url = segUrl;
        continue;
      }
      var segBody = fetchText(segUrl, SITE + "/", 10000);
      if (!segBody) {
        return 0;
      }
      return Math.round(segBody.length * 8 / target / 1000);
    }
  } catch (error) {}
  return 0;
}

function lineQuality(name) {
  var text = String(name || "");
  if (/4\s?K/i.test(text)) {
    return 2160;
  }
  var matched = /(2160|1440|1080|720|480)/.exec(text);
  if (!matched) {
    return 0;
  }
  var value = Number(matched[1]);
  return value >= 480 && value <= 2160 ? value : 0;
}

function sourceIdOfTask(task) {
  var chapter = (task && task.chapter) || {};
  var pageUrl = String(chapter.pageUrl || "");
  var match = /\/vod\/play\/id\/(\d+)\//.exec(pageUrl);
  if (match) {
    return match[1];
  }
  var dramaId = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  if (dramaId.indexOf(prefix) === 0) {
    var sid = dramaId.slice(prefix.length).trim();
    if (/^\d+$/.test(sid)) {
      return sid;
    }
  }
  var chapterId = String(chapter.id || "");
  var parts = chapterId.split(":");
  for (var i = 0; i < parts.length; i++) {
    if (/^\d+$/.test(parts[i])) {
      return parts[i];
    }
  }
  return "";
}

function resolveMedia(task) {
  var id = sourceIdOfTask(task);
  if (!id) {
    throw new Error("634影视播放信息无效，请刷新详情");
  }
  var startedAt = Date.now();
  var lines = [];
  var seen = {};
  var lastError = null;
  for (var sid = 1; sid <= MAX_SID; sid++) {
    if (lines.length > 0 && Date.now() - startedAt > RESOLVE_BUDGET_MS) {
      break;
    }
    var pd = null;
    try {
      pd = parsePlayer(fetchHtml(playPageUrl(id, sid)));
    } catch (error) {
      lastError = error;
      continue;
    }
    if (!pd || !pd.url) {
      continue;
    }
    var url = absUrl(decodePlayerUrl(pd));
    if (!/^https?:\/\//.test(url) || seen[url]) {
      continue;
    }
    seen[url] = true;
    var from = pd.from ? String(pd.from).toUpperCase() : "HLS";
    var kbps = measureKbps(url);
    var label = kbps > 0
      ? from + " · " + (kbps >= 1000 ? (kbps / 1000).toFixed(1) + "Mbps" : kbps + "kbps")
      : from;
    lines.push({
      kbps: kbps,
      order: sid,
      option: { url: url, referer: SITE + "/", quality: lineQuality(label), label: label }
    });
  }
  if (!lines.length) {
    throw lastError || new Error("634影视所有线路都没有拿到播放地址");
  }
  lines.sort(function (a, b) {
    if (b.kbps !== a.kbps) {
      return b.kbps - a.kbps;
    }
    return a.order - b.order;
  });
  var options = lines.map(function (line) {
    return line.option;
  });
  // Fresh root object (never hang variants off options[0] itself, or
  // media.variants[0] === media and host serialization fails).
  var primary = options[0];
  var media = { url: primary.url, referer: primary.referer, quality: primary.quality, label: primary.label };
  media.variants = options.slice();
  return media;
}

// —— Extended API: suggestions / recommendations / cover / metadata ——

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "tx634:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var body = fetchText(SITE + "/index.php/ajax/suggest?mid=1&wd=" + encodeURIComponent(keyword), SITE + "/", 10000);
    var data = null;
    try {
      data = JSON.parse(body);
    } catch (error) {
      return [];
    }
    var list = (data && Array.isArray(data.list)) ? data.list : [];
    var out = [];
    var seen = {};
    for (var i = 0; i < list.length && out.length < 10; i++) {
      var name = stripTags((list[i] && list[i].name) || "");
      if (name && !seen[name]) {
        seen[name] = true;
        out.push(name);
      }
    }
    try {
      host.cacheSet(cacheKey, JSON.stringify(out), SUGGEST_CACHE_MS);
    } catch (error) {}
    return out;
  } catch (error) {
    return [];
  }
}

function validRecommendation(genre, cursor) {
  return true;
}

function recommendationPage(cursor) {
  if (typeof cursor === "number" && cursor > 0) {
    return Math.floor(cursor);
  }
  if (cursor && typeof cursor === "object" && typeof cursor.page === "number" && cursor.page > 0) {
    return Math.floor(cursor.page);
  }
  if (typeof cursor === "string" && /^\d+$/.test(cursor)) {
    return Math.max(1, parseInt(cursor, 10));
  }
  return 1;
}

function recommendations(genre, cursor, seen) {
  var page = recommendationPage(cursor);
  var exclude = {};
  if (Array.isArray(seen)) {
    seen.forEach(function (entry) {
      exclude[String(entry)] = true;
    });
  } else if (seen && typeof seen === "object") {
    Object.keys(seen).forEach(function (key) {
      exclude[key] = true;
    });
  }
  var genreId = String(genre === undefined || genre === null ? "" : genre).trim();
  var tid = validCategory(genreId) ? genreId : "1";
  var result = catalogPage(page, tid, { sort: "score" });
  var items = result.items.filter(function (item) {
    return !exclude[item.id] && !exclude[item.sourceId];
  });
  return { items: items, cursor: page + 1, hasMore: result.hasMore };
}

function extStr(value) {
  return value === undefined || value === null ? "" : String(value);
}

function extIsRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function extSourceIdOf(drama, id) {
  var sid = extStr(id).trim();
  if (!sid && extIsRecord(drama)) {
    sid = extStr(drama.sourceId).trim();
  }
  if (!sid && extIsRecord(drama)) {
    var full = extStr(drama.id);
    var prefix = host.source + ":";
    if (full.indexOf(prefix) === 0) {
      sid = full.slice(prefix.length).trim();
    }
  }
  return sid;
}

function coverAddress(drama, id) {
  if (extIsRecord(drama)) {
    var existing = extStr(drama.cover) || extStr(drama.coverUrl);
    if (existing) {
      return existing;
    }
  }
  var sid = extSourceIdOf(drama, id);
  if (!/^\d+$/.test(sid)) {
    throw new Error("634影视条目 ID 无效");
  }
  return detail(sid).drama.cover || "";
}

function needsExtraMetadata(drama) {
  if (!extIsRecord(drama)) {
    return false;
  }
  var hasTags = Array.isArray(drama.tags) && drama.tags.length > 0;
  var desc = extStr(drama.description) || extStr(drama.intro) || extStr(drama.desc);
  return !hasTags || !desc;
}

function extraMetadata(drama, id) {
  try {
    var sid = extSourceIdOf(drama, id);
    if (!/^\d+$/.test(sid)) {
      return null;
    }
    var d = detail(sid).drama;
    var patch = { id: host.dramaId(sid), sourceId: sid, source: host.source };
    if (d.title) {
      patch.title = d.title;
      patch.name = d.title;
    }
    if (d.intro) {
      patch.desc = d.intro;
      patch.intro = d.intro;
    }
    if (d.cover) {
      patch.cover = d.cover;
      patch.coverUrl = d.cover;
    }
    if (Array.isArray(d.tags) && d.tags.length > 0) {
      patch.tags = d.tags.slice(0, 24);
    }
    if (d.categoryName) {
      patch.categoryName = d.categoryName;
    }
    if (d.onlineDate) {
      patch.onlineDate = d.onlineDate;
    }
    if (d.totalEpisode) {
      patch.totalEpisode = d.totalEpisode;
    }
    return patch;
  } catch (error) {
    return null;
  }
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  filters: filters,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia,
  suggestions: suggestions,
  validRecommendation: validRecommendation,
  recommendations: recommendations,
  coverAddress: coverAddress,
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata
};
