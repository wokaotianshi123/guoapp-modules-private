// Danbooru (danbooru.donmai.us) module for Hopeapp — generic comic
// capability (capabilities: ["search", "comic"], manifest comic:true,
// adult:true). Public JSON API, no login (live-verified 2026-12-03).
// Danbooru is a per-post image gallery, fitted to the comic contract:
// catalog item = post (cover = preview image), detail = single
// chapter "1", comicPages = [original file URL]. Video posts
// (mp4/webm) and ugoira (zip) are skipped in listings and rejected
// in detail. Image files live on cdn.donmai.us, direct GET, no
// referer needed. resolveMedia throws: images are read, not played.
//
// Anonymous API limits (live-verified): at most 2 counted tags per
// search; rating: is exempt, order: counts. A bare order:score query
// times out server-side (QueryCanceled), so catalog score ordering
// adds a score:>100 floor and fetches 100 posts per page (top-scored
// posts are mostly video, ~80% filtered out). Search keeps the
// user's tags untouched and surfaces timeouts as a clear error.
var API = "https://danbooru.donmai.us";
var USER_AGENT = "Hopeapp/1.0 (Danbooru module)";
var PAGE_SIZE = 20;
var SCORE_FETCH = 100;
var SCORE_FLOOR = "score:>100";
var IMAGE_EXTS = { jpg: true, jpeg: true, png: true, gif: true, webp: true, avif: true };

var CATEGORIES = [
  { id: "popular", name: "熱門", order: "rank" },
  { id: "score", name: "評分", order: "score" },
  { id: "latest", name: "最新", order: "" }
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
      { id: "g", name: "General 安全" },
      { id: "s", name: "Sensitive 擦邊" },
      { id: "q", name: "Questionable 限制級" },
      { id: "e", name: "Explicit R18" }
    ]
  },
  {
    id: "sort",
    name: "排序",
    options: [
      { id: "", name: "跟分類" },
      { id: "date", name: "最新" },
      { id: "score", name: "評分" },
      { id: "rank", name: "熱門" }
    ]
  }
];
var FILTER_ALLOWED = {};
FILTER_GROUPS.forEach(function (g) {
  var set = {};
  g.options.forEach(function (o) { set[o.id] = true; });
  FILTER_ALLOWED[g.id] = set;
});
var ORDER_TAG = { date: "order:id_desc", score: "order:score", rank: "order:rank" };

function apiError(json) {
  var code = String((json && json.error) || "");
  if (code === "PostQuery::TagLimitError") {
    return new Error("Danbooru：匿名搜尋最多兩個標籤（排序亦計一個），請減少標籤");
  }
  if (code === "ActiveRecord::QueryCanceled") {
    return new Error("Danbooru 查詢逾時，請加標籤縮窄範圍、加分級篩選，或改用熱門／最新");
  }
  if (code === "ActiveRecord::RecordNotFound") {
    return new Error("Danbooru 沒有找到這張圖");
  }
  return new Error("Danbooru：" + ((json && json.message) || "請求失敗"));
}

function fetchJson(path) {
  var res = host.fetch({
    url: API + path,
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    timeoutMs: 30000,
    limit: 8 * 1024 * 1024,
    acceptStatus: [404, 422, 429, 500, 503]
  });
  var body = String((res && res.body) || "");
  if (!body) {
    throw new Error("Danbooru 沒有返回數據");
  }
  var json;
  try {
    json = JSON.parse(body);
  } catch (e) {
    if (res && res.status === 429) {
      throw new Error("Danbooru 請求太頻密，請稍後再試");
    }
    throw new Error("Danbooru 返回數據解析失敗");
  }
  if (json && !Array.isArray(json) && json.success === false) {
    throw apiError(json);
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

function danImage(value) {
  var url = String(value || "").trim();
  return /^https:\/\/cdn\.donmai\.us\//.test(url) ? url : "";
}

function readable(post) {
  return !!post && !post.is_deleted && !post.is_banned &&
    !!IMAGE_EXTS[String(post.file_ext || "").toLowerCase()] &&
    !!danImage(post.file_url);
}

function splitTags(value) {
  return String(value || "").split(/\s+/).filter(function (t) { return !!t; });
}

function postTitle(post) {
  var names = splitTags(post.tag_string_character)
    .concat(splitTags(post.tag_string_copyright))
    .map(function (n) { return n.replace(/_/g, " "); });
  return names.join("、") || "Danbooru " + post.id;
}

function cardsFromPosts(list, categoryName) {
  var items = [];
  var seen = {};
  (list || []).forEach(function (post) {
    if (!post || !(parseInt(post.id, 10) > 0) || seen[post.id]) {
      return;
    }
    seen[post.id] = true;
    if (!readable(post)) {
      return;
    }
    var cover = danImage(post.preview_file_url) || danImage(post.large_file_url) || danImage(post.file_url);
    if (!cover) {
      return;
    }
    var id = String(post.id);
    var title = postTitle(post);
    items.push({
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: title,
      name: title,
      cover: cover,
      categoryName: categoryName || ""
    });
  });
  return items;
}

// Builds the tags query. User words keep their own rating:/order:
// metatags unless the matching filter is set (filter wins). In
// catalog mode a score ordering gets the score floor (bare
// order:score times out); search mode never adds tags of its own.
function buildTags(words, rating, orderKey, catalogMode) {
  var out = (words || []).slice();
  if (rating) {
    out = out.filter(function (w) { return !/^-?rating:/i.test(w); });
  }
  if (orderKey) {
    out = out.filter(function (w) { return !/^-?order:/i.test(w); });
  }
  if (rating) {
    out.push("rating:" + rating);
  }
  if (orderKey && ORDER_TAG[orderKey]) {
    out.push(ORDER_TAG[orderKey]);
  }
  if (catalogMode && orderKey === "score" &&
      !out.some(function (w) { return /^-?score:/i.test(w); })) {
    out.push(SCORE_FLOOR);
  }
  return out.join(" ");
}

function listPosts(tags, page, limit) {
  var path = "/posts.json?limit=" + limit + "&page=" + page;
  if (tags) {
    path += "&tags=" + encodeURIComponent(tags);
  }
  var json = fetchJson(path);
  if (!Array.isArray(json)) {
    throw new Error("Danbooru 返回數據解析失敗");
  }
  return json;
}

function catalogPage(page, category, filtersArg) {
  var cat = CATEGORY_MAP[String(category)];
  if (!cat) {
    throw new Error("Danbooru 沒有分類 " + category);
  }
  var current = page > 0 ? page : 1;
  var rating = filterValue(filtersArg, "rating");
  var sort = filterValue(filtersArg, "sort");
  var orderKey = sort || cat.order;
  var tags = buildTags([], rating, orderKey, true);
  var limit = orderKey === "score" ? SCORE_FETCH : PAGE_SIZE;
  var raw = listPosts(tags, current, limit);
  var items = cardsFromPosts(raw, cat.name);
  return { items: items, hasMore: raw.length >= limit };
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = page > 0 ? page : 1;
  var rating = filterValue(filtersArg, "rating");
  var sort = filterValue(filtersArg, "sort");
  var words = keyword.split(/\s+/).filter(function (w) { return !!w; });
  var tags = buildTags(words, rating, sort, false);
  var raw = listPosts(tags, current, PAGE_SIZE);
  var items = cardsFromPosts(raw, "");
  return { items: items, hasMore: raw.length >= PAGE_SIZE };
}

function fetchPost(postId) {
  var json = fetchJson("/posts/" + postId + ".json");
  if (!json || String(json.id) !== postId) {
    throw new Error("Danbooru 沒有找到這張圖");
  }
  if (!readable(json)) {
    throw new Error("Danbooru 這張圖不是可用圖片（影片或已刪除）");
  }
  return json;
}

function detail(sourceId) {
  var postId = String(sourceId || "").trim();
  if (!/^\d+$/.test(postId)) {
    throw new Error("Danbooru 沒有找到這張圖");
  }
  var post = fetchPost(postId);
  var title = postTitle(post);
  var tags = ["rating:" + post.rating]
    .concat(splitTags(post.tag_string_artist))
    .concat(splitTags(post.tag_string_copyright))
    .concat(splitTags(post.tag_string_character))
    .concat(splitTags(post.tag_string_general));
  var introParts = [
    "rating:" + post.rating,
    "score:" + (parseInt(post.score, 10) || 0),
    "fav:" + (parseInt(post.fav_count, 10) || 0)
  ];
  var source = String(post.source || "").trim();
  if (source) {
    introParts.push(source);
  }
  var drama = {
    id: host.dramaId(postId),
    source: host.source,
    sourceId: postId,
    title: title,
    name: title,
    intro: introParts.join("\n"),
    cover: danImage(post.large_file_url) || danImage(post.preview_file_url) || danImage(post.file_url),
    tags: tags,
    categoryName: "",
    totalEpisode: 1
  };
  var chapters = [{
    id: host.chapterId(postId, "1"),
    source: host.source,
    title: "1",
    currentEpisode: 1,
    pageUrl: API + "/posts/" + postId + ".json",
    vip: false
  }];
  return { drama: drama, chapters: chapters };
}

function comicPages(task) {
  var chapter = (task && task.chapter) || {};
  var postId = "";
  var pm = /\/posts\/(\d+)\.json/.exec(String(chapter.pageUrl || ""));
  if (pm) {
    postId = pm[1];
  } else {
    var parts = String(chapter.id || "").split(":");
    if (parts.length >= 3) {
      postId = parts[parts.length - 2];
    }
  }
  if (!/^\d+$/.test(postId)) {
    throw new Error("Danbooru 這張圖缺少頁面地址");
  }
  var post = fetchPost(postId);
  var url = danImage(post.file_url) || danImage(post.large_file_url);
  if (!url) {
    throw new Error("Danbooru 這張圖沒有可用原圖");
  }
  return { pages: [{ url: url }] };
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
  comicPages: comicPages
};
