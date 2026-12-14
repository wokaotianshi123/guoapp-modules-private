// SpankBang (spankbang.com) module for Hopeapp.
// Ported from the iDuanju hp-spankbang plugin logic (itself converted
// from Hentai-Park spankbang.js) to the Hopeapp contract.
// Public HTML pages only (no login): the home feed is the
// recommended/trending listing (page 1 on /, later pages under
// /trending_videos/<n>/); tag categories and search both live under
// /s/<keyword>/ with /<n>/ pagination. Cards are
// [data-testid="video-item"] anchors to /<code>/video/<slug> with an
// <img> cover (data-src/src) and alt/title text.
// Playback: the video page carries `var stream_data = {...}` with
// per-quality MP4 URL arrays ('240p'...'1080p','4k') on the sb-cd.com
// CDN; the first URL of each quality becomes a variant, the best
// quality at or below 720p is primary (same preference as the
// reference plugin). Media URLs are returned directly (media URLs
// are not gated by the manifest host list; only host.fetch is).
// Source ids are "<code>.<slug>" (the plugin's "<code>/<slug>" with
// the slash swapped for a dot, which the app id scope accepts).
// The site fronts datacenter IPs with Cloudflare and an age gate
// (#av-wrapper); fetchHtml throws CF_CHALLENGE on a Cloudflare
// interstitial, and listing/detail parsers throw the same when the
// age gate replaces the expected content, so the app's browserFetch
// self-heal (verifyUrl) can offer in-app verification.
// Sort path segments (/s/<kw>/newest/, /s/<kw>/popular/) follow the
// site's sort menu labels; they were not live-verified (the site
// blocks this build VM), everything else follows the plugin logic.
var SITE = "https://spankbang.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var ID_PATTERN = /^[a-z0-9]{1,12}\.[^/?#\\\s]{1,240}$/;
var TAG_PATTERN = /^[a-z0-9][a-z0-9-]{0,60}$/;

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
    throw new Error("SpankBang CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
}

function ageGateError() {
  return new Error("SpankBang CF_CHALLENGE：站點要求年齡確認，請完成驗證後重試");
}

function hasAgeGate(body) {
  return /\bid=["']av-wrapper["']/.test(String(body || ""));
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
    throw new Error("SpankBang 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// Main feed first, then popular tags (each is a /s/<tag>/ listing,
// the same leaves the plugin's category directory collects from
// /tags). Any other tag slug still works through
// validCategory/catalogPage; only the listed ones get tabs.
var TAGS = [
  { id: "amateur", name: "業餘" },
  { id: "anal", name: "肛交" },
  { id: "milf", name: "MILF" },
  { id: "lesbian", name: "女同" },
  { id: "japanese", name: "日本" },
  { id: "asian", name: "亞洲" },
  { id: "pov", name: "POV" },
  { id: "creampie", name: "中出" },
  { id: "threesome", name: "三人行" },
  { id: "blonde", name: "金髮" },
  { id: "brunette", name: "棕髮" },
  { id: "big-tits", name: "大胸" },
  { id: "big-ass", name: "大臀" },
  { id: "mature", name: "熟女" },
  { id: "ebony", name: "黑人" },
  { id: "latina", name: "拉丁" },
  { id: "hentai", name: "動畫" },
  { id: "massage", name: "按摩" },
  { id: "office", name: "辦公室" },
  { id: "cosplay", name: "角色扮演" },
  { id: "stockings", name: "絲襪" },
  { id: "homemade", name: "自拍" },
  { id: "wife", name: "人妻" },
  { id: "vr", name: "VR" }
];

function tagDef(category) {
  for (var i = 0; i < TAGS.length; i++) {
    if (TAGS[i].id === String(category)) {
      return TAGS[i];
    }
  }
  return null;
}

function validCategory(category) {
  var value = String(category === undefined || category === null ? "" : category);
  if (value === "recommended" || tagDef(value)) {
    return true;
  }
  return TAG_PATTERN.test(value);
}

function categories() {
  var out = [{ id: "recommended", name: "推薦" }];
  TAGS.forEach(function (t) {
    out.push({ id: t.id, name: t.name });
  });
  return out;
}

function categoryName(category) {
  if (String(category) === "recommended") {
    return "推薦";
  }
  var def = tagDef(category);
  return def ? def.name : "";
}

// The site's sort menu (Trending / New / Popular / Featured) is
// path-based on /s/ listings; newest/popular are offered, the
// default keeps the site's trending order. The recommended feed
// ignores sort (its pagination base is fixed).
var SORT_VALUES = ["newest", "popular"];

function filters(category) {
  if (category !== "" && category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  return [{
    id: "sort",
    name: "排序",
    options: [
      { id: "", name: "預設" },
      { id: "newest", name: "最新" },
      { id: "popular", name: "最受歡迎" }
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

// Plugin keyword encoding: lowercase, spaces as '+', each word
// percent-encoded.
function keywordPath(keyword) {
  return String(keyword || "").trim().toLowerCase().split(/\s+/).filter(Boolean).map(function (word) {
    return encodeURIComponent(word);
  }).join("+");
}

function listingUrl(keyword, page, sort) {
  if (keyword === null) {
    return page > 1 ? SITE + "/trending_videos/" + page + "/" : SITE + "/";
  }
  var url = SITE + "/s/" + keywordPath(keyword) + "/";
  if (sort) {
    url += sort + "/";
  }
  if (page > 1) {
    url += page + "/";
  }
  return url;
}

function sourceIdOf(code, slug) {
  return String(code).toLowerCase() + "." + String(slug);
}

function parseSourceId(sourceId) {
  var id = String(sourceId || "").trim();
  if (!ID_PATTERN.test(id)) {
    return null;
  }
  var split = id.indexOf(".");
  return { code: id.slice(0, split).toLowerCase(), slug: id.slice(split + 1) };
}

function workUrl(sourceId) {
  var parsed = parseSourceId(sourceId);
  if (!parsed) {
    return "";
  }
  return SITE + "/" + parsed.code + "/video/" + parsed.slug;
}

function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var chunks = String(html || "").split("data-testid=\"video-item\"");
  for (var i = 1; i < chunks.length; i++) {
    var chunk = chunks[i].slice(0, 6000);
    var linkMatch = /(?:https:\/\/spankbang\.com)?\/([a-z0-9]{1,12})\/video\/([^"/?#]+)/.exec(chunk);
    if (!linkMatch) {
      continue;
    }
    var sourceId = sourceIdOf(linkMatch[1], decodeHtml(linkMatch[2]));
    if (!ID_PATTERN.test(sourceId) || seen[sourceId]) {
      continue;
    }
    var imgMatch = /<img[^>]*\bdata-src="([^"]+)"/.exec(chunk) || /<img[^>]*\bsrc="([^"]+)"/.exec(chunk);
    var cover = imgMatch ? decodeHtml(imgMatch[1]) : "";
    var title = "";
    var altMatch = /<img[^>]*\balt="([^"]*)"/.exec(chunk);
    if (altMatch) {
      title = decodeHtml(altMatch[1]);
    }
    if (!title) {
      var titleMatch = /<a[^>]*\btitle="([^"]*)"/.exec(chunk);
      title = titleMatch ? decodeHtml(titleMatch[1]) : "";
    }
    if (!title) {
      var textMatch = /<a[^>]*href="[^"]*\/video\/[^"]*"[^>]*>([^<]{2,})<\/a>/.exec(chunk);
      title = textMatch ? decodeHtml(textMatch[1]) : "";
    }
    if (!title || !safeTitle(title)) {
      continue;
    }
    seen[sourceId] = true;
    var durMatch = /class="[^"]*(?:duration|time)[^"]*"[^>]*>([^<]+)</.exec(chunk);
    var viewsMatch = /class="[^"]*views[^"]*"[^>]*>([^<]+)</.exec(chunk);
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: durMatch ? decodeHtml(durMatch[1]) : "",
      views: viewsMatch ? decodeHtml(viewsMatch[1]) : "",
      tags: [],
      categoryName: categoryName(category)
    });
  }
  return items;
}

function maxPageOf(html, keyword, sort) {
  var max = 1;
  var pattern;
  if (keyword === null) {
    pattern = /\/trending_videos\/(\d+)\//g;
  } else {
    var base = "/s/" + keywordPath(keyword) + "/" + (sort ? sort + "/" : "");
    pattern = new RegExp(base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(\\d+)\\/", "g");
  }
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    var value = parseInt(match[1], 10);
    if (value > max) {
      max = value;
    }
  }
  return max;
}

function listingPage(keyword, page, sort, category) {
  var html = fetchHtml(listingUrl(keyword, page, sort));
  var items = cardsFromHtml(html, category);
  if (!items.length && hasAgeGate(html)) {
    throw ageGateError();
  }
  return { items: items, hasMore: items.length > 0 && page < maxPageOf(html, keyword, sort) };
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("SpankBang 没有分类 " + category);
  }
  var current = pageOf(page);
  if (String(category) === "recommended") {
    return listingPage(null, current, "", category);
  }
  var keyword = String(category).replace(/-/g, " ");
  return listingPage(keyword, current, filterSort(filters), category);
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  return listingPage(keyword, pageOf(page), filterSort(filters), "");
}

function detail(sourceId) {
  var id = String(sourceId || "").trim();
  var pageUrl = workUrl(id);
  if (!pageUrl) {
    throw new Error("SpankBang 影片編號無效");
  }
  var html = fetchHtml(pageUrl);
  var titleMatch = /<h1[^>]*>([^<]+)<\/h1>/.exec(html);
  var title = titleMatch ? decodeHtml(titleMatch[1]) : "";
  if (!title) {
    if (hasAgeGate(html)) {
      throw ageGateError();
    }
    throw new Error("SpankBang 没有找到这一部影片");
  }
  var cover = "";
  var coverMatch = /id="player_cover_img"[^>]*\bsrc="([^"]+)"/.exec(html) ||
    /<img[^>]*id="player_cover_img"[^>]*\bsrc="([^"]+)"/.exec(html) ||
    /<meta[^>]*property="og:image"[^>]*content="([^"]+)"/.exec(html);
  if (coverMatch) {
    cover = decodeHtml(coverMatch[1]);
  }
  var tags = [];
  var seenTag = {};
  var tagPattern = /<a[^>]*href="\/s\/([a-z0-9][a-z0-9+_%-]{0,80})\/"[^>]*>([^<]+)<\/a>/gi;
  var tagMatch;
  while ((tagMatch = tagPattern.exec(html)) !== null) {
    var tag = decodeHtml(tagMatch[2]);
    if (tag && !seenTag[tag] && tags.length < 24) {
      seenTag[tag] = true;
      tags.push(tag);
    }
  }
  var descMatch = /<meta[^>]*property="og:description"[^>]*content="([^"]*)"/.exec(html) ||
    /<meta[^>]*name="description"[^>]*content="([^"]*)"/.exec(html);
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
  var pageUrl = String(chapter.pageUrl || "");
  var match = /\/([a-z0-9]{1,12})\/video\/([^"/?#]+)/.exec(pageUrl);
  if (match) {
    var fromUrl = sourceIdOf(match[1], decodeHtml(match[2]));
    if (ID_PATTERN.test(fromUrl)) {
      return fromUrl;
    }
  }
  return "";
}

// Plugin logic: the page's `var stream_data = {...};` block maps
// quality keys ('240p'...'1080p','4k') to MP4 URL arrays; the first
// URL of each quality is used. Never eval remote code — regex only.
function streamOptions(html, referer) {
  var text = String(html || "");
  var start = text.indexOf("var stream_data");
  if (start < 0) {
    return [];
  }
  var end = text.indexOf("};", start);
  if (end < start || end - start > 256 * 1024) {
    return [];
  }
  var data = text.slice(start, end + 2);
  var options = [];
  var seen = {};
  var pattern = /['"](\d+p|4k)['"]\s*:\s*\[([^\]]*)\]/g;
  var match;
  while ((match = pattern.exec(data)) !== null) {
    var quality = match[1] === "4k" ? 2160 : parseInt(match[1], 10);
    var urlMatch = /['"]([^'"]+)['"]/.exec(match[2]);
    if (!urlMatch) {
      continue;
    }
    var url = decodeHtml(urlMatch[1]);
    if (!/^https:\/\/[^\s#]+\.mp4(?:\?[^\s#]*)?$/.test(url) || seen[url]) {
      continue;
    }
    seen[url] = true;
    options.push({
      url: url,
      referer: referer,
      quality: quality,
      label: (quality === 2160 ? "4K" : quality + "p") + " · MP4"
    });
  }
  options.sort(function (a, b) {
    return b.quality - a.quality;
  });
  return options;
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var sourceId = sourceIdOfTask(task);
  if (!sourceId) {
    throw new Error("SpankBang 播放信息無效，請刷新詳情");
  }
  var pageUrl = String(chapter.pageUrl || "") || workUrl(sourceId);
  var html = fetchHtml(pageUrl, SITE + "/");
  var options = streamOptions(html, pageUrl);
  if (!options.length) {
    if (hasAgeGate(html)) {
      throw ageGateError();
    }
    throw new Error("SpankBang 未返回可用的 MP4 播放源");
  }
  // Plugin preference: best quality at or below 720p, else the
  // smallest available.
  var primary = null;
  options.forEach(function (option) {
    if (!primary && option.quality <= 720) {
      primary = option;
    }
  });
  if (!primary) {
    primary = options[options.length - 1];
  }
  // Fresh root object (never hang variants off an option itself, or
  // media.variants[0] === media and host serialization fails).
  var media = { url: primary.url, referer: primary.referer, quality: primary.quality, label: primary.label };
  media.variants = options.slice();
  return media;
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// The site has predictive search but no documented endpoint the
// plugin uses; suggestions derive terms from the top search hits'
// titles (cached per query, fails soft with [] — it fires while
// typing and must never throw). recommendations is the home feed,
// optionally narrowed to one tag category.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "spankbang:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var result = listingPage(keyword, 1, "", "");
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
  var genreText = String(genre === undefined || genre === null ? "" : genre).trim();
  var result;
  if (genreText && genreText !== "recommended" && validCategory(genreText)) {
    result = listingPage(genreText.replace(/-/g, " "), page, "", genreText);
  } else {
    result = listingPage(null, page, "", "recommended");
  }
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
    throw new Error("SpankBang 條目 ID 無效");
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
