// XNXX (www.xnxx.com) module for Hopeapp.
// Ported from the iDuanju bundled XNXX plugin logic to the Hopeapp
// contract. Public HTML pages only (no login): the home feed is
// /todays-selection, rankings live at /hits and /best/<yyyy-mm>
// (previous month), tag categories and search both live under
// /search/<query> with 0-based pagination (page 2 = /<query>/1).
// Cards are .thumb-block blocks linking to /video-<code>/<slug>
// (older pages use /video.<code>/<slug>) with a data-src cover and
// the title in the .thumb-under anchor. The site's home page itself
// renders its grid from JS, so the "today" category (the plugin's
// home feed) is the default listing.
// Search modifiers stack as path segments in front of the query
// (/search/hits/0-10min/fullhd/<query>): sort (hits/random), time
// (year/month), duration (0-10min/10min+/10-20min/20min+) and
// quality (hd-only/fullhd) are exposed as filter groups.
// Playback: the video page carries html5player.setVideoHLS (master
// playlist) plus setVideoUrlHigh/Low MP4s on the xnxx-cdn.com CDN.
// The master playlist is fetched and parsed (regex only) into
// per-quality HLS variants; the adaptive master stays primary.
// Media URLs are returned directly (media URLs are not gated by
// the manifest host list; only host.fetch is, and the HLS master
// fetch stays inside the declared CDN hosts).
// Source ids are "<code>.<slug>" (the plugin's "/video-<code>/<slug>"
// path with the separators swapped for dots, which the app id scope
// accepts). Some listings (todays-selection) carry extra path
// segments inside the slug (/video-<code>/hsf-straight/0/<slug>);
// those slashes are encoded as dots too and restored on URL build.
// fetchHtml throws CF_CHALLENGE on a Cloudflare interstitial so the
// app's browserFetch self-heal (verifyUrl) can offer verification.
var SITE = "https://www.xnxx.com";
var USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Safari/605.1.15";
var ID_PATTERN = /^[a-z0-9]{4,12}\.[^/?#\\\s]{1,240}$/;
var TAG_PATTERN = /^[a-z0-9][a-z0-9-]{0,60}$/;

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

// Named entities the site actually emits in titles (Latin-1 letters
// from French/Spanish titles, plus the usual punctuation set).
var NAMED_ENTITIES = {
  amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " ",
  agrave: "à", aacute: "á", acirc: "â", atilde: "ã", auml: "ä", aring: "å", aelig: "æ",
  ccedil: "ç",
  egrave: "è", eacute: "é", ecirc: "ê", euml: "ë",
  igrave: "ì", iacute: "í", icirc: "î", iuml: "ï",
  ntilde: "ñ",
  ograve: "ò", oacute: "ó", ocirc: "ô", otilde: "õ", ouml: "ö", oslash: "ø",
  ugrave: "ù", uacute: "ú", ucirc: "û", uuml: "ü",
  yacute: "ý", yuml: "ÿ", szlig: "ß",
  Agrave: "À", Aacute: "Á", Acirc: "Â", Atilde: "Ã", Auml: "Ä", Aring: "Å", AElig: "Æ",
  Ccedil: "Ç",
  Egrave: "È", Eacute: "É", Ecirc: "Ê", Euml: "Ë",
  Igrave: "Ì", Iacute: "Í", Icirc: "Î", Iuml: "Ï",
  Ntilde: "Ñ",
  Ograve: "Ò", Oacute: "Ó", Ocirc: "Ô", Otilde: "Õ", Ouml: "Ö", Oslash: "Ø",
  Ugrave: "Ù", Uacute: "Ú", Ucirc: "Û", Uuml: "Ü",
  Yacute: "Ý",
  hellip: "…", mdash: "—", ndash: "–", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”",
  laquo: "«", raquo: "»", deg: "°", copy: "©", reg: "®", trade: "™", middot: "·",
  bull: "•", dagger: "†", permil: "‰", prime: "′", Prime: "″",
  euro: "€", pound: "£", yen: "¥", cent: "¢", curren: "¤",
  times: "×", divide: "÷", plusmn: "±", frac12: "½", frac14: "¼", frac34: "¾",
  sup1: "¹", sup2: "²", sup3: "³", micro: "µ", para: "¶", sect: "§", iexcl: "¡", iquest: "¿",
  ordf: "ª", ordm: "º", macr: "¯", acute: "´", cedil: "¸", uml: "¨", brvbar: "¦",
  shy: "­", zwnj: "‌", zwj: "‍", lrm: "‎", rlm: "‏"
};

function decodeHtml(text) {
  if (!text) {
    return "";
  }
  var value = String(text);
  // Numeric entities first (decimal and hex), then named ones; &amp;
  // last so "&amp;eacute;" does not double-decode.
  value = value.replace(/&#(\d+);/g, function (m, n) {
    var code = parseInt(n, 10);
    return code > 0 && code < 0x110000 ? String.fromCodePoint(code) : m;
  });
  value = value.replace(/&#x([0-9a-fA-F]+);/g, function (m, n) {
    var code = parseInt(n, 16);
    return code > 0 && code < 0x110000 ? String.fromCodePoint(code) : m;
  });
  value = value.replace(/&([A-Za-z][A-Za-z0-9]+);/g, function (m, name) {
    return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, name) ? NAMED_ENTITIES[name] : m;
  });
  value = value.replace(/&amp;/g, "&").replace(/\\\//g, "/");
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
    throw new Error("XNXX CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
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
    throw new Error("XNXX 請求失敗（HTTP " + res.status + "）");
  }
  return body;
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

// Fixed listings first, then popular tags (each is a /search/<tag>
// listing, the same leaves the site's /tags directory collects).
// Any other tag slug still works through validCategory/catalogPage;
// only the listed ones get tabs.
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
  { id: "cosplay", name: "角色扮演" },
  { id: "stockings", name: "絲襪" },
  { id: "homemade", name: "自拍" },
  { id: "wife", name: "人妻" },
  { id: "hardcore", name: "重口味" },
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

function isFixedCategory(category) {
  var value = String(category === undefined || category === null ? "" : category);
  return value === "today" || value === "hits" || value === "best";
}

function validCategory(category) {
  var value = String(category === undefined || category === null ? "" : category);
  if (isFixedCategory(value) || tagDef(value)) {
    return true;
  }
  return TAG_PATTERN.test(value);
}

function categories() {
  var out = [
    { id: "today", name: "今日精選" },
    { id: "hits", name: "熱門" },
    { id: "best", name: "上月最佳" }
  ];
  TAGS.forEach(function (t) {
    out.push({ id: t.id, name: t.name });
  });
  return out;
}

function categoryName(category) {
  var value = String(category === undefined || category === null ? "" : category);
  if (value === "today") {
    return "今日精選";
  }
  if (value === "hits") {
    return "熱門";
  }
  if (value === "best") {
    return "上月最佳";
  }
  var def = tagDef(value);
  return def ? def.name : "";
}

// Search modifiers stack in a fixed order in front of the query:
// sort, time, duration, quality (verified live, e.g.
// /search/hits/month/0-10min/fullhd/<query>). The fixed listings
// (today/hits/best) have no modifier support, so they get no
// filter groups.
var FILTER_GROUPS = [
  {
    id: "sort",
    name: "排序",
    options: [
      { id: "", name: "預設" },
      { id: "hits", name: "熱門" },
      { id: "random", name: "隨機" }
    ]
  },
  {
    id: "time",
    name: "時間",
    options: [
      { id: "", name: "全部時間" },
      { id: "month", name: "本月" },
      { id: "year", name: "今年" }
    ]
  },
  {
    id: "duration",
    name: "時長",
    options: [
      { id: "", name: "全部時長" },
      { id: "0-10min", name: "10 分鐘內" },
      { id: "10min+", name: "10 分鐘以上" },
      { id: "10-20min", name: "10–20 分鐘" },
      { id: "20min+", name: "20 分鐘以上" }
    ]
  },
  {
    id: "quality",
    name: "畫質",
    options: [
      { id: "", name: "全部畫質" },
      { id: "hd-only", name: "720p+" },
      { id: "fullhd", name: "1080p+" }
    ]
  }
];

function filters(category) {
  if (category !== "" && category !== undefined && category !== null) {
    if (isFixedCategory(category) || !validCategory(category)) {
      return [];
    }
  }
  return FILTER_GROUPS;
}

function filterValue(filters, groupId) {
  if (!filters || typeof filters !== "object") {
    return "";
  }
  var value = filters[groupId];
  if (value === undefined || value === null) {
    return "";
  }
  var text = String(value).trim();
  for (var i = 0; i < FILTER_GROUPS.length; i++) {
    if (FILTER_GROUPS[i].id === groupId) {
      var options = FILTER_GROUPS[i].options;
      for (var j = 0; j < options.length; j++) {
        if (options[j].id === text) {
          return text;
        }
      }
      return "";
    }
  }
  return "";
}

function modifierSegments(filters) {
  var segments = [];
  ["sort", "time", "duration", "quality"].forEach(function (groupId) {
    var value = filterValue(filters, groupId);
    if (value) {
      segments.push(value);
    }
  });
  return segments;
}

// Query encoding: words joined with '+', each word percent-encoded
// (the site's own tag links use the same form, e.g. deep+throat).
function queryPath(keyword) {
  return String(keyword || "").trim().split(/\s+/).filter(Boolean).map(function (word) {
    return encodeURIComponent(word);
  }).join("+");
}

function searchUrl(keyword, page, filters) {
  var segments = modifierSegments(filters);
  var url = SITE + "/search/" + (segments.length ? segments.join("/") + "/" : "") + queryPath(keyword);
  if (page > 1) {
    url += "/" + (page - 1);
  }
  return url;
}

function fixedUrl(category, page) {
  var base;
  if (String(category) === "hits") {
    base = SITE + "/hits";
  } else if (String(category) === "best") {
    base = SITE + "/best/" + lastMonth();
  } else {
    base = SITE + "/todays-selection";
  }
  if (page > 1) {
    base += "/" + (page - 1);
  }
  return base;
}

function sourceIdOf(code, slug) {
  return String(code).toLowerCase() + "." + String(slug).replace(/\//g, ".");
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
  // Canonical video URL is /video-<code>/<slug>. Listing links from
  // todays-selection carry extra segments (/<collection>/0/<slug>)
  // which the site 302-redirects to the canonical form; host.fetch
  // does not follow that redirect, so the detail page came back as
  // an empty stub and detail() threw "没有找到". Keep only the
  // last segment (the real slug).
  var segments = parsed.slug.split(".");
  var slug = segments[segments.length - 1];
  return SITE + "/video-" + parsed.code + "/" + slug;
}

// Plugin logic: split the listing on 'thumb-block' cards; each card
// links to /video[.-]<code>/<slug>, carries the cover in data-src
// and the title in the .thumb-under anchor (title attribute first,
// then img alt). Duration/views sit in the .metadata line.
function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var chunks = String(html || "").split("thumb-block");
  for (var i = 1; i < chunks.length; i++) {
    var chunk = chunks[i].slice(0, 5000);
    var linkMatch = /href="(?:https:\/\/www\.xnxx\.com)?\/video[.-]([a-z0-9]+)\/([^"]*)"/i.exec(chunk);
    if (!linkMatch || seen[linkMatch[1]]) {
      continue;
    }
    var titleMatch = /<p[^>]*>\s*<a[^>]*\btitle="([^"]+)"/i.exec(chunk) ||
      /<a[^>]*href="\/video[.-][a-z0-9]+\/[^"]*"[^>]*\btitle="([^"]+)"/i.exec(chunk) ||
      /\balt="([^"]+)"/i.exec(chunk);
    var title = titleMatch ? decodeHtml(titleMatch[1]) : "";
    if (!title || !safeTitle(title)) {
      continue;
    }
    var slug = decodeHtml(linkMatch[2]);
    var sourceId = sourceIdOf(linkMatch[1], slug);
    if (!ID_PATTERN.test(sourceId)) {
      continue;
    }
    seen[linkMatch[1]] = true;
    var coverMatch = /\bdata-src="(https:\/\/[^"]+\.jpg[^"]*)"/i.exec(chunk);
    var cover = coverMatch ? decodeHtml(coverMatch[1]) : "";
    var metaMatch = /class="metadata"[^>]*>([\s\S]{0,300}?)<\/p>/i.exec(chunk);
    var metaText = metaMatch ? stripTags(metaMatch[1]) : "";
    var durMatch = /(\d+\s*(?:h|min|sec)\b[^<]{0,12})/i.exec(chunk);
    var viewsMatch = /([\d.,]+[KMB]?)\s*(?:<span class="icon-f icf-eye">|views)/i.exec(chunk);
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: durMatch ? stripTags(durMatch[1]) : metaText,
      views: viewsMatch ? decodeHtml(viewsMatch[1]) : "",
      tags: [],
      categoryName: categoryName(category)
    });
  }
  return items;
}

// Pagination is 0-based: page N links to /<base>/<N-1>. The largest
// index present in the page bounds hasMore; when no pagination is
// present at all, fall back to "items exist" (plugin behaviour).
function maxPageOf(html, category, keyword) {
  var pattern;
  if (isFixedCategory(category)) {
    if (String(category) === "hits") {
      pattern = /\/hits\/(\d+)"/g;
    } else if (String(category) === "best") {
      pattern = /\/best\/\d{4}-\d{2}\/(\d+)"/g;
    } else {
      pattern = /\/todays-selection\/(\d+)"/g;
    }
  } else {
    pattern = /\/search\/(?:[^"/]+\/)*[^"/]+\/(\d+)"/g;
  }
  var max = 0;
  var found = false;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    found = true;
    var value = parseInt(match[1], 10);
    if (value > max) {
      max = value;
    }
  }
  return found ? max + 1 : 0;
}

function listingPage(url, page, category) {
  var html = fetchHtml(url);
  var items = cardsFromHtml(html, category);
  var maxPage = maxPageOf(html, category);
  return { items: items, hasMore: items.length > 0 && (maxPage === 0 || page < maxPage) };
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("XNXX 没有分类 " + category);
  }
  var current = pageOf(page);
  if (isFixedCategory(category)) {
    return listingPage(fixedUrl(category, current), current, category);
  }
  return listingPage(searchUrl(String(category), current, filters), current, category);
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  return listingPage(searchUrl(keyword, pageOf(page), filters), pageOf(page), "");
}

function h5(fn, html) {
  var match = new RegExp("html5player\\." + fn + "\\('([^']*)'\\)").exec(String(html || ""));
  return match ? decodeHtml(match[1]) : "";
}

function detail(sourceId) {
  var id = String(sourceId || "").trim();
  var pageUrl = workUrl(id);
  if (!pageUrl) {
    throw new Error("XNXX 影片編號無效");
  }
  var html = fetchHtml(pageUrl);
  var title = h5("setVideoTitle", html);
  if (!title) {
    var ogTitle = /<meta[^>]*property="og:title"[^>]*content="([^"]+)"/i.exec(html) ||
      /<meta[^>]*content="([^"]+)"[^>]*property="og:title"/i.exec(html);
    title = ogTitle ? decodeHtml(ogTitle[1]) : "";
  }
  if (!title) {
    var h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
    title = h1 ? stripTags(h1[1]) : "";
  }
  if (!title) {
    var titleTag = /<title[^>]*>([^<]+)<\/title>/i.exec(html);
    title = titleTag ? decodeHtml(titleTag[1]).replace(/\s*-\s*XNXX\.COM\s*$/i, "").trim() : "";
  }
  if (!title) {
    throw new Error("XNXX 没有找到这一部影片");
  }
  var cover = "";
  var ogImage = /<meta[^>]*property="og:image"[^>]*content="([^"]+)"/i.exec(html);
  if (ogImage) {
    cover = decodeHtml(ogImage[1]);
  }
  if (!cover) {
    cover = h5("setThumbUrl169", html);
  }
  var tags = [];
  var seenTag = {};
  var tagPattern = /<a[^>]*href="\/search\/([a-z0-9][a-z0-9+%-]{0,80})"[^>]*>([^<]+)<\/a>/gi;
  var tagMatch;
  var modifiers = { hits: 1, random: 1, year: 1, month: 1, "0-10min": 1, "10min+": 1, "10-20min": 1, "20min+": 1, "hd-only": 1, fullhd: 1, hide_viewed_video: 1 };
  while ((tagMatch = tagPattern.exec(html)) !== null) {
    var slug = decodeHtml(tagMatch[1]).toLowerCase();
    if (modifiers[slug]) {
      continue;
    }
    var tag = decodeHtml(tagMatch[2]);
    if (tag && !seenTag[tag] && tags.length < 24) {
      seenTag[tag] = true;
      tags.push(tag);
    }
  }
  var intro = "";
  var descMatch = /<meta[^>]*property="og:description"[^>]*content="([^"]*)"/i.exec(html) ||
    /<meta[^>]*name="description"[^>]*content="([^"]*)"/i.exec(html);
  if (descMatch) {
    intro = decodeHtml(descMatch[1]);
  }
  var uploaderMatch = /<a[^>]*href="\/porn-maker\/[^"]+"[^>]*>(?:<span[^>]*>)?([^<]+)/i.exec(html);
  if (uploaderMatch) {
    var uploader = decodeHtml(uploaderMatch[1]);
    if (uploader) {
      intro = intro ? intro + "\n\n上傳者：" + uploader : "上傳者：" + uploader;
    }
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
  // 主演陣容（detail 合約可選欄 cast）：觀看頁內嵌 JSON 的
  // video_models 物件（id -> {name, profile, uri}）為演員名單（無頭像）。
  var cast = [];
  var seenCast = {};
  var modelsMatch = /"video_models":(\{(?:[^{}]|\{[^{}]*\})*\})/.exec(html);
  if (modelsMatch) {
    var models = null;
    try {
      models = JSON.parse(modelsMatch[1]);
    } catch (error) {}
    if (models && typeof models === "object") {
      Object.keys(models).forEach(function (key) {
        if (cast.length >= 30) {
          return;
        }
        var castName = decodeHtml((models[key] || {}).name || "");
        if (!castName || seenCast[castName.toLowerCase()]) {
          return;
        }
        seenCast[castName.toLowerCase()] = true;
        cast.push({ name: castName });
      });
    }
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
  var match = /\/video[.-]([a-z0-9]+)\/([^"?#]+)/.exec(pageUrl);
  if (match) {
    var fromUrl = sourceIdOf(match[1], decodeHtml(match[2]));
    if (ID_PATTERN.test(fromUrl)) {
      return fromUrl;
    }
  }
  return "";
}

function resolveRelative(base, ref) {
  if (/^https:\/\//i.test(ref)) {
    return ref;
  }
  if (ref.indexOf("//") === 0) {
    return "https:" + ref;
  }
  var cut = base.lastIndexOf("/");
  return (cut >= 0 ? base.slice(0, cut + 1) : base + "/") + ref.replace(/^\//, "");
}

// Parse the HLS master playlist into per-quality variant URLs.
// Regex only — never eval remote content.
function hlsVariants(masterUrl, referer) {
  var variants = [];
  try {
    var res = host.fetch({
      url: masterUrl,
      headers: { Referer: referer, "User-Agent": USER_AGENT },
      timeoutMs: 20000,
      limit: 512 * 1024,
      acceptStatus: [400, 403, 404, 500]
    });
    if (res.status && (res.status < 200 || res.status >= 300)) {
      return variants;
    }
    var body = String(res.body || "");
    var pattern = /#EXT-X-STREAM-INF:([^\n]*)\n([^\n]+)/g;
    var match;
    while ((match = pattern.exec(body)) !== null) {
      var attrs = match[1];
      var ref = match[2].trim();
      if (!ref || ref.charAt(0) === "#") {
        continue;
      }
      var quality = 0;
      var resMatch = /RESOLUTION=\d+x(\d+)/.exec(attrs);
      if (resMatch) {
        quality = parseInt(resMatch[1], 10);
      }
      if (!quality) {
        var nameMatch = /NAME="?(\d+)p"?/.exec(attrs);
        if (nameMatch) {
          quality = parseInt(nameMatch[1], 10);
        }
      }
      if (!quality) {
        continue;
      }
      variants.push({
        url: resolveRelative(masterUrl, ref),
        referer: referer,
        quality: quality,
        label: quality + "p · HLS"
      });
    }
  } catch (error) {}
  variants.sort(function (a, b) {
    return b.quality - a.quality;
  });
  return variants;
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var sourceId = sourceIdOfTask(task);
  if (!sourceId) {
    throw new Error("XNXX 播放信息無效，請刷新詳情");
  }
  var pageUrl = String(chapter.pageUrl || "") || workUrl(sourceId);
  var html = fetchHtml(pageUrl, SITE + "/");
  var options = [];
  var seen = {};
  var hls = h5("setVideoHLS", html);
  if (/^https:\/\//.test(hls)) {
    seen[hls] = true;
    options.push({ url: hls, referer: pageUrl, quality: 0, label: "自動 · HLS" });
    hlsVariants(hls, pageUrl).forEach(function (variant) {
      if (!seen[variant.url]) {
        seen[variant.url] = true;
        options.push(variant);
      }
    });
  }
  [["setVideoUrlHigh", "高清 MP4"], ["setVideoUrlLow", "標清 MP4"]].forEach(function (pair) {
    var url = h5(pair[0], html);
    if (/^https:\/\//.test(url) && !seen[url]) {
      seen[url] = true;
      options.push({ url: url, referer: pageUrl, quality: 0, label: pair[1] });
    }
  });
  if (!options.length) {
    throw new Error("XNXX 未返回可用的播放源");
  }
  var primary = options[0];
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
// typing and must never throw). recommendations is the today's
// selection feed, optionally narrowed to one tag category.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "xnxx:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var result = listingPage(searchUrl(keyword, 1, null), 1, "");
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
  if (genreText && validCategory(genreText)) {
    result = catalogPage(page, genreText, null);
  } else {
    result = listingPage(fixedUrl("today", page), page, "today");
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
    throw new Error("XNXX 條目 ID 無效");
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
