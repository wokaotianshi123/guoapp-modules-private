// nhentai module for Hopeapp — generic comic capability
// (capabilities: ["search", "comic"], manifest comic:true, adult:true).
// Official v2 anonymous API at nhentai.net/api/v2 (the old v1 API is
// retired and returns 403 "Use new API"; live-verified 2026-12-03):
//   GET /api/v2/search?query=&sort=&page=   (25 per page; the query
//     must not be empty, so a bare browse sends "*")
//   GET /api/v2/galleries/{id}
//   GET /api/v2/cdn   (image_servers / thumb_servers; falls back to
//     i1..i4.nhentai.net / t1..t4.nhentai.net when unavailable)
// Page and cover images on i*.nhentai.net / t*.nhentai.net need no
// referer (live-verified: plain GET returns 200); comicPages still
// sets a referer defensively, which the reader supports. A gallery
// is a single chapter (the whole book). resolveMedia throws: comics
// are read, not played.
var API = "https://nhentai.net/api/v2";
var SITE = "https://nhentai.net";
var USER_AGENT = "Mozilla/5.0 (Linux; Android) Mobile";
var PAGE_SIZE = 25;
var DEFAULT_IMAGE_SERVERS = [
  "https://i1.nhentai.net",
  "https://i2.nhentai.net",
  "https://i3.nhentai.net",
  "https://i4.nhentai.net"
];
var DEFAULT_THUMB_SERVERS = [
  "https://t1.nhentai.net",
  "https://t2.nhentai.net",
  "https://t3.nhentai.net",
  "https://t4.nhentai.net"
];
var CDN_CACHE_KEY = "nhentai:cdn:v1";

// Each category fixes the API sort; the sort filter can override it.
var CATEGORIES = [
  { id: "latest", name: "最新", sort: "date" },
  { id: "popular-today", name: "今日熱門", sort: "popular-today" },
  { id: "popular-week", name: "本週熱門", sort: "popular-week" },
  { id: "popular-month", name: "本月熱門", sort: "popular-month" },
  { id: "popular", name: "總熱門", sort: "popular" }
];
var CATEGORY_MAP = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CATEGORY_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
}

var FILTER_GROUPS = [
  {
    id: "sort",
    name: "排序",
    options: [
      { id: "", name: "跟分類" },
      { id: "date", name: "最新" },
      { id: "popular-today", name: "今日熱門" },
      { id: "popular-week", name: "本週熱門" },
      { id: "popular-month", name: "本月熱門" },
      { id: "popular", name: "總熱門" }
    ]
  },
  {
    id: "language",
    name: "語言",
    options: [
      { id: "", name: "全部語言" },
      { id: "chinese", name: "中文" },
      { id: "english", name: "英文" },
      { id: "japanese", name: "日文" }
    ]
  },
  {
    id: "kind",
    name: "種類",
    options: [
      { id: "", name: "全部" },
      { id: "doujinshi", name: "同人誌" },
      { id: "manga", name: "漫畫" }
    ]
  }
];
var FILTER_ALLOWED = {};
FILTER_GROUPS.forEach(function (g) {
  var set = {};
  g.options.forEach(function (o) { set[o.id] = true; });
  FILTER_ALLOWED[g.id] = set;
});

function fetchJson(path) {
  var res = host.fetch({
    url: API + path,
    headers: { "User-Agent": USER_AGENT, "Accept": "application/json" },
    timeoutMs: 25000,
    limit: 8 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String((res && res.body) || "");
  if (!body) {
    throw new Error("nhentai 沒有返回數據");
  }
  var json;
  try {
    json = JSON.parse(body);
  } catch (e) {
    throw new Error("nhentai 返回數據解析失敗");
  }
  return json;
}

function apiError(json) {
  if (json && typeof json.error === "string" && json.error) {
    return json.error;
  }
  return "";
}

function validServerList(list) {
  if (!list || !list.length) {
    return null;
  }
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var u = String(list[i] || "").replace(/\/+$/, "");
    if (/^https:\/\/[a-z0-9.-]+\.nhentai\.net$/.test(u)) {
      out.push(u);
    }
  }
  return out.length ? out : null;
}

function getServers() {
  var cached = null;
  try {
    cached = host.cacheGet(CDN_CACHE_KEY);
  } catch (e) {
    cached = null;
  }
  if (cached && cached.images && cached.thumbs) {
    return cached;
  }
  var servers = { images: DEFAULT_IMAGE_SERVERS, thumbs: DEFAULT_THUMB_SERVERS };
  try {
    var json = fetchJson("/cdn");
    var images = validServerList(json && json.image_servers);
    var thumbs = validServerList(json && json.thumb_servers);
    if (images) {
      servers.images = images;
    }
    if (thumbs) {
      servers.thumbs = thumbs;
    }
  } catch (e) {
    // CDN discovery is best-effort; defaults are the documented hosts.
  }
  try {
    host.cacheSet(CDN_CACHE_KEY, servers);
  } catch (e) {}
  return servers;
}

// Paths sometimes carry a doubled extension ("cover.webp.webp");
// both forms serve 200, but normalize to the single-extension form.
function fixPath(p) {
  return String(p || "").replace(/(\.(?:jpg|jpeg|png|webp|gif))(?:\.(?:jpg|jpeg|png|webp|gif))+$/i, "$1");
}

function thumbUrl(path) {
  var p = String(path || "").trim();
  if (!p) {
    return "";
  }
  if (/^https?:\/\//.test(p)) {
    return p;
  }
  return getServers().thumbs[0] + "/" + fixPath(p.replace(/^\/+/, ""));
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
  return FILTER_GROUPS.map(function (g) {
    return {
      id: g.id,
      name: g.name,
      options: g.options.map(function (o) { return { id: o.id, name: o.name }; })
    };
  });
}

function filterValue(filtersArg, groupId) {
  if (!filtersArg) {
    return "";
  }
  var raw = String(filtersArg[groupId] || "");
  return FILTER_ALLOWED[groupId] && FILTER_ALLOWED[groupId][raw] ? raw : "";
}

// Builds the API query string. The keyword passes through untouched
// (nhentai tag syntax: tag:"...", artist:..., -tag, pages:>20 ...).
// Language/kind filters become query clauses unless the keyword
// already carries one. An empty result becomes "*" (the API rejects
// an empty query with 400).
function buildQuery(keyword, filtersArg) {
  var parts = [];
  var kw = String(keyword || "").trim();
  if (kw) {
    parts.push(kw);
  }
  var lang = filterValue(filtersArg, "language");
  if (lang && !/language:/i.test(kw)) {
    parts.push("language:" + lang);
  }
  var kind = filterValue(filtersArg, "kind");
  if (kind && !/category:/i.test(kw)) {
    parts.push("category:" + kind);
  }
  var query = parts.join(" ").trim();
  return query || "*";
}

function cardsFromList(list, categoryName) {
  var items = [];
  var seen = {};
  (list || []).forEach(function (item) {
    var n = parseInt(item && item.id, 10);
    if (!(n > 0)) {
      return;
    }
    var id = String(n);
    if (seen[id]) {
      return;
    }
    seen[id] = true;
    var title = String(item.english_title || item.japanese_title || "").trim();
    if (!title) {
      title = "nhentai " + id;
    }
    items.push({
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: title,
      name: title,
      cover: thumbUrl(item.thumbnail),
      categoryName: categoryName || ""
    });
  });
  return items;
}

function listing(page, query, sort, categoryName) {
  var current = page > 0 ? page : 1;
  var path = "/search?query=" + encodeURIComponent(query) +
    "&sort=" + encodeURIComponent(sort) + "&page=" + current;
  var json = fetchJson(path);
  var err = apiError(json);
  if (err) {
    throw new Error("nhentai：" + err);
  }
  if (!json || !Array.isArray(json.result)) {
    throw new Error("nhentai 返回了無效結果");
  }
  var items = cardsFromList(json.result, categoryName);
  var totalPages = parseInt(json.num_pages, 10) || 0;
  var hasMore = items.length > 0 && (totalPages > 0 ? current < totalPages : items.length >= PAGE_SIZE);
  return { items: items, hasMore: hasMore };
}

function catalogPage(page, category, filtersArg) {
  var cat = CATEGORY_MAP[String(category)];
  if (!cat) {
    throw new Error("nhentai 沒有分類 " + category);
  }
  var sort = filterValue(filtersArg, "sort") || cat.sort;
  return listing(page, buildQuery("", filtersArg), sort, cat.name);
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var sort = filterValue(filtersArg, "sort") || "date";
  return listing(page, buildQuery(keyword, filtersArg), sort, "");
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

function detailJson(galleryId) {
  var json = fetchJson("/galleries/" + encodeURIComponent(galleryId));
  if (!json || apiError(json) || parseInt(json.id, 10) !== parseInt(galleryId, 10)) {
    throw new Error("nhentai 沒有找到這一部作品");
  }
  return json;
}

function detail(sourceId) {
  var galleryId = String(sourceId || "").trim();
  if (!/^\d+$/.test(galleryId)) {
    throw new Error("nhentai 沒有找到這一部作品");
  }
  var d = detailJson(galleryId);
  var titleObj = d.title || {};
  var title = String(titleObj.english || titleObj.pretty || titleObj.japanese || "").trim();
  if (!title) {
    title = "nhentai " + galleryId;
  }
  var coverPath = (d.cover && d.cover.path) || (d.thumbnail && d.thumbnail.path) || "";
  var tags = [];
  (d.tags || []).forEach(function (t) {
    var name = String((t && t.name) || "").trim();
    if (name && tags.indexOf(name) < 0) {
      tags.push(name);
    }
  });
  var pageCount = parseInt(d.num_pages, 10) || (d.pages ? d.pages.length : 0);
  var introParts = [];
  if (pageCount > 0) {
    introParts.push("共 " + pageCount + " 頁");
  }
  var favs = parseInt(d.num_favorites, 10) || 0;
  if (favs > 0) {
    introParts.push("收藏 " + favs);
  }
  var uploaded = formatDate(d.upload_date);
  if (uploaded) {
    introParts.push("上傳 " + uploaded);
  }
  if (d.scanlator) {
    introParts.push("掃譯 " + String(d.scanlator));
  }
  var chapters = [{
    id: host.chapterId(galleryId, "1"),
    source: host.source,
    title: "全本",
    currentEpisode: 1,
    pageUrl: API + "/galleries/" + galleryId,
    vip: false
  }];
  var drama = {
    id: host.dramaId(galleryId),
    source: host.source,
    sourceId: galleryId,
    title: title,
    name: title,
    intro: introParts.join(" · "),
    cover: thumbUrl(coverPath),
    tags: tags,
    categoryName: "",
    totalEpisode: 1
  };
  return { drama: drama, chapters: chapters };
}

function comicPages(task) {
  var chapter = (task && task.chapter) || {};
  var galleryId = "";
  var pm = /\/galleries\/(\d+)/.exec(String(chapter.pageUrl || ""));
  if (pm) {
    galleryId = pm[1];
  } else {
    var parts = String(chapter.id || "").split(":");
    if (parts.length >= 3) {
      galleryId = parts[parts.length - 2];
    }
  }
  if (!/^\d+$/.test(galleryId)) {
    throw new Error("nhentai 這一部缺少頁面地址");
  }
  var d = detailJson(galleryId);
  var rawPages = d.pages || [];
  if (!rawPages.length) {
    throw new Error("nhentai 這一部沒有頁面清單");
  }
  var servers = getServers().images;
  var pages = [];
  rawPages.forEach(function (p, i) {
    var path = String((p && p.path) || "").trim().replace(/^\/+/, "");
    if (!path) {
      return;
    }
    pages.push({
      url: servers[i % servers.length] + "/" + fixPath(path),
      referer: SITE + "/"
    });
  });
  if (!pages.length) {
    throw new Error("nhentai 這一部沒有頁面清單");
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
