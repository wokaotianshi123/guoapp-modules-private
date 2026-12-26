// 漫畫人 manhuaren.com（https://www.manhuaren.com/）漫畫模組。
// 站方係 DM5 同系手機版 HTML 站：目錄／詳情／搜尋全部服務器直出；章節頁內嵌
// Dean Edwards packer（eval(function(p,a,c,k,e,d)...))，解開得 var newImgs=[...]，
// 一次攞齊全話圖片 URL——唔使逐頁 ashx，唔會撞 60 秒 moduleCallTimeout（Mangabz 教訓）。
// 圖片有防盜鏈：無 Referer 回 403，Referer 必須係章節頁 URL（實測 2026-12-10）。
// 章節本身免費、唔使登入；VIP 只係「卷軸模式」等 App 功能同開通推廣，
// 三本詳情抽查（海賊王 1013 話、一拳超人 416 話、再婚皇后 256 話）零 VIP 鎖話。
// 限制漫畫有「是否已年滿18歲」彈窗（checkAdult），跟 DM5 模組慣例送 isAdult=1 cookie；
// adult:false，紳士分類（jiecao）刻意唔加。
var BASE = "https://www.manhuaren.com";
var UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
var PAGE_SIZE = 21;

var CATEGORIES = [
  { id: "manhua-list", name: "全部漫畫" },
  { id: "manhua-original", name: "原創" },
  { id: "manhua-jpkr", name: "日韓" },
  { id: "manhua-completed", name: "完結漫畫" },
  { id: "manhua-rexue", name: "熱血" },
  { id: "manhua-aiqing", name: "戀愛" },
  { id: "manhua-xiaoyuan", name: "校園" },
  { id: "manhua-weiniang", name: "偽娘" },
  { id: "manhua-maoxian", name: "冒險" },
  { id: "manhua-zhichang", name: "職場" },
  { id: "manhua-hougong", name: "後宮" },
  { id: "manhua-zhiyu", name: "治癒" },
  { id: "manhua-kehuan", name: "科幻" },
  { id: "manhua-qingxiaoshuo1", name: "輕小說" },
  { id: "manhua-lizhi", name: "勵志" },
  { id: "manhua-shenghuoqinqing", name: "生活親情" },
  { id: "manhua-zhanzheng", name: "戰爭" },
  { id: "manhua-xuanyi", name: "懸疑" },
  { id: "manhua-zhentan", name: "推理" },
  { id: "manhua-gaoxiao", name: "搞笑" },
  { id: "manhua-qihuan", name: "奇幻" },
  { id: "manhua-mofa", name: "魔法" },
  { id: "manhua-dongfangshengui", name: "神鬼" },
  { id: "manhua-mengxi", name: "萌系" },
  { id: "manhua-lishi", name: "歷史" },
  { id: "manhua-meishi", name: "美食" },
  { id: "manhua-tongren", name: "同人" },
  { id: "manhua-jingji", name: "運動" },
  { id: "manhua-jizhan", name: "機甲" }
];
// 分類名來源：<title>「漫畫大全_X漫畫」有寫嘅直接用（戀愛／完結漫畫／神鬼／運動／機甲／日韓／原創等）；
// <title> 無寫名嘅 8 個（勵志／美食／萌系／輕小說／生活親情／偽娘／職場／治癒）用站方題材慣用名。
// jiecao（紳士）因 adult:false 刻意唔加。

var CAT_MAP = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CAT_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
}

function str(v) {
  return v === null || v === undefined ? "" : String(v);
}

function decodeHtml(text) {
  return str(text)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function stripTags(text) {
  return decodeHtml(str(text).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function latestEpisode(text) {
  var nums = str(text).match(/\d+/g);
  return nums && nums.length ? parseInt(nums[nums.length - 1], 10) : 0;
}

function coverMid(cover) {
  var m = /cdndm5\.com\/\d+\/(\d+)\//i.exec(str(cover));
  return m ? m[1] : "";
}

var COUNT_CACHE = {};

function chapterCount(mid, referer) {
  if (!mid) return -1;
  if (COUNT_CACHE[mid] !== undefined) return COUNT_CACHE[mid];
  var html;
  try { html = fetchPath("/chapterlist" + mid + "/", referer, 6000); }
  catch (e) { return -1; }
  var sections = html.match(/<ul[^>]*detail-list-select[^>]*>[\s\S]*?<\/ul>/gi);
  if (!sections) {
    COUNT_CACHE[mid] = 0;
    return 0;
  }
  var count = 0;
  for (var i = 0; i < sections.length; i++) {
    var links = sections[i].match(/href="\/m\d+\/"/g);
    if (links) count += links.length;
  }
  COUNT_CACHE[mid] = count;
  return count;
}

function absUrl(url, base) {
  var u = decodeHtml(url);
  if (!u || u.indexOf("data:image") === 0) return "";
  if (/^https?:\/\//i.test(u)) return u;
  if (u.indexOf("//") === 0) return "https:" + u;
  var b = base || BASE;
  if (u.charAt(0) === "/") return b + u;
  return b + "/" + u;
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function nowMs() {
  return new Date().getTime();
}

function fetchPathOrNull(path, referer) {
  // 搜尋無結果時站方回 404（唔係 200 空頁），嗰個情況當無結果，唔係錯誤。
  try { return fetchPath(path, referer); }
  catch (e) {
    if (/HTTP 404/.test(str(e && e.message))) return null;
    throw e;
  }
}

function fetchPath(path, referer, timeoutMs) {
  var res = host.fetch({
    url: BASE + path,
    headers: {
      "User-Agent": UA,
      "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9,zh-TW;q=0.8",
      "Referer": referer || (BASE + "/"),
      "Cookie": "isAdult=1"
    },
    timeoutMs: timeoutMs || 20000,
    limit: 8 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var st = (res && res.status) || 200;
  var body = str(res && res.body);
  if (st >= 200 && st < 300 && body.length > 20) return body;
  throw new Error("漫畫人請求失敗（HTTP " + st + "）");
}

// 目錄頁 <ul class="manga-list-2">：每頁 21 本，每本兩條相同連結（封面＋標題）。
function parseListCards(html, categoryName) {
  var items = [];
  var seen = {};
  var deadline = nowMs() + 12000;
  var secM = /<ul class="manga-list-2">([\s\S]*?)<\/ul>/i.exec(str(html));
  var sec = secM ? secM[1] : str(html);
  var parts = sec.split(/<li>/i);
  for (var i = 1; i < parts.length; i++) {
    var chunk = parts[i];
    var idM = /href="\/(manhua-[^"\/\?]+)\//i.exec(chunk);
    if (!idM) continue;
    var slug = idM[1];
    if (seen[slug]) continue;
    seen[slug] = true;
    var titleM = /manga-list-2-title">\s*<a[^>]*>([\s\S]*?)<\/a>/i.exec(chunk) ||
      /title="([^"]+)"/i.exec(chunk);
    var title = titleM ? stripTags(titleM[1]) : slug;
    var imgM = /<img[^>]*src="([^"]+)"/i.exec(chunk);
    var cover = imgM ? absUrl(imgM[1]) : "";
    var tipM = /manga-list-2-tip">[\s\S]*?>([^<]+)</i.exec(chunk);
    var remark = tipM ? stripTags(tipM[1]) : "";
    var total = latestEpisode(remark);
    var mid = coverMid(cover);
    if (mid && nowMs() < deadline) {
      var exact = chapterCount(mid, BASE + "/" + slug + "/");
      if (exact >= 0) total = exact;
    }
    items.push({
      id: host.dramaId(slug),
      source: host.source,
      sourceId: slug,
      title: title,
      name: title,
      remark: remark,
      desc: remark,
      intro: "",
      cover: cover,
      coverUrl: cover,
      categoryName: categoryName || "",
      totalEpisode: total,
      episodeCount: total
    });
  }
  return items;
}

// 搜尋頁 <ul class="book-list">：標題／簡介／底欄（題材＋連載中／已完結）。
function parseSearchCards(html, withCounts) {
  var items = [];
  var seen = {};
  var deadline = nowMs() + 8000;
  var secM = /<ul class="book-list">([\s\S]*?)<\/ul>/i.exec(str(html));
  var sec = secM ? secM[1] : str(html);
  var parts = sec.split(/<li>/i);
  for (var i = 1; i < parts.length; i++) {
    var chunk = parts[i];
    var idM = /href="\/(manhua-[^"\/\?]+)\//i.exec(chunk);
    if (!idM) continue;
    var slug = idM[1];
    if (seen[slug]) continue;
    seen[slug] = true;
    var titleM = /book-list-info-title">([\s\S]*?)<\/p>/i.exec(chunk) ||
      /title="([^"]+)"/i.exec(chunk);
    var title = titleM ? stripTags(titleM[1]) : slug;
    var imgM = /<img[^>]*src="([^"]+)"/i.exec(chunk);
    var cover = imgM ? absUrl(imgM[1]) : "";
    var descM = /book-list-info-desc">([\s\S]*?)<\/p>/i.exec(chunk);
    var desc = descM ? stripTags(descM[1]) : "";
    var stM = /book-list-info-bottom-right-font[^>]*>([^<]+)</i.exec(chunk);
    var remark = stM ? stripTags(stM[1]) : "";
    var total = 0;
    var mid = coverMid(cover);
    if (withCounts && mid && nowMs() < deadline) {
      var exact = chapterCount(mid, BASE + "/" + slug + "/");
      if (exact >= 0) total = exact;
    }
    items.push({
      id: host.dramaId(slug),
      source: host.source,
      sourceId: slug,
      title: title,
      name: title,
      remark: remark,
      desc: desc,
      intro: desc,
      cover: cover,
      coverUrl: cover,
      categoryName: "",
      totalEpisode: total,
      episodeCount: total
    });
  }
  return items;
}

function validCategory(category) {
  return !!CAT_MAP[str(category)];
}

function categories() {
  return CATEGORIES.map(function (c) { return { id: c.id, name: c.name }; });
}

function filters(category) {
  // 站方 URL 只接受一個後綴：排序（-s2 最近更新／-s18 最新上架）同進度（-st1 連載／-st2 完結）
  // 唔可以並用（實測 /manhua-list-s2-st1/ 回 404），所以合併做一組，首項 "" 係預設最熱門。
  // 題材分類頁亦唔接受後綴（實測 /manhua-rexue-s2/ 回 404），只得全部漫畫有篩選。
  if (str(category) !== "manhua-list") return [];
  return [
    {
      id: "sort", name: "排序", options: [
        { id: "", name: "全部" },
        { id: "s2", name: "最近更新" },
        { id: "s18", name: "最新上架" },
        { id: "st1", name: "連載中" },
        { id: "st2", name: "已完結" }
      ]
    }
  ];
}

function catalogPage(page, category, selected) {
  var current = pageOf(page);
  var cat = CAT_MAP[str(category)] || CATEGORIES[0];
  var path;
  if (cat.id === "manhua-list") {
    var sel = selected || {};
    var sort = str(sel.sort || "");
    var suffix = (sort === "s2" || sort === "s18" || sort === "st1" || sort === "st2")
      ? ("-" + sort) : "";
    path = "/manhua-list" + suffix + (current > 1 ? ("-p" + current + "/") : "/");
  } else {
    path = "/" + cat.id + (current > 1 ? ("-p" + current + "/") : "/");
  }
  var html = fetchPath(path);
  var items = parseListCards(html, cat.name);
  // 目錄頁無「下一頁」連結；滿頁（21 本）即當有下一頁，尾頁唔滿頁會自然停。
  return { items: items, hasMore: items.length >= PAGE_SIZE };
}

function search(page, query, withCounts) {
  var kw = stripTags(query);
  if (!kw) return { items: [], hasMore: false };
  var current = pageOf(page);
  var path = "/search?title=" + encodeURIComponent(kw) + "&language=1" +
    (current > 1 ? ("&page=" + current) : "");
  var html = fetchPathOrNull(path);
  if (!html) return { items: [], hasMore: false };
  var items = parseSearchCards(html, withCounts !== false);
  return { items: items, hasMore: items.length >= PAGE_SIZE };
}

function detail(sourceId) {
  var slug = str(sourceId).trim();
  var pre = host.source + ":";
  if (slug.indexOf(pre) === 0) slug = slug.slice(pre.length);
  slug = slug.replace(/^\/+|\/+$/g, "");
  if (!slug) throw new Error("漫畫人編號無效");

  var detailPath = "/" + slug + "/";
  var html = fetchPath(detailPath);

  var title = slug;
  var titleM = /<p class="detail-main-info-title">([^<]+)<\/p>/i.exec(html);
  if (titleM) title = stripTags(titleM[1]);
  if (!title || title === slug) {
    var tm = /<title>([\s\S]*?)<\/title>/i.exec(html);
    if (tm) {
      title = stripTags(tm[1]).split("_")[0].replace(/漫画$/, "").trim() || slug;
    }
  }

  var coverM = /detail-main-cover">\s*<img[^>]*src="([^"]+)"/i.exec(html);
  var cover = coverM ? absUrl(coverM[1]) : "";

  var introM = /<p class="detail-desc">([\s\S]*?)<\/p>/i.exec(html);
  var intro = introM ? stripTags(introM[1]) : "";

  var tags = [];
  var classM = /detail-main-info-class">([\s\S]*?)<\/p>/i.exec(html);
  if (classM) {
    var tRe = /<a[^>]*>([^<]+)<\/a>/gi;
    var t;
    while ((t = tRe.exec(classM[1])) !== null && tags.length < 10) {
      var tag = stripTags(t[1]);
      if (tag && tags.indexOf(tag) < 0) tags.push(tag);
    }
  }

  // 狀態由 <title> 攞（例：海賊王漫畫_1201連載中_…）：連載中／已完結。
  var badges = [];
  var titleTagM = /<title>([\s\S]*?)<\/title>/i.exec(html);
  var titleTag = titleTagM ? titleTagM[1] : "";
  if (/已完结/.test(titleTag)) badges.push("已完結");
  else if (/连载中/.test(titleTag)) badges.push("連載中");

  // 章節只喺 class="chapteritem" 錨點抽：詳情頁入面仲有「開始閱讀」等 /m數字/ 連結，
  // 唔用 chapteritem 會混入重複／錯話（實測海賊王全頁 /m/ 連結 1015 個，chapteritem 1013 個）。
  // 章節順序跟站方（最新話行先），標題保留站方原文（第1201话／重制版290／外传8…）。
  var chapters = [];
  var seenEp = {};
  var aRe = /<a[^>]*class="chapteritem"[^>]*>([\s\S]*?)<\/a>/gi;
  var am;
  while ((am = aRe.exec(html)) !== null) {
    var hrefM = /href="(\/m(\d+)\/)"/.exec(am[0]);
    if (!hrefM) continue;
    var cid = hrefM[2];
    if (seenEp[cid]) continue;
    var epName = stripTags(am[1]);
    if (!epName) continue;
    seenEp[cid] = true;
    var numM = /(\d+)/.exec(epName);
    var epNo = numM ? parseInt(numM[1], 10) : (chapters.length + 1);
    chapters.push({
      id: host.chapterId(slug, cid),
      source: host.source,
      title: epName,
      name: epName,
      currentEpisode: epNo,
      pageUrl: BASE + hrefM[1],
      referer: BASE + detailPath
    });
  }

  return {
    drama: {
      id: host.dramaId(slug),
      source: host.source,
      sourceId: slug,
      title: title,
      name: title,
      remark: chapters.length ? chapters[0].title : "",
      desc: intro,
      intro: intro,
      cover: cover,
      coverUrl: cover,
      tags: tags,
      badges: badges,
      categoryName: tags[0] || "漫畫",
      totalEpisode: chapters.length,
      episodeCount: chapters.length
    },
    chapters: chapters
  };
}

function comicPages(task) {
  var ch = (task && task.chapter) || {};
  var pageUrl = str(ch.pageUrl || "");
  var path = pageUrl.replace(/^https?:\/\/[^/]+/i, "");
  if (!path) {
    var parts = str(ch.id || "").split(":");
    var cid = parts[parts.length - 1] || "";
    if (cid) path = "/m" + cid + "/";
  }
  if (!path) throw new Error("漫畫人章節地址無效");

  var chapterUrl = BASE + path;
  var referer = ch.referer || (BASE + "/");
  var html = fetchPath(path, referer);
  var pages = [];
  var seen = {};
  function addPage(u) {
    var url = absUrl(u, BASE);
    if (url && !seen[url]) {
      seen[url] = true;
      pages.push({ url: url, referer: chapterUrl });
    }
  }

  // 主路線：章節頁內嵌 Dean Edwards packer，形式係 eval(packer(...))：
  // packer 解開得字串 "var newImgs=['url',...];"，外層 eval 再執行佢。
  // 注意：App 用 goja strict mode 編譯模組（goja.Compile 第三參數 true），
  // strict mode 入面 eval 有自己 scope，直接 eval(body) 宣告嘅 var 漏唔出嚟，
  // newImgs 會留低 null → 零頁。Node 預設係 sloppy，測唔出呢個問題。
  // 所以唔好直接 eval(body) 再讀 var，改為同一 eval 內讀寫：先剝走外層
  // eval( 淨係 eval 內層 packer call 攞解開字串，再 eval(解開字串 + "; newImgs;")
  // 一次過執行同讀取；解唔開／讀唔到就後備直接喺解開字串抽 jpg URL。
  var newImgs = null;
  var scriptRe = /<script[^>]*>([\s\S]*?)<\/script>/gi;
  var sm;
  while ((sm = scriptRe.exec(html)) !== null) {
    var body = str(sm[1]).trim();
    if (body.indexOf("eval(function(p,a,c,k,e,d)") === 0) {
      try {
        var inner = body.replace(/^eval\(/, "").replace(/\)\s*;?\s*$/, "");
        var decoded = eval("(" + inner + ")");
        if (typeof decoded === "string") {
          try {
            var got = eval(decoded + "; newImgs;");
            if (Array.isArray(got)) newImgs = got;
          } catch (e2) { /* 讀唔到就跌去後備抽 URL */ }
          if (!Array.isArray(newImgs)) {
            var urls = decoded.match(/https?:\/\/[^'"\s]+?\.jpg[^'"\s]*/g) || [];
            if (urls.length) newImgs = urls;
          }
        }
      } catch (e) { /* 解唔開就跌去下面拋錯 */ }
      break;
    }
  }
  if (Array.isArray(newImgs)) {
    for (var i = 0; i < newImgs.length; i++) addPage(newImgs[i]);
  }

  if (!pages.length) throw new Error("漫畫人此章節暫無圖片");
  return { pages: pages };
}

function resolveMedia(task) {
  throw new Error("漫畫模組不支援播放，請用漫畫閱讀器");
}

function suggestions(query) {
  try {
    var res = search(1, query, false);
    var out = [];
    for (var i = 0; i < res.items.length && out.length < 8; i++) {
      var t = res.items[i].title;
      if (t && out.indexOf(t) < 0) out.push(t);
    }
    return out;
  } catch (e) {
    return [];
  }
}

function validRecommendation() { return true; }

function recommendations(genre, cursor, seen) {
  var page = (typeof cursor === "number" && cursor > 0) ? Math.floor(cursor) : 1;
  var exclude = {};
  if (Array.isArray(seen)) {
    seen.forEach(function (v) { exclude[str(v)] = true; });
  }
  var res = catalogPage(page, validCategory(genre) ? genre : "manhua-list");
  var items = res.items.filter(function (it) { return !exclude[it.id] && !exclude[it.sourceId]; });
  return { items: items, cursor: page + 1, hasMore: res.hasMore };
}

function coverAddress(drama, sourceId) {
  if (drama && (drama.cover || drama.coverUrl)) return drama.cover || drama.coverUrl;
  var sid = str(sourceId || (drama && drama.sourceId)).trim();
  return sid ? detail(sid).drama.cover : "";
}

function needsExtraMetadata(drama) {
  return !drama || (!drama.intro && !drama.desc);
}

function extraMetadata(drama, sourceId) {
  try {
    var sid = str(sourceId || (drama && drama.sourceId)).trim();
    return sid ? detail(sid).drama : null;
  } catch (e) {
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
  comicPages: comicPages,
  resolveMedia: resolveMedia,
  suggestions: suggestions,
  validRecommendation: validRecommendation,
  recommendations: recommendations,
  coverAddress: coverAddress,
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata
};
