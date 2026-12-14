// xHamster (xhamster.com) module for Hopeapp.
// Public pages only (no login): every listing / search / watch page
// embeds its data as JSON in <script id="initials-script">
// (window.initials = {...}). Listings read videoThumbProps rows
// (layoutPage.videoListProps, layoutPage.trendingVideoListProps or
// pagesCategoryComponent.trendingVideoListProps depending on the
// page); search reads searchResult.videoThumbProps. Playback: the
// watch page's xplayerSettings.sources carries HLS masters and
// per-quality MP4 URLs obfuscated with the site's own hex stream
// cipher (first byte = algorithm 1-7, next four bytes = little-
// endian seed, rest XORed with the PRNG byte stream) — decoded
// here at play time, then the HLS master is expanded into
// per-resolution variants. No key material here — the obfuscated
// URLs are per-video page data, read at play time. Stream URLs
// are IP-bound by the site; resolveMedia runs on the user's
// device, so the returned URLs are bound to that device.
// Some videos are age-gated ("verify your age and be logged in")
// and ship no sources; resolveMedia says so plainly.
// If Cloudflare ever fronts a request, fetchHtml throws
// CF_CHALLENGE so the app's browserFetch self-heal can offer
// in-app verification.
var SITE = "https://xhamster.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,59}$/;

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
    throw new Error("xHamster CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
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
    throw new Error("xHamster 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// Every page carries its data in #initials-script as
// window.initials = {...}; (the assignment may or may not have
// spaces / a trailing semicolon depending on the page).
function initialsOf(html) {
  var match = /<script[^>]*id=['"]initials-script['"][^>]*>([\s\S]*?)<\/script>/.exec(String(html || ""));
  if (!match) {
    throw new Error("xHamster 頁面數據解析失敗");
  }
  var script = match[1].trim();
  var assign = /^window\.initials\s*=\s*([\s\S]*?)\s*;?\s*$/.exec(script);
  if (!assign) {
    throw new Error("xHamster 頁面數據解析失敗");
  }
  var data;
  try {
    data = JSON.parse(assign[1]);
  } catch (error) {
    throw new Error("xHamster 頁面數據解析失敗");
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("xHamster 頁面數據解析失敗");
  }
  return data;
}

function pageData(url, referer) {
  return initialsOf(fetchHtml(url, referer));
}

// Video ids are "<slug>-<hash>" (hash 1-32 alphanumerics) or a bare
// hash ("xhNTDjy") for newer uploads.
function validId(value) {
  var id = String(value === undefined || value === null ? "" : value).trim();
  if (!id || id.length > 400 || !/^[A-Za-z0-9][A-Za-z0-9_%.-]*$/.test(id)) {
    return "";
  }
  var decoded;
  try {
    decoded = decodeURIComponent(id);
  } catch (error) {
    return "";
  }
  if (/[\\/\x00-\x1f\x7f]/.test(decoded)) {
    return "";
  }
  if (id.indexOf("-") >= 0) {
    return /-[A-Za-z0-9]{1,32}$/.test(id) ? id : "";
  }
  return /^[A-Za-z0-9]{4,32}$/.test(id) ? id : "";
}

function itemIdOfUrl(url) {
  var match = /\/videos\/([^/?#]+)/.exec(String(url || ""));
  if (!match) {
    return "";
  }
  var raw = match[1];
  try {
    raw = decodeURIComponent(raw);
  } catch (error) {}
  return validId(raw);
}

function hashOfId(id) {
  var parts = String(id || "").split("-");
  return parts[parts.length - 1];
}

function publicUrl(value) {
  var text = decodeHtml(value || "");
  if (!/^https:\/\//.test(text) || text.indexOf("#") >= 0) {
    return "";
  }
  return text;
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

// Main feeds first, then the site's most populated categories
// (slugs from the /categories trending list and the home sidebar).
// Any other category slug still works through
// validCategory/catalogPage; only the listed ones get tabs.
var FEEDS = [
  { id: "recommended", name: "推薦", path: "" },
  { id: "newest", name: "最新", path: "/newest" },
  { id: "best-daily", name: "每日最佳", path: "/best/daily" },
  { id: "best-weekly", name: "每週最佳", path: "/best/weekly" },
  { id: "best-monthly", name: "每月最佳", path: "/best/monthly" },
  { id: "hd", name: "HD 高清", path: "/hd" },
  { id: "4k", name: "4K", path: "/4k" },
  { id: "vr", name: "VR", path: "/vr" },
  { id: "gay", name: "Gay", path: "/gay" },
  { id: "shemale", name: "Transgender", path: "/shemale" }
];

var CATEGORIES = [
  { id: "amateur", name: "業餘" },
  { id: "anal", name: "肛交" },
  { id: "asian", name: "亞洲" },
  { id: "bbw", name: "BBW" },
  { id: "big-ass", name: "大屁股" },
  { id: "big-tits", name: "大胸" },
  { id: "blonde", name: "金髮" },
  { id: "blowjob", name: "口交" },
  { id: "chinese", name: "中國" },
  { id: "compilation", name: "合集" },
  { id: "cougar", name: "熟女" },
  { id: "creampie", name: "中出" },
  { id: "cuckold", name: "NTR" },
  { id: "cumshot", name: "射精" },
  { id: "deep-throat", name: "深喉" },
  { id: "gangbang", name: "群交" },
  { id: "granny", name: "奶奶" },
  { id: "group-sex", name: "群P" },
  { id: "hardcore", name: "硬核" },
  { id: "hentai", name: "動畫" },
  { id: "homemade", name: "自拍" },
  { id: "indian", name: "印度" },
  { id: "interracial", name: "跨種族" },
  { id: "japanese", name: "日本" },
  { id: "lesbian", name: "女同" },
  { id: "massage", name: "按摩" },
  { id: "mature", name: "熟女" },
  { id: "milf", name: "MILF" },
  { id: "mom", name: "媽媽" }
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

// Filter form (live-verified): search supports sort / quality /
// duration range / orientation; listing pages support duration
// range and fps (quality on listings is a path switch — /hd, /4k —
// already covered by categories). The union is offered and each
// route omits the values it does not support.
var SORT_VALUES = ["relevance", "newest", "views", "best", "longest"];
var QUALITY_VALUES = ["720p", "1080p", "2160p"];
var ORIENTATION_VALUES = ["straight", "gay", "shemale"];
var FPS_VALUES = ["30", "60"];
var DURATION_RANGES = {
  very_short: { min: 0, max: 2 },
  short: { min: 2, max: 5 },
  medium: { min: 5, max: 10 },
  long: { min: 10, max: 30 },
  very_long: { min: 30, max: 60 },
  extra_long: { min: 60, max: 90 },
  ultra_long: { min: 90, max: 0 }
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
        { id: "relevance", name: "最相關" },
        { id: "newest", name: "日期" },
        { id: "views", name: "觀看數" },
        { id: "best", name: "評分" },
        { id: "longest", name: "時長" }
      ]
    },
    {
      id: "quality",
      name: "畫質",
      options: [
        { id: "", name: "全部" },
        { id: "720p", name: "720p+" },
        { id: "1080p", name: "1080p+" },
        { id: "2160p", name: "2160p+" }
      ]
    },
    {
      id: "duration",
      name: "時長",
      options: [
        { id: "", name: "全部" },
        { id: "very_short", name: "0~2 分鐘" },
        { id: "short", name: "2~5 分鐘" },
        { id: "medium", name: "5~10 分鐘" },
        { id: "long", name: "10~30 分鐘" },
        { id: "very_long", name: "30~60 分鐘" },
        { id: "extra_long", name: "60~90 分鐘" },
        { id: "ultra_long", name: "90+ 分鐘" }
      ]
    },
    {
      id: "orientation",
      name: "取向",
      options: [
        { id: "", name: "預設" },
        { id: "straight", name: "Straight" },
        { id: "gay", name: "Gay" },
        { id: "shemale", name: "Transgender" }
      ]
    },
    {
      id: "fps",
      name: "幀率",
      options: [
        { id: "", name: "全部" },
        { id: "30", name: "30 FPS" },
        { id: "60", name: "60 FPS" }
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

function durationParams(filters, parts) {
  var key = filterPick(filters, "duration", Object.keys(DURATION_RANGES));
  if (!key) {
    return;
  }
  var range = DURATION_RANGES[key];
  if (range.min > 0) {
    parts.push("min-duration=" + range.min);
  }
  if (range.max > 0) {
    parts.push("max-duration=" + range.max);
  }
}

function catalogQuery(filters) {
  var parts = [];
  durationParams(filters, parts);
  var fps = filterPick(filters, "fps", FPS_VALUES);
  if (fps) {
    parts.push("fps=" + fps);
  }
  return parts.length ? "?" + parts.join("&") : "";
}

function searchQuery(keyword, page, filters) {
  var parts = ["q=" + encodeURIComponent(keyword)];
  var sort = filterPick(filters, "sort", SORT_VALUES);
  if (sort && sort !== "relevance") {
    parts.push("sort=" + encodeURIComponent(sort));
  }
  var quality = filterPick(filters, "quality", QUALITY_VALUES);
  if (quality) {
    parts.push("quality=" + encodeURIComponent(quality));
  }
  durationParams(filters, parts);
  var orientation = filterPick(filters, "orientation", ORIENTATION_VALUES);
  if (orientation && orientation !== "straight") {
    parts.push("orientations=" + encodeURIComponent(orientation));
  }
  parts.push("page=" + page);
  return parts.join("&");
}

function listingUrl(category, page, filters) {
  var feed = feedDef(category);
  var base = feed ? feed.path : "/categories/" + category;
  var path = base + (page > 1 ? "/" + page : (base === "" ? "/" : ""));
  return SITE + path + catalogQuery(filters);
}

function rowsOf(data, isSearch) {
  if (isSearch) {
    var sr = data.searchResult;
    return sr && Array.isArray(sr.videoThumbProps) ? sr.videoThumbProps : null;
  }
  var lp = data.layoutPage || {};
  if (lp.videoListProps && Array.isArray(lp.videoListProps.videoThumbProps)) {
    return lp.videoListProps.videoThumbProps;
  }
  if (lp.trendingVideoListProps && Array.isArray(lp.trendingVideoListProps.videoThumbProps)) {
    return lp.trendingVideoListProps.videoThumbProps;
  }
  var pc = data.pagesCategoryComponent || {};
  if (pc.trendingVideoListProps && Array.isArray(pc.trendingVideoListProps.videoThumbProps)) {
    return pc.trendingVideoListProps.videoThumbProps;
  }
  return null;
}

function paginationOf(data, isSearch) {
  if (isSearch) {
    return data.pagination || null;
  }
  var lp = data.layoutPage || {};
  if (lp.paginationProps) {
    return lp.paginationProps;
  }
  var pc = data.pagesCategoryComponent || {};
  if (pc.paginationProps) {
    return pc.paginationProps;
  }
  var layout = data.layout || {};
  var bottom = layout.layoutBottomMobileProps || {};
  return bottom.paginationProps || null;
}

function cardsOf(rows, category) {
  var items = [];
  var seen = {};
  (rows || []).forEach(function (row) {
    if (!row || row.videoType !== "video") {
      return;
    }
    var sourceId = itemIdOfUrl(row.pageURL);
    var title = decodeHtml(row.title || "");
    if (!sourceId || !title || seen[sourceId] || !safeTitle(title)) {
      return;
    }
    seen[sourceId] = true;
    var cover = publicUrl(row.thumbURL || row.imageURL || "");
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: formatDuration(row.duration),
      views: row.views === undefined || row.views === null ? "" : String(row.views),
      tags: [],
      categoryName: categoryName(category)
    });
  });
  return items;
}

function listResult(data, page, category, isSearch) {
  var rows = rowsOf(data, isSearch);
  if (!rows) {
    throw new Error("xHamster 列表數據解析失敗");
  }
  var items = cardsOf(rows, category);
  var pagination = paginationOf(data, isSearch);
  var hasMore = false;
  if (pagination) {
    if (isSearch) {
      var next = Number(pagination.next || 0);
      var maxPages = Number(pagination.maxPages || 0);
      hasMore = next === page + 1 || (maxPages > 0 && page < maxPages);
    } else {
      var last = Number(pagination.lastPageNumber || 0);
      hasMore = last > 0 && page < last;
    }
  }
  if (!pagination) {
    hasMore = items.length > 0;
  }
  return { items: items, hasMore: hasMore && items.length > 0 };
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("xHamster 没有分类 " + category);
  }
  var current = pageOf(page);
  var data = pageData(listingUrl(category, current, filters));
  return listResult(data, current, category, false);
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var data = pageData(SITE + "/search?" + searchQuery(keyword, current, filters));
  var sr = data.searchResult || {};
  if (!Array.isArray(sr.videoThumbProps) && typeof sr.emptyMessageProp === "string" && sr.emptyMessageProp) {
    return { items: [], hasMore: false };
  }
  return listResult(data, current, "", true);
}

function detail(sourceId) {
  var id = validId(sourceId);
  if (!id) {
    throw new Error("xHamster 影片編號無效");
  }
  var pageUrl = SITE + "/videos/" + id;
  var data = pageData(pageUrl);
  var video = data.videoModel || {};
  var settings = data.xplayerSettings || {};
  var info = settings.videoInfo || {};
  var title = decodeHtml(info.title || video.title || "");
  if (!title) {
    throw new Error("xHamster 没有找到這一條影片");
  }
  var cover = publicUrl(info.thumbUrl || video.thumbURL || "");
  var tags = [];
  var seenTag = {};
  var performers = [];
  // 主演陣容（detail 合約可選欄 cast）：videoTagsComponent 中
  // isPornstar/isCeleb 的標籤帶 name 與 thumbUrl 頭像。
  var cast = [];
  var seenCast = {};
  var tagRows = (data.videoTagsComponent || {}).tags;
  (Array.isArray(tagRows) ? tagRows : []).forEach(function (tag) {
    if (!tag) {
      return;
    }
    var name = decodeHtml(tag.name || "");
    if (!name) {
      return;
    }
    if (tag.isPornstar || tag.isCeleb) {
      if (performers.indexOf(name) < 0 && performers.length < 12) {
        performers.push(name);
      }
      if (!seenCast[name.toLowerCase()] && cast.length < 30) {
        seenCast[name.toLowerCase()] = true;
        var member = { name: name };
        var avatar = publicUrl(tag.thumbUrl || "");
        if (avatar) {
          member.avatar = avatar;
        }
        cast.push(member);
      }
      return;
    }
    if ((tag.isTag || tag.isCategory) && !seenTag[name] && tags.length < 24) {
      seenTag[name] = true;
      tags.push(name);
    }
  });
  var author = decodeHtml((video.author || {}).name || "");
  var channel = decodeHtml((video.channelModel || {}).channelName || "");
  var lines = [];
  if (author) {
    lines.push("上傳者：" + author);
  }
  if (channel) {
    lines.push("頻道：" + channel);
  }
  if (performers.length) {
    lines.push("演員：" + performers.join("、"));
  }
  var duration = formatDuration(info.duration || video.duration);
  if (duration) {
    lines.push("時長：" + duration);
  }
  var views = info.views !== undefined && info.views !== null ? info.views : video.views;
  if (views !== undefined && views !== null && views !== "") {
    lines.push("觀看：" + views);
  }
  var rating = video.rating && video.rating.value;
  if (rating !== undefined && rating !== null && rating !== "") {
    lines.push("評分：" + rating);
  }
  var onlineDate = "";
  var created = Number(video.created);
  if (Number.isFinite(created) && created > 0) {
    try {
      onlineDate = new Date(created * 1000).toISOString().slice(0, 10);
    } catch (error) {}
  }
  if (onlineDate) {
    lines.push("上傳日期：" + onlineDate);
  }
  var description = decodeHtml(video.description || "");
  var intro = lines.join("\n");
  if (description) {
    intro = intro ? intro + "\n\n" + description : description;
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
    onlineDate: onlineDate,
    totalEpisode: 1,
    episodeCount: 1
  };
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

// The site obfuscates stream URLs as hex: first byte selects the
// PRNG algorithm (1-7), the next four bytes are a little-endian
// seed, and every following byte is XORed with the next PRNG byte.
function imul32(a, b) {
  var ah = (a >>> 16) & 0xffff;
  var al = a & 0xffff;
  var bh = (b >>> 16) & 0xffff;
  var bl = b & 0xffff;
  return ((al * bl) + (((ah * bl + al * bh) & 0xffff) << 16)) | 0;
}

function decodeHex(value) {
  if (typeof value !== "string" || value.length < 12 || value.length > 10000 ||
      value.length % 2 || !/^[0-9a-f]+$/i.test(value)) {
    return "";
  }
  function byteAt(index) {
    return parseInt(value.slice(index * 2, index * 2 + 2), 16);
  }
  var algorithm = byteAt(0);
  if (algorithm < 1 || algorithm > 7) {
    return "";
  }
  var state = (byteAt(1) | (byteAt(2) << 8) | (byteAt(3) << 16) | (byteAt(4) << 24)) | 0;
  var output = "";
  for (var i = 5; i < value.length / 2; i++) {
    var n;
    if (algorithm === 1) {
      n = state = (imul32(state, 1664525) + 1013904223) | 0;
    } else if (algorithm === 2) {
      n = state ^ (state << 13);
      n ^= n >>> 17;
      n ^= n << 5;
      state = n;
    } else if (algorithm === 3) {
      state = (state + 0x9e3779b9) | 0;
      n = state ^ (state >>> 16);
      n = imul32(n, 0x85ebca77);
      n ^= n >>> 13;
      n = imul32(n, 0xc2b2ae3d);
      n ^= n >>> 16;
    } else if (algorithm === 4) {
      state = (state + 0x6d2b79f5) | 0;
      n = (((state << 7) | (state >>> 25)) + 0x9e3779b9) | 0;
      n ^= n >>> 11;
      n = imul32(n, 0x27d4eb2d);
    } else if (algorithm === 5) {
      n = state ^ (state << 7);
      n ^= n >>> 9;
      n ^= n << 8;
      n = state = (n + 0xa5a5a5a5) | 0;
    } else if (algorithm === 6) {
      state = (imul32(state, 0x2c9277b5) + 0xac564b05) | 0;
      n = (state ^ (state >>> 18)) >>> ((state >>> 27) & 31);
    } else {
      state = (state + 0x9e3779b9) | 0;
      n = imul32(state ^ (state << 5), 0x7feb352d);
      n = imul32(n ^ (n >>> 15), 0x846ca68b);
    }
    output += String.fromCharCode(byteAt(i) ^ (n & 255));
  }
  return output;
}

function mediaUrl(value) {
  if (typeof value !== "string" || !value) {
    return "";
  }
  var text = value;
  if (/^[0-9a-f]+$/i.test(text)) {
    text = decodeHex(text);
  } else {
    var prefixMatch = /^(https?:\/\/[^/]+)\/([0-9a-f]{12,})(\/.+)$/i.exec(text);
    if (prefixMatch) {
      var prefix = decodeHex(prefixMatch[2]);
      if (!prefix) {
        return "";
      }
      text = prefixMatch[1] + "/" + prefix + prefixMatch[3];
    }
  }
  if (!/^https:\/\//.test(text) || text.indexOf("#") >= 0) {
    return "";
  }
  var path = text.replace(/^https?:\/\/[^/]+/i, "").split("?")[0];
  return /\.(?:m3u8|mp4)$/i.test(path) ? text : "";
}

function qualityOf(text) {
  var match = /(\d{3,4})p/i.exec(String(text || ""));
  return match ? parseInt(match[1], 10) : 0;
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
  var fromUrl = itemIdOfUrl(chapter.pageUrl || "");
  if (fromUrl) {
    return fromUrl;
  }
  var parts = String(chapter.id || "").split(":");
  for (var i = 0; i < parts.length; i++) {
    var candidate = validId(parts[i]);
    if (candidate && parts[i].indexOf("-") >= 0) {
      return candidate;
    }
  }
  return "";
}

// Expand an HLS master playlist into per-resolution variants.
// Best-effort: any failure just leaves the master as-is.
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
          out.push({ url: url, quality: pendingHeight || qualityOf(text) });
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
    throw new Error("xHamster 播放信息無效，請刷新詳情");
  }
  var pageUrl = String(chapter.pageUrl || "") || (SITE + "/videos/" + sourceId);
  var data = pageData(pageUrl, SITE + "/");
  var settings = data.xplayerSettings || {};
  var info = settings.videoInfo || {};
  var infoId = itemIdOfUrl(info.url || "");
  if (infoId && hashOfId(infoId) !== hashOfId(sourceId)) {
    throw new Error("xHamster 播放數據無效，請刷新詳情");
  }
  var sources = settings.sources || {};
  var referer = pageUrl;
  var options = [];
  var seen = {};
  function addOption(url, quality, label) {
    url = mediaUrl(url || "");
    if (!url || seen[url]) {
      return null;
    }
    seen[url] = true;
    var option = { url: url, referer: referer, quality: quality, label: label };
    options.push(option);
    return option;
  }
  var hls = sources.hls || {};
  var h264 = hls.h264 || {};
  var master = addOption(h264.url, 0, "自動 · HLS");
  var renditions = [];
  if (master) {
    renditions = hlsRenditions(master.url, referer);
    renditions.forEach(function (r) {
      if (!seen[r.url]) {
        seen[r.url] = true;
        options.push({
          url: r.url,
          referer: referer,
          quality: r.quality,
          label: (r.quality > 0 ? r.quality + "p · " : "") + "HLS"
        });
      }
    });
    if (renditions.length && renditions[0].quality > 0) {
      master.quality = renditions[0].quality;
    }
  }
  var standard = sources.standard || {};
  var mp4Options = [];
  (Array.isArray(standard.h264) ? standard.h264 : []).forEach(function (entry) {
    if (!entry || entry.quality === "auto") {
      return;
    }
    var height = qualityOf(entry.quality || entry.label || "");
    mp4Options.push({ raw: entry.url, height: height });
  });
  mp4Options.sort(function (a, b) {
    return b.height - a.height;
  });
  mp4Options.forEach(function (option) {
    addOption(option.raw, option.height, (option.height > 0 ? option.height + "p · " : "") + "MP4");
  });
  addOption(h264.fallback, master ? master.quality : 0, "自動 · HLS（備用）");
  var av1 = hls.av1 || {};
  addOption(av1.url, master ? master.quality : 0, "自動 · HLS (AV1)");
  if (!options.length) {
    if (data.avPlaceholderComponent) {
      throw new Error("xHamster 呢條影片需要登入並通過年齡驗證，暫時無法播放");
    }
    throw new Error("xHamster 未返回播放源");
  }
  var primary = options[0];
  var media = { url: primary.url, referer: primary.referer, quality: primary.quality, label: primary.label };
  media.variants = options.slice();
  return media;
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// The site has no public suggest endpoint we can call; suggestions
// derive terms from the search page's category selector and the
// channels of the top hits (cached per query, fails soft with [] —
// it fires while typing and must never throw). recommendations is
// the home recommended feed, optionally narrowed to one category.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "xhamster:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var data = pageData(SITE + "/search?" + searchQuery(keyword, 1, null));
    var needle = keyword.toLowerCase();
    var out = [];
    var seen = {};
    function add(term) {
      term = String(term || "").trim();
      var lower = term.toLowerCase();
      if (term && term.length <= 40 && lower.indexOf(needle) >= 0 && !seen[lower] && out.length < 8) {
        seen[lower] = true;
        out.push(term);
      }
    }
    var selector = ((data.filters || {}).categoriesSelectorProps || {}).options;
    (Array.isArray(selector) ? selector : []).forEach(function (option) {
      add(option && option.label);
    });
    var rows = rowsOf(data, true) || [];
    rows.forEach(function (row) {
      add(row && row.landing && row.landing.name);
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
    category = "recommended";
  }
  var data = pageData(listingUrl(category, page, null));
  var result = listResult(data, page, category, false);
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
    throw new Error("xHamster 條目 ID 無效");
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
