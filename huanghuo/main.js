// 黄火短剧 2.0.0 全面重构（基于 1.0.0 的 API 结构与缓存分层）
// 1.0.0 硬伤：备用线 indhenzdv.com/omhhgll.com 不在 manifest 白名单，主域一挂
// 轮换也白轮；官方发布页 huanghuo-home.github.io 有现成线路却没用。
// 2.0.0：全自动找线（永久域 + 发布页收割 + 学到的域名，候选一律过列表接口
// 验签，持久缓存，失败换线）、动态 genre 分类、缓存改 JSON 字符串、
// manifest 宽后缀通配、播放走 prepareWebMedia。
// 模块 ID、分类 ID、slug/章节 ID 格式与 1.0.0 一致，追剧记录不断。
"use strict";

var siteName = "黄火短剧";
var hlsScheme = "hh-hls://";
var userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36";
var acceptHtml = "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8";
var acceptJson = "application/json, text/plain, */*";
var maxBodyBytes = 8 << 20;
var pageTimeout = 12000;
var playTimeout = 12000;
var listPageSize = 30;

var permanentHosts = ["https://huanghuo.ai"];
var seedHosts = ["https://indhenzdv.com", "https://omhhgll.com"];
var publishPages = ["https://huanghuo-home.github.io/"];

var baseCacheKey = "huanghuo:base";
var poolCacheKey = "huanghuo:lines";
var learnedCacheKey = "huanghuo:learned";
var catsCacheKey = "huanghuo:cats:v200";
var baseTtlMs = 6 * 60 * 60 * 1000;
var poolTtlMs = 12 * 60 * 60 * 1000;
var learnedTtlMs = 30 * 24 * 60 * 60 * 1000;
var catsTtlMs = 12 * 60 * 60 * 1000;
var probeBudget = 8;

var cacheListMs = 4 * 60 * 1000;
var cacheSearchMs = 10 * 60 * 1000;
var cacheSuggestMs = 10 * 60 * 1000;
var cacheDetailMs = 30 * 60 * 1000;
var cacheUnitsMs = 30 * 60 * 1000;
var cacheMediaFallbackMs = 4 * 60 * 60 * 1000;
var mediaSafetyMs = 120 * 1000;
var prefetchEpisodes = 2;
var playFailText = "这一集暂时没有可用的播放地址";

var typeNames = {
  short: "AI短剧",
  manju: "AI漫剧",
  anime: "AI魔改",
  real: "AI换脸",
  adult: "真人",
  comic: "漫画"
};

var channels = [
  { id: "home", name: "推荐", sort: "recommend" },
  { id: "new", name: "最近上新", sort: "updated" },
  { id: "hot", name: "最热", sort: "popularity" },
  { id: "short", name: "AI短剧", sort: "updated", type: "short" },
  { id: "manju", name: "AI漫剧", sort: "updated", type: "manju" },
  { id: "mogai", name: "AI魔改", sort: "updated", type: "anime" },
  { id: "huanlian", name: "AI换脸", sort: "updated", type: "real" },
  { id: "adult", name: "真人18", sort: "updated", type: "adult" },
  { id: "original", name: "原创", sort: "updated", original: true }
];

var channelFilter = {};
for (var channelIndex = 0; channelIndex < channels.length; channelIndex++) {
  var channelItem = channels[channelIndex];
  var filter = {};
  if (channelItem.sort) filter.sort = channelItem.sort;
  if (channelItem.type) filter.type = channelItem.type;
  if (channelItem.original === true) filter.original = true;
  channelFilter[channelItem.id] = filter;
}

var slugPattern = /^[a-z0-9]+-[0-9a-z]{8,64}$/;
var tokenPattern = /^[0-9a-f]{16,64}$/;

var memoryBase = "";
var forceRefreshNext = false;
var lastTimings = [];
var failedHosts = {};

// —— 基础工具 ——

function textOf(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}

function intOf(value, fallback) {
  var number = parseInt(textOf(value), 10);
  return isNaN(number) ? fallback : number;
}

function isArray(value) {
  return Object.prototype.toString.call(value) === "[object Array]";
}

function cacheGetJson(key) {
  try {
    var raw = host.cacheGet(key);
    if (!raw) return null;
    var parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (error) {
    return null;
  }
}

function cacheSetJson(key, value, ttlMs) {
  try {
    host.cacheSet(key, JSON.stringify(value), ttlMs);
  } catch (error) {}
}

function sleep(ms) {
  try { host.sleep(ms); } catch (error) {}
}

function unescapeHtml(value) {
  return textOf(value)
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

function plainOf(value, max) {
  var text = unescapeHtml(textOf(value).replace(/<[^>]*>/g, " "));
  text = text.replace(/\s+/g, " ").trim();
  var limit = typeof max === "number" && max > 0 ? max : 0;
  if (limit > 0 && text.length > limit) text = text.slice(0, limit).trim();
  return text;
}

function dateOf(value) {
  var match = textOf(value).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match === null ? "" : match[1] + "-" + match[2] + "-" + match[3];
}

function absolute(base, address) {
  var url = textOf(address).trim();
  if (url === "") return "";
  if (/^https?:\/\//.test(url)) return url;
  if (url.charAt(0) === "/") return base + url;
  return base + "/" + url;
}

function imageUrl(base, address) {
  var url = textOf(address).trim();
  if (url === "") return "";
  var hash = url.indexOf("#");
  if (hash >= 0) url = url.slice(0, hash);
  var clean = url.split("?")[0];
  if (/\.(jpe?g|png|webp|gif|avif)$/i.test(clean)) url = clean;
  return absolute(base, url);
}

function queryOf(params) {
  var parts = [];
  for (var key in params) {
    if (!Object.prototype.hasOwnProperty.call(params, key)) continue;
    var value = params[key];
    if (value === null || value === undefined || value === "") continue;
    parts.push(encodeURIComponent(key) + "=" + encodeURIComponent(String(value)));
  }
  return parts.length === 0 ? "" : "?" + parts.join("&");
}

function headerOf(response, name) {
  var headers = response && response.headers;
  if (headers === null || headers === undefined || typeof headers !== "object") return "";
  var lower = String(name).toLowerCase();
  for (var key in headers) {
    if (!Object.prototype.hasOwnProperty.call(headers, key)) continue;
    if (String(key).toLowerCase() === lower) {
      var raw = headers[key];
      return isArray(raw) ? textOf(raw[0]) : textOf(raw);
    }
  }
  return "";
}

// —— 线路发现 ——
var allowedTlds = ["cc", "com", "net", "cn", "top", "vip", "xyz", "icu", "online", "site", "club", "tv", "io", "org", "me", "ai", "lol", "live", "store", "app", "pro", "fun", "best", "world", "life", "ink", "run", "link", "today", "dev", "mobi"];
var skipHosts = ["localhost", "google.com", "gstatic.com", "googletagmanager.com", "googleapis.com", "yandex.ru", "schema.org", "t.me", "x.com", "twitter.com", "facebook.com", "gitlab.com", "github.com", "tiktok.com", "youtube.com", "qq.com", "weixin.qq.com", "apple.com", "microsoft.com"];

function candidateHostname(hostname) {
  var host = textOf(hostname).toLowerCase().replace(/\.$/, "");
  var labels = host.split(".");
  if (labels.length < 2 || host.length > 80 || allowedTlds.indexOf(labels[labels.length - 1]) < 0) return "";
  for (var i = 0; i < labels.length; i++) {
    if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(labels[i])) return "";
  }
  for (var k = 0; k < skipHosts.length; k++) {
    if (host === skipHosts[k] || host.slice(-skipHosts[k].length - 1) === "." + skipHosts[k]) return "";
  }
  return host;
}

function hostnameOf(raw) {
  var value = textOf(raw).trim().replace(/\\\//g, "/");
  if (value === "") return "";
  if (value.indexOf("//") === 0) value = "https:" + value;
  if (!/^https?:\/\//i.test(value)) value = "https://" + value.replace(/^\/+/, "");
  var match = value.match(/^https?:\/\/([a-z0-9.-]+)/i);
  return match ? candidateHostname(match[1]) : "";
}

function rawFetch(url, options) {
  var settings = options || {};
  var headers = {
    "User-Agent": userAgent,
    Accept: settings.wantJson ? acceptJson : acceptHtml,
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.6"
  };
  if (settings.referer) headers.Referer = settings.referer;
  if (settings.headers) {
    for (var key in settings.headers) {
      if (Object.prototype.hasOwnProperty.call(settings.headers, key)) headers[key] = settings.headers[key];
    }
  }
  return host.fetch({
    method: settings.method || "GET",
    url: url,
    headers: headers,
    followRedirects: true,
    limit: maxBodyBytes,
    timeoutMs: settings.timeoutMs || pageTimeout,
    direct: true
  });
}

function learnedHosts() {
  var cached = cacheGetJson(learnedCacheKey);
  if (cached && isArray(cached.hosts)) {
    return cached.hosts.filter(function (h) { return typeof h === "string"; });
  }
  return [];
}

function learnHostsFrom(text, finalUrl) {
  try {
    var found = [];
    var collect = function (hostname) {
      if (hostname && /huanghuo|huangh/.test(hostname) && !/github\.io|pages\.dev/.test(hostname)) {
        var url = "https://" + hostname;
        if (found.indexOf(url) < 0) found.push(url);
      }
    };
    if (finalUrl) collect(hostnameOf(finalUrl));
    var matches = textOf(text).match(/https?:\/\/[a-z0-9.-]+\.[a-z]{2,24}/gi) || [];
    for (var i = 0; i < matches.length; i++) collect(hostnameOf(matches[i]));
    if (found.length === 0) return;
    var merged = learnedHosts();
    for (var k = 0; k < found.length; k++) {
      if (merged.indexOf(found[k]) < 0) merged.push(found[k]);
    }
    cacheSetJson(learnedCacheKey, { hosts: merged.slice(0, 24), at: Date.now() }, learnedTtlMs);
  } catch (error) {}
}

// 发布页收割：页上除社交/统计外的域名都作候选，跳转页过不了接口验签自然淘汰。
function publishLines() {
  var lines = [];
  for (var p = 0; p < publishPages.length; p++) {
    var html = "";
    try {
      var res = rawFetch(publishPages[p], { timeoutMs: 8000 });
      if (res && res.status === 200 && typeof res.body === "string") html = res.body;
    } catch (error) {
      continue;
    }
    if (html === "") continue;
    var matches = html.match(/https?:\/\/[a-z0-9.-]+\.[a-z]{2,24}/gi) || [];
    for (var i = 0; i < matches.length; i++) {
      var hostname = hostnameOf(matches[i]);
      if (!hostname || /github\.io|pages\.dev/.test(hostname)) continue;
      var url = "https://" + hostname;
      if (lines.indexOf(url) < 0) lines.push(url);
    }
    if (lines.length > 0) break;
  }
  return lines;
}

function collectLines(force) {
  var cached = cacheGetJson(poolCacheKey);
  if (!force && cached && isArray(cached.lines) && cached.lines.length > 0 &&
      Date.now() - Number(cached.at || 0) < poolTtlMs) {
    return cached.lines;
  }
  var lines = [];
  var seen = {};
  var push = function (value) {
    var hostname = hostnameOf(value);
    if (hostname === "" || seen[hostname]) return;
    seen[hostname] = true;
    lines.push("https://" + hostname);
  };
  permanentHosts.forEach(push);
  seedHosts.forEach(push);
  learnedHosts().forEach(push);
  publishLines().forEach(push);
  if (lines.length > 0) cacheSetJson(poolCacheKey, { lines: lines, at: Date.now() }, poolTtlMs);
  return lines;
}

function probeLine(base, timeoutMs) {
  var started = Date.now();
  try {
    var res = rawFetch(base + "/api/v1/works?page=1&limit=1", {
      referer: base + "/", timeoutMs: timeoutMs || 8000, wantJson: true
    });
    if (!res || res.status !== 200 || typeof res.body !== "string") return -1;
    var parsed = JSON.parse(res.body);
    if (!parsed || !isArray(parsed.data) || parsed.data.length === 0) return -1;
    return Date.now() - started;
  } catch (error) {
    return -1;
  }
}

function pickFastest(candidates, budget) {
  var tested = [];
  var seen = {};
  var checked = 0;
  for (var i = 0; i < candidates.length; i++) {
    var base = candidates[i];
    if (!base || seen[base] || failedHosts[base] || checked >= budget) continue;
    seen[base] = true;
    checked++;
    var ms = probeLine(base, checked === 1 ? 8000 : 6000);
    if (ms >= 0) tested.push({ url: base, ms: ms });
    if (ms >= 0 && ms <= 700 && permanentHosts.indexOf(base) >= 0) break;
    if (ms >= 0 && ms <= 1000 && tested.length >= 3) break;
  }
  lastTimings = tested.slice();
  if (tested.length === 0) return "";
  tested.sort(function (a, b) { return a.ms - b.ms; });
  var best = tested[0];
  for (var k = 0; k < tested.length; k++) {
    if (permanentHosts.indexOf(tested[k].url) >= 0 && tested[k].ms <= best.ms * 1.25 + 100) {
      return tested[k].url;
    }
  }
  return best.url;
}

function rememberBase(base) {
  memoryBase = base;
  cacheSetJson(baseCacheKey, { base: base, at: Date.now() }, baseTtlMs);
  return memoryBase;
}

function currentBase() {
  var force = forceRefreshNext;
  forceRefreshNext = false;
  if (memoryBase !== "" && !force) return memoryBase;
  var cached = cacheGetJson(baseCacheKey);
  var cachedBase = cached && typeof cached.base === "string" ? cached.base : "";
  if (!force && cachedBase !== "" && !failedHosts[cachedBase]) {
    if (Date.now() - Number(cached.at || 0) < baseTtlMs) {
      memoryBase = cachedBase;
      return memoryBase;
    }
    if (probeLine(cachedBase, 8000) >= 0) return rememberBase(cachedBase);
    failedHosts[cachedBase] = Date.now();
  }
  var picked = pickFastest(collectLines(force), probeBudget);
  if (picked !== "") return rememberBase(picked);
  if (cachedBase !== "") return cachedBase;
  return permanentHosts[0];
}

function dropBase() {
  if (memoryBase !== "") failedHosts[memoryBase] = Date.now();
  memoryBase = "";
  forceRefreshNext = true;
  cacheSetJson(baseCacheKey, { base: "", at: 0 }, 1000);
}

function apiBaseOf(base) {
  return base + "/api/v1";
}

// —— 站点请求 ——
var retryDelays = [400, 1000, 2200];

function requestOnce(base, path, timeoutMs, wantJson) {
  var address = /^https?:\/\//.test(path) ? path : base + path;
  var response = rawFetch(address, { referer: base + "/", timeoutMs: timeoutMs, wantJson: wantJson });
  if (response === null || response === undefined) {
    var e1 = new Error("站点没有响应");
    e1.network = true;
    throw e1;
  }
  var status = typeof response.status === "number" ? response.status : 0;
  var body = typeof response.body === "string" ? response.body : String(response.body || "");
  if (status === 404) {
    var e2 = new Error("内容不存在，可能已经下架");
    e2.notFound = true;
    throw e2;
  }
  if (status === 403 || status === 401 || status === 402) {
    var e3 = new Error("站点暂时拒绝了本次访问");
    e3.network = true;
    e3.status = status;
    throw e3;
  }
  if (status !== 200) {
    var e4 = new Error("站点返回 HTTP " + status);
    e4.network = status >= 500 || status === 0;
    e4.status = status;
    throw e4;
  }
  if (body.length === 0) {
    var e5 = new Error("站点没有返回内容");
    e5.network = true;
    throw e5;
  }
  learnHostsFrom(body, response.url);
  return body;
}

function fetchPage(path, timeoutMs, wantJson) {
  var first = timeoutMs || pageTimeout;
  var lastError = null;
  for (var lineAttempt = 0; lineAttempt < 2; lineAttempt++) {
    var base = currentBase();
    var httpFails = 0;
    var netFails = 0;
    for (var attempt = 0; attempt < 4; attempt++) {
      if (attempt > 0) sleep(retryDelays[Math.min(attempt - 1, retryDelays.length - 1)]);
      try {
        return requestOnce(base, path, attempt === 0 ? first : Math.min(first, 7000), wantJson);
      } catch (error) {
        lastError = error;
        if (error.notFound) throw error;
        if (error.status >= 500) {
          httpFails++;
          if (httpFails >= 3) break;
        } else {
          netFails++;
          if (netFails >= 2) break;
        }
      }
    }
    dropBase();
  }
  throw lastError === null ? new Error("站点没有响应") : lastError;
}

function fetchJson(path, timeoutMs) {
  var body = fetchPage(path, timeoutMs || pageTimeout, true);
  var data = null;
  try {
    data = JSON.parse(body);
  } catch (error) {
    throw new Error("站点返回的数据解析不了");
  }
  if (data === null || typeof data !== "object") throw new Error("站点返回的数据解析不了");
  return data;
}

// —— 卡片 ——

function genreNamesOf(item, max) {
  var limit = max > 0 ? max : 8;
  var out = [];
  var rows = isArray(item && item.genres) ? item.genres : [];
  for (var i = 0; i < rows.length && out.length < limit; i++) {
    var row = rows[i];
    var name = "";
    if (row && row.name_i18n && typeof row.name_i18n === "object") name = plainOf(row.name_i18n.zh, 16);
    if (name === "") name = plainOf(row && (row.name || row.slug), 16);
    if (name !== "") out.push(name);
  }
  if (out.length === 0 && isArray(item && item.upstream_tags)) {
    for (var k = 0; k < item.upstream_tags.length && out.length < limit; k++) {
      var tag = plainOf(item.upstream_tags[k], 16);
      if (tag !== "") out.push(tag);
    }
  }
  return out;
}

function coverOf(base, item) {
  var cover = textOf(item && item.cover_url);
  if (cover === "") {
    if (item && item.cover && typeof item.cover === "object") cover = textOf(item.cover.url);
    else cover = textOf(item && item.cover);
  }
  return imageUrl(base, cover);
}

function cardOf(base, item) {
  if (item === null || typeof item !== "object") return null;
  var slug = textOf(item.slug).trim();
  if (!slugPattern.test(slug)) return null;
  var card = {
    slug: slug,
    title: plainOf(item.title, 120),
    type: textOf(item.type),
    cover: coverOf(base, item),
    desc: plainOf(item.synopsis, 400),
    tags: genreNamesOf(item, 8),
    rating: textOf(item.rating),
    heat: intOf(item.popularity, 0),
    label: plainOf(item.latest_unit_label, 24),
    badge: plainOf(item.badge, 12),
    onlineDate: dateOf(item.released_at || item.updated_at)
  };
  if (card.title === "") card.title = siteName + " " + slug;
  return card;
}

function categoryNameOf(type) {
  var name = typeNames[textOf(type)];
  return name === undefined ? "短剧" : name;
}

function dramaOf(card) {
  var drama = {
    id: host.dramaId(card.slug),
    source: host.source,
    sourceId: card.slug,
    title: card.title,
    name: card.title,
    cover: card.cover,
    coverUrl: card.cover,
    tags: isArray(card.tags) ? card.tags.slice(0) : [],
    categoryName: categoryNameOf(card.type),
    channelName: siteName,
    releaseStatus: "ongoing"
  };
  if (card.desc !== "") {
    drama.desc = card.desc;
    drama.intro = card.desc;
  }
  if (card.label !== "") {
    drama.remark = card.label.indexOf("第") === 0
      ? "更新至 " + card.label.replace(/^第/, "").replace(/集$/, "") + " 集"
      : card.label;
  }
  if (card.heat > 0) drama.hot = card.heat;
  if (card.onlineDate !== "") drama.onlineDate = card.onlineDate;
  return drama;
}

function cardsOf(base, payload) {
  var items = [];
  var rows = payload && isArray(payload.data) ? payload.data : [];
  for (var i = 0; i < rows.length; i++) {
    var card = cardOf(base, rows[i]);
    if (card !== null) items.push(card);
  }
  return items;
}

// —— 列表 ——

function dynamicCats() {
  var cached = cacheGetJson(catsCacheKey);
  if (cached && isArray(cached.cats) && cached.cats.length > 0 &&
      Date.now() - Number(cached.at || 0) < catsTtlMs) {
    return cached.cats;
  }
  var genres = [];
  var seen = {};
  var addGenre = function (slug, name) {
    if (!/^[a-z0-9][a-z0-9-]{0,40}$/.test(slug) || seen[slug]) return;
    if (slug === "short-drama") return;
    seen[slug] = true;
    genres.push({ id: "genre-" + slug, name: name || slug });
  };
  try {
    for (var page = 1; page <= 3; page++) {
      var payload = fetchJson("/api/v1/works" + queryOf({
        page: page, limit: listPageSize, sort: "popularity", cover_protocol: "supplier-v1"
      }), pageTimeout);
      var rows = isArray(payload && payload.data) ? payload.data : [];
      for (var i = 0; i < rows.length; i++) {
        var list = isArray(rows[i] && rows[i].genres) ? rows[i].genres : [];
        for (var k = 0; k < list.length; k++) {
          var row = list[k];
          var name = row && row.name_i18n ? plainOf(row.name_i18n.zh, 16) : "";
          addGenre(textOf(row && row.slug), name);
        }
      }
    }
  } catch (error) {}
  var cats = channels.concat(genres);
  cacheSetJson(catsCacheKey, { cats: cats, at: Date.now() }, catsTtlMs);
  return cats;
}

function normalizeChannel(category) {
  var value = typeof category === "string" ? category.trim() : "";
  if (value === "") return "home";
  for (var i = 0; i < channels.length; i++) {
    if (channels[i].id === value) return value;
  }
  if (/^genre-[a-z0-9][a-z0-9-]{0,40}$/.test(value)) return value;
  return "home";
}

function listPath(pageNumber, channelId) {
  var params = { page: pageNumber, limit: listPageSize, cover_protocol: "supplier-v1" };
  if (channelId.indexOf("genre-") === 0) {
    params.genre = channelId.slice(6);
    params.sort = "updated";
  } else {
    var filter = channelFilter[channelId] || {};
    for (var key in filter) {
      if (!Object.prototype.hasOwnProperty.call(filter, key)) continue;
      if (key === "original") params.is_original = "true";
      else params[key] = filter[key];
    }
  }
  return "/api/v1/works" + queryOf(params);
}

function listFromApi(pageNumber, channelId) {
  var base = currentBase();
  var payload = fetchJson(listPath(pageNumber, channelId), pageTimeout);
  var cards = cardsOf(base, payload);
  var items = [];
  for (var i = 0; i < cards.length; i++) items.push(dramaOf(cards[i]));
  var meta = payload && payload.meta && typeof payload.meta === "object" ? payload.meta : {};
  var total = intOf(meta.total, 0);
  var hasMore = false;
  if (meta.has_more === true) hasMore = true;
  else if (total > 0) hasMore = pageNumber * listPageSize < total;
  else hasMore = cards.length >= listPageSize;
  return { items: items, hasMore: hasMore };
}

function catalogPage(number, category) {
  var channelId = normalizeChannel(category);
  var pageNumber = typeof number === "number" && number > 0 ? Math.floor(number) : 1;
  var cacheKey = "huanghuo:list:" + channelId + ":" + pageNumber;
  var cached = cacheGetJson(cacheKey);
  if (cached && isArray(cached.items) && cached.items.length > 0) return cached;
  var result = listFromApi(pageNumber, channelId);
  if (result.items.length > 0) cacheSetJson(cacheKey, result, cacheListMs);
  return result;
}

function categories() {
  return dynamicCats().map(function (c) { return { id: c.id, name: c.name }; });
}

function validCategory(category) {
  if (typeof category !== "string") return false;
  var value = category.trim();
  if (value === "") return true;
  if (/^genre-[a-z0-9][a-z0-9-]{0,40}$/.test(value)) return true;
  for (var i = 0; i < channels.length; i++) {
    if (channels[i].id === value) return true;
  }
  return false;
}

// —— 搜索 ——

function keywordOf(query) {
  if (typeof query === "string") return query.trim();
  if (query !== null && query !== undefined && typeof query === "object") {
    var fields = ["keyword", "text", "query", "q", "name"];
    for (var i = 0; i < fields.length; i++) {
      var value = query[fields[i]];
      if (typeof value === "string" && value.trim() !== "") return value.trim();
    }
  }
  return "";
}

function search(number, query) {
  var keyword = keywordOf(query);
  if (keyword === "") return { items: [], hasMore: false };
  var pageNumber = typeof number === "number" && number > 0 ? Math.floor(number) : 1;
  var cacheKey = "huanghuo:search:" + keyword + ":" + pageNumber;
  var cached = cacheGetJson(cacheKey);
  if (cached && isArray(cached.items)) return cached;
  var base = currentBase();
  var payload = fetchJson(
    "/api/v1/works" + queryOf({ q: keyword, limit: listPageSize, page: pageNumber, sort: "popularity" }),
    pageTimeout
  );
  var cards = cardsOf(base, payload);
  var items = [];
  for (var i = 0; i < cards.length; i++) items.push(dramaOf(cards[i]));
  var meta = payload && payload.meta && typeof payload.meta === "object" ? payload.meta : {};
  var total = intOf(meta.total, 0);
  var hasMore = meta.has_more === true && cards.length >= listPageSize ? true
    : total > 0 ? pageNumber * listPageSize < total : false;
  var result = { items: items, hasMore: hasMore };
  if (items.length > 0) cacheSetJson(cacheKey, result, cacheSearchMs);
  return result;
}

function titlePool() {
  var pool = [];
  var seen = {};
  var keys = ["huanghuo:list:home:1", "huanghuo:list:hot:1", "huanghuo:list:new:1"];
  for (var i = 0; i < keys.length; i++) {
    var cached = cacheGetJson(keys[i]);
    if (!cached || !isArray(cached.items)) continue;
    for (var k = 0; k < cached.items.length; k++) {
      var title = textOf(cached.items[k].title);
      if (title !== "" && seen[title] !== true) {
        seen[title] = true;
        pool.push(title);
      }
    }
  }
  return pool;
}

function suggestions(query) {
  var keyword = keywordOf(query);
  if (keyword === "") return [];
  var cacheKey = "huanghuo:sug:" + keyword;
  var cached = cacheGetJson(cacheKey);
  if (cached && isArray(cached.list)) return cached.list;
  var out = [];
  var seen = {};
  try {
    var payload = fetchJson("/api/v1/works/suggest" + queryOf({ q: keyword, limit: 8 }), pageTimeout);
    var rows = isArray(payload && payload.data) ? payload.data : [];
    for (var i = 0; i < rows.length && out.length < 10; i++) {
      var title = plainOf(rows[i] && rows[i].title, 120);
      if (title !== "" && seen[title] !== true) {
        seen[title] = true;
        out.push({ text: title });
      }
    }
  } catch (error) {}
  if (out.length === 0) {
    var pool = titlePool();
    var lower = keyword.toLowerCase();
    for (var k = 0; k < pool.length && out.length < 10; k++) {
      if (pool[k].toLowerCase().indexOf(lower) >= 0 && seen[pool[k]] !== true) {
        seen[pool[k]] = true;
        out.push({ text: pool[k] });
      }
    }
  }
  cacheSetJson(cacheKey, { list: out }, cacheSuggestMs);
  return out;
}

// —— 详情 ——

function cleanSlug(raw) {
  var value = textOf(raw).trim();
  if (slugPattern.test(value)) return value;
  var segments = value.split(":");
  for (var i = segments.length - 1; i >= 0; i--) {
    var piece = textOf(segments[i]).trim();
    if (slugPattern.test(piece)) return piece;
  }
  return "";
}

function entryOf(slug) {
  var cacheKey = "huanghuo:detail:" + slug;
  var cached = cacheGetJson(cacheKey);
  if (cached && textOf(cached.title) !== "") return cached;
  var base = currentBase();
  var data = fetchJson("/api/v1/works/" + encodeURIComponent(slug) + queryOf({ cover_protocol: "supplier-v1" }), pageTimeout);
  if (data === null || typeof data !== "object" || textOf(data.slug) === "") {
    throw new Error("没找到这部作品，可能已经下架");
  }
  var entry = {
    slug: slug,
    title: plainOf(data.title, 120),
    intro: plainOf(data.synopsis, 900),
    type: textOf(data.type),
    cover: imageUrl(base, data.cover && data.cover.url),
    rating: textOf(data.rating),
    heat: intOf(data.popularity, 0),
    label: plainOf(data.latest_unit_label, 24),
    tags: genreNamesOf(data, 10),
    onlineDate: dateOf(data.released_at || data.updated_at)
  };
  if (entry.title === "") entry.title = siteName + " " + slug;
  cacheSetJson(cacheKey, entry, cacheDetailMs);
  return entry;
}

function unitsOf(slug) {
  var cacheKey = "huanghuo:units:" + slug;
  var cached = cacheGetJson(cacheKey);
  if (cached && isArray(cached.list) && cached.list.length > 0) return cached.list;
  var payload = fetchJson("/api/v1/works/" + encodeURIComponent(slug) + "/units", pageTimeout);
  var rows = isArray(payload && payload.data) ? payload.data : [];
  var list = [];
  var seen = {};
  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    var token = textOf(row && row.token).trim();
    var idx = intOf(row && row.idx, 0);
    if (!tokenPattern.test(token) || idx <= 0 || seen[String(idx)] === true) continue;
    seen[String(idx)] = true;
    list.push({
      token: token,
      idx: idx,
      title: plainOf(row && row.title, 60),
      kind: textOf(row && row.kind),
      duration: intOf(row && row.duration_sec, 0)
    });
  }
  list.sort(function (a, b) { return a.idx - b.idx; });
  if (list.length > 0) {
    cacheSetJson(cacheKey, { list: list }, cacheUnitsMs);
    var map = {};
    for (var k = 0; k < list.length; k++) map[String(list[k].idx)] = list[k].token;
    cacheSetJson("huanghuo:unitmap:" + slug, map, cacheUnitsMs);
  }
  return list;
}

function buildDrama(entry, units) {
  var total = units.length > 0 ? units.length : 1;
  var drama = {
    id: host.dramaId(entry.slug),
    source: host.source,
    sourceId: entry.slug,
    title: entry.title,
    name: entry.title,
    cover: entry.cover,
    coverUrl: entry.cover,
    tags: entry.tags.slice(0),
    categoryName: categoryNameOf(entry.type),
    channelName: siteName,
    totalEpisode: String(total),
    episodeCount: total,
    releaseStatus: "ongoing",
    remark: "更新至 " + total + " 集"
  };
  if (entry.rating !== "" && entry.rating !== "None") drama.score = entry.rating;
  if (entry.intro !== "") {
    drama.desc = entry.intro;
    drama.intro = entry.intro;
  }
  if (entry.heat > 0) drama.hot = entry.heat;
  if (entry.onlineDate !== "") drama.onlineDate = entry.onlineDate;
  return drama;
}

function buildChapter(entry, unit) {
  var dramaId = host.dramaId(entry.slug);
  var chapter = {
    id: host.chapterId(dramaId, String(unit.idx)),
    source: host.source,
    title: "第 " + unit.idx + " 集",
    videoUrl: hlsScheme + entry.slug + "/" + unit.idx + "/" + unit.token,
    currentEpisode: unit.idx,
    mediaType: "video"
  };
  if (unit.duration > 0) chapter.durationMs = unit.duration * 1000;
  return chapter;
}

function prefetchPlaylists(units) {
  var limit = units.length < prefetchEpisodes ? units.length : prefetchEpisodes;
  for (var i = 0; i < limit; i++) {
    try { playlistUrl(units[i].token); } catch (error) {}
  }
}

function detail(sourceId) {
  var slug = cleanSlug(sourceId);
  if (slug === "") throw new Error("片源标识无效，请刷新后重试");
  var entry = entryOf(slug);
  var units = [];
  var unitsError = null;
  try {
    units = unitsOf(slug);
  } catch (error) {
    unitsError = error;
  }
  if (units.length === 0 && unitsError !== null) throw unitsError;
  var chapters = [];
  for (var i = 0; i < units.length; i++) chapters.push(buildChapter(entry, units[i]));
  if (chapters.length === 0) throw new Error("这部作品还没有可播放的分集");
  prefetchPlaylists(units);
  return { drama: buildDrama(entry, units), chapters: chapters };
}

// —— 取流 ——

function parseTarget(task) {
  var payload = task === null || task === undefined ? {} : task;
  var chapter = payload.chapter || {};
  var slug = "";
  var idx = 0;
  var token = "";
  var videoUrl = textOf(chapter.videoUrl);
  if (videoUrl.indexOf(hlsScheme) === 0) {
    var parts = videoUrl.slice(hlsScheme.length).split("/");
    slug = textOf(parts[0]).trim();
    idx = intOf(parts[1], 0);
    token = textOf(parts[2]).trim();
  }
  if (!slugPattern.test(slug)) slug = cleanSlug(payload.dramaId || payload.sourceId);
  if (!(idx > 0)) idx = intOf(chapter.currentEpisode, 0);
  if (!(idx > 0)) idx = 1;
  if (!tokenPattern.test(token)) token = "";
  return { slug: slug, idx: idx, token: token };
}

function tokenOf(slug, idx) {
  var map = cacheGetJson("huanghuo:unitmap:" + slug);
  if (map && tokenPattern.test(textOf(map[String(idx)]))) return textOf(map[String(idx)]);
  var list = unitsOf(slug);
  for (var i = 0; i < list.length; i++) {
    if (list[i].idx === idx) return list[i].token;
  }
  return "";
}

function expiresAtOf(response, fallbackMs) {
  var stamp = intOf(headerOf(response, "x-media-expires-at"), 0);
  if (stamp > 1000000000) {
    if (stamp < 100000000000) return stamp * 1000;
    return stamp;
  }
  return Date.now() + fallbackMs;
}

function playlistUrl(token) {
  if (!tokenPattern.test(token)) throw new Error("这一集分集信息缺失，稍后再试");
  var cacheKey = "huanghuo:pl:" + token;
  var cached = cacheGetJson(cacheKey);
  if (cached) {
    var cachedUrl = textOf(cached.url);
    var expire = intOf(cached.expire, 0);
    if (/^https?:\/\//.test(cachedUrl) && (expire === 0 || expire > Date.now())) return cachedUrl;
  }
  var lastError = null;
  for (var lineAttempt = 0; lineAttempt < 2; lineAttempt++) {
    var base = currentBase();
    var address = apiBaseOf(base) + "/episodes/" + encodeURIComponent(token) + "/playlist.m3u8";
    for (var attempt = 0; attempt < 3; attempt++) {
      if (attempt > 0) sleep(retryDelays[Math.min(attempt - 1, retryDelays.length - 1)]);
      var response = null;
      try {
        response = rawFetch(address, {
          referer: base + "/",
          timeoutMs: playTimeout,
          headers: { Accept: "application/vnd.apple.mpegurl,application/x-mpegURL,*/*" }
        });
      } catch (error) {
        lastError = error;
        continue;
      }
      var status = response && typeof response.status === "number" ? response.status : 0;
      var body = response && typeof response.body === "string" ? response.body : "";
      if (status === 200 && body.indexOf("#EXTM3U") >= 0) {
        var expireAt = expiresAtOf(response, cacheMediaFallbackMs);
        var ttl = cacheMediaFallbackMs;
        var limit = expireAt - Date.now() - mediaSafetyMs;
        if (limit > 60000) ttl = limit;
        cacheSetJson(cacheKey, { url: address, expire: expireAt - mediaSafetyMs }, ttl);
        return address;
      }
      lastError = new Error("站点返回 HTTP " + status);
      if (status === 404) throw new Error(playFailText);
    }
    dropBase();
  }
  throw new Error(playFailText);
}

function resolveMedia(task) {
  var target = parseTarget(task);
  if (!slugPattern.test(target.slug)) throw new Error("片源标识无效，请刷新后重试");
  var token = target.token;
  if (token === "") token = tokenOf(target.slug, target.idx);
  if (!tokenPattern.test(token)) throw new Error("这一集分集信息缺失，稍后再试");
  var base = currentBase();
  var url = playlistUrl(token);
  var chapterId = host.chapterId(host.dramaId(target.slug), String(target.idx));
  var media = {
    id: chapterId,
    episode: target.idx,
    url: url,
    referer: base + "/",
    kind: "hls",
    headers: { "User-Agent": userAgent, Referer: base + "/" },
    variants: [{ id: chapterId, url: url, referer: base + "/", kind: "hls", quality: 0 }]
  };
  return host.prepareWebMedia(media, siteName);
}

// —— 推荐 ——

function validRecommendation(genre, cursor) {
  return true;
}

function recommendations(genre, cursor, seen) {
  var exclude = {};
  if (seen !== null && typeof seen === "object") {
    for (var key in seen) {
      if (Object.prototype.hasOwnProperty.call(seen, key)) exclude[key] = true;
    }
  }
  var page = catalogPage(1, "home");
  var items = [];
  for (var i = 0; i < page.items.length; i++) {
    var drama = page.items[i];
    if (exclude[drama.id] === true || exclude[drama.sourceId] === true) continue;
    items.push(drama);
  }
  return { items: items, hasMore: false };
}

// —— 封面 / 补充信息 ——

function coverAddress(drama, id) {
  if (drama !== null && typeof drama === "object" && textOf(drama.cover) !== "") return drama.cover;
  var slug = cleanSlug(id || (drama && drama.sourceId));
  if (slug === "") throw new Error("片源标识无效");
  return entryOf(slug).cover;
}

function needsExtraMetadata(drama) {
  if (drama === null || typeof drama !== "object") return false;
  return !drama.intro || !drama.onlineDate;
}

function extraMetadata(drama, id) {
  var slug = cleanSlug(id || (drama && drama.sourceId));
  if (slug === "") return null;
  try {
    var entry = entryOf(slug);
    var patch = { id: host.dramaId(entry.slug), sourceId: entry.slug, source: host.source };
    if (entry.intro !== "") {
      patch.desc = entry.intro;
      patch.intro = entry.intro;
    }
    if (entry.onlineDate !== "") patch.onlineDate = entry.onlineDate;
    if (entry.cover !== "") {
      patch.cover = entry.cover;
      patch.coverUrl = entry.cover;
    }
    if (entry.tags.length > 0) patch.tags = entry.tags.slice(0);
    var units = unitsOf(slug);
    if (units.length > 0) {
      patch.totalEpisode = String(units.length);
      patch.episodeCount = units.length;
      patch.remark = "更新至 " + units.length + " 集";
    }
    return patch;
  } catch (error) {
    return null;
  }
}

function catalogState() {
  return {};
}

function restoreCatalogState(raw) {
  return;
}

function lines() {
  return {
    current: currentBase(),
    all: collectLines(false).slice(0, 40),
    fastest: lastTimings.slice(0, 8).map(function (t) { return { url: t.url, ms: t.ms }; })
  };
}

module.exports = {
  categories: categories,
  validCategory: validCategory,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia,
  suggestions: suggestions,
  validRecommendation: validRecommendation,
  recommendations: recommendations,
  coverAddress: coverAddress,
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata,
  catalogState: catalogState,
  restoreCatalogState: restoreCatalogState,
  lines: lines
};
