// Hanime.tv module for Hopeapp.
// Catalog/search use the site's public guest API
// (guest.freeanimehentai.net/api/v11/search_hvs), which returns the
// whole public index as JSON; filtering/sorting/paging happen
// client-side, same as the reference plugin. The 熱門 feed reads the
// public /browse/trending HTML page; detail reads the public watch
// page's ld+json VideoObject plus the index record.
// Playback uses the public web-player handshake: GET a CSRF token
// from ct.hanime.tv, AES-256-GCM-seal {timestamp, directive, slug}
// with the player's published insecure-handshake key, POST it to
// auth.hanime.tv/api/v11/handshake, and open the x-token response
// envelope for the per-quality HLS sources. No account credentials
// are read or stored; the handshake key is the site's own public
// player constant (it is literally named "insecure-handshake").
// If Cloudflare ever fronts a request, fetchText throws CF_CHALLENGE
// so the app's browserFetch self-heal can offer in-app verification.
var SITE = "https://hanime.tv";
var API_INDEX = "https://guest.freeanimehentai.net/api/v11/search_hvs";
var CSRF_URL = "https://ct.hanime.tv/csrf-token";
var HANDSHAKE_URL = "https://auth.hanime.tv/api/v11/handshake";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,219}$/;
var TAG_SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,60}$/;
var PAGE_SIZE = 24;
var INDEX_TTL_MS = 15 * 60 * 1000;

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
    throw new Error("Hanime.tv CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
}

function fetchText(url, referer, limit) {
  var res = host.fetch({
    url: url,
    headers: { Referer: referer || SITE + "/", "User-Agent": USER_AGENT },
    timeoutMs: 30000,
    limit: limit || 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String(res.body || "");
  checkChallenge(body);
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("Hanime.tv 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// —— Public index (search_hvs), cached in memory + host cache ——
var indexCache = null;
var indexCacheAt = 0;

function records() {
  if (indexCache && Date.now() - indexCacheAt < INDEX_TTL_MS) {
    return indexCache;
  }
  try {
    var cached = host.cacheGet("hanimetv:index");
    if (typeof cached === "string" && cached) {
      var parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length) {
        indexCache = parsed;
        indexCacheAt = Date.now();
        return indexCache;
      }
    }
  } catch (error) {}
  var body = fetchText(API_INDEX, SITE + "/", 12 * 1024 * 1024);
  var data;
  try {
    data = JSON.parse(body);
  } catch (error) {
    throw new Error("Hanime.tv 返回了無效的數據");
  }
  var rows = Array.isArray(data) ? data : (data && data.data);
  if (!Array.isArray(rows)) {
    throw new Error("Hanime.tv 影片列表解析失敗");
  }
  var out = [];
  rows.forEach(function (row) {
    if (row && typeof row.slug === "string" && typeof row.name === "string" && ID_PATTERN.test(row.slug)) {
      out.push(row);
    }
  });
  if (!out.length) {
    throw new Error("Hanime.tv 影片列表解析失敗");
  }
  indexCache = out;
  indexCacheAt = Date.now();
  try {
    host.cacheSet("hanimetv:index", JSON.stringify(out), INDEX_TTL_MS);
  } catch (error) {}
  return out;
}

function tagsOf(row) {
  var raw = Array.isArray(row && row.tags) ? row.tags : [];
  var out = [];
  raw.forEach(function (t) {
    var name = typeof t === "string" ? t : (t && (t.name || t.label)) || "";
    name = String(name).trim();
    if (name) {
      out.push(name);
    }
  });
  return out;
}

function slugify(value) {
  return String(value || "").toLowerCase().trim().replace(/\s+/g, "-");
}

// Static option lists (top tags/brands of the live index). Any other
// tag slug still works as a category; filter values are matched back
// to index entries by slug, so lists only need to cover the common
// cases for the picker UI.
var TOP_TAGS = [
  "blow job", "hd", "big boobs", "creampie", "censored", "plot", "uncensored", "facial",
  "anal", "harem", "bondage", "boob job", "virgin", "toys", "fantasy", "hand job",
  "gangbang", "public sex", "yuri", "glasses", "monster", "x-ray", "incest", "teacher",
  "vanilla", "ahegao", "tentacle", "masturbation", "cosplay", "maid", "filmed", "ntr",
  "swimsuit", "bdsm", "milf", "watersports", "comedy", "orgy", "threesome", "3d"
];
var TOP_BRANDS = [
  "Pink Pineapple", "MS Pictures", "PoRO", "Queen Bee", "Vanilla", "Bunnywalker",
  "Green Bunny", "Anime Antenna Iinkai", "Suzuki Mirano", "Seven", "Mary Jane",
  "Magin Label", "nur", "Discovery", "MediaBank", "Five Ways", "Collaboration Works",
  "New Generation", "T-Rex", "Showten", "Central Park Media", "Antechinus",
  "ChiChinoya", "Arms", "NuTech Digital", "SELFISH", "Edge", "Media Blasters",
  "Milky", "Daiei"
];
var CATEGORY_TAGS = TOP_TAGS.slice(0, 24);

var FEEDS = [
  { id: "rank", name: "排行" },
  { id: "trending", name: "熱門" },
  { id: "latest", name: "最新" }
];

function feedDef(category) {
  for (var i = 0; i < FEEDS.length; i++) {
    if (FEEDS[i].id === String(category)) {
      return FEEDS[i];
    }
  }
  return null;
}

function tagSlugOfCategory(category) {
  var value = String(category || "");
  if (value.indexOf("tag:") !== 0) {
    return "";
  }
  var slug = value.slice(4);
  return TAG_SLUG_PATTERN.test(slug) ? slug : "";
}

function validCategory(category) {
  var value = String(category === undefined || category === null ? "" : category);
  if (feedDef(value)) {
    return true;
  }
  return tagSlugOfCategory(value) !== "";
}

function categories() {
  var out = FEEDS.map(function (c) {
    return { id: c.id, name: c.name };
  });
  CATEGORY_TAGS.forEach(function (name) {
    out.push({ id: "tag:" + slugify(name), name: name });
  });
  return out;
}

function categoryName(category) {
  var feed = feedDef(category);
  if (feed) {
    return feed.name;
  }
  var slug = tagSlugOfCategory(category);
  if (!slug) {
    return "";
  }
  for (var i = 0; i < TOP_TAGS.length; i++) {
    if (slugify(TOP_TAGS[i]) === slug) {
      return TOP_TAGS[i];
    }
  }
  return slug.replace(/-/g, " ");
}

var SORT_VALUES = ["views", "latest", "likes", "downloads"];

function filters(category) {
  if (category !== "" && category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  var tagOptions = [{ id: "", name: "全部" }];
  TOP_TAGS.forEach(function (name) {
    tagOptions.push({ id: slugify(name), name: name });
  });
  var brandOptions = [{ id: "", name: "全部" }];
  TOP_BRANDS.forEach(function (name) {
    brandOptions.push({ id: slugify(name), name: name });
  });
  return [
    {
      id: "sort",
      name: "排序",
      options: [
        { id: "", name: "預設" },
        { id: "views", name: "最多觀看" },
        { id: "latest", name: "最新" },
        { id: "likes", name: "最多讚" },
        { id: "downloads", name: "最多下載" }
      ]
    },
    { id: "tag", name: "標籤", options: tagOptions },
    { id: "brand", name: "作者", options: brandOptions }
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

function filterSlug(filters, id) {
  var text = filterPick(filters, id, null);
  return TAG_SLUG_PATTERN.test(text) ? text : "";
}

function sortRows(rows, sort) {
  var key = "views";
  if (sort === "latest") {
    key = "created_at_unix";
  } else if (sort === "likes") {
    key = "likes";
  } else if (sort === "downloads") {
    key = "downloads";
  }
  rows.sort(function (a, b) {
    return (Number(b[key]) || 0) - (Number(a[key]) || 0);
  });
  return rows;
}

function formatViews(value) {
  var n = Number(value) || 0;
  if (n >= 10000) {
    return (Math.round(n / 1000) / 10) + "萬觀看";
  }
  return n > 0 ? n + "觀看" : "";
}

function itemOf(row, category) {
  var cover = typeof row.cover_url === "string" && /^https:\/\//.test(row.cover_url) ? row.cover_url : "";
  var title = String(row.name || "");
  return {
    id: host.dramaId(row.slug),
    source: host.source,
    sourceId: row.slug,
    title: title,
    name: title,
    cover: cover,
    coverUrl: cover,
    remark: formatViews(row.views),
    views: row.views === undefined || row.views === null ? "" : String(row.views),
    tags: tagsOf(row).slice(0, 24),
    categoryName: categoryName(category)
  };
}

function queryRows(options) {
  var rows = records().filter(function (row) {
    if (!safeTitle(row.name)) {
      return false;
    }
    if (options.tagSlug) {
      var hit = false;
      tagsOf(row).forEach(function (t) {
        if (slugify(t) === options.tagSlug) {
          hit = true;
        }
      });
      if (!hit) {
        return false;
      }
    }
    if (options.brandSlug && slugify(row.brand || "") !== options.brandSlug) {
      return false;
    }
    if (options.words && options.words.length) {
      var hay = [
        row.name, row.search_titles, row.description, row.brand,
        tagsOf(row).join(" ")
      ].map(function (v) {
        return String(v || "");
      }).join(" ").toLowerCase();
      for (var i = 0; i < options.words.length; i++) {
        if (hay.indexOf(options.words[i]) < 0) {
          return false;
        }
      }
    }
    return true;
  });
  return sortRows(rows, options.sort);
}

function pageResult(rows, page, category) {
  var start = (page - 1) * PAGE_SIZE;
  var items = rows.slice(start, start + PAGE_SIZE).map(function (row) {
    return itemOf(row, category);
  });
  return { items: items, hasMore: start + PAGE_SIZE < rows.length };
}

// 熱門 feed: cards on the public /browse/trending page (single page).
function trendingCards(html) {
  var items = [];
  var seen = {};
  var pattern = /href="\/videos\/hentai\/([a-z0-9][a-z0-9-]{0,219})"[^>]*>([\s\S]{0,1200}?)<\/a>/g;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    var slug = match[1];
    if (seen[slug]) {
      continue;
    }
    var inner = match[2];
    var imgMatch = /<img[^>]+src="([^"]+)"[^>]*alt="([^"]*)"/.exec(inner) ||
      /<img[^>]+alt="([^"]*)"[^>]*src="([^"]+)"/.exec(inner);
    var cover = "";
    var title = "";
    if (imgMatch) {
      if (/^https:\/\//.test(imgMatch[1])) {
        cover = imgMatch[1];
        title = imgMatch[2];
      } else {
        title = imgMatch[1];
        cover = imgMatch[2];
      }
    }
    var h3Match = /<h3[^>]*>([^<]+)<\/h3>/.exec(inner);
    if (h3Match) {
      title = h3Match[1];
    }
    title = decodeHtml(title);
    if (!title || !safeTitle(title)) {
      continue;
    }
    seen[slug] = true;
    cover = /^https:\/\//.test(cover) ? decodeHtml(cover) : "";
    items.push({
      id: host.dramaId(slug),
      source: host.source,
      sourceId: slug,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: "",
      views: "",
      tags: [],
      categoryName: "熱門"
    });
  }
  return items;
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("Hanime.tv 没有分类 " + category);
  }
  var current = pageOf(page);
  var value = String(category);
  if (value === "trending") {
    if (current > 1) {
      return { items: [], hasMore: false };
    }
    var html = fetchText(SITE + "/browse/trending", SITE + "/");
    return { items: trendingCards(html), hasMore: false };
  }
  var sort = filterPick(filters, "sort", SORT_VALUES);
  if (!sort) {
    sort = value === "latest" ? "latest" : "views";
  }
  var tagSlug = tagSlugOfCategory(value) || filterSlug(filters, "tag");
  var rows = queryRows({
    tagSlug: tagSlug,
    brandSlug: filterSlug(filters, "brand"),
    sort: sort
  });
  return pageResult(rows, current, value);
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  var tagSlug = filterSlug(filters, "tag");
  var brandSlug = filterSlug(filters, "brand");
  if (!keyword && !tagSlug && !brandSlug) {
    return { items: [], hasMore: false };
  }
  var words = keyword.toLowerCase().split(/\s+/).filter(Boolean);
  var sort = filterPick(filters, "sort", SORT_VALUES) || "latest";
  var rows = queryRows({ tagSlug: tagSlug, brandSlug: brandSlug, words: words, sort: sort });
  return pageResult(rows, pageOf(page), "");
}

function recordOf(slug) {
  try {
    var rows = records();
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].slug === slug) {
        return rows[i];
      }
    }
  } catch (error) {}
  return null;
}

function formatIsoDuration(value) {
  var m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(String(value || ""));
  if (!m) {
    return "";
  }
  var h = Number(m[1]) || 0;
  var min = Number(m[2]) || 0;
  var sec = Number(m[3]) || 0;
  function pad(v) {
    return (v < 10 ? "0" : "") + v;
  }
  return h > 0 ? h + ":" + pad(min) + ":" + pad(sec) : min + ":" + pad(sec);
}

function detail(sourceId) {
  var id = String(sourceId || "").trim().toLowerCase();
  if (!ID_PATTERN.test(id)) {
    throw new Error("Hanime.tv 影片編號無效");
  }
  var pageUrl = SITE + "/videos/hentai/" + id;
  var html = fetchText(pageUrl, SITE + "/");
  var meta = null;
  var scriptPattern = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  var scriptMatch;
  while ((scriptMatch = scriptPattern.exec(html)) !== null) {
    try {
      var parsed = JSON.parse(scriptMatch[1]);
      if (parsed && parsed["@type"] === "VideoObject" && parsed.name) {
        meta = parsed;
        break;
      }
    } catch (error) {}
  }
  if (!meta) {
    throw new Error("Hanime.tv 没有找到这一部影片");
  }
  var record = recordOf(id);
  var title = decodeHtml(meta.name);
  var cover = typeof meta.thumbnailUrl === "string" && /^https:\/\//.test(meta.thumbnailUrl) ? meta.thumbnailUrl : "";
  if (!cover && record && typeof record.cover_url === "string" && /^https:\/\//.test(record.cover_url)) {
    cover = record.cover_url;
  }
  var tags = record ? tagsOf(record) : [];
  if (!tags.length) {
    var tagPattern = /href="\/browse\/tags\/[^"]+"[^>]*>([^<]+)</g;
    var tagMatch;
    var seenTag = {};
    while ((tagMatch = tagPattern.exec(html)) !== null && tags.length < 24) {
      var tag = decodeHtml(tagMatch[1]);
      if (tag && !seenTag[tag]) {
        seenTag[tag] = true;
        tags.push(tag);
      }
    }
  }
  var lines = [];
  if (record && record.brand) {
    lines.push("作者：" + record.brand);
  }
  var duration = formatIsoDuration(meta.duration);
  if (duration) {
    lines.push("時長：" + duration);
  }
  if (record && record.views) {
    lines.push("觀看：" + formatViews(record.views));
  }
  var desc = record ? stripTags(record.description || "") : "";
  if (!desc) {
    desc = stripTags(meta.description || "");
  }
  var intro = lines.join("\n");
  if (desc) {
    intro = intro ? intro + "\n\n" + desc : desc;
  }
  var onlineDate = (/^\d{4}-\d{2}-\d{2}/.exec(String(meta.uploadDate || "")) || [""])[0];
  if (!onlineDate && record && record.released_at) {
    onlineDate = (/^\d{4}-\d{2}-\d{2}/.exec(String(record.released_at)) || [""])[0];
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
    tags: tags.slice(0, 24),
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
    pageUrl: pageUrl,
    referer: SITE + "/"
  }];
  return { drama: drama, chapters: chapters };
}

// —— Player handshake (public web-player protocol) ——
var HANDSHAKE_AAD = "htv-insecure-v1";

function b64uEncode(bytes) {
  return String(host.base64Encode(bytes) || "").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64uDecode(text) {
  var value = String(text || "").replace(/-/g, "+").replace(/_/g, "/");
  while (value.length % 4 !== 0) {
    value += "=";
  }
  return host.base64Decode(value);
}

function concatBytes(a, b) {
  var out = new Uint8Array(a.length + b.length);
  out.set(a, 0);
  out.set(b, a.length);
  return out;
}

function headerValue(headers, name) {
  if (!headers || typeof headers !== "object") {
    return "";
  }
  var keys = Object.keys(headers);
  for (var i = 0; i < keys.length; i++) {
    if (keys[i].toLowerCase() === name) {
      var value = headers[keys[i]];
      if (Array.isArray(value)) {
        return value.length ? String(value[0]) : "";
      }
      return String(value || "");
    }
  }
  return "";
}

function handshakeSources(slug, pageUrl) {
  var key = host.sha256(host.utf8Encode("htv-insecure-handshake-v1"));
  var lastError = null;
  for (var attempt = 0; attempt < 2; attempt++) {
    var csrfBody = fetchText(CSRF_URL, pageUrl, 256 * 1024);
    var csrf = null;
    try {
      csrf = JSON.parse(csrfBody);
    } catch (error) {}
    if (!csrf || typeof csrf.csrf_token !== "string" || !csrf.csrf_token) {
      throw new Error("Hanime.tv 播放解析失敗");
    }
    var iv = host.randomBytes(12);
    var payload = JSON.stringify({
      timestamp_unix: Math.floor(Date.now() / 1000),
      directive: "htv_player_handshake",
      slug: slug
    });
    var sealed = host.aesGcmSeal(key, iv, host.utf8Encode(payload), HANDSHAKE_AAD);
    if (!sealed || sealed.length <= 16) {
      throw new Error("Hanime.tv 播放解析失敗");
    }
    var envelope = JSON.stringify({
      v: 1,
      alg: "AES-256-GCM",
      iv: b64uEncode(iv),
      tag: b64uEncode(sealed.slice(sealed.length - 16)),
      data: b64uEncode(sealed.slice(0, sealed.length - 16))
    });
    var token = b64uEncode(host.utf8Encode(envelope));
    var time = String(Math.floor(Date.now() / 1000));
    var signature = String(host.hexEncode(host.sha256(host.utf8Encode(time + ",Xkdi29," + SITE + ",mn2," + time))) || "");
    var res = host.fetch({
      method: "POST",
      url: HANDSHAKE_URL,
      headers: {
        Referer: pageUrl,
        Origin: SITE,
        "User-Agent": USER_AGENT,
        "Content-Type": "application/json",
        "x-signature-version": "web2",
        "x-time": time,
        "x-signature": signature,
        "x-csrf-token": csrf.csrf_token
      },
      body: JSON.stringify({ token: token }),
      timeoutMs: 30000,
      limit: 256 * 1024,
      acceptStatus: [400, 401, 403, 404, 500]
    });
    var body = String(res.body || "");
    checkChallenge(body);
    if (res.status && (res.status < 200 || res.status >= 300)) {
      var errorId = "";
      try {
        errorId = String((JSON.parse(body) || {}).error_id || "");
      } catch (error) {}
      lastError = new Error("Hanime.tv 播放解析失敗（HTTP " + res.status + "）");
      if (attempt === 0 && /^CSRF_ERROR_[1-4]$/.test(errorId)) {
        continue;
      }
      throw lastError;
    }
    var xToken = headerValue(res.headers, "x-token");
    if (!xToken) {
      throw new Error("Hanime.tv 播放解析失敗");
    }
    var responseEnvelope;
    try {
      responseEnvelope = JSON.parse(host.utf8Decode(b64uDecode(xToken)));
    } catch (error) {
      throw new Error("Hanime.tv 播放解析失敗");
    }
    if (!responseEnvelope || responseEnvelope.v !== 1 || responseEnvelope.alg !== "AES-256-GCM") {
      throw new Error("Hanime.tv 播放解析失敗");
    }
    var plain;
    try {
      plain = host.aesGcmOpen(
        key,
        b64uDecode(responseEnvelope.iv),
        concatBytes(b64uDecode(responseEnvelope.data), b64uDecode(responseEnvelope.tag)),
        HANDSHAKE_AAD
      );
    } catch (error) {
      throw new Error("Hanime.tv 播放解析失敗");
    }
    var data;
    try {
      data = JSON.parse(host.utf8Decode(plain));
    } catch (error) {
      throw new Error("Hanime.tv 播放解析失敗");
    }
    return Array.isArray(data && data.sources) ? data.sources : [];
  }
  throw lastError || new Error("Hanime.tv 播放解析失敗");
}

function sourceIdOfTask(task) {
  var dramaId = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  if (dramaId.indexOf(prefix) === 0) {
    var sid = dramaId.slice(prefix.length).trim().toLowerCase();
    if (ID_PATTERN.test(sid)) {
      return sid;
    }
  }
  var chapter = (task && task.chapter) || {};
  var pageMatch = /\/videos\/hentai\/([a-z0-9][a-z0-9-]{0,219})/.exec(String(chapter.pageUrl || ""));
  if (pageMatch) {
    return pageMatch[1];
  }
  var parts = String(chapter.id || "").split(":");
  for (var i = 0; i < parts.length; i++) {
    if (ID_PATTERN.test(parts[i])) {
      return parts[i];
    }
  }
  return "";
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var slug = sourceIdOfTask(task);
  if (!slug) {
    throw new Error("Hanime.tv 播放信息無效，請刷新詳情");
  }
  var pageUrl = String(chapter.pageUrl || "");
  if (pageUrl.indexOf(SITE + "/videos/hentai/") !== 0) {
    pageUrl = SITE + "/videos/hentai/" + slug;
  }
  var sources = handshakeSources(slug, pageUrl);
  var options = [];
  var seen = {};
  sources.forEach(function (source) {
    // promotion entries are membership upsells, not playable streams.
    if (!source || source.kind !== "normal" || typeof source.src !== "string") {
      return;
    }
    if (!/^\/hls\/\d+\/[A-Za-z0-9]{1,1024}$/.test(source.src) || seen[source.src]) {
      return;
    }
    var quality = Number(source.height);
    if (!Number.isInteger(quality) || quality <= 0 || quality > 4320) {
      return;
    }
    seen[source.src] = true;
    options.push({
      url: SITE + source.src,
      referer: pageUrl,
      quality: quality,
      label: quality + "P · HLS"
    });
  });
  if (!options.length) {
    throw new Error("Hanime.tv 未返回可用的 HLS 播放源");
  }
  options.sort(function (a, b) {
    return b.quality - a.quality;
  });
  // Fresh root object (never hang variants off options[0] itself, or
  // media.variants[0] === media and host serialization fails).
  var primary = options[0];
  var media = { url: primary.url, referer: primary.referer, quality: primary.quality, label: primary.label };
  media.variants = options.slice();
  return media;
}

// —— Extended API: suggestions / recommendations / cover / metadata ——
function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim().toLowerCase();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var rows = records().filter(function (row) {
      if (!safeTitle(row.name)) {
        return false;
      }
      var hay = (String(row.name || "") + " " + String(row.search_titles || "") + " " + String(row.brand || "")).toLowerCase();
      return hay.indexOf(keyword) >= 0;
    });
    sortRows(rows, "views");
    var out = [];
    var seen = {};
    rows.forEach(function (row) {
      var title = String(row.name || "");
      if (title && !seen[title] && out.length < 8) {
        seen[title] = true;
        out.push(title);
      }
    });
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
  var page = 1;
  if (typeof cursor === "string" && /^\d{1,6}$/.test(cursor)) {
    page = Math.max(1, parseInt(cursor, 10));
  } else if (typeof cursor === "number" && Number.isFinite(cursor) && cursor > 0) {
    page = Math.floor(cursor);
  }
  var rows = queryRows({ sort: "views" }).filter(function (row) {
    return !exclude[host.dramaId(row.slug)] && !exclude[row.slug];
  });
  var start = (page - 1) * PAGE_SIZE;
  var items = rows.slice(start, start + PAGE_SIZE).map(function (row) {
    return itemOf(row, "");
  });
  var hasMore = start + PAGE_SIZE < rows.length;
  return { items: items, cursor: hasMore ? String(page + 1) : "", hasMore: hasMore };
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
    throw new Error("Hanime.tv 條目 ID 無效");
  }
  var record = recordOf(sid);
  if (record && typeof record.cover_url === "string" && /^https:\/\//.test(record.cover_url)) {
    return record.cover_url;
  }
  throw new Error("Hanime.tv 條目沒有封面");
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
    var record = recordOf(sid);
    if (!record) {
      return null;
    }
    var patch = { id: host.dramaId(sid), sourceId: sid, source: host.source };
    if (record.name) {
      patch.title = String(record.name);
      patch.name = String(record.name);
    }
    var desc = stripTags(record.description || "");
    if (desc) {
      patch.desc = desc;
      patch.intro = desc;
    }
    if (typeof record.cover_url === "string" && /^https:\/\//.test(record.cover_url)) {
      patch.cover = record.cover_url;
      patch.coverUrl = record.cover_url;
    }
    var tags = tagsOf(record);
    if (tags.length) {
      patch.tags = tags.slice(0, 24);
    }
    if (record.released_at) {
      var date = (/^\d{4}-\d{2}-\d{2}/.exec(String(record.released_at)) || [""])[0];
      if (date) {
        patch.onlineDate = date;
      }
    }
    patch.totalEpisode = 1;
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
