// CosplayTele (cosplaytele.com) module for Hopeapp — generic comic
// capability (capabilities: ["search", "comic", "suggestions"],
// manifest comic:true, adult:true). WordPress site; public REST API
// at /wp-json/wp/v2, no login (live-verified 2026-12-03). A post is
// a cosplay photo set (dozens of images in content.rendered), fitted
// to the comic contract: catalog item = post (cover = featured
// image), detail = single chapter "1", comicPages = every photo in
// the set. Images live under /wp-content/uploads/ on
// cosplaytele.com (live-verified: plain GET returns 200, no referer
// needed; pages still carry a referer defensively).
//
// Site grading (from the reference plugin logic, live-verified):
// category 194 = Cosplay Ero, 193 = Cosplay Nude, 589 = AI Art.
// Listings only keep posts in Ero or Nude; the Ero filter excludes
// the Nude category; AI Art is hidden unless the ai filter shows
// it. The 熱門 tab mirrors the homepage "Popular Cosplay" slider:
// slugs are scraped from the homepage, then fetched in REST batches
// and re-ordered to slider order. resolveMedia throws: photo sets
// are read, not played.
var SITE = "https://cosplaytele.com";
var API = SITE + "/wp-json/wp/v2";
var USER_AGENT = "Mozilla/5.0 (Linux; Android) Mobile";
var PAGE_SIZE = 20;
var CAT_ERO = 194;
var CAT_NUDE = 193;
var CAT_AI = 589;
var EMBED = "_embed=wp:term,wp:featuredmedia";
var POPULAR_CACHE_KEY = "cosplaytele:popular-slugs:v1";
var POPULAR_CACHE_MS = 5 * 60 * 1000;
var SUGGESTION_LIMIT = 10;

// Each tab fixes a base grading; the rating filter can narrow it.
var CATEGORIES = [
  { id: "popular", name: "熱門", base: "all" },
  { id: "latest", name: "最新", base: "all" },
  { id: "nude", name: "裸露", base: "nude" },
  { id: "ero", name: "Ero", base: "ero" }
];
var CATEGORY_MAP = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CATEGORY_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
}

var FILTER_GROUPS = [
  {
    id: "rating",
    name: "分級",
    options: [
      { id: "", name: "全部" },
      { id: "ero", name: "非裸露" },
      { id: "nude", name: "裸露" }
    ]
  },
  {
    id: "category",
    name: "分類",
    options: [
      { id: "", name: "全部" },
      { id: "398", name: "遊戲" },
      { id: "399", name: "動漫" },
      { id: "400", name: "自由風格" },
      { id: "850", name: "影片" },
      { id: "23", name: "原神" },
      { id: "43", name: "碧藍航線" },
      { id: "153", name: "Fate/Grand Order" }
    ]
  },
  {
    id: "sort",
    name: "排序",
    options: [
      { id: "", name: "跟分類" },
      { id: "date-desc", name: "最新" },
      { id: "date-asc", name: "最舊" }
    ]
  },
  {
    id: "ai",
    name: "AI 圖",
    options: [
      { id: "", name: "隱藏 AI 圖" },
      { id: "show", name: "顯示 AI 圖" }
    ]
  }
];
var FILTER_ALLOWED = {};
FILTER_GROUPS.forEach(function (g) {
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

function validCategory(category) {
  return !!CATEGORY_MAP[String(category)];
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function filters(category) {
  if (!CATEGORY_MAP[String(category)]) {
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

function headerValue(headers, name) {
  if (!headers) {
    return "";
  }
  var lower = name.toLowerCase();
  var keys = Object.keys(headers);
  for (var i = 0; i < keys.length; i++) {
    if (String(keys[i]).toLowerCase() === lower) {
      var v = headers[keys[i]];
      return String(Array.isArray(v) ? (v[0] || "") : (v || ""));
    }
  }
  return "";
}

function headerNumber(headers, name) {
  var v = headerValue(headers, name);
  return /^\d+$/.test(v) ? parseInt(v, 10) : null;
}

// ---- HTTP ---------------------------------------------------------

function fetchRaw(url) {
  var res = host.fetch({
    url: url,
    headers: { "User-Agent": USER_AGENT, Accept: "application/json, text/html" },
    timeoutMs: 30000,
    limit: 8 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 429, 500, 503]
  });
  var body = String((res && res.body) || "");
  if (body.indexOf("Just a moment") >= 0 || body.indexOf("cf-challenge") >= 0) {
    throw new Error("CosplayTele CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
  if (!body) {
    throw new Error("CosplayTele 沒有返回數據");
  }
  return res;
}

function parseJson(body) {
  try {
    return JSON.parse(body);
  } catch (e) {
    throw new Error("CosplayTele 返回數據解析失敗");
  }
}

// GET /posts with query params. An out-of-range page is a 400 with
// code rest_post_invalid_page_number: report it as an empty end.
function fetchPosts(params) {
  var qs = [];
  Object.keys(params).forEach(function (k) {
    qs.push(k + "=" + encodeURIComponent(String(params[k])));
  });
  var res = fetchRaw(API + "/posts?" + EMBED + (qs.length ? "&" + qs.join("&") : ""));
  var json = parseJson(String(res.body || ""));
  if (json && !Array.isArray(json) && json.code === "rest_post_invalid_page_number") {
    return { data: [], totalPages: null, ended: true };
  }
  if (!Array.isArray(json)) {
    throw new Error("CosplayTele 返回數據解析失敗");
  }
  return {
    data: json,
    totalPages: headerNumber(res.headers, "x-wp-totalpages"),
    ended: false
  };
}

function fetchPost(postId) {
  var res = fetchRaw(API + "/posts/" + postId + "?" + EMBED);
  var json = parseJson(String(res.body || ""));
  if (!json || String(json.id) !== postId) {
    throw new Error("CosplayTele 沒有找到這套寫真");
  }
  return json;
}

// ---- post shaping -------------------------------------------------

function postTitle(post) {
  return stripTags(post.title && post.title.rendered);
}

function termsOf(post, taxonomy) {
  var groups = (post._embedded && post._embedded["wp:term"]) || [];
  var out = [];
  groups.forEach(function (group) {
    (group || []).forEach(function (t) {
      if (t && t.taxonomy === taxonomy && typeof t.id === "number") {
        out.push(t);
      }
    });
  });
  return out;
}

function imageUrlOk(url) {
  var u = decodeEntities(String(url || "").trim());
  var m = /^https:\/\/([^\/]+)(\/[^\s?#]*)/.exec(u);
  if (!m) {
    return "";
  }
  var hostName = m[1].toLowerCase();
  var path = m[2];
  var hostOk = hostName === "cosplaytele.com" ||
    /\.cosplaytele\.com$/.test(hostName) ||
    /\.wp\.com$/.test(hostName);
  if (!hostOk || path.indexOf("/wp-content/uploads/") < 0) {
    return "";
  }
  if (!/\.(?:jpe?g|png|webp|gif)$/i.test(path)) {
    return "";
  }
  return u;
}

function attrValue(tag, name) {
  var m = new RegExp("\\b" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)')", "i").exec(tag);
  return m ? (m[1] !== undefined ? m[1] : (m[2] || "")) : "";
}

// Every photo in the set: <img> tags in content.rendered, uploads
// only, tiny thumbnails dropped, de-duplicated (reference logic).
function postImages(post) {
  var html = String((post.content && post.content.rendered) || "");
  var out = [];
  var seen = {};
  var re = /<img\b[^>]*>/gi;
  var m;
  while ((m = re.exec(html)) !== null) {
    var tag = m[0];
    var url = imageUrlOk(attrValue(tag, "data-src") || attrValue(tag, "src"));
    if (!url || seen[url]) {
      continue;
    }
    var w = parseInt(attrValue(tag, "width"), 10) || 0;
    var h = parseInt(attrValue(tag, "height"), 10) || 0;
    if (w && h && Math.max(w, h) < 500) {
      continue;
    }
    seen[url] = true;
    out.push(url);
  }
  return out;
}

function coverOf(post, images) {
  var media = (post._embedded && post._embedded["wp:featuredmedia"]) || [];
  var featured = media[0] && imageUrlOk(media[0].source_url);
  return featured || images[0] || "";
}

function hasCat(post, id) {
  return (post.categories || []).indexOf(id) >= 0;
}

// Client-side mirror of the server query: Ero-or-Nude only, tab base
// and rating filter both enforced, AI hidden unless shown.
function allowed(post, base, rating, categoryId, showAI) {
  if (!post || !(parseInt(post.id, 10) > 0)) {
    return false;
  }
  if (!hasCat(post, CAT_ERO) && !hasCat(post, CAT_NUDE)) {
    return false;
  }
  var gradings = [base, rating];
  for (var i = 0; i < gradings.length; i++) {
    if (gradings[i] === "ero" && (!hasCat(post, CAT_ERO) || hasCat(post, CAT_NUDE))) {
      return false;
    }
    if (gradings[i] === "nude" && !hasCat(post, CAT_NUDE)) {
      return false;
    }
  }
  if (categoryId && !hasCat(post, parseInt(categoryId, 10))) {
    return false;
  }
  if (!showAI && hasCat(post, CAT_AI)) {
    return false;
  }
  return true;
}

function cardOf(post, categoryName) {
  var images = postImages(post);
  var title = postTitle(post);
  if (!images.length || !title) {
    return null;
  }
  var cover = coverOf(post, images);
  if (!cover) {
    return null;
  }
  var id = String(post.id);
  var catNames = termsOf(post, "category").map(function (t) { return stripTags(t.name); });
  return {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: title,
    name: title,
    cover: cover,
    categoryName: categoryName || catNames.join(" · ")
  };
}

function cardsFromPosts(list, base, rating, categoryId, showAI, categoryName) {
  var items = [];
  var seen = {};
  (list || []).forEach(function (post) {
    if (!post || seen[post.id]) {
      return;
    }
    seen[post.id] = true;
    if (!allowed(post, base, rating, categoryId, showAI)) {
      return;
    }
    var card = cardOf(post, categoryName);
    if (card) {
      items.push(card);
    }
  });
  return items;
}

// Server-side category params for a grading. A chosen site category
// replaces the grading categories (reference behaviour); excludes
// still apply.
function gradingParams(base, rating, categoryId, showAI) {
  var effective = rating || base;
  var cats = [];
  var excludes = [];
  if (effective === "ero") {
    cats = [CAT_ERO];
    excludes.push(CAT_NUDE);
  } else if (effective === "nude") {
    cats = [CAT_NUDE];
  } else {
    cats = [CAT_ERO, CAT_NUDE];
  }
  if (!showAI) {
    excludes.push(CAT_AI);
  }
  var params = {};
  if (categoryId) {
    params.categories = categoryId;
  } else if (cats.length) {
    params.categories = cats.join(",");
  }
  if (excludes.length) {
    params.categories_exclude = excludes.join(",");
  }
  return params;
}

function listing(page, base, filtersArg, extra, categoryName) {
  var rating = filterValue(filtersArg, "rating");
  var categoryId = filterValue(filtersArg, "category");
  var sort = filterValue(filtersArg, "sort");
  var showAI = filterValue(filtersArg, "ai") === "show";
  var params = gradingParams(base, rating, categoryId, showAI);
  params.per_page = PAGE_SIZE;
  params.page = page;
  if (sort === "date-asc") {
    params.orderby = "date";
    params.order = "asc";
  } else if (sort === "date-desc") {
    params.orderby = "date";
    params.order = "desc";
  }
  Object.keys(extra || {}).forEach(function (k) { params[k] = extra[k]; });
  var result = fetchPosts(params);
  var items = cardsFromPosts(result.data, base, rating, categoryId, showAI, categoryName);
  var hasMore = !result.ended && (result.totalPages !== null
    ? page < result.totalPages
    : result.data.length >= PAGE_SIZE);
  return { items: items, hasMore: hasMore };
}

// ---- popular (homepage slider) ------------------------------------

function popularSlugs(html) {
  var lower = html.toLowerCase();
  var head = lower.indexOf("popular cosplay");
  if (head < 0) {
    throw new Error("CosplayTele 未找到熱門列表");
  }
  var nextSection = lower.indexOf("<h3", head + 10);
  var segment = nextSection > head ? html.slice(head, nextSection) : html.slice(head);
  var slugs = [];
  var re = /post-title[^>]*>\s*<a[^>]+href="([^"]+)"/g;
  var m;
  while ((m = re.exec(segment)) !== null) {
    var href = decodeEntities(m[1]);
    var pm = /^https:\/\/cosplaytele\.com\/([^\/]+)\/$/.exec(href);
    if (!pm) {
      continue;
    }
    var slug = pm[1];
    try { slug = decodeURIComponent(slug); } catch (e) { /* keep raw */ }
    if (slugs.indexOf(slug) < 0) {
      slugs.push(slug);
    }
  }
  if (!slugs.length) {
    throw new Error("CosplayTele 未找到熱門列表");
  }
  return slugs.slice(0, 100);
}

function cachedPopularSlugs() {
  try {
    var raw = host.cacheGet(POPULAR_CACHE_KEY);
    if (typeof raw === "string" && raw) {
      var parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.slugs) && parsed.slugs.length &&
          Date.now() - (parsed.t || 0) < POPULAR_CACHE_MS) {
        return parsed.slugs;
      }
    }
  } catch (e) { /* cache is best-effort */ }
  return null;
}

function popularOrdered(filtersArg) {
  var rating = filterValue(filtersArg, "rating");
  var categoryId = filterValue(filtersArg, "category");
  var showAI = filterValue(filtersArg, "ai") === "show";
  var slugs = cachedPopularSlugs();
  if (!slugs) {
    var res = fetchRaw(SITE + "/");
    slugs = popularSlugs(String(res.body || ""));
    try {
      host.cacheSet(POPULAR_CACHE_KEY, JSON.stringify({ t: Date.now(), slugs: slugs }));
    } catch (e) { /* cache is best-effort */ }
  }
  var bySlug = {};
  for (var offset = 0; offset < slugs.length; offset += PAGE_SIZE) {
    var batch = fetchPosts({
      per_page: PAGE_SIZE,
      slug: slugs.slice(offset, offset + PAGE_SIZE).join(",")
    });
    batch.data.forEach(function (post) {
      var slug = String(post.slug || "");
      try { slug = decodeURIComponent(slug); } catch (e) { /* keep raw */ }
      bySlug[slug] = post;
    });
  }
  var ordered = [];
  slugs.forEach(function (slug) {
    var post = bySlug[slug];
    if (post && allowed(post, "all", rating, categoryId, showAI)) {
      var card = cardOf(post, "熱門");
      if (card) {
        ordered.push(card);
      }
    }
  });
  return ordered;
}

// ---- contract -----------------------------------------------------

function catalogPage(page, category, filtersArg) {
  var cat = CATEGORY_MAP[String(category)];
  if (!cat) {
    throw new Error("CosplayTele 沒有分類 " + category);
  }
  var current = page > 0 ? page : 1;
  if (cat.id === "popular") {
    var ordered = popularOrdered(filtersArg);
    return {
      items: ordered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE),
      hasMore: current * PAGE_SIZE < ordered.length
    };
  }
  return listing(current, cat.base, filtersArg, {}, cat.name);
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = page > 0 ? page : 1;
  return listing(current, "all", filtersArg, { search: keyword }, "");
}

function suggestions(query) {
  // Fires while typing: never throw. Tag names from the WP tags
  // endpoint (works / characters), cached per query.
  try {
    var keyword = String(query || "").trim();
    if (!keyword || keyword.length > 256) {
      return [];
    }
    var cacheKey = "cosplaytele:suggest:" + keyword;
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
    var url = API + "/tags?search=" + encodeURIComponent(keyword) +
      "&per_page=" + SUGGESTION_LIMIT + "&orderby=count&order=desc";
    var res = fetchRaw(url);
    var json = parseJson(String(res.body || ""));
    var names = [];
    if (Array.isArray(json)) {
      json.forEach(function (t) {
        var name = stripTags(t && t.name);
        if (name && name !== keyword && names.indexOf(name) < 0) {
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

function detail(sourceId) {
  var postId = String(sourceId || "").trim();
  if (!/^\d+$/.test(postId)) {
    throw new Error("CosplayTele 沒有找到這套寫真");
  }
  var post = fetchPost(postId);
  if (!allowed(post, "all", "", "", true)) {
    throw new Error("CosplayTele 沒有找到這套寫真");
  }
  var images = postImages(post);
  if (!images.length) {
    throw new Error("CosplayTele 這套寫真沒有可用圖片");
  }
  var title = postTitle(post);
  var catNames = termsOf(post, "category").map(function (t) { return stripTags(t.name); });
  var tagNames = termsOf(post, "post_tag").map(function (t) { return stripTags(t.name); });
  var tags = [];
  catNames.concat(tagNames).forEach(function (n) {
    if (n && tags.indexOf(n) < 0) {
      tags.push(n);
    }
  });
  var intro = stripTags(post.excerpt && post.excerpt.rendered);
  if (intro.length > 500) {
    intro = intro.slice(0, 500);
  }
  var date = String(post.date || "").slice(0, 10);
  var introParts = [];
  if (intro) {
    introParts.push(intro);
  }
  introParts.push(images.length + " photos" + (date ? " · " + date : ""));
  var drama = {
    id: host.dramaId(postId),
    source: host.source,
    sourceId: postId,
    title: title,
    name: title,
    intro: introParts.join("\n"),
    cover: coverOf(post, images),
    tags: tags,
    categoryName: catNames.join(" · "),
    totalEpisode: 1
  };
  var chapters = [{
    id: host.chapterId(postId, "1"),
    source: host.source,
    title: "1",
    currentEpisode: 1,
    pageUrl: API + "/posts/" + postId,
    vip: false
  }];
  return { drama: drama, chapters: chapters };
}

function comicPages(task) {
  var chapter = (task && task.chapter) || {};
  var postId = "";
  var pm = /\/posts\/(\d+)/.exec(String(chapter.pageUrl || ""));
  if (pm) {
    postId = pm[1];
  } else {
    var parts = String(chapter.id || "").split(":");
    if (parts.length >= 3) {
      postId = parts[parts.length - 2];
    }
  }
  if (!/^\d+$/.test(postId)) {
    throw new Error("CosplayTele 這套寫真缺少頁面地址");
  }
  var post = fetchPost(postId);
  var images = postImages(post);
  if (!images.length) {
    throw new Error("CosplayTele 這套寫真沒有可用圖片");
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
