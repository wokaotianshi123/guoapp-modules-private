// TubeSafari (tubesafari.com) module for Hopeapp.
// Adult video aggregator/search site: listings come from the site's
// own search pages (/search?query=, /search/<slug>) and its /api
// endpoint (method=search, JSON {html, results_remaining}); search
// suggestions use the site's typeahead endpoint (method=typeahead).
// Each /video?id= page embeds the source site's player in
// iframe#video2. Playback resolves natively per source family (the
// same public player data the source sites' own web players use):
//   xHamster (xh.partners / xh.video / xhamster.com): window.initials
//     xplayerSettings.sources, hex-ciphered URLs deciphered locally;
//     embed pages without sources fall back to the canonical
//     /videos/ page declared in sharingComponent.shareLink.
//   TXXX / Pornl (videotxxx.com / videopornl.com): the sites'
//     /api/videofile.php JSON, video_url decoded locally.
//   XVideos (embedframe): html5player.setVideoUrlHigh/Low MP4 URLs.
//   PornHub (embed): flashvars mediaDefinitions HLS URLs.
// Other sources have no native stream extraction and resolveMedia
// reports that plainly. HLS primaries go through
// host.prepareWebMedia (media URLs are not gated by the manifest
// host list; only host.fetch is). No key material here — every
// token/URL is per-video page data, read at play time.
// If Cloudflare ever fronts a request, fetch helpers throw
// CF_CHALLENGE so the app's browserFetch self-heal can offer
// in-app verification.
var SITE = "https://tubesafari.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
var SLUG_PATTERN = /^[a-z0-9-]{1,100}$/;

// Titles advertising minors / non-consensual / hidden-camera content
// are never surfaced in listings (same guard as the av123/eporner
// modules). Detail-by-id is user-driven and stays unfiltered.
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
    throw new Error("TubeSafari CF_CHALLENGE：站點要求 Cloudflare 人機驗證，請完成人機驗證後重試");
  }
}

function headerValue(headers, name) {
  if (!headers || typeof headers !== "object") {
    return "";
  }
  var wanted = String(name).toLowerCase();
  var keys = Object.keys(headers);
  for (var i = 0; i < keys.length; i++) {
    if (keys[i].toLowerCase() === wanted) {
      var value = headers[keys[i]];
      return Array.isArray(value) ? String(value[0] || "") : String(value || "");
    }
  }
  return "";
}

// One raw request; 3xx is returned (not thrown) so callers can
// follow redirects manually within an allowlist of hosts.
function fetchRaw(url, referer, method) {
  var res = host.fetch({
    method: method || "GET",
    url: url,
    followRedirects: true,
    headers: { Referer: referer || SITE + "/", "User-Agent": USER_AGENT },
    timeoutMs: 30000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [301, 302, 303, 307, 308, 400, 403, 404, 410, 500]
  });
  var body = String((res && res.body) || "");
  checkChallenge(body);
  return {
    status: (res && res.status) || 200,
    body: body,
    url: String((res && res.url) || url),
    headers: (res && res.headers) || {}
  };
}

function fetchHtml(url, referer) {
  var r = fetchRaw(url, referer);
  if (r.status < 200 || r.status >= 300) {
    throw new Error("TubeSafari 請求失敗（HTTP " + r.status + "）");
  }
  return r.body;
}

function fetchJson(url, referer) {
  var body = fetchHtml(url, referer);
  try {
    return JSON.parse(body);
  } catch (error) {
    throw new Error("TubeSafari 返回了無效的數據");
  }
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// —— URL helpers (regex only; no URL constructor in this runtime) ——

function hostOf(url) {
  var match = /^https?:\/\/([^\/:?#]+)/i.exec(String(url || ""));
  return match ? match[1].toLowerCase() : "";
}

function pathOf(url) {
  var match = /^https?:\/\/[^\/:?#]+([^?#]*)/i.exec(String(url || ""));
  return match && match[1] ? match[1] : "/";
}

function hostMatches(hostname, domains) {
  var host = String(hostname || "").toLowerCase();
  for (var i = 0; i < domains.length; i++) {
    var domain = domains[i].toLowerCase();
    if (host === domain || host.slice(host.length - domain.length - 1) === "." + domain) {
      return true;
    }
  }
  return false;
}

function isHttpsPublicUrl(url) {
  var text = String(url || "");
  if (!/^https:\/\/[^\s#]+$/.test(text)) {
    return false;
  }
  var host = hostOf(text);
  if (!/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/.test(host)) {
    return false;
  }
  if (/(?:^|\.)(?:localhost|local|internal|test|invalid)$/.test(host)) {
    return false;
  }
  return true;
}

function resolveAgainst(value, base) {
  var text = String(value || "").trim();
  if (!text) {
    return "";
  }
  if (/^https?:\/\//i.test(text)) {
    return text;
  }
  var baseHost = hostOf(base);
  if (!baseHost) {
    return "";
  }
  if (text.indexOf("//") === 0) {
    return "https:" + text;
  }
  if (text.charAt(0) === "/") {
    return "https://" + baseHost + text;
  }
  var basePath = pathOf(base);
  var slash = basePath.lastIndexOf("/");
  return "https://" + baseHost + (slash >= 0 ? basePath.slice(0, slash + 1) : "/") + text;
}

// —— Categories / filters ——
// "popular" is the site-wide feed (/api with an empty query); the
// rest are the site's main categories from /categories (slugs as in
// /search/<slug>). Any other slug still works through
// validCategory/catalogPage; only the listed ones get tabs.
var FEEDS = [
  { id: "popular", name: "熱門" }
];

var CATEGORY_SLUGS = [
  { id: "amateur", name: "業餘" },
  { id: "milf", name: "熟女" },
  { id: "cougar", name: "Cougar" },
  { id: "mature", name: "成熟" },
  { id: "granny", name: "Granny" },
  { id: "babe", name: "Babe" },
  { id: "blonde", name: "金髮" },
  { id: "beauty", name: "美女" },
  { id: "natural", name: "天然" },
  { id: "chubby", name: "豐滿" },
  { id: "bbw", name: "BBW" },
  { id: "big-tits", name: "巨乳" },
  { id: "big-ass", name: "大屁股" },
  { id: "big-cock", name: "Big Cock" },
  { id: "hairy", name: "多毛" },
  { id: "asian", name: "亞洲" },
  { id: "japanese", name: "日本" },
  { id: "korean", name: "韓國" },
  { id: "chinese", name: "中國" },
  { id: "latina", name: "拉丁" },
  { id: "ebony", name: "Ebony" },
  { id: "arab", name: "阿拉伯" },
  { id: "british", name: "英國" },
  { id: "german", name: "德國" },
  { id: "spanish", name: "西班牙" },
  { id: "russian", name: "俄羅斯" },
  { id: "interracial", name: "跨種族" },
  { id: "lesbian", name: "女同" },
  { id: "anal", name: "肛交" },
  { id: "blowjob", name: "口交" },
  { id: "deepthroat", name: "深喉" },
  { id: "handjob", name: "手淫" },
  { id: "footjob", name: "足交" },
  { id: "fingering", name: "指交" },
  { id: "masturbation", name: "自慰" },
  { id: "joi", name: "JOI" },
  { id: "cumshot", name: "射精" },
  { id: "bukkake", name: "Bukkake" },
  { id: "facial", name: "顏射" },
  { id: "creampie", name: "中出" },
  { id: "squirting", name: "潮吹" },
  { id: "orgasm", name: "高潮" },
  { id: "threesome", name: "三人行" },
  { id: "gangbang", name: "Gangbang" },
  { id: "orgy", name: "亂交" },
  { id: "double-penetration", name: "雙插" },
  { id: "ass-licking", name: "舔肛" },
  { id: "facesitting", name: "Facesitting" },
  { id: "pegging", name: "Pegging" },
  { id: "bdsm", name: "BDSM" },
  { id: "fetish", name: "戀物" },
  { id: "kink", name: "Kink" },
  { id: "feet", name: "腳" },
  { id: "foot-fetish", name: "戀足" },
  { id: "foot-worship", name: "Foot Worship" },
  { id: "ballbusting", name: "Ballbusting" },
  { id: "spanking", name: "打屁股" },
  { id: "femdom", name: "女王" },
  { id: "cuckold", name: "NTR" },
  { id: "cheating", name: "出軌" },
  { id: "girlfriend", name: "女友" },
  { id: "husband", name: "丈夫" },
  { id: "romantic", name: "浪漫" },
  { id: "erotic", name: "情色" },
  { id: "hardcore", name: "Hardcore" },
  { id: "pov", name: "POV" },
  { id: "close-up", name: "特寫" },
  { id: "public", name: "公開" },
  { id: "caught", name: "被發現" },
  { id: "homemade", name: "自製" },
  { id: "casting", name: "Casting" },
  { id: "compilation", name: "合輯" },
  { id: "massage", name: "按摩" },
  { id: "rubbing", name: "摩擦" },
  { id: "dildo", name: "按摩棒" },
  { id: "kitchen", name: "廚房" },
  { id: "beach", name: "海灘" },
  { id: "yoga", name: "瑜伽" },
  { id: "doctor", name: "醫生" },
  { id: "teacher", name: "老師" },
  { id: "pregnant", name: "孕婦" },
  { id: "pornstar", name: "AV女優" },
  { id: "brazzers", name: "Brazzers" },
  { id: "hentai", name: "動畫" },
  { id: "3d-hentai", name: "3D動畫" },
  { id: "cartoon", name: "卡通" },
  { id: "asmr", name: "ASMR" },
  { id: "hd", name: "HD" },
  { id: "4k", name: "4K" },
  { id: "exotic", name: "Exotic" },
  { id: "fortnite", name: "Fortnite" }
];

function feedDef(category) {
  for (var i = 0; i < FEEDS.length; i++) {
    if (FEEDS[i].id === String(category)) {
      return FEEDS[i];
    }
  }
  return null;
}

function slugDef(category) {
  for (var i = 0; i < CATEGORY_SLUGS.length; i++) {
    if (CATEGORY_SLUGS[i].id === String(category)) {
      return CATEGORY_SLUGS[i];
    }
  }
  return null;
}

function validCategory(category) {
  var value = String(category === undefined || category === null ? "" : category);
  if (feedDef(value) || slugDef(value)) {
    return true;
  }
  return SLUG_PATTERN.test(value);
}

function categories() {
  return FEEDS.concat(CATEGORY_SLUGS).map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function categoryName(category) {
  var def = feedDef(category) || slugDef(category);
  return def ? def.name : "";
}

var SORT_VALUES = ["best", "new"];

function filters(category) {
  if (category !== "" && category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  return [{
    id: "sort",
    name: "排序",
    options: [
      { id: "", name: "預設" },
      { id: "best", name: "最相關" },
      { id: "new", name: "最新" }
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

// —— Listing cards ——
// Cards are .vid_li blocks: a thumb link + a .vid_title link, both
// href="/video?id=<id>", an img (src or lazy data-src; placeholder
// data: URIs are skipped) and a .video_length duration.
function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var chunks = String(html || "").split("class=\"vid_li\"");
  for (var i = 1; i < chunks.length; i++) {
    var chunk = chunks[i].slice(0, 8000);
    var titleMatch = /href="\/video\?id=([A-Za-z0-9_-]{1,128})"[^>]*class="vid_title[^"]*"[^>]*>([\s\S]*?)<\/a>/.exec(chunk);
    if (!titleMatch) {
      continue;
    }
    var sourceId = titleMatch[1];
    var title = stripTags(titleMatch[2]);
    if (seen[sourceId] || !title || !safeTitle(title)) {
      continue;
    }
    seen[sourceId] = true;
    var cover = "";
    var dataSrcMatch = /<img[^>]*\bdata-src=(?:"([^"]+)"|'([^']+)')/.exec(chunk);
    var srcMatch = /<img[^>]*\bsrc=(?:"([^"]+)"|'([^']+)')/.exec(chunk);
    var dataSrc = dataSrcMatch ? (dataSrcMatch[1] || dataSrcMatch[2] || "") : "";
    var src = srcMatch ? (srcMatch[1] || srcMatch[2] || "") : "";
    if (/^https?:\/\//.test(dataSrc)) {
      cover = dataSrc;
    } else if (/^https?:\/\//.test(src)) {
      cover = src;
    }
    cover = decodeHtml(cover);
    var durMatch = /class="video_length">\s*([^<]+?)\s*</.exec(chunk);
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

function apiListing(query, sort, page, category) {
  var url = SITE + "/api?method=search&query=" + encodeURIComponent(query) +
    "&sort=" + encodeURIComponent(sort) + "&page=" + (page - 1);
  var data = fetchJson(url, SITE + "/");
  if (!data || typeof data.html !== "string" || !Number.isFinite(Number(data.results_remaining))) {
    throw new Error("TubeSafari 列表數據無效");
  }
  var items = cardsFromHtml(data.html, category);
  return { items: items, hasMore: Number(data.results_remaining) > 0 && items.length > 0 };
}

function htmlListing(url, category) {
  var html = fetchHtml(url, SITE + "/");
  var items = cardsFromHtml(html, category);
  return { items: items, hasMore: items.length > 0 && html.indexOf("more_videos") >= 0 };
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("TubeSafari 没有分類 " + category);
  }
  var current = pageOf(page);
  var sort = filterSort(filters) || "best";
  if (feedDef(category)) {
    return apiListing("", sort, current, category);
  }
  if (current === 1) {
    return htmlListing(SITE + "/search/" + category, category);
  }
  return apiListing(String(category).replace(/-/g, " "), sort, current, category);
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var sort = filterSort(filters) || "best";
  if (current === 1) {
    return htmlListing(SITE + "/search?query=" + encodeURIComponent(keyword) + "&sort=" + encodeURIComponent(sort), "");
  }
  return apiListing(keyword, sort, current, "");
}

// —— Detail ——
// The /video page carries the title in <title> and the source
// player in iframe#video2; it has no cover/tags of its own (the
// listing card already carries the cover).
function videoPageUrl(sourceId) {
  return SITE + "/video?id=" + encodeURIComponent(sourceId);
}

function iframeTargetOf(html) {
  var match = /<iframe[^>]*\bid="video2"[^>]*\bsrc="([^"]+)"/.exec(String(html || "")) ||
    /<iframe[^>]*\bsrc="([^"]+)"[^>]*\bid="video2"/.exec(String(html || ""));
  return match ? decodeHtml(match[1]) : "";
}

function sourceNameOf(target) {
  var host = hostOf(target);
  if (hostMatches(host, ["xvideos.com"])) {
    return "XVideos";
  }
  if (hostMatches(host, ["pornhub.com"])) {
    return "PornHub";
  }
  if (hostMatches(host, ["xh.partners", "xh.video", "xhamster.com", "xhsocial.com"])) {
    return "xHamster";
  }
  if (hostMatches(host, ["videotxxx.com", "txxx.me"])) {
    return "TXXX";
  }
  if (hostMatches(host, ["videopornl.com", "pornl.com"])) {
    return "Pornl";
  }
  return host;
}

function detail(sourceId) {
  var id = String(sourceId || "").trim();
  if (!ID_PATTERN.test(id)) {
    throw new Error("TubeSafari 影片編號無效");
  }
  var pageUrl = videoPageUrl(id);
  var r = fetchRaw(pageUrl, SITE + "/");
  if (r.status === 404 || r.status === 410) {
    throw new Error("TubeSafari 没有找到這一條影片");
  }
  if (r.status < 200 || r.status >= 300) {
    throw new Error("TubeSafari 請求失敗（HTTP " + r.status + "）");
  }
  var titleMatch = /<title>([^<]+)<\/title>/.exec(r.body);
  var title = titleMatch ? decodeHtml(titleMatch[1]).replace(/\s*-\s*Tubesafari\.com\s*$/i, "").trim() : "";
  if (!title) {
    title = id;
  }
  var target = iframeTargetOf(r.body);
  var intro = target ? "來源：" + sourceNameOf(target) : "";
  var drama = {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: title,
    name: title,
    desc: intro,
    intro: intro,
    cover: "",
    coverUrl: "",
    tags: [],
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

// —— Playback ——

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
  var match = /[?&]id=([A-Za-z0-9_-]{1,128})(?:[&#]|$)/.exec(pageUrl);
  if (match) {
    return match[1];
  }
  var chapterId = String(chapter.id || "");
  var parts = chapterId.split(":");
  for (var i = 0; i < parts.length; i++) {
    if (ID_PATTERN.test(parts[i]) && parts[i] !== host.source && !/^\d+$/.test(parts[i])) {
      return parts[i];
    }
  }
  return "";
}

// The /video page either embeds the player (iframe#video2) or
// redirects straight to it; both forms are handled.
function webTarget(sourceId) {
  var pageUrl = videoPageUrl(sourceId);
  var r = fetchRaw(pageUrl, SITE + "/");
  var target = "";
  if (r.status >= 300 && r.status < 400) {
    target = resolveAgainst(headerValue(r.headers, "location"), pageUrl);
  } else if (r.status === 404 || r.status === 410) {
    throw new Error("TubeSafari 没有找到這一條影片");
  } else if (r.status >= 200 && r.status < 300) {
    if (r.url && hostOf(r.url) && hostOf(r.url) !== "tubesafari.com" && hostOf(r.url) !== "www.tubesafari.com") {
      target = r.url;
    } else {
      target = iframeTargetOf(r.body);
    }
  } else {
    throw new Error("TubeSafari 請求失敗（HTTP " + r.status + "）");
  }
  if (!target || !isHttpsPublicUrl(target)) {
    throw new Error("TubeSafari 播放器地址暫不可用");
  }
  return target;
}

// Fetch an upstream player page, following redirects manually and
// only within the given source-family domains.
function upstreamPage(url, domains, referer) {
  var current = url;
  var seen = {};
  for (var hop = 0; hop < 5; hop++) {
    if (!isHttpsPublicUrl(current) || seen[current]) {
      throw new Error("TubeSafari 播放器地址無效");
    }
    if (domains && !hostMatches(hostOf(current), domains)) {
      throw new Error("TubeSafari 播放器地址無效");
    }
    seen[current] = true;
    var r = fetchRaw(current, referer || SITE + "/");
    if (r.status >= 300 && r.status < 400) {
      var next = resolveAgainst(headerValue(r.headers, "location"), current);
      if (!next) {
        throw new Error("TubeSafari 播放器地址無效");
      }
      current = next;
      continue;
    }
    if (r.status === 404 || r.status === 410) {
      throw new Error("TubeSafari 没有找到這一條影片");
    }
    if (r.status < 200 || r.status >= 300) {
      throw new Error("TubeSafari 來源請求失敗（HTTP " + r.status + "）");
    }
    // If the host already followed redirects for us, r.url is final.
    return { body: r.body, url: r.url || current };
  }
  throw new Error("TubeSafari 播放器地址無效");
}

// Extract a balanced {...} object literal following a pattern
// (never eval remote code).
function scriptObject(html, pattern) {
  var match = pattern.exec(String(html || ""));
  if (!match) {
    return "";
  }
  var start = match.index + match[0].length;
  var depth = 0;
  var quote = "";
  var escaped = false;
  for (var i = start; i < html.length; i++) {
    var c = html.charAt(i);
    if (quote) {
      if (escaped) {
        escaped = false;
      } else if (c === "\\") {
        escaped = true;
      } else if (c === quote) {
        quote = "";
      }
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
  var text = scriptObject(html, pattern);
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    return null;
  }
}

function isHlsUrl(url) {
  return /\.m3u8(?:[?#]|$)/i.test(String(url || ""));
}

function finishMedia(options) {
  if (!options.length) {
    throw new Error("TubeSafari 此影片暫無可用播放地址");
  }
  var primary = options[0];
  var media = { url: primary.url, referer: primary.referer, quality: primary.quality, label: primary.label };
  if (isHlsUrl(primary.url)) {
    var prepared = host.prepareWebMedia(
      { url: primary.url, referer: primary.referer, quality: primary.quality, label: primary.label },
      "TubeSafari"
    );
    media = {
      url: prepared.url,
      referer: prepared.referer || primary.referer,
      quality: prepared.quality || primary.quality,
      label: prepared.label || primary.label
    };
    if (prepared.playlist) {
      media.playlist = prepared.playlist;
    }
    if (prepared.duration) {
      media.duration = prepared.duration;
    }
  }
  // Fresh copies: variants[0] must never be the media object itself.
  media.variants = options.map(function (option, index) {
    if (index === 0) {
      return { url: media.url, referer: media.referer, quality: media.quality, label: media.label };
    }
    return { url: option.url, referer: option.referer, quality: option.quality, label: option.label };
  });
  return media;
}

// —— xHamster ——

var XH_DOMAINS = ["xh.partners", "xh.video", "xhamster.com", "xhsocial.com"];

// xHamster ciphers stream URLs as hex: first byte picks one of
// seven PRNGs, next four bytes seed it, the rest XORs with the
// generated stream. Deciphered locally, same as the web player.
function decipherXh(value) {
  if (typeof value !== "string" || value.length > 16384) {
    return "";
  }
  function decode(hex) {
    if (!/^[a-f0-9]{12,}$/i.test(hex) || hex.length % 2) {
      return "";
    }
    var bytes = [];
    for (var i = 0; i < hex.length; i += 2) {
      bytes.push(parseInt(hex.slice(i, i + 2), 16));
    }
    var algorithm = bytes[0];
    var state = bytes[1] | bytes[2] << 8 | bytes[3] << 16 | bytes[4] << 24;
    var out = "";
    for (var j = 5; j < bytes.length; j++) {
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
      out += String.fromCharCode(bytes[j] ^ (n & 255));
    }
    return out;
  }
  if (/^[a-f0-9]+$/i.test(value)) {
    return decode(value);
  }
  // Some players put the cipher in the first path segment of a URL.
  var parts = String(value).split("/");
  // parts: [protocol:, "", host, seg1, ...]
  if (parts.length > 3 && /^[a-f0-9]{12,}$/i.test(parts[3])) {
    var path = decode(parts[3]);
    if (!path) {
      return "";
    }
    parts[3] = path;
    return parts.join("/");
  }
  return value;
}

function xhOptions(page) {
  var data = jsonObject(page.body, /window\.initials\s*=\s*(?=\{)/);
  var sources = data && data.xplayerSettings && data.xplayerSettings.sources;
  if (!sources) {
    // Embed pages may only declare the canonical detail page.
    // xHamster alternates full/shell page variants per request, so
    // the canonical page is retried a few times until it carries
    // player sources.
    var shareLink = data && data.sharingComponent && data.sharingComponent.shareLink;
    if (typeof shareLink === "string" && isHttpsPublicUrl(shareLink) &&
        hostMatches(hostOf(shareLink), XH_DOMAINS) && /^\/videos\/[^/]+$/.test(pathOf(shareLink))) {
      for (var attempt = 0; attempt < 3 && !sources; attempt++) {
        var canonical = upstreamPage(shareLink, XH_DOMAINS, page.url);
        data = jsonObject(canonical.body, /window\.initials\s*=\s*(?=\{)/);
        sources = data && data.xplayerSettings && data.xplayerSettings.sources;
        page = canonical;
      }
    }
  }
  if (!sources) {
    return [];
  }
  var referer = "https://xhamster.com/";
  var options = [];
  var seen = {};
  function add(value, quality) {
    if (typeof value !== "string" || !value) {
      return;
    }
    var url = decipherXh(value);
    if (!/^https:\/\//.test(url) || seen[url]) {
      return;
    }
    seen[url] = true;
    var hls = isHlsUrl(url);
    options.push({
      url: url,
      referer: referer,
      quality: quality || 0,
      label: quality ? quality + "p" + (hls ? " · HLS" : " · MP4") : (hls ? "自動 · HLS" : "MP4"),
      hls: hls
    });
  }
  // Prefer the universal H.264 renditions over AV1.
  var h264 = sources.standard && Array.isArray(sources.standard.h264) ? sources.standard.h264 : [];
  h264.forEach(function (entry) {
    var quality = parseInt(entry && entry.quality, 10) || 0;
    add(entry && entry.url, quality);
    add(entry && entry.fallback, quality);
  });
  var hls = sources.hls || {};
  if (hls.h264) {
    add(hls.h264.url, 0);
    add(hls.h264.fallback, 0);
  }
  if (typeof hls.url === "string") {
    add(hls.url, 0);
  }
  options.sort(function (a, b) {
    if (a.hls !== b.hls) {
      return a.hls ? -1 : 1;
    }
    return b.quality - a.quality;
  });
  return options.map(function (option) {
    return { url: option.url, referer: option.referer, quality: option.quality, label: option.label };
  });
}

// —— TXXX / Pornl ——

// videofile.php encodes video_url as base64 with homoglyph /
// punctuation substitutions; decode it back locally.
function decodeVideoFile(value) {
  if (typeof value !== "string" || value.length > 65536) {
    return "";
  }
  var map = {
    "Ѕ": "S", "І": "I", "Ј": "J", "А": "A", "В": "B", "Е": "E", "К": "K", "М": "M",
    "Н": "H", "О": "O", "Р": "P", "С": "C", "Х": "X", ",": "/", ".": "+", "~": "="
  };
  var b64 = value.replace(/[ЅІЈАВЕКМНОРСХ,.~]/g, function (c) {
    return map[c];
  });
  try {
    var bytes = host.base64Decode(b64);
    if (typeof host.utf8Decode === "function") {
      return String(host.utf8Decode(bytes) || "");
    }
    var out = "";
    for (var i = 0; i < bytes.length; i++) {
      out += String.fromCharCode(bytes[i]);
    }
    return out;
  } catch (error) {
    return "";
  }
}

function videoFileOptions(base, videoId) {
  var apiUrl = base + "/api/videofile.php?video_id=" + encodeURIComponent(videoId) + "&lifetime=8640000";
  var page = upstreamPage(apiUrl, [hostOf(base)], base + "/");
  var data;
  try {
    data = JSON.parse(page.body);
  } catch (error) {
    throw new Error("TubeSafari 來源數據無效");
  }
  if (!Array.isArray(data)) {
    throw new Error("TubeSafari 來源數據無效");
  }
  var candidates = [];
  data.slice(0, 16).forEach(function (entry) {
    var decoded = decodeVideoFile(entry && entry.video_url);
    var url = resolveAgainst(decoded, base + "/");
    var format = entry && Array.isArray(entry.format) ? entry.format[0] : (entry && entry.format);
    if (!/^https:\/\//.test(url)) {
      return;
    }
    if ([".mp4", "_hq.mp4", "_sd.mp4", "_lq.mp4"].indexOf(format) < 0) {
      return;
    }
    // hq/sd/lq are tier names, not verified pixel heights.
    var rank = format === "_hq.mp4" ? 3 : (format === ".mp4" ? 2 : 1);
    candidates.push({
      url: url,
      referer: base + "/",
      quality: 0,
      rank: rank,
      label: format === "_hq.mp4" ? "高清" : (format === ".mp4" ? "MP4" : "標清")
    });
  });
  candidates.sort(function (a, b) {
    return b.rank - a.rank;
  });
  var seen = {};
  var options = [];
  candidates.forEach(function (candidate) {
    if (!seen[candidate.url]) {
      seen[candidate.url] = true;
      options.push({ url: candidate.url, referer: candidate.referer, quality: candidate.quality, label: candidate.label });
    }
  });
  return options;
}

// —— XVideos / PornHub ——

function xvideosOptions(target) {
  var page = upstreamPage(target, ["xvideos.com"], SITE + "/");
  var options = [];
  var seen = {};
  [["setVideoUrlHigh", "高清"], ["setVideoUrlLow", "標清"]].forEach(function (pair) {
    var match = new RegExp("html5player\\." + pair[0] + "\\(['\"]([^'\"\\s]+)['\"]\\)").exec(page.body);
    if (!match) {
      return;
    }
    var url = decodeHtml(match[1].replace(/\\\//g, "/"));
    if (/^https:\/\//.test(url) && !seen[url]) {
      seen[url] = true;
      options.push({ url: url, referer: target, quality: 0, label: pair[1] });
    }
  });
  return options;
}

function pornhubOptions(target) {
  var page = upstreamPage(target, ["pornhub.com"], SITE + "/");
  var data = jsonObject(page.body, /\bvar\s+flashvars(?:_\d+)?\s*=\s*(?=\{)/);
  var definitions = data && Array.isArray(data.mediaDefinitions) ? data.mediaDefinitions : [];
  var options = [];
  var seen = {};
  definitions.forEach(function (entry) {
    var url = decodeHtml((entry && entry.videoUrl) || "");
    var quality = Number(entry && entry.quality) || 0;
    if (!entry || entry.format !== "hls" || !isHlsUrl(url) || seen[url]) {
      return;
    }
    seen[url] = true;
    options.push({
      url: url,
      referer: "https://www.pornhub.com/",
      quality: quality,
      label: quality ? quality + "p · HLS" : "HLS"
    });
  });
  options.sort(function (a, b) {
    return b.quality - a.quality;
  });
  return options;
}

function resolveMedia(task) {
  var sourceId = sourceIdOfTask(task);
  if (!sourceId) {
    throw new Error("TubeSafari 播放信息無效，請刷新詳情");
  }
  var target = webTarget(sourceId);
  var host = hostOf(target);
  var path = pathOf(target);
  var options;
  if (hostMatches(host, XH_DOMAINS)) {
    options = xhOptions(upstreamPage(target, XH_DOMAINS, SITE + "/"));
  } else if (hostMatches(host, ["videotxxx.com", "txxx.me", "videopornl.com", "pornl.com"])) {
    var idMatch = /\/(?:embed|videos?)\/(\d+)(?:\/|$)/.exec(path);
    if (!idMatch) {
      throw new Error("TubeSafari 此影片暫無可用播放地址");
    }
    var base = hostMatches(host, ["videopornl.com", "pornl.com"]) ? "https://pornl.com" : "https://txxx.me";
    options = videoFileOptions(base, idMatch[1]);
  } else if (/^(?:www\.)?xvideos\.com$/.test(host) && /^\/embedframe\/[a-z0-9]+$/i.test(path)) {
    options = xvideosOptions(target);
  } else if (/^(?:www\.)?pornhub\.com$/.test(host) && /^\/embed\/[a-z0-9]+$/i.test(path)) {
    options = pornhubOptions(target);
  } else {
    throw new Error("TubeSafari 此影片來源（" + host + "）暫不支援原生播放");
  }
  return finishMedia(options);
}

// —— Extended API: suggestions / recommendations / cover / metadata ——
// Suggestions use the site's real typeahead endpoint (cached per
// query, fails soft with [] — it fires while typing and must never
// throw). Recommendations are the popular feed, optionally narrowed
// to one category's query words.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "tubesafari:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var data = fetchJson(SITE + "/api?method=typeahead&qry=" + encodeURIComponent(keyword), SITE + "/");
    var out = [];
    var seen = {};
    (Array.isArray(data) ? data : []).forEach(function (entry) {
      var term = String((entry && entry.value) || "").trim();
      var lower = term.toLowerCase();
      if (term && term.length <= 80 && !seen[lower] && out.length < 10) {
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
  var query = "";
  var name = "";
  if (genreText && genreText !== "popular" && SLUG_PATTERN.test(genreText)) {
    query = genreText.replace(/-/g, " ");
    name = categoryName(genreText);
  }
  var result = apiListing(query, "best", page, genreText);
  var items = result.items.filter(function (item) {
    return !exclude[item.id] && !exclude[item.sourceId];
  });
  if (name) {
    items.forEach(function (item) {
      item.categoryName = name;
    });
  }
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
    throw new Error("TubeSafari 條目 ID 無效");
  }
  // The /video page carries no cover of its own; listing cards do.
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
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata
};
