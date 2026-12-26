// 禁漫天堂 (18comic.vip / JMComic) module for Hopeapp — generic comic
// capability (capabilities: ["search", "comic", "account", "library"],
// manifest comic:true). Built from RESEARCH.md (jmcomic library
// HTML-client regexes + live Edge verification 2026-12-02). Reading
// needs no login. HTML domains sit behind Cloudflare: fetchHtml
// detects the challenge page and throws CF_CHALLENGE + Cloudflare
// 人机验证 so the app self-heal offers in-app WebView verification
// (browserFetch). Image CDN is open. comicPages returns page image
// URLs plus per-page band counts (the site's horizontal-band
// scramble); the Go core reverses the bands. resolveMedia throws:
// comics are read, not played.
// 1.0.118: 每周連載 category (/serialization/{day}, day 1=Mon..7=Sun,
// 0=completed; live-verified) + member login (browser auth, manual
// save; cookies via account setCookies, password never stored) +
// favorites library sync (MissAV pattern: libraryKinds favorites,
// libraryItems/libraryWrite; sourceId = album_id).
// 1.0.356: core-thrown 403/backoff challenge errors (host.fetch throws
// before returning a body, so checkChallenge never ran and the error
// carried no CF_CHALLENGE marker) are converted to CF_CHALLENGE in
// fetchHtml/fetchAuthedHtml/refreshDomains so the app self-heal guides
// to browser verification. Favorites sync died on exactly this.
var SITE = "https://18comic.vip";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
var DEFAULT_CDN = "cdn-msp2.18comic.vip";
var CDN_LIST = [
  "cdn-msp.18comic.vip",
  "cdn-msp2.18comic.vip",
  "cdn-msp.jmapiproxy1.cc",
  "cdn-msp.jmapiproxy2.cc",
  "cdn-msp2.jmapiproxy2.cc",
  "cdn-msp3.jmapiproxy2.cc",
  "cdn-msp.jmapinodeudzn.net",
  "cdn-msp3.jmapinodeudzn.net"
];
// Current web domains (jmcomicgo.org, 2026-12-02). Refreshed from the
// publishing page when the current base fails; see refreshDomains.
var DEFAULT_DOMAINS = [
  "18comic.vip",
  "jmcomic-zzz.one",
  "jmcomic-zzz.org",
  "comic18j-fufi.com",
  "comic18j-bubu.com",
  "comic18j-kiki.com"
];

var CATEGORIES = [
  { id: "weekly", name: "每周連載" },
  { id: "doujin", name: "同人" },
  { id: "single", name: "单本" },
  { id: "short", name: "短篇" },
  { id: "another", name: "其他" },
  { id: "hanman", name: "韩漫" },
  { id: "meiman", name: "美漫" },
  { id: "doujin_cosplay", name: "cosplay" },
  { id: "3D", name: "3D" },
  { id: "english_site", name: "英文" }
];
var CATEGORY_SET = {};
var CATEGORY_NAMES = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CATEGORY_SET[CATEGORIES[ci].id] = true;
  CATEGORY_NAMES[CATEGORIES[ci].id] = CATEGORIES[ci].name;
}

var SORT_VALUES = { "": "mr", mr: "mr", mv: "mv", mp: "mp", tf: "tf", tr: "tr", md: "md" };
var TIME_VALUES = { "": "a", a: "a", t: "t", w: "w", m: "m" };
var SUB_VALUES = {
  "": "", chinese: "chinese", japanese: "japanese", CG: "CG",
  youth: "youth", other: "other", "3d": "3d", cosplay: "cosplay"
};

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

// Same CF detection as 7MMTV: markers in the first 16KB only.
function checkChallenge(body) {
  var head = String(body || "").slice(0, 16384);
  if (head.indexOf("Just a moment") >= 0 ||
      head.indexOf("challenges.cloudflare.com") >= 0 ||
      head.indexOf("_cf_chl_opt") >= 0) {
    throw challengeError();
  }
}

function challengeError() {
  return new Error("禁漫天堂 CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
}

// 核心直連抓頁撞 CF 挑戰時 host.fetch 會直接拋錯，唔會返 body 畀 JS
// （acceptStatus 只認 JSON body，HTML 挑戰頁行 catalogResponseError），
// 錯誤係核心格式「<host> HTTP 403：站点要求浏览器验证，当前请求无法通过」，
// 之後 limiter backoff 仲會變「...请在 N 秒后重试」——兩者都冇
// CF_CHALLENGE 標記，app 自愈認唔出、唔會引導去瀏覽器驗證。所以凡係
// 挑戰類錯誤都要喺模組側轉返 CF_CHALLENGE 先拋（1.0.356）。
function isChallengeError(e) {
  var msg = String((e && e.message) || e || "");
  return /CF_CHALLENGE|站点要求浏览器验证|站點要求瀏覽器驗證|Cloudflare|完成人机验证/.test(msg);
}

function isForbiddenError(e) {
  var msg = String((e && e.message) || e || "");
  return /HTTP 403/.test(msg);
}

function domains() {
  try {
    var cached = host.cacheGet("jmcomic:domains");
    if (typeof cached === "string" && cached) {
      var parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length) {
        return parsed;
      }
    }
  } catch (e) {}
  return DEFAULT_DOMAINS.slice();
}

function refreshDomains() {
  // jmcomicgo.org is reachable without challenge (RESEARCH.md). Extract
  // domains containing "jm"/"comic" like the library's analyse_jm_pub_html.
  try {
    var res = host.fetch({
      url: "https://jmcomicgo.org/",
      headers: { "User-Agent": USER_AGENT },
      timeoutMs: 20000,
      limit: 2 * 1024 * 1024,
      acceptStatus: [400, 403, 404, 500]
    });
    var html = String(res.body || "");
    checkChallenge(html);
    var found = [];
    var re = /([a-z0-9-]+\.)+(com|vip|one|org|net|cc)/g;
    var m;
    while ((m = re.exec(html)) !== null) {
      var d = m[0].toLowerCase();
      if ((d.indexOf("jm") >= 0 || d.indexOf("comic") >= 0) &&
          d !== "jmcomicgo.org" && found.indexOf(d) < 0) {
        found.push(d);
      }
    }
    if (found.length) {
      try {
        host.cacheSet("jmcomic:domains", JSON.stringify(found), 6 * 60 * 60 * 1000);
      } catch (e) {}
      return found;
    }
  } catch (e) {
    if (isChallengeError(e)) {
      throw challengeError();
    }
  }
  return domains();
}

function fetchHtml(path, referer) {
  var bases = domains();
  var lastError = null;
  var sawForbidden = false;
  for (var attempt = 0; attempt < 2; attempt++) {
    for (var i = 0; i < bases.length; i++) {
      var url = "https://" + bases[i] + path;
      try {
        var res = host.fetch({
          url: url,
          headers: { Referer: referer || ("https://" + bases[i] + "/"), "User-Agent": USER_AGENT },
          timeoutMs: 25000,
          limit: 6 * 1024 * 1024,
          acceptStatus: [400, 403, 404, 500]
        });
        var body = String(res.body || "");
        checkChallenge(body);
        if (body && body.indexOf("<") >= 0) {
          return body;
        }
        lastError = new Error("禁漫天堂沒有返回頁面");
      } catch (e) {
        // 明確挑戰錯誤即刻轉 CF_CHALLENGE 交 app 自愈，唔再逐個鏡像
        // 試落去（每個 403 都會餵 limiter backoff，越試越鎖）。
        if (isChallengeError(e)) {
          throw challengeError();
        }
        if (isForbiddenError(e)) {
          sawForbidden = true;
        }
        lastError = e;
      }
    }
    if (attempt === 0) {
      bases = refreshDomains();
    }
  }
  // 全部鏡像都 403：站方整體 CF 封鎖，驗證先係解法。
  if (sawForbidden) {
    throw challengeError();
  }
  throw lastError || new Error("禁漫天堂連接失敗");
}

function extract(pattern, text, index) {
  var match = new RegExp(pattern).exec(text);
  return match ? decodeHtml(match[index || 1]) : "";
}

function validCategory(category) {
  return !!CATEGORY_SET[String(category)];
}

function categories() {
  return CATEGORIES.slice();
}

// 每周連載 day values (live-verified 2026-12-02): /serialization/{n}
// with n = 1..7 for 周一..周日 and 0 for 已完結. The default ("")
// resolves to today's weekday at request time, like the site's own
// tab strip highlighting today.
var WEEKLY_DAY_VALUES = { "": "", "0": "0", "1": "1", "2": "2", "3": "3", "4": "4", "5": "5", "6": "6", "7": "7" };

function filters(category) {
  if (String(category) === "weekly") {
    return [
      {
        id: "day",
        name: "星期",
        options: [
          { id: "", name: "今日" },
          { id: "1", name: "周一" },
          { id: "2", name: "周二" },
          { id: "3", name: "周三" },
          { id: "4", name: "周四" },
          { id: "5", name: "周五" },
          { id: "6", name: "周六" },
          { id: "7", name: "周日" },
          { id: "0", name: "已完結" }
        ]
      }
    ];
  }
  return [
    {
      id: "sort",
      name: "排序",
      options: [
        { id: "", name: "最新" },
        { id: "mv", name: "最多点阅" },
        { id: "mp", name: "最多图片" },
        { id: "tf", name: "最多爱心" },
        { id: "tr", name: "评分" },
        { id: "md", name: "评论" }
      ]
    },
    {
      id: "time",
      name: "时间",
      options: [
        { id: "", name: "全部" },
        { id: "t", name: "今天" },
        { id: "w", name: "本周" },
        { id: "m", name: "本月" }
      ]
    },
    {
      id: "sub",
      name: "子分类",
      options: [
        { id: "", name: "全部" },
        { id: "chinese", name: "汉化" },
        { id: "japanese", name: "日语" },
        { id: "CG", name: "CG" },
        { id: "youth", name: "青年向" },
        { id: "other", name: "其他" },
        { id: "3d", name: "3D" },
        { id: "cosplay", name: "cosplay" }
      ]
    }
  ];
}

function normFilters(f) {
  f = f || {};
  var sort = SORT_VALUES[String(f.sort || "")];
  var time = TIME_VALUES[String(f.time || "")];
  var sub = SUB_VALUES[String(f.sub || "")];
  var day = WEEKLY_DAY_VALUES[String(f.day || "")];
  return {
    o: sort === undefined ? "mr" : sort,
    t: time === undefined ? "a" : time,
    sub: sub === undefined ? "" : sub,
    day: day === undefined ? "" : day
  };
}

function weeklyDay(dayFilter) {
  if (dayFilter !== "") {
    return dayFilter;
  }
  // Default: today's weekday (JS getDay: 0=Sunday..6=Saturday;
  // site: 1=周一..7=周日).
  var jsDay = new Date().getDay();
  return String(jsDay === 0 ? 7 : jsDay);
}

function coverUrl(albumId, cdn) {
  return "https://" + (cdn || DEFAULT_CDN) + "/media/albums/" + albumId + "_3x4.jpg";
}

function cdnFromHtml(html) {
  var m = /src="https:\/\/([^"/]+)\/media\/albums\/blank/.exec(html || "");
  if (m) {
    return m[1];
  }
  var m2 = /https:\/\/([^"/]+)\/media\/albums\/\d+/.exec(html || "");
  return m2 ? m2[1] : DEFAULT_CDN;
}

function isBadgeText(text) {
  // View-count / like badges and nav labels that must never become a title.
  var t = String(text || "").trim();
  if (!t) {
    return true;
  }
  if (/^\d+(\.\d+)?[KMB]?\+?$/i.test(t)) {
    return true;
  }
  // Punctuation-only leftovers (tag-row separators after link strip).
  if (!/[A-Za-z0-9\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/.test(t)) {
    return true;
  }
  // Card meta lines (author / tag rows) are not titles.
  if (/^(作者|標籤|标签|分类|分類)[:：]/.test(t)) {
    return true;
  }
  return /^(會員登錄\/註冊|登錄|註冊|登录|注册|首頁|首页|隨便看|随便看|隨機|随机|收藏|刪除|删除|下載|下载|閱讀|阅读|開始閱讀|开始阅读|上一頁|下一頁|上一页|下一页|更多|查看更多|一抽入魂|打賞JM|打赏JM)$/.test(t);
}

function coverImgAttr(after, albumId, attr) {
  // Title/alt of the album cover <img> (src or data-original points at
  // media/albums/{id}...). Falls back to the first <img> carrying the
  // attribute when no cover-pattern img is present.
  var re = /<img\b[^>]*>/g;
  var m;
  var fallback = "";
  while ((m = re.exec(after)) !== null) {
    var tag = m[0];
    var am = new RegExp("\\b" + attr + "=\"([^\"]*)\"").exec(tag);
    if (!am) {
      continue;
    }
    var val = decodeHtml(am[1]);
    if (albumId && tag.indexOf("/media/albums/" + albumId) >= 0) {
      return val;
    }
    if (!fallback) {
      fallback = val;
    }
  }
  return fallback;
}

function cardTitle(tag, after, albumId) {
  // Real listing markup (Wayback snapshot of 18comic.vip/albums +
  // hect0x7 JMComic parser patterns, verified 2026-12-04): the cover
  // <img> inside the album anchor carries title="REAL TITLE" (and
  // alt), and the visible title is <span class="video-title
  // title-truncate m-t-5">. The title-truncate DIVs that follow are
  // the author line and the tag row — never titles.
  //
  // 1) Cover image title attribute (canonical on category + search).
  var title = coverImgAttr(after, albumId, "title");
  if (title && !isBadgeText(title)) {
    return title;
  }
  // 2) The anchor's own title attribute.
  var tm = /\btitle="([^"]*)"/.exec(tag);
  title = tm ? decodeHtml(tm[1]) : "";
  if (title && !isBadgeText(title)) {
    return title;
  }
  // 3) Visible title element: <span class="video-title ..."> on
  // listing pages, <div class="video-title ..."> on favorites.
  var vm = /<(?:span|div)[^>]*class="[^"]*video-title[^"]*"[^>]*>([\s\S]*?)<\/(?:span|div)>/.exec(after);
  if (vm) {
    title = stripTags(vm[1].replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, " "));
    if (!title && albumId) {
      var lm = new RegExp("<a\\b[^>]*href=\"/album/" + albumId + "(?:/[^\"]*)?\"[^>]*>([\\s\\S]*?)<\\/a>").exec(vm[1]);
      title = lm ? stripTags(lm[1]) : "";
    }
    if (title && !isBadgeText(title)) {
      return title;
    }
  }
  // 4) Cover image alt text.
  title = coverImgAttr(after, albumId, "alt");
  if (title && !isBadgeText(title)) {
    return title;
  }
  // 5) A title-truncate DIV. Real cards use these for the author
  // line (hidden-xs) and tag row (tags): stripping their anchors
  // leaves only "作者:" / "標籤: , ," which isBadgeText rejects, so
  // they fall through safely; a div carrying plain title text (or an
  // album link with the title) still wins here.
  var dmRe = /<div[^>]*class="([^"]*title-truncate[^"]*)"[^>]*>([\s\S]*?)<\/div>/g;
  var dm;
  while ((dm = dmRe.exec(after)) !== null) {
    if (albumId) {
      var lm2 = new RegExp("<a\\b[^>]*href=\"/album/" + albumId + "(?:/[^\"]*)?\"[^>]*>([\\s\\S]*?)<\\/a>").exec(dm[2]);
      title = lm2 ? stripTags(lm2[1]) : "";
      if (title && !isBadgeText(title)) {
        return title;
      }
    }
    title = stripTags(dm[2].replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, " "));
    if (title && !isBadgeText(title)) {
      return title;
    }
  }
  // 6) Anchor inner text up to </a>, with badge spans removed first.
  var end = after.indexOf("</a>");
  var inner = end >= 0 ? after.slice(0, end) : after;
  inner = inner.replace(/<span[^>]*class="[^"]*(?:badge|label|views?|likes?)[^"]*"[^>]*>[\s\S]*?<\/span>/g, " ");
  title = stripTags(inner);
  if (title && !isBadgeText(title)) {
    return title;
  }
  return "";
}

function cardsFromHtml(html, category) {
  var items = [];
  var byId = {};
  var cdn = cdnFromHtml(html);
  var pattern = /<a\b[^>]*href="\/album\/(\d+)(?:\/[^"]*)?"[^>]*>/g;
  var anchors = [];
  var match;
  while ((match = pattern.exec(html)) !== null) {
    anchors.push({ id: match[1], tag: match[0], start: match.index, end: pattern.lastIndex });
  }
  for (var i = 0; i < anchors.length; i++) {
    var anchor = anchors[i];
    // A card links to its album more than once (cover link, then the
    // title link inside title-truncate). Group consecutive same-album
    // anchors into one card and search the whole card region (up to
    // the next different album) so the title element after the cover
    // link is in scope, without bleeding into following cards.
    var j = i;
    while (j + 1 < anchors.length && anchors[j + 1].id === anchor.id) {
      j++;
    }
    var nextStart = j + 1 < anchors.length ? anchors[j + 1].start : html.length;
    var regionEnd = Math.min(nextStart, anchor.end + 3000);
    var after = html.slice(anchor.end, regionEnd);
    var title = cardTitle(anchor.tag, after, anchor.id);
    for (var k = i + 1; !title && k <= j; k++) {
      title = cardTitle(anchors[k].tag, html.slice(anchors[k].end, regionEnd), anchor.id);
    }
    i = j;
    var existing = byId[anchor.id];
    if (existing) {
      // A banner/featured link to the same album may precede the real
      // card without carrying a title; upgrade a fallback/badge title
      // when a later occurrence yields the real title.
      if (title && (existing.title === "JM" + anchor.id || isBadgeText(existing.title))) {
        existing.title = title;
        existing.name = title;
      }
      continue;
    }
    if (!title) {
      // Nav links (隨便看 random, lottery icons) point at an album but
      // carry no album cover (media/albums/{id}) and no title; they
      // are not cards.
      if (after.indexOf("/media/albums/" + anchor.id) < 0) {
        continue;
      }
      title = "JM" + anchor.id;
    }
    var item = {
      id: host.dramaId(anchor.id),
      source: host.source,
      sourceId: anchor.id,
      title: title,
      name: title,
      cover: coverUrl(anchor.id, cdn),
      categoryName: category ? (CATEGORY_NAMES[category] || "") : ""
    };
    byId[anchor.id] = item;
    items.push(item);
  }
  return items;
}

function hasNextPage(html, page) {
  if (/[?&]page=(\d+)/.test(html)) {
    var max = 1;
    var re = /[?&]page=(\d+)/g;
    var m;
    while ((m = re.exec(html)) !== null) {
      var p = parseInt(m[1], 10);
      if (p > max) {
        max = p;
      }
    }
    return page < max;
  }
  return false;
}

function catalogPage(page, category, filtersArg) {
  if (!validCategory(category)) {
    throw new Error("禁漫天堂沒有分類 " + category);
  }
  var current = page > 0 ? page : 1;
  var f = normFilters(filtersArg);
  if (String(category) === "weekly") {
    // 每周連載：/serialization/{day}?page={n}. The page shows no
    // pagination UI but ?page=N works server-side (live-verified),
    // so hasNextPage link scanning cannot be used: a full page
    // (live: ~53 cards on a weekday, ~200 completed) means more,
    // an empty or short page ends the list.
    var day = weeklyDay(f.day);
    var wpath = "/serialization/" + day + "?page=" + current;
    var whtml = fetchHtml(wpath);
    var witems = cardsFromHtml(whtml, "weekly");
    return { items: witems, hasMore: witems.length >= 20 || hasNextPage(whtml, current) };
  }
  var path = "/albums/" + category;
  if (f.sub) {
    path += "/sub/" + f.sub;
  }
  path += "?page=" + current + "&o=" + f.o + "&t=" + f.t;
  var html = fetchHtml(path);
  var items = cardsFromHtml(html, String(category));
  return { items: items, hasMore: items.length > 0 && hasNextPage(html, current) };
}

function albumCardFromDetailHtml(html, albumId, category) {
  var title = extract("id=\"book-name\"[^>]*>([\\s\\S]*?)<", html) ||
    extract("id=\"book-name\"[^>]*>([^<]+)", html) || ("JM" + albumId);
  return {
    id: host.dramaId(albumId),
    source: host.source,
    sourceId: albumId,
    title: title,
    name: title,
    cover: coverUrl(albumId, cdnFromHtml(html)),
    categoryName: category ? (CATEGORY_NAMES[category] || "") : ""
  };
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = page > 0 ? page : 1;
  var f = normFilters(filtersArg);
  var category = "";
  // search may be called with a category filter via filtersArg.category
  if (filtersArg && filtersArg.category && validCategory(filtersArg.category)) {
    category = String(filtersArg.category);
  }
  var path = "/search/photos";
  if (category) {
    path += "/" + category;
    if (f.sub) {
      path += "/sub/" + f.sub;
    }
  }
  path += "?main_tag=0&search_query=" + encodeURIComponent(keyword) +
    "&page=" + current + "&o=" + f.o + "&t=" + f.t;
  var html = fetchHtml(path);
  // Bare JM number redirects to the album page.
  if (html.indexOf("book-name") >= 0 && /\/album\/\d+/.test(html) === false) {
    var idm = /JM(\d+)/.exec(html) || /\/photo\/(\d+)/.exec(html);
    if (idm) {
      return { items: [albumCardFromDetailHtml(html, idm[1], category)], hasMore: false };
    }
  }
  if (html.indexOf("book-name") >= 0 && cardsFromHtml(html, category).length === 0) {
    var idm2 = /JM(\d+)/.exec(html);
    if (idm2) {
      return { items: [albumCardFromDetailHtml(html, idm2[1], category)], hasMore: false };
    }
  }
  var items = cardsFromHtml(html, category);
  return { items: items, hasMore: items.length > 0 && hasNextPage(html, current) };
}

function decodeEmbeddedHtml(html) {
  var m = /const html = base64DecodeUtf8\("([^"]+)"\)/.exec(html);
  if (!m) {
    return html;
  }
  try {
    return host.utf8Decode(host.base64Decode(m[1]));
  } catch (e) {
    return html;
  }
}

function chapterNumber(label) {
  var m = /第\s*(\d+)\s*[话話]/.exec(label || "");
  if (m) {
    return parseInt(m[1], 10);
  }
  m = /^\s*(\d+)\s*$/.exec(label || "");
  return m ? parseInt(m[1], 10) : 0;
}

// Episode-title rule: a chapter title that is purely a chapter
// number ("第3话", "第12回", "Chapter 5", "698話") carries no real
// name, so it is shown as the plain number only ("3", "12", "5",
// "698"). Titles with a real name ("第3話 決戰", "第00話前傳") and
// volumes ("第01卷") are left untouched.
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

function shortChapterLabel(label, num) {
  var t = String(label || "").trim();
  // The app truncates long episode names; prefer the plain chapter
  // number whenever a chapter number is known and the raw label is long.
  if (num > 0 && (t.length > 10 || /[：:·・\-—]/.test(t))) {
    return String(num);
  }
  if (t.length > 20) {
    return t.slice(0, 20);
  }
  return t;
}

// Chapter-list scope: prefer the .episode-list container so page
// chrome (recommendations, download menus, nav) can never leak
// phantom chapters into the list. Pages without the container fall
// back to the whole document, but the per-<li> pairing below still
// prevents cross-segment number mismatches.
function episodeScope(html) {
  var idx = html.search(/class="[^"]*episode-list/);
  if (idx < 0) {
    return html;
  }
  var start = html.lastIndexOf("<div", idx);
  if (start < 0) {
    return html;
  }
  var depth = 0;
  var pos = start;
  var tagPattern = /<div\b|<\/div\s*>/g;
  tagPattern.lastIndex = start;
  var tm;
  while ((tm = tagPattern.exec(html)) !== null) {
    if (tm[0].charAt(1) === "/") {
      depth--;
      if (depth === 0) {
        pos = tm.index + tm[0].length;
        break;
      }
    } else {
      depth++;
    }
  }
  return depth === 0 ? html.slice(start, pos) : html.slice(start);
}

function parseChapters(html, albumId) {
  var scope = episodeScope(html);
  var byId = {};
  var order = [];
  var anchorIds = {};
  function add(photoId, label) {
    if (!photoId) {
      return;
    }
    var num = chapterNumber(label);
    var existing = byId[photoId];
    if (existing) {
      // Prefer a numbered label over nav text like 開始閱讀 for the
      // same photo id (chapter 1 is also the "start reading" target).
      if (!existing.num && num) {
        existing.num = num;
        existing.label = label;
      }
      return;
    }
    var entry = { photoId: photoId, num: num, label: label || "" };
    byId[photoId] = entry;
    order.push(entry);
  }
  // Primary: chapter anchors linking to /photo/{id} with label text,
  // restricted to the chapter-list scope.
  var anchorPattern = /<a\b[^>]*href="\/photo\/(\d+)\/?(?:[?#][^"]*)?"[^>]*>([\s\S]*?)<\/a>/g;
  var am;
  while ((am = anchorPattern.exec(scope)) !== null) {
    anchorIds[am[1]] = true;
    add(am[1], stripTags(am[2]));
  }
  // Fallback/merge: data-album <li> items (documented library
  // pattern). Pairing is strictly within the same <li>: the photo id
  // comes from that item's own data-album (or its own /photo/ anchor)
  // and the number from that item's own text. The old fallback
  // scanned up to 4000 chars past each data-album for the next
  // "第N话" anywhere on the page, which mismatched numbers across
  // items (e.g. chapter 359 got numbered 363 from later page text).
  // On pages that have /photo/ anchors, an <li> only counts when its
  // id also appears as an anchor, so non-chapter data-album elements
  // cannot create ghost chapters. Anchor-less pages (plain <li>
  // lists) still pair within the item.
  var hasAnchors = Object.keys(anchorIds).length > 0;
  var liPattern = /<li\b([^>]*)>([\s\S]*?)<\/li>/g;
  var lm;
  while ((lm = liPattern.exec(scope)) !== null) {
    var attrs = lm[1] || "";
    var inner = lm[2] || "";
    var idm = /data-album="(\d+)"/.exec(attrs) ||
      /href="\/photo\/(\d+)\/?(?:[?#][^"]*)?"/.exec(inner);
    if (!idm) {
      continue;
    }
    if (hasAnchors && !anchorIds[idm[1]]) {
      continue;
    }
    add(idm[1], stripTags(inner));
  }
  // Chapters whose label carries no number take a position-derived
  // number (previous chapter's number + 1, else document idx+1)
  // instead of any borrowed cross-segment number.
  var numbered = 0;
  order.forEach(function (e) { if (e.num) { numbered++; } });
  order.forEach(function (e, idx) {
    if (!e.num) {
      e.num = idx > 0 && order[idx - 1].num ? order[idx - 1].num + 1 : idx + 1;
    }
  });
  if (numbered >= Math.ceil(order.length / 2)) {
    order.sort(function (x, y) { return x.num - y.num; });
  }
  // Display numbering follows position (1..N) after sorting by the
  // label number: JM's own labels can skip numbers (e.g. the last
  // label reads "第364话" on a 360-chapter album), which showed as a
  // jump in the episode grid. Content order still comes from the
  // label sort above; only the shown number (currentEpisode and
  // numeric titles) is the position, so the grid is always
  // continuous with no gaps and no going backwards.
  var chapters = [];
  order.forEach(function (e, idx) {
    var pos = idx + 1;
    var label = shortChapterLabel(e.label, pos);
    if (!label || /^(開始閱讀|开始阅读|分頁閱讀|分页阅读|下載|下载)$/.test(label)) {
      label = String(pos);
    }
    label = plainChapterTitle(label);
    if (/^\d+$/.test(label)) {
      label = String(pos);
    }
    chapters.push({
      id: host.chapterId(albumId, e.photoId),
      source: host.source,
      title: label,
      currentEpisode: pos,
      pageUrl: SITE + "/photo/" + e.photoId,
      referer: SITE + "/",
      vip: false
    });
  });
  return chapters;
}

function detail(sourceId) {
  var albumId = String(sourceId || "").replace(/^JM/i, "").trim();
  if (!/^\d+$/.test(albumId)) {
    throw new Error("禁漫天堂沒有找到這一部漫畫");
  }
  var html = decodeEmbeddedHtml(fetchHtml("/album/" + albumId));
  var title = extract("id=\"book-name\"[^>]*>([\\s\\S]*?)<", html) ||
    extract("id=\"book-name\"[^>]*>([^<]+)", html);
  if (!title) {
    throw new Error("禁漫天堂沒有找到這一部漫畫");
  }
  var cdn = cdnFromHtml(html);
  var tags = [];
  var tagPattern = /<span[^>]*itemprop="(?:genre|author)"[^>]*>([\s\S]*?)<\/span>/g;
  var tm;
  while ((tm = tagPattern.exec(html)) !== null) {
    var inner = tm[1];
    var am = /<a[^>]*>([^<]+)<\/a>/g;
    var a;
    var got = false;
    while ((a = am.exec(inner)) !== null) {
      var t = decodeHtml(a[1]);
      if (t && tags.indexOf(t) < 0) {
        tags.push(t);
        got = true;
      }
    }
    if (!got) {
      var t2 = stripTags(inner);
      if (t2 && tags.indexOf(t2) < 0) {
        tags.push(t2);
      }
    }
  }
  var desc = extract("叙述[：:]\\s*([\\s\\S]*?)</h2>", html) || "";
  desc = stripTags(desc);
  var chapters = parseChapters(html, albumId);
  if (!chapters.length) {
    chapters.push({
      id: host.chapterId(albumId, albumId),
      source: host.source,
      title: "1",
      currentEpisode: 1,
      pageUrl: SITE + "/photo/" + albumId,
      referer: SITE + "/",
      vip: false
    });
  }
  var drama = {
    id: host.dramaId(albumId),
    source: host.source,
    sourceId: albumId,
    title: title,
    name: title,
    intro: desc,
    cover: coverUrl(albumId, cdn),
    tags: tags,
    categoryName: "",
    totalEpisode: chapters.length
  };
  return { drama: drama, chapters: chapters };
}

function bandCount(aid, scrambleId, filename) {
  if (aid < scrambleId) {
    return 0;
  }
  if (aid < 268850) {
    return 10;
  }
  var x = aid < 421926 ? 10 : 8;
  var noExt = String(filename).replace(/\.[^.]+$/, "");
  var hex = host.hexEncode(host.md5(host.utf8Encode(String(aid) + noExt)));
  var last = hex.charAt(hex.length - 1);
  return (last.charCodeAt(0) % x) * 2 + 2;
}

function comicPages(task) {
  var chapter = (task && task.chapter) || {};
  var photoId = "";
  var pageUrl = String(chapter.pageUrl || "");
  var pm = /\/photo\/(\d+)/.exec(pageUrl);
  if (pm) {
    photoId = pm[1];
  } else {
    var id = String(chapter.id || "");
    var pos = id.lastIndexOf(":");
    photoId = pos >= 0 ? id.slice(pos + 1) : id;
  }
  if (!/^\d+$/.test(photoId)) {
    throw new Error("禁漫天堂這一話缺少頁面地址");
  }
  var html = decodeEmbeddedHtml(fetchHtml("/photo/" + photoId));
  var scrambleMatch = /var scramble_id = (\d+);/.exec(html);
  var scrambleId = scrambleMatch ? parseInt(scrambleMatch[1], 10) : 0;
  var arrMatch = /var page_arr = (\[[\s\S]*?\]);/.exec(html);
  if (!arrMatch) {
    throw new Error("禁漫天堂這一話沒有頁面清單");
  }
  var names;
  try {
    names = JSON.parse(arrMatch[1]);
  } catch (e) {
    throw new Error("禁漫天堂頁面清單解析失敗");
  }
  var cdn = cdnFromHtml(html);
  var aid = parseInt(photoId, 10);
  var pages = [];
  for (var i = 0; i < names.length; i++) {
    var fn = String(names[i]);
    pages.push({
      url: "https://" + cdn + "/media/photos/" + photoId + "/" + fn,
      referer: SITE + "/",
      bands: bandCount(aid, scrambleId, fn)
    });
  }
  return { pages: pages };
}

// ---- 會員登入與收藏（1.0.118；capabilities: account, library）----
// 登入經 app 內瀏覽器完成（manifest auth type=browser、
// saveMode=manual：cf_clearance 會喺登入之前出現，auto 保存會存低
// 未登入 cookie，所以要手動保存）。Cookie＋UA 經
// account("setCookies") 存入 host state（跟 MissAV/supjav-cookie
// 先例，不存密碼）。收藏頁 URL 帶 username，瀏覽器登入後模組唔知
// username——由已登入頁面嘅 /user/{username}/ 連結刮取並存起
// （live 已確認已登入頁有 /user/{username}/notice 等連結）。
// 收藏列表/寫入接口跟開源 jmcomic 庫 HTML client 文件
// （RESEARCH.md「Login + favorites + weekly」），未經真站登入驗證。

var SESSION_KEY = "jmcomic-session";

function loadSession() {
  var empty = { v: 1, cookie: "", ua: "", username: "" };
  var raw = "";
  try {
    raw = host.loadState(SESSION_KEY);
  } catch (e) {
    return empty;
  }
  if (!raw) {
    return empty;
  }
  try {
    var stored = JSON.parse(raw);
    if (!stored || typeof stored !== "object" || stored.v !== 1) {
      return empty;
    }
    return {
      v: 1,
      cookie: typeof stored.cookie === "string" ? stored.cookie : "",
      ua: typeof stored.ua === "string" ? stored.ua : "",
      username: typeof stored.username === "string" ? stored.username : ""
    };
  } catch (e) {
    return empty;
  }
}

function saveSession(session) {
  if (!session || !session.cookie) {
    host.saveState(SESSION_KEY, "");
    return;
  }
  host.saveState(SESSION_KEY, JSON.stringify(session));
}

function cookieValue(cookie, name) {
  var parts = String(cookie || "").split(";");
  for (var i = 0; i < parts.length; i++) {
    var trimmed = parts[i].trim();
    if (trimmed.indexOf(name + "=") === 0) {
      return trimmed.slice(name.length + 1);
    }
  }
  return "";
}

function cookieHasAvs(cookie) {
  // AVS 是站方 session cookie；只有 cf_clearance 嘅 cookie
  // （淨過 Cloudflare、未登入）唔算登入。
  return cookieValue(cookie, "AVS") !== "";
}

function mergeCookies(oldCookie, newCookie) {
  // 新 cookie 逐名覆蓋舊嘅；但新 cookie 冇 AVS 而舊有時保留舊 AVS
  // （站方已知怪癖：再登入可能唔再發 AVS；亦避免淨過 CF 嘅保存
  // 洗走已登入 session）。
  var order = [];
  var map = {};
  function apply(cookie) {
    var parts = String(cookie || "").split(";");
    for (var i = 0; i < parts.length; i++) {
      var trimmed = parts[i].trim();
      var eq = trimmed.indexOf("=");
      if (eq <= 0) {
        continue;
      }
      var name = trimmed.slice(0, eq);
      if (!(name in map)) {
        order.push(name);
      }
      map[name] = trimmed.slice(eq + 1);
    }
  }
  apply(oldCookie);
  var oldAvs = map.AVS;
  apply(newCookie);
  if (oldAvs && !map.AVS) {
    map.AVS = oldAvs;
    if (order.indexOf("AVS") < 0) {
      order.push("AVS");
    }
  }
  var pairs = [];
  for (var j = 0; j < order.length; j++) {
    pairs.push(order[j] + "=" + map[order[j]]);
  }
  return pairs.join("; ");
}

function loginError(message) {
  var error = new Error(message);
  error.loginRequired = true;
  return error;
}

function account(command, input) {
  var data = (input && typeof input === "object") ? input : {};
  if (command === "") {
    var session = loadSession();
    return { loggedIn: cookieHasAvs(session.cookie) };
  }
  if (command === "setCookies") {
    var cookie = String(data.cookie || "").trim();
    if (!cookie) {
      throw new Error("沒有收到瀏覽器登入的 Cookie");
    }
    var old = loadSession();
    var merged = mergeCookies(old.cookie, cookie);
    var username = "";
    // AVS 冇變先保留已刮取嘅 username；換咗 session 就重新刮。
    if (old.username && cookieValue(merged, "AVS") === cookieValue(old.cookie, "AVS")) {
      username = old.username;
    }
    saveSession({
      v: 1,
      cookie: merged,
      ua: String(data.ua || "").trim() || old.ua,
      username: username
    });
    return { loggedIn: cookieHasAvs(merged) };
  }
  if (command === "clearCookies") {
    saveSession(null);
    return { loggedIn: false };
  }
  throw new Error("不支持的應用操作");
}

// 帶 cookie 嘅頁面拉取：釘死 SITE（cookie 係 WebView 喺
// 18comic.vip 保存嘅，唔跨鏡像域名用）。CF 挑戰照樣拋
// CF_CHALLENGE 交 app 自愈。
function fetchAuthedHtml(path) {
  var session = loadSession();
  var res;
  try {
    res = host.fetch({
      url: SITE + path,
      headers: {
        Referer: SITE + "/",
        "User-Agent": session.ua || USER_AGENT,
        Cookie: session.cookie
      },
      timeoutMs: 25000,
      limit: 6 * 1024 * 1024,
      acceptStatus: [400, 403, 404, 500]
    });
  } catch (e) {
    // 釘死單一主站：403／挑戰錯誤一律轉 CF_CHALLENGE，等 app 引導
    // 去瀏覽器驗證（驗證後橋接登記，之後攞頁行 WebView 唔再撞
    // 核心 limiter backoff）。收藏同步就係死喺呢度（1.0.356）。
    if (isChallengeError(e) || isForbiddenError(e)) {
      throw challengeError();
    }
    throw e;
  }
  var body = String(res.body || "");
  checkChallenge(body);
  if (!body || body.indexOf("<") < 0) {
    throw new Error("禁漫天堂沒有返回頁面");
  }
  return body;
}

function safeDecodeUri(text) {
  try {
    return decodeURIComponent(text);
  } catch (e) {
    return text;
  }
}

function extractUsername(html) {
  // 已登入頁面導航有自己嘅 /user/{username}/notice、/favorite 等
  // 連結（live 已確認）；優先認呢啲，冇先退回任何 /user/ 連結。
  var m = /href="\/user\/([^\/"]+)\/(?:notice|favorite|profile|setting|message|following|followers)/.exec(html || "");
  if (!m) {
    m = /href="\/user\/([^\/"]+)\//.exec(html || "");
  }
  if (!m) {
    return "";
  }
  var name = safeDecodeUri(m[1]).trim();
  return name;
}

function resolveUsername(session) {
  if (session.username) {
    return session.username;
  }
  var html = fetchAuthedHtml("/");
  var name = extractUsername(html);
  if (!name) {
    throw loginError("禁漫天堂登入已失效，請到「我的 › 模組 › 禁漫天堂」重新登入");
  }
  session.username = name;
  saveSession(session);
  return name;
}

function looksLikeLoginPage(html) {
  return /type\s*=\s*["']password["']/i.test(html || "");
}

function favoritesTotal(html) {
  var m = /(?:總數|总数)\s*[:：]\s*(\d+)\s*\/\s*(\d+)/.exec(html || "");
  return m ? parseInt(m[1], 10) : 0;
}

function parseFavorites(html) {
  var items = [];
  var seen = {};
  var cdn = cdnFromHtml(html);
  function push(id, title) {
    if (!id || seen[id]) {
      return;
    }
    seen[id] = true;
    var t = decodeHtml(title || "") || ("JM" + id);
    items.push({
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: t,
      name: t,
      cover: coverUrl(id, cdn),
      coverUrl: coverUrl(id, cdn),
      categoryName: "收藏"
    });
  }
  // 主策略：favorites_album_ 區塊（開源庫文件 markup）入面攞
  // album id + video-title 標題。
  var blockPattern = /<div[^>]*id="favorites_album_[^"]*"[^>]*>([\s\S]*?)(?=<div[^>]*id="favorites_album_|$)/g;
  var bm;
  while ((bm = blockPattern.exec(html)) !== null) {
    var block = bm[1];
    var idm = /href="\/album\/(\d+)(?:\/[^"]*)?"/.exec(block);
    if (!idm) {
      continue;
    }
    var tm = /<div[^>]*class="[^"]*video-title[^"]*"[^>]*>([\s\S]*?)<\/div>/.exec(block);
    var title = tm ? stripTags(tm[1]) : "";
    if (!title || isBadgeText(title)) {
      var am = /<a\b[^>]*href="\/album\/\d+(?:\/[^"]*)?"[^>]*>/.exec(block);
      title = am ? cardTitle(am[0], block.slice(am.index + am[0].length), idm[1]) : "";
    }
    push(idm[1], title);
  }
  if (items.length) {
    return items;
  }
  // 後備：通用卡片解析（live 頁項目連結 /album/{id}/?series_sort=1）。
  return cardsFromHtml(html, "").map(function (item) {
    item.categoryName = "收藏";
    item.coverUrl = item.cover;
    return item;
  });
}

function libraryItems(kind, page) {
  if (kind !== "favorites") {
    throw new Error("禁漫天堂未支援此收藏種類：" + kind);
  }
  var current = page > 0 ? page : 1;
  var session = loadSession();
  if (!cookieHasAvs(session.cookie)) {
    throw loginError("禁漫天堂需要先登入，請到「我的 › 模組 › 禁漫天堂」撳「瀏覽器驗證」登入後再試");
  }
  var username = resolveUsername(session);
  var path = "/user/" + encodeURIComponent(username) +
    "/favorite/albums?page=" + current + "&o=mr&folder=0";
  var html = fetchAuthedHtml(path);
  var items = parseFavorites(html);
  // 同 MissAV 一樣：解析到內容就唔當未登入；零內容＋登入表單先拋。
  if (items.length === 0 && looksLikeLoginPage(html)) {
    throw loginError("禁漫天堂登入已失效，請到「我的 › 模組 › 禁漫天堂」重新登入");
  }
  var total = favoritesTotal(html);
  var hasMore = total > 0 ? (current * 20 < total) : (items.length >= 20);
  return { items: items, hasMore: hasMore };
}

function ajaxFavorite(albumId, add, session) {
  var url = SITE + (add ? "/ajax/favorite_album" : "/ajax/delete_favorite_album");
  var body = "album_id=" + encodeURIComponent(albumId) + (add ? "&fid=0" : "");
  var res = host.fetch({
    method: "POST",
    url: url,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-Requested-With": "XMLHttpRequest",
      Accept: "application/json",
      Referer: SITE + "/album/" + albumId,
      "User-Agent": session.ua || USER_AGENT,
      Cookie: session.cookie
    },
    body: body,
    timeoutMs: 25000,
    limit: 1024 * 1024,
    anyStatus: true,
    followRedirects: false
  });
  var status = res.status || 0;
  var text = String(res.body || "");
  checkChallenge(text);
  if (status >= 300 && status < 400) {
    throw loginError("禁漫天堂登入已失效，請到「我的 › 模組 › 禁漫天堂」重新登入");
  }
  var data = null;
  try {
    data = JSON.parse(text);
  } catch (e) {
    data = null;
  }
  if (!data || typeof data !== "object") {
    throw new Error("禁漫天堂收藏" + (add ? "新增" : "移除") + "失敗：HTTP " + status);
  }
  if (Number(data.status) === 1) {
    return { ok: true };
  }
  var msg = stripTags(String(data.msg || data.message || ""));
  // 重複加入已收藏嘅漫畫站方會報錯（此圖片已經在您最喜愛的清單）；
  // 同步寫入要冪等，當成功處理（live 語義未驗證）。
  if (add && /已經|已经|已在|已收藏|最喜愛|最喜爱/.test(msg)) {
    return { ok: true };
  }
  throw new Error("禁漫天堂收藏" + (add ? "新增" : "移除") + "失敗" + (msg ? "：" + msg : "：HTTP " + status));
}

function libraryWrite(kind, drama, add) {
  if (kind !== "favorites") {
    var error = new Error("禁漫天堂未支援此收藏種類的寫入：" + kind);
    error.notImplemented = true;
    throw error;
  }
  var albumId = String((drama && drama.sourceId) || "").trim();
  if (!/^\d+$/.test(albumId)) {
    throw new Error("禁漫天堂收藏寫入缺少有效的漫畫 ID");
  }
  var session = loadSession();
  if (!cookieHasAvs(session.cookie)) {
    throw loginError("禁漫天堂需要先登入，請到「我的 › 模組 › 禁漫天堂」撳「瀏覽器驗證」登入後再試");
  }
  try {
    return ajaxFavorite(albumId, !!add, session);
  } catch (e) {
    // 收藏寫入係 POST，WebView 橋接只支援 GET（provider_host.go），
    // 直連 POST 帶 WebView 嘅 cf_clearance 會俾 Cloudflare 403。
    // 橋接 POST 未有之前，CF/403 失敗一律當「寫入暫未支援」回報，
    // 等用戶知要先喺網站收藏再返嚟同步，唔好扮成功。
    if (e && e.loginRequired) {
      throw e;
    }
    var msg = String((e && e.message) || e || "");
    if (/CF_CHALLENGE|403|人机验证|浏览器验证|瀏覽器驗證/.test(msg)) {
      var unsupported = new Error("禁漫天堂收藏寫入暫未支援：站點要求瀏覽器驗證，app 內暫時寫唔到，請先喺網站收藏，再返嚟撳同步");
      unsupported.notImplemented = true;
      throw unsupported;
    }
    throw e;
  }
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
  comicPages: comicPages,
  account: account,
  libraryItems: libraryItems,
  libraryWrite: libraryWrite
};
