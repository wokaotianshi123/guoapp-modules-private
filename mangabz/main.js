// MangaBz (mangabz.com) module for Hopeapp — generic comic
// capability (capabilities: ["search", "comic", "suggestions"],
// manifest comic:true). Same platform family as DM5 (MANGABZ_*
// vars, chapterimage.ashx, packer function dm5imagefun).
// Public pages only, no login, no VIP (chapter pages carry
// isVip = "False"). Site is behind Cloudflare but answers
// direct requests from this VM (HTTP 200, verified 2026-12-09);
// a challenge / 403 is thrown as CF_CHALLENGE, never swallowed.
// Lists: /manga-list/ with -{type}-{state}-{sort} filters and
// -pN pagination (12 cards/page). Search: /search?title=&page=.
// Detail: /{mid}bz/ — chapters ONLY from the chapter table
// <div id="chapterlistload"> (DM5 1.0.427 lesson: never sweep
// the related-recommendations block). Chapter images come from
// chapterimage.ashx page by page (eval the returned Dean Edwards
// packer JS, d is the image array; each call returns [this page,
// next page], so only d[0] is taken per page, deduped in order).
// Image URLs carry a per-call key signature and REQUIRE the
// chapter-page URL as Referer (no referer -> 403, verified live).
// resolveMedia throws: comics are read, not played.
var BASE = "https://mangabz.com";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

// 題材 type id（站方 /manga-list/ 篩選列，2026-12-09 真站核實）
var CATEGORIES = [
  { id: "all", name: "全部漫畫", type: "0" },
  { id: "rexue", name: "熱血", type: "31" },
  { id: "lianai", name: "戀愛", type: "26" },
  { id: "xiaoyuan", name: "校園", type: "1" },
  { id: "maoxian", name: "冒險", type: "2" },
  { id: "kehuan", name: "科幻", type: "25" },
  { id: "shenghuo", name: "生活", type: "11" },
  { id: "xuanyi", name: "懸疑", type: "17" },
  { id: "mofa", name: "魔法", type: "15" },
  { id: "yundong", name: "運動", type: "34" }
];
var CAT_MAP = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CAT_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
}

var TYPE_OPTIONS = [
  { id: "", name: "全部" },
  { id: "31", name: "熱血" },
  { id: "26", name: "戀愛" },
  { id: "1", name: "校園" },
  { id: "2", name: "冒險" },
  { id: "25", name: "科幻" },
  { id: "11", name: "生活" },
  { id: "17", name: "懸疑" },
  { id: "15", name: "魔法" },
  { id: "34", name: "運動" }
];
var STATE_OPTIONS = [
  { id: "", name: "全部" },
  { id: "1", name: "連載中" },
  { id: "2", name: "完結" }
];
var SORT_OPTIONS = [
  { id: "", name: "人氣" },
  { id: "2", name: "更新時間" }
];
var FILTER_GROUPS = [
  { id: "type", name: "題材", options: TYPE_OPTIONS },
  { id: "state", name: "狀態", options: STATE_OPTIONS },
  { id: "sort", name: "排序", options: SORT_OPTIONS }
];
var FILTER_ALLOWED = {};
FILTER_GROUPS.forEach(function (g) {
  var set = {};
  g.options.forEach(function (o) { set[o.id] = true; });
  FILTER_ALLOWED[g.id] = set;
});

// 繁體 -> 簡體對照（搜尋重試用：站方搜尋索引可能只認簡體）。
// 只在首搜 0 結果時重試一次。
var TRAD_TO_SIMP = {
  "術": "术", "戰": "战", "鬥": "斗", "髮": "发", "龍": "龙", "龜": "龟",
  "學": "学", "書": "书", "歡": "欢", "樂": "乐", "頭": "头", "關": "关",
  "門": "门", "開": "开", "動": "动", "畫": "画", "劍": "剑", "會": "会",
  "來": "来", "還": "还", "個": "个", "們": "们", "說": "说", "話": "话",
  "讀": "读", "寫": "写", "邊": "边", "過": "过", "嗎": "吗", "麼": "么",
  "點": "点", "麵": "面", "長": "长", "飛": "飞", "機": "机", "車": "车",
  "電": "电", "視": "视", "聽": "听", "見": "见", "親": "亲", "愛": "爱",
  "戀": "恋", "驚": "惊", "隨": "随", "鏡": "镜", "靈": "灵", "體": "体",
  "龐": "庞", "寶": "宝", "貝": "贝", "貓": "猫", "幾": "几", "讓": "让",
  "應": "应", "當": "当", "變": "变", "臉": "脸", "雙": "双", "擊": "击",
  "場": "场", "報": "报", "實": "实", "際": "际", "驗": "验",
  "證": "证", "頁": "页", "數": "数", "錯": "错", "錢": "钱", "廣": "广",
  "慶": "庆", "歷": "历", "萬": "万", "與": "与", "興": "兴",
  "舉": "举", "覺": "觉", "對": "对", "將": "将", "爾": "尔", "儘": "尽",
  "層": "层", "屬": "属", "尋": "寻", "導": "导", "異": "异", "奧": "奥",
  "夢": "梦", "織": "织", "緋": "绯", "緗": "缃", "繪": "绘", "繼": "继",
  "續": "续", "斷": "断", "絕": "绝", "絲": "丝", "綱": "纲", "網": "网",
  "羅": "罗", "罰": "罚", "聖": "圣", "賢": "贤", "貴": "贵", "賓": "宾"
};

function str(v) {
  return v === null || v === undefined ? "" : String(v);
}

function decodeHtml(text) {
  return str(text)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#0?39;|&#x0*27;/gi, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function stripTags(text) {
  return decodeHtml(str(text).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function toSimplified(text) {
  var out = "";
  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);
    out += TRAD_TO_SIMP[ch] || ch;
  }
  return out;
}

function isCfChallenge(status, body) {
  var b = str(body);
  if (status === 403 || status === 503) return true;
  return b.indexOf("Just a moment") >= 0 ||
    b.indexOf("Attention Required") >= 0 ||
    b.indexOf("cf-challenge") >= 0 ||
    b.indexOf("cf-turnstile") >= 0 ||
    b.indexOf("cf-browser-verification") >= 0 ||
    b.indexOf("Enable JavaScript and cookies") >= 0;
}

function fetchPath(path, referer) {
  var res = host.fetch({
    url: BASE + path,
    headers: {
      "User-Agent": UA,
      "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9,zh-TW;q=0.8",
      "Referer": referer || (BASE + "/")
    },
    timeoutMs: 25000,
    limit: 8 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500, 503]
  });
  var status = (res && res.status) || 200;
  var body = str(res && res.body);
  if (isCfChallenge(status, body)) {
    throw new Error("CF_CHALLENGE：MangaBz 需要人機驗證（Cloudflare），請喺 App 用瀏覽器完成驗證後再試");
  }
  return { status: status, body: body };
}

function fetchOk(path, referer) {
  var r = fetchPath(path, referer);
  if (r.status < 200 || r.status >= 300 || !r.body) {
    throw new Error("MangaBz請求失敗（HTTP " + r.status + "）");
  }
  return r.body;
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function validCategory(category) {
  return !!CAT_MAP[str(category)];
}

function categories() {
  return CATEGORIES.map(function (c) { return { id: c.id, name: c.name }; });
}

function filters(category) {
  var cat = CAT_MAP[str(category)];
  if (!cat) return [];
  // 分類本身已固定題材嗰組唔重複出（baozimh 慣例）
  return FILTER_GROUPS.filter(function (g) {
    return !(cat.id !== "all" && g.id === "type");
  }).map(function (g) {
    return {
      id: g.id,
      name: g.name,
      options: g.options.map(function (o) { return { id: o.id, name: o.name }; })
    };
  });
}

function filterValue(filtersArg, groupId) {
  if (!filtersArg) return "";
  var raw = str(filtersArg[groupId] || "");
  return FILTER_ALLOWED[groupId] && FILTER_ALLOWED[groupId][raw] ? raw : "";
}

function parseCards(html, categoryName) {
  var items = [];
  var seen = {};
  var blocks = str(html).split(/<div class="mh-item">/);
  for (var i = 1; i < blocks.length; i++) {
    var chunk = blocks[i].slice(0, 2500);
    var idM = /href="\/(\d+)bz\/"/.exec(chunk);
    if (!idM) continue;
    var mid = idM[1];
    if (seen[mid]) continue;
    seen[mid] = true;
    var titleM = /<h2 class="title">[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i.exec(chunk) ||
      /<h2 class="title">[\s\S]*?title="([^"]+)"/i.exec(chunk);
    var title = titleM ? stripTags(titleM[1]) : mid;
    if (!title) continue;
    var imgM = /class="mh-cover"[^>]*src="([^"]+)"/i.exec(chunk) ||
      /<img[^>]*src="([^"]+)"/i.exec(chunk);
    var cover = imgM ? decodeHtml(imgM[1]).replace(/^http:\/\//i, "https://") : "";
    var statusM = /<p class="chapter">[\s\S]*?<span>([^<]*)<\/span>/i.exec(chunk);
    var status = statusM ? stripTags(statusM[1]) : "";
    var latestM = /<p class="chapter">[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i.exec(chunk);
    var latest = latestM ? stripTags(latestM[1]) : "";
    var item = {
      id: host.dramaId(mid),
      source: host.source,
      sourceId: mid,
      title: title,
      name: title,
      remark: latest,
      desc: latest,
      cover: cover,
      categoryName: categoryName || ""
    };
    // 狀態徽章只出真狀態（完結／連載中）；「最新」係章節標籤，唔係狀態。
    if (status === "完結" || status === "連載中") item.badges = [status];
    items.push(item);
  }
  return items;
}

function hasNextPage(html, currentPage) {
  var next = currentPage + 1;
  var text = str(html);
  return text.indexOf("-p" + next + "/") >= 0 ||
    text.indexOf("page=" + next) >= 0 ||
    text.indexOf("data-index=\"" + next + "\"") >= 0;
}

function catalogPage(page, category, selected) {
  var cat = CAT_MAP[str(category)] || CATEGORIES[0];
  var current = pageOf(page);
  var type = cat.type;
  if (cat.id === "all") {
    var tv = filterValue(selected, "type");
    if (tv) type = tv;
  }
  var state = filterValue(selected, "state") || "0";
  var sort = filterValue(selected, "sort") || "10";
  var path;
  if (type === "0" && state === "0" && sort === "10") {
    path = current > 1 ? "/manga-list-p" + current + "/" : "/manga-list/";
  } else if (current > 1) {
    path = "/manga-list-" + type + "-" + state + "-" + sort + "-p" + current + "/";
  } else {
    path = "/manga-list-" + type + "-" + state + "-" + sort + "/";
  }
  var html = fetchOk(path);
  var items = parseCards(html, cat.name);
  return { items: items, hasMore: items.length > 0 && hasNextPage(html, current) };
}

function searchOnce(page, keyword) {
  var current = pageOf(page);
  var path = "/search?title=" + encodeURIComponent(keyword) +
    (current > 1 ? "&page=" + current : "");
  var html = fetchOk(path);
  var items = parseCards(html, "");
  return { items: items, hasMore: items.length > 0 && hasNextPage(html, current) };
}

function search(page, query) {
  var keyword = stripTags(query);
  if (!keyword) return { items: [], hasMore: false };
  var result = searchOnce(page, keyword);
  if (result.items.length === 0) {
    // 站方搜尋索引可能只認簡體：繁轉簡重試一次。
    var simp = toSimplified(keyword);
    if (simp && simp !== keyword) {
      var retry = searchOnce(page, simp);
      if (retry.items.length > 0) return retry;
    }
  }
  return result;
}

function detail(sourceId) {
  var mid = str(sourceId).trim().replace(/^\/+|\/+$/g, "").replace(/bz$/i, "");
  var pre = host.source + ":";
  if (mid.indexOf(pre) === 0) mid = mid.slice(pre.length);
  if (!/^\d+$/.test(mid)) throw new Error("MangaBz漫畫編號無效");
  var detailPath = "/" + mid + "bz/";
  var r = fetchPath(detailPath);
  if (r.status === 404 || !r.body) throw new Error("MangaBz沒有找到這一部漫畫");
  if (r.status < 200 || r.status >= 300) throw new Error("MangaBz請求失敗（HTTP " + r.status + "）");
  // Strip style/script so class-name regexes cannot match CSS.
  var html = r.body.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<script[\s\S]*?<\/script>/gi, "");

  var titleM = /<p class="detail-info-title">\s*([^<]+?)\s*<\/p>/i.exec(html);
  var title = titleM ? stripTags(titleM[1]) : "";
  if (!title) {
    var tm = /<title>([\s\S]*?)<\/title>/i.exec(html);
    title = tm ? stripTags(tm[1]).split("_")[0].trim() : "";
  }
  if (!title) throw new Error("MangaBz沒有找到這一部漫畫");

  var coverM = /<img\s+src="([^"]+)"\s+class="detail-info-cover"/i.exec(html) ||
    /class="detail-info-cover"[^>]*src="([^"]+)"/i.exec(html) ||
    /<img[^>]*class="detail-info-cover"[^>]*src="([^"]+)"/i.exec(html);
  var cover = coverM ? decodeHtml(coverM[1]).replace(/^http:\/\//i, "https://") : "";

  var statusM = /狀態：\s*<span>([^<]+)<\/span>/i.exec(html);
  var status = statusM ? stripTags(statusM[1]) : "";
  var introM = /<p class="detail-info-content">([\s\S]*?)<\/p>/i.exec(html);
  var intro = introM ? stripTags(introM[1]) : "";

  var tags = [];
  var tagRe = /<span class="item">([^<]+)<\/span>/g;
  var tgm;
  while ((tgm = tagRe.exec(html)) !== null) {
    var t = stripTags(tgm[1]);
    if (t && tags.indexOf(t) < 0) tags.push(t);
  }

  // 章節只喺章節表 <div id="chapterlistload"> 入面抽：詳情頁之後嘅
  // 「相關推薦」區塊（其他漫畫嘅最新話）唔喺呢個 div 入面，唔可以掃埋
  // （DM5 1.0.427 教訓：舊寫法令 28 話變 33 話）。
  var chapArea = html;
  var clIdx = html.indexOf("chapterlistload");
  if (clIdx >= 0) {
    var endIdx = html.indexOf("</div>", clIdx);
    chapArea = endIdx > 0 ? html.slice(clIdx, endIdx) : html.slice(clIdx);
  }
  var chapters = [];
  var seenCid = {};
  var epRe = /<a\s+href="\/m(\d+)\/"[^>]*class="detail-list-form-item[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;
  var em;
  while ((em = epRe.exec(chapArea)) !== null) {
    var cid = em[1];
    if (seenCid[cid]) continue;
    seenCid[cid] = true;
    var epName = stripTags(em[2].replace(/<span[\s\S]*?<\/span>/gi, " "));
    if (!epName) continue;
    var numM = /(\d+)/.exec(epName);
    var epNo = numM ? parseInt(numM[1], 10) : (chapters.length + 1);
    chapters.push({
      id: host.chapterId(mid, cid),
      source: host.source,
      title: epName,
      name: epName,
      currentEpisode: epNo,
      pageUrl: BASE + "/m" + cid + "/",
      referer: BASE + detailPath
    });
  }

  var drama = {
    id: host.dramaId(mid),
    source: host.source,
    sourceId: mid,
    title: title,
    name: title,
    remark: chapters.length ? chapters[0].title : "",
    desc: intro,
    intro: intro,
    cover: cover,
    coverUrl: cover,
    tags: tags,
    categoryName: tags[0] || "漫畫",
    totalEpisode: chapters.length,
    episodeCount: chapters.length
  };
  if (status) drama.badges = [status];
  return { drama: drama, chapters: chapters };
}

// CF_CHALLENGE 訊息（同 fetchPath 拋出嘅字串完全一致，App 據此識別挑戰）。
var CF_CHALLENGE_MSG = "CF_CHALLENGE：MangaBz 需要人機驗證（Cloudflare），請喺 App 用瀏覽器完成驗證後再試";

// 攔截／限流類錯誤轉 CF_CHALLENGE（唔係就回 null，照舊處理）。
// 背景：Go 限流器（network_limiter.go）喺 mangabz.com 遇 429／
// Cf-Mitigated: challenge／連續 3 次 403 就記 host backoff（最少 1 分鐘），
// 期間所有請求即刻失敗，Go 錯訊如「mangabz.com HTTP 403，請在 60 秒后重试」
// 唔含 CF_CHALLENGE，舊寫法會逐頁吞晒，變成誤導嘅「暫無圖片」。
// 只認 block 類字眼；普通網絡錯（超時、連接失敗）唔喺度，照舊逐頁吞。
function asCfChallenge(e) {
  var m = String((e && e.message) || "");
  if (/CF_CHALLENGE/.test(m)) return e;
  if (/秒后重试|秒後重試/.test(m)) return new Error(CF_CHALLENGE_MSG);
  if (/HTTP (?:403|429|503)/.test(m)) return new Error(CF_CHALLENGE_MSG);
  if (/验证|驗證/.test(m)) return new Error(CF_CHALLENGE_MSG);
  return null;
}

// WebView bridge 抓純文本／JS 接口時會回傳包咗 <html><body><pre>...</pre></body></html> 嘅 DOM；
// 需先抽出 <pre> 內容並解碼 HTML 實體（&amp;／&lt;／&gt;），eval 先唔會 SyntaxError。
function extractAshxScript(raw) {
  var s = str(raw).trim();
  if (!s) return "";
  if (s.charAt(0) === "<" || /<pre[\s>]/i.test(s)) {
    var preM = /<pre[^>]*>([\s\S]*?)<\/pre>/i.exec(s);
    if (preM) {
      s = decodeHtml(preM[1].replace(/<[^>]+>/g, ""));
    } else {
      var bodyM = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(s);
      s = decodeHtml(str(bodyM ? bodyM[1] : s).replace(/<[^>]+>/g, ""));
    }
  }
  return s;
}

function comicPages(task) {
  var ch = (task && task.chapter) || {};
  var pageUrl = str(ch.pageUrl || "");
  var cid = "";
  var pm = /\/m(\d+)\//.exec(pageUrl);
  if (pm) {
    cid = pm[1];
  } else {
    var parts = str(ch.id || "").split(":");
    var tail = parts[parts.length - 1] || "";
    if (/^\d+$/.test(tail)) cid = tail;
  }
  if (!cid) throw new Error("MangaBz章節地址無效");
  var chapterUrl = BASE + "/m" + cid + "/";
  var html;
  try {
    html = fetchOk("/m" + cid + "/", chapterUrl);
  } catch (e) {
    // 章節頁撞攔截／限流就轉 CF_CHALLENGE，唔好原樣拋 Go backoff 訊息；
    // 其他錯（例如請求失敗）照舊原樣拋。
    var cf = asCfChallenge(e);
    if (cf) throw cf;
    throw e;
  }

  // 章節頁內嵌 MANGABZ_CID／MID／IMAGE_COUNT／VIEWSIGN／VIEWSIGN_DT；
  // 圖片經 chapterimage.ashx 逐頁攞（chapter.js ajaxloadimage 證實參數）。
  var cidM = /MANGABZ_CID\s*=\s*(\d+)/.exec(html);
  var midM = /MANGABZ_MID\s*=\s*(\d+)/.exec(html);
  var countM = /MANGABZ_IMAGE_COUNT\s*=\s*(\d+)/.exec(html);
  var signM = /MANGABZ_VIEWSIGN\s*=\s*"([^"]*)"/.exec(html);
  var dtM = /MANGABZ_VIEWSIGN_DT\s*=\s*"([^"]*)"/.exec(html);
  if (!cidM || !countM) throw new Error("MangaBz這一話缺少頁面地址");
  var total = parseInt(countM[1], 10);
  if (!(total > 0)) throw new Error("MangaBz這一話缺少頁面地址");
  if (total > 500) total = 500;
  var realCid = cidM[1];
  var realMid = midM ? midM[1] : "";
  var sign = signM ? signM[1] : "";
  var dt = dtM ? dtM[1] : "";

  var pages = [];
  var seen = {};
  function addPage(u) {
    if (u && !seen[u]) {
      seen[u] = true;
      // 圖片 Referer 必須係章節頁 URL（站根／無 Referer 會 403，實證）。
      pages.push({ url: u, referer: chapterUrl });
    }
  }
  for (var p = 1; p <= total; p++) {
    var q = "/chapterimage.ashx?cid=" + realCid + "&page=" + p +
      "&key=&_cid=" + realCid + "&_mid=" + realMid +
      "&_dt=" + encodeURIComponent(dt) +
      "&_sign=" + encodeURIComponent(sign);
    var data;
    try {
      data = fetchOk(q, chapterUrl);
    } catch (e) {
      // 單頁失敗跳過（DM5 慣例）；攔截／限流／驗證類錯誤唔好吞，直接拋
      // CF_CHALLENGE，等 App 可以提示瀏覽器驗證（1.0.429 修復：Go backoff
      // 錯唔含 CF_CHALLENGE，舊寫法會 13 頁全部吞晒變「暫無圖片」）。
      var cf = asCfChallenge(e);
      if (cf) throw cf;
      continue;
    }
    var scriptData = extractAshxScript(data);
    var urls = [];
    try {
      // 注意：一定要 var d，唔可以用 let／const——packer 回傳本身
      // 包含 `var d;`，同名 let 會 SyntaxError（Node 24 實證）。
      var d;
      eval(scriptData);
      if (Array.isArray(d)) urls = d;
    } catch (e) {
      urls = [];
    }
    if (!urls.length) {
      var um;
      var urlRe = /https?:\/\/[^"'\s]+\.(?:jpg|jpeg|png|webp)(?:\?[^"'\s]*)?/gi;
      while ((um = urlRe.exec(scriptData)) !== null) urls.push(um[0]);
    }
    // 每 call 回 [當頁, 下一頁]（尾頁只回 [尾頁]），只取 d[0]，
    // 下一頁由下一輪 call 負責；去重保序。
    if (urls.length) addPage(urls[0]);
  }
  if (!pages.length) throw new Error("MangaBz此章節暫無圖片");
  return { pages: pages };
}

function suggestions(query) {
  // Fires while typing: never throw. A single page-1 search,
  // failing soft with [].
  try {
    var keyword = stripTags(query);
    if (!keyword || keyword.length > 256) return [];
    var result = search(1, keyword);
    var items = (result && result.items) || [];
    var names = [];
    for (var i = 0; i < items.length && names.length < 8; i++) {
      var title = str((items[i] && items[i].title) || "").trim();
      if (title && title !== keyword && names.indexOf(title) < 0) names.push(title);
    }
    return names;
  } catch (e) {
    return [];
  }
}

function resolveMedia(task) {
  throw new Error("漫畫模組不支援播放，請用漫畫閱讀器");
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
  suggestions: suggestions
};
