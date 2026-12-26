// 肉视频 (rou.video) module for Hopeapp.
// Public HTML pages (no login needed): home recommendations on
// /home, video library on /v (order=createdAt|likeCount|viewCount),
// tag listings on /t/<tag>, search on /search?q=, watch pages on
// /v/<id> with JSON-LD VideoObject metadata.
// Playback: /api/hls/<id> redirects to a PNG-wrapped HLS playlist
// (custom "roUd" PNG chunk: 1 flag byte + zlib-compressed m3u8
// text; segments are likewise PNG-wrapped raw TS). This module
// decodes the playlist container in JS (pure-JS inflate — the host
// has no zlib helper) and returns the plain m3u8 text as the media
// playlist. Segment unwrapping is an app-side concern: the app
// stream proxy must strip the PNG wrapper from segment bodies for
// playback to work (see module notes). No key material here — the
// container format is a plain zlib stream, decoded at play time.
// If Cloudflare ever fronts a request, fetchHtml throws CF_CHALLENGE
// so the app's browserFetch self-heal can offer in-app verification.
var SITE = "https://rou.video";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var ID_PATTERN = /^[a-z0-9]{10,40}$/;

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
    throw new Error("肉视频 CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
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
    throw new Error("肉视频 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// Main feeds first, then the site's six taxonomy tags (as declared
// in the site's taxonomy-config asset and shown on /v). Category
// ids for tags are the tag names themselves.
var FEEDS = [
  { id: "recommend", name: "推薦" },
  { id: "latest", name: "最新" },
  { id: "all", name: "全部" }
];

var TAGS = [
  { id: "自拍流出", name: "自拍流出" },
  { id: "國產AV", name: "國產AV" },
  { id: "探花", name: "探花" },
  { id: "日本", name: "日本" },
  { id: "麻豆傳媒", name: "麻豆傳媒" },
  { id: "OnlyFans", name: "OnlyFans" }
];

function feedDef(category) {
  for (var i = 0; i < FEEDS.length; i++) {
    if (FEEDS[i].id === String(category)) {
      return FEEDS[i];
    }
  }
  return null;
}

function tagDef(category) {
  for (var i = 0; i < TAGS.length; i++) {
    if (TAGS[i].id === String(category)) {
      return TAGS[i];
    }
  }
  return null;
}

function validCategory(category) {
  var value = String(category === undefined || category === null ? "" : category);
  return !!(feedDef(value) || tagDef(value));
}

function categories() {
  return FEEDS.concat(TAGS).map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function categoryName(category) {
  var def = feedDef(category) || tagDef(category);
  return def ? def.name : "";
}

// The /v and /t/<tag> listings share one sort control (live-verified
// order values: createdAt / likeCount / viewCount, each returning a
// distinct ordering). The recommend feed (/home) has no sorting.
var SORT_VALUES = ["createdAt", "likeCount", "viewCount"];

function filters(category) {
  if (category !== "" && category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  if (String(category || "") === "recommend") {
    return [];
  }
  return [
    {
      id: "sort",
      name: "排序",
      options: [
        { id: "", name: "預設" },
        { id: "createdAt", name: "最新" },
        { id: "likeCount", name: "最多讚好" },
        { id: "viewCount", name: "最多觀看" }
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

function listingPath(category, page, filters) {
  var sort = filterPick(filters, "sort", SORT_VALUES);
  if (category === "latest" && !sort) {
    sort = "createdAt";
  }
  var base = tagDef(category) ? "/t/" + encodeURIComponent(category) : "/v";
  var parts = [];
  if (sort) {
    parts.push("order=" + encodeURIComponent(sort));
  }
  parts.push("page=" + page);
  return base + "?" + parts.join("&");
}

function absoluteUrl(value) {
  var text = decodeHtml(value || "");
  if (!text) {
    return "";
  }
  if (/^https:\/\//.test(text)) {
    return text;
  }
  if (text.charAt(0) === "/") {
    return SITE + text;
  }
  return "";
}

function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var pattern = /<a href="\/v\/([a-z0-9]+)"[^>]*>([\s\S]*?)<\/a>/g;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    var sourceId = match[1].toLowerCase();
    var chunk = match[2];
    if (!ID_PATTERN.test(sourceId) || seen[sourceId]) {
      continue;
    }
    var titleMatch = /<h3[^>]*>([\s\S]*?)<\/h3>/.exec(chunk);
    var imgMatch = /<img[^>]*\bsrc="([^"]+)"[^>]*>/.exec(chunk);
    if (!titleMatch || !imgMatch) {
      continue;
    }
    var title = stripTags(titleMatch[1]);
    if (!title) {
      var altMatch = /\balt="([^"]*)"/.exec(imgMatch[0]);
      title = altMatch ? decodeHtml(altMatch[1]) : "";
    }
    if (!title || !safeTitle(title)) {
      continue;
    }
    if (chunk.indexOf("AI短劇") >= 0) {
      continue;
    }
    seen[sourceId] = true;
    var duration = "";
    var spanPattern = /<span[^>]*>([^<]+)<\/span>/g;
    var spanMatch;
    while ((spanMatch = spanPattern.exec(chunk)) !== null) {
      var spanText = decodeHtml(spanMatch[1]);
      if (spanText && /^(?:\d+小時)?(?:\d+分)?(?:\d+秒)?$/.test(spanText)) {
        duration = spanText;
        break;
      }
    }
    var cover = absoluteUrl(imgMatch[1]);
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: duration,
      views: "",
      tags: [],
      categoryName: categoryName(category)
    });
  }
  return items;
}

function maxPageOf(html) {
  var max = 1;
  var pattern = /(?:[?&]|&amp;)page=(\d+)/g;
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
    throw new Error("肉视频 没有分类 " + category);
  }
  var current = pageOf(page);
  if (category === "recommend") {
    if (current > 1) {
      return { items: [], hasMore: false };
    }
    var homeHtml = fetchHtml(SITE + "/home");
    var sections = homeHtml.split("<section");
    var kept = [sections[0]];
    for (var i = 1; i < sections.length; i++) {
      var h2Match = /<h2[^>]*>([^<]+)<\/h2>/.exec(sections[i]);
      if (h2Match && stripTags(h2Match[1]) === "AI短劇") {
        continue;
      }
      kept.push(sections[i]);
    }
    var items = cardsFromHtml(kept.join("<section"), category);
    return { items: items, hasMore: false };
  }
  var html = fetchHtml(SITE + listingPath(category, current, filters));
  var listItems = cardsFromHtml(html, category);
  return { items: listItems, hasMore: listItems.length > 0 && current < maxPageOf(html) };
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var html = fetchHtml(SITE + "/search?q=" + encodeURIComponent(keyword) + "&page=" + current);
  var items = cardsFromHtml(html, "");
  return { items: items, hasMore: items.length > 0 && current < maxPageOf(html) };
}

function jsonLdOf(html) {
  var pattern = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    try {
      var value = JSON.parse(match[1]);
      if (value && (value["@type"] === "VideoObject" || value.name)) {
        return value;
      }
    } catch (error) {}
  }
  return {};
}

function formatSeconds(total) {
  var n = Number(total);
  if (!Number.isFinite(n) || n <= 0) {
    return "";
  }
  n = Math.floor(n);
  var hours = Math.floor(n / 3600);
  var minutes = Math.floor(n / 60) % 60;
  var seconds = n % 60;
  function pad(v) {
    return (v < 10 ? "0" : "") + v;
  }
  return hours > 0 ? hours + ":" + pad(minutes) + ":" + pad(seconds) : minutes + ":" + pad(seconds);
}

function detail(sourceId) {
  var id = String(sourceId || "").trim().toLowerCase();
  if (!ID_PATTERN.test(id)) {
    throw new Error("肉视频 影片編號無效");
  }
  var pageUrl = SITE + "/v/" + id;
  var html = fetchHtml(pageUrl);
  var data = jsonLdOf(html);
  var titleMatch = /<h1[^>]*>([^<]+)<\/h1>/.exec(html);
  var title = String(data.name || (titleMatch ? decodeHtml(titleMatch[1]) : "") || "").trim();
  if (!title) {
    throw new Error("肉视频 没有找到这一部影片");
  }
  var thumb = Array.isArray(data.thumbnailUrl) ? data.thumbnailUrl[0] : data.thumbnailUrl;
  var ogMatch = /property="og:image" content="([^"]+)"/.exec(html);
  var cover = absoluteUrl(thumb || (ogMatch ? ogMatch[1] : ""));
  var tags = [];
  var seenTag = {};
  function addTag(name) {
    var tag = decodeHtml(name || "");
    if (tag && !seenTag[tag] && tags.length < 24) {
      seenTag[tag] = true;
      tags.push(tag);
    }
  }
  if (Array.isArray(data.genre)) {
    data.genre.forEach(addTag);
  }
  var kwMatch = /name="keywords" content="([^"]+)"/.exec(html);
  if (kwMatch) {
    decodeHtml(kwMatch[1]).split(",").forEach(function (part) {
      addTag(part.trim());
    });
  }
  var tagPattern = /href="\/t\/([^"?]+)"/g;
  var tagMatch;
  while ((tagMatch = tagPattern.exec(html)) !== null) {
    try {
      addTag(decodeURIComponent(tagMatch[1]));
    } catch (error) {}
  }
  var onlineDate = "";
  var uploadMatch = /^\d{4}-\d{2}-\d{2}/.exec(String(data.uploadDate || ""));
  if (uploadMatch) {
    onlineDate = uploadMatch[0];
  }
  var durationText = "";
  var durMatch = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(String(data.duration || ""));
  if (durMatch) {
    durationText = formatSeconds(
      Number(durMatch[1] || 0) * 3600 + Number(durMatch[2] || 0) * 60 + Number(durMatch[3] || 0));
  }
  var lines = [];
  if (onlineDate) {
    lines.push("上傳日期：" + onlineDate);
  }
  if (durationText) {
    lines.push("時長：" + durationText);
  }
  if (tags.length) {
    lines.push("標籤：" + tags.join("、"));
  }
  var desc = String(data.description || "").trim();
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
    categoryName: "",
    onlineDate: onlineDate,
    totalEpisode: 1,
    episodeCount: 1
  };
  var chapters = [{
    id: host.chapterId(id, "1"),
    source: host.source,
    title: "1",
    currentEpisode: 1,
    pageUrl: SITE + "/api/hls/" + id,
    referer: pageUrl
  }];
  return { drama: drama, chapters: chapters };
}

// —— PNG-wrapped HLS playlist decoding ——
// The /api/hls/<id> endpoint redirects to an index.png whose custom
// "roUd" chunk holds: 1 flag byte (0 = raw, 1 = zlib) + payload.
// The payload inflates to a plain m3u8 playlist with absolute
// segment URLs. Segments use the same wrapper with raw TS payloads;
// unwrapping those is handled by the app stream proxy.

function pngChunkPayload(bytes, wantedType) {
  if (!bytes || bytes.length < 8) {
    return null;
  }
  var signature = [137, 80, 78, 71, 13, 10, 26, 10];
  for (var i = 0; i < 8; i++) {
    if (bytes[i] !== signature[i]) {
      return null;
    }
  }
  var pos = 8;
  while (pos + 8 <= bytes.length) {
    var length = ((bytes[pos] << 24) | (bytes[pos + 1] << 16) | (bytes[pos + 2] << 8) | bytes[pos + 3]) >>> 0;
    var type = String.fromCharCode(bytes[pos + 4], bytes[pos + 5], bytes[pos + 6], bytes[pos + 7]);
    if (pos + 8 + length > bytes.length) {
      return null;
    }
    if (type === wantedType) {
      return bytes.slice(pos + 8, pos + 8 + length);
    }
    if (type === "IEND") {
      break;
    }
    pos += 12 + length;
  }
  return null;
}

// Compact DEFLATE inflater (RFC 1951) for the small playlist
// payloads; the host exposes gzip helpers but no raw zlib inflate.
var INFLATE_LENGTH_BASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
var INFLATE_LENGTH_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
var INFLATE_DIST_BASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
var INFLATE_DIST_EXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
var INFLATE_CLEN_ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

function inflateBytes(input, maxOutput) {
  var bitPos = 0;
  function readBits(count) {
    var value = 0;
    for (var i = 0; i < count; i++) {
      var byteIndex = bitPos >> 3;
      if (byteIndex >= input.length) {
        throw new Error("肉视频 播放列表數據不完整");
      }
      value |= ((input[byteIndex] >> (bitPos & 7)) & 1) << i;
      bitPos++;
    }
    return value;
  }
  function buildTree(lengths) {
    var maxBits = 0;
    var i;
    for (i = 0; i < lengths.length; i++) {
      if (lengths[i] > maxBits) {
        maxBits = lengths[i];
      }
    }
    var blCount = [];
    for (i = 0; i <= maxBits; i++) {
      blCount.push(0);
    }
    for (i = 0; i < lengths.length; i++) {
      if (lengths[i]) {
        blCount[lengths[i]]++;
      }
    }
    var nextCode = [0];
    var code = 0;
    for (i = 1; i <= maxBits; i++) {
      code = (code + (blCount[i - 1] || 0)) << 1;
      nextCode.push(code);
    }
    var table = {};
    for (i = 0; i < lengths.length; i++) {
      var len = lengths[i];
      if (len) {
        var assigned = nextCode[len]++;
        table[len + ":" + assigned] = i;
      }
    }
    return { table: table, maxBits: maxBits };
  }
  function decodeSymbol(tree) {
    var code = 0;
    for (var len = 1; len <= tree.maxBits; len++) {
      code = (code << 1) | readBits(1);
      var symbol = tree.table[len + ":" + code];
      if (symbol !== undefined) {
        return symbol;
      }
    }
    throw new Error("肉视频 播放列表數據損壞");
  }
  var output = [];
  var finalBlock = false;
  while (!finalBlock) {
    finalBlock = readBits(1) === 1;
    var blockType = readBits(2);
    if (blockType === 0) {
      bitPos = (bitPos + 7) & ~7;
      var bytePos = bitPos >> 3;
      if (bytePos + 4 > input.length) {
        throw new Error("肉视频 播放列表數據不完整");
      }
      var storedLength = input[bytePos] | (input[bytePos + 1] << 8);
      bytePos += 4;
      for (var s = 0; s < storedLength; s++) {
        if (bytePos + s >= input.length) {
          throw new Error("肉视频 播放列表數據不完整");
        }
        output.push(input[bytePos + s]);
      }
      bitPos = (bytePos + storedLength) << 3;
      continue;
    }
    var litLengths;
    var distLengths;
    if (blockType === 1) {
      litLengths = [];
      var i;
      for (i = 0; i < 288; i++) {
        litLengths.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8);
      }
      distLengths = [];
      for (i = 0; i < 32; i++) {
        distLengths.push(5);
      }
    } else if (blockType === 2) {
      var hlit = readBits(5) + 257;
      var hdist = readBits(5) + 1;
      var hclen = readBits(4) + 4;
      var clenLengths = [];
      var c;
      for (c = 0; c < 19; c++) {
        clenLengths.push(0);
      }
      for (c = 0; c < hclen; c++) {
        clenLengths[INFLATE_CLEN_ORDER[c]] = readBits(3);
      }
      var clenTree = buildTree(clenLengths);
      var allLengths = [];
      while (allLengths.length < hlit + hdist) {
        var symbol = decodeSymbol(clenTree);
        if (symbol < 16) {
          allLengths.push(symbol);
        } else if (symbol === 16) {
          var repeatPrev = 3 + readBits(2);
          var prev = allLengths[allLengths.length - 1];
          for (var r = 0; r < repeatPrev; r++) {
            allLengths.push(prev);
          }
        } else if (symbol === 17) {
          var repeatZero = 3 + readBits(3);
          for (var z = 0; z < repeatZero; z++) {
            allLengths.push(0);
          }
        } else {
          var repeatZeroLong = 11 + readBits(7);
          for (var zl = 0; zl < repeatZeroLong; zl++) {
            allLengths.push(0);
          }
        }
      }
      litLengths = allLengths.slice(0, hlit);
      distLengths = allLengths.slice(hlit, hlit + hdist);
    } else {
      throw new Error("肉视频 播放列表數據損壞");
    }
    var litTree = buildTree(litLengths);
    var distTree = buildTree(distLengths);
    for (;;) {
      var litSymbol = decodeSymbol(litTree);
      if (litSymbol < 256) {
        output.push(litSymbol);
      } else if (litSymbol === 256) {
        break;
      } else {
        var lengthIndex = litSymbol - 257;
        if (lengthIndex < 0 || lengthIndex >= INFLATE_LENGTH_BASE.length) {
          throw new Error("肉视频 播放列表數據損壞");
        }
        var copyLength = INFLATE_LENGTH_BASE[lengthIndex] + readBits(INFLATE_LENGTH_EXTRA[lengthIndex]);
        var distSymbol = decodeSymbol(distTree);
        if (distSymbol >= INFLATE_DIST_BASE.length) {
          throw new Error("肉视频 播放列表數據損壞");
        }
        var distance = INFLATE_DIST_BASE[distSymbol] + readBits(INFLATE_DIST_EXTRA[distSymbol]);
        if (distance > output.length) {
          throw new Error("肉视频 播放列表數據損壞");
        }
        var start = output.length - distance;
        for (var k = 0; k < copyLength; k++) {
          output.push(output[start + k]);
        }
      }
      if (output.length > maxOutput) {
        throw new Error("肉视频 播放列表過大");
      }
    }
  }
  return new Uint8Array(output);
}

function zlibInflate(bytes) {
  if (!bytes || bytes.length < 6) {
    throw new Error("肉视频 播放列表數據損壞");
  }
  var cmf = bytes[0];
  var flg = bytes[1];
  if ((cmf & 15) !== 8 || ((cmf << 8) + flg) % 31 !== 0) {
    throw new Error("肉视频 播放列表數據損壞");
  }
  if (flg & 32) {
    throw new Error("肉视频 播放列表格式暫不支援");
  }
  return inflateBytes(bytes.slice(2, bytes.length - 4), 4 * 1024 * 1024);
}

function playlistFromPng(bytes) {
  var payload = pngChunkPayload(bytes, "roUd");
  if (!payload || payload.length < 2) {
    throw new Error("肉视频 未返回可用的 HLS 播放源");
  }
  var flag = payload[0];
  var plain;
  if (flag === 1) {
    plain = zlibInflate(payload.slice(1));
  } else if (flag === 0) {
    plain = payload.slice(1);
  } else {
    throw new Error("肉视频 播放列表格式暫不支援");
  }
  var text = host.utf8Decode(plain);
  if (text.replace(/^\uFEFF/, "").trim().indexOf("#EXTM3U") !== 0) {
    throw new Error("肉视频 未返回可用的 HLS 播放源");
  }
  return text;
}

function sourceIdOfTask(task) {
  var chapter = (task && task.chapter) || {};
  var pageUrl = String(chapter.pageUrl || "");
  var match = /\/api\/hls\/([a-z0-9]{10,40})(?:[?#]|$)/.exec(pageUrl);
  if (match) {
    return match[1].toLowerCase();
  }
  var dramaId = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  if (dramaId.indexOf(prefix) === 0) {
    var sid = dramaId.slice(prefix.length).trim().toLowerCase();
    if (ID_PATTERN.test(sid)) {
      return sid;
    }
  }
  return "";
}

function resolveMedia(task) {
  var sourceId = sourceIdOfTask(task);
  if (!sourceId) {
    throw new Error("肉视频 播放信息無效，請刷新詳情");
  }
  var chapter = (task && task.chapter) || {};
  var detailUrl = String(chapter.referer || (SITE + "/v/" + sourceId));
  var hlsUrl = SITE + "/api/hls/" + sourceId;
  var res = host.fetch({
    url: hlsUrl,
    headers: { Referer: detailUrl, "User-Agent": USER_AGENT },
    timeoutMs: 25000,
    limit: 4 * 1024 * 1024,
    binary: true,
    followRedirects: true,
    acceptStatus: [400, 403, 404, 500]
  });
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("肉视频 請求失敗（HTTP " + res.status + "）");
  }
  var playlist = playlistFromPng(res.body);
  var mediaUrl = String(res.url || hlsUrl);
  var media = host.prepareWebMedia(
    { url: mediaUrl, playlist: playlist, referer: detailUrl, quality: 720, label: "原画 · HLS" },
    "肉视频");
  var result = {
    url: media.url || mediaUrl,
    referer: media.referer || detailUrl,
    quality: media.quality || 720,
    label: media.label || "原画 · HLS"
  };
  result.playlist = media.playlist || playlist;
  if (media.duration) {
    result.duration = media.duration;
  }
  result.variants = [{
    url: result.url,
    referer: result.referer,
    quality: result.quality,
    label: result.label,
    playlist: result.playlist
  }];
  return result;
}

// —— Extended API: suggestions / cover / metadata.
// The site has no autocomplete endpoint; suggestions are titles
// from the top search hits (cached per query, fails soft with []
// — it fires while typing and must never throw).

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "rouvideo:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var html = fetchHtml(SITE + "/search?q=" + encodeURIComponent(keyword) + "&page=1");
    var out = [];
    var seen = {};
    cardsFromHtml(html, "").forEach(function (item) {
      var title = item.title.length > 48 ? item.title.slice(0, 48) : item.title;
      if (title && !seen[title] && out.length < 8) {
        seen[title] = true;
        out.push(title);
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

function extStr(value) {
  return value === undefined || value === null ? "" : String(value);
}

function extIsRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function extSourceIdOf(drama, id) {
  var sid = extStr(id).trim().toLowerCase();
  if (!sid && extIsRecord(drama)) {
    sid = extStr(drama.sourceId).trim().toLowerCase();
  }
  if (!sid && extIsRecord(drama)) {
    var full = extStr(drama.id);
    var prefix = host.source + ":";
    if (full.indexOf(prefix) === 0) {
      sid = full.slice(prefix.length).trim().toLowerCase();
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
    throw new Error("肉视频 條目 ID 無效");
  }
  var cover = detail(sid).drama.cover;
  if (!cover) {
    throw new Error("肉视频 暫無封面");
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
  coverAddress: coverAddress,
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata
};
