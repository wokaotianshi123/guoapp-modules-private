// HQPorner (hqporner.com) module for Hopeapp.
// Public HTML pages (no login needed): listing cards on / (newest,
// paged as /hdporn/<n>), /top[/week|/month][/<n>] and
// /category/<slug>[/<n>]; search on /?q=<kw>&p=<n>; watch pages on
// /hdporn/<id>-<slug>.html (the bare /hdporn/<id>.html form serves
// the same page, so the numeric id is the source id).
// Playback: the watch page embeds a mydaddy.cc player
// (//mydaddy.cc/video/<embedId>/); the embed page declares MP4
// <source> entries (360p/720p/...) on *.bigcdn.cc plus a poster
// image. Media URLs are not gated by the manifest host list; only
// host.fetch is. No key material here — embed ids and media URLs
// are per-video page data, read at play time.
// The site has no sort control (a sort= query param is ignored),
// so filters() returns [].
// If Cloudflare ever fronts a request, fetchHtml throws
// CF_CHALLENGE so the app's browserFetch self-heal can offer
// in-app verification.
var SITE = "https://hqporner.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var ID_PATTERN = /^\d{1,15}$/;
var SLUG_PATTERN = /^(?=.*[a-z])[a-z0-9_-]{1,60}$/;
var EMBED_PATTERN = /\/\/mydaddy\.cc\/video\/([0-9a-z]+)\//i;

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

function absUrl(url) {
  var value = decodeHtml(url);
  if (!value) {
    return "";
  }
  if (value.indexOf("//") === 0) {
    return "https:" + value;
  }
  if (/^http:\/\//i.test(value)) {
    return "https://" + value.slice(7);
  }
  if (/^https:\/\//i.test(value)) {
    return value;
  }
  return SITE + (value.indexOf("/") === 0 ? value : "/" + value);
}

function checkChallenge(body) {
  var head = String(body || "").slice(0, 16384);
  if (head.indexOf("Just a moment") >= 0 ||
      head.indexOf("challenges.cloudflare.com") >= 0 ||
      head.indexOf("_cf_chl_opt") >= 0) {
    throw new Error("HQPorner CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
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
    throw new Error("HQPorner 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// Main feeds first (newest + the three top charts), then the site's
// categories (slugs and labels as shown on /categories/,
// live-captured 2026-12-03). Any other category slug still works
// through validCategory/catalogPage; only the listed ones get tabs.
var FEEDS = [
  { id: "new", name: "最新" },
  { id: "top", name: "熱門總榜" },
  { id: "week", name: "本週熱門" },
  { id: "month", name: "本月熱門" }
];

var CATEGORIES = [
  { id: "1080p-porn", name: "1080p" },
  { id: "4k-porn", name: "4K" },
  { id: "60fps-porn", name: "60FPS" },
  { id: "amateur", name: "Amateur" },
  { id: "anal-sex-hd", name: "Anal" },
  { id: "asian", name: "Asian" },
  { id: "babe", name: "Babe" },
  { id: "bdsm", name: "BDSM" },
  { id: "beach-porn", name: "Beach" },
  { id: "big-ass", name: "Big Ass" },
  { id: "big-dick", name: "Big Dick" },
  { id: "big-tits", name: "Big Tits" },
  { id: "bisexual", name: "Bisexual" },
  { id: "blonde", name: "Blonde" },
  { id: "blowjob", name: "Blowjob" },
  { id: "bondage", name: "Bondage" },
  { id: "brunette", name: "Brunette" },
  { id: "casting", name: "Casting" },
  { id: "creampie", name: "Creampie" },
  { id: "cumshot", name: "Cumshot" },
  { id: "deepthroat", name: "Deepthroat" },
  { id: "ebony", name: "Ebony" },
  { id: "fetish", name: "Fetish" },
  { id: "fingering", name: "Fingering" },
  { id: "fisting", name: "Fisting" },
  { id: "gangbang", name: "Gangbang" },
  { id: "group-sex", name: "Group Sex" },
  { id: "hairy-pussy", name: "Hairy Pussy" },
  { id: "handjob", name: "Handjob" },
  { id: "hentai", name: "Hentai" },
  { id: "interracial", name: "Interracial" },
  { id: "japanese-girls-porn", name: "Japanese" },
  { id: "latina", name: "Latina" },
  { id: "lesbian", name: "Lesbian" },
  { id: "long-hair", name: "Long Hair" },
  { id: "masturbation", name: "Masturbation" },
  { id: "mature", name: "Mature" },
  { id: "milf", name: "MILF" },
  { id: "moaning", name: "Moaning" },
  { id: "old-and-young", name: "Old & Young" },
  { id: "orgasm", name: "Orgasm" },
  { id: "orgy", name: "Orgy" },
  { id: "outdoor", name: "Outdoor" },
  { id: "pickup", name: "Pickup" },
  { id: "porn-massage", name: "Massage" },
  { id: "pov", name: "POV" },
  { id: "public", name: "Public" },
  { id: "pussy-licking", name: "Pussy Licking" },
  { id: "redhead", name: "Redhead" },
  { id: "russian", name: "Russian" },
  { id: "sex-parties", name: "Sex Party" },
  { id: "shaved-pussy", name: "Shaved Pussy" },
  { id: "shemale", name: "Shemale" },
  { id: "small-tits", name: "Small Tits" },
  { id: "squeezing-tits", name: "Squeezing Tits" },
  { id: "squirt", name: "Squirt" },
  { id: "stockings", name: "Stockings" },
  { id: "tattooed", name: "Tattooed" },
  { id: "teen-porn", name: "18-19" },
  { id: "threesome", name: "Threesome" },
  { id: "undressing", name: "Undressing" },
  { id: "uniforms", name: "Uniforms" },
  { id: "vibrator", name: "Vibrator" },
  { id: "vintage", name: "Vintage" }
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

// The site exposes no sort control on listing or search pages
// (verified live 2026-12-03: a sort= query param is ignored), so
// there are no filter groups to offer.
function filters(category) {
  return [];
}

function feedPath(category, page) {
  if (category === "new") {
    return page > 1 ? "/hdporn/" + page : "/";
  }
  if (category === "top") {
    return page > 1 ? "/top/" + page : "/top";
  }
  if (category === "week") {
    return page > 1 ? "/top/week/" + page : "/top/week";
  }
  return page > 1 ? "/top/month/" + page : "/top/month";
}

function nextLinkOf(category, page) {
  var next = page + 1;
  if (category === "new") {
    return "/hdporn/" + next + "\"";
  }
  if (category === "top") {
    return "/top/" + next + "\"";
  }
  if (category === "week") {
    return "/top/week/" + next + "\"";
  }
  if (category === "month") {
    return "/top/month/" + next + "\"";
  }
  return "/category/" + category + "/" + next + "\"";
}

function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var chunks = String(html || "").split("<section class=\"box feature\">");
  for (var i = 1; i < chunks.length; i++) {
    var chunk = chunks[i].slice(0, 8000);
    var linkMatch = /href="\/hdporn\/(\d{1,15})-([^"]+)\.html"/.exec(chunk);
    if (!linkMatch) {
      continue;
    }
    var sourceId = linkMatch[1];
    var titleMatch = /meta-data-title"><a[^>]*>([^<]+)<\/a>/.exec(chunk) ||
      new RegExp("id=\"cover_" + sourceId + "\"[^>]*alt=\"([^\"]+)\"").exec(chunk);
    var title = titleMatch ? decodeHtml(titleMatch[1]) : "";
    if (!title) {
      title = decodeHtml(linkMatch[2].replace(/---/g, " ").replace(/[_-]+/g, " "));
    }
    if (seen[sourceId] || !title || !safeTitle(title)) {
      continue;
    }
    seen[sourceId] = true;
    var coverMatch = new RegExp("id=\"cover_" + sourceId + "\" src=\"([^\"]+)\"").exec(chunk) ||
      /defaultImage\(["']([^"']+)["']/.exec(chunk);
    var cover = coverMatch ? absUrl(coverMatch[1]) : "";
    var durMatch = /fa-clock-o meta-data">(\d+\s*m(?:\s+\d+\s*s)?|\d+\s*s)</.exec(chunk);
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: durMatch ? durMatch[1].replace(/\s+/g, " ") : "",
      views: "",
      tags: [],
      categoryName: categoryName(category)
    });
  }
  return items;
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("HQPorner 没有分类 " + category);
  }
  var current = pageOf(page);
  var url;
  if (feedDef(category)) {
    url = SITE + feedPath(category, current);
  } else {
    url = SITE + "/category/" + category + (current > 1 ? "/" + current : "");
  }
  var html = fetchHtml(url);
  var items = cardsFromHtml(html, category);
  return { items: items, hasMore: items.length > 0 && html.indexOf(nextLinkOf(category, current)) >= 0 };
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var url = SITE + "/?q=" + encodeURIComponent(keyword) + (current > 1 ? "&p=" + current : "");
  var html = fetchHtml(url);
  var items = cardsFromHtml(html, "");
  return { items: items, hasMore: items.length > 0 && html.indexOf("&p=" + (current + 1)) >= 0 };
}

function titleOf(html) {
  var h1 = /<h1 class="main-h1"[^>]*>([\s\S]*?)<\/h1>/i.exec(String(html || ""));
  if (h1) {
    var text = stripTags(h1[1]);
    if (text) {
      return text;
    }
  }
  var title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(String(html || ""));
  if (title) {
    return stripTags(title[1]).replace(/\s*-\s*HQporner\.com\s*$/i, "");
  }
  return "";
}

function tagsOf(html) {
  var tags = [];
  var seen = {};
  function push(tag) {
    var value = decodeHtml(tag);
    if (value && !seen[value] && tags.length < 24) {
      seen[value] = true;
      tags.push(value);
    }
  }
  var catPattern = /href="\/category\/([a-z0-9-]+)" class="tag-link/g;
  var match;
  while ((match = catPattern.exec(String(html || ""))) !== null) {
    var def = categoryDef(match[1]);
    push(def ? def.name : match[1].replace(/-/g, " "));
  }
  var actPattern = /href="\/actress\/[^"]+" title="See all ([^"]+) videos"/g;
  while ((match = actPattern.exec(String(html || ""))) !== null) {
    push(match[1]);
  }
  return tags;
}

function embedIdOf(html) {
  var match = EMBED_PATTERN.exec(String(html || ""));
  return match ? match[1] : "";
}

function embedUrlOf(embedId) {
  return "https://mydaddy.cc/video/" + embedId + "/";
}

function posterOf(embedHtml) {
  var flat = String(embedHtml || "").replace(/\\"/g, "\"");
  var match = /poster="([^"]+)"/.exec(flat);
  return match ? absUrl(match[1]) : "";
}

function detail(sourceId) {
  var id = String(sourceId || "").trim();
  if (!ID_PATTERN.test(id)) {
    throw new Error("HQPorner 影片編號無效");
  }
  var pageUrl = SITE + "/hdporn/" + id + ".html";
  var html = fetchHtml(pageUrl);
  var title = titleOf(html);
  if (!title) {
    throw new Error("HQPorner 没有找到这一部影片");
  }
  var embedId = embedIdOf(html);
  if (!embedId) {
    throw new Error("HQPorner 这一部影片暂无可播放的线路");
  }
  // The watch page itself carries no cover for the video; the
  // embed page's poster is the cover. A failed poster fetch only
  // leaves the cover empty — playback resolves it again later.
  var cover = "";
  try {
    cover = posterOf(fetchHtml(embedUrlOf(embedId), pageUrl));
  } catch (error) {}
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
    tags: tagsOf(html),
    categoryName: "",
    onlineDate: "",
    totalEpisode: 1,
    episodeCount: 1
  };
  // 主演陣容（detail 合約可選欄 cast）：觀看頁的 /actress/ 連結
  // title="See all <name> videos" 帶演員名（無頭像）。
  var cast = [];
  var seenCast = {};
  var castPattern = /href="\/actress\/[^"]+" title="See all ([^"]+) videos"/g;
  var castMatch;
  while ((castMatch = castPattern.exec(html)) !== null && cast.length < 30) {
    var castName = decodeHtml(castMatch[1]);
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
  var pageMatch = /\/hdporn\/(\d{1,15})(?:-|\.html)/.exec(String(chapter.pageUrl || ""));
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

function resolveMedia(task) {
  var sourceId = sourceIdOfTask(task);
  if (!sourceId) {
    throw new Error("HQPorner 播放信息無效，請刷新詳情");
  }
  var pageUrl = SITE + "/hdporn/" + sourceId + ".html";
  var embedId = embedIdOf(fetchHtml(pageUrl));
  if (!embedId) {
    throw new Error("HQPorner 这一部影片暂无可播放的线路");
  }
  var embedUrl = embedUrlOf(embedId);
  var flat = fetchHtml(embedUrl, pageUrl).replace(/\\"/g, "\"");
  var options = [];
  var seen = {};
  var pattern = /<source\b([^>]*)>/gi;
  var match;
  while ((match = pattern.exec(flat)) !== null) {
    var tag = match[1];
    var srcMatch = /\bsrc="([^"]+)"/i.exec(tag);
    if (!srcMatch) {
      continue;
    }
    var url = absUrl(srcMatch[1]);
    if (!/^https:\/\/[^\s#]+\.mp4(?:\?[^\s#]*)?$/.test(url) || seen[url]) {
      continue;
    }
    var titleMatch = /\btitle="([^"]*)"/i.exec(tag);
    var heightMatch = (titleMatch ? titleMatch[1] : "").match(/(\d{3,4})/) || url.match(/\/(\d{3,4})\.mp4/);
    var quality = heightMatch ? parseInt(heightMatch[1], 10) : 0;
    if (!Number.isInteger(quality) || quality < 1 || quality > 4320) {
      continue;
    }
    seen[url] = true;
    options.push({ url: url, referer: embedUrl, quality: quality, label: quality + "P · MP4" });
  }
  options.sort(function (a, b) {
    return b.quality - a.quality;
  });
  if (!options.length) {
    throw new Error("HQPorner 未返回播放源");
  }
  // Fresh root object (never hang variants off options[0] itself, or
  // media.variants[0] === media and host serialization fails).
  var primary = options[0];
  var media = { url: primary.url, referer: primary.referer, quality: primary.quality, label: primary.label };
  media.variants = options.slice();
  return media;
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// Suggestions come from the site's own autocomplete phrase list
// (live_search/keywords.js on the asset CDN), filtered by
// substring and cached per query, failing soft with [] — it fires
// while typing and must never throw. Recommendations page through
// the top chart, or one category/feed when the genre names it.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;
var KEYWORDS_URL = "https://fastporndelivery.hqporner.com/new/live_search/keywords.js";

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "hqporner:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var body = fetchHtml(KEYWORDS_URL);
    var needle = keyword.toLowerCase();
    var out = [];
    var seen = {};
    var pattern = /"([^"]+)"/g;
    var match;
    while ((match = pattern.exec(body)) !== null && out.length < 8) {
      var text = decodeHtml(match[1]);
      var key = text.toLowerCase();
      if (text && key.indexOf(needle) >= 0 && !seen[key]) {
        seen[key] = true;
        out.push(text.length > 60 ? text.slice(0, 60) : text);
      }
    }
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
  var category = validCategory(genre) ? String(genre) : "top";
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
    throw new Error("HQPorner 條目 ID 無效");
  }
  return detail(sid).drama.cover;
}

function coverReferer(address) {
  // The asset CDN (fastporndelivery) and bigcdn poster hosts serve
  // images without a Referer (verified live 2026-12-03).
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
