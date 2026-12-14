// SOOP (sooplive.co.kr, formerly AfreecaTV) live module for Hopeapp.
// Ported from the iDuanju hp-soop plugin logic (itself converted
// from Hentai-Park soop.js), rewritten to the Hopeapp contract.
// Public rooms only, no login:
//   - Listings/search: GET https://sch.sooplive.co.kr/api.php
//     (m=liveSearch, v=2.0). The three categories are the plugin's
//     feeds: real live searches for 섹시 / 섹시댄스 / 비키니.
//     szOrder view_cnt （最多觀看） and reg_date （最新） both verified
//     live to reorder results.
//   - Only rows the plugin accepts are surfaced: category 130000 /
//     30001 plus an explicit original hashtag (matchesFocus), and
//     public-only (no password, subscription-only or graded rooms).
//   - Detail/playback: POST live.sooplive.co.kr/afreeca/
//     player_live_api.php (bid) for channel state, again with
//     type=aid for the per-session AID token, then
//     livestream-manager.sooplive.com/broad_stream_assign.html
//     for the HLS master playlist URL (aid appended as query).
//     The full chain was live-verified end to end (playlist
//     fetched as #EXTM3U) with no login.
// Media CDN hosts rotate, so media URLs are returned through
// host.prepareWebMedia (media URLs are not gated by the manifest
// host list; only host.fetch is). If Cloudflare ever fronts a
// request, fetchJson throws CF_CHALLENGE so the app's browserFetch
// self-heal can offer in-app verification.
var PLAY = "https://play.sooplive.co.kr/";
var SEARCH_API = "https://sch.sooplive.co.kr/api.php";
var LIVE_API = "https://live.sooplive.co.kr/afreeca/player_live_api.php";
var ASSIGN_API = "https://livestream-manager.sooplive.com/broad_stream_assign.html";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var CHANNEL = "SOOP";
var PAGE_SIZE = 20;
var ID_PATTERN = /^[A-Za-z0-9_]{1,64}\/[1-9]\d{0,11}$/;

// Titles advertising minors / non-consensual / hidden-camera content
// are never surfaced in listings (same guard as the sooprec module).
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

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function str(value) {
  return value === undefined || value === null ? "" : String(value);
}

function numOf(value) {
  var n = Number(value);
  return Number.isFinite(n) ? n : 0;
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
    throw new Error("SOOP CF_CHALLENGE：站點要求 Cloudflare 人機驗證，請完成人機驗證後重試");
  }
}

function fetchJson(url, referer, formBody) {
  var request = {
    url: url,
    headers: { Referer: referer || PLAY, "User-Agent": USER_AGENT },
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
    throw new Error("SOOP CF_CHALLENGE：站點要求 Cloudflare 人機驗證，請完成人機驗證後重試");
  }
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("SOOP 請求失敗（HTTP " + res.status + "）");
  }
  try {
    return JSON.parse(body);
  } catch (error) {
    throw new Error("SOOP 返回了無效的數據");
  }
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// The plugin's three feeds are the site's main categories; each is a
// real live search for the Korean keyword.
var CATEGORIES = [
  { id: "sexy", name: "性感直播", keyword: "섹시" },
  { id: "sexyDance", name: "性感舞蹈", keyword: "섹시댄스" },
  { id: "bikini", name: "比基尼", keyword: "비키니" }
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

// Live-verified search API values: szOrder view_cnt （最多觀看， the
// plugin default) and reg_date （最新） reorder results; other values
// fall back to the default order and are not offered.
var SORT_VALUES = ["reg_date"];

function filters(category) {
  if (category !== "" && category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  return [
    {
      id: "sort",
      name: "排序",
      options: [
        { id: "", name: "最多觀看" },
        { id: "reg_date", name: "最新" }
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

// Live thumbnail CDN hosts rotate, so any public https host is
// accepted; http:// is upgraded to https.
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

// Plugin matchesFocus: only real-camera / music-dance categories
// (130000 / 30001) with an explicit original hashtag count; the age
// grade or the search title alone never qualifies a room.
function matchesFocus(row) {
  var category = numOf(row && (row.broad_cate_no !== undefined && row.broad_cate_no !== null ? row.broad_cate_no : row.CATE));
  if (category !== 130000 && category !== 30001) {
    return false;
  }
  var tags = tagList(row && (row.hash_tags !== undefined && row.hash_tags !== null ? row.hash_tags : row.HASH_TAGS));
  function has(pattern) {
    for (var i = 0; i < tags.length; i++) {
      if (pattern.test(tags[i])) {
        return true;
      }
    }
    return false;
  }
  return has(/^(?:섹시댄스|섹시여캠|섹시남캠)$/) ||
    (has(/^(?:여캠|남캠|신입여캠|신입남캠)$/) &&
      (has(/^(?:비키니|란제리)$/) || (has(/^섹시$/) && has(/^댄스$/))));
}

// Plugin anonymous(): password / subscription-only / graded rooms
// are not playable without the original site's login, so they never
// surface in listings.
function isPublicRow(row) {
  return row.is_password !== "Y" && !(numOf(row.subscription_only) > 0) && !(numOf(row.broad_grade) > 0);
}

function itemFromRow(row, category) {
  if (!matchesFocus(row) || !isPublicRow(row)) {
    return null;
  }
  var sourceId = str(row.user_id) + "/" + str(row.broad_no);
  var title = decodeHtml(str(row.broad_title));
  if (!ID_PATTERN.test(sourceId) || !title || !safeTitle(title)) {
    return null;
  }
  var cover = coverOf(row.broad_thumb || row.broad_img || row.sn_url);
  var nick = decodeHtml(str(row.user_nick));
  var viewers = numOf(row.total_view_cnt);
  var viewerText = viewers > 0 ? Math.floor(viewers) + " 人觀看" : "";
  var catName = categoryName(category);
  var desc = "直播中" + (nick ? " · " + nick : "") + (viewerText ? " · " + viewerText : "");
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: title,
    name: title,
    desc: desc,
    intro: desc,
    cover: cover,
    coverUrl: cover,
    channelName: CHANNEL,
    categoryName: catName,
    remark: viewerText || "直播中",
    badge: "直播",
    views: String(row.total_view_cnt === undefined || row.total_view_cnt === null ? "" : row.total_view_cnt).replace(/[^0-9]/g, ""),
    tags: tagList(row.hash_tags),
    totalEpisode: 1,
    episodeCount: 1
  };
}

function searchApi(keyword, page, sort, category) {
  var url = SEARCH_API + "?m=liveSearch&v=2.0&szKeyword=" + encodeURIComponent(keyword) +
    "&szOrder=" + encodeURIComponent(sort) + "&nPageNo=" + page + "&nListCnt=" + PAGE_SIZE;
  var data = fetchJson(url, PLAY);
  if (!data || String(data.RESULT) !== "1" || typeof data.HAS_MORE_LIST !== "boolean" ||
      !Array.isArray(data.REAL_BROAD) ||
      data.REAL_BROAD.some(function (row) {
        return !row || typeof row !== "object" || !row.user_id || !row.broad_no || !row.broad_title;
      })) {
    throw new Error("SOOP 返回了無效的數據");
  }
  var items = [];
  var seen = {};
  data.REAL_BROAD.forEach(function (row) {
    var item = itemFromRow(row, category);
    if (item && !seen[item.sourceId]) {
      seen[item.sourceId] = true;
      items.push(item);
    }
  });
  // A filtered-empty page keeps the site's own pagination state; it
  // never falls back to unrelated rooms.
  var result = { items: items, hasMore: data.HAS_MORE_LIST };
  if (items.length === 0) {
    result.warning = "SOOP 這個分類當前沒有符合範圍的公開直播間";
  }
  return result;
}

function catalogPage(page, category, filters) {
  var def = categoryDef(category);
  if (!def) {
    throw new Error("SOOP 沒有分類 " + category);
  }
  var current = pageOf(page);
  var sort = filterPick(filters, "sort", SORT_VALUES) || "view_cnt";
  return searchApi(def.keyword, current, sort, def.id);
}

function search(page, query, filters) {
  var keyword = String(query || "").trim().slice(0, 80);
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var sort = filterPick(filters, "sort", SORT_VALUES) || "view_cnt";
  return searchApi(keyword, current, sort, "");
}

function validId(value) {
  var id = String(value || "").trim();
  if (!ID_PATTERN.test(id)) {
    throw new Error("SOOP 直播間不存在或已下線");
  }
  return id;
}

// Plugin checkChannel(): RESULT codes map to offline / login /
// unsupported; password rooms error instead of listing dead ends.
function checkChannel(channel) {
  if (!isRecord(channel)) {
    throw new Error("SOOP 返回了無效的數據");
  }
  var result = numOf(channel.RESULT);
  if (result === 0) {
    throw new Error("SOOP 直播間不存在或已下線");
  }
  if (result === -6) {
    throw new Error("SOOP 直播間需要原站認證或訂閱");
  }
  if (result < 0) {
    throw new Error("SOOP 直播間暫無可用播放地址");
  }
  if (result !== 1) {
    throw new Error("SOOP 返回了無效的數據");
  }
  if (channel.BPWD === "Y") {
    throw new Error("SOOP 直播間需要密碼");
  }
  return channel;
}

// Plugin channel(): the room must still be broadcasting under the
// same bid/bno and inside this module's scope.
function channelOf(value) {
  var id = validId(value);
  var parts = id.split("/");
  var bid = parts[0];
  var bno = parts[1];
  var data = fetchJson(LIVE_API, PLAY, "bid=" + encodeURIComponent(bid));
  var channel = checkChannel(isRecord(data) ? data.CHANNEL : null);
  if (str(channel.BNO) !== bno || str(channel.BJID) !== bid || channel.BSTATUS !== "BROADING") {
    throw new Error("SOOP 直播間不存在或已下線");
  }
  if (!matchesFocus(channel)) {
    throw new Error("SOOP 直播內容不符合本站範圍");
  }
  return channel;
}

function detail(sourceId) {
  var id = validId(sourceId);
  var channel = channelOf(id);
  var title = decodeHtml(str(channel.TITLE));
  if (!title) {
    throw new Error("SOOP 返回了無效的數據");
  }
  var cover = coverOf("https://liveimg.sooplive.com/m/" + str(channel.BNO));
  var nick = decodeHtml(str(channel.BJNICK));
  var desc = "直播中" + (nick ? " · " + nick : "");
  var drama = {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: title,
    name: title,
    desc: desc,
    intro: desc,
    cover: cover,
    coverUrl: cover,
    channelName: CHANNEL,
    categoryName: "",
    remark: "直播中",
    badge: "直播",
    tags: tagList(channel.HASH_TAGS),
    totalEpisode: 1,
    episodeCount: 1
  };
  return {
    drama: drama,
    chapters: [
      {
        id: host.chapterId(drama.sourceId, "live"),
        source: host.source,
        title: "直播",
        currentEpisode: 1
      }
    ]
  };
}

function sourceIdOfTask(task) {
  var dramaId = str(isRecord(task) ? task.dramaId : "");
  var prefix = host.source + ":";
  if (dramaId.indexOf(prefix) === 0) {
    var sid = dramaId.slice(prefix.length).trim();
    if (ID_PATTERN.test(sid)) {
      return sid;
    }
  }
  return "";
}

// Plugin videos(): fresh AID token + CDN assignment on every play;
// the HLS URL is per-broadcast, never cached.
function resolveMedia(task) {
  var id = sourceIdOfTask(task);
  if (!id) {
    throw new Error("SOOP 播放資訊無效，請返回詳情重新進入");
  }
  var channel = channelOf(id);
  var data = fetchJson(LIVE_API, PLAY,
    "bno=" + encodeURIComponent(str(channel.BNO)) + "&stream_type=common&type=aid&quality=master");
  var token = checkChannel(isRecord(data) ? data.CHANNEL : null);
  if (typeof token.AID !== "string" || !token.AID || typeof channel.CDN !== "string" || !channel.CDN) {
    throw new Error("SOOP 直播間暫無可用播放地址");
  }
  var assigned = fetchJson(ASSIGN_API + "?return_type=" + encodeURIComponent(channel.CDN) +
    "&broad_key=" + encodeURIComponent(str(channel.BNO) + "-common-master-hls"), PLAY);
  var parsed = parseHttpsUrl(isRecord(assigned) ? assigned.view_url : "");
  if (!parsed || !/\.m3u8$/i.test(parsed.pathname)) {
    throw new Error("SOOP 直播間暫無可用播放地址");
  }
  var url = parsed.href + (parsed.query ? "&aid=" : "?aid=") + encodeURIComponent(token.AID);
  return host.prepareWebMedia({ url: url, referer: PLAY }, CHANNEL);
}

// —— Extended API: suggestions / recommendations / cover.
// The site has no autocomplete endpoint; suggestions are BJ
// nicknames from the top live-search hits (cached per query, fails
// soft with [] — it fires while typing and must never throw).
// Recommendations page through the default 性感直播 feed with the
// page number as cursor.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "sooplive:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var url = SEARCH_API + "?m=liveSearch&v=2.0&szKeyword=" + encodeURIComponent(keyword.slice(0, 80)) +
      "&szOrder=view_cnt&nPageNo=1&nListCnt=" + PAGE_SIZE;
    var data = fetchJson(url, PLAY);
    var out = [];
    var seen = {};
    if (data && Array.isArray(data.REAL_BROAD)) {
      data.REAL_BROAD.forEach(function (row) {
        if (out.length >= 8 || !isRecord(row) || !matchesFocus(row) || !isPublicRow(row)) {
          return;
        }
        var nick = decodeHtml(str(row.user_nick));
        if (nick && !seen[nick]) {
          seen[nick] = true;
          out.push(nick);
        }
      });
    }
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
  var result = searchApi(CATEGORIES[0].keyword, current, "view_cnt", CATEGORIES[0].id);
  var items = result.items.filter(function (item) {
    return !exclude[item.id] && !exclude[item.sourceId];
  });
  return { items: items, cursor: result.hasMore ? String(current + 1) : "", hasMore: result.hasMore };
}

function extStr(value) {
  return value === undefined || value === null ? "" : str(value);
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
    throw new Error("SOOP 條目 ID 無效");
  }
  return "https://liveimg.sooplive.com/m/" + sid.split("/")[1];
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
  coverAddress: coverAddress
};
