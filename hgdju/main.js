// 黄瓜短剧 2.0.2 封面修复：api2+coverDecrypt（封面 pic.utukdp.cn AES 加密，宿主按规则解密），其余与 2.0.0 一致
// 黄瓜短剧 2.0.0 全面重构（基于 1.2.0 的站点结构、解析与缓存分层）
// 1.2.0 已失效三处：主域 hgdju.com 301 搬到 hgaihub.com（白名单没有）、
// 站点改 playbackShell 后 epPlaySrcs/videoSrc 为空（取流必失败）、封面域轮换。
// 2.0.0：全自动找线（永久域 + /go-home/ 同族收割 + 学到的域名，候选一律过
// 列表接口验签，持久缓存，失败换线）、播放走 GET /api/videos/:id/play 并探
// 清单重试、动态标签分类、缓存改 JSON 字符串、manifest 宽后缀通配。
// 模块 ID、分类 ID、剧集/章节 ID 格式与 1.2.0 一致，追剧记录不断。
"use strict";

var siteName = "黄瓜短剧";
var hlsScheme = "hgdju-hls://";
var userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36";
var acceptHtml = "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8";
var acceptJson = "application/json, text/plain, */*";
var maxBodyBytes = 8 << 20;
var idPattern = /^\d{1,12}$/;
var pageTimeout = 12000;

// 永久域（2026-12-13 实查：hgdju.com 已 301 到 hgaihub.com）
var permanentHosts = ["https://hgaihub.com", "https://hgdju.com"];
var homeRoute = "/go-home/";
// go-home 上出现过的跳板后缀与具体主机（随机子域无法合成，只能收割/兜底）
var seedRelayHosts = ["https://aa90.urowaour.cc", "https://j9z70.ejmwgovs.cc"];
var relaySuffixes = [".urowaour.cc", ".ejmwgovs.cc"];

var baseCacheKey = "hgdju:base";
var poolCacheKey = "hgdju:lines";
var learnedCacheKey = "hgdju:learned";
var catsCacheKey = "hgdju:cats:v200";
var baseTtlMs = 6 * 60 * 60 * 1000;
var poolTtlMs = 12 * 60 * 60 * 1000;
var learnedTtlMs = 30 * 24 * 60 * 60 * 1000;
var catsTtlMs = 12 * 60 * 60 * 1000;
var probeBudget = 8;

var cacheListMs = 4 * 60 * 1000;
var cacheDetailMs = 30 * 60 * 1000;
var cacheMediaMs = 8 * 60 * 1000;
var cacheSearchMs = 10 * 60 * 1000;

var channels = [
  { id: "home", name: "推荐" },
  { id: "hot", name: "热播榜" },
  { id: "yuanchuang", name: "原创短剧" },
  { id: "duanju", name: "AI短剧" },
  { id: "manju", name: "AI漫剧" },
  { id: "potential", name: "潜力榜" }
];

var apiChannelMap = {
  yuanchuang: "ai-yuanchuang",
  duanju: "ai-duanju",
  manju: "ai-manju"
};

var htmlChannelMap = {
  home: "/",
  hot: "/ranks/hot/",
  potential: "/ranks/potential/"
};

// 标签兜底表：在线收割失败时分类也齐全；收割到新标签自动追加，ID 保持 tag-<slug>
var FALLBACK_TAGS = [
  ["dushi", "都市"], ["gufeng", "古风"], ["qihuan", "奇幻"], ["xiandai", "现代"],
  ["zhichang", "职场"], ["nixi", "逆袭"], ["xiaoyuan", "校园"], ["lvmao", "绿帽"],
  ["shunv", "熟女"], ["muzi", "母子"], ["luanlun", "乱伦"], ["xitong", "系统"],
  ["xianxia", "仙侠"], ["fanzhuan", "反转"], ["chengzhang", "成长"], ["dananzhu", "大男主"],
  ["xingzhuan", "性转"]
];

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

function durationSeconds(label) {
  var text = textOf(label).trim();
  var match = text.match(/^(\d+):(\d{1,2})$/);
  if (match !== null) return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
  var plain = parseInt(text, 10);
  return isNaN(plain) ? 0 : plain;
}

function episodeCountOf(label) {
  var match = textOf(label).match(/(\d+)\s*集/);
  if (match !== null) return parseInt(match[1], 10) || 0;
  var plain = parseInt(textOf(label), 10);
  return isNaN(plain) ? 0 : plain;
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

function isFamilyHost(hostname) {
  if (/hgdj|hgai/.test(hostname)) return true;
  for (var i = 0; i < relaySuffixes.length; i++) {
    if (hostname.slice(-relaySuffixes[i].length) === relaySuffixes[i]) return true;
  }
  return false;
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
      if (hostname && isFamilyHost(hostname)) {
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

// /go-home/ 只收同族域名与已知跳板后缀，广告/外链不收；收进来的仍要验签。
function homeRouteLines() {
  var lines = [];
  for (var p = 0; p < permanentHosts.length; p++) {
    var permanent = permanentHosts[p];
    var html = "";
    try {
      var res = rawFetch(permanent + homeRoute, { referer: permanent + "/", timeoutMs: 8000 });
      if (res && res.status === 200 && typeof res.body === "string") html = res.body;
    } catch (error) {
      continue;
    }
    if (html === "") continue;
    var matches = html.match(/https?:\/\/[a-z0-9.-]+\.[a-z]{2,24}/gi) || [];
    for (var i = 0; i < matches.length; i++) {
      var hostname = hostnameOf(matches[i]);
      if (hostname && isFamilyHost(hostname)) {
        var url = "https://" + hostname;
        if (lines.indexOf(url) < 0) lines.push(url);
      }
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
  learnedHosts().forEach(push);
  homeRouteLines().forEach(push);
  seedRelayHosts.forEach(push);
  if (lines.length > 0) cacheSetJson(poolCacheKey, { lines: lines, at: Date.now() }, poolTtlMs);
  return lines;
}

// 列表接口验签：能返回 JSON items 的才是主站，跳转页/仿冒站过不了。
function probeLine(base, timeoutMs) {
  var started = Date.now();
  try {
    var res = rawFetch(base + "/api/videos/category/ai-duanju?page=1&size=1", {
      referer: base + "/", timeoutMs: timeoutMs || 8000, wantJson: true
    });
    if (!res || res.status !== 200 || typeof res.body !== "string") return -1;
    var parsed = JSON.parse(res.body);
    var items = parsed && parsed.data && parsed.data.items;
    if (!isArray(items) || items.length === 0) return -1;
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

// —— 站点请求（保留 1.2.0 的退避重试，外层加换线）——
var retryDelays = [600, 1500, 3000];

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
    var e2 = new Error("页面不存在");
    e2.notFound = true;
    throw e2;
  }
  if (status === 403) {
    var e3 = new Error("站点拒绝了本次访问，稍后再试");
    e3.network = true;
    e3.status = 403;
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
      if (attempt > 0) {
        try { host.sleep(retryDelays[Math.min(attempt - 1, retryDelays.length - 1)]); } catch (error) {}
      }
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
    // 这条线不行，换一条再试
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
  return data;
}

function scriptJson(html, id) {
  var pattern = new RegExp("<script[^>]*id=\"" + id + "\"[^>]*>([\\s\\S]*?)<\\/script>", "i");
  var match = String(html || "").match(pattern);
  if (match === null) return null;
  try {
    return JSON.parse(match[1]);
  } catch (error) {
    return null;
  }
}

// —— 卡片 ——

function cardOfApi(item) {
  var id = textOf(item.id).trim();
  if (!idPattern.test(id)) return null;
  var card = {
    id: id,
    title: plainOf(item.title, 120),
    cover: textOf(item.cover),
    desc: plainOf(item.description, 300),
    tags: isArray(item.tags) ? item.tags.slice(0, 8) : [],
    total: parseInt(item.episode_count, 10) || parseInt(item.total_episodes, 10) || 0,
    heat: parseInt(item.hot, 10) || 0,
    onlineDate: dateOf(item.created_at)
  };
  if (card.title === "") card.title = siteName + " " + id;
  return card;
}

function cardOfHtml(base, chunk, id) {
  var titleMatch = chunk.match(/data-track-title="([^"]*)"/);
  var coverMatch = chunk.match(/data-src="([^"]+)"/) || chunk.match(/<img[^>]+src="([^"]+)"/);
  var descMatch = chunk.match(/hg-drama-card__desc"[^>]*>([\s\S]*?)<\/p>/);
  var epMatch = chunk.match(/data-ep-base="([^"]*)"/) || chunk.match(/hg-drama-card__episode"[^>]*>([\s\S]*?)<\/span>/);
  var card = {
    id: id,
    title: plainOf(titleMatch === null ? "" : titleMatch[1], 120),
    cover: coverMatch === null ? "" : absolute(base, coverMatch[1]),
    desc: descMatch === null ? "" : plainOf(descMatch[1], 300),
    tags: [],
    total: epMatch === null ? 0 : episodeCountOf(epMatch[1]),
    heat: 0,
    onlineDate: ""
  };
  if (card.title === "") {
    var fallback = chunk.match(/hg-drama-card__title"[^>]*>[\s\S]*?>([^<]{1,120})</);
    card.title = fallback === null ? siteName + " " + id : plainOf(fallback[1], 120);
  }
  return card;
}

function cardsFromHtml(base, html) {
  var out = [];
  var seen = {};
  var text = String(html || "");
  var pattern = /<div class="hg-drama-card"[^>]*data-track-id="(\d{1,12})"[^>]*>/g;
  var marks = [];
  var match = null;
  while ((match = pattern.exec(text)) !== null) {
    marks.push({ id: match[1], start: match.index });
  }
  if (marks.length === 0) return rankCardsFromHtml(base, text);
  for (var i = 0; i < marks.length; i++) {
    var end = i + 1 < marks.length ? marks[i + 1].start : text.length;
    var chunk = text.slice(marks[i].start, end);
    if (!/hg-drama-card__title|data-track-title/.test(chunk)) continue;
    if (seen[marks[i].id] === true) continue;
    var card = cardOfHtml(base, chunk, marks[i].id);
    if (card.title === "") continue;
    seen[marks[i].id] = true;
    out.push(card);
  }
  return out;
}

// 榜单页是另一套标记（hg-rank-item），1.2.0 的卡片正则在榜单页解析出 0 条
function rankCardsFromHtml(base, text) {
  var out = [];
  var seen = {};
  var pattern = /<div class="hg-rank-item"[^>]*data-track-id="(\d{1,12})"[^>]*>/g;
  var marks = [];
  var match = null;
  while ((match = pattern.exec(text)) !== null) {
    marks.push({ id: match[1], start: match.index });
  }
  for (var i = 0; i < marks.length; i++) {
    var end = i + 1 < marks.length ? marks[i + 1].start : text.length;
    var chunk = text.slice(marks[i].start, end);
    if (seen[marks[i].id] === true) continue;
    var titleMatch = chunk.match(/data-track-title="([^"]*)"/);
    var coverMatch = chunk.match(/data-src="([^"]+)"/);
    var descMatch = chunk.match(/hg-rank-item__desc"[^>]*>([\s\S]*?)<\/p>/);
    var heatMatch = chunk.match(/hg-rank-item__heat-value"[^>]*>([\d,]+)</);
    var title = plainOf(titleMatch === null ? "" : titleMatch[1], 120);
    if (title === "") continue;
    seen[marks[i].id] = true;
    out.push({
      id: marks[i].id,
      title: title,
      cover: coverMatch === null ? "" : absolute(base, coverMatch[1]),
      desc: descMatch === null ? "" : plainOf(descMatch[1], 300),
      tags: [],
      total: 0,
      heat: heatMatch === null ? 0 : parseInt(heatMatch[1].replace(/,/g, ""), 10) || 0,
      onlineDate: ""
    });
  }
  return out;
}

function dramaOf(card) {
  var total = card.total > 0 ? card.total : 1;
  var drama = {
    id: host.dramaId(card.id),
    source: host.source,
    sourceId: card.id,
    title: card.title,
    name: card.title,
    cover: card.cover,
    coverUrl: card.cover,
    tags: isArray(card.tags) ? card.tags.slice(0) : [],
    categoryName: "短剧",
    channelName: siteName,
    totalEpisode: String(total),
    episodeCount: total,
    releaseStatus: "ongoing"
  };
  if (card.desc !== "") {
    drama.desc = card.desc;
    drama.intro = card.desc;
  }
  if (card.total > 0) drama.remark = "更新至 " + card.total + " 集";
  if (card.heat > 0) drama.hot = card.heat;
  if (card.onlineDate !== "") drama.onlineDate = card.onlineDate;
  return drama;
}

// —— 列表 ——

function apiList(channelId, pageNumber) {
  var apiChannel = apiChannelMap[channelId];
  var data = fetchJson("/api/videos/category/" + apiChannel + "?page=" + pageNumber + "&size=24", pageTimeout);
  var payload = data && data.data ? data.data : null;
  if (payload === null || !isArray(payload.items)) return { items: [], hasMore: false };
  var items = [];
  for (var i = 0; i < payload.items.length; i++) {
    var card = cardOfApi(payload.items[i]);
    if (card !== null) items.push(dramaOf(card));
  }
  var pages = payload.pagination && typeof payload.pagination === "object" ? parseInt(payload.pagination.pages, 10) : 0;
  return { items: items, hasMore: pages > 0 ? pageNumber < pages : items.length >= 20 };
}

function htmlList(path) {
  var base = currentBase();
  var html = fetchPage(path, pageTimeout, false);
  var cards = cardsFromHtml(base, html);
  var items = [];
  for (var i = 0; i < cards.length; i++) items.push(dramaOf(cards[i]));
  return { items: items, hasMore: false };
}

function dynamicCats() {
  var cached = cacheGetJson(catsCacheKey);
  if (cached && isArray(cached.cats) && cached.cats.length > 0 &&
      Date.now() - Number(cached.at || 0) < catsTtlMs) {
    return cached.cats;
  }
  var tags = [];
  var seen = {};
  var addTag = function (slug, name) {
    if (!/^[a-z0-9][a-z0-9-]{0,40}$/.test(slug) || seen[slug]) return;
    seen[slug] = true;
    tags.push({ id: "tag-" + slug, name: name || slug });
  };
  try {
    var html = fetchPage("/", pageTimeout, false);
    var re = /href="\/tag\/([a-z0-9][a-z0-9-]*)\/"[^>]*>([^<]{1,20})</g;
    var m;
    while ((m = re.exec(html)) !== null) addTag(m[1], plainOf(m[2], 20));
  } catch (error) {}
  for (var i = 0; i < FALLBACK_TAGS.length; i++) addTag(FALLBACK_TAGS[i][0], FALLBACK_TAGS[i][1]);
  var cats = channels.concat(tags);
  cacheSetJson(catsCacheKey, { cats: cats, at: Date.now() }, catsTtlMs);
  return cats;
}

function normalizeChannel(category) {
  var value = typeof category === "string" ? category.trim() : "";
  if (value === "") return "home";
  for (var i = 0; i < channels.length; i++) {
    if (channels[i].id === value) return value;
  }
  if (/^tag-[a-z0-9][a-z0-9-]{0,40}$/.test(value)) return value;
  return "home";
}

function catalogPage(number, category) {
  var channelId = normalizeChannel(category);
  var pageNumber = typeof number === "number" && number > 0 ? Math.floor(number) : 1;
  var cacheKey = "hgdju:list:" + channelId + ":" + pageNumber;
  var cached = cacheGetJson(cacheKey);
  if (cached && isArray(cached.items) && cached.items.length > 0) return cached;
  var result = null;
  try {
    if (apiChannelMap[channelId] !== undefined) {
      result = apiList(channelId, pageNumber);
    } else if (channelId.indexOf("tag-") === 0) {
      result = pageNumber > 1 ? { items: [], hasMore: false } : htmlList("/tag/" + channelId.slice(4) + "/");
    } else {
      result = pageNumber > 1 ? { items: [], hasMore: false } : htmlList(htmlChannelMap[channelId]);
    }
  } catch (error) {
    if (pageNumber > 1) return { items: [], hasMore: false };
    throw error;
  }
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
  if (/^tag-[a-z0-9][a-z0-9-]{0,40}$/.test(value)) return true;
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
  if (pageNumber > 1) return { items: [], hasMore: false };
  var cacheKey = "hgdju:search:" + keyword;
  var cached = cacheGetJson(cacheKey);
  if (cached && isArray(cached.items)) return cached;
  var base = currentBase();
  var html = fetchPage("/search/video/" + encodeURIComponent(keyword) + "/", pageTimeout, false);
  var cards = cardsFromHtml(base, html);
  var items = [];
  for (var i = 0; i < cards.length; i++) items.push(dramaOf(cards[i]));
  var result = { items: items, hasMore: false };
  if (items.length > 0) cacheSetJson(cacheKey, result, cacheSearchMs);
  return result;
}

function titlePool() {
  var pool = [];
  var seen = {};
  var keys = ["hgdju:list:home:1", "hgdju:list:hot:1", "hgdju:list:yuanchuang:1", "hgdju:list:duanju:1", "hgdju:list:manju:1"];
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
  var out = [];
  var pool = titlePool();
  for (var i = 0; i < pool.length && out.length < 10; i++) {
    if (pool[i].toLowerCase().indexOf(keyword.toLowerCase()) >= 0) out.push({ text: pool[i] });
  }
  if (out.length === 0 && keyword.length >= 2) {
    try {
      var result = search(1, keyword);
      for (var k = 0; k < result.items.length && out.length < 10; k++) {
        out.push({ text: result.items[k].title });
      }
    } catch (error) {}
  }
  return out;
}

// —— 详情 / 播放 ——

function videoPath(idNumber, episode) {
  if (episode > 1) return "/video/" + idNumber + "/ep-" + episode + "/";
  return "/video/" + idNumber + "/";
}

function loadVideoData(idNumber, episode) {
  var base = currentBase();
  var html = fetchPage(videoPath(idNumber, episode), pageTimeout, false);
  var data = scriptJson(html, "videoInitialData");
  if (data === null || typeof data !== "object") {
    throw new Error("这一集的数据解析不出来，稍后再试");
  }
  // 老标题可能仍内嵌地址，顺手缓存（新标题走播放接口）
  var sources = data.epPlaySrcs !== null && typeof data.epPlaySrcs === "object" ? data.epPlaySrcs : {};
  var now = Date.now();
  for (var key in sources) {
    if (!Object.prototype.hasOwnProperty.call(sources, key)) continue;
    var number = parseInt(key, 10);
    var url = textOf(sources[key]);
    if (!(number > 0) || !/^https?:\/\//.test(url)) continue;
    cacheSetJson("hgdju:media:" + idNumber + ":" + number, { url: url, at: now }, cacheMediaMs);
  }
  var single = textOf(data.videoSrc);
  if (/^https?:\/\//.test(single) && !sources[String(episode)]) {
    cacheSetJson("hgdju:media:" + idNumber + ":" + episode, { url: single, at: now }, cacheMediaMs);
  }
  data.__base = base;
  return data;
}

function entryOf(idNumber, data) {
  var durations = data.episodeDurationLabels !== null && typeof data.episodeDurationLabels === "object" ? data.episodeDurationLabels : {};
  var sources = data.epPlaySrcs !== null && typeof data.epPlaySrcs === "object" ? data.epPlaySrcs : {};
  var maxNumber = parseInt(data.ep, 10) || 0;
  var key;
  for (key in durations) {
    if (Object.prototype.hasOwnProperty.call(durations, key)) {
      var d = parseInt(key, 10);
      if (d > maxNumber) maxNumber = d;
    }
  }
  for (key in sources) {
    if (Object.prototype.hasOwnProperty.call(sources, key)) {
      var s = parseInt(key, 10);
      if (s > maxNumber) maxNumber = s;
    }
  }
  if (maxNumber <= 0) maxNumber = 1;
  if (maxNumber > 500) maxNumber = 500;
  var episodes = [];
  for (var n = 1; n <= maxNumber; n++) {
    episodes.push({
      number: n,
      title: "第 " + n + " 集",
      duration: durationSeconds(durations[String(n)]),
      trailer: false,
      playable: true
    });
  }
  var tags = isArray(data.tags) ? data.tags.slice(0, 10) : [];
  var breadcrumb = isArray(data.breadcrumb) ? data.breadcrumb : [];
  var channel = breadcrumb.length > 0 ? plainOf(breadcrumb[0].name, 30) : "";
  var entry = {
    id: idNumber,
    title: plainOf(data.title, 120),
    intro: plainOf(data.description, 900),
    cover: absolute(data.__base || permanentHosts[0], data.coverSrc),
    channel: channel,
    tags: tags,
    views: parseInt(data.views, 10) || 0,
    publishedAt: dateOf(data.time),
    total: maxNumber,
    episodes: episodes
  };
  if (entry.title === "") entry.title = siteName + " " + idNumber;
  return entry;
}

function detailEntry(idNumber) {
  var cacheKey = "hgdju:detail:" + idNumber;
  var cached = cacheGetJson(cacheKey);
  if (cached && textOf(cached.title) !== "" && isArray(cached.episodes)) return cached;
  var data = null;
  try {
    data = loadVideoData(idNumber, 1);
  } catch (error) {
    if (error.notFound) throw new Error("没找到这部剧，可能已经下架");
    throw new Error("站点这会儿有点堵，稍后重试一下");
  }
  var entry = entryOf(idNumber, data);
  cacheSetJson(cacheKey, entry, cacheDetailMs);
  return entry;
}

function buildDrama(entry) {
  var total = entry.total > 0 ? entry.total : 1;
  var drama = {
    id: host.dramaId(entry.id),
    source: host.source,
    sourceId: entry.id,
    title: entry.title,
    name: entry.title,
    cover: entry.cover,
    coverUrl: entry.cover,
    tags: entry.tags.slice(0),
    categoryName: entry.channel === "" ? "短剧" : entry.channel,
    channelName: siteName,
    totalEpisode: String(total),
    episodeCount: total,
    releaseStatus: "ongoing",
    remark: "更新至 " + total + " 集"
  };
  if (entry.intro !== "") {
    drama.desc = entry.intro;
    drama.intro = entry.intro;
  }
  if (entry.views > 0) drama.hot = entry.views;
  if (entry.publishedAt !== "") drama.onlineDate = entry.publishedAt;
  return drama;
}

function buildChapter(entry, episode) {
  var dramaId = host.dramaId(entry.id);
  var title = episode.title === "" ? "第 " + episode.number + " 集" : episode.title;
  var chapter = {
    id: host.chapterId(dramaId, String(episode.number)),
    source: host.source,
    title: title,
    videoUrl: hlsScheme + entry.id + "/" + episode.number,
    currentEpisode: episode.number,
    mediaType: "video"
  };
  if (episode.duration > 0) chapter.durationMs = episode.duration * 1000;
  return chapter;
}

function detail(sourceId) {
  var idNumber = textOf(sourceId).trim();
  if (!idPattern.test(idNumber)) {
    var segments = idNumber.split(":");
    idNumber = textOf(segments[segments.length - 1]).trim();
  }
  if (!idPattern.test(idNumber)) throw new Error("片源标识无效，请刷新后重试");
  var entry = detailEntry(idNumber);
  var chapters = [];
  for (var i = 0; i < entry.episodes.length; i++) {
    chapters.push(buildChapter(entry, entry.episodes[i]));
  }
  if (chapters.length === 0) {
    chapters.push(buildChapter(entry, { number: 1, title: "", duration: 0, trailer: false, playable: true }));
  }
  return { drama: buildDrama(entry), chapters: chapters };
}

function parseTarget(task) {
  var chapter = task.chapter || {};
  var idNumber = "";
  var number = 0;
  var videoUrl = textOf(chapter.videoUrl);
  if (videoUrl.indexOf(hlsScheme) === 0) {
    var parts = videoUrl.slice(hlsScheme.length).split("/");
    idNumber = textOf(parts[0]).trim();
    number = parseInt(parts[1], 10);
  }
  if (!idPattern.test(idNumber)) {
    var dramaId = textOf(task.dramaId).trim();
    var segments = dramaId.split(":");
    idNumber = textOf(segments[segments.length - 1]).trim();
  }
  if (!(number > 0)) number = parseInt(chapter.currentEpisode, 10);
  if (!(number > 0)) number = 1;
  return { id: idNumber, number: number };
}

// 播放接口：GET /api/videos/:id/play?ep=N（playbackShell 时代的正式取流口）
function requestPlayUrl(idNumber, number) {
  var data = fetchJson("/api/videos/" + idNumber + "/play?ep=" + number + "&page_texts=0", pageTimeout);
  var payload = data && data.data ? data.data : null;
  var url = payload ? textOf(payload.video_url || payload.videoUrl || payload.src || "") : "";
  if (!/^https?:\/\//.test(url)) {
    throw new Error("这一集没有可用的播放地址");
  }
  return url;
}

function probeManifest(url, base) {
  var isHls = /\.m3u8(\?|$)/i.test(url);
  try {
    var headers = { "User-Agent": userAgent, Referer: base + "/" };
    if (!isHls) headers.Range = "bytes=0-0";
    var res = host.fetch({ method: "GET", url: url, headers: headers, timeoutMs: 14000, direct: true, followRedirects: true });
    if (!res) return { ok: false, code: 0 };
    if (!isHls) return { ok: res.status === 200 || res.status === 206, code: res.status };
    if (res.status !== 200) return { ok: false, code: res.status };
    var body = textOf(res.body);
    return { ok: body.indexOf("#EXTM3U") >= 0 || body.indexOf("#EXTINF") >= 0, code: res.status };
  } catch (error) {
    return { ok: false, code: 0 };
  }
}

function mediaUrlOf(idNumber, number) {
  var cacheKey = "hgdju:media:" + idNumber + ":" + number;
  var cached = cacheGetJson(cacheKey);
  if (cached && /^https?:\/\//.test(textOf(cached.url))) return textOf(cached.url);
  var url = "";
  try {
    url = requestPlayUrl(idNumber, number);
  } catch (error) {
    // 接口抽风时退回页面内嵌地址（老标题）
    var data = loadVideoData(idNumber, number);
    var again = cacheGetJson(cacheKey);
    if (again && /^https?:\/\//.test(textOf(again.url))) return textOf(again.url);
    var single = textOf(data.videoSrc);
    if (/^https?:\/\//.test(single)) url = single;
    else throw error;
  }
  cacheSetJson(cacheKey, { url: url, at: Date.now() }, cacheMediaMs);
  return url;
}

function resolveMedia(task) {
  var payload = task === null || task === undefined ? {} : task;
  var target = parseTarget(payload);
  if (!idPattern.test(target.id)) throw new Error("片源标识无效，请刷新后重试");
  var base = currentBase();
  var url = mediaUrlOf(target.id, target.number);
  if (/\.(m3u8|mp4)(\?|$)/i.test(url)) {
    var pr = probeManifest(url, base);
    if (!pr.ok && (pr.code === 403 || pr.code === 429 || pr.code === 0 || pr.code === 404)) {
      // 签名过期或 CDN 限流：清缓存重新取一次
      cacheSetJson("hgdju:media:" + target.id + ":" + target.number, { url: "", at: 0 }, 1000);
      try {
        var fresh = requestPlayUrl(target.id, target.number);
        if (fresh !== url) {
          var pr2 = probeManifest(fresh, base);
          if (pr2.ok) {
            url = fresh;
            pr = pr2;
            cacheSetJson("hgdju:media:" + target.id + ":" + target.number, { url: url, at: Date.now() }, cacheMediaMs);
          }
        }
      } catch (error) {}
    }
    if (!pr.ok) {
      if (pr.code === 403 || pr.code === 429) throw new Error("黄瓜短剧 取流被 CDN 限流，请稍后再试");
      if (pr.code === 404) throw new Error("黄瓜短剧 该集源文件缺失（原站文件已失效）");
      throw new Error("黄瓜短剧 取流失败（清单无响应）");
    }
  }
  var chapter = payload.chapter || {};
  var kind = /\.m3u8(\?|$)/i.test(url) ? "hls" : "mp4";
  var media = {
    id: host.chapterId(host.dramaId(target.id), String(target.number)),
    episode: target.number,
    url: url,
    referer: base + videoPath(target.id, target.number),
    kind: kind,
    headers: { "User-Agent": userAgent, Referer: base + "/" },
    variants: [{ id: host.chapterId(host.dramaId(target.id), String(target.number)), url: url, referer: base + "/", kind: kind, quality: 0 }]
  };
  if (chapter.durationMs > 0) media.durationMs = chapter.durationMs;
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
  var idNumber = textOf(id || (drama && drama.sourceId)).trim();
  if (!idPattern.test(idNumber)) throw new Error("片源标识无效");
  return detailEntry(idNumber).cover;
}

function needsExtraMetadata(drama) {
  if (drama === null || typeof drama !== "object") return false;
  return !drama.intro || !drama.onlineDate;
}

function extraMetadata(drama, id) {
  var idNumber = textOf(id || (drama && drama.sourceId)).trim();
  if (!idPattern.test(idNumber)) return null;
  try {
    var entry = detailEntry(idNumber);
    var patch = { id: host.dramaId(entry.id), sourceId: entry.id, source: host.source };
    if (entry.intro !== "") {
      patch.desc = entry.intro;
      patch.intro = entry.intro;
    }
    if (entry.publishedAt !== "") patch.onlineDate = entry.publishedAt;
    if (entry.cover !== "") {
      patch.cover = entry.cover;
      patch.coverUrl = entry.cover;
    }
    if (entry.tags.length > 0) patch.tags = entry.tags.slice(0);
    if (entry.total > 0) {
      patch.totalEpisode = String(entry.total);
      patch.episodeCount = entry.total;
      patch.remark = "更新至 " + entry.total + " 集";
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


// 2.0.2 封面修复：封面 pic.utukdp.cn 已变 AES 加密字节，按小果2.0.7契约 api2 + capabilities 声明
// coverDecrypt，宿主调用 JS 导出的 coverDecrypt(address) 取 AES-CBC 规则后自行解密；明文/未知地址返回 null。
function coverDecrypt(address) {
  const text = typeof address === "string" ? address.trim() : "";
  if (text === "") return null;
  const normalized = text.startsWith("//") ? "https:" + text : text;
  if (!/^https?:\/\//i.test(normalized)) return null;
  if (normalized.toLowerCase().indexOf("utukdp.cn") === -1) return null;
  return {
    type: "aes-cbc",
    key: "66356439363564663735333336323730",
    iv: "39376236303339346162633266626531",
    padding: "pkcs7"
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
  coverDecrypt: coverDecrypt,
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata,
  catalogState: catalogState,
  restoreCatalogState: restoreCatalogState,
  lines: lines
};
