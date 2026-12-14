// iXXX (ixxx.com) module for Hopeapp.
// iXXX is a cross-site adult video search index: listing cards on
// /rating and /c/<slug> (and /search/<query>) link out through
// /out/?l=<base64> to the hosting site. The decoded external URL is
// the work id (base64url-encoded as sourceId). Playback prefers a
// native stream extracted from the upstream page for the common
// providers (Eporner, xHamster family, the videofile.php family,
// PornTop, KVS flashvars sites, plain <video> sites); everything
// else falls back to web playback of the external page through
// host.prepareWebMedia. Public pages only, no login.
// If Cloudflare fronts a request, fetchHtml throws CF_CHALLENGE so
// the app's browserFetch self-heal can offer in-app verification.
var SITE = "https://www.ixxx.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,80}$/;
var SOURCE_ID_PATTERN = /^[A-Za-z0-9_-]{8,4000}$/;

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
    throw new Error("iXXX CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
}

function fetchHtml(url, referer) {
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
    throw new Error("iXXX 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function fetchJson(url, referer) {
  var res = host.fetch({
    url: url,
    headers: { Referer: referer || SITE + "/", "User-Agent": USER_AGENT },
    timeoutMs: 30000,
    limit: 2 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String(res.body || "");
  checkChallenge(body);
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("iXXX 請求失敗（HTTP " + res.status + "）");
  }
  try {
    return JSON.parse(body);
  } catch (error) {
    throw new Error("iXXX 返回了無效的數據");
  }
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// —— base64 (pure JS; the module runtime has no atob/btoa) ——
var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function b64DecodeToString(value) {
  var s = String(value || "").replace(/[\s=]+/g, "");
  var out = "";
  var buf = 0;
  var bits = 0;
  for (var i = 0; i < s.length; i++) {
    var v = B64.indexOf(s[i]);
    if (v < 0) {
      continue;
    }
    buf = (buf << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out += String.fromCharCode((buf >> bits) & 0xff);
    }
  }
  return out;
}

function b64EncodeString(value) {
  var s = String(value || "");
  var out = "";
  for (var i = 0; i < s.length; i += 3) {
    var a = s.charCodeAt(i) & 0xff;
    var b = i + 1 < s.length ? s.charCodeAt(i + 1) & 0xff : 0;
    var c = i + 2 < s.length ? s.charCodeAt(i + 2) & 0xff : 0;
    var n = (a << 16) | (b << 8) | c;
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] +
      (i + 1 < s.length ? B64[(n >> 6) & 63] : "=") +
      (i + 2 < s.length ? B64[n & 63] : "=");
  }
  return out;
}

function sourceIdOfUrl(url) {
  return b64EncodeString(unescape(encodeURIComponent(url))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function urlOfSourceId(sourceId) {
  var text = String(sourceId || "").replace(/-/g, "+").replace(/_/g, "/");
  var raw = b64DecodeToString(text);
  try {
    return decodeURIComponent(escape(raw));
  } catch (error) {
    return raw;
  }
}

function externalUrl(value) {
  if (typeof value !== "string" || value.length > 4096 || /[\x00-\x20\\]/.test(value)) {
    return null;
  }
  var match = /^(https?):\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)+)(?:\/[^\s#]*)?$/i.exec(value);
  if (!match) {
    return null;
  }
  var hostName = match[2].toLowerCase();
  if (/(?:^|\.)(?:localhost|local|internal|test|invalid)$/.test(hostName)) {
    return null;
  }
  var url = value.split("#")[0];
  url = url.replace(/([?&])(?:utm_[^=&]+|trx|ref|referrer|aff_id|affiliate_id)=[^&]*/gi, "$1");
  url = url.replace(/\?&/, "?").replace(/&&+/g, "&").replace(/[?&]$/, "");
  return url;
}

// /out/?l=<base64> carries the external URL inside a binary blob;
// extract the first http(s) URL, same as the reference plugin.
function targetOfOutHref(href) {
  var match = /\/out\/\?[^"']*?\bl=([A-Za-z0-9%+/=]+)/.exec(String(href || ""));
  if (!match) {
    return null;
  }
  var value = match[1];
  try {
    value = decodeURIComponent(value);
  } catch (error) {}
  if (value.length > 16384 || !/^[a-zA-Z0-9+/]*={0,2}$/.test(value)) {
    return null;
  }
  var raw = b64DecodeToString(value);
  var found = /https?:\/\/[\x21-\x7e]+/.exec(raw);
  return found ? externalUrl(found[0]) : null;
}

// —— categories: the rating feed plus the site's main categories.
// Any other /c/<slug> still works through validCategory/catalogPage.
var FEEDS = [
  { id: "rating", name: "排行榜" }
];

var CATEGORIES = [
  { id: "massage", name: "按摩" },
  { id: "milf", name: "熟女" },
  { id: "big-tits", name: "巨乳" },
  { id: "big-ass", name: "大屁股" },
  { id: "amateur", name: "業餘" },
  { id: "real-amateur", name: "真實業餘" },
  { id: "homemade", name: "自拍" },
  { id: "wife-homemade", name: "人妻自拍" },
  { id: "pov-point-of-view", name: "POV" },
  { id: "lesbian", name: "女同" },
  { id: "threesome", name: "3P" },
  { id: "anal", name: "肛交" },
  { id: "blowjob", name: "口交" },
  { id: "creampie", name: "中出" },
  { id: "squirt", name: "潮吹" },
  { id: "hardcore", name: "硬核" },
  { id: "fetish", name: "戀物" },
  { id: "toys", name: "玩具" },
  { id: "ebony", name: "黑人" },
  { id: "asian", name: "亞洲" },
  { id: "japanese", name: "日本" },
  { id: "uncensored", name: "無碼" },
  { id: "vintage", name: "經典" },
  { id: "vr", name: "VR" },
  { id: "4k", name: "4K" },
  { id: "swinger", name: "換妻" },
  { id: "stripper", name: "脫衣舞" },
  { id: "thick", name: "豐滿" },
  { id: "bbw", name: "BBW" },
  { id: "mature", name: "成熟" },
  { id: "old-and-young", name: "老少" },
  { id: "young-and-old", name: "少老" },
  { id: "roleplay", name: "角色扮演" },
  { id: "cosplay", name: "Cosplay" },
  { id: "public", name: "公開" },
  { id: "outdoor", name: "戶外" },
  { id: "office", name: "辦公室" },
  { id: "casting", name: "試鏡" },
  { id: "compilation", name: "合集" },
  { id: "taboo-fantasy", name: "禁忌幻想" }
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

// Listing filter form (live-verified on /rating and /c/<slug>):
// filter[order_by] / filter[quality] / filter[duration] /
// filter[advertiser_publish_date] / filter[virtual_reality].
var SORT_VALUES = ["rating", "popular", "date", "duration"];
var QUALITY_VALUES = ["hd", "4k"];
var DURATION_VALUES = ["60", "300", "600", "1200", "1800", "3600", "0-600", "0-1200"];
var DATE_VALUES = ["1D", "2D", "7D", "1M", "3M", "1Y"];
var VR_VALUES = ["vr-device-needed"];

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
        { id: "rating", name: "評分" },
        { id: "popular", name: "熱門" },
        { id: "date", name: "日期" },
        { id: "duration", name: "時長" }
      ]
    },
    {
      id: "quality",
      name: "畫質",
      options: [
        { id: "", name: "全部" },
        { id: "hd", name: "HD" },
        { id: "4k", name: "4K" }
      ]
    },
    {
      id: "duration",
      name: "時長",
      options: [
        { id: "", name: "全部" },
        { id: "60", name: "1分鐘+" },
        { id: "300", name: "5分鐘+" },
        { id: "600", name: "10分鐘+" },
        { id: "1200", name: "20分鐘+" },
        { id: "1800", name: "30分鐘+" },
        { id: "3600", name: "60分鐘+" },
        { id: "0-600", name: "10分鐘內" },
        { id: "0-1200", name: "20分鐘內" }
      ]
    },
    {
      id: "date",
      name: "發布時間",
      options: [
        { id: "", name: "全部" },
        { id: "1D", name: "1天內" },
        { id: "2D", name: "2天內" },
        { id: "7D", name: "7天內" },
        { id: "1M", name: "1個月內" },
        { id: "3M", name: "3個月內" },
        { id: "1Y", name: "1年內" }
      ]
    },
    {
      id: "vr",
      name: "VR",
      options: [
        { id: "", name: "全部" },
        { id: "vr-device-needed", name: "VR" }
      ]
    }
  ];
}

function filterPick(filterValues, id, allowed) {
  if (!filterValues || typeof filterValues !== "object") {
    return "";
  }
  var value = filterValues[id];
  if (value === undefined || value === null) {
    return "";
  }
  var text = String(value).trim();
  if (allowed && allowed.indexOf(text) < 0) {
    return "";
  }
  return text;
}

function listingQuery(page, filterValues) {
  var parts = [];
  var sort = filterPick(filterValues, "sort", SORT_VALUES);
  if (sort) {
    parts.push("filter%5Border_by%5D=" + encodeURIComponent(sort));
  }
  var quality = filterPick(filterValues, "quality", QUALITY_VALUES);
  if (quality) {
    parts.push("filter%5Bquality%5D=" + encodeURIComponent(quality));
  }
  var duration = filterPick(filterValues, "duration", DURATION_VALUES);
  if (duration) {
    parts.push("filter%5Bduration%5D=" + encodeURIComponent(duration));
  }
  var date = filterPick(filterValues, "date", DATE_VALUES);
  if (date) {
    parts.push("filter%5Badvertiser_publish_date%5D=" + encodeURIComponent(date));
  }
  var vr = filterPick(filterValues, "vr", VR_VALUES);
  if (vr) {
    parts.push("filter%5Bvirtual_reality%5D=" + encodeURIComponent(vr));
  }
  if (page > 1) {
    parts.push("page=" + page);
  }
  return parts.length ? "?" + parts.join("&") : "";
}

function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var chunks = String(html || "").split("<div class=\"card sub");
  for (var i = 1; i < chunks.length; i++) {
    var chunk = chunks[i].slice(0, 8000);
    var linkMatch = /<a class="item-link[^"]*" href="(\/out\/\?[^"]+)"[^>]*title="([^"]*)"/.exec(chunk);
    if (!linkMatch) {
      continue;
    }
    var target = targetOfOutHref(decodeHtml(linkMatch[1]));
    var title = decodeHtml(linkMatch[2]);
    if (!target || !title || !safeTitle(title)) {
      continue;
    }
    var sourceId = sourceIdOfUrl(target);
    if (seen[sourceId]) {
      continue;
    }
    seen[sourceId] = true;
    var coverMatch = /<img[^>]*src="([^"]+)"/.exec(chunk);
    var cover = coverMatch ? decodeHtml(coverMatch[1]) : "";
    var badgeMatch = /<span class="badge[^"]*">\s*([^<]+)</.exec(chunk);
    var duration = badgeMatch ? decodeHtml(badgeMatch[1]) : "";
    var scoreMatch = /item-score[^>]*>(?:<i[^>]*><\/i>)?\s*([^<]+)</.exec(chunk);
    var score = scoreMatch ? decodeHtml(scoreMatch[1]) : "";
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: duration,
      views: score,
      tags: [],
      categoryName: categoryName(category)
    });
  }
  return items;
}

function maxPageOf(html) {
  var max = 1;
  var pattern = /[?&]page=(\d+)/g;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    var value = parseInt(match[1], 10);
    if (value > max) {
      max = value;
    }
  }
  return max;
}

function catalogPage(page, category, filterValues) {
  if (!validCategory(category)) {
    throw new Error("iXXX 没有分类 " + category);
  }
  var current = pageOf(page);
  var path = feedDef(category) ? "/rating" : "/c/" + category;
  var html = fetchHtml(SITE + path + listingQuery(current, filterValues));
  var items = cardsFromHtml(html, category);
  return { items: items, hasMore: items.length > 0 && current < maxPageOf(html) };
}

function search(page, query, filterValues) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var html = fetchHtml(SITE + "/search/" + encodeURIComponent(keyword) + listingQuery(current, filterValues));
  var items = cardsFromHtml(html, "");
  return { items: items, hasMore: items.length > 0 && current < maxPageOf(html) };
}

function titleOfUrl(url) {
  var path = String(url || "").replace(/^https?:\/\/[^/]+/, "").split("?")[0];
  var parts = path.split("/").filter(function (p) { return p; });
  for (var i = parts.length - 1; i >= 0; i--) {
    var slug = parts[i];
    try {
      slug = decodeURIComponent(slug);
    } catch (error) {}
    if (/^[a-z0-9][a-z0-9-]{7,}$/i.test(slug) && slug.indexOf("-") >= 0) {
      var words = slug.replace(/[-_]+/g, " ").trim();
      return words.charAt(0).toUpperCase() + words.slice(1);
    }
  }
  var hostMatch = /^https?:\/\/([^/]+)/.exec(String(url || ""));
  return hostMatch ? hostMatch[1] : "iXXX";
}

function detail(sourceId) {
  var sid = String(sourceId || "").trim();
  if (!SOURCE_ID_PATTERN.test(sid)) {
    throw new Error("iXXX 影片編號無效");
  }
  var url = externalUrl(urlOfSourceId(sid));
  if (!url) {
    throw new Error("iXXX 影片編號無效");
  }
  var title = titleOfUrl(url);
  var drama = {
    id: host.dramaId(sid),
    source: host.source,
    sourceId: sid,
    title: title,
    name: title,
    desc: "",
    intro: "",
    cover: "",
    coverUrl: "",
    tags: [],
    categoryName: "",
    onlineDate: "",
    totalEpisode: 1,
    episodeCount: 1
  };
  var chapters = [{
    id: host.chapterId(sid, "1"),
    source: host.source,
    title: "1",
    currentEpisode: 1,
    pageUrl: url,
    referer: SITE + "/"
  }];
  return { drama: drama, chapters: chapters };
}

// —— upstream native extraction (ported logic from the reference
// plugin; public pages only, no eval of remote code) ——

function hostOf(url) {
  var match = /^https?:\/\/([^/:]+)/i.exec(String(url || ""));
  return match ? match[1].toLowerCase() : "";
}

function upstreamProfile(url) {
  var hostName = hostOf(url);
  var profiles = [
    { kind: "xh", pages: ["xh.partners", "xh.video", "xhamster.com", "xhsocial.com"] },
    { kind: "file", pages: ["abxxx.tube", "abxxx.com"], base: "https://abxxx.com" },
    { kind: "file", pages: ["vid-xm.com", "xmilf.com"], base: "https://xmilf.com" },
    { kind: "file", pages: ["videotxxx.com", "txxx.me"], base: "https://txxx.me" },
    { kind: "file", pages: ["videopornl.com", "pornl.com"], base: "https://pornl.com" },
    { kind: "porntop", pages: ["vid-pt.com", "porntop.com"], base: "https://porntop.com" },
    { kind: "kvs", pages: ["xozilla.xxx"] },
    { kind: "kvs", pages: ["pornid.xxx", "avideos.xxx"] },
    { kind: "kvs", pages: ["theyarehuge.com"] },
    { kind: "kvs", pages: ["inxxx.com"] },
    { kind: "kvs", pages: ["dafreeporn.com"] },
    { kind: "kvs", pages: ["xhand.net"] },
    { kind: "kvs", pages: ["amateur8.com"] },
    { kind: "kvs", pages: ["maturetubehere.com"] },
    { kind: "kvs", pages: ["sortporn.com"] },
    { kind: "kvs", pages: ["lesbian8.com"] },
    { kind: "html", pages: ["pornone.com"] },
    { kind: "html", pages: ["ok.xxx"] }
  ];
  for (var i = 0; i < profiles.length; i++) {
    for (var j = 0; j < profiles[i].pages.length; j++) {
      var domain = profiles[i].pages[j];
      if (hostName === domain || hostName.slice(-(domain.length + 1)) === "." + domain) {
        return profiles[i];
      }
    }
  }
  return null;
}

function scriptObject(html, pattern) {
  var match = pattern.exec(html);
  if (!match) {
    return "";
  }
  var start = match.index + match[0].length;
  var depth = 0;
  var quote = "";
  var escaped = false;
  for (var i = start; i < html.length; i++) {
    var c = html[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (c === "\\") escaped = true;
      else if (c === quote) quote = "";
    } else if (c === "\"" || c === "'") {
      quote = c;
    } else if (c === "{") {
      depth++;
    } else if (c === "}" && --depth === 0) {
      return html.slice(start, i + 1);
    }
  }
  return "";
}

function jsonObject(html, pattern) {
  try {
    return JSON.parse(scriptObject(html, pattern));
  } catch (error) {
    return null;
  }
}

var VIDEO_FILE_MAP = { "Ѕ": "S", "І": "I", "Ј": "J", "А": "A", "В": "B", "Е": "E", "К": "K", "М": "M", "Н": "H", "О": "O", "Р": "P", "С": "C", "Х": "X", ",": "/", ".": "+", "~": "=" };

function decodeVideoFile(value) {
  if (typeof value !== "string" || value.length > 65536) {
    return "";
  }
  try {
    return b64DecodeToString(value.replace(/[ЅІЈАВЕКМНОРСХ,.~]/g, function (c) { return VIDEO_FILE_MAP[c]; }));
  } catch (error) {
    return "";
  }
}

function videoFileVariants(base, id, encoded) {
  var data;
  if (encoded) {
    try {
      data = JSON.parse(decodeVideoFile(encoded));
    } catch (error) {
      throw new Error("iXXX 成人视频详情解析失败");
    }
  } else {
    data = fetchJson(base + "/api/videofile.php?video_id=" + encodeURIComponent(id) + "&lifetime=8640000", base + "/");
  }
  if (!Array.isArray(data)) {
    throw new Error("iXXX 成人视频详情解析失败");
  }
  var candidates = [];
  data.slice(0, 16).forEach(function (entry) {
    var url = decodeVideoFile(entry && entry.video_url);
    if (url.charAt(0) === "/" && url.charAt(1) !== "/") {
      url = base + url;
    } else if (url.slice(0, 2) === "//") {
      url = "https:" + url;
    }
    var format = Array.isArray(entry && entry.format) ? entry.format[0] : (entry && entry.format);
    if (!/^https:\/\//.test(url) || [".mp4", "_hq.mp4", "_sd.mp4", "_lq.mp4"].indexOf(format) < 0) {
      return;
    }
    var rank = format === "_hq.mp4" ? 3 : format === ".mp4" ? 2 : 1;
    candidates.push({ url: url, quality: 0, rank: rank, label: format === "_hq.mp4" ? "高清" : format === ".mp4" ? "MP4" : "标清", referer: base + "/" });
  });
  candidates.sort(function (a, b) { return b.rank - a.rank; });
  return candidates.map(function (entry) {
    return { url: entry.url, quality: entry.quality, label: entry.label, referer: entry.referer };
  });
}

function decipherXh(value) {
  if (typeof value !== "string" || value.length > 16384) {
    return "";
  }
  function decode(hex) {
    if (!/^[a-f0-9]{12,}$/i.test(hex) || hex.length % 2) {
      return "";
    }
    var bytes = hex.match(/../g).map(function (x) { return parseInt(x, 16); });
    var algorithm = bytes[0];
    var state = bytes[1] | bytes[2] << 8 | bytes[3] << 16 | bytes[4] << 24;
    var out = "";
    for (var idx = 5; idx < bytes.length; idx++) {
      var byte = bytes[idx];
      var n;
      switch (algorithm) {
        case 1: state = (Math.imul(state, 1664525) + 1013904223) | 0; n = state; break;
        case 2: state ^= state << 13; state ^= state >>> 17; state ^= state << 5; n = state; break;
        case 3:
          state = (state + 0x9e3779b9) | 0; n = state; n ^= n >>> 16;
          n = Math.imul(n, 0x85ebca77); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae3d); n ^= n >>> 16; break;
        case 4:
          state = (state + 0x6d2b79f5) | 0; state = state << 7 | state >>> 25;
          n = (state + 0x9e3779b9) | 0; n ^= n >>> 11; n = Math.imul(n, 0x27d4eb2d); break;
        case 5: state ^= state << 7; state ^= state >>> 9; state ^= state << 8; state = (state + 0xa5a5a5a5) | 0; n = state; break;
        case 6: state = (Math.imul(state, 0x2c9277b5) + 0xac564b05) | 0; n = (state ^ state >>> 18) >>> (state >>> 27 & 31); break;
        case 7: state = (state + 0x9e3779b9) | 0; n = Math.imul(state ^ state << 5, 0x7feb352d); n ^= n >>> 15; n = Math.imul(n, 0x846ca68b); break;
        default: return "";
      }
      out += String.fromCharCode(byte ^ (n & 255));
    }
    return out;
  }
  if (/^[a-f0-9]+$/i.test(value)) {
    return decode(value);
  }
  var match = /^(https?:\/\/[^/]+)\/([a-f0-9]{12,})(\/.*)?$/i.exec(value);
  if (match) {
    var path = decode(match[2]);
    if (!path) {
      return "";
    }
    return match[1] + "/" + path + (match[3] || "");
  }
  return value;
}

function xhVariants(pageHtml, pageUrl, profile) {
  var data = jsonObject(pageHtml, /window\.initials\s*=\s*(?=\{)/);
  if ((!data || !data.xplayerSettings || !data.xplayerSettings.sources) && data && data.sharingComponent) {
    var canonical = data.sharingComponent.shareLink;
    if (typeof canonical === "string" && /^https:\/\//.test(canonical)) {
      var canonicalPath = canonical.replace(/^https?:\/\/[^/]+/, "");
      if (/^\/videos\/[^/]+$/.test(canonicalPath)) {
        pageHtml = fetchHtml(canonical, pageUrl);
        data = jsonObject(pageHtml, /window\.initials\s*=\s*(?=\{)/);
      }
    }
  }
  var sources = data && data.xplayerSettings ? data.xplayerSettings.sources : null;
  var out = [];
  function add(value, quality) {
    var decoded = decipherXh(value);
    var url = typeof decoded === "string" ? decoded.replace(/\\\//g, "/") : "";
    if (/^https:\/\//.test(url) && !out.some(function (x) { return x.url === url; })) {
      out.push({ url: url, quality: quality || 0, label: quality ? quality + "P" : "MP4", referer: pageUrl });
    }
  }
  var standard = sources && sources.standard && Array.isArray(sources.standard.h264) ? sources.standard.h264 : [];
  standard.forEach(function (entry) {
    var quality = parseInt(entry && entry.quality, 10) || 0;
    add(entry && entry.url, quality);
    add(entry && entry.fallback, quality);
  });
  if (sources && sources.hls && sources.hls.url) {
    add(sources.hls.url, 0);
  }
  if (sources && sources.mp4 && typeof sources.mp4 === "object" && !Array.isArray(sources.mp4)) {
    Object.keys(sources.mp4).forEach(function (label) {
      var quality = parseInt(String(label).replace(/\D/g, ""), 10) || 0;
      add(sources.mp4[label], quality);
    });
  }
  return out;
}

function literalFields(block) {
  var fields = {};
  var depth = 0;
  function readString(start, quote) {
    var text = "";
    var i = start;
    for (; i < block.length; i++) {
      var c = block[i];
      if (c === quote) {
        return { text: text, end: i };
      }
      if (c !== "\\") {
        text += c;
        continue;
      }
      var next = block[++i];
      if (next === "u" && /^[a-f0-9]{4}$/i.test(block.slice(i + 1, i + 5))) { text += String.fromCharCode(parseInt(block.slice(i + 1, i + 5), 16)); i += 4; }
      else if (next === "x" && /^[a-f0-9]{2}$/i.test(block.slice(i + 1, i + 3))) { text += String.fromCharCode(parseInt(block.slice(i + 1, i + 3), 16)); i += 2; }
      else text += ({ n: "\n", r: "\r", t: "\t" }[next] || next || "");
    }
    return { text: "", end: i };
  }
  for (var i = 0; i < block.length; i++) {
    var c = block[i];
    if (c === "{") { depth++; continue; }
    if (c === "}") { depth--; continue; }
    if (depth === 1) {
      var m = /^\s*(?:([A-Za-z_]\w*)|["']([A-Za-z_]\w*)["'])\s*:\s*(["'])/.exec(block.slice(i));
      if (m) {
        var value = readString(i + m[0].length, m[3]);
        fields[m[1] || m[2]] = value.text;
        i = value.end;
        continue;
      }
    }
    if (c === "\"" || c === "'") {
      i = readString(i + 1, c).end;
    }
  }
  return fields;
}

function kvsVariants(pageHtml, pageUrl) {
  var candidates = [];
  var pattern = /\bvar\s+flashvars(?:_\d+)?\s*=\s*(?=\{)/g;
  var match;
  while ((match = pattern.exec(pageHtml)) !== null) {
    var fields = literalFields(scriptObject(pageHtml.slice(match.index), /\bvar\s+flashvars(?:_\d+)?\s*=\s*(?=\{)/));
    Object.keys(fields).filter(function (k) { return /^video_(?:alt_)?url\d*$/.test(k); }).forEach(function (key) {
      if (fields[key + "_redirect"] === "1") {
        return;
      }
      var media = fields[key];
      if (!/^https:\/\//.test(media) || media.indexOf("/get_file/") < 0) {
        return;
      }
      var quality = parseInt(fields[key + "_text"], 10) || 0;
      var old = null;
      candidates.forEach(function (x) { if (x.url === media) old = x; });
      if (old) {
        old.quality = quality || old.quality;
        old.label = old.quality ? old.quality + "P" : "MP4";
      } else {
        candidates.push({ url: media, quality: quality, label: quality ? quality + "P" : "MP4", referer: pageUrl });
      }
    });
  }
  return candidates;
}

function htmlVariants(pageHtml, pageUrl) {
  var candidates = [];
  var pattern = /<source[^>]*src="([^"]+)"[^>]*>/g;
  var match;
  while ((match = pattern.exec(pageHtml)) !== null) {
    var tag = match[0];
    var media = decodeHtml(match[1]);
    if (!/^https:\/\//.test(media) || /preview/i.test(media)) {
      continue;
    }
    var labelMatch = /label="([^"]*)"/.exec(tag) || /res="(\d+)"/.exec(tag);
    var quality = labelMatch ? parseInt(String(labelMatch[1]).replace(/\D/g, ""), 10) || 0 : 0;
    candidates.push({ url: media, quality: quality, label: quality ? quality + "P" : "MP4", referer: pageUrl });
  }
  return candidates;
}

function epornerVariants(url) {
  var match = /^(?:www\.)?eporner\.com$/.test(hostOf(url)) && /^\/video-([A-Za-z0-9]{1,32})(?:\/|$)/.exec(url.replace(/^https?:\/\/[^/]+/, ""));
  if (!match) {
    throw new Error("iXXX 此影片暂无可用播放地址");
  }
  var videoId = match[1];
  var base = "https://www.eporner.com";
  var data = fetchJson(base + "/api/v2/video/id/?id=" + encodeURIComponent(videoId) + "&format=json", base + "/");
  var video = data && data.video ? data.video : data;
  var hash = String((video && video.hash) || "");
  if (!/^[a-f0-9]{32}$/i.test(hash)) {
    var pageUrl = url;
    var canonical = video && video.url;
    if (typeof canonical === "string" && canonical.indexOf(base + "/video-" + videoId + "/") === 0) {
      pageUrl = canonical;
    }
    var pageHtml = fetchHtml(pageUrl, base + "/");
    var hashMatch = /EP\.video\.player\.hash\s*=\s*['"]([a-f0-9]{32})['"]/i.exec(pageHtml);
    hash = hashMatch ? hashMatch[1] : "";
  }
  if (!hash) {
    throw new Error("iXXX 此影片暂无可用播放地址");
  }
  var transformed = "";
  for (var i = 0; i < 32; i += 8) {
    transformed += parseInt(hash.slice(i, i + 8), 16).toString(36);
  }
  var media = fetchJson(base + "/xhr/video/" + videoId + "?hash=" + transformed + "&device=generic&domain=www.eporner.com&fallback=false", base + "/");
  var out = [];
  var mp4 = media && media.sources && media.sources.mp4 ? media.sources.mp4 : {};
  Object.keys(mp4).forEach(function (label) {
    var entry = mp4[label];
    var entryUrl = typeof entry === "string" ? entry : (entry && entry.src);
    if (!/^https:\/\//.test(String(entryUrl || "")) || !/(?:^|\.)eporner\.com$/.test(hostOf(entryUrl))) {
      return;
    }
    if (out.some(function (x) { return x.url === entryUrl; })) {
      return;
    }
    var quality = Number(String(label).replace(/\D/g, "")) || 0;
    out.push({ url: entryUrl, quality: quality, label: quality ? quality + "P" : "MP4", referer: base + "/" });
  });
  return out;
}

function indexedVariants(url, profile) {
  if (profile.kind === "file") {
    var idMatch = /^\/(?:videos?|embed)\/(\d+)(?:\/|$)/.exec(url.replace(/^https?:\/\/[^/]+/, ""));
    if (!idMatch) {
      throw new Error("iXXX 此影片暂无可用播放地址");
    }
    return videoFileVariants(profile.base, idMatch[1]);
  }
  var pageHtml = fetchHtml(url, SITE + "/");
  if (profile.kind === "xh") {
    return xhVariants(pageHtml, url, profile);
  }
  if (profile.kind === "porntop") {
    var encodedMatch = /window\.initPlayer\([\s\S]*?\}\}\},\s*'([^']+)'/.exec(pageHtml);
    if (!encodedMatch) {
      throw new Error("iXXX 成人视频详情解析失败");
    }
    return videoFileVariants(profile.base, "", encodedMatch[1]);
  }
  if (profile.kind === "kvs") {
    return kvsVariants(pageHtml, url);
  }
  return htmlVariants(pageHtml, url);
}

function pickPrimary(variants) {
  var primary = null;
  variants.forEach(function (option) {
    if (!primary && option.quality <= 720) {
      primary = option;
    }
  });
  return primary || variants[variants.length - 1];
}

function nativeMedia(url) {
  var variants;
  if (/^(?:www\.)?eporner\.com$/.test(hostOf(url))) {
    variants = epornerVariants(url);
  } else {
    var profile = upstreamProfile(url);
    if (!profile) {
      throw new Error("iXXX 此影片暂无可用播放地址");
    }
    variants = indexedVariants(url, profile);
  }
  if (!variants.length) {
    throw new Error("iXXX 此影片暂无可用播放地址");
  }
  variants.sort(function (a, b) { return b.quality - a.quality; });
  var primary = pickPrimary(variants);
  var media = {
    url: primary.url,
    referer: primary.referer,
    quality: primary.quality,
    label: primary.label
  };
  media.variants = variants.map(function (option) {
    return { url: option.url, referer: option.referer, quality: option.quality, label: option.label };
  });
  return media;
}

function webMediaFallback(url) {
  var media = host.prepareWebMedia({ url: url, referer: SITE + "/", quality: 0, label: "网页播放" }, "iXXX");
  var result = {
    url: media.url,
    referer: media.referer || SITE + "/",
    quality: media.quality || 0,
    label: media.label || "网页播放"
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

function sourceIdOfTask(task) {
  var dramaId = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  if (dramaId.indexOf(prefix) === 0) {
    var sid = dramaId.slice(prefix.length).trim();
    if (SOURCE_ID_PATTERN.test(sid)) {
      return sid;
    }
  }
  return "";
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var url = externalUrl(String(chapter.pageUrl || ""));
  if (!url) {
    var sourceId = sourceIdOfTask(task);
    if (sourceId) {
      url = externalUrl(urlOfSourceId(sourceId));
    }
  }
  if (!url) {
    throw new Error("iXXX 播放信息無效，請刷新詳情");
  }
  var target = url.replace(/^http:/, "https:");
  try {
    return nativeMedia(target);
  } catch (error) {
    return webMediaFallback(target);
  }
}

// —— Extended API: suggestions / recommendations / cover / metadata.
var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "ixxx:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var data = fetchJson(SITE + "/search-term/suggest-grouped/" + encodeURIComponent(keyword));
    var out = [];
    var seen = {};
    var all = data && data.results && Array.isArray(data.results.all) ? data.results.all : [];
    all.forEach(function (entry) {
      var name = String((entry && entry.name) || "").trim();
      var lower = name.toLowerCase();
      if (name && name.length <= 60 && !seen[lower] && out.length < 8) {
        seen[lower] = true;
        out.push(name);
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
  var category = validCategory(genre) ? String(genre) : "rating";
  var page = pageOf(cursor);
  var result = catalogPage(page, category, null);
  var items = result.items.filter(function (item) {
    return !exclude[item.id] && !exclude[item.sourceId];
  });
  return { items: items, cursor: result.hasMore ? String(page + 1) : "", hasMore: result.hasMore };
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
  if (!SOURCE_ID_PATTERN.test(sid) || !externalUrl(urlOfSourceId(sid))) {
    throw new Error("iXXX 條目 ID 無效");
  }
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
    if (!SOURCE_ID_PATTERN.test(sid)) {
      return null;
    }
    var d = detail(sid).drama;
    var patch = { id: host.dramaId(sid), sourceId: sid, source: host.source };
    if (d.title) {
      patch.title = d.title;
      patch.name = d.title;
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
