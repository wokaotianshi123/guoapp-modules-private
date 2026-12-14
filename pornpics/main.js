// PornPics (www.pornpics.com) module for Hopeapp — generic comic
// capability (capabilities: ["search", "comic", "suggestions"],
// manifest comic:true, adult:true). Public pages only, no login
// (live-verified 2026-12-03 from this VM). A gallery is a photo set
// fitted to the comic contract: catalog item = gallery (cover =
// listing thumbnail), detail = single chapter "1", comicPages =
// every full-size (1280) image in the set. Images live on
// cdni.pornpics.com and answer a plain GET with no referer
// (live-verified); pages still carry a referer defensively, as the
// reference plugin declares imageHeaders Referer.
//
// Logic rewritten from the iDuanju/Hentai-Park reference plugin
// (hp-pornpics, logic only):
// - 評分榜 (rating) / 熱門 (popular) feeds: page 1 is the HTML
//   listing at /{key}/ (cards are a[data-gid] anchors); the page
//   also carries `var P_CID` / `var PP_PERIOD`, cached per feed.
//   Page 2+ uses the JSON API /popular/api/galleries/list/ with
//   category_id/period/lang=en/orientation=3 + offset/limit=20.
// - 分類 (categories): the category directory is scraped live
//   from the homepage #tiles (a.rel-link leaf paths like /blonde/,
//   171 entries live-verified) and exposed as the "category"
//   filter on the 分類 tab. No category chosen = default feed
//   (rating), per the reference. A category listing is HTML on
//   page 1 and JSON (same URL + offset/limit) on page 2+.
// - Search: /search/srch.php?q=&offset&limit=20&lang=en (JSON).
//   Suggestions: /autocomplete.php?term=&lang=en&orientation=3.
// - Gallery page /galleries/<slug>-<gid>/: h1 title, full-size
//   images are #main a[data-tid][href], tags are /tags/ anchors,
//   models are /pornstars/ anchors (the reference looked for
//   /models/; the live site uses /pornstars/, so both are read).
//   The site A/B-serves two gallery variants (live-verified
//   2026-12-03): one with /1280/ full-size hrefs, one with only
//   /av/ 300px thumbnails (which can even collide and dedupe
//   away pages). fetchGallerySet retries up to 3 fetches to land
//   the full-size variant, falling back to the best thumbnail
//   variant seen.
// resolveMedia throws: photo sets are read, not played.
var SITE = "https://www.pornpics.com";
var USER_AGENT = "Mozilla/5.0 (Linux; Android) Mobile";
var PAGE_SIZE = 20;
var SUGGESTION_LIMIT = 10;
var CATEGORIES_CACHE_KEY = "pornpics:categories:v1";
var CATEGORIES_CACHE_MS = 120 * 1000;
var ID_PATTERN = /^[a-z0-9][a-z0-9-]*-\d{1,12}$/;
var LEAF_PATTERN = /^\/[a-z0-9][a-z0-9-]*\/$/;

var CATEGORIES = [
  { id: "rating", name: "評分榜" },
  { id: "popular", name: "熱門" },
  { id: "categories", name: "分類" }
];
var CATEGORY_MAP = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CATEGORY_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
}

function validCategory(category) {
  return !!CATEGORY_MAP[String(category)];
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

// Only the 分類 tab has a filter: the live category directory.
// 評分榜 / 熱門 have no site-supported filter (their feed params
// are scraped from the feed page), so they return [].
function filters(category) {
  var cat = CATEGORY_MAP[String(category)];
  if (!cat || cat.id !== "categories") {
    return [];
  }
  var options = [{ id: "", name: "全部" }];
  try {
    categoryDirectory().forEach(function (row) {
      options.push({ id: row.value, name: row.label });
    });
  } catch (e) { /* directory unavailable: 全部 only, never throw */ }
  return [{ id: "category", name: "分類", options: options }];
}

// ---- text helpers -------------------------------------------------

var NAMED_ENTITIES = {
  amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " ",
  hellip: "…", mdash: "—", ndash: "–", lsquo: "‘", rsquo: "’",
  ldquo: "“", rdquo: "”", laquo: "«", raquo: "»", middot: "·",
  copy: "©", reg: "®", trade: "™", deg: "°"
};

function decodeEntities(value) {
  return String(value || "").replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, function (m, body) {
    if (body.charAt(0) === "#") {
      var code = body.charAt(1) === "x" || body.charAt(1) === "X"
        ? parseInt(body.slice(2), 16)
        : parseInt(body.slice(1), 10);
      if (code > 0 && code < 0x110000) {
        try { return String.fromCodePoint(code); } catch (e) { return m; }
      }
      return m;
    }
    var named = NAMED_ENTITIES[body.toLowerCase()];
    return named !== undefined ? named : m;
  });
}

function stripTags(value) {
  return decodeEntities(String(value || "").replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ").trim();
}

function attrValue(tag, name) {
  var m = new RegExp("\\b" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)')", "i").exec(tag);
  return m ? (m[1] !== undefined ? m[1] : (m[2] || "")) : "";
}

// ---- HTTP ---------------------------------------------------------

function fetchRaw(url, extraHeaders) {
  var headers = { "User-Agent": USER_AGENT, Accept: "application/json, text/html" };
  Object.keys(extraHeaders || {}).forEach(function (k) { headers[k] = extraHeaders[k]; });
  var res = host.fetch({
    url: url,
    headers: headers,
    timeoutMs: 30000,
    limit: 8 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 429, 500, 503]
  });
  var body = String((res && res.body) || "");
  if (body.indexOf("Just a moment") >= 0 || body.indexOf("cf-challenge") >= 0) {
    throw new Error("PornPics CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
  if (!body) {
    throw new Error("PornPics 沒有返回數據");
  }
  return res;
}

function parseJson(body) {
  try {
    return JSON.parse(body);
  } catch (e) {
    throw new Error("PornPics 返回數據解析失敗");
  }
}

function fetchJson(url, extraHeaders) {
  return parseJson(String(fetchRaw(url, extraHeaders).body || ""));
}

// ---- URL shaping --------------------------------------------------

// The image CDN rotates hosts (reference note), so any public
// HTTPS URL is accepted; relative URLs resolve against the site.
function imageUrl(value) {
  var u = decodeEntities(String(value || "").trim());
  if (!u) {
    return "";
  }
  if (u.indexOf("//") === 0) {
    u = "https:" + u;
  } else if (u.charAt(0) === "/") {
    u = SITE + u;
  }
  var m = /^https:\/\/([^\/\s@]+)(\/[^\s]*)$/.exec(u);
  return m ? u : "";
}

// A gallery reference from a listing href / API g_url. Only
// pornpics.com gallery URLs with a slug-gid id are kept.
function remember(value) {
  var u = decodeEntities(String(value || "").trim());
  if (u.charAt(0) === "/") {
    u = SITE + u;
  }
  var m = /^https:\/\/([^\/\s@]+)(\/galleries\/([a-z0-9-]+-\d{1,12})\/)$/.exec(u);
  if (!m) {
    return null;
  }
  var hostName = m[1].toLowerCase();
  if (hostName !== "pornpics.com" && !/\.pornpics\.com$/.test(hostName)) {
    return null;
  }
  if (!ID_PATTERN.test(m[3])) {
    return null;
  }
  return { id: m[3], url: SITE + m[2] };
}

function slugTitle(id) {
  return String(id).replace(/-\d+$/, "").replace(/-/g, " ");
}

function cardOf(work, title, cover, categoryName) {
  return {
    id: host.dramaId(work.id),
    source: host.source,
    sourceId: work.id,
    title: title,
    name: title,
    cover: cover,
    categoryName: categoryName || ""
  };
}

// HTML listing cards: a[data-gid][href] anchors wrapping an <img>.
// Title: a[title] || img alt || slug-derived (reference chain).
// Cover prefers data-src (src may be a 1px lazy placeholder).
function cardsFromHtml(html, categoryName) {
  var items = [];
  var seen = {};
  var re = /<a\b[^>]*\bdata-gid\s*=\s*(?:"[^"]*"|'[^']*')[^>]*>[\s\S]*?<\/a>/gi;
  var m;
  while ((m = re.exec(html)) !== null) {
    var anchor = m[0];
    var openTag = /^<a\b[^>]*>/.exec(anchor)[0];
    var work = remember(attrValue(openTag, "href"));
    if (!work || seen[work.id]) {
      continue;
    }
    var imgMatch = /<img\b[^>]*>/i.exec(anchor);
    var imgTag = imgMatch ? imgMatch[0] : "";
    var title = stripTags(attrValue(openTag, "title")) ||
      stripTags(attrValue(imgTag, "alt")) || slugTitle(work.id);
    if (!title) {
      continue;
    }
    var cover = imageUrl(attrValue(imgTag, "data-src") || attrValue(imgTag, "src"));
    seen[work.id] = true;
    items.push(cardOf(work, title, cover, categoryName));
  }
  return items;
}

// JSON listing items (feed API / category JSON / search):
// {g_url, t_url_460 || t_url, desc, outLink}. Title is desc, or
// slug-derived when desc is empty (reference behaviour).
function apiItems(data, categoryName) {
  if (!Array.isArray(data)) {
    throw new Error("PornPics 圖集列表解析失敗");
  }
  var items = [];
  var seen = {};
  data.forEach(function (x) {
    if (!x || x.outLink) {
      return;
    }
    var work = remember(x.g_url);
    if (!work || seen[work.id]) {
      return;
    }
    var title = stripTags(x.desc || "") || slugTitle(work.id);
    if (!title) {
      return;
    }
    seen[work.id] = true;
    items.push(cardOf(work, title, imageUrl(x.t_url_460 || x.t_url), categoryName));
  });
  return items;
}

// ---- category directory (homepage #tiles) -------------------------

function parseTiles(html) {
  var start = html.search(/id\s*=\s*["']tiles["']/i);
  if (start < 0) {
    return [];
  }
  var segment = html.slice(start);
  var end = segment.indexOf("</ul>");
  if (end > 0) {
    segment = segment.slice(0, end);
  }
  var rows = [];
  var seen = {};
  var re = /<a\b[^>]*>[\s\S]*?<\/a>/gi;
  var m;
  while ((m = re.exec(segment)) !== null) {
    var anchor = m[0];
    var openTag = /^<a\b[^>]*>/.exec(anchor)[0];
    if (attrValue(openTag, "class").indexOf("rel-link") < 0) {
      continue;
    }
    var path = decodeEntities(attrValue(openTag, "href")).trim();
    if (!LEAF_PATTERN.test(path) || seen[path]) {
      continue;
    }
    var label = stripTags(anchor.replace(/^<a\b[^>]*>/, "").replace(/<\/a>$/, ""));
    if (!label || label.length > 256) {
      continue;
    }
    seen[path] = true;
    rows.push({ value: path, label: label });
  }
  return rows;
}

function categoryDirectory() {
  try {
    var raw = host.cacheGet(CATEGORIES_CACHE_KEY);
    if (typeof raw === "string" && raw) {
      var parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.rows) && parsed.rows.length &&
          Date.now() - (parsed.t || 0) < CATEGORIES_CACHE_MS) {
        return parsed.rows;
      }
    }
  } catch (e) { /* cache is best-effort */ }
  var rows = parseTiles(String(fetchRaw(SITE + "/").body || ""));
  if (!rows.length || rows.length > 499) {
    throw new Error("PornPics 分類列表解析失敗");
  }
  try {
    host.cacheSet(CATEGORIES_CACHE_KEY, JSON.stringify({ t: Date.now(), rows: rows }));
  } catch (e) { /* cache is best-effort */ }
  return rows;
}

// The chosen site category path, or "" for none/invalid (Hopeapp
// filter convention: invalid values fall back, here to the
// default rating feed). Membership is checked against the live
// directory when it loads; if the directory is unavailable a
// well-formed leaf path is still accepted.
function categoryPath(filtersArg) {
  var raw = String((filtersArg && filtersArg.category) || "").trim();
  if (!raw || !LEAF_PATTERN.test(raw)) {
    return "";
  }
  try {
    var rows = categoryDirectory();
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].value === raw) {
        return raw;
      }
    }
    return "";
  } catch (e) {
    return raw;
  }
}

function categoryLabel(path) {
  try {
    var rows = categoryDirectory();
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].value === path) {
        return rows[i].label;
      }
    }
  } catch (e) { /* label is cosmetic */ }
  return "分類";
}

// ---- feeds (rating / popular) -------------------------------------

function cachedFeedParams(key) {
  try {
    var raw = host.cacheGet("pornpics:feed:" + key);
    if (typeof raw === "string" && raw) {
      var parsed = JSON.parse(raw);
      if (parsed && /^\d+$/.test(String(parsed.category_id || "")) &&
          /^\d+$/.test(String(parsed.period || ""))) {
        return { category_id: String(parsed.category_id), period: String(parsed.period) };
      }
    }
  } catch (e) { /* cache is best-effort */ }
  return null;
}

function fetchFeedPage(key) {
  var html = String(fetchRaw(SITE + "/" + key + "/").body || "");
  var cid = /var\s+P_CID\s*=\s*["']([^"']+)["']/.exec(html);
  var period = /var\s+PP_PERIOD\s*=\s*["']([^"']+)["']/.exec(html);
  var categoryId = cid ? cid[1] : "";
  var periodValue = period ? period[1] : "";
  if (!/^\d+$/.test(categoryId) || !/^\d+$/.test(periodValue)) {
    throw new Error("PornPics 圖集列表解析失敗");
  }
  var params = { category_id: categoryId, period: periodValue };
  try {
    host.cacheSet("pornpics:feed:" + key, JSON.stringify(params));
  } catch (e) { /* cache is best-effort */ }
  return { html: html, params: params };
}

function feed(key, page, categoryName) {
  var params = cachedFeedParams(key);
  if (page === 1 || !params) {
    var fetched = fetchFeedPage(key);
    params = fetched.params;
    if (page === 1) {
      var items = cardsFromHtml(fetched.html, categoryName);
      return { items: items, hasMore: items.length >= PAGE_SIZE };
    }
  }
  var url = SITE + "/popular/api/galleries/list/?category_id=" + params.category_id +
    "&period=" + params.period + "&lang=en&orientation=3" +
    "&offset=" + ((page - 1) * PAGE_SIZE) + "&limit=" + PAGE_SIZE;
  var data = fetchJson(url);
  return { items: apiItems(data, categoryName), hasMore: Array.isArray(data) && data.length >= PAGE_SIZE };
}

function categoryListing(path, page, categoryName) {
  if (page === 1) {
    var items = cardsFromHtml(String(fetchRaw(SITE + path).body || ""), categoryName);
    return { items: items, hasMore: items.length >= PAGE_SIZE };
  }
  var url = SITE + path + "?offset=" + ((page - 1) * PAGE_SIZE) + "&limit=" + PAGE_SIZE;
  var data = fetchJson(url, { "Content-Type": "application/json" });
  return { items: apiItems(data, categoryName), hasMore: Array.isArray(data) && data.length >= PAGE_SIZE };
}

// ---- contract -----------------------------------------------------

function catalogPage(page, category, filtersArg) {
  var cat = CATEGORY_MAP[String(category)];
  if (!cat) {
    throw new Error("PornPics 沒有分類 " + category);
  }
  var current = page > 0 ? page : 1;
  if (cat.id === "categories") {
    var path = categoryPath(filtersArg);
    if (!path) {
      return feed("rating", current, cat.name);
    }
    return categoryListing(path, current, categoryLabel(path));
  }
  return feed(cat.id, current, cat.name);
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = page > 0 ? page : 1;
  var url = SITE + "/search/srch.php?q=" + encodeURIComponent(keyword) +
    "&offset=" + ((current - 1) * PAGE_SIZE) + "&limit=" + PAGE_SIZE + "&lang=en";
  var data = fetchJson(url);
  return { items: apiItems(data, ""), hasMore: Array.isArray(data) && data.length >= PAGE_SIZE };
}

function suggestions(query) {
  // Fires while typing: never throw. Queries from
  // /autocomplete.php, cached per query.
  try {
    var keyword = String(query || "").trim();
    if (!keyword || keyword.length > 256) {
      return [];
    }
    var cacheKey = "pornpics:suggest:" + keyword;
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } else if (Array.isArray(cached)) {
        return cached;
      }
    } catch (cacheError) { /* fall through live */ }
    var url = SITE + "/autocomplete.php?term=" + encodeURIComponent(keyword) +
      "&lang=en&orientation=3";
    var rows = fetchJson(url);
    var names = [];
    if (Array.isArray(rows)) {
      rows.forEach(function (row) {
        var name = row && typeof row.query === "string" ? stripTags(row.query) : "";
        if (name && names.indexOf(name) < 0 && names.length < SUGGESTION_LIMIT) {
          names.push(name);
        }
      });
    }
    try {
      host.cacheSet(cacheKey, JSON.stringify(names));
    } catch (cacheError) { /* best-effort */ }
    return names;
  } catch (error) {
    return [];
  }
}

// ---- gallery detail / pages ---------------------------------------

function fetchGallery(id) {
  var res = fetchRaw(SITE + "/galleries/" + id + "/");
  if (res && res.status === 404) {
    throw new Error("PornPics 沒有找到這套圖集");
  }
  return String(res.body || "");
}

// Fetch a gallery page, preferring the full-size (/1280/) A/B
// variant: retry up to 3 fetches while only /av/ thumbnails are
// served, keeping the largest thumbnail set as fallback.
function fetchGallerySet(id) {
  var best = null;
  for (var attempt = 0; attempt < 3; attempt++) {
    var html = fetchGallery(id);
    var images = parseImages(html);
    var fullSize = images.some(function (url) { return url.indexOf("/1280/") >= 0; });
    if (fullSize) {
      return { html: html, images: images };
    }
    if (!best || images.length > best.images.length) {
      best = { html: html, images: images };
    }
  }
  return best;
}

// Full-size images: #main a[data-tid][href], de-duplicated.
function parseImages(html) {
  var start = html.search(/id\s*=\s*["']main["']/i);
  var segment = start >= 0 ? html.slice(start) : html;
  var pages = [];
  var seen = {};
  var re = /<a\b[^>]*\bdata-tid\b[^>]*>/gi;
  var m;
  while ((m = re.exec(segment)) !== null) {
    var url = imageUrl(attrValue(m[0], "href"));
    if (!url || seen[url]) {
      continue;
    }
    seen[url] = true;
    pages.push(url);
  }
  return pages;
}

function anchorTexts(html, hrefPattern) {
  var out = [];
  var re = /<a\b[^>]*>[\s\S]*?<\/a>/gi;
  var m;
  while ((m = re.exec(html)) !== null) {
    var anchor = m[0];
    var openTag = /^<a\b[^>]*>/.exec(anchor)[0];
    var href = decodeEntities(attrValue(openTag, "href")).trim();
    if (!hrefPattern.test(href)) {
      continue;
    }
    var text = stripTags(anchor.replace(/^<a\b[^>]*>/, "").replace(/<\/a>$/, ""));
    if (text && out.indexOf(text) < 0) {
      out.push(text);
    }
  }
  return out;
}

function validId(value) {
  var id = String(value || "").trim();
  return id.length <= 500 && ID_PATTERN.test(id) ? id : "";
}

function detail(sourceId) {
  var id = validId(sourceId);
  if (!id) {
    throw new Error("PornPics 沒有找到這套圖集");
  }
  var set = fetchGallerySet(id);
  var html = set.html;
  var titleMatch = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  var title = titleMatch ? stripTags(titleMatch[1]) : "";
  if (!title) {
    throw new Error("PornPics 沒有找到這套圖集");
  }
  var images = set.images;
  if (!images.length) {
    throw new Error("PornPics 這套圖集沒有可用圖片");
  }
  var models = anchorTexts(html, /^\/(?:pornstars|models)\/[a-z0-9][a-z0-9-]*\//);
  var tags = anchorTexts(html, /^\/tags\/[a-z0-9][a-z0-9-]*\//);
  var allTags = [];
  models.concat(tags).forEach(function (n) {
    if (n && allTags.indexOf(n) < 0) {
      allTags.push(n);
    }
  });
  var introParts = [images.length + " photos"];
  if (models.length) {
    introParts.push(models.join("、"));
  }
  var drama = {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: title,
    name: title,
    intro: introParts.join("\n"),
    cover: images[0],
    tags: allTags,
    categoryName: "",
    totalEpisode: 1
  };
  var chapters = [{
    id: host.chapterId(id, "1"),
    source: host.source,
    title: "1",
    currentEpisode: 1,
    pageUrl: SITE + "/galleries/" + id + "/",
    vip: false
  }];
  return { drama: drama, chapters: chapters };
}

function comicPages(task) {
  var chapter = (task && task.chapter) || {};
  var id = "";
  var pm = /\/galleries\/([a-z0-9-]+-\d{1,12})\//.exec(String(chapter.pageUrl || ""));
  if (pm) {
    id = pm[1];
  } else {
    var parts = String(chapter.id || "").split(":");
    if (parts.length >= 3) {
      id = parts[parts.length - 2];
    }
  }
  id = validId(id);
  if (!id) {
    throw new Error("PornPics 這套圖集缺少頁面地址");
  }
  var images = fetchGallerySet(id).images;
  if (!images.length) {
    throw new Error("PornPics 這套圖集沒有可用圖片");
  }
  return {
    pages: images.map(function (url) {
      return { url: url, referer: SITE + "/" };
    })
  };
}

function resolveMedia(task) {
  throw new Error("圖片模組不支援播放，請用漫畫閱讀器");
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
  suggestions: suggestions
};
