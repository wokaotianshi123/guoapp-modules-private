// 7MMTV (7mmtv.sx) module for Hopeapp.
// 1.0.42: detail() also extracts actress names from the 女優 / JAV
// Idols section (div.fullvideo-idol) and appends them to tags after
// the genre tags + studio.
// 1.0.41: item categoryName always uses the Chinese display name
// (CATEGORY_NAMES from CATEGORIES); 1.0.40 wrote the raw English
// category id when browsing a category, so the app built duplicate
// English local tabs next to the module's Chinese tabs.
// Chinese site paths (/zh/) since 1.0.40 (was /en/): identical page
// structure and playback flow, but genre tags / titles are Chinese.
// JAV aggregator with a dedicated FC2 section. Playback (SP source):
//   video page inline mvarr['42_1'] -> hsdfdg252 (per-page radix/xor
//   from inline vars hcdeedg252/hadeedg252; research pages used
//   split 'q', hex, XOR 25)
//   -> Base64 -> AES-128-CBC decrypt -> play.php token
//   -> play.php lists 480p/720p .m3u8 (streamsuperpro.com, per-embed host).
// Key/IV are PER-PAGE values embedded in the video page itself
// (inline vars hdddedd252 = key, hdddedg252 = iv, with duplicated
// aliases argdeqweqweqwe / argdeqweqweqww). They rotate between page
// loads, so they are extracted from the page on every resolveMedia;
// the FALLBACK_KEY / FALLBACK_IV constants below are only a last
// resort (they were the values on the 2026-11-25 research page).
// VH (mmvh02 embed) and playmogo sources are NOT attempted in this
// version: SP alone verified end-to-end (playlist + segment + key).
var SITE = "https://7mmtv.sx";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

// AES-128-CBC fallback key/IV for the mvarr decode (UTF-8 bytes of
// these strings). Only used when the page does not carry the inline
// per-page variables (see extractKeyIv).
var FALLBACK_KEY = "dfd40d49058334ed";
var FALLBACK_IV = "a3221e91cc05a1cc";

var CATEGORIES = [
  { id: "censored", name: "有碼" },
  { id: "uncensored", name: "無碼" },
  { id: "amateurjav", name: "素人" },
  { id: "reducing-mosaic", name: "去碼" },
  { id: "fc2", name: "FC2" }
];

// List page base path per category (page number appended as <N>.html).
// Chinese site paths (/zh/) since 1.0.40: same structure as /en/ but
// detail-page genre tags and titles come back in Chinese.
var LIST_PATHS = {
  censored: "/zh/censored_list/all/",
  uncensored: "/zh/uncensored_list/all/",
  amateurjav: "/zh/amateurjav_list/all/",
  "reducing-mosaic": "/zh/reducing-mosaic_list/all/",
  fc2: "/zh/uncensored_makersr/37/FC2/"
};

var TYPE_NAMES = {
  censored: "有碼",
  uncensored: "無碼",
  amateurjav: "素人",
  amateur: "國產AV",
  "reducing-mosaic": "去碼",
  clive: "華人直播",
  klive: "韓國直播",
  hcomic: "H漫畫"
};

// Display name per category id, built from CATEGORIES. cardFromMatch
// must resolve categoryName through this map: writing the raw English
// category id (e.g. "censored") into an item's categoryName makes the
// app build duplicate English local tabs (amateurjav / censored / fc2 /
// reducing-mosaic / uncensored) next to the module's own Chinese
// category tabs (1.0.40 bug, fixed in 1.0.41).
var CATEGORY_NAMES = {};
for (var catIdx = 0; catIdx < CATEGORIES.length; catIdx++) {
  CATEGORY_NAMES[CATEGORIES[catIdx].id] = CATEGORIES[catIdx].name;
}

function decodeHtml(text) {
  if (!text) {
    return "";
  }
  var value = String(text);
  value = value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  value = value.replace(/&quot/g, "\"").replace(/&#39;/g, "'").replace(/&#43;/g, "+");
  value = value.replace(/&nbsp;/g, " ");
  return value.trim();
}

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

// 7mmtv.sx tightened its Cloudflare posture (2026-11-28): non-browser
// requests now get a 403 "Just a moment..." JS challenge instead of the
// page. Detect the challenge page and throw an error carrying the
// CF_CHALLENGE marker + Cloudflare 人机验证 wording so the app's
// self-heal guide offers the in-app browser verification; after the
// user passes it, GET fetches for 7mmtv.sx route through the WebView
// bridge. Markers are checked in the first 16KB only (challenge pages
// are small; real pages never contain them).
function checkChallenge(body) {
  var head = String(body || "").slice(0, 16384);
  if (head.indexOf("Just a moment") >= 0 ||
      head.indexOf("challenges.cloudflare.com") >= 0 ||
      head.indexOf("_cf_chl_opt") >= 0) {
    throw new Error("7MMTV CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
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
  return body;
}

function fetchPostForm(url, body, referer) {
  var res = host.fetch({
    method: "POST",
    url: url,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Referer: referer || SITE + "/",
      "User-Agent": USER_AGENT
    },
    body: body,
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var text = String(res.body || "");
  checkChallenge(text);
  return text;
}

function extract(pattern, text, index) {
  var match = new RegExp(pattern).exec(text);
  return match ? decodeHtml(match[index || 1]) : "";
}

function validCategory(category) {
  return !!LIST_PATHS[String(category)];
}

function categories() {
  return CATEGORIES.slice();
}

function cardFromMatch(type, numericId, code, cover, title, category) {
  var sourceId = type + "_content/" + numericId + "/" + code;
  title = decodeHtml(title);
  if (!sourceId || !title) {
    return null;
  }
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: title,
    name: title,
    cover: decodeHtml(cover || ""),
    categoryName: category ? (CATEGORY_NAMES[category] || TYPE_NAMES[category] || category) : (TYPE_NAMES[type] || "")
  };
}

// List cards are server-rendered:
//   <a href="https://7mmtv.sx/zh/<type>_content/<id>/<code>.html">
//     <img class='lazyload' data-src='<cover>' alt='<title>'>
//     <video data-src='<preview mp4>' ...></video>
//   </a>
// The lang segment is accepted as en|zh: zh pages emit /zh/ hrefs, and
// sourceId (type/id/code) is identical either way, so dramas saved by
// older /en/-era versions keep opening.
function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var pattern = /<a[^>]*href="(https:\/\/7mmtv\.sx\/(?:en|zh)\/([a-z0-9-]+)_content\/(\d+)\/([^"]+)\.html)"[^>]*><img[^>]*data-src='([^']+)'[^>]*alt='([^']*)'/g;
  var match;
  while ((match = pattern.exec(html)) !== null) {
    var card = cardFromMatch(match[2], match[3], match[4], match[5], match[6], category);
    if (!card || seen[card.sourceId]) {
      continue;
    }
    seen[card.sourceId] = true;
    items.push(card);
  }
  return items;
}

function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Max page from pagination links under the same list base path.
function maxPageOf(html, basePath) {
  var max = 1;
  var pattern = new RegExp(escapeRegExp(basePath) + "(\\d+)\\.html", "g");
  var match;
  while ((match = pattern.exec(html)) !== null) {
    var page = parseInt(match[1], 10);
    if (page > max) {
      max = page;
    }
  }
  return max;
}

function catalogPage(page, category) {
  if (!validCategory(category)) {
    throw new Error("7MMTV 沒有分類 " + category);
  }
  var current = page > 0 ? page : 1;
  var basePath = LIST_PATHS[String(category)];
  var html = fetchHtml(SITE + basePath + current + ".html");
  var items = cardsFromHtml(html, String(category));
  var maxPage = maxPageOf(html, basePath);
  return { items: items, hasMore: current < maxPage && items.length > 0 };
}

function search(page, query) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = page > 0 ? page : 1;
  var basePath = "/zh/searchall_search/all/" + encodeURIComponent(keyword) + "/";
  var html;
  if (current > 1) {
    html = fetchHtml(SITE + basePath + current + ".html");
  } else {
    var body = "search_keyword=" + encodeURIComponent(keyword) +
      "&search_type=searchall&op=search";
    html = fetchPostForm(SITE + "/zh/searchform_search/all/index.html", body);
  }
  var items = cardsFromHtml(html, "");
  // Pagination hrefs carry the RAW keyword (e.g. .../all/美少女/2.html)
  // while fetch URLs use the percent-encoded form, so match both base
  // paths; otherwise non-ASCII keywords (Chinese tags, actress names)
  // never match, maxPage stays 1 and search stops after one page.
  var rawBasePath = "/zh/searchall_search/all/" + keyword + "/";
  var maxPage = Math.max(maxPageOf(html, basePath), maxPageOf(html, rawBasePath));
  return { items: items, hasMore: current < maxPage && items.length > 0 };
}

function detail(sourceId) {
  var url = SITE + "/zh/" + sourceId + ".html";
  var html = fetchHtml(url);
  if (!html || html.indexOf("fullvideo-title") < 0) {
    throw new Error("7MMTV 沒有找到這一部影片");
  }
  var title = extract("<h1 class=\"fullvideo-title[^\"]*\">([\\s\\S]*?)</h1>", html) || sourceId;
  var cover = extract("content_main_cover[\\s\\S]{0,300}?<img src=\"([^\"]+)\"", html);
  var metas = [];
  var metaPattern = /<span class='text-muted me-3'>([^<]+)<\/span>/g;
  var metaMatch;
  while ((metaMatch = metaPattern.exec(html)) !== null) {
    metas.push(decodeHtml(metaMatch[1]));
  }
  var code = metas[0] || "";
  var date = metas[1] || "";
  var duration = metas[2] || "";
  var tags = [];
  var genreBlock = extract("<div class='d-flex flex-wrap categories'>([\\s\\S]*?)</div>", html);
  if (genreBlock) {
    var tagPattern = /<a[^>]*>([^<]+)<\/a>/g;
    var tagMatch;
    while ((tagMatch = tagPattern.exec(genreBlock)) !== null) {
      var tag = decodeHtml(tagMatch[1]);
      if (tag && tags.indexOf(tag) < 0) {
        tags.push(tag);
      }
    }
  }
  // Studio label: "Studio:" on /en/ pages, "製作商:" (half-width colon)
  // on /zh/ pages. Accept either.
  var studio = extract("<strong>(?:Studio|製作商):</strong>([\\s\\S]{0,400}?)<a[^>]*>([^<]+)</a>", html, 2);
  if (studio && tags.indexOf(studio) < 0) {
    tags.push(studio);
  }
  // Actress names (1.0.42): the 女優 section (en pages: JAV Idols) has
  // one <div class='fullvideo-idol'> per actress; the name sits in
  // <span class='flex-shrink-1'><a ...>name</a></span>. Anchoring on the
  // div class keeps this label-independent (works on /zh/ and /en/).
  // Appended after genre tags + studio, deduped like studio. Videos
  // without an idol section (e.g. FC2 amateur) simply add nothing.
  var idolPattern = /fullvideo-idol'>[\s\S]*?<span class='flex-shrink-1'><a[^>]*>([^<]+)<\/a>/g;
  var idolMatch;
  while ((idolMatch = idolPattern.exec(html)) !== null) {
    var idol = decodeHtml(idolMatch[1]);
    if (idol && tags.indexOf(idol) < 0) {
      tags.push(idol);
    }
  }
  // Cast （演員陣容， detail 合約可選欄 cast）: same fullvideo-idol
  // blocks, this time also taking the avatar <img data-src> that sits
  // before the name span. DMM's nowprinting.gif placeholder is not a
  // real portrait, so it is dropped. Names stay in tags as before.
  var cast = [];
  var castSeen = {};
  var idolBlockPattern = /fullvideo-idol'>([\s\S]*?)<\/div>/g;
  var idolBlock;
  while ((idolBlock = idolBlockPattern.exec(html)) !== null) {
    var block = idolBlock[1];
    var castNameMatch = /<span class='flex-shrink-1'><a[^>]*>([^<]+)<\/a>/.exec(block);
    var castName = castNameMatch ? decodeHtml(castNameMatch[1]) : "";
    if (!castName || castSeen[castName]) {
      continue;
    }
    castSeen[castName] = true;
    var member = { name: castName };
    var avatarMatch = /<img[^>]*data-src='([^']+)'/.exec(block) || /<img[^>]*src='([^']+)'/.exec(block);
    var avatar = avatarMatch ? decodeHtml(avatarMatch[1]) : "";
    if (avatar && avatar.indexOf("nowprinting") < 0 && /^https?:\/\//.test(avatar)) {
      member.avatar = avatar;
    }
    cast.push(member);
    if (cast.length >= 30) {
      break;
    }
  }
  var introParts = [];
  if (code) {
    introParts.push(code);
  }
  if (date) {
    introParts.push(date);
  }
  if (duration) {
    introParts.push(duration);
  }
  var type = String(sourceId).split("_content")[0];
  var drama = {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: title,
    name: title,
    intro: introParts.join(" / "),
    cover: cover,
    tags: tags,
    categoryName: TYPE_NAMES[type] || "",
    onlineDate: date,
    remark: duration,
    totalEpisode: 1
  };
  if (cast.length > 0) {
    drama.cast = cast;
  }
  var chapters = [{
    id: host.chapterId(sourceId, "1"),
    source: host.source,
    // Display titles are plain episode numbers only (user convention
    // 2026-12-03): single-video 播放 -> "1". Ids/URLs are untouched.
    title: "1",
    currentEpisode: 1,
    pageUrl: url,
    referer: SITE + "/",
    vip: false
  }];
  return { drama: drama, chapters: chapters };
}

// hsdfdg252 (site decoder): the per-page inline var hcdeedg252 decides
// the split character (String.fromCharCode(radix + 97)), the parseInt
// radix, and -- via hadeedg252 -- the XOR value. Site logic:
//   radix = hcdeedg252 <= 25 ? hcdeedg252 : hcdeedg252 % 25
//   out += String.fromCharCode(parseInt(chunk, radix) ^ hadeedg252)
// Research pages all had radix 16 (split 'q', hex, XOR 25), but e.g.
// MKON-155 carries radix 17 (split 'r', base-17 chunks may contain 'g'),
// so radix/xor must be read from the page on every resolveMedia.
function hsdfdg252(enc, radix, xorVal) {
  radix = radix <= 25 ? radix : radix % 25;
  var parts = String(enc).split(String.fromCharCode(radix + 97));
  var out = "";
  for (var i = 0; i < parts.length; i++) {
    if (!parts[i]) {
      continue;
    }
    out += String.fromCharCode(parseInt(parts[i], radix) ^ xorVal);
  }
  return out;
}

// Per-page decoder parameters: inline vars hcdeedg252 (radix) and
// hadeedg252 (XOR) on the video page. Fall back to the research-page
// values (16 / 25) when absent.
function extractRadixXor(html) {
  var radixMatch = /hcdeedg252\s*=\s*(\d+)/.exec(html);
  var xorMatch = /hadeedg252\s*=\s*(\d+)/.exec(html);
  return {
    radix: radixMatch ? parseInt(radixMatch[1], 10) : 16,
    xor: xorMatch ? parseInt(xorMatch[1], 10) : 25
  };
}

// Per-page AES key/IV: the video page carries inline vars
//   var hdddedd252 = '<key16hex>'; var hdddedg252 = '<iv16hex>';
// with duplicated aliases argdeqweqweqwe (key) / argdeqweqweqww (iv).
// They rotate between page loads, so read them from the page every
// time; fall back to the research-page constants only if absent.
function extractKeyIv(html) {
  var keyMatch = /hdddedd252\s*=\s*'([0-9a-f]{16})'/.exec(html) ||
    /argdeqweqweqwe\s*=\s*'([0-9a-f]{16})'/.exec(html);
  var ivMatch = /hdddedg252\s*=\s*'([0-9a-f]{16})'/.exec(html) ||
    /argdeqweqweqww\s*=\s*'([0-9a-f]{16})'/.exec(html);
  return {
    key: keyMatch ? keyMatch[1] : FALLBACK_KEY,
    iv: ivMatch ? ivMatch[1] : FALLBACK_IV
  };
}

// Decode one mvarr encoded token to the play.php token: hsdfdg252
// yields a Base64 string; Base64-decode it, then AES-128-CBC decrypt
// (PKCS7 padded). Returns "" on failure.
function decodePlayToken(enc, key, iv, radix, xorVal) {
  var b64 = hsdfdg252(enc, radix, xorVal);
  if (!b64) {
    return "";
  }
  var cipherBytes = host.base64Decode(b64);
  var raw = host.aesCbcDecrypt(
    host.utf8Encode(key), host.utf8Encode(iv), cipherBytes);
  var text = host.utf8Decode(raw);
  if (!text) {
    return "";
  }
  var pad = text.charCodeAt(text.length - 1);
  if (pad >= 1 && pad <= 16 && text.length > pad) {
    text = text.slice(0, text.length - pad);
  }
  return text;
}

// mvarr['42_1'] = [[iframeId, ENCODED, iframePrefix, baseUrl, suffix, ...]]
function extractSpEntry(html) {
  var match = /mvarr\['42_1'\]=\[\['[^']*','([^']+)','[^']*','([^']*)','([^']*)'/.exec(html);
  if (!match) {
    return null;
  }
  return { encoded: match[1], baseUrl: match[2], suffix: match[3] };
}

function chapterKey(chapter) {
  var id = chapter && chapter.id ? String(chapter.id) : "";
  var pos = id.lastIndexOf(":");
  return pos >= 0 ? id.slice(pos + 1) : id;
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var playUrl = chapter.pageUrl || "";
  if (!playUrl) {
    var idParts = String(chapter.id || "").split(":");
    if (idParts.length >= 3) {
      playUrl = SITE + "/zh/" + idParts.slice(1, idParts.length - 1).join(":") + ".html";
    }
  }
  if (!playUrl) {
    throw new Error("7MMTV 這一部影片缺少播放頁地址");
  }
  var html = fetchHtml(playUrl);
  var entry = extractSpEntry(html);
  if (!entry) {
    throw new Error("7MMTV 這一部影片沒有 SP 播放源");
  }
  var keyIv = extractKeyIv(html);
  var radixXor = extractRadixXor(html);
  var token = "";
  try {
    token = decodePlayToken(entry.encoded, keyIv.key, keyIv.iv, radixXor.radix, radixXor.xor);
  } catch (error) {
    token = "";
  }
  if (!token) {
    throw new Error("7MMTV 播放源解密失敗");
  }
  var spUrl;
  if (entry.baseUrl.indexOf("emturbovid.com") >= 0) {
    // Special branch in the site's decoder: src is the token itself.
    spUrl = token;
  } else {
    var base = entry.baseUrl;
    if (base.indexOf("//") === 0) {
      base = "https:" + base;
    }
    spUrl = base + token + (entry.suffix || "");
  }
  if (!/^https?:\/\//.test(spUrl)) {
    throw new Error("7MMTV 播放源地址無效");
  }
  var spHtml = fetchHtml(spUrl, playUrl);
  var sources = [];
  var srcPattern = /src:\s*'(https:[^']*\.m3u8)'[^}]*?size:\s*(\d+)/g;
  var srcMatch;
  while ((srcMatch = srcPattern.exec(spHtml)) !== null) {
    var size = parseInt(srcMatch[2], 10) || 0;
    sources.push({ url: srcMatch[1], size: size });
  }
  if (!sources.length) {
    throw new Error("7MMTV 播放頁沒有返回串流地址");
  }
  sources.sort(function (a, b) { return b.size - a.size; });
  var main = sources[0];
  var variants = [];
  for (var i = 1; i < sources.length; i++) {
    variants.push({
      url: sources[i].url,
      label: sources[i].size ? sources[i].size + "P" : "SD",
      referer: spUrl
    });
  }
  var result = {
    url: main.url,
    referer: spUrl,
    label: main.size ? main.size + "P" : ""
  };
  if (variants.length) {
    result.variants = variants;
  }
  return result;
}

// Extended module API (1.0.87, find_drama fallback in 1.0.99; manifest
// capabilities: suggestions, recommendations, cover, metadata).
// catalogState is deliberately not implemented: the module keeps no
// learned state, and the per-page AES key/IV and radix/xor rotate per
// page load and must never be persisted. continuousFeed is not used
// either; catalog stays paged.

var SUGGESTION_LIMIT = 10;
var SUGGESTION_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  // Fires while typing: NEVER throw -- in particular never the
  // CF_CHALLENGE error, which would spam the app's self-heal guide on
  // every keystroke. Cache per query, a single page-1 search (a POST to
  // searchform_search, the only route this site offers), and fail soft
  // with [] on any error (challenge page, network, parse). If the POST
  // does not traverse the WebView bridge after verification, this
  // silently returns [] -- acceptable, and unverified until in-app test.
  try {
    var keyword = String(query || "").trim();
    if (!keyword || keyword.length > 256) {
      return [];
    }
    var cacheKey = "suggest:" + keyword;
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } else if (Array.isArray(cached)) {
        return cached;
      }
    } catch (cacheError) {
      // No host cache (or a stale entry): fall through to the live search.
    }
    var result = search(1, keyword);
    var items = (result && result.items) || [];
    var names = [];
    for (var i = 0; i < items.length && names.length < SUGGESTION_LIMIT; i++) {
      var title = String((items[i] && items[i].title) || "").trim();
      if (title && title !== keyword && names.indexOf(title) < 0) {
        names.push(title);
      }
    }
    try {
      host.cacheSet(cacheKey, JSON.stringify(names), SUGGESTION_CACHE_MS);
    } catch (cacheError) {
      // Caching is best-effort; the live result above still stands.
    }
    return names;
  } catch (error) {
    return [];
  }
}

function recommendationGenre(genre) {
  var value = String(genre === null || genre === undefined ? "" : genre).trim();
  if (value === "") {
    return "censored";
  }
  if (value === "random" || validCategory(value)) {
    return value;
  }
  // Hopeapp's recommend feed always passes "find_drama" (and may pass
  // other unknown tokens in future); the app calls validRecommendation
  // first and ignores its return, but a throw kills the source. Fall
  // back to the default rail ("censored", the empty-genre result)
  // instead of throwing, matching jable's recommendationTarget. Known
  // values ("", "random", valid categories) are unchanged.
  return "censored";
}

function validRecommendation(genre, cursor) {
  // Quick call (5 s app timeout): validation only, no network. The
  // cursor carries the list page number (see recommendations); any
  // cursor value is accepted here and normalised there.
  recommendationGenre(genre);
  return true;
}

function filterSeen(items, seen) {
  var exclude = {};
  if (Array.isArray(seen)) {
    var prefix = host.source + ":";
    for (var i = 0; i < seen.length; i++) {
      var entry = String(seen[i] || "").trim();
      if (!entry) {
        continue;
      }
      exclude[entry] = true;
      if (entry.indexOf(prefix) === 0) {
        exclude[entry.slice(prefix.length)] = true;
      }
    }
  }
  var out = [];
  var picked = {};
  for (var j = 0; j < items.length; j++) {
    var item = items[j];
    if (!item || exclude[item.id] || exclude[item.sourceId] || picked[item.sourceId]) {
      continue;
    }
    picked[item.sourceId] = true;
    out.push(item);
  }
  return out;
}

function recommendations(genre, cursor, seen) {
  var kind = recommendationGenre(genre);
  if (kind === "random") {
    // The random list reshuffles per load: refetch and drop seen
    // client-side; hasMore stays true while fresh items keep coming.
    // The /zh/ path shape is assumed from the /en/ research pages
    // (uncensored_random/all/index.html) -- unverified live.
    var randomHtml = fetchHtml(SITE + "/zh/uncensored_random/all/index.html");
    var fresh = filterSeen(cardsFromHtml(randomHtml, ""), seen);
    return { items: fresh, cursor: null, hasMore: fresh.length > 0 };
  }
  var page = parseInt(cursor, 10);
  if (!(page > 0)) {
    page = 1;
  }
  var basePath = LIST_PATHS[kind];
  var html = fetchHtml(SITE + basePath + page + ".html");
  var raw = cardsFromHtml(html, kind);
  var maxPage = maxPageOf(html, basePath);
  return {
    items: filterSeen(raw, seen),
    cursor: page + 1,
    hasMore: page < maxPage && raw.length > 0
  };
}

function coverAddress(drama, sourceID) {
  if (drama && typeof drama === "object") {
    var existing = String(drama.cover || "").trim();
    if (existing) {
      return existing;
    }
  }
  var sourceId = String(sourceID || (drama && drama.sourceId) || "").trim();
  if (!sourceId) {
    throw new Error("7MMTV 這一部影片缺少標識");
  }
  // Single-regex extract of the content_main_cover img; skips the
  // tag/idol parsing detail() would do. A CF challenge here propagates
  // (not a per-keystroke path), so the app can offer verification.
  var html = fetchHtml(SITE + "/zh/" + sourceId + ".html");
  return extract("content_main_cover[\\s\\S]{0,300}?<img src=\"([^\"]+)\"", html);
}

function needsExtraMetadata(drama) {
  // Quick call (5 s app timeout): no network. The app passes a
  // LibraryDrama; key only on fields detail() actually provides and
  // LibraryDrama carries -- tags (genre + studio + actress names) and
  // onlineDate. Deliberately NOT keyed on description: detail()'s intro
  // is a synthetic code/date/duration join, so keying on it would
  // refetch forever.
  if (!drama || typeof drama !== "object") {
    return false;
  }
  var hasTags = Array.isArray(drama.tags) && drama.tags.length > 0;
  var hasDate = String(drama.onlineDate || "").trim() !== "";
  return !hasTags || !hasDate;
}

function extraMetadata(drama, sourceID) {
  var sourceId = String(sourceID || (drama && drama.sourceId) || "").trim();
  if (!sourceId) {
    return null;
  }
  try {
    var result = detail(sourceId);
    var full = result && result.drama;
    if (!full || !full.id) {
      return null;
    }
    if (drama && drama.id && full.id !== drama.id) {
      return null;
    }
    // Focused patch: the fields detail() adds over a card. The
    // synthetic intro join is left out on purpose (see
    // needsExtraMetadata); title/cover ride along as they are the
    // detail page's own values.
    return {
      id: full.id,
      source: full.source,
      sourceId: full.sourceId,
      title: full.title,
      cover: full.cover,
      tags: full.tags,
      onlineDate: full.onlineDate,
      remark: full.remark
    };
  } catch (error) {
    return null;
  }
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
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
