// Thumbzilla (www.thumbzilla.com) module for Hopeapp.
// Public HTML pages (no login needed): listing cards on
// /most_viewed/ (popular feed), /category/<slug>/[<sort>/] and
// /search/[<sort>/]?query=...; watch pages on /watch/<id>/.
// Playback: the watch page declares mediaDefinitions with an MP4
// endpoint (/media/mp4/?s=<token>); fetching it (with the watch page
// as Referer) returns a JSON array of per-quality MP4 URLs on the
// ypncdn/phncdn media CDNs. The MP4 URLs themselves also need the
// watch page as Referer (410 without), so every variant carries it.
// Media URLs are not gated by the manifest host list; only host.fetch
// is. No key material here — the endpoint token is per-video page
// data, read at play time.
// If Cloudflare ever fronts a request, fetchHtml throws CF_CHALLENGE
// so the app's browserFetch self-heal can offer in-app verification.
var SITE = "https://www.thumbzilla.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var ID_PATTERN = /^\d{1,15}$/;
var SLUG_PATTERN = /^(?=.*[a-z])[a-z0-9_-]{1,60}$/;

// Titles advertising minors / non-consensual / hidden-camera content
// are never surfaced in listings (same guard as the eporner module).
// Detail-by-id is user-driven and stays unfiltered.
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

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function checkChallenge(body) {
  var head = String(body || "").slice(0, 16384);
  if (head.indexOf("Just a moment") >= 0 ||
      head.indexOf("challenges.cloudflare.com") >= 0 ||
      head.indexOf("_cf_chl_opt") >= 0) {
    throw new Error("Thumbzilla CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
}

function fetchHtml(url, referer) {
  var res = host.fetch({
    url: url,
    headers: { Referer: referer || SITE + "/", "User-Agent": USER_AGENT },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String(res.body || "");
  checkChallenge(body);
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("Thumbzilla 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function fetchJson(url, referer) {
  var res = host.fetch({
    url: url,
    headers: { Referer: referer || SITE + "/", "User-Agent": USER_AGENT },
    timeoutMs: 25000,
    limit: 2 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String(res.body || "");
  checkChallenge(body);
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("Thumbzilla 請求失敗（HTTP " + res.status + "）");
  }
  try {
    return JSON.parse(body);
  } catch (error) {
    throw new Error("Thumbzilla 返回了無效的數據");
  }
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// Main feed first, then the site's categories (slugs and labels as
// shown on /categories/, live-captured 2026-12-03). Any other
// category slug still works through validCategory/catalogPage; only
// the listed ones get tabs.
var FEEDS = [
  { id: "popular", name: "熱門" }
];

var CATEGORIES = [
  { id: "anal", name: "Anal" },
  { id: "amateur", name: "Amateur" },
  { id: "bigdick", name: "Big Dick" },
  { id: "bigtits", name: "Big Tits" },
  { id: "threesome", name: "Threesome" },
  { id: "stepfantasy", name: "Step Fantasy" },
  { id: "asian", name: "Asian" },
  { id: "femaleorgasm", name: "Female Orgasm" },
  { id: "bbw", name: "BBW" },
  { id: "bigass", name: "Big Ass" },
  { id: "college", name: "College (18+)" },
  { id: "brazilian", name: "Brazilian" },
  { id: "cuckold", name: "Cuckold" },
  { id: "ebony", name: "Ebony" },
  { id: "teens", name: "18-25" },
  { id: "lesbian", name: "Lesbian" },
  { id: "mature", name: "Mature" },
  { id: "milf", name: "MILF" },
  { id: "bukkake", name: "Bukkake" },
  { id: "celebrity", name: "Celebrity" },
  { id: "cosplay", name: "Cosplay" },
  { id: "feet", name: "Feet" },
  { id: "fingering", name: "Fingering" },
  { id: "fisting", name: "Fisting" },
  { id: "french", name: "French" },
  { id: "funny", name: "Funny" },
  { id: "handjob", name: "Handjob" },
  { id: "hardcore", name: "Hardcore" },
  { id: "orgy", name: "Orgy" },
  { id: "parody", name: "Parody" },
  { id: "party", name: "Party" },
  { id: "popular-with-women", name: "Popular With Women" },
  { id: "pussy-licking", name: "Pussy Licking" },
  { id: "reality", name: "Reality" },
  { id: "small-tits", name: "Small Tits" },
  { id: "solomale", name: "Solo Male" },
  { id: "striptease", name: "Striptease" },
  { id: "toys", name: "Toys" },
  { id: "webcam", name: "Webcam" }
];

function feedDef(category) {
  for (var i = 0; i < FEEDS.length; i++) {
    if (FEEDS[i].id === String(category)) {
      return FEEDS[i];
    }
  }
  return null;
}

function categoryDef(category) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === String(category)) {
      return CATEGORIES[i];
    }
  }
  return null;
}

function validCategory(category) {
  var value = String(category === undefined || category === null ? "" : category);
  if (feedDef(value) || categoryDef(value)) {
    return true;
  }
  return SLUG_PATTERN.test(value);
}

function categories() {
  return FEEDS.concat(CATEGORIES).map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function categoryName(category) {
  var def = feedDef(category) || categoryDef(category);
  return def ? def.name : "";
}

// Sort paths (live-verified 2026-12-03): search supports
// views/rating/date/duration; category pages support
// views/rating/duration (date 404s there); the popular feed
// (/most_viewed/) has no sort path. The union is offered and each
// route omits the values it does not support.
var SORT_VALUES = ["views", "rating", "date", "duration"];
var CATEGORY_SORT_VALUES = ["views", "rating", "duration"];

function filters(category) {
  if (category !== "" && category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  return [
    {
      id: "sort",
      name: "排序",
      options: [
        { id: "", name: "預設" },
        { id: "views", name: "最多觀看" },
        { id: "rating", name: "評分" },
        { id: "date", name: "最新" },
        { id: "duration", name: "時長" }
      ]
    }
  ];
}

function sortPick(filters, allowed) {
  if (!filters || typeof filters !== "object") {
    return "";
  }
  var value = filters.sort;
  if (value === undefined || value === null) {
    return "";
  }
  var text = String(value).trim();
  return allowed.indexOf(text) >= 0 ? text : "";
}

function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var chunks = String(html || "").split("<article class=\"video-box");
  for (var i = 1; i < chunks.length; i++) {
    var chunk = chunks[i].slice(0, 8000);
    var idMatch = /data-video-id="(\d{1,15})"/.exec(chunk) || /href="\/watch\/(\d{1,15})\/"/.exec(chunk);
    if (!idMatch) {
      continue;
    }
    var sourceId = idMatch[1];
    var titleMatch = /video-title-text[^>]*>\s*<span>([^<]+)<\/span>/.exec(chunk) ||
      /aria-label="([^"]+)"/.exec(chunk);
    var title = titleMatch ? decodeHtml(titleMatch[1]) : "";
    if (seen[sourceId] || !title || !safeTitle(title)) {
      continue;
    }
    seen[sourceId] = true;
    var coverMatch = /data-src="(https:\/\/[^"]+)"/.exec(chunk) || /data-poster="(https:\/\/[^"]+)"/.exec(chunk);
    var cover = coverMatch ? decodeHtml(coverMatch[1]) : "";
    var durMatch = /video-duration[^>]*>[\s\S]{0,300}?(\d{1,2}:\d{2}(?::\d{2})?)/.exec(chunk);
    var uploaderMatch = /author-title-text[^>]*>([^<]+)<\/a>/.exec(chunk);
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: durMatch ? durMatch[1] : "",
      views: "",
      tags: uploaderMatch ? [decodeHtml(uploaderMatch[1])] : [],
      categoryName: categoryName(category)
    });
  }
  return items;
}

function maxPageOf(html) {
  var max = 1;
  var pattern = /[?&]page=(\d+)/g;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    var value = parseInt(match[1], 10);
    if (value > max) {
      max = value;
    }
  }
  return max;
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("Thumbzilla 没有分类 " + category);
  }
  var current = pageOf(page);
  var url;
  if (feedDef(category)) {
    url = SITE + "/most_viewed/" + (current > 1 ? "?page=" + current : "");
  } else {
    var sort = sortPick(filters, CATEGORY_SORT_VALUES);
    url = SITE + "/category/" + category + "/" + (sort ? sort + "/" : "") +
      (current > 1 ? "?page=" + current : "");
  }
  var html = fetchHtml(url);
  var items = cardsFromHtml(html, category);
  return { items: items, hasMore: items.length > 0 && current < maxPageOf(html) };
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var sort = sortPick(filters, SORT_VALUES);
  var url = SITE + "/search/" + (sort ? sort + "/" : "") + "?query=" + encodeURIComponent(keyword) +
    (current > 1 ? "&page=" + current : "");
  var html = fetchHtml(url);
  var items = cardsFromHtml(html, "");
  return { items: items, hasMore: items.length > 0 && current < maxPageOf(html) };
}

function metaContent(html, property) {
  var match = new RegExp("property=\"" + property + "\" content=\"([^\"]*)\"").exec(String(html || "")) ||
    new RegExp("content=\"([^\"]*)\" property=\"" + property + "\"").exec(String(html || ""));
  return match ? decodeHtml(match[1]) : "";
}

function tagsOf(html) {
  var tags = [];
  var seen = {};
  var start = String(html || "").indexOf("videoTags");
  if (start < 0) {
    return tags;
  }
  var slice = String(html).slice(start, start + 12000);
  var pattern = /tm_carousel_tag" href="\/category\/[a-z0-9_-]+\/"[^>]*>([^<]+)<\/a>/gi;
  var match;
  while ((match = pattern.exec(slice)) !== null) {
    var tag = decodeHtml(match[1]);
    if (tag && !seen[tag] && tags.length < 24) {
      seen[tag] = true;
      tags.push(tag);
    }
  }
  return tags;
}

function detail(sourceId) {
  var id = String(sourceId || "").trim();
  if (!ID_PATTERN.test(id)) {
    throw new Error("Thumbzilla 影片編號無效");
  }
  var pageUrl = SITE + "/watch/" + id + "/";
  var html = fetchHtml(pageUrl);
  var title = metaContent(html, "og:title");
  if (!title) {
    throw new Error("Thumbzilla 没有找到这一部影片");
  }
  var cover = metaContent(html, "og:image");
  var tags = tagsOf(html);
  var drama = {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: title,
    name: title,
    desc: "",
    intro: "",
    cover: cover,
    coverUrl: cover,
    tags: tags,
    categoryName: "",
    onlineDate: "",
    totalEpisode: 1,
    episodeCount: 1
  };
  // 主演陣容（detail 合約可選欄 cast）：觀看頁 #metaDataPornstarInfo 內的
  // metaDataPornstarLink 連結文字為演員名（名字尾帶逗號分隔，需清走；無頭像）。
  var cast = [];
  var seenCast = {};
  var castPattern = /class="metaDataPornstarLink[^"]*"[^>]*>\s*<span>([^<]+)<\/span>/gi;
  var castMatch;
  while ((castMatch = castPattern.exec(html)) !== null && cast.length < 30) {
    var castName = decodeHtml(castMatch[1]).replace(/,\s*$/, "").trim();
    if (!castName || seenCast[castName.toLowerCase()]) {
      continue;
    }
    seenCast[castName.toLowerCase()] = true;
    cast.push({ name: castName });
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
    referer: pageUrl
  }];
  return { drama: drama, chapters: chapters };
}

function sourceIdOfTask(task) {
  var chapter = (task && task.chapter) || {};
  var pageMatch = /\/watch\/(\d{1,15})\//.exec(String(chapter.pageUrl || ""));
  if (pageMatch) {
    return pageMatch[1];
  }
  var dramaId = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  if (dramaId.indexOf(prefix) === 0) {
    var sid = dramaId.slice(prefix.length).trim();
    if (ID_PATTERN.test(sid)) {
      return sid;
    }
  }
  return "";
}

function mp4EndpointOf(html) {
  var pattern = /mediaDefinitions?"?\s*:\s*(\[.*?\])/g;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    var entries;
    try {
      entries = JSON.parse(match[1]);
    } catch (error) {
      continue;
    }
    if (!Array.isArray(entries)) {
      continue;
    }
    for (var i = 0; i < entries.length; i++) {
      var entry = entries[i] || {};
      var url = decodeHtml(String(entry.videoUrl || ""));
      if (entry.format === "mp4" && /^https:\/\/www\.thumbzilla\.com\/media\/mp4\/\?s=[^&\s"]+$/.test(url)) {
        return url;
      }
    }
  }
  return "";
}

function resolveMedia(task) {
  var sourceId = sourceIdOfTask(task);
  if (!sourceId) {
    throw new Error("Thumbzilla 播放信息無效，請刷新詳情");
  }
  var pageUrl = SITE + "/watch/" + sourceId + "/";
  var endpoint = mp4EndpointOf(fetchHtml(pageUrl));
  if (!endpoint) {
    throw new Error("Thumbzilla 这一部影片暂无可播放的 MP4 线路");
  }
  var entries = fetchJson(endpoint, pageUrl);
  if (!Array.isArray(entries)) {
    throw new Error("Thumbzilla 未返回播放源");
  }
  var options = [];
  var seen = {};
  entries.forEach(function (entry) {
    if (!entry || entry.format !== "mp4") {
      return;
    }
    var quality = Number(entry.quality);
    var url = decodeHtml(String(entry.videoUrl || ""));
    if (!Number.isInteger(quality) || quality < 1 || quality > 4320 || seen[quality]) {
      return;
    }
    if (!/^https:\/\/[^\s#]+\.mp4(?:\?[^\s#]*)?$/.test(url)) {
      return;
    }
    seen[quality] = true;
    options.push({ url: url, referer: pageUrl, quality: quality, label: quality + "P · MP4" });
  });
  options.sort(function (a, b) {
    return b.quality - a.quality;
  });
  if (!options.length) {
    throw new Error("Thumbzilla 未返回播放源");
  }
  // Fresh root object (never hang variants off options[0] itself, or
  // media.variants[0] === media and host serialization fails).
  var primary = options[0];
  var media = { url: primary.url, referer: primary.referer, quality: primary.quality, label: primary.label };
  media.variants = options.slice();
  return media;
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// The site's autocomplete endpoint is not exposed in page markup;
// suggestions are derived from the top search hits (uploaders and
// title phrases containing the keyword), cached per query, failing
// soft with [] — it fires while typing and must never throw.
// Recommendations page through the popular feed, or one category
// when the genre names it.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "thumbzilla:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var html = fetchHtml(SITE + "/search/?query=" + encodeURIComponent(keyword));
    var needle = keyword.toLowerCase();
    var out = [];
    var seen = {};
    cardsFromHtml(html, "").forEach(function (item) {
      var candidates = [];
      if (item.tags && item.tags.length) {
        candidates.push(item.tags[0]);
      }
      candidates.push(item.title);
      candidates.forEach(function (candidate) {
        var text = String(candidate || "").trim();
        var key = text.toLowerCase();
        if (text && key.indexOf(needle) >= 0 && !seen[key] && out.length < 8) {
          seen[key] = true;
          out.push(text.length > 60 ? text.slice(0, 60) : text);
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

function recommendations(genre, cursor, seen) {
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
  var page = pageOf(cursor);
  var category = categoryDef(genre) ? String(genre) : "popular";
  var result = catalogPage(page, category, null);
  var items = result.items.filter(function (item) {
    return !exclude[item.id] && !exclude[item.sourceId];
  });
  return {
    items: items,
    cursor: result.hasMore ? String(page + 1) : "",
    hasMore: result.hasMore
  };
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
  if (!ID_PATTERN.test(sid)) {
    throw new Error("Thumbzilla 條目 ID 無效");
  }
  return detail(sid).drama.cover;
}

function coverReferer(address) {
  // The ypncdn/phncdn image CDNs 403 without a site Referer.
  var text = String(address || "");
  if (/^https:\/\/[^\/]*(?:ypncdn|phncdn|thumbzilla)\.com\//.test(text)) {
    return SITE + "/";
  }
  return "";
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
    if (!ID_PATTERN.test(sid)) {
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
  coverReferer: coverReferer,
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata
};
