// XVideos (www.xvideos.com) module for Hopeapp.
// Ported from the iDuanju xvideos plugin logic to the Hopeapp
// contract. Public HTML pages only (no login): listings are
// thumb-block cards linking to /video.<code>/<slug>; the video
// page carries html5player.setVideo* calls with the HLS master
// and MP4 URLs plus a schema.org VideoObject JSON-LD block.
// Categories: the newest feed (/ + /new/<n>), last month's best
// (/best/<YYYY-MM>), the Gay (/gay) and Trans (/trans) sections
// and the site's main /c/<Name>-<id> genre categories (the
// "Teen" genre tab is deliberately left out). Pagination on
// every listing is 0-based in the URL (page 2 is /1).
// Filters (sort / date / duration / quality) exist only on the
// search endpoint (/?k=...&sort=&datef=&durf=&quality=&p=) —
// verified live that /c/, /new/ and /tags/ listings ignore
// them — so filters() declares them for the empty (search)
// category only and catalogPage ignores filter picks.
// Search suggestions use the site's own /search-suggest/<q>
// JSON endpoint. Playback: HLS master first, then its
// per-resolution renditions, then the page's MP4 URLs (High and
// Low are often the same file and are deduped). Stream URLs
// carry per-video tokens read at play time; resolveMedia runs
// on the user's device. No key material here.
// If Cloudflare ever fronts a request, fetchHtml throws
// CF_CHALLENGE so the failure is plain to see.
var SITE = "https://www.xvideos.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var ID_PATTERN = /^[a-z0-9]{1,20}\.[^/?#\s]{1,240}$/;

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
  value = value.replace(/&nbsp;/g, " ").replace(/\\\//g, "/").replace(/&excl;/g, "!");
  value = value.replace(/&#(\d+);/g, function (match, code) {
    var n = parseInt(code, 10);
    return n > 0 && n < 65536 ? String.fromCharCode(n) : match;
  });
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
    throw new Error("XVideos CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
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
    throw new Error("XVideos 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function fetchJson(url, referer) {
  var body = fetchHtml(url, referer);
  try {
    return JSON.parse(body);
  } catch (error) {
    throw new Error("XVideos 返回了無效的數據");
  }
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function lastMonth() {
  var d = new Date();
  d.setUTCMonth(d.getUTCMonth() - 1);
  var m = String(d.getUTCMonth() + 1).padStart(2, "0");
  return d.getUTCFullYear() + "-" + m;
}

// Feeds first, then the site's main genre categories (the /c/
// menu; "Teen" left out on purpose). Genre defs carry the
// /c/<Name>-<id> path segment; pagination appends /<page-1>.
var FEEDS = [
  { id: "new", name: "最新" },
  { id: "best", name: "上月最佳" },
  { id: "gay", name: "Gay" },
  { id: "trans", name: "Trans" }
];

var GENRES = [
  { id: "ai", name: "AI", path: "AI-239" },
  { id: "amateur", name: "業餘", path: "Amateur-65" },
  { id: "anal", name: "肛交", path: "Anal-12" },
  { id: "arab", name: "阿拉伯", path: "Arab-159" },
  { id: "asian", name: "亞洲", path: "Asian_Woman-32" },
  { id: "asmr", name: "ASMR", path: "ASMR-229" },
  { id: "ass", name: "臀部", path: "Ass-14" },
  { id: "bbw", name: "BBW", path: "bbw-51" },
  { id: "bi", name: "雙性戀", path: "Bi_Sexual-62" },
  { id: "big-ass", name: "大臀", path: "Big_Ass-24" },
  { id: "big-cock", name: "大屌", path: "Big_Cock-34" },
  { id: "big-tits", name: "大胸", path: "Big_Tits-23" },
  { id: "black", name: "黑人", path: "Black_Woman-30" },
  { id: "blonde", name: "金髮", path: "Blonde-20" },
  { id: "blowjob", name: "口交", path: "Blowjob-15" },
  { id: "brunette", name: "棕髮", path: "Brunette-25" },
  { id: "cam", name: "主播錄播", path: "Cam_Porn-58" },
  { id: "creampie", name: "中出", path: "Creampie-40" },
  { id: "cuckold", name: "NTR", path: "Cuckold-237" },
  { id: "cumshot", name: "射精", path: "Cumshot-18" },
  { id: "femdom", name: "女王", path: "Femdom-235" },
  { id: "fisting", name: "拳交", path: "Fisting-165" },
  { id: "family", name: "家庭", path: "Fucked_Up_Family-81" },
  { id: "gangbang", name: "群交", path: "Gangbang-69" },
  { id: "gapes", name: "擴張", path: "Gapes-167" },
  { id: "indian", name: "印度", path: "Indian-89" },
  { id: "interracial", name: "跨種族", path: "Interracial-27" },
  { id: "latina", name: "拉丁", path: "Latina-16" },
  { id: "lesbian", name: "女同", path: "Lesbian-26" },
  { id: "lingerie", name: "內衣", path: "Lingerie-83" },
  { id: "mature", name: "熟女", path: "Mature-38" },
  { id: "milf", name: "MILF", path: "Milf-19" },
  { id: "oiled", name: "油光", path: "Oiled-22" },
  { id: "redhead", name: "紅髮", path: "Redhead-31" },
  { id: "solo", name: "單人", path: "Solo_and_Masturbation-33" },
  { id: "squirting", name: "潮吹", path: "Squirting-56" },
  { id: "stockings", name: "絲襪", path: "Stockings-28" }
];

function feedDef(category) {
  for (var i = 0; i < FEEDS.length; i++) {
    if (FEEDS[i].id === String(category)) {
      return FEEDS[i];
    }
  }
  return null;
}

function genreDef(category) {
  for (var i = 0; i < GENRES.length; i++) {
    if (GENRES[i].id === String(category)) {
      return GENRES[i];
    }
  }
  return null;
}

function validCategory(category) {
  var value = String(category === undefined || category === null ? "" : category);
  return feedDef(value) !== null || genreDef(value) !== null;
}

function categories() {
  return FEEDS.concat(GENRES).map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function categoryName(category) {
  var def = feedDef(category) || genreDef(category);
  return def ? def.name : "";
}

// Search-only filter groups (the site's search filter menu).
// Values are the site's own query-param enums.
var SORT_VALUES = ["relevance", "uploaddate", "rating", "length", "views", "random"];
var DATE_VALUES = ["all", "today", "week", "month", "3month", "6month"];
var DURATION_VALUES = ["allduration", "1-3min", "3-10min", "10min_more", "10-20min", "20min_more"];
var QUALITY_VALUES = ["all", "hd", "1080P"];

function filters(category) {
  // Listing pages (/c/, /new/, /best/, /gay, /trans) have no
  // filter support on the site; only search does. The app asks
  // with the empty category for search filters.
  if (category !== "" && category !== undefined && category !== null) {
    return [];
  }
  return [
    {
      id: "sort",
      name: "排序",
      options: [
        { id: "", name: "預設" },
        { id: "relevance", name: "最相關" },
        { id: "uploaddate", name: "最新上傳" },
        { id: "rating", name: "評分" },
        { id: "length", name: "時長" },
        { id: "views", name: "最多觀看" },
        { id: "random", name: "隨機" }
      ]
    },
    {
      id: "date",
      name: "日期",
      options: [
        { id: "", name: "預設" },
        { id: "all", name: "任何時間" },
        { id: "today", name: "最近3天" },
        { id: "week", name: "本週" },
        { id: "month", name: "本月" },
        { id: "3month", name: "最近3個月" },
        { id: "6month", name: "最近6個月" }
      ]
    },
    {
      id: "duration",
      name: "時長",
      options: [
        { id: "", name: "預設" },
        { id: "allduration", name: "全部" },
        { id: "1-3min", name: "1-3分鐘" },
        { id: "3-10min", name: "3-10分鐘" },
        { id: "10min_more", name: "10分鐘以上" },
        { id: "10-20min", name: "10-20分鐘" },
        { id: "20min_more", name: "20分鐘以上" }
      ]
    },
    {
      id: "quality",
      name: "畫質",
      options: [
        { id: "", name: "預設" },
        { id: "all", name: "全部" },
        { id: "hd", name: "720P+" },
        { id: "1080P", name: "1080P+" }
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

function listingUrl(category, page) {
  var p0 = Math.max(0, page - 1);
  var id = String(category);
  if (id === "new") {
    return page > 1 ? SITE + "/new/" + p0 : SITE + "/";
  }
  if (id === "best") {
    var base = SITE + "/best/" + lastMonth();
    return page > 1 ? base + "/" + p0 : base;
  }
  if (id === "gay") {
    return page > 1 ? SITE + "/gay/" + p0 : SITE + "/gay";
  }
  if (id === "trans") {
    return page > 1 ? SITE + "/trans/" + p0 : SITE + "/trans";
  }
  var def = genreDef(id);
  var url = SITE + "/c/" + def.path;
  return page > 1 ? url + "/" + p0 : url;
}

function searchUrl(query, page, filters) {
  var url = SITE + "/?k=" + encodeURIComponent(query);
  var sort = filterPick(filters, "sort", SORT_VALUES);
  var date = filterPick(filters, "date", DATE_VALUES);
  var duration = filterPick(filters, "duration", DURATION_VALUES);
  var quality = filterPick(filters, "quality", QUALITY_VALUES);
  if (sort) {
    url += "&sort=" + sort;
  }
  if (date) {
    url += "&datef=" + date;
  }
  if (duration) {
    url += "&durf=" + duration;
  }
  if (quality) {
    url += "&quality=" + quality;
  }
  if (page > 1) {
    url += "&p=" + (page - 1);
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
  return SITE + "/video." + parsed.code + "/" + parsed.slug;
}

// Listing links come in several shapes (/video.<code>/<slug>,
// /video.<code>/<channel>/0/<slug>, /video.<code>/home-gay/...);
// the slug is always the last path segment and the canonical
// /video.<code>/<slug> URL serves the video page.
function slugOfPath(rest) {
  var clean = String(rest || "").split("?")[0].split("#")[0].replace(/\/+$/, "");
  var parts = clean.split("/");
  return decodeHtml(parts[parts.length - 1] || "");
}

function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var chunks = String(html || "").split("thumb-block");
  for (var i = 1; i < chunks.length; i++) {
    var chunk = chunks[i].slice(0, 5000);
    var linkMatch = /href="\/video[.-]([a-z0-9]+)\/([^"]*)"/i.exec(chunk);
    if (!linkMatch) {
      continue;
    }
    var sourceId = sourceIdOf(linkMatch[1], slugOfPath(linkMatch[2]));
    if (!ID_PATTERN.test(sourceId) || seen[sourceId]) {
      continue;
    }
    var titleMatch = /<p class="title">\s*<a[^>]*\btitle="([^"]+)"/i.exec(chunk) ||
      /<a[^>]*href="\/video[.-][a-z0-9]+\/[^"]*"[^>]*\btitle="([^"]+)"/i.exec(chunk) ||
      /<img[^>]*\balt="([^"]+)"/i.exec(chunk);
    var title = titleMatch ? decodeHtml(titleMatch[1]) : "";
    if (!title || !safeTitle(title)) {
      continue;
    }
    seen[sourceId] = true;
    var coverMatch = /\bdata-src="(https:\/\/[^"]+\.jpg[^"]*)"/i.exec(chunk);
    var cover = coverMatch ? decodeHtml(coverMatch[1]) : "";
    var durMatch = /class="duration">([^<]+)</i.exec(chunk);
    var viewsMatch = /([\d.,]+[kKmM]?)\s*<span[^>]*>Views</i.exec(chunk);
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: durMatch ? stripTags(durMatch[1]) : "",
      views: viewsMatch ? viewsMatch[1] : "",
      tags: [],
      categoryName: categoryName(category)
    });
  }
  return items;
}

function hasNextPage(html) {
  return /next-page/.test(String(html || ""));
}

function listingPage(url, category) {
  var html = fetchHtml(url);
  var items = cardsFromHtml(html, category);
  return { items: items, hasMore: items.length > 0 && hasNextPage(html) };
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("XVideos 没有分类 " + category);
  }
  // Listing pages do not support the search filters on the
  // site, so filter picks are ignored here by design.
  return listingPage(listingUrl(category, pageOf(page)), category);
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  return listingPage(searchUrl(keyword, pageOf(page), filters), "");
}

function h5playerValue(html, fn) {
  var match = new RegExp("html5player\\." + fn + "\\('([^']*)'\\)").exec(String(html || ""));
  return match ? decodeHtml(match[1]) : "";
}

function jsonLdOf(html) {
  var match = /application\/ld\+json">([\s\S]*?)<\/script>/i.exec(String(html || ""));
  if (!match) {
    return null;
  }
  try {
    return JSON.parse(match[1]);
  } catch (error) {
    return null;
  }
}

function isoDurationText(iso) {
  var match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(String(iso || ""));
  if (!match) {
    return "";
  }
  var h = parseInt(match[1] || "0", 10);
  var m = parseInt(match[2] || "0", 10);
  var s = parseInt(match[3] || "0", 10);
  function pad(n) {
    return String(n).padStart(2, "0");
  }
  return h > 0 ? h + ":" + pad(m) + ":" + pad(s) : m + ":" + pad(s);
}

function detail(sourceId) {
  var id = String(sourceId || "").trim();
  var pageUrl = workUrl(id);
  if (!pageUrl) {
    throw new Error("XVideos 影片編號無效");
  }
  var html = fetchHtml(pageUrl);
  var ld = jsonLdOf(html);
  var title = h5playerValue(html, "setVideoTitle") ||
    (ld && ld.name ? decodeHtml(ld.name) : "") ||
    decodeHtml((/<meta[^>]*property="og:title"[^>]*content="([^"]*)"/i.exec(html) || [])[1] || "");
  if (!title) {
    throw new Error("XVideos 没有找到这一部影片");
  }
  var cover = decodeHtml((/<meta[^>]*property="og:image"[^>]*content="([^"]*)"/i.exec(html) || [])[1] || "") ||
    h5playerValue(html, "setThumbUrl") ||
    (ld && Array.isArray(ld.thumbnailUrl) && ld.thumbnailUrl.length ? decodeHtml(ld.thumbnailUrl[0]) : "") ||
    h5playerValue(html, "setThumbUrl169");
  var tags = [];
  var seenTag = {};
  var tagPattern = /<a[^>]*href="\/tags\/[^"]*"[^>]*>([^<]+)<\/a>/gi;
  var tagMatch;
  while ((tagMatch = tagPattern.exec(html)) !== null) {
    var tag = stripTags(tagMatch[1]);
    if (tag && !seenTag[tag] && tags.length < 24) {
      seenTag[tag] = true;
      tags.push(tag);
    }
  }
  var uploaderMatch = /<a href="\/[a-z0-9_-]+"[^>]*>\s*<span class="name">([^<]+)<\/span>/i.exec(html);
  var durationText = (ld && ld.duration ? isoDurationText(ld.duration) : "") ||
    stripTags((/class="duration">([^<]+)</i.exec(html) || [])[1] || "");
  var viewsText = "";
  if (ld && ld.interactionStatistic && ld.interactionStatistic.userInteractionCount !== undefined) {
    viewsText = String(ld.interactionStatistic.userInteractionCount);
  }
  var onlineDate = ld && ld.uploadDate ? String(ld.uploadDate).slice(0, 10) : "";
  var lines = [];
  if (uploaderMatch) {
    lines.push("上傳者：" + stripTags(uploaderMatch[1]));
  }
  if (durationText) {
    lines.push("時長：" + durationText);
  }
  if (viewsText) {
    lines.push("觀看：" + viewsText);
  }
  if (onlineDate) {
    lines.push("上傳：" + onlineDate);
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
    onlineDate: onlineDate,
    totalEpisode: 1,
    episodeCount: 1
  };
  // 主演陣容（detail 合約可選欄 cast）：觀看頁標籤列中 class 帶
  // is-pornstar 的連結（li.model）內的 span.name 為演員名（無頭像）。
  var cast = [];
  var seenCast = {};
  var castPattern = /<a[^>]*class="[^"]*is-pornstar[^"]*"[^>]*>[\s\S]*?<span class="name">([^<]+)<\/span>/gi;
  var castMatch;
  while ((castMatch = castPattern.exec(html)) !== null && cast.length < 30) {
    var castName = stripTags(castMatch[1]);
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
  var pageUrl = String(chapter.pageUrl || "");
  var match = /\/video[.-]([a-z0-9]+)\/([^/?#]+(?:\/[^/?#]+)*)/i.exec(pageUrl);
  if (match) {
    var fromUrl = sourceIdOf(match[1], slugOfPath(match[2]));
    if (ID_PATTERN.test(fromUrl)) {
      return fromUrl;
    }
  }
  return "";
}

function hlsRenditions(masterUrl, referer) {
  var out = [];
  try {
    var res = host.fetch({
      url: masterUrl,
      headers: { Referer: referer, "User-Agent": USER_AGENT },
      timeoutMs: 20000,
      limit: 1024 * 1024,
      acceptStatus: [400, 403, 404, 500]
    });
    var body = String(res.body || "");
    if (body.indexOf("#EXTM3U") !== 0) {
      return out;
    }
    var dir = masterUrl.slice(0, masterUrl.lastIndexOf("/") + 1);
    var lines = body.split(/\r?\n/);
    var pendingHeight = 0;
    lines.forEach(function (line) {
      var text = line.trim();
      if (text.indexOf("#EXT-X-STREAM-INF") === 0) {
        var resMatch = /RESOLUTION=\d+x(\d+)/.exec(text);
        pendingHeight = resMatch ? parseInt(resMatch[1], 10) : 0;
        return;
      }
      if (text && text.charAt(0) !== "#") {
        var url = /^https:\/\//.test(text) ? text : dir + text;
        if (/\.m3u8(?:\?|$)/.test(url)) {
          out.push({ url: url, quality: pendingHeight });
        }
        pendingHeight = 0;
      }
    });
  } catch (error) {}
  out.sort(function (a, b) {
    return b.quality - a.quality;
  });
  return out;
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var sourceId = sourceIdOfTask(task);
  if (!sourceId) {
    throw new Error("XVideos 播放信息無效，請刷新詳情");
  }
  var pageUrl = String(chapter.pageUrl || "") || workUrl(sourceId);
  var html = fetchHtml(pageUrl, SITE + "/");
  var options = [];
  var seen = {};
  function addOption(url, quality, label) {
    url = decodeHtml(url || "");
    if (!/^https:\/\//.test(url) || seen[url]) {
      return;
    }
    seen[url] = true;
    options.push({ url: url, referer: pageUrl, quality: quality, label: label });
  }
  var hls = h5playerValue(html, "setVideoHLS");
  if (hls) {
    addOption(hls, 0, "自動 · HLS");
    hlsRenditions(hls, pageUrl).forEach(function (rendition) {
      addOption(rendition.url, rendition.quality,
        (rendition.quality > 0 ? rendition.quality + "p · " : "") + "HLS");
    });
  }
  addOption(h5playerValue(html, "setVideoUrlHigh"), 0, "高清 · MP4");
  addOption(h5playerValue(html, "setVideoUrlLow"), 0, "標清 · MP4");
  if (!options.length) {
    throw new Error("XVideos 頁面裡沒有播放地址");
  }
  // Fresh root object (never hang variants off options[0] itself, or
  // media.variants[0] === media and host serialization fails).
  var primary = options[0];
  var media = { url: primary.url, referer: primary.referer, quality: primary.quality, label: primary.label };
  media.variants = options.slice();
  return media;
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// suggestions uses the site's own /search-suggest/<q> JSON
// (cached per query, fails soft with [] — it fires while typing
// and must never throw). recommendations is the newest feed,
// optionally narrowed to one category.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "xvideos:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var data = fetchJson(SITE + "/search-suggest/" + encodeURIComponent(keyword));
    var out = [];
    var seen = {};
    var keywords = (data && data.data && Array.isArray(data.data.keywords)) ? data.data.keywords : [];
    keywords.forEach(function (entry) {
      var term = String((entry && entry.N) || "").trim();
      var lower = term.toLowerCase();
      if (term && term.length <= 60 && !seen[lower] && out.length < 10) {
        seen[lower] = true;
        out.push(term);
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

function recommendationPage(cursor) {
  if (typeof cursor === "number" && cursor > 0) {
    return Math.floor(cursor);
  }
  var n = Number(cursor);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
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
  if (genreText && validCategory(genreText)) {
    result = listingPage(listingUrl(genreText, page), genreText);
  } else {
    result = listingPage(listingUrl("new", page), "new");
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
    throw new Error("XVideos 條目 ID 無效");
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
