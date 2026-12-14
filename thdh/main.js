// 探花视频 (thdh.cc 系， kigr.thdh.cc) module for Hopeapp.
// MacCMS-style public HTML pages (no login needed for listing /
// detail / search): /index.php/vod/show/... listings,
// /index.php/vod/detail/id/<id>.html details,
// /index.php/vod/search.html search and the site's own
// /index.php/ajax/suggest autocomplete endpoint.
// Playback: the detail page's main poster is served from a public
// CDN archive directory (/<yyyyMMdd>/<hash>/1.jpg); the same
// directory holds the video's HLS master (index.m3u8), mirrored in
// full across the site's CDN domains. resolveMedia probes the
// clean (ad-free) mirrors first, parses the real master playlist
// (RESOLUTION / BANDWIDTH) and returns every quality on the
// verified mirror plus the best quality on the other clean mirrors
// as selectable media.variants. No key material here — the archive
// path is per-video page data read from the public detail page.
// If Cloudflare ever fronts a request, fetchHtml throws CF_CHALLENGE
// so the app's browserFetch self-heal can offer in-app verification.
var SITE = "https://kigr.thdh.cc";
var USER_AGENT = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
var ID_PATTERN = /^\d{1,12}$/;

// Clean ad-free first-line mirrors (full mirrors of the origin,
// standard HTTPS:443, relative-path AES-128 HLS).
var CLEAN_CDNS = [
  "https://aoksazysz.com",
  "https://abfrkjesk.com",
  "https://xnstuwhdws.com",
  "https://pxyfwsxwsx.com",
  "https://qfwyshwxsw.com",
  "https://aoskkaxxz.com"
];

// Second-line fallback mirrors (pre-roll ads / :65 segment hosts;
// only used when every first-line mirror fails to verify).
var FALLBACK_CDNS = [
  "https://mdutpianzxusifas.com",
  "https://aosikazyy.com",
  "https://hjrncplvdqsm.com"
];

var CLEAN_HOST_SET = {};
var MEDIA_HOST_SET = {};
for (var ci = 0; ci < CLEAN_CDNS.length; ci++) {
  var ch = CLEAN_CDNS[ci].replace(/^https?:\/\//i, "").toLowerCase();
  CLEAN_HOST_SET[ch] = 1;
  MEDIA_HOST_SET[ch] = 1;
}
for (var fi = 0; fi < FALLBACK_CDNS.length; fi++) {
  MEDIA_HOST_SET[FALLBACK_CDNS[fi].replace(/^https?:\/\//i, "").toLowerCase()] = 1;
}

var PLACEHOLDER = /\/upload\/mxprocms\//i;
var ARCHIVE_DIR_RE = /^\/\d{8}\/[^/]+\//;

// Titles advertising minors / non-consensual / hidden-camera content
// are never surfaced in listings (same guard as the av123/eporner
// modules, plus aphrodisiac-drugging terms this site uses a lot).
// Detail-by-id is user-driven and stays unfiltered.
var BLOCKED = [
  "underage", "under age", "minor ", "minors", "preteen", "pre-teen", "child", "kid ", "kids", "loli", "shota",
  "schoolgirl", "school girl", "jailbait", "rape", "raped", "forced", "non-consensual", "nonconsensual", "non consent",
  "drugged", "unconscious", "sleeping", "passed out", "hidden cam", "hidden camera", "spy cam", "upskirt",
  "未成年", "幼女", "萝莉", "蘿莉", "中学生", "中學生", "小学生", "小學生", "强奸", "強姦", "强暴", "迷奸", "迷姦", "偷拍", "下药", "下藥",
  "春药", "春藥", "迷药", "迷藥", "换脸", "換臉"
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
    throw new Error("探花视频 CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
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
    throw new Error("探花视频請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function fetchJson(url, referer) {
  var res = host.fetch({
    url: url,
    headers: { Referer: referer || SITE + "/", "User-Agent": USER_AGENT },
    timeoutMs: 25000,
    limit: 2 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String(res.body || "");
  checkChallenge(body);
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("探花视频請求失敗（HTTP " + res.status + "）");
  }
  try {
    return JSON.parse(body);
  } catch (error) {
    throw new Error("探花视频返回了無效的數據");
  }
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function absUrl(u) {
  var value = decodeHtml(u || "");
  if (!value) {
    return "";
  }
  if (/^https?:\/\//i.test(value)) {
    return value;
  }
  if (value.indexOf("//") === 0) {
    return "https:" + value;
  }
  return SITE + (value.charAt(0) === "/" ? value : "/" + value);
}

function splitUrl(u) {
  var m = /^(https?:\/\/[^/]+)(\/.*)$/i.exec(String(u || ""));
  if (!m) {
    return null;
  }
  return {
    origin: m[1].toLowerCase(),
    host: m[1].replace(/^https?:\/\//i, "").toLowerCase(),
    path: m[2]
  };
}

// Keep covers on a declared, reachable HTTPS CDN: first-line and
// thdh hosts pass through; a dead or newly rotated undeclared host
// whose path matches the archive layout is rewritten onto the
// first clean mirror (the mirrors hold the full archive).
function normalizeCover(raw) {
  var full = absUrl(raw);
  if (!full || PLACEHOLDER.test(full)) {
    return "";
  }
  var parts = splitUrl(full);
  if (!parts) {
    return "";
  }
  if (CLEAN_HOST_SET[parts.host] || /(?:^|\.)thdh\.(?:cc|net)$/.test(parts.host)) {
    return full;
  }
  if (ARCHIVE_DIR_RE.test(parts.path)) {
    return CLEAN_CDNS[0] + parts.path;
  }
  return MEDIA_HOST_SET[parts.host] ? full : "";
}

// Site categories (MacCMS type ids as shown on the show pages).
// The site's 强奸乱伦 (43), 萝莉少女 (55) and 明星换脸 (47)
// categories advertise non-consensual / minor / deepfake content
// and are deliberately not listed.
var CATEGORIES = [
  { id: "34", name: "精品国产" },
  { id: "50", name: "网曝黑料" },
  { id: "45", name: "国产视频" },
  { id: "39", name: "国产传媒" },
  { id: "59", name: "国产主播" },
  { id: "58", name: "网红头条" },
  { id: "48", name: "抖阴视频" },
  { id: "35", name: "精品日韩" },
  { id: "49", name: "女优明星" },
  { id: "38", name: "中文字幕" },
  { id: "44", name: "制服诱惑" },
  { id: "40", name: "日本有码" },
  { id: "41", name: "日本无码" },
  { id: "54", name: "SM调教" },
  { id: "61", name: "VR视角" },
  { id: "60", name: "韩国主播" },
  { id: "36", name: "精品综合" },
  { id: "42", name: "欧美无码" },
  { id: "53", name: "AV解说" },
  { id: "46", name: "激情动漫" },
  { id: "57", name: "女同性恋" },
  { id: "56", name: "极品媚黑" },
  { id: "51", name: "人妖系列" },
  { id: "52", name: "伦理三级" }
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
  return !!categoryDef(category);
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

// Show-page filter rows (live-verified): 排序 by/time|hits|score,
// 字母 A-Z + 0-9, and 年份 (URL-accepted, 2026-2021 verified to
// carry items). Canonical URL order:
// /vod/show/[by/<sort>/]id/<id>[/letter/<L>][/year/<Y>][/page/<n>].html
var SORT_VALUES = ["time", "hits", "score"];
var LETTER_VALUES = ["0-9"];
for (var li = 0; li < 26; li++) {
  LETTER_VALUES.push(String.fromCharCode(65 + li));
}
var YEAR_VALUES = ["2026", "2025", "2024", "2023", "2022", "2021"];

function filters(category) {
  if (category !== "" && category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  var letterOptions = [{ id: "", name: "全部" }];
  LETTER_VALUES.forEach(function (letter) {
    letterOptions.push({ id: letter, name: letter });
  });
  var yearOptions = [{ id: "", name: "全部" }];
  YEAR_VALUES.forEach(function (year) {
    yearOptions.push({ id: year, name: year });
  });
  return [
    {
      id: "sort",
      name: "排序",
      options: [
        { id: "", name: "預設" },
        { id: "time", name: "時間" },
        { id: "hits", name: "人氣" },
        { id: "score", name: "評分" }
      ]
    },
    { id: "letter", name: "字母", options: letterOptions },
    { id: "year", name: "年份", options: yearOptions }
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

function showUrl(category, page, filters) {
  var sort = filterPick(filters, "sort", SORT_VALUES);
  var letter = filterPick(filters, "letter", LETTER_VALUES);
  var year = filterPick(filters, "year", YEAR_VALUES);
  var url = SITE + "/index.php/vod/show/";
  if (sort) {
    url += "by/" + sort + "/";
  }
  url += "id/" + category;
  if (letter) {
    url += "/letter/" + letter;
  }
  if (year) {
    url += "/year/" + year;
  }
  if (page > 1) {
    url += "/page/" + page;
  }
  return url + ".html";
}

// List cards: <a href="/index.php/vod/play/id/123/sid/1/nid/1.html"
// title="片名" class="module-poster-item">…<img data-original="封面">
// <span class="th-dur">時長</span>…<div class="th-card-meta">觀看數</div>
function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var pattern = /<a[^>]+href="[^"]*\/vod\/(?:play|detail)\/id\/(\d+)[^"]*"[^>]*?(?:title="([^"]*)")?[^>]*>([\s\S]*?)<\/a>/g;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    var sourceId = match[1];
    if (seen[sourceId]) {
      continue;
    }
    var inner = match[3] || "";
    var title = decodeHtml(match[2] || "");
    if (!title) {
      var titleMatch = /class="module-(?:poster-item|item)-title"[^>]*>([\s\S]*?)<\//i.exec(inner);
      if (titleMatch) {
        title = stripTags(titleMatch[1]);
      }
    }
    if (!title || !safeTitle(title)) {
      continue;
    }
    seen[sourceId] = true;
    var cover = "";
    var imgMatch = /<img[^>]*>/i.exec(inner);
    if (imgMatch) {
      var attr = /data-original="([^"]+)"|data-src="([^"]+)"|data-echo="([^"]+)"|src="([^"]+)"/i.exec(imgMatch[0]);
      cover = normalizeCover((attr && (attr[1] || attr[2] || attr[3] || attr[4])) || "");
    }
    var durMatch = /class="th-dur"[^>]*>([^<]+)</.exec(inner);
    var metaMatch = /class="th-card-meta"[^>]*>([^<]+)</.exec(inner);
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: durMatch ? decodeHtml(durMatch[1]) : "",
      views: metaMatch ? decodeHtml(metaMatch[1]) : "",
      tags: [],
      categoryName: categoryName(category)
    });
  }
  return items;
}

function maxPageOf(html) {
  var max = 1;
  var pattern = /\/page\/(\d+)(?:\.html|\/)/g;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    var value = parseInt(match[1], 10);
    if (value > max) {
      max = value;
    }
  }
  return max;
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("探花视频没有分类 " + category);
  }
  var current = pageOf(page);
  var html = fetchHtml(showUrl(String(category), current, filters));
  var items = cardsFromHtml(html, category);
  return { items: items, hasMore: items.length > 0 && current < maxPageOf(html) };
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var url = current > 1
    ? SITE + "/index.php/vod/search/page/" + current + "/wd/" + encodeURIComponent(keyword) + ".html"
    : SITE + "/index.php/vod/search.html?wd=" + encodeURIComponent(keyword);
  var html = fetchHtml(url);
  var items = cardsFromHtml(html, "");
  return { items: items, hasMore: items.length > 0 && current < maxPageOf(html) };
}

// Detail main poster: the first CDN image inside .module-info-poster
// (keeps related-item covers out of the playback derivation).
function rawPosterOf(html) {
  var at = String(html || "").search(/class="[^"]*module-info-poster[^"]*"/i);
  if (at < 0) {
    return "";
  }
  var seg = String(html).slice(at, at + 2000);
  var attr = /data-original="([^"]+)"|data-src="([^"]+)"|src="([^"]+)"/i.exec(seg);
  var url = absUrl((attr && (attr[1] || attr[2] || attr[3])) || "");
  return url && !PLACEHOLDER.test(url) ? url : "";
}

function detail(sourceId) {
  var id = String(sourceId || "").trim();
  if (!ID_PATTERN.test(id)) {
    throw new Error("探花视频影片編號無效");
  }
  var pageUrl = SITE + "/index.php/vod/detail/id/" + id + ".html";
  var html = fetchHtml(pageUrl);
  var titleMatch = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  var title = titleMatch ? stripTags(titleMatch[1]) : "";
  if (!title) {
    var tMatch = /<title>([\s\S]*?)<\/title>/i.exec(html);
    title = tMatch ? stripTags(tMatch[1]).replace(/详情介绍.*$/, "").replace(/-.*$/, "") : "";
  }
  if (!title) {
    throw new Error("探花视频没有找到这一部影片");
  }
  var rawPoster = rawPosterOf(html);
  var cover = normalizeCover(rawPoster);

  // Episodes: own-id play links only (the page also links related
  // items). One chapter per nid, first sid wins.
  var byNid = {};
  var order = [];
  var epPattern = /\/vod\/play\/id\/(\d+)\/sid\/(\d+)\/nid\/(\d+)\.html/g;
  var epMatch;
  while ((epMatch = epPattern.exec(html)) !== null) {
    if (epMatch[1] !== id) {
      continue;
    }
    var nid = epMatch[3];
    if (byNid[nid]) {
      continue;
    }
    byNid[nid] = { sid: epMatch[2], nid: nid };
    order.push(nid);
  }
  order.sort(function (a, b) {
    return parseInt(a, 10) - parseInt(b, 10);
  });
  if (!order.length && rawPoster) {
    byNid["1"] = { sid: "1", nid: "1" };
    order = ["1"];
  }
  if (!order.length) {
    throw new Error("探花视频这一部影片暂无可播放的线路");
  }

  var descMatch = /class="module-info-introduction-content"[^>]*>([\s\S]*?)<\/div>/i.exec(html);
  var desc = descMatch ? stripTags(descMatch[1]).slice(0, 1500) : "";
  var lines = [];
  var onlineDate = "";
  var infoPattern = /<div class="module-info-item">\s*<span class="module-info-item-title">([^<]+)<\/span>([\s\S]*?)<\/div>/g;
  var infoMatch;
  while ((infoMatch = infoPattern.exec(html)) !== null) {
    var label = stripTags(infoMatch[1]).replace(/[:：]$/, "");
    var value = stripTags(infoMatch[2]).replace(/\s*\/\s*$/, "");
    if (label === "更新") {
      onlineDate = (/^\d{4}-\d{2}-\d{2}/.exec(value) || [""])[0];
    }
    if (value && value !== "未知") {
      lines.push(label + "：" + value);
    }
  }
  var tags = [];
  var seenTag = {};
  var catName = "";
  var tagPattern = /class="module-info-tag-link">\s*<a[^>]*href="\/index\.php\/vod\/show\/([^"]+)"[^>]*>([^<]+)<\/a>/g;
  var tagMatch;
  while ((tagMatch = tagPattern.exec(html)) !== null) {
    var tag = decodeHtml(tagMatch[2]);
    if (!tag || seenTag[tag] || tags.length >= 24) {
      continue;
    }
    seenTag[tag] = true;
    tags.push(tag);
    if (!/^\d{4}$/.test(tag) && !catName) {
      catName = tag;
    }
  }
  var intro = lines.join("\n");
  if (desc && desc !== title) {
    intro = intro ? intro + "\n\n" + desc : desc;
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
    categoryName: catName,
    onlineDate: onlineDate,
    totalEpisode: order.length,
    episodeCount: order.length
  };
  var chapters = order.map(function (nid, index) {
    var ep = byNid[nid];
    var number = parseInt(nid, 10);
    if (!Number.isFinite(number) || number <= 0) {
      number = index + 1;
    }
    return {
      id: host.chapterId(id, ep.sid + "-" + ep.nid),
      source: host.source,
      title: String(number),
      currentEpisode: number,
      pageUrl: SITE + "/index.php/vod/play/id/" + id + "/sid/" + ep.sid + "/nid/" + ep.nid + ".html",
      referer: pageUrl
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
  var chapterId = String((task && task.chapter && task.chapter.id) || "");
  var parts = chapterId.split(":");
  if (parts.length >= 3 && parts[0] === host.source && ID_PATTERN.test(parts[1])) {
    return parts[1];
  }
  return "";
}

function resolveRelative(baseUrl, uri) {
  var u = String(uri || "").trim();
  if (!u) {
    return "";
  }
  if (/^https?:\/\//i.test(u)) {
    return u;
  }
  var parts = splitUrl(baseUrl);
  if (!parts) {
    return u;
  }
  if (u.charAt(0) === "/") {
    return parts.origin + u;
  }
  var dir = parts.path.replace(/[^/]*$/, "");
  return parts.origin + dir + u;
}

// Quality tier from the short side (portrait uploads are common on
// this site; the short side keeps 1280x1706 at 1080P instead of a
// misleading "2K"), falling back to bandwidth when no RESOLUTION.
function qualityTier(width, height, bandwidth) {
  var shortSide = 0;
  if (width > 0 && height > 0) {
    shortSide = Math.min(width, height);
  } else if (height > 0) {
    shortSide = height;
  } else if (width > 0) {
    shortSide = width;
  }
  if (shortSide >= 2160) {
    return { quality: 2160, label: "4K" };
  }
  if (shortSide >= 1440) {
    return { quality: 1440, label: "2K" };
  }
  if (shortSide >= 1080) {
    return { quality: 1080, label: "1080P" };
  }
  if (shortSide >= 720) {
    return { quality: 720, label: "720P" };
  }
  if (shortSide >= 480) {
    return { quality: 480, label: "480P" };
  }
  if (shortSide > 0) {
    return { quality: shortSide, label: shortSide + "P" };
  }
  if (bandwidth >= 1500000) {
    return { quality: 1080, label: "超清" };
  }
  if (bandwidth >= 800000) {
    return { quality: 720, label: "高清" };
  }
  if (bandwidth > 0) {
    return { quality: 480, label: "标清" };
  }
  return { quality: 720, label: "高清" };
}

function parseMasterVariants(text, masterUrl, archiveDir) {
  var lines = String(text || "").split(/\r?\n/);
  var variants = [];
  var pending = null;
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim();
    if (!line) {
      continue;
    }
    if (/^#EXT-X-STREAM-INF:/i.test(line)) {
      var rm = /RESOLUTION=(\d+)x(\d+)/i.exec(line);
      var bm = /BANDWIDTH=(\d+)/i.exec(line);
      pending = {
        width: rm ? parseInt(rm[1], 10) : 0,
        height: rm ? parseInt(rm[2], 10) : 0,
        bandwidth: bm ? parseInt(bm[1], 10) : 0
      };
      continue;
    }
    if (line.charAt(0) === "#") {
      continue;
    }
    if (pending) {
      var fullUrl = resolveRelative(masterUrl, line);
      var p = splitUrl(fullUrl);
      var rel = "";
      if (p && p.path.indexOf(archiveDir) === 0) {
        rel = p.path.slice(archiveDir.length);
      }
      var tier = qualityTier(pending.width, pending.height, pending.bandwidth);
      variants.push({
        url: fullUrl,
        rel: rel,
        width: pending.width,
        height: pending.height,
        bandwidth: pending.bandwidth,
        quality: tier.quality,
        label: tier.label
      });
      pending = null;
    }
  }
  variants.sort(function (a, b) {
    if (b.quality !== a.quality) {
      return b.quality - a.quality;
    }
    return b.bandwidth - a.bandwidth;
  });
  return variants;
}

function fetchPlaylist(url) {
  try {
    var res = host.fetch({
      url: url,
      headers: { Referer: SITE + "/", "User-Agent": USER_AGENT },
      timeoutMs: 6000,
      limit: 512 * 1024,
      acceptStatus: [400, 403, 404, 500]
    });
    var body = String(res.body || "");
    if (res.status === 200 && body.indexOf("#EXTM3U") >= 0) {
      return body;
    }
  } catch (error) {}
  return null;
}

function probeStreams(rawPoster) {
  var parts = splitUrl(rawPoster);
  if (!parts) {
    return [];
  }
  var dir = parts.path.replace(/[^/]*$/, "");
  if (!dir || dir === "/") {
    return [];
  }

  // Probe order: the two most reliable clean mirrors first, then
  // the poster's own host when it is a clean mirror, then the rest
  // of the clean pool, then fallback mirrors.
  var probeHosts = [];
  function addHost(origin) {
    if (origin && probeHosts.indexOf(origin) < 0) {
      probeHosts.push(origin);
    }
  }
  if (CLEAN_HOST_SET[parts.host]) {
    addHost(CLEAN_CDNS[0]);
    addHost(CLEAN_CDNS[1]);
    addHost(parts.origin);
  }
  CLEAN_CDNS.forEach(addHost);
  if (MEDIA_HOST_SET[parts.host]) {
    addHost(parts.origin);
  }
  FALLBACK_CDNS.forEach(addHost);

  var verifiedHost = "";
  var verifiedVariants = [];
  for (var i = 0; i < probeHosts.length && i < 5; i++) {
    var masterUrl = probeHosts[i] + dir + "index.m3u8";
    var masterBody = fetchPlaylist(masterUrl);
    if (!masterBody) {
      continue;
    }
    if (/#EXT-X-STREAM-INF:/i.test(masterBody)) {
      var vars = parseMasterVariants(masterBody, masterUrl, dir);
      if (!vars.length) {
        continue;
      }
      var subBody = fetchPlaylist(vars[0].url);
      if (subBody && /#EXTINF:/i.test(subBody)) {
        verifiedHost = probeHosts[i];
        verifiedVariants = vars;
        break;
      }
    } else if (/#EXTINF:/i.test(masterBody)) {
      verifiedHost = probeHosts[i];
      verifiedVariants = [{ url: masterUrl, rel: "index.m3u8", width: 0, height: 0, bandwidth: 0, quality: 720, label: "高清" }];
      break;
    }
  }

  var options = [];
  var seenUrl = {};
  function pushOption(label, quality, url) {
    if (!url || seenUrl[url]) {
      return;
    }
    seenUrl[url] = true;
    options.push({ url: url, referer: SITE + "/", quality: quality, label: label });
  }

  if (verifiedHost && verifiedVariants.length) {
    var mirrorPool = [verifiedHost];
    for (var m = 0; m < probeHosts.length && mirrorPool.length < 4; m++) {
      var hostName = probeHosts[m].replace(/^https?:\/\//i, "").toLowerCase();
      if (CLEAN_HOST_SET[hostName] && mirrorPool.indexOf(probeHosts[m]) < 0) {
        mirrorPool.push(probeHosts[m]);
      }
    }
    var multiQuality = verifiedVariants.length > 1;
    verifiedVariants.forEach(function (item) {
      var bwTag = multiQuality && item.bandwidth > 0
        ? " · " + (item.bandwidth >= 1000000 ? (item.bandwidth / 1000000).toFixed(1) + "M" : Math.round(item.bandwidth / 1000) + "K")
        : "";
      pushOption(item.label + bwTag + " · 线路1", item.quality, item.url);
    });
    var best = verifiedVariants[0];
    if (best.rel) {
      for (var k = 1; k < mirrorPool.length; k++) {
        pushOption(best.label + " · 线路" + (k + 1), best.quality, mirrorPool[k] + dir + best.rel);
      }
    }
    return options;
  }

  // Probe failed (network jitter): the CDN family's standard
  // 2000kb sub-playlist on the first clean mirrors, plus the
  // adaptive master. Labels stay generic — nothing was verified.
  for (var f = 0; f < 3 && f < CLEAN_CDNS.length; f++) {
    pushOption("高清 · 线路" + (f + 1), 720, CLEAN_CDNS[f] + dir + "2000kb/hls/index.m3u8");
  }
  pushOption("高清 · 自适应", 720, CLEAN_CDNS[0] + dir + "index.m3u8");
  return options;
}

function resolveMedia(task) {
  var sourceId = sourceIdOfTask(task);
  if (!sourceId) {
    throw new Error("探花视频播放信息無效，請刷新詳情");
  }
  var html = fetchHtml(SITE + "/index.php/vod/detail/id/" + sourceId + ".html");
  var rawPoster = rawPosterOf(html);
  if (!rawPoster) {
    throw new Error("探花视频詳情頁沒有找到主貼封面，無法派生播放地址");
  }
  var options = probeStreams(rawPoster);
  if (!options.length) {
    throw new Error("探花视频沒有可用的播放地址");
  }
  // Fresh root object (never hang variants off options[0] itself, or
  // media.variants[0] === media and host serialization fails).
  var media = { url: options[0].url, referer: options[0].referer, quality: options[0].quality, label: options[0].label };
  media.variants = options.slice();
  return host.prepareWebMedia(media, "探花视频");
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// suggestions uses the site's own ajax autocomplete (fails soft
// with [] — it fires while typing and must never throw).
// recommendations is the 人氣 (hits) listing, optionally narrowed
// to one category, with the page number as the cursor.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "thdh:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var data = fetchJson(SITE + "/index.php/ajax/suggest?mid=1&wd=" + encodeURIComponent(keyword));
    var list = data && Array.isArray(data.list) ? data.list : [];
    var out = [];
    var seen = {};
    list.forEach(function (entry) {
      var name = decodeHtml(String((entry && entry.name) || ""));
      if (name && safeTitle(name) && !seen[name] && out.length < 8) {
        seen[name] = true;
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
  var category = validCategory(genre) ? String(genre) : "34";
  var page = recommendationPage(cursor);
  var html = fetchHtml(showUrl(category, page, { sort: "hits" }));
  var items = cardsFromHtml(html, category).filter(function (item) {
    return !exclude[item.id] && !exclude[item.sourceId];
  });
  return { items: items, cursor: page + 1, hasMore: items.length > 0 && page < maxPageOf(html) };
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
    throw new Error("探花视频條目 ID 無效");
  }
  var html = fetchHtml(SITE + "/index.php/vod/detail/id/" + sid + ".html");
  return normalizeCover(rawPosterOf(html));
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
