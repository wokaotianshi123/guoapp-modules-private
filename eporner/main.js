// Eporner (www.eporner.com) module for Hopeapp.
// Official public API v2 (no key): GET /api/v2/video/search/ for
// catalog + search, GET /api/v2/video/id/ for detail. The API has no
// category filter parameter, so genre categories are keyword queries
// (verified live: query words must all match title/keywords); the
// order presets use the API's order enum directly. Playback: the
// embed page carries EP.video.player.hash/vid; the site's own
// /xhr/video/<vid>?hash=<base36> endpoint (the same call the web
// player makes) returns HLS + MP4 sources. No key material here —
// the hash is per-video page data, read at play time.
// Stream URLs are IP-bound by the site; resolveMedia runs on the
// user's device, so the returned URLs are bound to that device.
var SITE = "https://www.eporner.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var PER_PAGE = 30;
var VIDEO_ID_PATTERN = /^[A-Za-z0-9]{11}$/;

// Titles advertising minors / non-consensual / hidden-camera content
// are never surfaced in listings (same guard as the reference
// plugin). Detail-by-id is user-driven and stays unfiltered.
var BLOCKED = [
  "underage", "under age", "minor ", "minors", "preteen", "pre-teen", "child", "kid ", "kids", "loli", "shota",
  "schoolgirl", "school girl", "jailbait", "rape", "raped", "forced", "non-consensual", "nonconsensual", "non consent",
  "drugged", "unconscious", "sleeping", "passed out", "hidden cam", "hidden camera", "spy cam", "upskirt",
  "未成年", "幼女", "萝莉", "蘿莉", "中学生", "中學生", "小学生", "小學生", "强奸", "強姦", "强暴", "迷奸", "迷姦", "偷拍", "下药", "下藥"
];

function safeTitle(title) {
  var text = " " + String(title || "").toLowerCase() + " ";
  for (var i = 0; i < BLOCKED.length; i++) {
    if (text.indexOf(BLOCKED[i]) >= 0) {
      return false;
    }
  }
  return true;
}

function decodeHtml(text) {
  if (!text) {
    return "";
  }
  var value = String(text);
  value = value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  value = value.replace(/&quot;/g, "\"").replace(/&#0?39;/g, "'").replace(/&#x27;/gi, "'");
  value = value.replace(/&nbsp;/g, " ").replace(/\\\//g, "/");
  return value.trim();
}

function fetchText(url, referer) {
  var res = host.fetch({
    url: url,
    headers: { Referer: referer || SITE + "/", "User-Agent": USER_AGENT },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("Eporner 請求失敗（HTTP " + res.status + "）");
  }
  return String(res.body || "");
}

function fetchJson(url, referer) {
  var body = fetchText(url, referer);
  try {
    return JSON.parse(body);
  } catch (error) {
    throw new Error("Eporner 返回了無效的數據");
  }
}

var ORDERS = ["latest", "longest", "shortest", "top-rated", "most-popular", "top-weekly", "top-monthly"];

function validOrder(order) {
  return ORDERS.indexOf(order) >= 0;
}

// Category defs: q = API query words, order = default API order,
// gay = API gay param (0 = leave out, 2 = only gay; default 0).
var CATEGORIES = [
  { id: "latest", name: "最新上傳", q: "all", order: "latest" },
  { id: "week", name: "本週熱門", q: "all", order: "top-weekly" },
  { id: "month", name: "本月熱門", q: "all", order: "top-monthly" },
  { id: "popular", name: "最受歡迎", q: "all", order: "most-popular" },
  { id: "rated", name: "好評最多", q: "all", order: "top-rated" },
  { id: "longest", name: "最長影片", q: "all", order: "longest" },
  { id: "shortest", name: "最短影片", q: "all", order: "shortest" },
  { id: "hd", name: "高清 1080P", q: "1080p", order: "latest" },
  { id: "amateur", name: "業餘", q: "amateur", order: "latest" },
  { id: "milf", name: "MILF", q: "milf", order: "latest" },
  { id: "lesbian", name: "女同", q: "lesbian", order: "latest" },
  { id: "anal", name: "肛交", q: "anal", order: "latest" },
  { id: "japanese", name: "日本", q: "japanese", order: "latest" },
  { id: "asian", name: "亞洲", q: "asian", order: "latest" },
  { id: "pov", name: "POV", q: "pov", order: "latest" },
  { id: "creampie", name: "中出", q: "creampie", order: "latest" },
  { id: "threesome", name: "三人行", q: "threesome", order: "latest" },
  { id: "hentai", name: "動畫", q: "hentai", order: "latest" },
  { id: "gay", name: "Gay", q: "all", order: "latest", gay: 2 }
];

function categoryDef(category) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === String(category)) {
      return CATEGORIES[i];
    }
  }
  return null;
}

function validCategory(category) {
  return categoryDef(category) !== null;
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

var SORT_OPTIONS = [
  { id: "", name: "預設" },
  { id: "latest", name: "最新上傳" },
  { id: "top-weekly", name: "本週熱門" },
  { id: "top-monthly", name: "本月熱門" },
  { id: "most-popular", name: "最受歡迎" },
  { id: "top-rated", name: "好評最多" },
  { id: "longest", name: "最長影片" },
  { id: "shortest", name: "最短影片" }
];

function filters(category) {
  if (category !== "" && category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  return [{
    id: "sort",
    name: "排序",
    options: SORT_OPTIONS.map(function (o) {
      return { id: o.id, name: o.name };
    })
  }];
}

function filterSort(filters) {
  if (!filters || typeof filters !== "object") {
    return "";
  }
  var value = filters.sort;
  if (value === undefined || value === null) {
    return "";
  }
  var text = String(value).trim();
  return validOrder(text) ? text : "";
}

function searchApiUrl(query, order, page, gay, extra) {
  var url = SITE + "/api/v2/video/search/?query=" + encodeURIComponent(query) +
    "&order=" + order + "&per_page=" + PER_PAGE + "&page=" + page +
    "&thumbsize=big&thumbs=default&format=json";
  if (gay !== undefined && gay !== null) {
    url += "&gay=" + gay;
  }
  if (extra) {
    url += extra;
  }
  return url;
}

function coverOf(video) {
  if (video && video.default_thumb && video.default_thumb.src) {
    return decodeHtml(video.default_thumb.src);
  }
  if (video && Array.isArray(video.thumbs) && video.thumbs.length && video.thumbs[0].src) {
    return decodeHtml(video.thumbs[0].src);
  }
  return "";
}

function tagsOf(video, limit) {
  var tags = [];
  var seen = {};
  function add(tag) {
    tag = String(tag || "").trim();
    if (tag && !seen[tag] && tags.length < limit) {
      seen[tag] = true;
      tags.push(tag);
    }
  }
  if (video && Array.isArray(video.categories)) {
    video.categories.forEach(function (c) {
      add(c && c.name);
    });
  }
  String((video && video.keywords) || "").split(",").forEach(add);
  return tags;
}

function cardOf(video, categoryName) {
  var sourceId = String((video && video.id) || "").trim();
  var title = decodeHtml((video && video.title) || "");
  if (!VIDEO_ID_PATTERN.test(sourceId) || !title || !safeTitle(title)) {
    return null;
  }
  var cover = coverOf(video);
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: title,
    name: title,
    cover: cover,
    coverUrl: cover,
    remark: String(video.length_min || ""),
    views: String(video.views === undefined || video.views === null ? "" : video.views),
    tags: tagsOf(video, 8),
    categoryName: categoryName || ""
  };
}

function listPage(data, page, categoryName) {
  var videos = (data && Array.isArray(data.videos)) ? data.videos : [];
  var items = [];
  var seen = {};
  videos.forEach(function (video) {
    var card = cardOf(video, categoryName);
    if (card && !seen[card.sourceId]) {
      seen[card.sourceId] = true;
      items.push(card);
    }
  });
  var totalPages = Number(data && data.total_pages) || 0;
  return { items: items, hasMore: page < totalPages };
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function catalogPage(page, category, filters) {
  var def = categoryDef(category);
  if (!def) {
    throw new Error("Eporner 没有分类 " + category);
  }
  var current = pageOf(page);
  var order = filterSort(filters) || def.order;
  var data = fetchJson(searchApiUrl(def.q, order, current, def.gay));
  return listPage(data, current, def.name);
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var order = filterSort(filters) || "latest";
  // gay=1 (include) so a search can find everything the API indexes;
  // category browsing keeps the API default (gay left out) except
  // the dedicated Gay category.
  var data = fetchJson(searchApiUrl(keyword, order, current, 1));
  return listPage(data, current, "");
}

function detail(sourceId) {
  var id = String(sourceId || "").trim();
  if (!VIDEO_ID_PATTERN.test(id)) {
    throw new Error("Eporner 視頻 ID 無效");
  }
  var url = SITE + "/api/v2/video/id/?id=" + encodeURIComponent(id) +
    "&thumbsize=big&thumbs=default&fields=categories,pornstars,quality&format=json";
  var video = fetchJson(url);
  if (!video || String(video.id || "") !== id) {
    throw new Error("Eporner 没有找到這一條影片");
  }
  var title = decodeHtml(video.title || "") || id;
  var cover = coverOf(video);
  var pageUrl = decodeHtml(video.url || "") || (SITE + "/video-" + id + "/");
  var categoryNames = [];
  if (Array.isArray(video.categories)) {
    video.categories.forEach(function (c) {
      if (c && c.name) {
        categoryNames.push(String(c.name));
      }
    });
  }
  var performers = [];
  if (Array.isArray(video.pornstars)) {
    video.pornstars.forEach(function (p) {
      if (p && p.name) {
        performers.push(String(p.name));
      }
    });
  }
  var lines = [];
  if (performers.length) {
    lines.push("演員：" + performers.join("、"));
  }
  if (categoryNames.length) {
    lines.push("分類：" + categoryNames.join("、"));
  }
  if (video.length_min) {
    lines.push("時長：" + video.length_min);
  }
  if (video.quality && video.quality.max) {
    lines.push("畫質：最高 " + video.quality.max);
  }
  if (video.views !== undefined && video.views !== null && video.views !== "") {
    lines.push("觀看：" + video.views);
  }
  if (video.rate) {
    lines.push("評分：" + video.rate);
  }
  if (video.added) {
    lines.push("上傳：" + video.added);
  }
  var intro = lines.join("\n");
  var drama = {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: title,
    name: title,
    desc: intro,
    intro: intro,
    cover: cover,
    coverUrl: cover,
    tags: tagsOf(video, 24),
    categoryName: categoryNames.length ? categoryNames[0] : "",
    onlineDate: (/^\d{4}-\d{2}-\d{2}/.exec(String(video.added || "")) || [""])[0],
    totalEpisode: 1,
    episodeCount: 1
  };
  // 主演陣容（detail 合約可選欄 cast）：官方 API 的 pornstars 陣列
  // （{id, name, url}，無頭像欄位）。
  var cast = [];
  var seenCast = {};
  if (Array.isArray(video.pornstars)) {
    video.pornstars.forEach(function (p) {
      if (cast.length >= 30 || !p || !p.name) {
        return;
      }
      var castName = decodeHtml(String(p.name));
      if (!castName || seenCast[castName.toLowerCase()]) {
        return;
      }
      seenCast[castName.toLowerCase()] = true;
      cast.push({ name: castName });
    });
  }
  if (cast.length > 0) {
    drama.cast = cast;
  }
  var chapters = [{
    id: host.chapterId(id, "1"),
    source: host.source,
    title: "1",
    currentEpisode: 1,
    pageUrl: pageUrl,
    referer: SITE + "/"
  }];
  return { drama: drama, chapters: chapters };
}

// The web player derives the /xhr/video hash by splitting the
// 32-hex page hash into 8-hex chunks, each parsed as hex and
// written in base 36.
function xhrHash(hash) {
  if (!hash || hash.length !== 32) {
    return "";
  }
  var out = "";
  for (var i = 0; i < 32; i += 8) {
    out += parseInt(hash.slice(i, i + 8), 16).toString(36);
  }
  return out;
}

function sourceIdOfTask(task) {
  var dramaId = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  if (dramaId.indexOf(prefix) === 0) {
    var sid = dramaId.slice(prefix.length).trim();
    if (VIDEO_ID_PATTERN.test(sid)) {
      return sid;
    }
  }
  var chapter = (task && task.chapter) || {};
  var pageUrl = String(chapter.pageUrl || "");
  var match = /\/(?:video-|embed\/)([A-Za-z0-9]{11})(?:\/|$)/.exec(pageUrl);
  if (match) {
    return match[1];
  }
  var chapterId = String(chapter.id || "");
  var parts = chapterId.split(":");
  for (var i = 0; i < parts.length; i++) {
    if (VIDEO_ID_PATTERN.test(parts[i])) {
      return parts[i];
    }
  }
  return "";
}

function qualityOfKey(key, entry) {
  var text = String((entry && entry.labelShort) || key || "");
  var match = /(\d{3,4})p/i.exec(text);
  if (match) {
    return parseInt(match[1], 10);
  }
  if (/4\s?K/i.test(text)) {
    return 2160;
  }
  return 0;
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var sourceId = sourceIdOfTask(task);
  if (!sourceId) {
    throw new Error("Eporner 播放信息無效，請刷新詳情");
  }
  var pageUrl = String(chapter.pageUrl || "") || (SITE + "/video-" + sourceId + "/");
  // The embed page is a fraction of the video page's size and
  // carries the same player hash/vid.
  var embedUrl = SITE + "/embed/" + sourceId + "/";
  var html = fetchText(embedUrl, pageUrl);
  var hashMatch = /EP\.video\.player\.hash\s*=\s*'([0-9a-f]{32})'/i.exec(html) ||
    /hash\s*:\s*'([0-9a-f]{32})'/i.exec(html);
  if (!hashMatch) {
    throw new Error("Eporner 頁面裡沒有播放器 hash");
  }
  var vidMatch = /EP\.video\.player\.vid\s*=\s*'([^']+)'/i.exec(html);
  var vid = vidMatch ? vidMatch[1] : sourceId;
  var xhrUrl = SITE + "/xhr/video/" + encodeURIComponent(vid) +
    "?hash=" + xhrHash(hashMatch[1]) +
    "&device=generic&domain=www.eporner.com&fallback=false&embed=false" +
    "&supportedFormats=hls,mp4&tech=Html5&_=" + Date.now();
  var data = fetchJson(xhrUrl, pageUrl);
  var sources = (data && data.sources) || {};
  var referer = SITE + "/";
  var options = [];
  var seen = {};
  function addOption(url, quality, label) {
    url = decodeHtml(url || "");
    if (!/^https:\/\//.test(url) || seen[url]) {
      return;
    }
    seen[url] = true;
    options.push({ url: url, referer: referer, quality: quality, label: label });
  }
  var hls = sources.hls || {};
  Object.keys(hls).forEach(function (key) {
    addOption(hls[key] && hls[key].src, 0, "自動 · HLS");
  });
  var mp4 = sources.mp4 || {};
  var mp4Options = [];
  Object.keys(mp4).forEach(function (key) {
    var entry = mp4[key] || {};
    var height = qualityOfKey(key, entry);
    mp4Options.push({
      height: height,
      url: entry.src,
      label: (height > 0 ? height + "p · " : "") + "MP4"
    });
  });
  mp4Options.sort(function (a, b) {
    return b.height - a.height;
  });
  mp4Options.forEach(function (option) {
    addOption(option.url, option.height, option.label);
  });
  if (!options.length) {
    throw new Error("Eporner 未返回播放源");
  }
  // Fresh root object (never hang variants off options[0] itself, or
  // media.variants[0] === media and host serialization fails).
  var primary = options[0];
  var media = { url: primary.url, referer: primary.referer, quality: primary.quality, label: primary.label };
  media.variants = options.slice();
  return media;
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// The public API has no suggest or related-videos endpoint.
// suggestions derives search terms from the keywords of the top
// search hits (cached per query, fails soft with [] — it fires
// while typing and must never throw). recommendations is the
// top-weekly feed, optionally narrowed to one category's query.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "eporner:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var url = SITE + "/api/v2/video/search/?query=" + encodeURIComponent(keyword) +
      "&order=most-popular&per_page=10&page=1&thumbs=none&gay=1&format=json";
    var data = fetchJson(url);
    var needle = keyword.toLowerCase();
    var out = [];
    var seen = {};
    var videos = (data && Array.isArray(data.videos)) ? data.videos : [];
    videos.forEach(function (video) {
      String((video && video.keywords) || "").split(",").forEach(function (raw) {
        var term = raw.trim();
        var lower = term.toLowerCase();
        if (term && term.length <= 40 && lower.indexOf(needle) >= 0 && !seen[lower] && out.length < 8) {
          seen[lower] = true;
          out.push(term);
        }
      });
    });
    try {
      host.cacheSet(cacheKey, JSON.stringify(out), SUGGEST_CACHE_MS);
    } catch (error) {}
    return out;
  } catch (error) {
    return [];
  }
}

function validRecommendation(genre, cursor) {
  return true;
}

function recommendationPage(cursor) {
  if (typeof cursor === "number" && cursor > 0) {
    return Math.floor(cursor);
  }
  if (cursor && typeof cursor === "object" && typeof cursor.page === "number" && cursor.page > 0) {
    return Math.floor(cursor.page);
  }
  if (typeof cursor === "string" && /^\d+$/.test(cursor)) {
    return Math.max(1, parseInt(cursor, 10));
  }
  return 1;
}

function recommendations(genre, cursor, seen) {
  var page = recommendationPage(cursor);
  var exclude = {};
  if (Array.isArray(seen)) {
    seen.forEach(function (entry) {
      exclude[String(entry)] = true;
    });
  } else if (seen && typeof seen === "object") {
    Object.keys(seen).forEach(function (key) {
      exclude[key] = true;
    });
  }
  var def = categoryDef(String(genre === undefined || genre === null ? "" : genre).trim());
  var query = def ? def.q : "all";
  var gay = def ? def.gay : undefined;
  var data = fetchJson(searchApiUrl(query, "top-weekly", page, gay));
  var result = listPage(data, page, def ? def.name : "");
  var items = result.items.filter(function (item) {
    return !exclude[item.id] && !exclude[item.sourceId];
  });
  return { items: items, cursor: page + 1, hasMore: result.hasMore };
}

function extStr(value) {
  return value === undefined || value === null ? "" : String(value);
}

function extIsRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function extSourceIdOf(drama, id) {
  var sid = extStr(id).trim();
  if (!sid && extIsRecord(drama)) {
    sid = extStr(drama.sourceId).trim();
  }
  if (!sid && extIsRecord(drama)) {
    var full = extStr(drama.id);
    var prefix = host.source + ":";
    if (full.indexOf(prefix) === 0) {
      sid = full.slice(prefix.length).trim();
    }
  }
  return sid;
}

function coverAddress(drama, id) {
  if (extIsRecord(drama)) {
    var existing = extStr(drama.cover) || extStr(drama.coverUrl);
    if (existing) {
      return existing;
    }
  }
  var sid = extSourceIdOf(drama, id);
  if (!VIDEO_ID_PATTERN.test(sid)) {
    throw new Error("Eporner 條目 ID 無效");
  }
  var url = SITE + "/api/v2/video/id/?id=" + encodeURIComponent(sid) +
    "&thumbsize=big&thumbs=default&format=json";
  return coverOf(fetchJson(url));
}

function needsExtraMetadata(drama) {
  if (!extIsRecord(drama)) {
    return false;
  }
  var hasTags = Array.isArray(drama.tags) && drama.tags.length > 0;
  var desc = extStr(drama.description) || extStr(drama.intro) || extStr(drama.desc);
  return !hasTags || !desc;
}

function extraMetadata(drama, id) {
  try {
    var sid = extSourceIdOf(drama, id);
    if (!VIDEO_ID_PATTERN.test(sid)) {
      return null;
    }
    var d = detail(sid).drama;
    var patch = { id: host.dramaId(sid), sourceId: sid, source: host.source };
    if (d.title) {
      patch.title = d.title;
      patch.name = d.title;
    }
    if (d.intro) {
      patch.desc = d.intro;
      patch.intro = d.intro;
    }
    if (d.cover) {
      patch.cover = d.cover;
      patch.coverUrl = d.cover;
    }
    if (Array.isArray(d.tags) && d.tags.length > 0) {
      patch.tags = d.tags.slice(0, 24);
    }
    if (d.categoryName) {
      patch.categoryName = d.categoryName;
    }
    if (d.onlineDate) {
      patch.onlineDate = d.onlineDate;
    }
    if (d.totalEpisode) {
      patch.totalEpisode = d.totalEpisode;
    }
    return patch;
  } catch (error) {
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
  resolveMedia: resolveMedia,
  suggestions: suggestions,
  validRecommendation: validRecommendation,
  recommendations: recommendations,
  coverAddress: coverAddress,
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata
};
