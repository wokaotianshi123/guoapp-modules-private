// KoreanBJ录播 (ww1.koreanbj.club) module for Hopeapp.
// Public WordPress pages (no login needed): listing cards are
// <article class="loop-video"> with /video/<slug>/ links.
// Feeds: /?filter=most-viewed （熱門） and /?filter=latest （最新）,
// paged as /page/N/?filter=...; search: /?s=<kw>&filter=<sort>
// (&paged=N + /page/N/ prefix past page 1), sorts latest /
// most-viewed / longest. Playback, in the site's own order:
// (1) a direct <video id="player"><source> MP4 at /videos/<n>.mp4;
// (2) the Selfhost kbj.php embed (/embed/kbj.php?url=<mp4>, on
// 31cek.xyz since 2025) — the media URL rides in the url= param;
// (3) an embed iframe / contentURL meta — /embed/player-6w.php?token=
// on ww1 or /embed/kbj.php on a koreanbj.club host — whose JWPlayer
// setup declares file: "<m3u8|txt|/self/data/*.mp4>";
// (4) the io embed https://io12379storege.xyz/e/<id>/ (setAttribute,
// const embedURL, or JSON-LD contentURL), whose JSON envelope
// decodes (ROT13 + junk strip + double base64 with a -3 byte shift)
// to a config with an HLS source;
// (5) newer posts: /embed/tt_plyr.php?t=<token> (Plyr; answers
// "Video not available." to datacenter IPs — best-effort on device).
// Detail titles live in <h2 class="entry-title"> (no <h1> on the
// live site). Media CDN hosts rotate, so media URLs
// are returned through host.prepareWebMedia (media URLs are not
// gated by the manifest host list; only host.fetch is). The kbj.php
// embed is only fetched on *.koreanbj.club hosts for the same
// reason. Logic ported from the iDuanju hp-koreanbj-recording
// plugin (itself converted from Hentai-Park koreanbj_recording.js),
// rewritten to the Hopeapp contract. If Cloudflare ever fronts a
// request, fetchHtml throws CF_CHALLENGE so the app's browserFetch
// self-heal can offer in-app verification.
var SITE = "https://ww1.koreanbj.club";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var ID_PATTERN = /^[A-Za-z0-9%._~-]{1,220}$/;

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
  // Numeric character references (site titles carry e.g. &#8211;).
  value = value.replace(/&#(\d+);/g, function (m, n) {
    var code = parseInt(n, 10);
    return code > 0 && code < 0x110000 ? String.fromCharCode(code) : m;
  });
  value = value.replace(/&#x([0-9a-fA-F]+);/g, function (m, n) {
    var code = parseInt(n, 16);
    return code > 0 && code < 0x110000 ? String.fromCharCode(code) : m;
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
    throw new Error("KoreanBJ录播 CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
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
  if (res.blocked) {
    throw new Error("KoreanBJ录播 CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("KoreanBJ录播 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// The plugin's two feeds are the site's main categories.
var CATEGORIES = [
  { id: "popular", name: "熱門", filter: "most-viewed" },
  { id: "latest", name: "最新", filter: "latest" }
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

// The site's filter= sort values (plugin searchFilters, also the
// feed switch). "" keeps the category's own feed order.
var SORT_VALUES = ["latest", "most-viewed", "longest"];

function filters(category) {
  if (category !== "" && category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  return [{
    id: "sort",
    name: "排序",
    options: [
      { id: "", name: "預設" },
      { id: "latest", name: "最新" },
      { id: "most-viewed", name: "最多觀看" },
      { id: "longest", name: "時長最長" }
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

// Minimal https URL split (no URL global in the module runtime).
// Returns null unless the URL is https with no userinfo/port/hash,
// mirroring the plugin's candidate checks.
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

function hasQueryParam(query, name) {
  var parts = String(query || "").split("&");
  for (var i = 0; i < parts.length; i++) {
    var eq = parts[i].indexOf("=");
    var key = eq >= 0 ? parts[i].slice(0, eq) : parts[i];
    if (key === name) {
      return true;
    }
  }
  return false;
}

function isSiteHost(hostname) {
  return hostname === "koreanbj.club" || /\.koreanbj\.club$/.test(hostname);
}

function absoluteSiteUrl(raw) {
  var text = decodeHtml(raw || "");
  if (text.indexOf("//") === 0) {
    text = "https:" + text;
  } else if (text.charAt(0) === "/") {
    text = SITE + text;
  }
  var parsed = parseHttpsUrl(text);
  return parsed && isSiteHost(parsed.hostname) ? parsed : null;
}

function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var chunks = String(html || "").split("<article");
  for (var i = 1; i < chunks.length; i++) {
    var chunk = chunks[i].slice(0, 8000);
    if (chunk.indexOf("loop-video") < 0) {
      continue;
    }
    var linkMatch = /href="((?:https:\/\/[^"]*)?\/video\/([A-Za-z0-9%._~-]{1,220})\/?)"/.exec(chunk);
    if (!linkMatch) {
      continue;
    }
    var sourceId = linkMatch[2];
    if (seen[sourceId]) {
      continue;
    }
    var title = "";
    var titleAttr = /\/video\/[A-Za-z0-9%._~-]+\/?"[^>]*title="([^"]+)"/.exec(chunk);
    if (titleAttr) {
      title = decodeHtml(titleAttr[1]);
    }
    if (!title) {
      var headerMatch = /class="entry-header"[^>]*>([\s\S]{0,1200}?)<\/header>/.exec(chunk);
      title = headerMatch ? stripTags(headerMatch[1]) : "";
    }
    if (!title || !safeTitle(title)) {
      continue;
    }
    var cover = "";
    var imgTag = /class="post-thumbnail"[\s\S]{0,2000}?<img[^>]*>/.exec(chunk);
    if (imgTag) {
      var imgAttrs = ["data-src", "data-original", "src"];
      for (var a = 0; a < imgAttrs.length && !cover; a++) {
        var attrMatch = new RegExp("\\b" + imgAttrs[a] + "=\"([^\"]+)\"").exec(imgTag[0]);
        if (attrMatch) {
          var coverUrl = absoluteSiteUrl(attrMatch[1]);
          if (coverUrl && !/placeholder\.png$/i.test(coverUrl.pathname)) {
            cover = coverUrl.href;
          }
        }
      }
    }
    if (!cover) {
      continue;
    }
    seen[sourceId] = true;
    var durMatch = /class="duration">([^<]+)</.exec(chunk);
    var viewsMatch = /class="views">([^<]+)</.exec(chunk);
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: durMatch ? decodeHtml(durMatch[1]) : "",
      views: viewsMatch ? decodeHtml(viewsMatch[1]).replace(/[^0-9]/g, "") : "",
      tags: [],
      categoryName: categoryName(category)
    });
  }
  return items;
}

function maxPageOf(html) {
  var max = 1;
  var pattern = /\/page\/(\d+)\//g;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    var value = parseInt(match[1], 10);
    if (value > max) {
      max = value;
    }
  }
  return max;
}

function hasNextLink(html) {
  var text = String(html || "");
  return /<link[^>]*rel="next"/.test(text) ||
    /class="[^"]*\bnext\b[^"]*page-numbers"/.test(text) ||
    /class="pagination"[\s\S]{0,3000}?class="[^"]*\bnext\b/.test(text);
}

function listResult(html, page, category) {
  var items = cardsFromHtml(html, category);
  return {
    items: items,
    hasMore: items.length > 0 && (hasNextLink(html) || page < maxPageOf(html))
  };
}

// Plugin pagePath: page 1 keeps the path, later pages insert
// /page/N/ before the query string.
function pagedPath(pathWithQuery, page) {
  if (page <= 1) {
    return pathWithQuery;
  }
  var q = pathWithQuery.indexOf("?");
  var path = q >= 0 ? pathWithQuery.slice(0, q) : pathWithQuery;
  var query = q >= 0 ? pathWithQuery.slice(q) : "";
  return path.replace(/\/$/, "") + "/page/" + page + "/" + query;
}

function catalogPage(page, category, filters) {
  var def = categoryDef(category);
  if (!def) {
    throw new Error("KoreanBJ录播 没有分类 " + category);
  }
  var current = pageOf(page);
  var filterValue = filterSort(filters) || def.filter;
  var html = fetchHtml(SITE + pagedPath("/?filter=" + filterValue, current));
  return listResult(html, current, def.id);
}

function search(page, query, filters) {
  var keyword = String(query || "").trim().slice(0, 80);
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var sort = filterSort(filters) || "latest";
  var path = "/?s=" + encodeURIComponent(keyword) + "&filter=" + sort;
  if (current > 1) {
    path += "&paged=" + current;
  }
  var html = fetchHtml(SITE + pagedPath(path, current));
  return listResult(html, current, "");
}

function metaContent(html, attr, name) {
  var pattern = new RegExp(attr + "=\"" + name + "\" content=\"([^\"]*)\"");
  var match = pattern.exec(String(html || ""));
  return match ? decodeHtml(match[1]) : "";
}

// Detail pages carry no <h1> (verified against the live site
// 2026-12-05): the title lives in <h2 class="entry-title">. Fall back
// h1 -> entry-title heading -> og:title -> <title> (site suffix
// stripped). The WP 404 page ("Page not found") must not pass.
function detailTitleOf(html) {
  var text = String(html || "");
  var titleMatch = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(text);
  var title = titleMatch ? stripTags(titleMatch[1]) : "";
  if (!title) {
    var entryMatch = /<h[12][^>]*class="[^"]*\bentry-title\b[^"]*"[^>]*>([\s\S]*?)<\/h[12]>/.exec(text);
    title = entryMatch ? stripTags(entryMatch[1]) : "";
  }
  if (!title) {
    title = metaContent(text, "property", "og:title");
  }
  if (!title) {
    var tagMatch = /<title>([\s\S]*?)<\/title>/.exec(text);
    title = tagMatch ? stripTags(tagMatch[1]) : "";
  }
  title = title.replace(/\s+Recording\s+-\s+Korean BJ$/i, "").replace(/\s+-\s+Korean BJ$/i, "").trim();
  if (!title || /^page not found/i.test(title)) {
    return "";
  }
  return title;
}

function detail(sourceId) {
  var id = String(sourceId || "").trim();
  if (!ID_PATTERN.test(id)) {
    throw new Error("KoreanBJ录播 錄播編號無效");
  }
  var pageUrl = SITE + "/video/" + id + "/";
  var html = fetchHtml(pageUrl);
  var title = detailTitleOf(html);
  if (!title) {
    throw new Error("KoreanBJ录播 没有找到這一條錄播");
  }
  var coverParsed = absoluteSiteUrl(metaContent(html, "property", "og:image"));
  var cover = coverParsed ? coverParsed.href : "";
  var duration = metaContent(html, "itemprop", "duration");
  var tags = [];
  var seenTag = {};
  var tagBlock = /class="tags-list"[^>]*>([\s\S]{0,4000}?)<\/div>/.exec(html);
  if (tagBlock) {
    var tagPattern = /<a[^>]*>([^<]+)<\/a>/g;
    var tagMatch;
    while ((tagMatch = tagPattern.exec(tagBlock[1])) !== null) {
      var tag = decodeHtml(tagMatch[1]);
      if (tag && !seenTag[tag] && tags.length < 24) {
        seenTag[tag] = true;
        tags.push(tag);
      }
    }
  }
  var lines = [];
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
  var match = /\/video\/([A-Za-z0-9%._~-]{1,220})\/?(?:[?#]|$)/.exec(pageUrl);
  return match ? match[1] : "";
}

function directMp4Of(html) {
  var match = /<video[^>]*\bid="player"[^>]*>[\s\S]{0,3000}?<source[^>]*src="([^"]+)"/.exec(String(html || ""));
  if (!match) {
    return null;
  }
  var media = parseHttpsUrl(match[1]);
  if (!media || !/^\/videos\/[0-9]+\.mp4$/i.test(media.pathname)) {
    return null;
  }
  return media;
}

function embedCandidatesOf(html) {
  var values = [];
  var text = String(html || "");
  var iframePattern = /<iframe[^>]*\bsrc="([^"]+)"/g;
  var match;
  while ((match = iframePattern.exec(text)) !== null) {
    values.push(match[1]);
  }
  var metaPattern = /<meta[^>]*itemprop="contentURL"[^>]*content="([^"]+)"/g;
  while ((match = metaPattern.exec(text)) !== null) {
    values.push(match[1]);
  }
  var metaPattern2 = /<meta[^>]*content="([^"]+)"[^>]*itemprop="contentURL"/g;
  while ((match = metaPattern2.exec(text)) !== null) {
    values.push(match[1]);
  }
  for (var i = 0; i < values.length; i++) {
    var raw = decodeHtml(values[i]);
    if (raw.charAt(0) === "/") {
      raw = SITE + raw;
    } else if (raw.indexOf("//") === 0) {
      raw = "https:" + raw;
    }
    var candidate = parseHttpsUrl(raw);
    if (!candidate) {
      continue;
    }
    if (candidate.hostname === "ww1.koreanbj.club" &&
        candidate.pathname === "/embed/player-6w.php" &&
        hasQueryParam(candidate.query, "token")) {
      return candidate;
    }
    if (candidate.pathname === "/embed/kbj.php" &&
        hasQueryParam(candidate.query, "url") &&
        isSiteHost(candidate.hostname)) {
      return candidate;
    }
  }
  return null;
}

function ioEmbedOf(html) {
  var text = String(html || "");
  // Pages wire the io embed three ways (all seen live 2026-12-05):
  // iframe.setAttribute('src', ...), const embedURL = '...', and the
  // JSON-LD VideoObject contentURL.
  var patterns = [
    /\.setAttribute\(\s*['"]src['"]\s*,\s*['"](https:\/\/io12379storege\.xyz\/e\/[a-z0-9]+\/)['"]\s*\)/,
    /\bembedURL\s*=\s*['"](https:\/\/io12379storege\.xyz\/e\/[a-z0-9]+\/)['"]/,
    /"contentURL"\s*:\s*"(https:\/\/io12379storege\.xyz\/e\/[a-z0-9]+\/)"/
  ];
  for (var i = 0; i < patterns.length; i++) {
    var match = patterns[i].exec(text);
    if (match) {
      return parseHttpsUrl(match[1]);
    }
  }
  return null;
}

function queryParamOf(query, name) {
  var parts = String(query || "").split("&");
  for (var i = 0; i < parts.length; i++) {
    var eq = parts[i].indexOf("=");
    var key = eq >= 0 ? parts[i].slice(0, eq) : parts[i];
    if (key === name && eq >= 0) {
      var raw = parts[i].slice(eq + 1);
      try {
        return decodeURIComponent(raw);
      } catch (error) {
        return raw;
      }
    }
  }
  return "";
}

function mediaKindOf(media) {
  if (/^\/self\/data\/[A-Za-z0-9_-]+\.mp4$/i.test(media.pathname) || /\.mp4$/i.test(media.pathname)) {
    return "mp4";
  }
  if (/\.(?:m3u8|txt)$/i.test(media.pathname)) {
    return "hls";
  }
  return "";
}

// The Selfhost default player is an iframe to /embed/kbj.php?url=<mp4>
// (on 31cek.xyz since 2025, previously a koreanbj.club host). The
// media URL rides in the url= param, so no embed fetch is needed.
function kbjDirectOf(html) {
  var text = String(html || "");
  var pattern = /(?:src|content)="((?:https:\/\/[^"]*)?\/embed\/kbj\.php\?[^"]*)"/g;
  var match;
  while ((match = pattern.exec(text)) !== null) {
    var raw = decodeHtml(match[1]);
    if (raw.charAt(0) === "/") {
      raw = SITE + raw;
    }
    var candidate = parseHttpsUrl(raw);
    if (!candidate) {
      continue;
    }
    var media = parseHttpsUrl(queryParamOf(candidate.query, "url"));
    if (media && mediaKindOf(media)) {
      return { media: media, kind: mediaKindOf(media) };
    }
  }
  return null;
}

// Newer posts embed /embed/tt_plyr.php?t=<token> (Plyr). The embed
// answers "Video not available." to datacenter IPs (verified
// 2026-12-05, curl and headless Chromium alike), so extraction is
// best-effort for on-device fetches: <video><source>, Plyr sources,
// JWPlayer-style file:, or a bare media URL in the page.
function ttPlyrOf(html) {
  var match = /<iframe[^>]*\bsrc="((?:https:\/\/[^"]*)?\/embed\/tt_plyr\.php\?[^"]*)"/.exec(String(html || ""));
  if (!match) {
    return null;
  }
  var raw = decodeHtml(match[1]);
  if (raw.charAt(0) === "/") {
    raw = SITE + raw;
  } else if (raw.indexOf("//") === 0) {
    raw = "https:" + raw;
  }
  var candidate = parseHttpsUrl(raw);
  return candidate && isSiteHost(candidate.hostname) ? candidate : null;
}

function ttMediaOf(embedHtml) {
  var text = String(embedHtml || "");
  if (text.indexOf("Video not available") >= 0) {
    throw new Error("KoreanBJ录播 錄播暫無可用播放地址");
  }
  var patterns = [
    /<video[^>]*>[\s\S]{0,3000}?<source[^>]*src="([^"]+)"/,
    /<source[^>]*src="([^"]+\.(?:m3u8|mp4|txt)[^"]*)"/i,
    /\bsrc\s*:\s*["']((?:https?:\\?\/\\?\/)[^"']+\.(?:m3u8|mp4|txt)[^"']*)["']/i,
    /\bfile\s*:\s*["']((?:https?:\\?\/\\?\/)[^"']+)["']/i,
    /["']((?:https?:\\?\/\\?\/)[^"']+\.(?:m3u8|mp4)[^"']*)["']/i
  ];
  for (var i = 0; i < patterns.length; i++) {
    var match = patterns[i].exec(text);
    if (!match) {
      continue;
    }
    var media = parseHttpsUrl(match[1].replace(/\\\//g, "/"));
    if (media && mediaKindOf(media)) {
      return { media: media, kind: mediaKindOf(media) };
    }
  }
  throw new Error("KoreanBJ录播 錄播暫無可用播放地址");
}

function rot13(text) {
  return String(text).replace(/[a-zA-Z]/g, function (ch) {
    var code = ch.charCodeAt(0);
    var base = code >= 97 ? 97 : 65;
    return String.fromCharCode(((code - base + 13) % 26) + base);
  });
}

function ioMediaOf(embedHtml) {
  var match = /<script[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/.exec(String(embedHtml || ""));
  if (!match) {
    throw new Error("KoreanBJ录播 播放器數據無效");
  }
  var envelope;
  try {
    envelope = JSON.parse(match[1].trim());
  } catch (error) {
    throw new Error("KoreanBJ录播 播放器數據無效");
  }
  if (!Array.isArray(envelope) || envelope.length !== 1 ||
      typeof envelope[0] !== "string" || envelope[0].length > 128 * 1024) {
    throw new Error("KoreanBJ录播 播放器數據無效");
  }
  var encoded = rot13(envelope[0]).replace(/@\$|\^\^|~@|%\?|\*~|!!|#&/g, "");
  var bytes = host.base64Decode(encoded);
  var shifted = "";
  for (var i = bytes.length - 1; i >= 0; i--) {
    shifted += String.fromCharCode(bytes[i] - 3);
  }
  var config;
  try {
    config = JSON.parse(host.utf8Decode(host.base64Decode(shifted)));
  } catch (error) {
    throw new Error("KoreanBJ录播 播放器數據無效");
  }
  var media = config && typeof config.source === "string" ? parseHttpsUrl(config.source) : null;
  if (!media || !/\.m3u8$/i.test(media.pathname)) {
    throw new Error("KoreanBJ录播 錄播暫無可用播放地址");
  }
  return media;
}

function jwMediaOf(embedHtml) {
  var text = String(embedHtml || "");
  var scripts = [];
  var pattern = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;
  var match;
  while ((match = pattern.exec(text)) !== null) {
    if (/jwplayer\s*\(\s*["']player["']\s*\)\s*\.\s*setup\s*\(/.test(match[1])) {
      scripts.push(match[1]);
    }
  }
  var fileMatch = /\bfile\s*:\s*["']((?:https?:\\?\/\\?\/)[^"']+)["']/i.exec(scripts.join("\n"));
  if (!fileMatch) {
    throw new Error("KoreanBJ录播 錄播暫無可用播放地址");
  }
  var media = parseHttpsUrl(fileMatch[1].replace(/\\\//g, "/"));
  if (!media) {
    throw new Error("KoreanBJ录播 錄播暫無可用播放地址");
  }
  if (/^\/self\/data\/[A-Za-z0-9_-]+\.mp4$/i.test(media.pathname)) {
    return { media: media, kind: "mp4" };
  }
  if (/\.(?:m3u8|txt)$/i.test(media.pathname)) {
    return { media: media, kind: "hls" };
  }
  throw new Error("KoreanBJ录播 錄播暫無可用播放地址");
}

function finishMedia(mediaUrl, referer, label) {
  var media = host.prepareWebMedia({ url: mediaUrl, referer: referer, quality: 720, label: label }, "KoreanBJ录播");
  var result = {
    url: media.url,
    referer: media.referer || referer,
    quality: media.quality || 720,
    label: media.label || label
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

function resolveMedia(task) {
  var sourceId = sourceIdOfTask(task);
  if (!sourceId) {
    throw new Error("KoreanBJ录播 播放信息無效，請刷新詳情");
  }
  var pageUrl = SITE + "/video/" + sourceId + "/";
  var html = fetchHtml(pageUrl);
  var direct = directMp4Of(html);
  if (direct) {
    return finishMedia(direct.href, pageUrl, "原画 · MP4");
  }
  var kbjDirect = kbjDirectOf(html);
  if (kbjDirect) {
    return finishMedia(kbjDirect.media.href, pageUrl, kbjDirect.kind === "mp4" ? "原画 · MP4" : "原画 · HLS");
  }
  var embed = embedCandidatesOf(html);
  if (embed) {
    var embedHtml = fetchHtml(embed.href, pageUrl);
    var jw = jwMediaOf(embedHtml);
    return finishMedia(jw.media.href, pageUrl, jw.kind === "mp4" ? "原画 · MP4" : "原画 · HLS");
  }
  var ioEmbed = ioEmbedOf(html);
  if (ioEmbed) {
    var ioHtml = fetchHtml(ioEmbed.href, pageUrl);
    var ioMedia = ioMediaOf(ioHtml);
    return finishMedia(ioMedia.href, ioEmbed.href, "原画 · HLS");
  }
  var ttEmbed = ttPlyrOf(html);
  if (ttEmbed) {
    var ttHtml = fetchHtml(ttEmbed.href, pageUrl);
    var tt = ttMediaOf(ttHtml);
    return finishMedia(tt.media.href, ttEmbed.href, tt.kind === "mp4" ? "原画 · MP4" : "原画 · HLS");
  }
  throw new Error("KoreanBJ录播 錄播暫無可用播放地址");
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// The site has no autocomplete endpoint; suggestions are titles from
// the top search hits (cached per query, fails soft with [] — it
// fires while typing and must never throw). Recommendations page
// through the popular feed with the page number as the cursor.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "koreanbj:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var html = fetchHtml(SITE + "/?s=" + encodeURIComponent(keyword.slice(0, 80)) + "&filter=latest");
    var needle = keyword.toLowerCase();
    var out = [];
    var seen = {};
    cardsFromHtml(html, "").forEach(function (item) {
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
  var html = fetchHtml(SITE + pagedPath("/?filter=most-viewed", current));
  var result = listResult(html, current, "popular");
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
    throw new Error("KoreanBJ录播 條目 ID 無效");
  }
  var coverParsed = absoluteSiteUrl(metaContent(fetchHtml(SITE + "/video/" + sid + "/"), "property", "og:image"));
  if (!coverParsed) {
    throw new Error("KoreanBJ录播 封面暫不可用");
  }
  return coverParsed.href;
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
