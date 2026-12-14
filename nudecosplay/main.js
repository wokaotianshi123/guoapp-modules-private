// NudeCosplay (nudecosplay.biz) module for Hopeapp — generic comic
// capability (capabilities: ["search", "comic", "suggestions"],
// manifest comic:true, adult:true). Ported from the iDuanju
// hp-nudecosplay plugin logic (itself from Hentai-Park
// nudecosplay.js), rewritten to the Hopeapp contract. Public
// WordPress REST API only, no login (live-verified 2026-12-03).
// A post is a cosplay photo set, fitted to the comic contract:
// catalog item = post (cover = featured image), detail = single
// chapter "1", comicPages = every photo in the post body.
// Site scope follows the reference: only posts in the Ero Cosplay
// (1790) or Nude (1794) categories, Waifu AI (3373) always
// excluded. Popular feeds scrape the slug order from the site's
// /most-popular/, /popular-this-month/ and /popular-this-week/
// pages, then batch-fetch the posts by slug (ordered list cached
// 5 minutes). Images live on nudecosplay.biz/wp-content/uploads/
// and load without a referer (live-verified); comicPages still
// sets one defensively. resolveMedia throws: photo sets are read,
// not played.
var SITE = "https://nudecosplay.biz";
var API = SITE + "/wp-json/wp/v2";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";
var PAGE_SIZE = 20;
var ERO_CATEGORY = 1790;
var NUDE_CATEGORY = 1794;
var AI_CATEGORY = 3373;
var POPULAR_CACHE_MS = 5 * 60 * 1000;
var SUGGEST_CACHE_MS = 2 * 60 * 1000;
var SUGGESTION_LIMIT = 10;

var CATEGORIES = [
  { id: "popular", name: "熱門", path: "/most-popular/" },
  { id: "month", name: "本月熱門", path: "/popular-this-month/" },
  { id: "week", name: "本週熱門", path: "/popular-this-week/" },
  { id: "latest", name: "最新", path: "" }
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
    id: "sort",
    name: "排序",
    options: [
      { id: "", name: "跟分類" },
      { id: "date", name: "最新" },
      { id: "title", name: "標題" }
    ]
  }
];
var FILTER_ALLOWED = {};
FILTER_GROUPS.forEach(function (g) {
  var set = {};
  g.options.forEach(function (o) { set[o.id] = true; });
  FILTER_ALLOWED[g.id] = set;
});

function decodeHtml(text) {
  if (!text) {
    return "";
  }
  var value = String(text);
  value = value.replace(/&#x([0-9a-fA-F]+);/g, function (m, hex) {
    return String.fromCharCode(parseInt(hex, 16));
  });
  value = value.replace(/&#(\d+);/g, function (m, dec) {
    return String.fromCharCode(parseInt(dec, 10));
  });
  value = value.replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
  return value;
}

function stripTags(text) {
  return String(text || "").replace(/<[^>]*>/g, " ");
}

function text(value) {
  return decodeHtml(stripTags(value)).replace(/\s+/g, " ").trim();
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

function safeDecode(value) {
  try {
    return decodeURIComponent(String(value));
  } catch (e) {
    return String(value);
  }
}

function fetchRaw(url, acceptStatus) {
  var res = host.fetch({
    url: url,
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    timeoutMs: 30000,
    limit: 8 * 1024 * 1024,
    acceptStatus: acceptStatus || [400, 404, 429, 500]
  });
  return res;
}

function parseJsonBody(res) {
  var body = String((res && res.body) || "");
  if (!body) {
    throw new Error("NudeCosplay 沒有返回數據");
  }
  try {
    return JSON.parse(body);
  } catch (e) {
    if (res && res.status === 429) {
      throw new Error("NudeCosplay 請求太頻密，請稍後再試");
    }
    throw new Error("NudeCosplay 返回數據解析失敗");
  }
}

function apiErrorMessage(json) {
  var msg = String((json && json.message) || "").trim();
  return "NudeCosplay：" + (msg || "請求失敗");
}

// GET /posts list. Returns {data, totalPages, ended}; an
// out-of-range page (400 rest_post_invalid_page_number) is an
// empty ended list, not an error.
function fetchPosts(path) {
  var res = fetchRaw(API + path);
  var json = parseJsonBody(res);
  if (json && !Array.isArray(json) && json.code) {
    if (json.code === "rest_post_invalid_page_number") {
      return { data: [], totalPages: null, ended: true };
    }
    throw new Error(apiErrorMessage(json));
  }
  if (!Array.isArray(json)) {
    throw new Error("NudeCosplay 返回數據解析失敗");
  }
  return {
    data: json,
    totalPages: headerNumber(res && res.headers, "x-wp-totalpages"),
    ended: false
  };
}

function fetchPost(postId) {
  var res = fetchRaw(API + "/posts/" + postId + "?_embed=wp:term,wp:featuredmedia");
  var json = parseJsonBody(res);
  if (!json || json.code || String(json.id) !== postId) {
    throw new Error("NudeCosplay 沒有找到這套圖集");
  }
  return json;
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

function filterValue(filtersArg, groupId) {
  if (!filtersArg) {
    return "";
  }
  var raw = String(filtersArg[groupId] || "");
  return FILTER_ALLOWED[groupId] && FILTER_ALLOWED[groupId][raw] ? raw : "";
}

// Reference scope: Ero Cosplay or Nude posts only, Waifu AI
// always excluded. rating ero = has Ero and not Nude; rating
// nude = has Nude.
function allowed(post, rating) {
  if (!post || !(parseInt(post.id, 10) > 0)) {
    return false;
  }
  var cats = post.categories || [];
  if (cats.indexOf(AI_CATEGORY) >= 0) {
    return false;
  }
  var hasEro = cats.indexOf(ERO_CATEGORY) >= 0;
  var hasNude = cats.indexOf(NUDE_CATEGORY) >= 0;
  if (!hasEro && !hasNude) {
    return false;
  }
  if (rating === "ero" && (!hasEro || hasNude)) {
    return false;
  }
  if (rating === "nude" && !hasNude) {
    return false;
  }
  return true;
}

function siteImage(value) {
  var url = String(value || "").trim();
  return /^https:\/\/(?:[a-z0-9-]+\.)*nudecosplay\.biz\//i.test(url) ? url : "";
}

function attrValue(tag, name) {
  var m = new RegExp("\\b" + name + "\\s*=\\s*\"([^\"]*)\"", "i").exec(tag) ||
    new RegExp("\\b" + name + "\\s*=\\s*'([^']*)'", "i").exec(tag);
  return m ? m[1] : "";
}

// Photos of a post: <img> tags in the rendered body pointing at
// /wp-content/uploads/ image files, tiny thumbnails skipped,
// duplicates removed (reference images()).
function images(post) {
  var html = String((post.content && post.content.rendered) || "");
  var out = [];
  var seen = {};
  var re = /<img[^>]*>/gi;
  var m;
  while ((m = re.exec(html)) !== null) {
    var tag = m[0];
    var url = decodeHtml(attrValue(tag, "data-src") || attrValue(tag, "src")).trim();
    if (!siteImage(url)) {
      continue;
    }
    var path = url.split(/[?#]/)[0];
    if (!/\.(?:jpe?g|png|webp|gif)$/i.test(path)) {
      continue;
    }
    if (path.indexOf("/wp-content/uploads/") < 0) {
      continue;
    }
    var width = parseInt(attrValue(tag, "width"), 10) || 0;
    var height = parseInt(attrValue(tag, "height"), 10) || 0;
    if (width && height && Math.max(width, height) < 500) {
      continue;
    }
    if (seen[url]) {
      continue;
    }
    seen[url] = true;
    out.push(url);
  }
  return out;
}

function postTitle(post) {
  return text(post.title && post.title.rendered)
    .replace(/\s*\/nudecosplay\.biz\/\s*$/i, "").trim();
}

function terms(post, taxonomy) {
  var groups = (post._embedded && post._embedded["wp:term"]) || [];
  var out = [];
  groups.forEach(function (group) {
    (group || []).forEach(function (t) {
      if (t && t.taxonomy === taxonomy && t.name) {
        out.push(text(t.name));
      }
    });
  });
  return out;
}

function coverOf(post, pages) {
  var media = ((post._embedded && post._embedded["wp:featuredmedia"]) || [])[0];
  var url = siteImage(media && media.source_url);
  return url || pages[0] || "";
}

// Card-ready lite item; null when the post has no usable photos
// or no title (reference item()).
function liteItem(post) {
  var pages = images(post);
  var title = postTitle(post);
  if (!pages.length || !title) {
    return null;
  }
  return {
    sourceId: String(post.id),
    title: title,
    cover: coverOf(post, pages),
    uploaded: String(post.date || "")
  };
}

function cardsFromPosts(list, rating, categoryName) {
  var items = [];
  var seen = {};
  (list || []).forEach(function (post) {
    if (!allowed(post, rating)) {
      return;
    }
    var lite = liteItem(post);
    if (!lite || seen[lite.sourceId]) {
      return;
    }
    seen[lite.sourceId] = true;
    items.push(cardFromLite(lite, categoryName));
  });
  return items;
}

function cardFromLite(lite, categoryName) {
  return {
    id: host.dramaId(lite.sourceId),
    source: host.source,
    sourceId: lite.sourceId,
    title: lite.title,
    name: lite.title,
    cover: lite.cover,
    categoryName: categoryName || ""
  };
}

// REST category params for a rating (reference filtersFor).
function ratingParams(rating) {
  var cats = rating === "ero" ? String(ERO_CATEGORY)
    : rating === "nude" ? String(NUDE_CATEGORY)
    : ERO_CATEGORY + "," + NUDE_CATEGORY;
  var excl = rating === "ero" ? AI_CATEGORY + "," + NUDE_CATEGORY : String(AI_CATEGORY);
  return "&categories=" + cats + "&categories_exclude=" + excl;
}

function sortParams(sort) {
  if (sort === "date") {
    return "&orderby=date&order=desc";
  }
  if (sort === "title") {
    return "&orderby=title&order=asc";
  }
  return "";
}

function listing(page, rating, sort, extra, categoryName) {
  var current = page > 0 ? page : 1;
  var path = "/posts?per_page=" + PAGE_SIZE + "&page=" + current +
    ratingParams(rating) + sortParams(sort) + (extra || "") +
    "&_embed=wp:term,wp:featuredmedia";
  var result = fetchPosts(path);
  var items = cardsFromPosts(result.data, rating, categoryName);
  var hasMore = !result.ended && (result.totalPages !== null
    ? current < result.totalPages
    : result.data.length >= PAGE_SIZE);
  return { items: items, hasMore: hasMore };
}

// Slugs in display order from a popular page's post-title links
// (reference popularSlugs with the jeg_post_title selector).
function popularSlugs(html) {
  var slugs = [];
  var seen = {};
  var re = /jeg_post_title[^>]*>\s*<a[^>]+href="([^"]+)"/gi;
  var m;
  while ((m = re.exec(html)) !== null) {
    var href = decodeHtml(m[1]).trim();
    var pm = /^https:\/\/nudecosplay\.biz\/([^\/]+)\/$/.exec(href);
    if (!pm) {
      continue;
    }
    var slug = safeDecode(pm[1]);
    if (!slug || seen[slug]) {
      continue;
    }
    seen[slug] = true;
    slugs.push(slug);
    if (slugs.length >= 100) {
      break;
    }
  }
  if (!slugs.length) {
    throw new Error("NudeCosplay 未找到熱門列表");
  }
  return slugs;
}

function popularItems(path, rating) {
  var cacheKey = "nudecosplay:popular:v1:" + path + ":" + rating;
  try {
    var cached = host.cacheGet(cacheKey);
    var parsed = typeof cached === "string" && cached ? JSON.parse(cached) : cached;
    if (parsed && Array.isArray(parsed.items) &&
        Date.now() - (parseInt(parsed.time, 10) || 0) < POPULAR_CACHE_MS) {
      return parsed.items;
    }
  } catch (e) {}
  var res = fetchRaw(SITE + path, [403, 404, 500]);
  var html = String((res && res.body) || "");
  if (html.indexOf("jeg_post_title") < 0) {
    throw new Error("NudeCosplay 未找到熱門列表");
  }
  var slugs = popularSlugs(html);
  var bySlug = {};
  for (var offset = 0; offset < slugs.length; offset += PAGE_SIZE) {
    var batch = slugs.slice(offset, offset + PAGE_SIZE);
    var query = "/posts?per_page=" + PAGE_SIZE + "&slug=" +
      batch.map(encodeURIComponent).join(",") +
      ratingParams(rating) + "&_embed=wp:term,wp:featuredmedia";
    var result = fetchPosts(query);
    result.data.forEach(function (post) {
      bySlug[safeDecode(post.slug || "")] = post;
    });
  }
  var items = [];
  slugs.forEach(function (slug) {
    var post = bySlug[slug];
    if (!post || !allowed(post, rating)) {
      return;
    }
    var lite = liteItem(post);
    if (lite) {
      items.push(lite);
    }
  });
  try {
    host.cacheSet(cacheKey, JSON.stringify({ time: Date.now(), items: items }), POPULAR_CACHE_MS);
  } catch (e) {}
  return items;
}

function sortLite(items, sort) {
  var copy = items.slice();
  if (sort === "date") {
    copy.sort(function (a, b) {
      return a.uploaded < b.uploaded ? 1 : a.uploaded > b.uploaded ? -1 : 0;
    });
  } else if (sort === "title") {
    copy.sort(function (a, b) {
      return a.title < b.title ? -1 : a.title > b.title ? 1 : 0;
    });
  }
  return copy;
}

function catalogPage(page, category, filtersArg) {
  var cat = CATEGORY_MAP[String(category)];
  if (!cat) {
    throw new Error("NudeCosplay 沒有分類 " + category);
  }
  var current = page > 0 ? page : 1;
  var rating = filterValue(filtersArg, "rating");
  var sort = filterValue(filtersArg, "sort");
  if (!cat.path) {
    return listing(current, rating, sort, "", cat.name);
  }
  var ordered = sortLite(popularItems(cat.path, rating), sort);
  var start = (current - 1) * PAGE_SIZE;
  var items = ordered.slice(start, start + PAGE_SIZE).map(function (lite) {
    return cardFromLite(lite, cat.name);
  });
  return { items: items, hasMore: start + PAGE_SIZE < ordered.length };
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var rating = filterValue(filtersArg, "rating");
  var sort = filterValue(filtersArg, "sort");
  return listing(page, rating, sort, "&search=" + encodeURIComponent(keyword), "");
}

function detail(sourceId) {
  var postId = String(sourceId || "").trim();
  if (!/^\d+$/.test(postId)) {
    throw new Error("NudeCosplay 沒有找到這套圖集");
  }
  var post = fetchPost(postId);
  if (!allowed(post, "")) {
    throw new Error("NudeCosplay 這套圖集已被站點篩選規則屏蔽");
  }
  var pages = images(post);
  var title = postTitle(post);
  if (!pages.length || !title) {
    throw new Error("NudeCosplay 這套圖集沒有可用圖片");
  }
  var tags = [];
  terms(post, "category").concat(terms(post, "post_tag")).forEach(function (name) {
    if (name && tags.indexOf(name) < 0) {
      tags.push(name);
    }
  });
  var introParts = [];
  var excerpt = text(post.excerpt && post.excerpt.rendered);
  if (excerpt) {
    introParts.push(excerpt);
  }
  introParts.push("共 " + pages.length + " 張");
  var date = String(post.date || "").slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    introParts.push(date);
  }
  var drama = {
    id: host.dramaId(postId),
    source: host.source,
    sourceId: postId,
    title: title,
    name: title,
    intro: introParts.join(" · "),
    cover: coverOf(post, pages),
    tags: tags,
    categoryName: "",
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
    throw new Error("NudeCosplay 這套圖集缺少頁面地址");
  }
  var post = fetchPost(postId);
  if (!allowed(post, "")) {
    throw new Error("NudeCosplay 這套圖集已被站點篩選規則屏蔽");
  }
  var urls = images(post);
  if (!urls.length) {
    throw new Error("NudeCosplay 這套圖集沒有可用圖片");
  }
  var pages = urls.map(function (url) {
    return { url: url, referer: SITE + "/" };
  });
  return { pages: pages };
}

function resolveMedia(task) {
  throw new Error("圖片模組不支援播放，請用漫畫閱讀器");
}

// Search suggestions from the site's own REST endpoints: tag
// names (cosers, characters, series) first, then post titles.
// Fires while typing: never throw, fail soft with [].
function suggestions(query) {
  try {
    var keyword = String(query || "").trim();
    if (!keyword || keyword.length > 256) {
      return [];
    }
    var cacheKey = "nudecosplay:suggest:" + keyword;
    try {
      var cached = host.cacheGet(cacheKey);
      var parsed = typeof cached === "string" && cached ? JSON.parse(cached) : cached;
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (e) {}
    var names = [];
    function push(name) {
      var value = String(name || "").trim();
      if (value && value !== keyword && names.indexOf(value) < 0 && names.length < SUGGESTION_LIMIT) {
        names.push(value);
      }
    }
    try {
      var tagRes = fetchRaw(API + "/tags?search=" + encodeURIComponent(keyword) +
        "&per_page=10&orderby=count&order=desc&_fields=name");
      var tagList = JSON.parse(String((tagRes && tagRes.body) || ""));
      if (Array.isArray(tagList)) {
        tagList.forEach(function (t) { push(t && t.name); });
      }
    } catch (e) {}
    try {
      var searchRes = fetchRaw(API + "/search?search=" + encodeURIComponent(keyword) +
        "&per_page=10&_fields=title");
      var searchList = JSON.parse(String((searchRes && searchRes.body) || ""));
      if (Array.isArray(searchList)) {
        searchList.forEach(function (item) {
          push(text(item && item.title).replace(/\s*\/nudecosplay\.biz\/\s*$/i, "").trim());
        });
      }
    } catch (e) {}
    try {
      host.cacheSet(cacheKey, JSON.stringify(names), SUGGEST_CACHE_MS);
    } catch (e) {}
    return names;
  } catch (e) {
    return [];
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
  comicPages: comicPages,
  suggestions: suggestions
};
