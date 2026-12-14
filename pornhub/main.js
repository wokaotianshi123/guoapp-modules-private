// Pornhub (www.pornhub.com) module for Hopeapp.
// Ported from the iDuanju bundled Pornhub plugin logic to the
// Hopeapp contract. Public HTML pages only (no login): listings
// and search are server-rendered cards keyed by data-video-vkey
// (the viewkey); categories are numeric site ids (c=<id> from the
// /categories page, live-verified 2026-12-03). Playback: the
// watch page embeds "mediaDefinitions" with per-quality HLS
// master playlists (240p-1080p) on phncdn — read at play time,
// no key material here. Stream URLs are signed per page view;
// resolveMedia runs on the user's device, so the returned URLs
// are bound to that device. The site is marked 需代理 in the
// reference subscription; this build VM's egress reached it
// directly (HTTP 200), and HK user devices may work direct too.
// If Cloudflare ever fronts a request, fetchHtml throws
// CF_CHALLENGE so the app's browserFetch self-heal can offer
// in-app verification.
var SITE = "https://www.pornhub.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var VKEY_PATTERN = /^[a-z0-9]{5,24}$/i;
var NUMERIC_CATEGORY = /^\d{1,4}$/;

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
    throw new Error("Pornhub CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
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
    throw new Error("Pornhub 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function validId(value) {
  var id = String(value === undefined || value === null ? "" : value).trim();
  return VKEY_PATTERN.test(id) ? id : "";
}

function formatDuration(value) {
  var seconds = Math.floor(Number(value));
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "";
  }
  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }
  if (seconds >= 3600) {
    return Math.floor(seconds / 3600) + ":" + pad(Math.floor(seconds / 60) % 60) + ":" + pad(seconds % 60);
  }
  return Math.floor(seconds / 60) + ":" + pad(seconds % 60);
}

// Sort presets first (the reference plugin's four feeds), then the
// site's main categories. Category ids are the site's numeric c=
// ids from the live /categories page; any other numeric id still
// works through validCategory/catalogPage.
var FEEDS = [
  { id: "hot", name: "熱門", order: "ht" },
  { id: "newest", name: "最新", order: "mr" },
  { id: "most-viewed", name: "最多觀看", order: "mv" },
  { id: "top-rated", name: "好評", order: "tr" }
];

var CATEGORIES = [
  { id: "amateur", name: "業餘", c: 3 },
  { id: "anal", name: "肛交", c: 35 },
  { id: "asian", name: "亞洲", c: 1 },
  { id: "japanese", name: "日本", c: 111 },
  { id: "korean", name: "韓國", c: 103 },
  { id: "milf", name: "MILF", c: 29 },
  { id: "mature", name: "熟女", c: 28 },
  { id: "lesbian", name: "女同", c: 27 },
  { id: "threesome", name: "三人行", c: 65 },
  { id: "creampie", name: "中出", c: 15 },
  { id: "pov", name: "POV", c: 41 },
  { id: "big-tits", name: "大胸", c: 8 },
  { id: "big-ass", name: "大臀", c: 4 },
  { id: "blonde", name: "金髮", c: 9 },
  { id: "brunette", name: "棕髮", c: 11 },
  { id: "ebony", name: "黑人", c: 17 },
  { id: "latina", name: "拉丁", c: 26 },
  { id: "interracial", name: "跨種族", c: 25 },
  { id: "hardcore", name: "硬核", c: 21 },
  { id: "massage", name: "按摩", c: 78 },
  { id: "cosplay", name: "角色扮演", c: 241 },
  { id: "cartoon", name: "動畫", c: 86 },
  { id: "gangbang", name: "群交", c: 80 },
  { id: "compilation", name: "合集", c: 57 },
  { id: "public", name: "公開", c: 24 },
  { id: "webcam", name: "直播", c: 61 },
  { id: "solo-female", name: "單人女", c: 492 },
  { id: "verified-amateurs", name: "認證業餘", c: 138 }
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
  return NUMERIC_CATEGORY.test(value);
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

// Live-verified filter params: o= sort (ht hot, mr most recent,
// mv most viewed, tr top rated, lg longest) and t= period for
// mv/tr (w week, m month, y year). The site's duration params
// (min_duration/max_duration) had no effect in live tests, so no
// duration filter is offered.
var SORT_VALUES = ["ht", "mr", "mv", "tr", "lg"];
var PERIOD_VALUES = ["w", "m", "y"];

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
        { id: "ht", name: "熱門" },
        { id: "mr", name: "最新" },
        { id: "mv", name: "最多觀看" },
        { id: "tr", name: "好評" },
        { id: "lg", name: "最長" }
      ]
    },
    {
      id: "period",
      name: "時段",
      options: [
        { id: "", name: "全部時間" },
        { id: "w", name: "本週" },
        { id: "m", name: "本月" },
        { id: "y", name: "本年" }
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
  return allowed.indexOf(text) >= 0 ? text : "";
}

function listingUrl(category, page, filters) {
  var feed = feedDef(category);
  var def = categoryDef(category);
  var sort = filterPick(filters, "sort", SORT_VALUES);
  var period = filterPick(filters, "period", PERIOD_VALUES);
  var parts = [];
  if (def) {
    parts.push("c=" + def.c);
  } else if (!feed && NUMERIC_CATEGORY.test(String(category))) {
    parts.push("c=" + String(category));
  }
  parts.push("o=" + (sort || (feed ? feed.order : "ht")));
  if (period) {
    parts.push("t=" + period);
  }
  if (page > 1) {
    parts.push("page=" + page);
  }
  return SITE + "/video?" + parts.join("&");
}

function searchUrl(keyword, page, filters) {
  var sort = filterPick(filters, "sort", SORT_VALUES);
  var period = filterPick(filters, "period", PERIOD_VALUES);
  var parts = ["search=" + encodeURIComponent(keyword)];
  if (sort) {
    parts.push("o=" + sort);
  }
  if (period) {
    parts.push("t=" + period);
  }
  if (page > 1) {
    parts.push("page=" + page);
  }
  return SITE + "/video/search?" + parts.join("&");
}

function cardCover(card) {
  var imgMatch = /<img\b[^>]*videoThumb[^>]*>/i.exec(card) || /<img\b[^>]*>/i.exec(card);
  if (imgMatch) {
    var tag = imgMatch[0];
    var attrs = ["src", "data-image", "data-mediumthumb", "data-src", "data-thumb_url"];
    for (var i = 0; i < attrs.length; i++) {
      var m = new RegExp("\\s" + attrs[i] + "=\"(https://[^\"]+)\"", "i").exec(tag);
      if (m && m[1].indexOf("blank.gif") < 0) {
        return decodeHtml(m[1]);
      }
    }
  }
  var fallback = /data-mediumthumb="(https:\/\/[^"]+)"/i.exec(card);
  return fallback ? decodeHtml(fallback[1]) : "";
}

function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var chunks = String(html || "").split('data-video-vkey="').slice(1);
  for (var i = 0; i < chunks.length; i++) {
    var keyMatch = /^([a-z0-9]+)"/i.exec(chunks[i]);
    if (!keyMatch) {
      continue;
    }
    var sourceId = validId(keyMatch[1]);
    if (!sourceId || seen[sourceId]) {
      continue;
    }
    var card = chunks[i].slice(0, 6000);
    var thumbTag = (/<img\b[^>]*videoThumb[^>]*>/i.exec(card) || [])[0] || "";
    var titleMatch = /\salt="([^"]+)"/i.exec(thumbTag) || /\stitle="([^"]+)"/i.exec(card);
    var title = titleMatch ? decodeHtml(titleMatch[1]) : "";
    if (!title || !safeTitle(title)) {
      continue;
    }
    seen[sourceId] = true;
    var durMatch = /<var class="duration">([0-9:]+)<\/var>/i.exec(card) ||
      /<span class="time">([0-9:]+)<\/span>/i.exec(card);
    var cover = cardCover(card);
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
      tags: [],
      categoryName: categoryName(category)
    });
  }
  return items;
}

function listResult(html, page, category) {
  var items = cardsFromHtml(html, category);
  var hasMore = items.length > 0 && String(html || "").indexOf("page=" + (page + 1)) >= 0;
  return { items: items, hasMore: hasMore };
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("Pornhub 没有分类 " + category);
  }
  var current = pageOf(page);
  return listResult(fetchHtml(listingUrl(category, current, filters)), current, category);
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  return listResult(fetchHtml(searchUrl(keyword, current, filters)), current, "");
}

function detail(sourceId) {
  var id = validId(sourceId);
  if (!id) {
    throw new Error("Pornhub 影片編號無效");
  }
  var pageUrl = SITE + "/view_video.php?viewkey=" + encodeURIComponent(id);
  var html = fetchHtml(pageUrl);
  var titleMatch = /property="og:title"[^>]*content="([^"]+)"/i.exec(html);
  var title = titleMatch ? decodeHtml(titleMatch[1]) : "";
  if (!title) {
    throw new Error("Pornhub 没有找到這一條影片");
  }
  var coverMatch = /property="og:image"[^>]*content="([^"]+)"/i.exec(html);
  var cover = coverMatch ? decodeHtml(coverMatch[1]) : "";
  var tags = [];
  var seenTag = {};
  var tagPattern = /href="\/video\/search\?search=([^"&]+)"/gi;
  var tagMatch;
  while ((tagMatch = tagPattern.exec(html)) !== null && tags.length < 24) {
    var tag = decodeHtml(tagMatch[1].replace(/\+/g, " "));
    try {
      tag = decodeURIComponent(tag);
    } catch (error) {}
    if (tag && !seenTag[tag.toLowerCase()]) {
      seenTag[tag.toLowerCase()] = true;
      tags.push(tag);
    }
  }
  var lines = [];
  var durMatch = /property="video:duration"[^>]*content="(\d+)"/i.exec(html);
  var duration = durMatch ? formatDuration(Number(durMatch[1])) : "";
  if (duration) {
    lines.push("時長：" + duration);
  }
  if (tags.length) {
    lines.push("標籤：" + tags.join("、"));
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
    tags: tags,
    categoryName: "",
    onlineDate: "",
    totalEpisode: 1,
    episodeCount: 1
  };
  // 主演陣容（detail 合約可選欄 cast）：觀看頁 pornstarsWrapper 內的
  // pstar-list-btn 連結同時帶頭像 img 與演員名。
  var cast = [];
  var seenCast = {};
  var castPattern = /<a[^>]*class="[^"]*pstar-list-btn[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;
  var castMatch;
  while ((castMatch = castPattern.exec(html)) !== null && cast.length < 30) {
    var castName = decodeHtml(castMatch[1].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
    if (!castName || seenCast[castName.toLowerCase()]) {
      continue;
    }
    seenCast[castName.toLowerCase()] = true;
    var member = { name: castName };
    var avatarMatch = /<img[^>]*\bsrc="([^"]+)"/i.exec(castMatch[1]);
    var avatar = avatarMatch ? decodeHtml(avatarMatch[1]) : "";
    if (/^https?:\/\//i.test(avatar)) {
      member.avatar = avatar;
    }
    cast.push(member);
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

// Extract a balanced JSON array following a marker (the watch
// page's "mediaDefinitions" value). Regex-free scan so nested
// brackets inside strings do not end the array early.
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
  var depth = 0;
  var inStr = false;
  var esc = false;
  for (var i = open; i < text.length; i++) {
    var c = text[i];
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

function sourceIdOfTask(task) {
  var dramaId = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  if (dramaId.indexOf(prefix) === 0) {
    var sid = validId(dramaId.slice(prefix.length));
    if (sid) {
      return sid;
    }
  }
  var chapter = (task && task.chapter) || {};
  var pageUrl = String(chapter.pageUrl || "");
  var urlMatch = /viewkey=([a-z0-9]+)/i.exec(pageUrl);
  if (urlMatch && validId(urlMatch[1])) {
    return validId(urlMatch[1]);
  }
  var parts = String(chapter.id || "").split(":");
  for (var i = 0; i < parts.length; i++) {
    if (validId(parts[i])) {
      return validId(parts[i]);
    }
  }
  return "";
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var sourceId = sourceIdOfTask(task);
  if (!sourceId) {
    throw new Error("Pornhub 播放信息無效，請刷新詳情");
  }
  var pageUrl = String(chapter.pageUrl || "") ||
    (SITE + "/view_video.php?viewkey=" + encodeURIComponent(sourceId));
  var html = fetchHtml(pageUrl, SITE + "/");
  var raw = balancedArray('"mediaDefinitions"', html);
  if (!raw) {
    throw new Error("Pornhub 頁面裡沒有播放源（可能需要驗證或地區受限）");
  }
  var definitions;
  try {
    definitions = JSON.parse(raw);
  } catch (error) {
    throw new Error("Pornhub 播放數據解析失敗");
  }
  var referer = pageUrl;
  var options = [];
  var seen = {};
  (Array.isArray(definitions) ? definitions : []).forEach(function (d) {
    if (!d || d.format !== "hls" || !d.videoUrl) {
      return;
    }
    var url = decodeHtml(String(d.videoUrl));
    if (!/^https:\/\//.test(url) || seen[url]) {
      return;
    }
    seen[url] = true;
    var quality = Number(d.height) || parseInt(String(d.quality || ""), 10) || 0;
    options.push({
      url: url,
      referer: referer,
      quality: quality,
      label: (quality > 0 ? quality + "p · " : "") + "HLS"
    });
  });
  options.sort(function (a, b) {
    return b.quality - a.quality;
  });
  if (!options.length) {
    throw new Error("Pornhub 頁面裡沒有 HLS 播放源");
  }
  // Fresh root object (never hang variants off an option itself, or
  // media.variants[0] === media and host serialization fails).
  var primary = options[0];
  var media = { url: primary.url, referer: primary.referer, quality: primary.quality, label: primary.label };
  media.variants = options.slice();
  return media;
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// The site has predictive search but no documented endpoint the
// reference plugin uses; suggestions derive terms from the top
// search hits' titles (cached per query, fails soft with [] — it
// fires while typing and must never throw). recommendations is
// the hot feed, optionally narrowed to one category.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "pornhub:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var result = listResult(fetchHtml(searchUrl(keyword, 1, null)), 1, "");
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
    category = "hot";
  }
  var result = listResult(fetchHtml(listingUrl(category, page, null)), page, category);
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
  var sid = validId(extSourceIdOf(drama, id));
  if (!sid) {
    throw new Error("Pornhub 條目 ID 無效");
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
    var sid = validId(extSourceIdOf(drama, id));
    if (!sid) {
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
