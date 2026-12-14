// EroASMR (eroasmr.com) module for Hopeapp.
// Public WordPress pages (no login needed): video cards are
// <article class="... viem_video ..."> with /video/<slug>/ links.
// Latest feed: /?post_type=viem_video&paged=N; categories:
// /video-category/<slug>/?paged=N; search: /?s=<kw>&paged=N
// (optional &video_cat=<slug>). Sorting uses the standard WP
// orderby/order query vars (date, title, rand — live-verified).
// Playback: the watch page carries a plain <video><source> MP4 on
// video*.eroasmr.com (audio-story entries are MP4 too), played
// with the detail page as Referer. Media URLs are returned through
// host.prepareWebMedia (media URLs are not gated by the manifest
// host list; only host.fetch is).
// Logic ported from the iDuanju hp-eroasmr plugin (itself converted
// from Hentai-Park eroasmr.js), rewritten to the Hopeapp contract.
// If Cloudflare ever fronts a request, fetchHtml throws CF_CHALLENGE
// so the app's browserFetch self-heal can offer in-app verification.
var SITE = "https://eroasmr.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,199}$/;
var CATEGORY_PATTERN = /^[a-z0-9-]{1,100}$/;

// Titles advertising minors / non-consensual / hidden-camera content
// are never surfaced in listings (same guard as the av123 module).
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
    throw new Error("EroASMR CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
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
    throw new Error("EroASMR 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// The site's main feed plus its nine video categories (slugs and
// labels as shown in the site nav, live-verified 2026-12-03). Any
// other category slug still works through validCategory/catalogPage.
var CATEGORIES = [
  { id: "latest", name: "最新" },
  { id: "sex-roleplays", name: "角色扮演" },
  { id: "joi-dirty-talk-porn-asmr", name: "髒話調教" },
  { id: "blowjob-sucking-sounds", name: "口交聲" },
  { id: "wet-pussy-sounds", name: "小穴聲" },
  { id: "orgasm-girls-moans", name: "呻吟" },
  { id: "audio-stories", name: "音頻故事" },
  { id: "long-porn-relaxing-videos", name: "1小時以上" },
  { id: "porn-youtubers", name: "YouTuber" },
  { id: "other-erotic", name: "其他" }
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
  var value = String(category === undefined || category === null ? "" : category);
  if (categoryDef(value)) {
    return true;
  }
  return CATEGORY_PATTERN.test(value);
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function categoryName(category) {
  var def = categoryDef(category);
  return def ? def.name : "";
}

// Sort maps onto WordPress orderby/order (live-verified: date asc,
// title asc and rand all reorder the listing). The category group
// mirrors the plugin's dynamic category filter: on search it becomes
// video_cat=, on a listing it browses that category instead.
var SORT_VALUES = ["date-asc", "title-asc", "title-desc", "rand"];

function filters(category) {
  if (category !== "" && category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  var categoryOptions = [{ id: "", name: "全部" }];
  CATEGORIES.forEach(function (c) {
    if (c.id !== "latest") {
      categoryOptions.push({ id: c.id, name: c.name });
    }
  });
  return [
    {
      id: "sort",
      name: "排序",
      options: [
        { id: "", name: "預設" },
        { id: "date-asc", name: "最舊" },
        { id: "title-asc", name: "標題 A-Z" },
        { id: "title-desc", name: "標題 Z-A" },
        { id: "rand", name: "隨機" }
      ]
    },
    { id: "category", name: "分類", options: categoryOptions }
  ];
}

function filterPick(filters, id, allowed) {
  if (!filters || typeof filters !== "object") {
    return "";
  }
  var value = filters[id];
  if (value === undefined || value === null) {
    return "";
  }
  var text = String(value).trim();
  if (allowed && allowed.indexOf(text) < 0) {
    return "";
  }
  return text;
}

function filterCategory(filters) {
  var text = filterPick(filters, "category", null);
  return CATEGORY_PATTERN.test(text) ? text : "";
}

function sortQuery(filters) {
  var sort = filterPick(filters, "sort", SORT_VALUES);
  if (sort === "date-asc") {
    return "&orderby=date&order=asc";
  }
  if (sort === "title-asc") {
    return "&orderby=title&order=asc";
  }
  if (sort === "title-desc") {
    return "&orderby=title&order=desc";
  }
  if (sort === "rand") {
    return "&orderby=rand";
  }
  return "";
}

function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var chunks = String(html || "").split("<article");
  for (var i = 1; i < chunks.length; i++) {
    var chunk = chunks[i].slice(0, 8000);
    if (chunk.indexOf("viem_video") < 0) {
      continue;
    }
    var linkMatch = /href="https:\/\/eroasmr\.com\/video\/([a-z0-9][a-z0-9-]{0,199})\/"/.exec(chunk);
    if (!linkMatch) {
      continue;
    }
    var sourceId = linkMatch[1];
    if (seen[sourceId]) {
      continue;
    }
    var titleMatch = /class="post-title"[^>]*>\s*<a[^>]*>([\s\S]*?)<\/a>/.exec(chunk);
    var title = titleMatch ? stripTags(titleMatch[1]) : "";
    if (!title) {
      var attrMatch = /class="dt-image-link"[^>]*title="([^"]+)"/.exec(chunk);
      title = attrMatch ? decodeHtml(attrMatch[1]) : "";
    }
    if (!title || !safeTitle(title)) {
      continue;
    }
    seen[sourceId] = true;
    var cover = "";
    var imgMatch = /<img[^>]*(?:data-src|src)="(https:\/\/eroasmr\.com\/[^"]+)"/.exec(chunk);
    if (imgMatch) {
      cover = decodeHtml(imgMatch[1]);
    }
    var durMatch = /class="video-duration">([^<]+)</.exec(chunk);
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: durMatch ? decodeHtml(durMatch[1]) : "",
      views: "",
      tags: [],
      categoryName: categoryName(category)
    });
  }
  return items;
}

function maxPageOf(html) {
  var max = 1;
  var pattern = /(?:\/page\/|[?&]paged=)(\d+)/g;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    var value = parseInt(match[1], 10);
    if (value > max) {
      max = value;
    }
  }
  return max;
}

function listingUrl(category, page, filters) {
  var sort = sortQuery(filters);
  if (!category || category === "latest") {
    return SITE + "/?post_type=viem_video&paged=" + page + sort;
  }
  return SITE + "/video-category/" + category + "/?paged=" + page + sort;
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("EroASMR 没有分类 " + category);
  }
  var current = pageOf(page);
  var effective = filterCategory(filters) || String(category);
  var html = fetchHtml(listingUrl(effective, current, filters));
  var items = cardsFromHtml(html, effective);
  return { items: items, hasMore: items.length > 0 && current < maxPageOf(html) };
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var url = SITE + "/?s=" + encodeURIComponent(keyword) + "&paged=" + current + sortQuery(filters);
  var category = filterCategory(filters);
  if (category) {
    url += "&video_cat=" + encodeURIComponent(category);
  }
  var html = fetchHtml(url);
  var items = cardsFromHtml(html, category);
  return { items: items, hasMore: items.length > 0 && current < maxPageOf(html) };
}

function metaContent(html, property) {
  var pattern = new RegExp("property=\"" + property + "\" content=\"([^\"]*)\"");
  var match = pattern.exec(String(html || ""));
  return match ? decodeHtml(match[1]) : "";
}

function detail(sourceId) {
  var id = String(sourceId || "").trim().toLowerCase();
  if (!ID_PATTERN.test(id)) {
    throw new Error("EroASMR 影片編號無效");
  }
  var pageUrl = SITE + "/video/" + id + "/";
  var html = fetchHtml(pageUrl);
  var title = metaContent(html, "og:title").replace(/\s*\|\s*eroASMR\.com\s*$/i, "").trim();
  if (!title) {
    throw new Error("EroASMR 没有找到这一部影片");
  }
  var cover = metaContent(html, "og:image");
  if (!/^https:\/\/eroasmr\.com\//.test(cover)) {
    cover = "";
  }
  var desc = metaContent(html, "og:description");
  var tags = [];
  var seenTag = {};
  var tagPattern = /href="https:\/\/eroasmr\.com\/video-tag\/([a-z0-9-]{1,100})\/"/g;
  var tagMatch;
  while ((tagMatch = tagPattern.exec(html)) !== null) {
    if (!seenTag[tagMatch[1]] && tags.length < 24) {
      seenTag[tagMatch[1]] = true;
      tags.push(tagMatch[1]);
    }
  }
  var catMatch = /class="post-\d+ viem_video[^"]*video_cat-([a-z0-9-]+)/.exec(html);
  var drama = {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: title,
    name: title,
    desc: desc,
    intro: desc,
    cover: cover,
    coverUrl: cover,
    tags: tags,
    categoryName: catMatch ? categoryName(catMatch[1]) : "",
    onlineDate: "",
    totalEpisode: 1,
    episodeCount: 1
  };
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
    var sid = dramaId.slice(prefix.length).trim().toLowerCase();
    if (ID_PATTERN.test(sid)) {
      return sid;
    }
  }
  return "";
}

function detailUrlOfTask(task) {
  var chapter = (task && task.chapter) || {};
  var pageUrl = String(chapter.pageUrl || "");
  var match = /^https:\/\/eroasmr\.com\/video\/([a-z0-9][a-z0-9-]{0,199})\/?(?:[?#].*)?$/.exec(pageUrl);
  if (match) {
    return SITE + "/video/" + match[1] + "/";
  }
  var sourceId = sourceIdOfTask(task);
  return sourceId ? SITE + "/video/" + sourceId + "/" : "";
}

function mediaUrlOf(html) {
  var sourceMatch = /<video[^>]*>[\s\S]{0,2000}?<source[^>]*src="([^"]+)"/.exec(String(html || ""));
  var raw = sourceMatch ? sourceMatch[1] : "";
  if (!raw) {
    var videoMatch = /<video[^>]*\ssrc="([^"]+)"/.exec(String(html || ""));
    raw = videoMatch ? videoMatch[1] : "";
  }
  var url = decodeHtml(raw);
  if (!/^https:\/\/[a-z0-9.-]+\.eroasmr\.com\/[^\s#]+\.(?:mp4|mp3|m4a|webm)(?:\?[^\s#]*)?$/i.test(url) &&
      !/^https:\/\/eroasmr\.com\/[^\s#]+\.(?:mp4|mp3|m4a|webm)(?:\?[^\s#]*)?$/i.test(url)) {
    return "";
  }
  return url;
}

function resolveMedia(task) {
  var pageUrl = detailUrlOfTask(task);
  if (!pageUrl) {
    throw new Error("EroASMR 播放信息無效，請刷新詳情");
  }
  var mediaUrl = mediaUrlOf(fetchHtml(pageUrl));
  if (!mediaUrl) {
    throw new Error("EroASMR 这一部影片暂无可播放的线路");
  }
  var label = /\.mp4(?:\?|$)/i.test(mediaUrl) ? "原画 · MP4" : "原画 · 音頻";
  var media = host.prepareWebMedia({ url: mediaUrl, referer: pageUrl, quality: 720, label: label }, "EroASMR");
  var result = {
    url: media.url,
    referer: media.referer || pageUrl,
    quality: media.quality || 720,
    label: media.label || label
  };
  if (media.playlist) {
    result.playlist = media.playlist;
  }
  if (media.duration) {
    result.duration = media.duration;
  }
  result.variants = [{ url: result.url, referer: result.referer, quality: result.quality, label: result.label }];
  return result;
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// The site has no autocomplete endpoint; suggestions are titles from
// the top search hits (cached per query, fails soft with [] — it
// fires while typing and must never throw). Recommendations page
// through the latest feed with the page number as the cursor.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "eroasmr:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var html = fetchHtml(SITE + "/?s=" + encodeURIComponent(keyword) + "&paged=1");
    var needle = keyword.toLowerCase();
    var out = [];
    var seen = {};
    cardsFromHtml(html, "").forEach(function (item) {
      if (item.title.toLowerCase().indexOf(needle) >= 0 && !seen[item.title] && out.length < 8) {
        seen[item.title] = true;
        out.push(item.title);
      }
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
  var current = 1;
  if (typeof cursor === "string" && /^\d{1,6}$/.test(cursor)) {
    current = Math.max(1, parseInt(cursor, 10));
  }
  var html = fetchHtml(listingUrl("latest", current, null));
  var items = cardsFromHtml(html, "latest").filter(function (item) {
    return !exclude[item.id] && !exclude[item.sourceId];
  });
  var hasMore = items.length > 0 && current < maxPageOf(html);
  return { items: items, cursor: hasMore ? String(current + 1) : "", hasMore: hasMore };
}

function extStr(value) {
  return value === undefined || value === null ? "" : String(value);
}

function extIsRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function extSourceIdOf(drama, id) {
  var sid = extStr(id).trim().toLowerCase();
  if (!sid && extIsRecord(drama)) {
    sid = extStr(drama.sourceId).trim().toLowerCase();
  }
  if (!sid && extIsRecord(drama)) {
    var full = extStr(drama.id);
    var prefix = host.source + ":";
    if (full.indexOf(prefix) === 0) {
      sid = full.slice(prefix.length).trim().toLowerCase();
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
    throw new Error("EroASMR 條目 ID 無效");
  }
  var cover = metaContent(fetchHtml(SITE + "/video/" + sid + "/"), "og:image");
  if (!/^https:\/\/eroasmr\.com\//.test(cover)) {
    throw new Error("EroASMR 封面暫不可用");
  }
  return cover;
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
