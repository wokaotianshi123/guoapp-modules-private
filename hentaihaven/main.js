// HentaiHaven (hentaihaven.xxx) module for Hopeapp.
// Ported from the iDuanju / Hentai-Park plugin logic (logic only,
// rewritten to the Hopeapp contract):
//  - Catalog/search use the site's public works API
//    GET /api/manga/?per_page=20&page=N with trending_period=monthly
//    for the trending feed and search=<keyword> for search. Each row
//    carries slug, title.rendered and meta.vraven_remote_thumbnail
//    (served from https://img.hentaihaven.xxx/).
//  - Detail parses the public watch page /watch/<slug>/: title from
//    h1/.entry-title, cover from og:image, episodes from
//    /watch/<slug>/episode-<n> links (numeric titles only).
//  - Playback fetches the episode page and reads the HLS master URL
//    from its application/ld+json VideoObject contentUrl (the same
//    structured data the site's own player page publishes), with a
//    plain .m3u8 scan as fallback. The stream URL is returned via
//    host.prepareWebMedia (media hosts are not gated by the manifest
//    host list; only host.fetch is). No key material here.
// If Cloudflare fronts a request, fetch helpers throw CF_CHALLENGE
// so the app's browserFetch self-heal can offer in-app verification.
var SITE = "https://hentaihaven.xxx";
var API = SITE + "/api/manga/";
var IMG_ORIGIN = "https://img.hentaihaven.xxx";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var ID_PATTERN = /^[a-z0-9-]{1,240}$/;
var PER_PAGE = 20;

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
    throw new Error("HentaiHaven CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
}

function fetchRaw(url, referer) {
  var res = host.fetch({
    url: url,
    headers: { Referer: referer || SITE + "/", "User-Agent": USER_AGENT },
    timeoutMs: 30000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String(res.body || "");
  checkChallenge(body);
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("HentaiHaven 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function fetchJson(url, referer) {
  var body = fetchRaw(url, referer);
  try {
    return JSON.parse(body);
  } catch (error) {
    throw new Error("HentaiHaven 返回了無效的數據");
  }
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// Main feeds on the public works API. "latest" is the API default
// order (newest first); the trending feeds pass trending_period.
var FEEDS = [
  { id: "latest", name: "最新", period: "" },
  { id: "trending", name: "熱門", period: "monthly" },
  { id: "weekly", name: "本週熱門", period: "weekly" },
  { id: "daily", name: "今日熱門", period: "daily" }
];

function feedDef(category) {
  for (var i = 0; i < FEEDS.length; i++) {
    if (FEEDS[i].id === String(category)) {
      return FEEDS[i];
    }
  }
  return null;
}

function validCategory(category) {
  return feedDef(category) !== null;
}

function categories() {
  return FEEDS.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function categoryName(category) {
  var def = feedDef(category);
  return def ? def.name : "";
}

// Sort filter: overrides the feed's trending period, or switches to
// the API's title ordering. Unknown values are dropped.
var SORT_VALUES = ["latest", "trending", "weekly", "daily", "title"];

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
        { id: "latest", name: "最新" },
        { id: "trending", name: "熱門（月）" },
        { id: "weekly", name: "本週熱門" },
        { id: "daily", name: "今日熱門" },
        { id: "title", name: "標題 A-Z" }
      ]
    }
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

function sortParams(sort, basePeriod) {
  var period = basePeriod || "";
  var extra = "";
  if (sort === "latest") {
    period = "";
  } else if (sort === "trending") {
    period = "monthly";
  } else if (sort === "weekly") {
    period = "weekly";
  } else if (sort === "daily") {
    period = "daily";
  } else if (sort === "title") {
    period = "";
    extra = "&orderby=title&order=asc";
  }
  return (period ? "&trending_period=" + encodeURIComponent(period) : "") + extra;
}

function apiRows(data) {
  if (Array.isArray(data)) {
    return data;
  }
  if (data && Array.isArray(data.data)) {
    return data.data;
  }
  throw new Error("HentaiHaven 返回了無效的數據");
}

function coverOf(row) {
  var meta = (row && row.meta) || {};
  var path = String(meta.vraven_remote_thumbnail || meta.thumbnail || (row && row.thumbnail) || (row && row.cover) || (row && row.featured_image) || "");
  if (!path) {
    return "";
  }
  if (/^https:\/\//.test(path)) {
    return path;
  }
  return IMG_ORIGIN + "/" + path.replace(/^\/+/, "");
}

function itemsFromRows(rows, category) {
  var items = [];
  var seen = {};
  rows.forEach(function (row) {
    var slug = String((row && row.slug) || "").trim().toLowerCase();
    if (!ID_PATTERN.test(slug) || seen[slug]) {
      return;
    }
    var rawTitle = row && row.title && typeof row.title === "object" ? row.title.rendered : (row && row.title);
    var title = decodeHtml(String(rawTitle || ""));
    if (!title || !safeTitle(title)) {
      return;
    }
    seen[slug] = true;
    var cover = coverOf(row);
    var dateText = String((row && (row.date || row.modified)) || "");
    items.push({
      id: host.dramaId(slug),
      source: host.source,
      sourceId: slug,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: "",
      views: "",
      tags: [],
      categoryName: categoryName(category),
      onlineDate: (/^\d{4}-\d{2}-\d{2}/.exec(dateText) || [""])[0]
    });
  });
  return items;
}

function catalogPage(page, category, filters) {
  var def = feedDef(category);
  if (!def) {
    throw new Error("HentaiHaven 没有分类 " + category);
  }
  var current = pageOf(page);
  var sort = filterPick(filters, "sort", SORT_VALUES);
  var url = API + "?per_page=" + PER_PAGE + "&page=" + current + sortParams(sort, def.period);
  var rows = apiRows(fetchJson(url));
  var items = itemsFromRows(rows, category);
  return { items: items, hasMore: rows.length >= PER_PAGE && items.length > 0 };
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var sort = filterPick(filters, "sort", SORT_VALUES);
  var url = API + "?search=" + encodeURIComponent(keyword.slice(0, 100)) +
    "&per_page=" + PER_PAGE + "&page=" + current + sortParams(sort, "");
  var rows = apiRows(fetchJson(url));
  var items = itemsFromRows(rows, "");
  return { items: items, hasMore: rows.length >= PER_PAGE && items.length > 0 };
}

function metaContent(html, property) {
  var pattern = new RegExp("<meta[^>]*property=[\"']" + property + "[\"'][^>]*content=[\"']([^\"']+)[\"']", "i");
  var match = pattern.exec(String(html || ""));
  if (match) {
    return decodeHtml(match[1]);
  }
  var reversed = new RegExp("<meta[^>]*content=[\"']([^\"']+)[\"'][^>]*property=[\"']" + property + "[\"']", "i");
  match = reversed.exec(String(html || ""));
  return match ? decodeHtml(match[1]) : "";
}

function absoluteUrl(href, base) {
  var value = decodeHtml(String(href || ""));
  if (/^https:\/\//.test(value)) {
    return value;
  }
  if (value.indexOf("//") === 0) {
    return "https:" + value;
  }
  if (value.charAt(0) === "/") {
    return SITE + value;
  }
  return base + value;
}

function episodesOf(html, id, pageUrl) {
  var episodes = [];
  var seen = {};
  var pattern = new RegExp("href=[\"']([^\"']*\\/watch\\/" + id + "\\/episode-(\\d+)[^\"']*)[\"']", "gi");
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    var number = parseInt(match[2], 10);
    if (!Number.isFinite(number) || number <= 0 || seen[number]) {
      continue;
    }
    seen[number] = true;
    episodes.push({ number: number, url: absoluteUrl(match[1], pageUrl) });
  }
  episodes.sort(function (a, b) { return a.number - b.number; });
  return episodes;
}

function tagsOf(html) {
  var tags = [];
  var seen = {};
  var pattern = /<a[^>]*href="[^"]*\/(?:genre|genres|tag|tags)\/[^"]*"[^>]*>([^<]+)<\/a>/gi;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    var tag = decodeHtml(match[1]);
    if (tag && !seen[tag] && tags.length < 24) {
      seen[tag] = true;
      tags.push(tag);
    }
  }
  return tags;
}

function detail(sourceId) {
  var id = String(sourceId || "").trim().toLowerCase();
  if (!ID_PATTERN.test(id)) {
    throw new Error("HentaiHaven 作品編號無效");
  }
  var pageUrl = SITE + "/watch/" + id + "/";
  var html = fetchRaw(pageUrl);
  var titleMatch = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html) ||
    /<[^>]*class="[^"]*entry-title[^"]*"[^>]*>([\s\S]*?)<\//.exec(html);
  var title = titleMatch ? stripTags(titleMatch[1]) : "";
  if (!title) {
    title = metaContent(html, "og:title") || id;
  }
  var cover = metaContent(html, "og:image");
  var desc = metaContent(html, "og:description");
  var episodes = episodesOf(html, id, pageUrl);
  if (!episodes.length) {
    // Single-episode works may play straight from the watch page.
    episodes = [{ number: 1, url: pageUrl }];
  }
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
    tags: tagsOf(html),
    categoryName: "",
    onlineDate: "",
    totalEpisode: episodes.length,
    episodeCount: episodes.length
  };
  var chapters = episodes.map(function (episode) {
    return {
      id: host.chapterId(id, String(episode.number)),
      source: host.source,
      title: String(episode.number),
      currentEpisode: episode.number,
      pageUrl: episode.url,
      referer: pageUrl
    };
  });
  return { drama: drama, chapters: chapters };
}

function collectVideoUrls(value, out) {
  if (!value || typeof value !== "object") {
    return;
  }
  if (value["@type"] === "VideoObject" && typeof value.contentUrl === "string") {
    out.push(value.contentUrl);
  }
  if (Array.isArray(value)) {
    value.forEach(function (entry) { collectVideoUrls(entry, out); });
  }
  if (Array.isArray(value["@graph"])) {
    value["@graph"].forEach(function (entry) { collectVideoUrls(entry, out); });
  }
}

function hlsFromEpisodeHtml(html, episodeUrl) {
  var candidates = [];
  var pattern = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    try {
      collectVideoUrls(JSON.parse(match[1]), candidates);
    } catch (error) {}
  }
  for (var i = 0; i < candidates.length; i++) {
    var url = absoluteUrl(candidates[i], episodeUrl);
    if (/^https:\/\/[^\s#]+\.m3u8(?:\?[^\s#]*)?$/i.test(url)) {
      return url;
    }
  }
  // Fallback: first https .m3u8 anywhere on the player page.
  var scan = /https:\/\/[^\s"'<>\\]+\.m3u8(?:\?[^\s"'<>\\]*)?/gi;
  var found;
  while ((found = scan.exec(String(html || ""))) !== null) {
    return found[0];
  }
  return "";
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

function episodeNumberOfTask(task) {
  var chapter = (task && task.chapter) || {};
  var current = Number(chapter.currentEpisode);
  if (Number.isFinite(current) && current > 0) {
    return Math.floor(current);
  }
  var parts = String(chapter.id || "").split(":");
  var last = Number(parts[parts.length - 1]);
  return Number.isFinite(last) && last > 0 ? Math.floor(last) : 1;
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var episodeUrl = String(chapter.pageUrl || "");
  if (!/^https:\/\/hentaihaven\.xxx\/watch\/[a-z0-9-]+\/(?:episode-\d+\/?)?$/.test(episodeUrl)) {
    var sourceId = sourceIdOfTask(task);
    if (!sourceId) {
      throw new Error("HentaiHaven 播放信息無效，請刷新詳情");
    }
    var detailResult = detail(sourceId);
    var wanted = episodeNumberOfTask(task);
    var picked = null;
    detailResult.chapters.forEach(function (entry) {
      if (!picked && entry.currentEpisode === wanted) {
        picked = entry;
      }
    });
    if (!picked && detailResult.chapters.length) {
      picked = detailResult.chapters[0];
    }
    if (!picked) {
      throw new Error("HentaiHaven 播放线路暂不可用");
    }
    episodeUrl = picked.pageUrl;
  }
  var html = fetchRaw(episodeUrl, SITE + "/watch/");
  var streamUrl = hlsFromEpisodeHtml(html, episodeUrl);
  if (!streamUrl) {
    throw new Error("HentaiHaven 未返回可用的 HLS 播放源");
  }
  var media = host.prepareWebMedia({ url: streamUrl, referer: episodeUrl, quality: 720, label: "原画 · HLS" }, "HentaiHaven");
  var result = {
    url: media.url,
    referer: media.referer || episodeUrl,
    quality: media.quality || 720,
    label: media.label || "原画 · HLS"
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
// The site has no autocomplete endpoint; suggestions are matching
// titles from the top search hits (cached per query, fails soft
// with [] — it fires while typing and must never throw).
// Recommendations page through the trending (monthly) feed with
// the page number as cursor.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "hentaihaven:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var url = API + "?search=" + encodeURIComponent(keyword.slice(0, 100)) + "&per_page=" + PER_PAGE + "&page=1";
    var rows = apiRows(fetchJson(url));
    var needle = keyword.toLowerCase();
    var out = [];
    var seen = {};
    itemsFromRows(rows, "").forEach(function (item) {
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
  var url = API + "?per_page=" + PER_PAGE + "&page=" + current + "&trending_period=monthly";
  var rows = apiRows(fetchJson(url));
  var items = itemsFromRows(rows, "trending").filter(function (item) {
    return !exclude[item.id] && !exclude[item.sourceId];
  });
  var hasMore = rows.length >= PER_PAGE && items.length > 0;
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
    throw new Error("HentaiHaven 條目 ID 無效");
  }
  var cover = detail(sid).drama.cover;
  if (!cover) {
    throw new Error("HentaiHaven 封面暫不可用");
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
