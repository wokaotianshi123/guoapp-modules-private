// E-Hentai module for Hopeapp — generic comic capability
// (capabilities: ["search", "comic", "account"], manifest
// comic:true, adult:true). Public site e-hentai.org only; optional
// browser login (manifest auth, jmcomic precedent) stores the
// forum cookies via account("setCookies") and sends them on
// requests — the module works fully logged out.
//
// Logic rewritten from the iDuanju hp-ehentai plugin (itself
// converted from Hentai-Park ehentai.js):
// - Listings (latest / search / popular / toplist) are HTML; only
//   (gid, token) pairs are scraped and all metadata comes from the
//   JSON gdata API (POST https://api.e-hentai.org/api.php,
//   method "gdata", max 25 pairs per call).
// - Search pagination is cursor based (next=<gid>). Hopeapp pages
//   are sequential, so the cursor chain is cached per query and
//   walked forward when a page is requested out of order.
// - Images: gallery thumbnail pages (?p=N) give per-page links
//   /s/{imgkey}/{gid}-{n}; the first single page gives the image
//   plus a showkey, later pages use the showpage API (falling back
//   to the /s/ HTML page). A 509.gif URL means the image quota is
//   exhausted. The nw=1 cookie skips the content warning.
// Live-verified 2026-12-03 from the build VM (listing, gdata,
// gallery, /s/ page, showpage, image + thumb fetches all 200).
var BASE = "https://e-hentai.org";
var API_URL = "https://api.e-hentai.org/api.php";
var USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
var SESSION_KEY = "ehentai-session";
var CURSOR_PREFIX = "ehentai:cursor:";
var PAGE_PAUSE_MS = 150;

var CATEGORIES = [
  { id: "latest", name: "最新" },
  { id: "popular", name: "當前熱門" },
  { id: "toplist", name: "排行榜" }
];
var CATEGORY_MAP = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CATEGORY_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
}

// Site categories: f_cats is an exclusion mask (1023 = all bits);
// selecting one category clears every other bit.
var KIND_DEFS = [
  { id: "doujinshi", name: "同人誌", meta: "Doujinshi", bit: 2 },
  { id: "manga", name: "漫畫", meta: "Manga", bit: 4 },
  { id: "artistcg", name: "畫師CG", meta: "Artist CG", bit: 8 },
  { id: "gamecg", name: "遊戲CG", meta: "Game CG", bit: 16 },
  { id: "western", name: "西方", meta: "Western", bit: 512 },
  { id: "nonh", name: "非H", meta: "Non-H", bit: 256 },
  { id: "imageset", name: "圖集", meta: "Image Set", bit: 32 },
  { id: "cosplay", name: "Cosplay", meta: "Cosplay", bit: 64 },
  { id: "asianporn", name: "亞洲寫真", meta: "Asian Porn", bit: 128 },
  { id: "misc", name: "雜項", meta: "Misc", bit: 1 }
];
var KIND_BY_ID = {};
var KIND_BY_META = {};
KIND_DEFS.forEach(function (k) {
  KIND_BY_ID[k.id] = k;
  KIND_BY_META[k.meta] = k;
});
var META_LABELS = { Private: "私有" };

var FILTER_GROUPS_BASE = [
  {
    id: "kind",
    name: "分類",
    options: [{ id: "", name: "全部" }].concat(KIND_DEFS.map(function (k) {
      return { id: k.id, name: k.name };
    }))
  },
  {
    id: "language",
    name: "語言",
    options: [
      { id: "", name: "全部語言" },
      { id: "chinese", name: "中文" },
      { id: "japanese", name: "日文" },
      { id: "english", name: "英文" },
      { id: "korean", name: "韓文" }
    ]
  },
  {
    id: "rating",
    name: "最低評分",
    options: [
      { id: "", name: "不限" },
      { id: "2", name: "2 星以上" },
      { id: "3", name: "3 星以上" },
      { id: "4", name: "4 星以上" },
      { id: "5", name: "5 星" }
    ]
  }
];
var PERIOD_GROUP = {
  id: "period",
  name: "週期",
  options: [
    { id: "", name: "昨日" },
    { id: "13", name: "近一月" },
    { id: "12", name: "近一年" },
    { id: "11", name: "總榜" }
  ]
};
var FILTER_ALLOWED = {};
FILTER_GROUPS_BASE.concat([PERIOD_GROUP]).forEach(function (g) {
  var set = {};
  g.options.forEach(function (o) { set[o.id] = true; });
  FILTER_ALLOWED[g.id] = set;
});

function filterValue(filtersArg, groupId) {
  if (!filtersArg) {
    return "";
  }
  var raw = String(filtersArg[groupId] || "");
  return FILTER_ALLOWED[groupId] && FILTER_ALLOWED[groupId][raw] ? raw : "";
}

function pause() {
  try {
    if (typeof host.sleep === "function") {
      host.sleep(PAGE_PAUSE_MS);
    }
  } catch (e) {}
}

function unescapeHtml(s) {
  return String(s || "")
    .replace(/&#x([0-9a-fA-F]+);/g, function (m, h) { return String.fromCharCode(parseInt(h, 16)); })
    .replace(/&#(\d+);/g, function (m, d) { return String.fromCharCode(parseInt(d, 10)); })
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

// ---- session (optional browser login, jmcomic precedent) ----

function loadSession() {
  var empty = { v: 1, cookie: "", ua: "" };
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
    var parsed = JSON.parse(raw);
    return {
      v: 1,
      cookie: String(parsed.cookie || ""),
      ua: String(parsed.ua || "")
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

function parseCookies(text) {
  var out = {};
  var order = [];
  String(text || "").split(";").forEach(function (part) {
    var eq = part.indexOf("=");
    if (eq <= 0) {
      return;
    }
    var name = part.slice(0, eq).trim();
    var value = part.slice(eq + 1).trim();
    if (!name) {
      return;
    }
    if (!(name in out)) {
      order.push(name);
    }
    out[name] = value;
  });
  return { map: out, order: order };
}

function mergeCookies(oldText, newText) {
  var merged = parseCookies(oldText);
  var incoming = parseCookies(newText);
  incoming.order.forEach(function (name) {
    if (!(name in merged.map)) {
      merged.order.push(name);
    }
    merged.map[name] = incoming.map[name];
  });
  return merged.order.map(function (name) {
    return name + "=" + merged.map[name];
  }).join("; ");
}

function cookieHasLogin(cookie) {
  var parsed = parseCookies(cookie).map;
  return !!(parsed.ipb_member_id && parsed.ipb_pass_hash);
}

function cookieHeader() {
  var session = loadSession();
  var cookie = session.cookie || "";
  if (!/(^|;\s*)nw=/.test(cookie)) {
    cookie = cookie ? cookie + "; nw=1" : "nw=1";
  }
  return cookie;
}

function account(command, input) {
  var data = (input && typeof input === "object") ? input : {};
  if (command === "") {
    return { loggedIn: cookieHasLogin(loadSession().cookie) };
  }
  if (command === "setCookies") {
    var cookie = String(data.cookie || "").trim();
    if (!cookie) {
      throw new Error("沒有收到瀏覽器登入的 Cookie");
    }
    var old = loadSession();
    var merged = mergeCookies(old.cookie, cookie);
    saveSession({
      v: 1,
      cookie: merged,
      ua: String(data.ua || "").trim() || old.ua
    });
    return { loggedIn: cookieHasLogin(merged) };
  }
  if (command === "clearCookies") {
    saveSession(null);
    return { loggedIn: false };
  }
  throw new Error("不支持的應用操作");
}

// ---- HTTP helpers ----

function checkBody(body, status) {
  var text = String(body || "");
  if (text.indexOf("Your IP address has been temporarily banned") >= 0) {
    throw new Error("E-Hentai IP 被臨時封禁，請稍後再試或更換網絡");
  }
  if (status === 404 || /Key missing, or incorrect key provided|This gallery has been removed/.test(text)) {
    throw new Error("E-Hentai 沒有找到這一部作品");
  }
  if (!text.trim()) {
    throw new Error("E-Hentai 返回空頁面（可能需要登入）");
  }
  if (status && (status < 200 || status >= 300)) {
    throw new Error("E-Hentai HTTP " + status);
  }
  return text;
}

function fetchHtml(url, referer) {
  var session = loadSession();
  var headers = {
    "User-Agent": session.ua || USER_AGENT,
    Cookie: cookieHeader(),
    Accept: "text/html,application/xhtml+xml"
  };
  if (referer) {
    headers.Referer = referer;
  }
  var res = host.fetch({
    url: url,
    headers: headers,
    timeoutMs: 25000,
    limit: 8 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  return checkBody(res && res.body, res && res.status);
}

function postApi(payload, extraHeaders) {
  var session = loadSession();
  var headers = {
    "User-Agent": session.ua || USER_AGENT,
    Cookie: cookieHeader(),
    "Content-Type": "application/json",
    Accept: "application/json"
  };
  if (extraHeaders) {
    for (var k in extraHeaders) {
      headers[k] = extraHeaders[k];
    }
  }
  var res = host.fetch({
    method: "POST",
    url: API_URL,
    headers: headers,
    body: JSON.stringify(payload),
    timeoutMs: 25000,
    limit: 8 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var text = checkBody(res && res.body, res && res.status);
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error("E-Hentai 返回數據解析失敗");
  }
}

function gdata(pairs) {
  var out = [];
  for (var i = 0; i < pairs.length; i += 25) {
    var json = postApi({
      method: "gdata",
      gidlist: pairs.slice(i, i + 25),
      namespace: 1
    });
    var metas = (json && json.gmetadata) || [];
    metas.forEach(function (meta) {
      if (meta && !meta.error) {
        out.push(meta);
      }
    });
  }
  var order = {};
  pairs.forEach(function (p, idx) { order[p[0]] = idx; });
  out.sort(function (a, b) {
    return (order[a.gid] || 0) - (order[b.gid] || 0);
  });
  return out;
}

// ---- listings ----

function parseListing(html) {
  var seen = {};
  var pairs = [];
  var re = /\/g\/(\d+)\/([0-9a-f]{10})/g;
  var m;
  while ((m = re.exec(html)) !== null) {
    if (!seen[m[1]]) {
      seen[m[1]] = true;
      pairs.push([parseInt(m[1], 10), m[2]]);
    }
  }
  var next = /id="unext"\s+href="[^"]*?(?:[?&]|&amp;)next=(\d+)/.exec(html);
  var found = /Found(?: about)? ([\d,]+) results?/.exec(html);
  return {
    pairs: pairs,
    next: next ? next[1] : null,
    total: found ? parseInt(found[1].replace(/,/g, ""), 10) : null
  };
}

function metaLabel(metaCategory) {
  var kind = KIND_BY_META[String(metaCategory || "")];
  if (kind) {
    return kind.name;
  }
  return META_LABELS[String(metaCategory || "")] || String(metaCategory || "");
}

function thumbUrl(url) {
  return String(url || "").replace("s.exhentai.org", "ehgt.org");
}

function sourceIdOf(meta) {
  return String(meta.gid) + "-" + String(meta.token);
}

function cardsFromMetas(metas) {
  var items = [];
  var seen = {};
  (metas || []).forEach(function (meta) {
    var sid = sourceIdOf(meta);
    if (seen[sid] || !meta.gid || !meta.token) {
      return;
    }
    seen[sid] = true;
    var title = unescapeHtml(meta.title || meta.title_jpn || "").trim();
    if (!title) {
      title = "E-Hentai " + meta.gid;
    }
    items.push({
      id: host.dramaId(sid),
      source: host.source,
      sourceId: sid,
      title: title,
      name: title,
      cover: thumbUrl(meta.thumb),
      categoryName: metaLabel(meta.category)
    });
  });
  return items;
}

function matchesLocalFilters(meta, filtersArg) {
  var kindId = filterValue(filtersArg, "kind");
  if (kindId && KIND_BY_ID[kindId].meta !== String(meta.category || "")) {
    return false;
  }
  var lang = filterValue(filtersArg, "language");
  if (lang) {
    var tags = (meta.tags || []).map(String);
    if (tags.indexOf("language:" + lang) < 0) {
      return false;
    }
  }
  var rating = parseFloat(filterValue(filtersArg, "rating") || "0");
  if (rating > 0 && (parseFloat(meta.rating) || 0) < rating) {
    return false;
  }
  return true;
}

function listingFromHtml(html, filtersArg, applyLocal) {
  var listing = parseListing(html);
  var metas = listing.pairs.length ? gdata(listing.pairs) : [];
  if (applyLocal) {
    metas = metas.filter(function (meta) {
      return matchesLocalFilters(meta, filtersArg);
    });
  }
  return {
    items: cardsFromMetas(metas),
    next: listing.next,
    total: listing.total,
    pairCount: listing.pairs.length
  };
}

// Builds the search query params (f_search / f_cats / f_srdd).
// The keyword passes through untouched (E-Hentai tag syntax:
// female:"big breasts"$, artist:xxx, language:chinese ...).
function searchParams(keyword, filtersArg) {
  var params = [];
  var words = [];
  var kw = String(keyword || "").trim();
  if (kw) {
    words.push(kw);
  }
  var lang = filterValue(filtersArg, "language");
  if (lang && !/language:/i.test(kw)) {
    words.push("language:" + lang);
  }
  var search = words.join(" ").trim();
  if (search) {
    params.push("f_search=" + encodeURIComponent(search));
  }
  var kindId = filterValue(filtersArg, "kind");
  if (kindId) {
    params.push("f_cats=" + String(1023 & ~KIND_BY_ID[kindId].bit));
  }
  var rating = filterValue(filtersArg, "rating");
  if (rating) {
    params.push("advsearch=1");
    params.push("f_srdd=" + encodeURIComponent(rating));
  }
  return params;
}

function loadCursorChain(sig) {
  var raw = null;
  try {
    raw = host.cacheGet(CURSOR_PREFIX + sig);
  } catch (e) {
    raw = null;
  }
  if (!raw) {
    return {};
  }
  if (typeof raw === "object") {
    return raw;
  }
  try {
    var parsed = JSON.parse(String(raw));
    return (parsed && typeof parsed === "object") ? parsed : {};
  } catch (e) {
    return {};
  }
}

function saveCursorChain(sig, chain) {
  try {
    host.cacheSet(CURSOR_PREFIX + sig, JSON.stringify(chain));
  } catch (e) {}
}

// Sequential paging over the cursor-based search listing. The
// chain maps page -> cursor used to fetch that page ("" = none).
function cursorListing(sig, page, urlForCursor, filtersArg) {
  var current = page > 0 ? page : 1;
  var chain = loadCursorChain(sig);
  if (chain["1"] === undefined) {
    chain["1"] = "";
  }
  var startPage = 1;
  for (var p = current; p >= 1; p--) {
    if (chain[String(p)] !== undefined) {
      startPage = p;
      break;
    }
  }
  var result = null;
  for (var pg = startPage; pg <= current; pg++) {
    var cursor = chain[String(pg)];
    if (cursor === undefined) {
      // Previous page had no next cursor: beyond the end.
      result = { items: [], next: null, total: null, pairCount: 0 };
      break;
    }
    var html = fetchHtml(urlForCursor(cursor || null));
    result = listingFromHtml(html, filtersArg, false);
    if (result.next) {
      chain[String(pg + 1)] = result.next;
    }
    if (pg < current) {
      pause();
    }
  }
  saveCursorChain(sig, chain);
  return {
    items: result ? result.items : [],
    hasMore: !!(result && result.next)
  };
}

function validCategory(category) {
  return !!CATEGORY_MAP[String(category)];
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function filters(category) {
  var cat = CATEGORY_MAP[String(category)];
  if (!cat) {
    return [];
  }
  var groups = FILTER_GROUPS_BASE.slice();
  if (cat.id === "toplist") {
    groups = [PERIOD_GROUP].concat(groups);
  }
  return groups.map(function (g) {
    return {
      id: g.id,
      name: g.name,
      options: g.options.map(function (o) { return { id: o.id, name: o.name }; })
    };
  });
}

function catalogPage(page, category, filtersArg) {
  var cat = CATEGORY_MAP[String(category)];
  if (!cat) {
    throw new Error("E-Hentai 沒有分類 " + category);
  }
  var current = page > 0 ? page : 1;
  if (cat.id === "popular") {
    if (current > 1) {
      return { items: [], hasMore: false };
    }
    var popHtml = fetchHtml(BASE + "/popular");
    var pop = listingFromHtml(popHtml, filtersArg, true);
    return { items: pop.items, hasMore: false };
  }
  if (cat.id === "toplist") {
    var tl = filterValue(filtersArg, "period") || "15";
    var tlUrl = BASE + "/toplist.php?tl=" + encodeURIComponent(tl);
    if (current > 1) {
      tlUrl += "&p=" + (current - 1);
    }
    var tlHtml = fetchHtml(tlUrl);
    var tlRes = listingFromHtml(tlHtml, filtersArg, true);
    return {
      items: tlRes.items,
      hasMore: tlRes.pairCount > 0 && current < 200
    };
  }
  var params = searchParams("", filtersArg);
  var sig = "latest|" + params.join("&");
  return cursorListing(sig, current, function (cursor) {
    var parts = params.slice();
    if (cursor) {
      parts.push("next=" + encodeURIComponent(cursor));
    }
    return BASE + "/" + (parts.length ? "?" + parts.join("&") : "");
  }, filtersArg);
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var params = searchParams(keyword, filtersArg);
  var sig = "search|" + params.join("&");
  return cursorListing(sig, page > 0 ? page : 1, function (cursor) {
    var parts = params.slice();
    if (cursor) {
      parts.push("next=" + encodeURIComponent(cursor));
    }
    return BASE + "/?" + parts.join("&");
  }, filtersArg);
}

// ---- detail ----

function parseSourceId(value) {
  var text = String(value || "").trim();
  var m = /\/g\/(\d+)\/([0-9a-f]{10})/.exec(text);
  if (!m) {
    m = /^(\d+)[\-_/ ]([0-9a-f]{10})\/?$/.exec(text);
  }
  if (!m) {
    return null;
  }
  return { gid: parseInt(m[1], 10), token: m[2] };
}

function formatDate(unixSeconds) {
  var n = parseInt(unixSeconds, 10);
  if (!(n > 0)) {
    return "";
  }
  var d = new Date(n * 1000);
  function pad(x) {
    return (x < 10 ? "0" : "") + x;
  }
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

function galleryUrl(gid, token) {
  return BASE + "/g/" + gid + "/" + token + "/";
}

function detail(sourceId) {
  var parsed = parseSourceId(sourceId);
  if (!parsed) {
    throw new Error("E-Hentai 沒有找到這一部作品");
  }
  var metas = gdata([[parsed.gid, parsed.token]]);
  var meta = metas[0];
  if (!meta) {
    throw new Error("E-Hentai 沒有找到這一部作品");
  }
  var sid = sourceIdOf(meta);
  var title = unescapeHtml(meta.title || meta.title_jpn || "").trim();
  if (!title) {
    title = "E-Hentai " + meta.gid;
  }
  var tags = [];
  (meta.tags || []).forEach(function (t) {
    var name = String(t || "").trim();
    if (name && tags.indexOf(name) < 0) {
      tags.push(name);
    }
  });
  var pageCount = parseInt(meta.filecount, 10) || 0;
  var introParts = [];
  if (pageCount > 0) {
    introParts.push("共 " + pageCount + " 頁");
  }
  var rating = parseFloat(meta.rating) || 0;
  if (rating > 0) {
    introParts.push("評分 " + rating);
  }
  var posted = formatDate(meta.posted);
  if (posted) {
    introParts.push("上傳 " + posted);
  }
  if (meta.uploader) {
    introParts.push("上傳者 " + unescapeHtml(meta.uploader));
  }
  var label = metaLabel(meta.category);
  if (label) {
    introParts.push("分類 " + label);
  }
  var chapters = [{
    id: host.chapterId(sid, "1"),
    source: host.source,
    title: "全本",
    currentEpisode: 1,
    pageUrl: galleryUrl(meta.gid, meta.token),
    vip: false
  }];
  var drama = {
    id: host.dramaId(sid),
    source: host.source,
    sourceId: sid,
    title: title,
    name: title,
    intro: introParts.join(" · "),
    cover: thumbUrl(meta.thumb),
    tags: tags,
    categoryName: label,
    totalEpisode: 1
  };
  return { drama: drama, chapters: chapters };
}

// ---- comic pages ----

function parseGalleryThumbs(html, gid) {
  var links = {};
  var re = /\/s\/([0-9a-f]{10})\/(\d+)-(\d+)/g;
  var m;
  while ((m = re.exec(html)) !== null) {
    if (parseInt(m[2], 10) === gid) {
      links[parseInt(m[3], 10)] = m[1];
    }
  }
  var maxP = 0;
  var pre = /href="[^"]*\?p=(\d+)"/g;
  while ((m = pre.exec(html)) !== null) {
    var p = parseInt(m[1], 10);
    if (p > maxP) {
      maxP = p;
    }
  }
  var len = /Length:<\/td><td[^>]*>([\d,]+)\s+pages?/.exec(html);
  return {
    links: links,
    thumbPages: maxP + 1,
    filecount: len ? parseInt(len[1].replace(/,/g, ""), 10) : 0
  };
}

function parseSinglePage(html) {
  var img = /<img id="img" src="([^"]+)"/.exec(html);
  var showkey = /showkey\s*=\s*"([^"]+)"/.exec(html);
  return {
    url: img ? unescapeHtml(img[1]) : "",
    showkey: showkey ? showkey[1] : null
  };
}

function checkImageUrl(url, pageNum) {
  if (!url) {
    throw new Error("E-Hentai 第 " + pageNum + " 頁沒有圖片");
  }
  if (/\/509s?\.gif$/.test(url)) {
    throw new Error("E-Hentai 圖片配額已用盡（509），請稍後再試或登入後重置配額");
  }
  return url;
}

function comicPages(task) {
  var chapter = (task && task.chapter) || {};
  var parsed = parseSourceId(chapter.pageUrl || "");
  if (!parsed) {
    var parts = String(chapter.id || "").split(":");
    if (parts.length >= 3) {
      parsed = parseSourceId(parts[parts.length - 2]);
    }
  }
  if (!parsed) {
    throw new Error("E-Hentai 這一部缺少頁面地址");
  }
  var gid = parsed.gid;
  var token = parsed.token;
  var gUrl = galleryUrl(gid, token);

  var firstHtml = fetchHtml(gUrl);
  var first = parseGalleryThumbs(firstHtml, gid);
  var links = first.links;
  var filecount = first.filecount;
  if (!filecount) {
    var metas = gdata([[gid, token]]);
    filecount = metas[0] ? (parseInt(metas[0].filecount, 10) || 0) : 0;
  }
  if (!filecount) {
    throw new Error("E-Hentai 這一部沒有頁面清單");
  }
  for (var p = 1; p < first.thumbPages; p++) {
    pause();
    var html = fetchHtml(gUrl + "?p=" + p);
    var part = parseGalleryThumbs(html, gid);
    for (var n in part.links) {
      links[n] = part.links[n];
    }
  }
  var total = filecount;
  var pages = [];
  var showkey = null;
  var prevSUrl = gUrl;
  for (var i = 1; i <= total; i++) {
    var imgkey = links[i];
    if (!imgkey) {
      throw new Error("E-Hentai 找不到第 " + i + " 頁");
    }
    var sUrl = BASE + "/s/" + imgkey + "/" + gid + "-" + i;
    var resolved = null;
    if (i > 1) {
      pause();
    }
    if (showkey) {
      try {
        var data = postApi({
          method: "showpage",
          gid: gid,
          page: i,
          imgkey: imgkey,
          showkey: showkey
        }, { Origin: BASE, Referer: prevSUrl });
        var fromApi = parseSinglePage(String((data && data.i3) || "") + String((data && data.i6) || ""));
        if (fromApi.url) {
          resolved = fromApi;
        }
      } catch (e) {
        resolved = null;
      }
    }
    if (!resolved) {
      var sHtml = fetchHtml(sUrl, gUrl);
      resolved = parseSinglePage(sHtml);
      if (resolved.showkey) {
        showkey = resolved.showkey;
      }
    }
    pages.push({
      url: checkImageUrl(resolved.url, i),
      referer: BASE + "/"
    });
    prevSUrl = sUrl;
  }
  if (!pages.length) {
    throw new Error("E-Hentai 這一部沒有頁面清單");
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
  comicPages: comicPages,
  account: account
};
