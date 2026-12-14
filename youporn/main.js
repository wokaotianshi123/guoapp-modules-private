// YouPorn (www.youporn.com) module for Hopeapp.
// Ported from the iDuanju bundled YouPorn plugin logic to the
// Hopeapp contract. Public HTML pages only (no login): listing
// cards are [data-video-id] articles linking to /watch/<id>/...
// with an aria-label/alt title, a data-poster/data-src cover and a
// .tm_video_duration duration. Feeds: / (latest), /top_rated/,
// /most_viewed/; genre categories live under /category/<slug>/;
// search is /search/?query=<q>. All paginate with ?page=<n>.
// Category listings accept the site's o= sort parameter
// (mr/mv/tr/lg, live-observed to reorder results); feeds and
// search ignore it (search strips o= live), so the sort filter
// only reaches category URLs.
// Playback (Aylo player): the watch page embeds a
// "mediaDefinitions" JSON array; entries are usually remote —
// their videoUrl (www.youporn.com/media/hls|mp4/?s=...) returns a
// JSON list of per-quality HLS master (.m3u8 on *.ypncdn.com) and
// MP4 URLs. Quality comes from each row's "quality" field (the
// HLS rows' "height" is not the rendition height live). Premium
// URLs are skipped. Media URLs are returned directly (media URLs
// are not gated by the manifest host list; only host.fetch is).
// Source ids are the numeric watch id ("/watch/<id>/" redirects
// to the slugged URL live, so the slug is not needed).
// If Cloudflare ever fronts a request, fetchHtml throws
// CF_CHALLENGE so the app's browserFetch self-heal (verifyUrl)
// can offer in-app verification. The reference plugin marks the
// source 需代理； the site answered this build VM directly
// (live-verified), but region/egress may differ per device.
var SITE = "https://www.youporn.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var ID_PATTERN = /^\d{1,12}$/;
var SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,60}$/;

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

function checkChallenge(body) {
  var head = String(body || "").slice(0, 16384);
  if (head.indexOf("Just a moment") >= 0 ||
      head.indexOf("challenges.cloudflare.com") >= 0 ||
      head.indexOf("_cf_chl_opt") >= 0) {
    throw new Error("YouPorn CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
}

function fetchHtml(url, referer, acceptJson) {
  var headers = { Referer: referer || SITE + "/", "User-Agent": USER_AGENT };
  if (acceptJson) {
    headers.Accept = "application/json";
  }
  var res = host.fetch({
    url: url,
    headers: headers,
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String(res.body || "");
  checkChallenge(body);
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("YouPorn 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function absUrl(value) {
  var url = decodeHtml(value || "");
  if (!url || /^(?:data|javascript|about):/i.test(url)) {
    return "";
  }
  if (url.indexOf("//") === 0) {
    return "https:" + url;
  }
  if (/^http:\/\//i.test(url)) {
    return "https://" + url.slice(7);
  }
  if (/^https:\/\//i.test(url)) {
    return url;
  }
  if (url.charAt(0) === "/") {
    return SITE + url;
  }
  return SITE + "/" + url;
}

// Feeds first (the reference plugin's three tabs), then the site's
// most populated categories (slugs from the live /categories/
// directory). Any other category slug still works through
// validCategory/catalogPage; only the listed ones get tabs.
var FEEDS = [
  { id: "home", name: "最新", path: "/" },
  { id: "rated", name: "好評", path: "/top_rated/" },
  { id: "viewed", name: "最多觀看", path: "/most_viewed/" }
];

var CATEGORIES = [
  { id: "amateur", name: "業餘" },
  { id: "anal", name: "肛交" },
  { id: "asian", name: "亞洲" },
  { id: "bbw", name: "BBW" },
  { id: "bigass", name: "大臀" },
  { id: "bigtits", name: "大胸" },
  { id: "blonde", name: "金髮" },
  { id: "blowjob", name: "口交" },
  { id: "brunette", name: "棕髮" },
  { id: "compilation", name: "合集" },
  { id: "creampie", name: "中出" },
  { id: "ebony", name: "黑人" },
  { id: "gangbang", name: "群交" },
  { id: "hardcore", name: "硬核" },
  { id: "hd", name: "HD 高清" },
  { id: "hentai", name: "動畫" },
  { id: "indian", name: "印度" },
  { id: "interracial", name: "跨種族" },
  { id: "japanese", name: "日本" },
  { id: "latina", name: "拉丁" },
  { id: "lesbian", name: "女同" },
  { id: "mature", name: "熟女" },
  { id: "milf", name: "MILF" },
  { id: "pov", name: "POV" },
  { id: "threesome", name: "三人行" },
  { id: "transgender", name: "Transgender" },
  { id: "virtualreality", name: "VR" }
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

// The site's o= sort parameter (Aylo convention). Live-observed
// on /category/<slug>/ listings; feeds are fixed sorts and
// search strips o=, so only category URLs carry it.
var SORT_VALUES = ["mr", "mv", "tr", "lg"];

function filters(category) {
  if (category !== "" && category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  return [{
    id: "sort",
    name: "排序",
    options: [
      { id: "", name: "預設" },
      { id: "mr", name: "最新" },
      { id: "mv", name: "最多觀看" },
      { id: "tr", name: "好評" },
      { id: "lg", name: "最長" }
    ]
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
  return SORT_VALUES.indexOf(text) >= 0 ? text : "";
}

function listingUrl(category, page, sort) {
  var feed = feedDef(category);
  if (feed) {
    return SITE + feed.path + (page > 1 ? "?page=" + page : "");
  }
  var params = [];
  if (sort) {
    params.push("o=" + sort);
  }
  if (page > 1) {
    params.push("page=" + page);
  }
  return SITE + "/category/" + category + "/" + (params.length ? "?" + params.join("&") : "");
}

function workUrl(sourceId) {
  return SITE + "/watch/" + sourceId + "/";
}

function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var chunks = String(html || "").split("data-video-id=\"");
  for (var i = 1; i < chunks.length; i++) {
    var card = chunks[i].slice(0, 12000);
    var linkMatch = /href="\/watch\/(\d+)\//.exec(card);
    if (!linkMatch) {
      continue;
    }
    var sourceId = linkMatch[1];
    if (!ID_PATTERN.test(sourceId) || seen[sourceId]) {
      continue;
    }
    var titleMatch = /aria-label="([^"]+)"/.exec(card) || /\balt="([^"]+)"/.exec(card);
    var title = titleMatch ? decodeHtml(titleMatch[1]) : "";
    if (!title || !safeTitle(title)) {
      continue;
    }
    seen[sourceId] = true;
    var coverMatch = /data-poster="(https:\/\/[^"]+)"/.exec(card) ||
      /data-src="(https:\/\/[^"]+\.(?:jpg|jpeg|webp)[^"]*)"/.exec(card);
    var durMatch = /tm_video_duration">\s*(?:<span>)?\s*([0-9:]+)/.exec(card);
    var viewsMatch = /info-views'>(?:<span class="sr-only">Views: <\/span>)?\s*([0-9.]+[KM]?)/.exec(card);
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: coverMatch ? decodeHtml(coverMatch[1]) : "",
      coverUrl: coverMatch ? decodeHtml(coverMatch[1]) : "",
      remark: durMatch ? durMatch[1] : "",
      views: viewsMatch ? viewsMatch[1] : "",
      tags: [],
      categoryName: categoryName(category)
    });
  }
  return items;
}

function listingPage(url, page, category) {
  var html = fetchHtml(url);
  var items = cardsFromHtml(html, category);
  var hasMore = items.length > 0 &&
    new RegExp("[?&]page=" + (page + 1) + "(?:&|\"|$)").test(html);
  return { items: items, hasMore: hasMore };
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("YouPorn 没有分类 " + category);
  }
  var current = pageOf(page);
  var sort = feedDef(category) ? "" : filterSort(filters);
  return listingPage(listingUrl(category, current, sort), current, category);
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var url = SITE + "/search/?query=" + encodeURIComponent(keyword) +
    (current > 1 ? "&page=" + current : "");
  return listingPage(url, current, "");
}

function detail(sourceId) {
  var id = String(sourceId || "").trim();
  if (!ID_PATTERN.test(id)) {
    throw new Error("YouPorn 影片編號無效");
  }
  var pageUrl = workUrl(id);
  var html = fetchHtml(pageUrl);
  var titleMatch = /property="og:title"[^>]*content="([^"]+)"/.exec(html) ||
    /<h1[^>]*>([^<]+)<\/h1>/.exec(html);
  var title = titleMatch ? decodeHtml(titleMatch[1]) : "";
  if (!title) {
    throw new Error("YouPorn 没有找到這一條影片");
  }
  var coverMatch = /property="og:image"[^>]*content="([^"]+)"/.exec(html);
  var cover = coverMatch ? decodeHtml(coverMatch[1]) : "";
  var tags = [];
  var seenTag = {};
  var tagPattern = /tm_carousel_tag"[^>]*href="\/(?:category|porntags)\/[^"]*"[^>]*>([^<]+)</g;
  var tagMatch;
  while ((tagMatch = tagPattern.exec(html)) !== null) {
    var tag = decodeHtml(tagMatch[1]);
    if (tag && !seenTag[tag] && tags.length < 24) {
      seenTag[tag] = true;
      tags.push(tag);
    }
  }
  var descMatch = /property="og:description"[^>]*content="([^"]*)"/.exec(html) ||
    /name="description"[^>]*content="([^"]*)"/.exec(html);
  var intro = descMatch ? decodeHtml(descMatch[1]) : "";
  if (tags.length) {
    intro = intro ? intro + "\n\n標籤：" + tags.join("、") : "標籤：" + tags.join("、");
  }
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
    referer: SITE + "/"
  }];
  return { drama: drama, chapters: chapters };
}

function sourceIdOfTask(task) {
  var dramaId = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  if (dramaId.indexOf(prefix) === 0) {
    var sid = dramaId.slice(prefix.length).trim();
    if (ID_PATTERN.test(sid)) {
      return sid;
    }
  }
  var chapter = (task && task.chapter) || {};
  var match = /\/watch\/(\d+)\//.exec(String(chapter.pageUrl || ""));
  if (match) {
    return match[1];
  }
  return "";
}

// Extract the balanced [...] array after a marker (the reference
// plugin's helper; never eval remote code — JSON.parse only).
function balancedArray(marker, html) {
  var text = String(html || "");
  var idx = text.indexOf(marker);
  if (idx < 0) {
    return null;
  }
  var open = text.indexOf("[", idx + marker.length);
  if (open < 0) {
    return null;
  }
  var depth = 0, inStr = false, esc = false;
  for (var i = open; i < text.length; i++) {
    var c = text.charAt(i);
    if (inStr) {
      if (esc) {
        esc = false;
      } else if (c === "\\") {
        esc = true;
      } else if (c === "\"") {
        inStr = false;
      }
    } else if (c === "\"") {
      inStr = true;
    } else if (c === "[") {
      depth++;
    } else if (c === "]") {
      depth--;
      if (depth === 0) {
        return text.slice(open, i + 1);
      }
    }
  }
  return null;
}

function qualityOf(row) {
  var quality = Number(row && row.quality);
  if (Number.isFinite(quality) && quality > 0) {
    return Math.floor(quality);
  }
  var height = Number(row && row.height);
  return Number.isFinite(height) && height > 0 ? Math.floor(height) : 0;
}

function streamOptions(html, pageUrl) {
  var raw = balancedArray("\"mediaDefinitions\"", html);
  if (!raw) {
    return [];
  }
  var defs;
  try {
    defs = JSON.parse(raw);
  } catch (error) {
    return [];
  }
  if (!Array.isArray(defs)) {
    return [];
  }
  var options = [];
  var seen = {};
  function add(url, format, quality) {
    url = absUrl(url);
    if (url.indexOf("https://") !== 0 || url.indexOf("premium") >= 0 || seen[url]) {
      return;
    }
    var path = url.split("?")[0];
    var isHls = format === "hls" || /\.m3u8$/i.test(path);
    var isMp4 = format === "mp4" || /\.mp4$/i.test(path);
    if (!isHls && !isMp4) {
      return;
    }
    seen[url] = true;
    options.push({
      url: url,
      referer: SITE + "/",
      quality: quality,
      label: (quality > 0 ? quality + "p · " : "自動 · ") + (isHls ? "HLS" : "MP4"),
      hls: isHls ? 1 : 0
    });
  }
  defs.forEach(function (def) {
    if (!def || (def.format !== "hls" && def.format !== "mp4")) {
      return;
    }
    var url = absUrl(def.videoUrl || "");
    if (url.indexOf("https://") !== 0 || url.indexOf("premium") >= 0) {
      return;
    }
    var path = url.split("?")[0];
    var remote = !!def.remote || (!/\.m3u8$/i.test(path) && !/\.mp4$/i.test(path));
    if (!remote) {
      add(url, def.format, qualityOf(def));
      return;
    }
    try {
      var body = fetchHtml(url, pageUrl, true);
      var parsed = JSON.parse(body);
      var rows = Array.isArray(parsed) ? parsed : [parsed];
      rows.forEach(function (row) {
        if (row && (row.format === "hls" || row.format === "mp4")) {
          add(row.videoUrl, row.format, qualityOf(row));
        }
      });
    } catch (error) {}
  });
  options.sort(function (a, b) {
    return (b.hls - a.hls) || (b.quality - a.quality);
  });
  return options.map(function (option) {
    return { url: option.url, referer: option.referer, quality: option.quality, label: option.label };
  });
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var sourceId = sourceIdOfTask(task);
  if (!sourceId) {
    throw new Error("YouPorn 播放信息無效，請刷新詳情");
  }
  var pageUrl = String(chapter.pageUrl || "") || workUrl(sourceId);
  var html = fetchHtml(pageUrl, SITE + "/");
  var options = streamOptions(html, pageUrl);
  if (!options.length) {
    throw new Error("YouPorn 頁面裡沒有播放源（可能需要驗證或地區受限）");
  }
  // Fresh root object (never hang variants off an option itself, or
  // media.variants[0] === media and host serialization fails).
  var primary = options[0];
  var media = { url: primary.url, referer: primary.referer, quality: primary.quality, label: primary.label };
  media.variants = options.slice();
  return media;
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// The site has no documented suggest endpoint the plugin uses;
// suggestions derive terms from the top search hits' titles
// (cached per query, fails soft with [] — it fires while typing
// and must never throw). recommendations is the home feed,
// optionally narrowed to one feed/category.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "youporn:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var result = search(1, keyword, null);
    var needle = keyword.toLowerCase();
    var out = [];
    var seen = {};
    result.items.forEach(function (item) {
      String(item.title || "").split(/[^A-Za-z0-9]+/).forEach(function (word) {
        var lower = word.toLowerCase();
        if (word.length >= 3 && lower.indexOf(needle) >= 0 && !seen[lower] && out.length < 8) {
          seen[lower] = true;
          out.push(lower);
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
  var category = String(genre === undefined || genre === null ? "" : genre).trim();
  if (!validCategory(category)) {
    category = "home";
  }
  var result = listingPage(listingUrl(category, page, ""), page, category);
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
  if (!ID_PATTERN.test(sid)) {
    throw new Error("YouPorn 條目 ID 無效");
  }
  return detail(sid).drama.cover;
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
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata
};
