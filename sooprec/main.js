// SOOP录播 (vod.sooplive.co.kr) module for Hopeapp.
// Public SOOP VOD APIs (no login needed for public recordings):
// listings come from the site's own search API
// (sch.sooplive.co.kr/api.php, m=vodSearch, szFileType=REVIEW);
// detail/playback from api.m.sooplive.co.kr/station/video/a/view
// (POST nTitleNo + nApiLevel=10), whose files[] entries carry the
// per-part HLS manifest URL on the SOOP VOD CDN. The three feeds
// （性感舞蹈／比基尼／內衣） are the site's real video searches for
// 섹시댄스 / 비키니 / 란제리 sorted by view count, exactly as the
// reference plugin defines them. Only rows the plugin accepts are
// surfaced: file_type REVIEW + vod_category 00130000 + a matching
// original hashtag, and public-only (no 19+ grade, PPV, fan/sub
// or non-OPEN_ALL rows); detail enforces the same scope plus the
// site's public/paid flags, so login- or subscription-only VODs
// error instead of listing dead ends. Media CDN hosts rotate, so
// media URLs are returned through host.prepareWebMedia (media URLs
// are not gated by the manifest host list; only host.fetch is).
// Logic ported from the iDuanju hp-soop-recording plugin (itself
// converted from Hentai-Park soop_recording.js), rewritten to the
// Hopeapp contract. If Cloudflare ever fronts a request, fetchJson
// throws CF_CHALLENGE so the app's browserFetch self-heal can offer
// in-app verification.
var SITE = "https://vod.sooplive.co.kr";
var SEARCH_API = "https://sch.sooplive.co.kr/api.php";
var VIEW_API = "https://api.m.sooplive.co.kr/station/video/a/view";
var FILE_TYPE = "REVIEW";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var ID_PATTERN = /^[1-9]\d{0,11}$/;
var PART_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;

// Titles advertising minors / non-consensual / hidden-camera content
// are never surfaced in listings (same guard as the koreanbj module).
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

function checkChallenge(body) {
  var head = String(body || "").slice(0, 16384);
  if (head.indexOf("Just a moment") >= 0 ||
      head.indexOf("challenges.cloudflare.com") >= 0 ||
      head.indexOf("_cf_chl_opt") >= 0) {
    throw new Error("SOOP录播 CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
}

function fetchJson(url, referer, formBody) {
  var request = {
    url: url,
    headers: { Referer: referer || SITE + "/", "User-Agent": USER_AGENT },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  };
  if (formBody !== undefined && formBody !== null) {
    request.method = "POST";
    request.headers["Content-Type"] = "application/x-www-form-urlencoded";
    request.body = formBody;
  }
  var res = host.fetch(request);
  var body = String(res.body || "");
  checkChallenge(body);
  if (res.blocked) {
    throw new Error("SOOP录播 CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("SOOP录播 請求失敗（HTTP " + res.status + "）");
  }
  try {
    return JSON.parse(body);
  } catch (error) {
    throw new Error("SOOP录播 返回了無效的數據");
  }
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// The plugin's three feeds are the site's main categories; each is a
// real VOD search for the Korean keyword, sorted by view count.
var CATEGORIES = [
  { id: "sexyDance", name: "性感舞蹈", keyword: "섹시댄스" },
  { id: "bikini", name: "比基尼", keyword: "비키니" },
  { id: "lingerie", name: "內衣", keyword: "란제리" }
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
  return categoryDef(category) !== null;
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

// Live-verified search API values: szOrder view_cnt （最多觀看） and
// reg_date （最新） reorder results; other values fall back to the
// default relevance order and are not offered. szTerm 1year is the
// plugin default; all / 1month / 1week / 1day are real windows.
var SORT_VALUES = ["view_cnt", "reg_date"];
var TERM_VALUES = ["all", "1month", "1week", "1day"];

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
        { id: "view_cnt", name: "最多觀看" },
        { id: "reg_date", name: "最新" }
      ]
    },
    {
      id: "term",
      name: "時間",
      options: [
        { id: "", name: "近一年" },
        { id: "all", name: "全部時間" },
        { id: "1month", name: "近一月" },
        { id: "1week", name: "近一週" },
        { id: "1day", name: "近一日" }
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

// Minimal https URL split (no URL global in the module runtime).
// Returns null unless the URL is https with no userinfo/port/hash.
function parseHttpsUrl(raw) {
  var text = decodeHtml(raw || "");
  var match = /^https:\/\/([^/?#@]+)([^?#]*)(?:\?([^#]*))?$/.exec(text);
  if (!match || text.indexOf("#") >= 0) {
    return null;
  }
  var authority = match[1];
  if (authority.indexOf(":") >= 0) {
    return null;
  }
  return {
    href: text,
    hostname: authority.toLowerCase(),
    pathname: match[2] || "/",
    query: match[3] || ""
  };
}

// The site still hands out http:// cover URLs; upgrade to https.
// Cover CDN hosts rotate, so any public https host is accepted.
function coverOf(value) {
  var text = decodeHtml(value || "");
  if (text.indexOf("http://") === 0) {
    text = "https://" + text.slice(7);
  } else if (text.indexOf("//") === 0) {
    text = "https:" + text;
  }
  var parsed = parseHttpsUrl(text);
  return parsed ? parsed.href : "";
}

function tagList(values) {
  var tags = [];
  if (!Array.isArray(values)) {
    return tags;
  }
  values.forEach(function (value) {
    if (typeof value === "string" && value.trim() && tags.length < 24) {
      tags.push(value.trim());
    }
  });
  return tags;
}

// Plugin matchesFocus: original work type + category + hashtags only
// (never the age grade or the search title).
function matchesFocus(row) {
  if (!row || row.file_type !== FILE_TYPE || String(row.vod_category) !== "00130000") {
    return false;
  }
  var tags = tagList(row.hash_tags);
  function has(pattern) {
    for (var i = 0; i < tags.length; i++) {
      if (pattern.test(tags[i])) {
        return true;
      }
    }
    return false;
  }
  return has(/^(?:섹시댄스|섹시여캠|섹시남캠|비키니|란제리)$/) ||
    (has(/^(?:여캠|남캠|신입여캠|신입남캠)$/) && has(/^섹시$/) && has(/^댄스$/));
}

function numOf(value) {
  var n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

// Plugin item() public-only guards: 19+ grade, PPV, fan/subscriber
// or non-OPEN_ALL rows are not playable without the original site's
// login/subscription, so they never surface in listings.
function isPublicRow(row) {
  if (numOf(row.grade) >= 19 || row.ppv || row.ppv_yn === "Y") {
    return false;
  }
  if (numOf(row.fan_flag) > 0 || numOf(row.subs_flag) > 0) {
    return false;
  }
  if (row.auth && row.auth !== "OPEN_ALL") {
    return false;
  }
  return true;
}

function formatSeconds(total) {
  var n = Math.floor(total);
  var hours = Math.floor(n / 3600);
  var minutes = Math.floor(n / 60) % 60;
  var seconds = n % 60;
  function pad(v) {
    return (v < 10 ? "0" : "") + v;
  }
  return hours > 0 ? hours + ":" + pad(minutes) + ":" + pad(seconds) : minutes + ":" + pad(seconds);
}

function durationText(row) {
  var text = String((row && row.duration) || "").trim();
  if (/^\d+:\d{2}(:\d{2})?$/.test(text)) {
    return text;
  }
  var ms = numOf(row && (row.total_file_duration !== undefined && row.total_file_duration !== null ? row.total_file_duration : row.vod_duration));
  return ms > 0 ? formatSeconds(ms / 1000) : "";
}

function itemFromRow(row, category) {
  if (!matchesFocus(row) || !isPublicRow(row)) {
    return null;
  }
  var sourceId = String(row.title_no || "");
  var title = decodeHtml(String(row.title || ""));
  if (!ID_PATTERN.test(sourceId) || !title || !safeTitle(title)) {
    return null;
  }
  var vertical = row.v_thumb || (row.use_vertical_thumbnail ? row.vertical_thumbnail_path : "");
  var cover = coverOf(vertical || row.thumbnail_path || row.thumbnail);
  if (!cover) {
    return null;
  }
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: title,
    name: title,
    cover: cover,
    coverUrl: cover,
    remark: durationText(row),
    views: String(row.view_cnt === undefined || row.view_cnt === null ? "" : row.view_cnt).replace(/[^0-9]/g, ""),
    tags: tagList(row.hash_tags),
    categoryName: categoryName(category)
  };
}

function searchApi(keyword, page, sort, term, category) {
  var url = SEARCH_API + "?l=DF&m=vodSearch&w=webk&isMobile=0&szType=json&c=UTF-8&v=5.0" +
    "&tab=vod&isHashSearch=0&szKeyword=" + encodeURIComponent(keyword) +
    "&szFileType=" + FILE_TYPE + "&szTerm=" + term +
    "&nPageNo=" + page + "&nListCnt=30&location=total_search&szOrder=" + sort;
  var data = fetchJson(url, SITE + "/");
  if (!data || Number(data.RESULT) !== 1 || !Array.isArray(data.DATA) ||
      typeof data.HAS_MORE_LIST !== "boolean" ||
      data.DATA.some(function (row) {
        return !row || !row.title_no || !row.title || typeof row.file_type !== "string";
      })) {
    throw new Error("SOOP录播 返回了無效的數據");
  }
  var items = [];
  var seen = {};
  data.DATA.forEach(function (row) {
    var item = itemFromRow(row, category);
    if (item && !seen[item.sourceId]) {
      seen[item.sourceId] = true;
      items.push(item);
    }
  });
  // An empty filtered page keeps the site's own pagination state;
  // it never falls back to unrelated videos.
  return { items: items, hasMore: data.HAS_MORE_LIST };
}

function catalogPage(page, category, filters) {
  var def = categoryDef(category);
  if (!def) {
    throw new Error("SOOP录播 没有分类 " + category);
  }
  var current = pageOf(page);
  var sort = filterPick(filters, "sort", SORT_VALUES) || "view_cnt";
  var term = filterPick(filters, "term", TERM_VALUES) || "1year";
  return searchApi(def.keyword, current, sort, term, def.id);
}

function search(page, query, filters) {
  var keyword = String(query || "").trim().slice(0, 80);
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var sort = filterPick(filters, "sort", SORT_VALUES) || "view_cnt";
  var term = filterPick(filters, "term", TERM_VALUES) || "1year";
  return searchApi(keyword, current, sort, term, "");
}

// Plugin metadata(): the view API response, scope- and access-checked.
function metadata(sourceId) {
  var id = String(sourceId || "").trim();
  if (!ID_PATTERN.test(id)) {
    throw new Error("SOOP录播 錄播編號無效");
  }
  var response = fetchJson(VIEW_API, SITE + "/player/" + id,
    "nTitleNo=" + encodeURIComponent(id) + "&nApiLevel=10");
  var data = response && typeof response === "object" ? response.data : null;
  if (data && Number(data.code) === -6221) {
    throw new Error("SOOP录播 没有找到這一條錄播");
  }
  if (data && Number(data.code) === -6205) {
    throw new Error("SOOP录播 這一條錄播暫不可播放");
  }
  if (!response || Number(response.result) !== 1 || !data || typeof data !== "object") {
    throw new Error("SOOP录播 返回了無效的數據");
  }
  if (Number(data.code) < 0) {
    throw new Error("SOOP录播 這一條錄播暫不可播放");
  }
  if (String(data.title_no) !== id) {
    throw new Error("SOOP录播 没有找到這一條錄播");
  }
  if (!matchesFocus(data)) {
    throw new Error("SOOP录播 這一條錄播不符合本站範圍");
  }
  if (data.adult_status === "notLogin" || data.sub_upload_type || data.is_paid || data.is_ppv) {
    throw new Error("SOOP录播 這一條錄播需要原站認證或訂閱");
  }
  if (data.flag !== "SUCCEED" || Number(data.is_public) !== 1) {
    throw new Error("SOOP录播 這一條錄播暫不可播放");
  }
  if (!data.title || !Array.isArray(data.files)) {
    throw new Error("SOOP录播 返回了無效的數據");
  }
  return data;
}

// Plugin parts(): every file must be visible, ids/orders unique.
function partsOf(data) {
  if (!data.files.length || data.files.some(function (file) { return !file || file.hide !== "N"; })) {
    throw new Error("SOOP录播 這一條錄播暫不可播放");
  }
  var parts = data.files.map(function (file) {
    var idx = Number(file.idx);
    var partId = String(file.file_info_key || (Number.isSafeInteger(idx) && idx > 0 ? idx : ""));
    var order = Number(file.file_order);
    if (!PART_PATTERN.test(partId) || !Number.isInteger(order) || order < 1) {
      throw new Error("SOOP录播 返回了無效的數據");
    }
    return { id: partId, order: order, file: file };
  }).sort(function (a, b) { return a.order - b.order; });
  var seenIds = {};
  var seenOrders = {};
  parts.forEach(function (part) {
    if (seenIds[part.id] || seenOrders[part.order]) {
      throw new Error("SOOP录播 返回了無效的數據");
    }
    seenIds[part.id] = true;
    seenOrders[part.order] = true;
  });
  return parts;
}

function detail(sourceId) {
  var id = String(sourceId || "").trim();
  var data = metadata(id);
  var parts = partsOf(data);
  var title = decodeHtml(String(data.title));
  var cover = coverOf(data.thumb);
  var tags = tagList(data.hash_tags);
  var lines = [];
  if (data.writer_nick) {
    lines.push("主播：" + String(data.writer_nick));
  }
  var duration = durationText(data);
  if (duration) {
    lines.push("時長：" + duration);
  }
  if (tags.length) {
    lines.push("標籤：" + tags.join("、"));
  }
  var intro = lines.join("\n");
  var onlineDate = (/^\d{4}-\d{2}-\d{2}/.exec(String(data.write_tm || "")) || [""])[0];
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
    totalEpisode: parts.length,
    episodeCount: parts.length
  };
  var chapters = parts.map(function (part, index) {
    return {
      id: host.chapterId(id, part.id),
      source: host.source,
      title: String(index + 1),
      currentEpisode: index + 1,
      pageUrl: SITE + "/player/" + id,
      referer: SITE + "/"
    };
  });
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
  return "";
}

function partIdOfTask(task, sourceId) {
  var chapter = (task && task.chapter) || {};
  var chapterId = String(chapter.id || "");
  var prefix = host.source + ":" + sourceId + ":";
  if (chapterId.indexOf(prefix) === 0) {
    var partId = chapterId.slice(prefix.length).trim();
    if (PART_PATTERN.test(partId)) {
      return partId;
    }
  }
  return "";
}

function resolveMedia(task) {
  var sourceId = sourceIdOfTask(task);
  if (!sourceId) {
    throw new Error("SOOP录播 播放信息無效，請刷新詳情");
  }
  // Playback re-fetches the media and re-checks scope/access, so a
  // stale detail can never bypass the public-only rules.
  var data = metadata(sourceId);
  var parts = partsOf(data);
  var wantedId = partIdOfTask(task, sourceId);
  var part = null;
  parts.forEach(function (candidate) {
    if (!part && wantedId && candidate.id === wantedId) {
      part = candidate;
    }
  });
  if (!part) {
    var chapter = (task && task.chapter) || {};
    var current = Number(chapter.currentEpisode);
    if (Number.isFinite(current) && current >= 1 && current <= parts.length) {
      part = parts[Math.floor(current) - 1];
    } else if (parts.length === 1) {
      part = parts[0];
    }
  }
  if (!part) {
    throw new Error("SOOP录播 播放信息無效，請刷新詳情");
  }
  var rawUrl = decodeHtml(String((part.file && part.file.file) || ""));
  if (rawUrl.indexOf("//") === 0) {
    rawUrl = "https:" + rawUrl;
  } else if (rawUrl.charAt(0) === "/") {
    rawUrl = SITE + rawUrl;
  }
  var mediaUrl = parseHttpsUrl(rawUrl);
  if (!mediaUrl || !/\.m3u8$/i.test(mediaUrl.pathname)) {
    throw new Error("SOOP录播 這一條錄播暫不可播放");
  }
  var referer = SITE + "/player/" + sourceId;
  var media = host.prepareWebMedia({ url: mediaUrl.href, referer: referer, quality: 720, label: "原画 · HLS" }, "SOOP录播");
  var result = {
    url: media.url,
    referer: media.referer || referer,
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
// The site has no autocomplete endpoint; suggestions are titles from
// the top search hits (cached per query, fails soft with [] — it
// fires while typing and must never throw). Recommendations page
// through the default 性感舞蹈 feed with the page number as cursor.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "sooprec:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var result = searchApi(keyword.slice(0, 80), 1, "view_cnt", "1year", "");
    var needle = keyword.toLowerCase();
    var out = [];
    var seen = {};
    result.items.forEach(function (item) {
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
  var result = searchApi(CATEGORIES[0].keyword, current, "view_cnt", "1year", CATEGORIES[0].id);
  var items = result.items.filter(function (item) {
    return !exclude[item.id] && !exclude[item.sourceId];
  });
  return { items: items, cursor: result.hasMore ? String(current + 1) : "", hasMore: result.hasMore };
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
    throw new Error("SOOP录播 條目 ID 無效");
  }
  var cover = coverOf(metadata(sid).thumb);
  if (!cover) {
    throw new Error("SOOP录播 封面暫不可用");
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
