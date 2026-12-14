// RedTube (www.redtube.com) module for Hopeapp.
// Ported from the iDuanju bundled redtube plugin logic to the
// Hopeapp contract, extended to the site's full category set.
// Public HTML pages only (no login): listings (feeds, /redtube/<slug>
// categories, /?search=<kw>) are video_block_wrapper cards linking
// to /<numeric id> with a data-src cover, a video-title-text title,
// a tm_video_duration remark and an info-views count. Pagination is
// ?page=<n> everywhere. Category/search listings accept the site's
// own filter vocabulary: sorting=featured|newest|mostviewed|rating|
// mostfavored|longest, period=weekly|monthly|alltime (on the ranked
// sorts) and min_duration/max_duration in minutes — all verified
// live against the site's sorting menu and filter form.
// Playback: the watch page embeds "mediaDefinitions" (Aylo player
// config); each entry is remote, so resolveMedia fetches the
// /media/hls?s=... and /media/mp4?s=... JSON endpoints the page
// itself uses, which return per-quality HLS master / MP4 URLs on
// the rdtcdn.com CDN. Media URLs are returned directly (media URLs
// are not gated by the manifest host list; only host.fetch is).
// The source is marked 需代理 upstream; if Cloudflare ever fronts a
// request, fetchHtml throws CF_CHALLENGE so the app's browserFetch
// self-heal (verifyUrl) can offer in-app verification.
// Suggestions use the site's own /video/search_autocomplete?q=
// endpoint (the same one the header search box calls).
var SITE = "https://www.redtube.com";
var USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Safari/605.1.15";
var ID_PATTERN = /^\d{5,}$/;
var SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,60}$/;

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
    throw new Error("RedTube CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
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
    throw new Error("RedTube 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function fetchJson(url, referer) {
  var res = host.fetch({
    url: url,
    headers: { Referer: referer || SITE + "/", "User-Agent": USER_AGENT, Accept: "application/json" },
    timeoutMs: 20000,
    limit: 2 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String(res.body || "");
  checkChallenge(body);
  if (res.status && (res.status < 200 || res.status >= 300)) {
    return null;
  }
  try {
    return JSON.parse(body);
  } catch (error) {
    return null;
  }
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function absUrl(u) {
  u = decodeHtml(u).trim();
  if (!u || /^(?:data|javascript|about):/i.test(u)) {
    return "";
  }
  if (u.indexOf("//") === 0) {
    return "https:" + u;
  }
  if (/^http:\/\//i.test(u)) {
    return "https://" + u.slice(7);
  }
  if (/^https:\/\//i.test(u)) {
    return u;
  }
  if (u.charAt(0) === "/") {
    return SITE + u;
  }
  return SITE + "/" + u;
}

// Main feeds first, then the site's full category directory
// (/redtube/<slug>, from /categories/popular). Any other category
// slug still works through validCategory/catalogPage; only the
// listed ones get tabs.
var FEEDS = [
  { id: "recommended", name: "推薦", path: "/recommended" },
  { id: "hot", name: "熱門", path: "/hot" },
  { id: "newest", name: "最新", path: "/newest" },
  { id: "mostviewed", name: "最多觀看", path: "/mostviewed" },
  { id: "top", name: "高分", path: "/top" },
  { id: "longest", name: "最長", path: "/longest" },
  { id: "mostfavored", name: "最多收藏", path: "/mostfavored" }
];

var CATEGORIES = [
  { id: "amateur", name: "業餘" },
  { id: "anal", name: "肛交" },
  { id: "arab", name: "阿拉伯" },
  { id: "asian", name: "亞洲" },
  { id: "bbw", name: "BBW" },
  { id: "bigass", name: "大臀" },
  { id: "bigdick", name: "大尺寸" },
  { id: "bigtits", name: "大胸" },
  { id: "blonde", name: "金髮" },
  { id: "blowjob", name: "口交" },
  { id: "bondage", name: "綑綁" },
  { id: "brazilian", name: "巴西" },
  { id: "brunette", name: "棕髮" },
  { id: "bukkake", name: "Bukkake" },
  { id: "cartoon", name: "卡通" },
  { id: "casting", name: "試鏡" },
  { id: "celebrity", name: "名人" },
  { id: "college", name: "大學" },
  { id: "compilation", name: "合集" },
  { id: "cosplay", name: "角色扮演" },
  { id: "creampie", name: "中出" },
  { id: "cuckold", name: "NTR" },
  { id: "cumshot", name: "射精" },
  { id: "doublepenetration", name: "雙插" },
  { id: "ebony", name: "黑人" },
  { id: "european", name: "歐洲" },
  { id: "facials", name: "顏射" },
  { id: "feet", name: "足" },
  { id: "femaleorgasm", name: "女性高潮" },
  { id: "fetish", name: "戀物" },
  { id: "fingering", name: "指交" },
  { id: "fisting", name: "拳交" },
  { id: "french", name: "法國" },
  { id: "funny", name: "搞笑" },
  { id: "gangbang", name: "群交" },
  { id: "german", name: "德國" },
  { id: "group", name: "群P" },
  { id: "handjob", name: "手交" },
  { id: "hardcore", name: "硬核" },
  { id: "hd", name: "HD" },
  { id: "hentai", name: "動畫" },
  { id: "indian", name: "印度" },
  { id: "interracial", name: "跨種族" },
  { id: "japanese", name: "日本" },
  { id: "latina", name: "拉丁" },
  { id: "lesbian", name: "女同" },
  { id: "lingerie", name: "內衣" },
  { id: "massage", name: "按摩" },
  { id: "masturbation", name: "自慰" },
  { id: "mature", name: "熟女" },
  { id: "milf", name: "MILF" },
  { id: "orgy", name: "狂歡" },
  { id: "parody", name: "惡搞" },
  { id: "party", name: "派對" },
  { id: "pissing", name: "Pissing" },
  { id: "popular-with-women", name: "女性熱門" },
  { id: "pov", name: "POV" },
  { id: "public", name: "公共" },
  { id: "pussy-licking", name: "舔陰" },
  { id: "reality", name: "真實" },
  { id: "redhead", name: "紅髮" },
  { id: "romantic", name: "浪漫" },
  { id: "rough", name: "粗暴" },
  { id: "small-tits", name: "小胸" },
  { id: "solomale", name: "單男" },
  { id: "squirting", name: "潮吹" },
  { id: "stepfantasy", name: "Step Fantasy" },
  { id: "striptease", name: "脫衣舞" },
  { id: "teens", name: "18-25" },
  { id: "threesome", name: "三人行" },
  { id: "toys", name: "玩具" },
  { id: "transgender", name: "跨性別" },
  { id: "verifiedamateurs", name: "認證業餘" },
  { id: "vintage", name: "復古" },
  { id: "virtualreality", name: "VR" },
  { id: "webcam", name: "直播鏡頭" },
  { id: "youngandold", name: "Young and Old" }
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

// Filter form (live-verified): category and search listings accept
// sorting + period + duration range; the plain feeds ignore them
// (their order is the feed itself). "featured" is the category
// default, so it is the empty option; it is never sent explicitly
// (search returns nothing for sorting=featured).
var SORT_VALUES = ["newest", "mostviewed", "rating", "mostfavored", "longest"];
var PERIOD_SORTS = ["mostviewed", "rating", "mostfavored", "longest"];
var PERIOD_VALUES = ["weekly", "monthly"];
var DURATION_RANGES = {
  "0-10": { min: 0, max: 10 },
  "10-20": { min: 10, max: 20 },
  "20-30": { min: 20, max: 30 },
  "30-60": { min: 30, max: 60 }
};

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
        { id: "newest", name: "最新" },
        { id: "mostviewed", name: "最多觀看" },
        { id: "rating", name: "評分" },
        { id: "mostfavored", name: "最多收藏" },
        { id: "longest", name: "時長" }
      ]
    },
    {
      id: "period",
      name: "期間",
      options: [
        { id: "", name: "全部" },
        { id: "weekly", name: "本週" },
        { id: "monthly", name: "本月" }
      ]
    },
    {
      id: "duration",
      name: "時長",
      options: [
        { id: "", name: "全部" },
        { id: "0-10", name: "0~10 分鐘" },
        { id: "10-20", name: "10~20 分鐘" },
        { id: "20-30", name: "20~30 分鐘" },
        { id: "30-60", name: "30~60 分鐘" }
      ]
    }
  ];
}

function filterValue(filters, key, allowed) {
  if (!filters || typeof filters !== "object") {
    return "";
  }
  var value = filters[key];
  if (value === undefined || value === null) {
    return "";
  }
  var text = String(value).trim();
  return allowed.indexOf(text) >= 0 ? text : "";
}

function listingQuery(page, filters) {
  var parts = [];
  var sort = filterValue(filters, "sort", SORT_VALUES);
  if (sort) {
    parts.push("sorting=" + sort);
    var period = filterValue(filters, "period", PERIOD_VALUES);
    if (period && PERIOD_SORTS.indexOf(sort) >= 0) {
      parts.push("period=" + period);
    }
  }
  var duration = filterValue(filters, "duration", Object.keys(DURATION_RANGES));
  if (duration) {
    var range = DURATION_RANGES[duration];
    parts.push("min_duration=" + range.min);
    parts.push("max_duration=" + range.max);
  }
  if (page > 1) {
    parts.push("page=" + page);
  }
  return parts.length ? "?" + parts.join("&") : "";
}

function feedUrl(feed, page) {
  return SITE + feed.path + (page > 1 ? "?page=" + page : "");
}

function categoryUrl(slug, page, filters) {
  return SITE + "/redtube/" + slug + listingQuery(page, filters);
}

function searchUrl(keyword, page, filters) {
  var q = encodeURIComponent(String(keyword || "").trim()).replace(/%20/g, "+");
  var query = listingQuery(page, filters);
  return SITE + "/?search=" + q + (query ? "&" + query.slice(1) : "");
}

function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var chunks = String(html || "").split("video_block_wrapper");
  for (var i = 1; i < chunks.length; i++) {
    var chunk = chunks[i].slice(0, 8000);
    var idMatch = /href="\/(\d{5,})"/.exec(chunk);
    if (!idMatch || seen[idMatch[1]]) {
      continue;
    }
    var titleMatch = /title="([^"]+)"[^>]*video-title-text/i.exec(chunk) ||
      /class="[^"]*video-title-text[^"]*"[^>]*>([^<]+)/i.exec(chunk) ||
      /\balt="([^"]+)"/i.exec(chunk);
    var title = titleMatch ? decodeHtml(titleMatch[1]) : "";
    if (!title || !safeTitle(title)) {
      continue;
    }
    seen[idMatch[1]] = true;
    var coverMatch = /data-src="(https:\/\/[^\s"]+)/i.exec(chunk) ||
      /data-o_thumb="(https:\/\/[^\s"]+)/i.exec(chunk) ||
      /data-srcset="(https:\/\/[^\s"]+)/i.exec(chunk);
    var cover = coverMatch ? decodeHtml(coverMatch[1]) : "";
    var durMatch = /tm_video_duration">\s*([0-9:]+)/i.exec(chunk);
    var viewsMatch = /class=['"]info-views['"]>([^<]+)</i.exec(chunk);
    items.push({
      id: host.dramaId(idMatch[1]),
      source: host.source,
      sourceId: idMatch[1],
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: durMatch ? durMatch[1] : "",
      views: viewsMatch ? decodeHtml(viewsMatch[1]) : "",
      tags: [],
      categoryName: categoryName(category)
    });
  }
  return items;
}

function hasNextPage(html, page) {
  return new RegExp("[?&]page=" + (page + 1) + "(?![0-9])").test(String(html || ""));
}

function listingPage(url, page, category) {
  var html = fetchHtml(url);
  var items = cardsFromHtml(html, category);
  return { items: items, hasMore: items.length > 0 && hasNextPage(html, page) };
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("RedTube 没有分类 " + category);
  }
  var current = pageOf(page);
  var feed = feedDef(category);
  if (feed) {
    return listingPage(feedUrl(feed, current), current, category);
  }
  return listingPage(categoryUrl(String(category), current, filters), current, category);
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  return listingPage(searchUrl(keyword, current, filters), current, "");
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

function detail(sourceId) {
  var id = String(sourceId || "").trim();
  if (!ID_PATTERN.test(id)) {
    throw new Error("RedTube 影片編號無效");
  }
  var pageUrl = SITE + "/" + id;
  var html = fetchHtml(pageUrl);
  var titleMatch = /property="og:title"[^>]*content="([^"]+)"/i.exec(html) ||
    /<h1[^>]*>([^<]+)<\/h1>/i.exec(html);
  var title = titleMatch ? stripTags(titleMatch[1]) : "";
  if (!title) {
    throw new Error("RedTube 没有找到这一部影片");
  }
  var coverMatch = /property="og:image"[^>]*content="([^"]+)"/i.exec(html);
  var cover = coverMatch ? decodeHtml(coverMatch[1]) : "";
  var tags = [];
  var seenTag = {};
  var carouselAt = html.indexOf("video_tags_carousel");
  if (carouselAt >= 0) {
    var segment = html.slice(carouselAt, carouselAt + 8000);
    var tagPattern = /<a[^>]*href="[^"]+"[^>]*>([^<]+)<\/a>/g;
    var tagMatch;
    while ((tagMatch = tagPattern.exec(segment)) !== null) {
      var tag = stripTags(tagMatch[1]);
      if (tag && !seenTag[tag] && tags.length < 24) {
        seenTag[tag] = true;
        tags.push(tag);
      }
    }
  }
  var lines = [];
  var viewsMatch = /video_view_count_item">([^<]+)</i.exec(html);
  if (viewsMatch) {
    lines.push("觀看：" + stripTags(viewsMatch[1]));
  }
  var durMatch = /property="og:video:duration"[^>]*content="(\d+)"/i.exec(html);
  var duration = durMatch ? formatDuration(durMatch[1]) : "";
  if (duration) {
    lines.push("時長：" + duration);
  }
  var descMatch = /property="og:description"[^>]*content="([^"]*)"/i.exec(html);
  var intro = lines.join("\n");
  var description = descMatch ? decodeHtml(descMatch[1]) : "";
  if (description) {
    intro = intro ? intro + "\n\n" + description : description;
  }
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
  // 主演陣容（detail 合約可選欄 cast）：觀看頁主影片資訊區每位演員
  // 各有一個 pornstarPopupWrapper 區塊，內含 ps_info 彈出卡：
  // ps_info_name 為演員名、ps_info_image 的 data-src 為頭像。
  // （側欄「熱門業餘」清單同樣用 ps_info 卡，故只認 wrapper 內的。）
  var cast = [];
  var seenCast = {};
  var castPattern = /<div[^>]*class\s*=\s*"pornstar-name pornstarPopupWrapper">([\s\S]*?)<\/ul>/gi;
  var castMatch;
  while ((castMatch = castPattern.exec(html)) !== null && cast.length < 30) {
    var block = castMatch[1];
    var nameMatch = /class="ps_info_name[^"]*"[^>]*>([\s\S]*?)<\/a>/i.exec(block);
    var castName = nameMatch ? stripTags(nameMatch[1]) : "";
    if (!castName || seenCast[castName.toLowerCase()]) {
      continue;
    }
    seenCast[castName.toLowerCase()] = true;
    var member = { name: castName };
    var avatarMatch = /class="[^"]*ps_info_image[^"]*"[^>]*\bdata-src="([^"]+)"/i.exec(block) ||
      /\bdata-src="([^"]+)"[^>]*class="[^"]*ps_info_image[^"]*"/i.exec(block);
    var avatar = avatarMatch ? absUrl(avatarMatch[1]) : "";
    if (avatar) {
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
  var match = /redtube\.com\/(\d{5,})(?:[/?#]|$)/.exec(pageUrl);
  if (match && ID_PATTERN.test(match[1])) {
    return match[1];
  }
  return "";
}

// Plugin logic: the watch page's "mediaDefinitions" array lists
// HLS/MP4 entries whose videoUrl is a /media/<fmt>?s=... endpoint;
// fetching it returns per-quality rows. Never eval remote code —
// balanced-bracket extraction + JSON.parse only.
function balancedArray(marker, html) {
  var idx = html.indexOf(marker);
  if (idx < 0) {
    return null;
  }
  var open = html.indexOf("[", idx + marker.length);
  if (open < 0) {
    return null;
  }
  var depth = 0, inStr = false, esc = false;
  for (var i = open; i < html.length; i++) {
    var c = html[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === "\"") inStr = false;
    } else if (c === "\"") inStr = true;
    else if (c === "[") depth++;
    else if (c === "]") {
      depth--;
      if (depth === 0) {
        return html.slice(open, i + 1);
      }
    }
  }
  return null;
}

function streamOptions(html, pageUrl) {
  var raw = balancedArray("\"mediaDefinitions\"", String(html || ""));
  if (!raw) {
    return [];
  }
  var defs;
  try {
    defs = JSON.parse(raw);
  } catch (error) {
    return [];
  }
  var options = [];
  var seen = {};
  function add(url, format, quality) {
    url = absUrl(url);
    if (!url || url.indexOf("https://") !== 0 || url.indexOf("premium") >= 0 || seen[url]) {
      return;
    }
    if (url.indexOf(".m3u8") < 0 && url.indexOf(".mp4") < 0) {
      return;
    }
    seen[url] = true;
    var hls = format === "hls" || url.indexOf(".m3u8") >= 0;
    var q = Number(quality) || 0;
    options.push({
      url: url,
      referer: pageUrl,
      quality: q,
      hls: hls ? 1 : 0,
      label: (q > 0 ? q + "p · " : "自動 · ") + (hls ? "HLS" : "MP4")
    });
  }
  function addRows(rows) {
    (Array.isArray(rows) ? rows : [rows]).forEach(function (row) {
      if (!row || (row.format !== "hls" && row.format !== "mp4")) {
        return;
      }
      var q = parseInt(row.quality, 10) || Number(row.height) || 0;
      add(row.videoUrl, row.format, q);
    });
  }
  (Array.isArray(defs) ? defs : []).forEach(function (def) {
    if (!def || (def.format !== "hls" && def.format !== "mp4")) {
      return;
    }
    var u = absUrl(def.videoUrl || "");
    if (!u || u.indexOf("https://") !== 0 || u.indexOf("premium") >= 0) {
      return;
    }
    var remote = !!def.remote || (u.indexOf(".m3u8") < 0 && u.indexOf(".mp4") < 0);
    if (!remote) {
      add(u, def.format, parseInt(def.quality, 10) || Number(def.height) || 0);
      return;
    }
    var parsed = fetchJson(u, pageUrl);
    if (parsed) {
      addRows(parsed);
    }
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
    throw new Error("RedTube 播放信息無效，請刷新詳情");
  }
  var pageUrl = String(chapter.pageUrl || "") || (SITE + "/" + sourceId);
  var html = fetchHtml(pageUrl, SITE + "/");
  var options = streamOptions(html, pageUrl);
  if (!options.length) {
    throw new Error("RedTube 未返回可用的播放源（可能需要驗證或地區受限）");
  }
  var primary = options[0];
  // Fresh root object (never hang variants off an option itself, or
  // media.variants[0] === media and host serialization fails).
  var media = { url: primary.url, referer: primary.referer, quality: primary.quality, label: primary.label };
  media.variants = options.slice();
  return media;
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// suggestions uses the site's own search autocomplete endpoint
// (cached per query, fails soft with [] — it fires while typing
// and must never throw). recommendations is the recommended feed,
// optionally narrowed to one category.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "redtube:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var data = fetchJson(SITE + "/video/search_autocomplete?q=" + encodeURIComponent(keyword), SITE + "/");
    var out = [];
    var seen = {};
    (Array.isArray(data) ? data : []).forEach(function (row) {
      var label = decodeHtml((row && row.label) || "");
      var lower = label.toLowerCase();
      if (label && !seen[lower] && out.length < 8) {
        seen[lower] = true;
        out.push(label);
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
  if (genreText && validCategory(genreText)) {
    result = catalogPage(page, genreText, null);
  } else {
    result = catalogPage(page, "recommended", null);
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
    throw new Error("RedTube 條目 ID 無效");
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
