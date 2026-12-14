// MangaDex (mangadex.org) module for Hopeapp — generic comic
// capability (capabilities: ["search", "comic", "suggestions"],
// manifest comic:true). Official public API at api.mangadex.org:
// no key, no login needed for reading. Content-rating policy:
// safe + suggestive only (erotica / pornographic are never
// requested and are dropped defensively if the API returns
// them); adult:false. Chapters: zh / zh-hk / en, deduplicated
// by chapter number preferring zh > zh-hk > en; external-only
// chapters (pages=0 or externalUrl, e.g. MangaPlus) are
// skipped because they cannot be read in-app. Covers live on
// uploads.mangadex.org; page images come from the at-home
// endpoint whose baseUrl is a per-request MangaDex@Home host
// (*.mangadex.network or uploads.mangadex.org) valid ~15 min,
// so comicPages always fetches it fresh. comicPages prefers
// dataSaver (smaller pages), falling back to data. Plain
// image URLs, no referer, no band descramble. resolveMedia
// throws: comics are read, not played.
var API = "https://api.mangadex.org";
var COVER_BASE = "https://uploads.mangadex.org/covers/";
var USER_AGENT = "Hopeapp/1.0 (MangaDex API module)";
var PAGE_SIZE = 30;
var FEED_LIMIT = 500;
var FEED_MAX = 5000;
var CHAPTER_LANGS = ["zh", "zh-hk", "en"];
var UUID_RE = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

// Each category fixes at most one list dimension:
//   dim "order"       -> order[<value>]=desc (title uses asc)
//   dim "status"      -> status[]=<value>
//   dim "demographic" -> publicationDemographic[]=<value>
//   dim "tag"         -> includedTags[]=<tag UUID>
var CATEGORIES = [
  { id: "latest", name: "最近更新", dim: "order", value: "latestUploadedChapter" },
  { id: "popular", name: "熱門追蹤", dim: "order", value: "followedCount" },
  { id: "rating", name: "高分榜", dim: "order", value: "rating" },
  { id: "new", name: "新作", dim: "order", value: "createdAt" },
  { id: "ongoing", name: "連載中", dim: "status", value: "ongoing" },
  { id: "completed", name: "已完結", dim: "status", value: "completed" },
  { id: "shounen", name: "少年漫畫", dim: "demographic", value: "shounen" },
  { id: "shoujo", name: "少女漫畫", dim: "demographic", value: "shoujo" },
  { id: "seinen", name: "青年漫畫", dim: "demographic", value: "seinen" },
  { id: "josei", name: "女青漫畫", dim: "demographic", value: "josei" },
  { id: "action", name: "動作", dim: "tag", value: "391b0423-d847-456f-aff0-8b0cfc03066b" },
  { id: "adventure", name: "冒險", dim: "tag", value: "87cc87cd-a395-47af-b27a-93258283bbc6" },
  { id: "comedy", name: "喜劇", dim: "tag", value: "4d32cc48-9f00-4cca-9b5a-a839f0764984" },
  { id: "romance", name: "愛情", dim: "tag", value: "423e2eae-a7a2-4a8b-ac03-a8351462d71d" },
  { id: "fantasy", name: "奇幻", dim: "tag", value: "cdc58593-87dd-415e-bbc0-2ec27bf404cc" },
  { id: "scifi", name: "科幻", dim: "tag", value: "256c8bd9-4904-4360-bf4f-508a76d67183" },
  { id: "isekai", name: "異世界", dim: "tag", value: "ace04997-f6bd-436e-b261-779182193d3d" },
  { id: "horror", name: "恐怖", dim: "tag", value: "cdad7e68-1419-41dd-bdce-27753074a640" },
  { id: "mystery", name: "推理", dim: "tag", value: "ee968100-4191-4968-93d3-f82d72be7e46" },
  { id: "drama", name: "劇情", dim: "tag", value: "b9af3a63-f058-46de-a9a0-e0c13906197a" },
  { id: "slice", name: "日常", dim: "tag", value: "e5301a23-ebd9-49dd-a0cb-2add944c7fe9" },
  { id: "sports", name: "體育", dim: "tag", value: "69964a64-2f90-4d33-beeb-f3ed2875eb4c" },
  { id: "historical", name: "歷史", dim: "tag", value: "33771934-028e-4cb3-8744-691e866a923e" },
  { id: "wuxia", name: "武俠", dim: "tag", value: "acc803a4-c95a-4c22-86fc-eb6b582d82a2" },
  { id: "thriller", name: "驚悚", dim: "tag", value: "07251805-a27e-4d59-b488-f0bfbec15168" },
  { id: "psychological", name: "心理", dim: "tag", value: "3b60b75c-a2d7-4860-ab56-05f391bb889c" },
  { id: "mecha", name: "機戰", dim: "tag", value: "50880a9d-5440-4732-9afb-8f457127e836" },
  { id: "magical-girls", name: "魔法少女", dim: "tag", value: "81c836c9-914a-4eca-981a-560dad663e73" },
  { id: "bl", name: "耽美", dim: "tag", value: "5920b825-4181-4a17-beeb-9918b0ff7a30" },
  { id: "gl", name: "百合", dim: "tag", value: "a3c67850-4684-404e-9b7f-c69850ee5da6" },
  { id: "school", name: "校園", dim: "tag", value: "caaa44eb-cd40-4177-b930-79d3ef2afe87" },
  { id: "magic", name: "魔法", dim: "tag", value: "a1f53773-c69a-4ce5-8cab-fffcd90b1565" },
  { id: "martial", name: "武術", dim: "tag", value: "799c202e-7daa-44eb-9cf7-8a3c0441531e" },
  { id: "supernatural", name: "超自然", dim: "tag", value: "eabc5b4c-6aff-42f3-b657-3e90cbd00b75" },
  { id: "reincarnation", name: "轉生", dim: "tag", value: "0bc90acb-ccc1-44ca-a34a-b9f3a73259d0" },
  { id: "oneshot", name: "短篇", dim: "tag", value: "0234a31e-a729-4e28-9d6a-3f87c4966b9e" },
  { id: "webcomic", name: "網絡漫畫", dim: "tag", value: "e197df38-d0e7-43b5-9b58-12b7c23a9b78" },
  { id: "longstrip", name: "條漫", dim: "tag", value: "3e2b8dae-350e-4ab8-a8ce-016e844b9f0d" },
  { id: "fullcolor", name: "全彩", dim: "tag", value: "f5ba408b-0e7a-484d-8d49-4e9125ac96de" }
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
      { id: "followedCount", name: "追蹤數" },
      { id: "rating", name: "評分" },
      { id: "latestUploadedChapter", name: "最近更新" },
      { id: "createdAt", name: "新作時間" },
      { id: "title", name: "標題" },
      { id: "year", name: "年份" }
    ]
  },
  {
    id: "lang",
    name: "語言",
    options: [
      { id: "", name: "中文" },
      { id: "en", name: "英文" },
      { id: "all", name: "全部語言" }
    ]
  },
  {
    id: "status",
    name: "進度",
    options: [
      { id: "", name: "全部" },
      { id: "ongoing", name: "連載中" },
      { id: "completed", name: "已完結" },
      { id: "hiatus", name: "休刊中" },
      { id: "cancelled", name: "已取消" }
    ]
  },
  {
    id: "demographic",
    name: "讀者群",
    options: [
      { id: "", name: "全部" },
      { id: "shounen", name: "少年" },
      { id: "shoujo", name: "少女" },
      { id: "seinen", name: "青年" },
      { id: "josei", name: "女青" },
      { id: "none", name: "無" }
    ]
  },
  {
    id: "rating",
    name: "分級",
    options: [
      { id: "", name: "全齡+輕度" },
      { id: "safe", name: "僅全齡" },
      { id: "suggestive", name: "僅輕度" }
    ]
  }
];
var FILTER_ALLOWED = {};
FILTER_GROUPS.forEach(function (g) {
  var set = {};
  g.options.forEach(function (o) { set[o.id] = true; });
  FILTER_ALLOWED[g.id] = set;
});

function qs(pairs) {
  var parts = [];
  pairs.forEach(function (p) {
    parts.push(p[0] + "=" + encodeURIComponent(String(p[1])));
  });
  return parts.join("&");
}

function fetchJson(path) {
  var res = host.fetch({
    url: API + path,
    headers: { "User-Agent": USER_AGENT },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 429, 500]
  });
  var body = String((res && res.body) || "");
  if (!body) {
    throw new Error("MangaDex 沒有返回數據");
  }
  var json;
  try {
    json = JSON.parse(body);
  } catch (e) {
    throw new Error("MangaDex 返回數據解析失敗");
  }
  if (json && json.result === "error") {
    var detail = "";
    if (json.errors && json.errors.length && json.errors[0]) {
      detail = String(json.errors[0].detail || json.errors[0].title || "");
    }
    throw new Error("MangaDex：" + (detail || "請求失敗"));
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
  var cat = CATEGORY_MAP[String(category)];
  if (!cat) {
    return [];
  }
  var omit = "";
  if (cat.dim === "order") {
    omit = "sort";
  } else if (cat.dim === "status") {
    omit = "status";
  } else if (cat.dim === "demographic") {
    omit = "demographic";
  }
  var groups = [];
  FILTER_GROUPS.forEach(function (g) {
    if (g.id === omit) {
      return;
    }
    groups.push({
      id: g.id,
      name: g.name,
      options: g.options.map(function (o) { return { id: o.id, name: o.name }; })
    });
  });
  return groups;
}

function filterValue(filtersArg, groupId) {
  if (!filtersArg) {
    return "";
  }
  var raw = String(filtersArg[groupId] || "");
  return FILTER_ALLOWED[groupId] && FILTER_ALLOWED[groupId][raw] ? raw : "";
}

function ratingPairs(filtersArg) {
  var v = filterValue(filtersArg, "rating");
  if (v === "safe" || v === "suggestive") {
    return [["contentRating%5B%5D", v]];
  }
  return [["contentRating%5B%5D", "safe"], ["contentRating%5B%5D", "suggestive"]];
}

function ratingAllowed(attrs) {
  var r = attrs && attrs.contentRating;
  return !r || r === "safe" || r === "suggestive";
}

function pickLocalized(map, prefer) {
  if (!map || typeof map !== "object") {
    return "";
  }
  for (var i = 0; i < prefer.length; i++) {
    if (map[prefer[i]]) {
      return String(map[prefer[i]]);
    }
  }
  var keys = Object.keys(map);
  return keys.length ? String(map[keys[0]] || "") : "";
}

function pickTitle(attrs) {
  var title = (attrs && attrs.title) || {};
  var alts = {};
  ((attrs && attrs.altTitles) || []).forEach(function (d) {
    if (!d || typeof d !== "object") {
      return;
    }
    Object.keys(d).forEach(function (k) {
      if (!alts[k]) {
        alts[k] = d[k];
      }
    });
  });
  var prefer = ["zh", "zh-hk"];
  for (var i = 0; i < prefer.length; i++) {
    if (title[prefer[i]] || alts[prefer[i]]) {
      return String(title[prefer[i]] || alts[prefer[i]]);
    }
  }
  return String(title.en || title["ja-ro"] || pickLocalized(title, []) || alts.en || "");
}

function pickDescription(attrs) {
  return pickLocalized((attrs && attrs.description) || {}, ["zh", "zh-hk", "en"]).trim();
}

function coverFileName(manga) {
  var rels = (manga && manga.relationships) || [];
  for (var i = 0; i < rels.length; i++) {
    var r = rels[i];
    if (r && r.type === "cover_art" && r.attributes && r.attributes.fileName) {
      return String(r.attributes.fileName);
    }
  }
  return "";
}

function coverUrl(manga, size) {
  var file = coverFileName(manga);
  if (!file || !manga || !manga.id) {
    return "";
  }
  return COVER_BASE + manga.id + "/" + file + "." + size + ".jpg";
}

function authorNames(manga) {
  var names = [];
  ((manga && manga.relationships) || []).forEach(function (r) {
    if (r && (r.type === "author" || r.type === "artist") && r.attributes && r.attributes.name) {
      var name = String(r.attributes.name).trim();
      if (name && names.indexOf(name) < 0) {
        names.push(name);
      }
    }
  });
  return names;
}

function tagNames(attrs) {
  var names = [];
  ((attrs && attrs.tags) || []).forEach(function (t) {
    var name = "";
    if (t && t.attributes && t.attributes.name) {
      name = String(t.attributes.name.en || pickLocalized(t.attributes.name, []) || "");
    }
    name = name.trim();
    if (name && names.indexOf(name) < 0) {
      names.push(name);
    }
  });
  return names;
}

function cardsFromList(list, categoryName) {
  var items = [];
  var seen = {};
  (list || []).forEach(function (manga) {
    if (!manga || !manga.id || seen[manga.id]) {
      return;
    }
    var attrs = manga.attributes || {};
    if (!ratingAllowed(attrs)) {
      return;
    }
    seen[manga.id] = true;
    var title = pickTitle(attrs).trim();
    if (!title) {
      title = "MangaDex 漫畫";
    }
    var remark = "";
    if (attrs.lastChapter) {
      remark = "第" + attrs.lastChapter + "話";
    }
    items.push({
      id: host.dramaId(String(manga.id)),
      source: host.source,
      sourceId: String(manga.id),
      title: title,
      name: title,
      cover: coverUrl(manga, "256"),
      categoryName: categoryName || "",
      remark: remark
    });
  });
  return items;
}

function listResult(json, categoryName, offset) {
  var data = (json && json.data) || [];
  var items = cardsFromList(data, categoryName);
  var total = parseInt(json && json.total, 10) || 0;
  return { items: items, hasMore: offset + data.length < total };
}

function langPairsForCatalog(filtersArg) {
  var v = filterValue(filtersArg, "lang");
  if (v === "en") {
    return [["availableTranslatedLanguage%5B%5D", "en"]];
  }
  if (v === "all") {
    return [];
  }
  return [["availableTranslatedLanguage%5B%5D", "zh"], ["availableTranslatedLanguage%5B%5D", "zh-hk"]];
}

function orderPair(key) {
  return ["order%5B" + key + "%5D", key === "title" ? "asc" : "desc"];
}

function catalogPage(page, category, filtersArg) {
  var cat = CATEGORY_MAP[String(category)];
  if (!cat) {
    throw new Error("MangaDex 沒有分類 " + category);
  }
  var current = page > 0 ? page : 1;
  var offset = (current - 1) * PAGE_SIZE;
  if (offset + PAGE_SIZE > 10000) {
    // MangaDex rejects collection windows (offset+limit) above
    // 10000; treat it as the end of the list.
    return { items: [], hasMore: false };
  }
  var pairs = [
    ["limit", PAGE_SIZE],
    ["offset", offset],
    ["includes%5B%5D", "cover_art"],
    ["includes%5B%5D", "author"]
  ];
  pairs = pairs.concat(ratingPairs(filtersArg));
  pairs = pairs.concat(langPairsForCatalog(filtersArg));
  var orderKey = "followedCount";
  if (cat.dim === "order") {
    orderKey = cat.value;
  } else if (cat.dim === "status") {
    pairs.push(["status%5B%5D", cat.value]);
  } else if (cat.dim === "demographic") {
    pairs.push(["publicationDemographic%5B%5D", cat.value]);
  } else if (cat.dim === "tag") {
    pairs.push(["includedTags%5B%5D", cat.value]);
  }
  if (cat.dim !== "status") {
    var st = filterValue(filtersArg, "status");
    if (st) {
      pairs.push(["status%5B%5D", st]);
    }
  }
  if (cat.dim !== "demographic") {
    var dm = filterValue(filtersArg, "demographic");
    if (dm) {
      pairs.push(["publicationDemographic%5B%5D", dm]);
    }
  }
  if (cat.dim !== "order") {
    var sk = filterValue(filtersArg, "sort");
    if (sk) {
      orderKey = sk;
    }
  }
  pairs.push(orderPair(orderKey));
  var json = fetchJson("/manga?" + qs(pairs));
  return listResult(json, cat.name, offset);
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = page > 0 ? page : 1;
  var offset = (current - 1) * PAGE_SIZE;
  if (offset + PAGE_SIZE > 10000) {
    return { items: [], hasMore: false };
  }
  var pairs = [
    ["limit", PAGE_SIZE],
    ["offset", offset],
    ["title", keyword],
    ["includes%5B%5D", "cover_art"],
    ["includes%5B%5D", "author"]
  ];
  pairs = pairs.concat(ratingPairs(filtersArg));
  // Search is language-unrestricted by default (like the
  // reference plugin); only an explicit English pick narrows it.
  if (filterValue(filtersArg, "lang") === "en") {
    pairs.push(["availableTranslatedLanguage%5B%5D", "en"]);
  }
  var st = filterValue(filtersArg, "status");
  if (st) {
    pairs.push(["status%5B%5D", st]);
  }
  var dm = filterValue(filtersArg, "demographic");
  if (dm) {
    pairs.push(["publicationDemographic%5B%5D", dm]);
  }
  pairs.push(["order%5Brelevance%5D", "desc"]);
  var json = fetchJson("/manga?" + qs(pairs));
  return listResult(json, "", offset);
}

function fetchFeed(mangaId, filtersArg) {
  var feed = [];
  var offset = 0;
  while (offset < FEED_MAX) {
    var pairs = [
      ["limit", FEED_LIMIT],
      ["offset", offset]
    ];
    CHAPTER_LANGS.forEach(function (l) {
      pairs.push(["translatedLanguage%5B%5D", l]);
    });
    pairs = pairs.concat(ratingPairs(filtersArg));
    pairs.push(["order%5Bvolume%5D", "asc"]);
    pairs.push(["order%5Bchapter%5D", "asc"]);
    var json = fetchJson("/manga/" + encodeURIComponent(mangaId) + "/feed?" + qs(pairs));
    var arr = (json && json.data) || [];
    arr.forEach(function (x) { feed.push(x); });
    offset += arr.length;
    var total = parseInt(json && json.total, 10) || 0;
    if (!arr.length || offset >= total) {
      break;
    }
  }
  return feed;
}

function parseChapters(feed, mangaId) {
  var best = {};
  var order = [];
  (feed || []).forEach(function (c) {
    var ca = c && c.attributes;
    if (!c || !c.id || !ca) {
      return;
    }
    if (!(parseInt(ca.pages, 10) > 0) || ca.externalUrl) {
      return;
    }
    var ch = ca.chapter === null || ca.chapter === undefined ? "" : String(ca.chapter);
    var lang = String(ca.translatedLanguage || "");
    var rank = CHAPTER_LANGS.indexOf(lang);
    if (rank < 0) {
      rank = 9;
    }
    var key = ch ? "ch:" + ch : "id:" + String(c.id);
    var t = String(ca.title || "").trim();
    var title = (ch ? "第" + ch + "話" : "單話") + (t ? " " + t : "") + (lang === "en" ? " (EN)" : "");
    var num = ch && !isNaN(Number(ch)) ? Number(ch) : 1e9;
    var vol = ca.volume !== null && ca.volume !== undefined && !isNaN(Number(ca.volume)) ? Number(ca.volume) : 1e9;
    if (best[key] && best[key].rank <= rank) {
      return;
    }
    if (!best[key]) {
      order.push(key);
    }
    best[key] = { rank: rank, id: String(c.id), title: title, num: num, vol: vol };
  });
  var picked = order.map(function (k) { return best[k]; });
  picked.sort(function (x, y) {
    if (x.num !== y.num) {
      return x.num - y.num;
    }
    return x.vol - y.vol;
  });
  return picked.map(function (x, i) {
    return {
      id: host.chapterId(mangaId, x.id),
      source: host.source,
      title: x.title,
      currentEpisode: i + 1,
      pageUrl: API + "/at-home/server/" + x.id,
      vip: false
    };
  });
}

function detail(sourceId) {
  var mangaId = String(sourceId || "").trim();
  if (!UUID_RE.test(mangaId)) {
    throw new Error("MangaDex 沒有找到這一部漫畫");
  }
  var pairs = [
    ["includes%5B%5D", "cover_art"],
    ["includes%5B%5D", "author"],
    ["includes%5B%5D", "artist"]
  ];
  var json = fetchJson("/manga/" + encodeURIComponent(mangaId) + "?" + qs(pairs));
  var manga = json && json.data;
  var attrs = (manga && manga.attributes) || {};
  var title = pickTitle(attrs).trim();
  if (!manga || !title || !ratingAllowed(attrs)) {
    throw new Error("MangaDex 沒有找到這一部漫畫");
  }
  var chapters = parseChapters(fetchFeed(mangaId, null), mangaId);
  var tags = tagNames(attrs).concat(authorNames(manga));
  var drama = {
    id: host.dramaId(mangaId),
    source: host.source,
    sourceId: mangaId,
    title: title,
    name: title,
    intro: pickDescription(attrs),
    cover: coverUrl(manga, "512"),
    tags: tags,
    categoryName: "",
    totalEpisode: chapters.length
  };
  return { drama: drama, chapters: chapters };
}

function comicPages(task) {
  var chapter = (task && task.chapter) || {};
  var chapterId = "";
  var pm = /\/at-home\/server\/([0-9a-fA-F-]{36})/.exec(String(chapter.pageUrl || ""));
  if (pm) {
    chapterId = pm[1];
  } else {
    var parts = String(chapter.id || "").split(":");
    if (parts.length >= 2) {
      chapterId = parts[parts.length - 1];
    }
  }
  if (!UUID_RE.test(chapterId)) {
    throw new Error("MangaDex 這一話缺少頁面地址");
  }
  // Use forcePort443=true so @Home returns standard HTTPS port-443 nodes.
  // Do NOT fall back to uploads.mangadex.org (it returns HTTP 403 for chapter pages).
  // @Home nodes require Referer: https://mangadex.org/ (otherwise 403/404).
  var json = fetchJson("/at-home/server/" + encodeURIComponent(chapterId) + "?forcePort443=true");
  var base = String((json && json.baseUrl) || "").replace(/\/$/, "");
  var ch = (json && json.chapter) || {};
  var hash = String(ch.hash || "");
  var files = (Array.isArray(ch.dataSaver) && ch.dataSaver.length) ? ch.dataSaver :
    (Array.isArray(ch.data) ? ch.data : []);
  var mode = (Array.isArray(ch.dataSaver) && ch.dataSaver.length) ? "data-saver" : "data";
  if (!base || !hash || !files.length) {
    throw new Error("MangaDex 這一話暫時沒有頁面清單");
  }
  var pages = [];
  files.forEach(function (f) {
    var name = String(f || "").trim();
    if (name) {
      pages.push({
        url: base + "/" + mode + "/" + hash + "/" + name,
        referer: "https://mangadex.org/"
      });
    }
  });
  if (!pages.length) {
    throw new Error("MangaDex 這一話暫時沒有頁面清單");
  }
  return { pages: pages };
}

var SUGGESTION_LIMIT = 10;
var SUGGESTION_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  // Fires while typing: never throw. A single page-1 title
  // search, cached per query, failing soft with [].
  try {
    var keyword = String(query || "").trim();
    if (!keyword || keyword.length > 256) {
      return [];
    }
    var cacheKey = "suggest:" + keyword;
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
    } catch (cacheError) {
      // No host cache (or a stale entry): fall through live.
    }
    var result = search(1, keyword);
    var items = (result && result.items) || [];
    var names = [];
    for (var i = 0; i < items.length && names.length < SUGGESTION_LIMIT; i++) {
      var title = String((items[i] && items[i].title) || "").trim();
      if (title && title !== keyword && names.indexOf(title) < 0) {
        names.push(title);
      }
    }
    try {
      host.cacheSet(cacheKey, JSON.stringify(names), SUGGESTION_CACHE_MS);
    } catch (cacheError) {
      // Caching is best-effort; the live result still stands.
    }
    return names;
  } catch (error) {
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
  resolveMedia: resolveMedia,
  comicPages: comicPages,
  suggestions: suggestions
};
