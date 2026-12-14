// PopkonTV录播 (www.popkontv.com) module for Hopeapp.
// Public PopkonTV VOD JSON APIs (no login needed): every call is a
// POST to https://www.popkontv.com/api/proxy/vod/v1<path> with a
// JSON body carrying partnerCode "P-00001" + signId "" (the site's
// own web client values), answered with a {statusCd, data}
// envelope (S2000 = ok, E4004 = not found). Listings come from
// /list scoped to category 9 / groupCode 1 — the site's HOT CLIP
// recording feed (1,336 of its 1,363 VODs; the rest are old
// per-caster channels, some only YouTube-embed backed) — with the
// site's sortType values 0 最新 / 1 最多觀看 / 2 推薦 (live-verified
// against the /vod page's own sort menu). The 推薦 category is the
// reference plugin's exact feed (category 9, groupCode 1,
// sortType 2); 最新 / 熱門 are the same feed at sortType 0 / 1.
// Search is the site's hashtag search /taglistnew (hashTag +
// vodPartnerCode, honours sortType, E4004 = no such tag); rows
// carry vodAddress, so search only surfaces rows whose address is
// a real https .mp4. Suggestions are the site's recommended tags
// (/tagrecommendlist) matching the typed text. Detail and playback
// come from /detail (idx): vodAddress is a direct MP4 on the
// popkontv.hscdn.com CDN for HOT CLIP recordings (sampled 18/18);
// anything else (e.g. a YouTube iframe embed on old caster
// channels) errors as temporarily unplayable, exactly as the
// plugin's videos() does. Media/cover URLs contain raw Korean
// filenames, so paths are percent-encoded segment by segment
// before use. Media CDN hosts rotate, so media URLs are returned
// through host.prepareWebMedia (media URLs are not gated by the
// manifest host list; only host.fetch is). Logic ported from the
// iDuanju hp-popkontv-recording plugin (itself converted from
// Hentai-Park popkontv_recording.js), rewritten to the Hopeapp
// contract. If Cloudflare ever fronts a request, apiPost throws
// CF_CHALLENGE so the app's browserFetch self-heal can offer
// in-app verification.
var SITE = "https://www.popkontv.com";
var API = "https://www.popkontv.com/api/proxy/vod/v1";
var PARTNER_CODE = "P-00001";
var PAGE_SIZE = 20;
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var ID_PATTERN = /^[1-9]\d{0,8}$/;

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
    throw new Error("PopkonTV录播 CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
}

// Plugin api(): POST JSON + partnerCode/signId, S2000 envelope.
// Returns the data payload, or null on E4004 (not found — search
// turns that into an empty result, detail into a not-found error).
function apiPost(path, payload) {
  var bodyObject = {};
  Object.keys(payload || {}).forEach(function (key) {
    bodyObject[key] = payload[key];
  });
  bodyObject.partnerCode = PARTNER_CODE;
  bodyObject.signId = "";
  var res = host.fetch({
    method: "POST",
    url: API + path,
    headers: {
      "User-Agent": USER_AGENT,
      "Content-Type": "application/json",
      Origin: SITE,
      Referer: SITE + "/"
    },
    body: JSON.stringify(bodyObject),
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String(res.body || "");
  checkChallenge(body);
  if (res.blocked) {
    throw new Error("PopkonTV录播 CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("PopkonTV录播 請求失敗（HTTP " + res.status + "）");
  }
  var envelope;
  try {
    envelope = JSON.parse(body);
  } catch (error) {
    throw new Error("PopkonTV录播 返回了無效的數據");
  }
  if (envelope && envelope.statusCd === "E4004") {
    return null;
  }
  if (!envelope || envelope.statusCd !== "S2000") {
    throw new Error("PopkonTV录播 返回了無效的數據");
  }
  return envelope.data;
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// The plugin's recommend feed plus the /vod page's other two sorts,
// all scoped to the HOT CLIP feed (category 9 / groupCode 1).
var CATEGORIES = [
  { id: "recommend", name: "推薦", sortType: 2 },
  { id: "latest", name: "最新", sortType: 0 },
  { id: "popular", name: "熱門", sortType: 1 }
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

// The site's sortType values (live-verified on /list and
// /taglistnew): 0 最新， 1 最多觀看， 2 推薦. "" keeps the
// category's own feed order.
var SORT_VALUES = ["0", "1", "2"];

function filters(category) {
  if (category !== "" && category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  return [{
    id: "sort",
    name: "排序",
    options: [
      { id: "", name: "預設" },
      { id: "0", name: "最新" },
      { id: "1", name: "最多觀看" },
      { id: "2", name: "推薦" }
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

// Site URLs carry raw Korean filenames (and spaces); percent-encode
// each path segment, preserving already-encoded sequences.
function encodeSegment(segment) {
  try {
    return encodeURIComponent(decodeURIComponent(segment));
  } catch (error) {
    return encodeURIComponent(segment);
  }
}

function encodeUrl(parsed) {
  var path = parsed.pathname.split("/").map(encodeSegment).join("/");
  return "https://" + parsed.hostname + path + (parsed.query ? "?" + parsed.query : "");
}

// Plugin publicUrl(): any public https URL (CDN hosts rotate),
// http upgraded to https, path percent-encoded.
function publicUrl(value) {
  var text = decodeHtml(value || "");
  if (text.indexOf("http://") === 0) {
    text = "https://" + text.slice(7);
  } else if (text.indexOf("//") === 0) {
    text = "https:" + text;
  } else if (text.charAt(0) === "/") {
    text = SITE + text;
  }
  var parsed = parseHttpsUrl(text);
  return parsed ? { href: encodeUrl(parsed), pathname: parsed.pathname, hostname: parsed.hostname } : null;
}

function itemFromRow(row, category) {
  if (!row || typeof row !== "object") {
    return null;
  }
  var sourceId = String(row.idx === undefined || row.idx === null ? "" : row.idx);
  var title = decodeHtml(String(row.vodTitle || ""));
  if (!ID_PATTERN.test(sourceId) || !title || !safeTitle(title)) {
    return null;
  }
  var coverParsed = publicUrl(row.thumbnailUrl);
  if (!coverParsed) {
    return null;
  }
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: title,
    name: title,
    cover: coverParsed.href,
    coverUrl: coverParsed.href,
    remark: decodeHtml(String(row.ago || "")),
    views: String(row.viewCntComma === undefined || row.viewCntComma === null ? "" : row.viewCntComma).replace(/[^0-9]/g, ""),
    tags: [],
    categoryName: categoryName(category)
  };
}

function rowsToItems(rows, category, playableOnly) {
  var items = [];
  var seen = {};
  var structural = false;
  rows.forEach(function (row) {
    if (row && typeof row === "object" &&
        ID_PATTERN.test(String(row.idx === undefined || row.idx === null ? "" : row.idx)) &&
        String(row.vodTitle || "").trim()) {
      structural = true;
    }
    if (playableOnly) {
      var mediaParsed = publicUrl(row && row.vodAddress);
      if (!mediaParsed || !/\.mp4$/i.test(mediaParsed.pathname)) {
        return;
      }
    }
    var item = itemFromRow(row, category);
    if (item && !seen[item.sourceId]) {
      seen[item.sourceId] = true;
      items.push(item);
    }
  });
  // Rows exist but none carry a usable id/title: the API shape
  // changed. A page emptied only by filtering keeps its pagination.
  if (rows.length && !structural) {
    throw new Error("PopkonTV录播 返回了無效的數據");
  }
  return items;
}

// Plugin feed(): /list with category 9 / groupCode 1, pageSize 20,
// hasNext = page * pageSize < totalCnt.
function listFeed(page, sortType, category) {
  var data = apiPost("/list", {
    category: 9,
    groupCode: 1,
    pageNum: page,
    pageSize: PAGE_SIZE,
    sortType: sortType
  });
  if (!data || !Array.isArray(data.vodList) || !Number.isFinite(Number(data.totalCnt))) {
    throw new Error("PopkonTV录播 返回了無效的數據");
  }
  var items = rowsToItems(data.vodList, category, false);
  return { items: items, hasMore: page * PAGE_SIZE < Number(data.totalCnt) };
}

function catalogPage(page, category, filters) {
  var def = categoryDef(category);
  if (!def) {
    throw new Error("PopkonTV录播 没有分类 " + category);
  }
  var current = pageOf(page);
  var picked = filterSort(filters);
  var sortType = picked === "" ? def.sortType : Number(picked);
  return listFeed(current, sortType, def.id);
}

// Site hashtag search: /taglistnew (hashTag + vodPartnerCode).
// E4004 (no such tag) is an empty result, not an error. Rows carry
// vodAddress, so only real MP4 rows surface.
function search(page, query, filters) {
  var keyword = String(query || "").trim().slice(0, 80);
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var picked = filterSort(filters);
  var sortType = picked === "" ? 0 : Number(picked);
  var data = apiPost("/taglistnew", {
    hashTag: keyword,
    vodPartnerCode: PARTNER_CODE,
    pageNum: current,
    pageSize: PAGE_SIZE,
    sortType: sortType
  });
  if (data === null) {
    return { items: [], hasMore: false };
  }
  if (!data || !Array.isArray(data.vodTagList) || !Number.isFinite(Number(data.totalCnt))) {
    throw new Error("PopkonTV录播 返回了無效的數據");
  }
  var items = rowsToItems(data.vodTagList, "", true);
  return { items: items, hasMore: current * PAGE_SIZE < Number(data.totalCnt) };
}

function tagList(values) {
  var tags = [];
  var seen = {};
  if (!Array.isArray(values)) {
    return tags;
  }
  values.forEach(function (value) {
    if (typeof value === "string") {
      var tag = value.trim();
      if (tag && !seen[tag] && tags.length < 24) {
        seen[tag] = true;
        tags.push(tag);
      }
    }
  });
  return tags;
}

// Plugin detail()/videos() shared fetch: /detail with idx, the
// returned pk_code must match the requested id.
function detailData(sourceId) {
  var id = String(sourceId || "").trim();
  if (!ID_PATTERN.test(id)) {
    throw new Error("PopkonTV录播 錄播編號無效");
  }
  var data = apiPost("/detail", { idx: Number(id) });
  if (!data || String(data.pk_code) !== id) {
    throw new Error("PopkonTV录播 没有找到這一條錄播");
  }
  return data;
}

function detail(sourceId) {
  var id = String(sourceId || "").trim();
  var data = detailData(id);
  var title = decodeHtml(String(data.vodTitle || ""));
  if (!title) {
    throw new Error("PopkonTV录播 没有找到這一條錄播");
  }
  var coverParsed = publicUrl(data.vodPoster);
  var cover = coverParsed ? coverParsed.href : "";
  var tags = tagList(data.hashTags);
  var lines = [];
  var content = decodeHtml(String(data.contentTxt || ""));
  if (content && content !== title) {
    lines.push(content);
  }
  if (data.nickName) {
    lines.push("主播：" + decodeHtml(String(data.nickName)));
  }
  if (data.cateName) {
    lines.push("分類：" + decodeHtml(String(data.cateName)));
  }
  var uploaded = decodeHtml(String(data.rdate || data.ago || ""));
  if (uploaded) {
    lines.push("上傳：" + uploaded);
  }
  if (tags.length) {
    lines.push("標籤：" + tags.join("、"));
  }
  var intro = lines.join("\n");
  var onlineDate = "";
  var dateMatch = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(String(data.rdate || ""));
  if (dateMatch) {
    onlineDate = dateMatch[1] + "-" + dateMatch[2] + "-" + dateMatch[3];
  }
  var pageUrl = SITE + "/vod/" + id;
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
  var match = /\/vod\/([1-9]\d{0,8})(?:[/?#]|$)/.exec(pageUrl);
  return match ? match[1] : "";
}

function finishMedia(mediaUrl, referer, label) {
  var media = host.prepareWebMedia({ url: mediaUrl, referer: referer, quality: 720, label: label }, "PopkonTV录播");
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

// Plugin videos(): re-fetch /detail, vodAddress must be an https
// .mp4 (old caster-channel rows can carry a YouTube iframe embed
// instead — those are temporarily unplayable here).
function resolveMedia(task) {
  var sourceId = sourceIdOfTask(task);
  if (!sourceId) {
    throw new Error("PopkonTV录播 播放信息無效，請刷新詳情");
  }
  var data = detailData(sourceId);
  var mediaParsed = publicUrl(data.vodAddress);
  if (!mediaParsed || !/\.mp4$/i.test(mediaParsed.pathname)) {
    throw new Error("PopkonTV录播 錄播暫無可用播放地址");
  }
  return finishMedia(mediaParsed.href, SITE + "/", "原画 · MP4");
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// Suggestions are the site's recommended tags (/tagrecommendlist,
// cached) matching the typed text — tapping one runs the hashtag
// search. Fails soft with [] (fires while typing, must never
// throw). Recommendations page through the 推薦 feed with the page
// number as the cursor.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function hotTags() {
  var cacheKey = "popkontv:hot-tags";
  try {
    var cached = host.cacheGet(cacheKey);
    if (typeof cached === "string" && cached) {
      var parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (error) {}
  var data = apiPost("/tagrecommendlist", {});
  var tags = tagList(data && data.vodRecommendTagList);
  try {
    host.cacheSet(cacheKey, JSON.stringify(tags), SUGGEST_CACHE_MS);
  } catch (error) {}
  return tags;
}

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var needle = keyword.toLowerCase();
    var out = [];
    hotTags().forEach(function (tag) {
      if (tag.toLowerCase().indexOf(needle) >= 0 && out.length < 8) {
        out.push(tag);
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
  var current = 1;
  if (typeof cursor === "string" && /^\d{1,6}$/.test(cursor)) {
    current = Math.max(1, parseInt(cursor, 10));
  }
  var result = listFeed(current, 2, "recommend");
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
    throw new Error("PopkonTV录播 條目 ID 無效");
  }
  var coverParsed = publicUrl(detailData(sid).vodPoster);
  if (!coverParsed) {
    throw new Error("PopkonTV录播 封面暫不可用");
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
