"use strict";

// 黄瓜短剧 源插件（2026-11-28 按现站重写；2026-12-04 域名迁移修复）
// 站点：https://hgaihub.com（原 hgdju.com 已 301 跳轉至此）
// 数据：现站是传统模板页。列表靠解析 .hg-drama-card 卡片；详情页内嵌
// <script id="videoInitialData"> JSON（集数/时长/标签/简介都在里面）。
// 播放：旧站分集页 JSON 直接给出签名 m3u8（约 1 小时有效期）；新站
// SSR 的 videoSrc/epPlaySrcs 为空，改由公开接口
// GET /api/videos/<id>/play?ep=<n>&page_texts=0 回 data.video_url。
// resolveMedia 时现攞现用。分段是 AES-128 HLS，key 是绝对 URL。

var siteBase = "https://hgaihub.com";
var hlsScheme = "hgdju-hls://";
var userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36";
var acceptHtml = "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8";
var maxBodyBytes = 3 * 1024 * 1024;
var idPattern = /^[0-9]{1,12}$/;

var cacheListMs = 4 * 60 * 1000;
var cacheDetailMs = 25 * 60 * 1000;
var cacheMediaMs = 3 * 60 * 1000;
var cacheHomeMs = 10 * 60 * 1000;

// kind: home/rank/recommend 单页；channel 有 latest/hot/original/random 面板；
// plain 一般分頁列表（newest/tag/topic）。
var channels = [
  { id: "home", name: "推荐", kind: "home" },
  { id: "hot", name: "热播榜", kind: "rank", path: "/ranks/hot/" },
  { id: "new", name: "最新上架", kind: "plain", path: "/newest/" },
  { id: "recommend", name: "热门推荐", kind: "recommend", path: "/recommend" },
  { id: "yuanchuang", name: "黄瓜原创", kind: "channel", path: "/ai-yuanchuang/" },
  { id: "aiduanju", name: "短剧", kind: "channel", path: "/ai-duanju/" },
  { id: "manju", name: "漫剧", kind: "channel", path: "/ai-manju/" },
  { id: "mogai", name: "AI魔改", kind: "plain", path: "/tag/mogai/", pagePrefix: "page/" },
  { id: "topic-hot-aiduanju", name: "高分力作精选AI剧场", kind: "plain", path: "/topics/hot-aiduanju/" },
  { id: "topic-campus-youth", name: "校园禁忌青春剧场", kind: "plain", path: "/topics/campus-youth/" },
  { id: "topic-ethics-emotion", name: "禁忌伦理情感剧场", kind: "plain", path: "/topics/ethics-emotion/" },
  { id: "topic-suspense-thriller", name: "诡夜惊魂AI剧集", kind: "plain", path: "/topics/suspense-thriller/" },
  { id: "topic-xianxia-fantasy", name: "仙侠奇缘幻境剧场", kind: "plain", path: "/topics/xianxia-fantasy/" },
  { id: "topic-women-romance", name: "百合禁忌情感剧场", kind: "plain", path: "/topics/women-romance/" },
  { id: "topic-apocalypse-rebirth", name: "末世觉醒重生剧场", kind: "plain", path: "/topics/apocalypse-rebirth/" },
  { id: "topic-historical-time-travel", name: "古风穿越情缘剧场", kind: "plain", path: "/topics/historical-time-travel/" },
  { id: "topic-rural-emotion", name: "乡野禁忌情感剧场", kind: "plain", path: "/topics/rural-emotion/" }
];

var panelSorts = ["hot", "original", "random"];

// —— 基础工具 ——

function cacheGet(key) {
  try {
    return host.cacheGet(key);
  } catch (error) {
    return null;
  }
}

function cacheSet(key, value, ttl) {
  try {
    host.cacheSet(key, value, ttl);
  } catch (error) {}
}

function isArray(value) {
  return Object.prototype.toString.call(value) === "[object Array]";
}

function textOf(value) {
  if (value === null || value === undefined) {
    return "";
  }
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return "";
}

function unescapeHtml(text) {
  return String(text || "")
    .replace(/&#x([0-9a-fA-F]+);/g, function (_, hex) {
      return String.fromCharCode(parseInt(hex, 16));
    })
    .replace(/&#(\d+);/g, function (_, dec) {
      return String.fromCharCode(parseInt(dec, 10));
    })
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

function stripTags(html) {
  return unescapeHtml(String(html || "").replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();
}

function firstLine(value, max) {
  var text = textOf(value).replace(/\s+/g, " ").trim();
  if (max > 0 && text.length > max) {
    text = text.slice(0, max) + "…";
  }
  return text;
}

function dateOf(value) {
  var text = textOf(value).trim();
  var match = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match === null ? "" : match[1] + "-" + match[2] + "-" + match[3];
}

function heatOf(value) {
  var text = textOf(value).trim().toLowerCase();
  var match = text.match(/^([\d.]+)\s*([w万])?$/);
  if (match === null) {
    return 0;
  }
  var num = parseFloat(match[1]);
  if (isNaN(num)) {
    return 0;
  }
  return Math.round(match[2] ? num * 10000 : num);
}

// —— 站点请求 ——

function sendPage(path, timeoutMs) {
  var address = /^https?:\/\//.test(path) ? path : siteBase + path;
  var response = host.fetch({
    method: "GET",
    url: address,
    headers: {
      "User-Agent": userAgent,
      Accept: acceptHtml,
      "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.6",
      Referer: siteBase + "/"
    },
    followRedirects: true,
    anyStatus: true,
    limit: maxBodyBytes,
    timeoutMs: timeoutMs || 22000
  });
  if (response === null || response === undefined) {
    throw new Error("站点没有响应");
  }
  var status = typeof response.status === "number" ? response.status : 0;
  var body = typeof response.body === "string" ? response.body : String(response.body || "");
  if (status === 404) {
    throw new Error("页面不存在");
  }
  if (status === 403) {
    throw new Error("站点拒绝了本次访问，稍后再试");
  }
  if (status !== 200) {
    throw new Error("站点返回 HTTP " + status);
  }
  if (body.indexOf("<title>") < 0) {
    throw new Error("站点返回的内容不是有效页面");
  }
  return body;
}

function pageWithRetry(path, tries, timeoutMs) {
  var lastError = null;
  var total = typeof tries === "number" && tries > 0 ? tries : 3;
  for (var attempt = 0; attempt < total; attempt++) {
    if (attempt > 0) {
      try {
        host.sleep(attempt * 400);
      } catch (error) {}
    }
    try {
      return sendPage(path, attempt === 0 ? timeoutMs : (timeoutMs || 22000) - 4000);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError === null ? new Error("站点没有响应") : lastError;
}

// 页首有搜寻建议面板（含卡），列表解析由 <main 开始，避免混入。
function mainSlice(html) {
  var text = String(html || "");
  var at = text.indexOf("<main");
  return at >= 0 ? text.slice(at) : text;
}

// —— 卡片解析 ——

function episodeBadgeOf(chunk) {
  var match = chunk.match(/data-ep-base="([^"]+)"/);
  var badge = match === null ? "" : unescapeHtml(match[1]).trim();
  var parsed = badge.match(/^(更新至|全)(\d+)集$/);
  if (parsed !== null) {
    return { remark: badge, total: parseInt(parsed[2], 10) || 0, finished: parsed[1] === "全" };
  }
  if (badge === "全集") {
    return { remark: badge, total: 0, finished: true };
  }
  return { remark: badge, total: 0, finished: false };
}

function cardFromChunk(chunk) {
  var idMatch = chunk.match(/href="\/video\/(\d+)\/"/);
  if (idMatch === null) {
    return null;
  }
  var id = idMatch[1];
  var title = "";
  var titleMatch = chunk.match(/hg-drama-card__title[^>]*>\s*<a[^>]*>([\s\S]*?)<\/a>/);
  if (titleMatch !== null) {
    title = stripTags(titleMatch[1].replace(/<span class="sr-only">[\s\S]*?<\/span>/g, ""));
  }
  if (title === "") {
    var altMatch = chunk.match(/<img[^>]*alt="([^"]*)"/);
    title = altMatch === null ? "" : unescapeHtml(altMatch[1]).trim();
  }
  if (title === "") {
    return null;
  }
  var coverMatch = chunk.match(/<img[^>]*data-src="(https?:\/\/[^"]+)"/);
  var cover = coverMatch === null ? "" : unescapeHtml(coverMatch[1]);
  var descMatch = chunk.match(/hg-drama-card__desc[^>]*>([\s\S]*?)<\/p>/);
  var desc = descMatch === null ? "" : firstLine(stripTags(descMatch[1]), 400);
  var typeMatch = chunk.match(/data-track-type-name="([^"]*)"/);
  var typeName = typeMatch === null ? "" : unescapeHtml(typeMatch[1]).trim();
  var badge = episodeBadgeOf(chunk);
  var tags = [];
  var tagPattern = /<a class="hg-tag"[^>]*>([\s\S]*?)<\/a>/g;
  var tagMatch = null;
  while ((tagMatch = tagPattern.exec(chunk)) !== null && tags.length < 6) {
    var tagName = stripTags(tagMatch[1].replace(/<span class="sr-only">[\s\S]*?<\/span>/g, ""));
    if (tagName !== "" && tags.indexOf(tagName) < 0) {
      tags.push(tagName);
    }
  }
  var drama = {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: firstLine(title, 120),
    name: firstLine(title, 120),
    cover: cover,
    coverUrl: cover,
    tags: tags,
    categoryName: typeName === "" ? "短剧" : typeName,
    channelName: "黄瓜短剧",
    totalEpisode: badge.total > 0 ? String(badge.total) : "1",
    episodeCount: badge.total > 0 ? badge.total : 1,
    releaseStatus: badge.finished ? "finished" : "ongoing"
  };
  if (desc !== "") {
    drama.desc = desc;
    drama.intro = desc;
  }
  if (badge.remark !== "") {
    drama.remark = badge.remark;
  }
  return drama;
}

function cardsFromHtml(html, exclude) {
  var out = [];
  var parts = String(html || "").split("<div class=\"hg-drama-card\"");
  for (var i = 1; i < parts.length; i++) {
    var drama = cardFromChunk(parts[i]);
    if (drama === null) {
      continue;
    }
    if (exclude && exclude[drama.sourceId] === true) {
      continue;
    }
    if (exclude) {
      exclude[drama.sourceId] = true;
    }
    out.push(drama);
  }
  return out;
}

function rankItemsFromHtml(html) {
  var out = [];
  var parts = String(html || "").split("<div class=\"hg-rank-item\"");
  for (var i = 1; i < parts.length; i++) {
    var chunk = parts[i];
    var idMatch = chunk.match(/data-track-id="(\d+)"/) || chunk.match(/href="\/video\/(\d+)\/"/);
    if (idMatch === null) {
      continue;
    }
    var id = idMatch[1];
    var titleMatch = chunk.match(/data-track-title="([^"]*)"/);
    var title = titleMatch === null ? "" : unescapeHtml(titleMatch[1]).trim();
    if (title === "") {
      var anchor = chunk.match(/hg-rank-item__title[^>]*>\s*<a[^>]*>([\s\S]*?)<\/a>/);
      title = anchor === null ? "" : stripTags(anchor[1]);
    }
    if (title === "") {
      continue;
    }
    var coverMatch = chunk.match(/<img[^>]*data-src="(https?:\/\/[^"]+)"/);
    var cover = coverMatch === null ? "" : unescapeHtml(coverMatch[1]);
    var descMatch = chunk.match(/hg-rank-item__desc[^>]*>([\s\S]*?)<\/p>/);
    var desc = descMatch === null ? "" : firstLine(stripTags(descMatch[1]), 400);
    var typeMatch = chunk.match(/data-track-type-name="([^"]*)"/);
    var typeName = typeMatch === null ? "" : unescapeHtml(typeMatch[1]).trim();
    var tags = [];
    var tagPattern = /<a href="\/tag\/[^"]*"[^>]*>([^<]*)<\/a>/g;
    var tagMatch = null;
    while ((tagMatch = tagPattern.exec(chunk)) !== null && tags.length < 6) {
      var tagName = stripTags(tagMatch[1]);
      if (tagName !== "" && tags.indexOf(tagName) < 0) {
        tags.push(tagName);
      }
    }
    var drama = {
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: firstLine(title, 120),
      name: firstLine(title, 120),
      cover: cover,
      coverUrl: cover,
      tags: tags,
      categoryName: typeName === "" ? "短剧" : typeName,
      channelName: "黄瓜短剧",
      totalEpisode: "1",
      episodeCount: 1,
      releaseStatus: "ongoing"
    };
    if (desc !== "") {
      drama.desc = desc;
      drama.intro = desc;
    }
    out.push(drama);
  }
  return out;
}

// —— 面板 / 分頁 ——

function panelSlice(html, panel) {
  var text = String(html || "");
  var gridPattern = /<div class="hg-card-grid[^>]*data-channel-panel="([a-z]+)"[^>]*>/g;
  var starts = [];
  var match = null;
  while ((match = gridPattern.exec(text)) !== null) {
    starts.push({ panel: match[1], at: match.index });
  }
  for (var i = 0; i < starts.length; i++) {
    if (starts[i].panel === panel) {
      var end = i + 1 < starts.length ? starts[i + 1].at : text.length;
      return text.slice(starts[i].at, end);
    }
  }
  return "";
}

function pagerPagesOf(html) {
  var match = String(html || "").match(/data-pages="(\d+)"/);
  if (match === null) {
    return 0;
  }
  var pages = parseInt(match[1], 10);
  return isNaN(pages) ? 0 : pages;
}

function channelOf(category) {
  var value = typeof category === "string" ? category.trim() : "";
  for (var i = 0; i < channels.length; i++) {
    if (channels[i].id === value) {
      return channels[i];
    }
  }
  return channels[0];
}

function listRoute(channel, pageNumber) {
  if (pageNumber <= 1) {
    return channel.path;
  }
  return channel.path + (channel.pagePrefix || "") + pageNumber + "/";
}

function homeCards() {
  var cached = cacheGet("home:cards");
  if (cached !== null && typeof cached === "object" && isArray(cached.items)) {
    return cached;
  }
  var html = pageWithRetry("/", 3, 24000);
  var items = cardsFromHtml(mainSlice(html), {});
  var result = { items: items, hasMore: false };
  if (items.length > 0) {
    cacheSet("home:cards", result, cacheHomeMs);
  }
  return result;
}

function catalogPage(number, category, filters) {
  var channel = channelOf(category);
  var pageNumber = typeof number === "number" && number > 0 ? Math.floor(number) : 1;
  var sort = "";
  if (filters !== null && typeof filters === "object" && typeof filters.sort === "string") {
    sort = filters.sort;
  }
  if (channel.kind === "home") {
    if (pageNumber > 1) {
      return { items: [], hasMore: false };
    }
    return homeCards();
  }
  if (channel.kind === "rank") {
    if (pageNumber > 1) {
      return { items: [], hasMore: false };
    }
    var rankHtml = pageWithRetry(channel.path, 3, 22000);
    return { items: rankItemsFromHtml(mainSlice(rankHtml)), hasMore: false };
  }
  if (channel.kind === "recommend") {
    if (pageNumber > 1) {
      return { items: [], hasMore: false };
    }
    var recHtml = pageWithRetry(channel.path, 3, 22000);
    return { items: cardsFromHtml(mainSlice(recHtml), {}), hasMore: false };
  }
  var usePanel = channel.kind === "channel" && panelSorts.indexOf(sort) >= 0 ? sort : "latest";
  if (usePanel !== "latest" && pageNumber > 1) {
    // 非 latest 面板唔跟 URL 分頁（靜態展示），只出第一頁。
    return { items: [], hasMore: false };
  }
  var cacheKey = "list:" + channel.id + ":" + usePanel + ":" + pageNumber;
  var cached = cacheGet(cacheKey);
  if (cached !== null && typeof cached === "object" && isArray(cached.items)) {
    return cached;
  }
  var html = null;
  try {
    html = pageWithRetry(listRoute(channel, pageNumber), 3, 22000);
  } catch (error) {
    if (pageNumber > 1) {
      return { items: [], hasMore: false };
    }
    throw error;
  }
  var scope = mainSlice(html);
  var items = [];
  var hasMore = false;
  if (channel.kind === "channel") {
    var slice = panelSlice(scope, usePanel);
    items = cardsFromHtml(slice === "" ? scope : slice, null);
    if (usePanel === "latest") {
      var pages = pagerPagesOf(slice === "" ? scope : slice);
      hasMore = pages > 0 ? pageNumber < pages : items.length >= 30;
    }
  } else {
    items = cardsFromHtml(scope, null);
    var totalPages = pagerPagesOf(scope);
    hasMore = totalPages > 0 ? pageNumber < totalPages : items.length >= 20;
  }
  var result = { items: items, hasMore: hasMore };
  if (items.length > 0) {
    cacheSet(cacheKey, result, cacheListMs);
  }
  return result;
}

function categories() {
  var list = [];
  for (var i = 0; i < channels.length; i++) {
    list.push({ id: channels[i].id, name: channels[i].name });
  }
  return list;
}

function validCategory(category) {
  if (typeof category !== "string") {
    return false;
  }
  var value = category.trim();
  if (value === "") {
    return true;
  }
  for (var i = 0; i < channels.length; i++) {
    if (channels[i].id === value) {
      return true;
    }
  }
  return false;
}

function filters(category) {
  var channel = channelOf(category);
  if (channel.kind !== "channel") {
    return [];
  }
  return [{
    id: "sort",
    name: "排序",
    options: [
      { id: "", name: "最新" },
      { id: "hot", name: "最热" },
      { id: "original", name: "原创" },
      { id: "random", name: "随机" }
    ]
  }];
}

// —— 搜尋 ——

function keywordOf(query) {
  if (typeof query === "string") {
    return query.trim();
  }
  if (query !== null && query !== undefined && typeof query === "object") {
    var fields = ["keyword", "text", "query", "q", "name"];
    for (var i = 0; i < fields.length; i++) {
      var value = query[fields[i]];
      if (typeof value === "string" && value.trim() !== "") {
        return value.trim();
      }
    }
  }
  return "";
}

function search(number, query) {
  var keyword = keywordOf(query);
  if (keyword === "") {
    return { items: [], hasMore: false };
  }
  var pageNumber = typeof number === "number" && number > 0 ? Math.floor(number) : 1;
  var path = "/search/video/" + encodeURIComponent(keyword) + "/" + (pageNumber > 1 ? pageNumber + "/" : "");
  var html = null;
  try {
    html = pageWithRetry(path, 3, 20000);
  } catch (error) {
    if (pageNumber > 1) {
      return { items: [], hasMore: false };
    }
    throw error;
  }
  var scope = mainSlice(html);
  var items = cardsFromHtml(scope, {});
  var pages = pagerPagesOf(scope);
  var hasMore = pages > 0 ? pageNumber < pages : false;
  return { items: items, hasMore: hasMore };
}

function suggestions(query) {
  var keyword = keywordOf(query);
  if (keyword === "") {
    return [];
  }
  var list = [];
  try {
    var html = cacheGet("home:html");
    if (typeof html !== "string" || html === "") {
      html = pageWithRetry("/", 2, 20000);
      cacheSet("home:html", html, cacheHomeMs);
    }
    var hotPattern = /data-search-hot="([^"]+)"/g;
    var match = null;
    while ((match = hotPattern.exec(html)) !== null && list.length < 10) {
      var hot = unescapeHtml(match[1]).trim();
      if (hot !== "" && hot.indexOf(keyword) >= 0 && hot !== keyword && list.indexOf(hot) < 0) {
        list.push(hot);
      }
    }
  } catch (error) {}
  if (list.length < 5) {
    try {
      var result = search(1, keyword);
      for (var i = 0; i < result.items.length && list.length < 10; i++) {
        var title = result.items[i].title;
        if (title !== "" && title !== keyword && list.indexOf(title) < 0) {
          list.push(title);
        }
      }
    } catch (error) {}
  }
  return list;
}

// —— 詳情 ——

function initialDataOf(html) {
  var match = String(html || "").match(/<script id="videoInitialData" type="application\/json">([\s\S]*?)<\/script>/);
  if (match === null) {
    return null;
  }
  try {
    var data = JSON.parse(match[1]);
    return data !== null && typeof data === "object" ? data : null;
  } catch (error) {
    return null;
  }
}

function statusOf(html) {
  var text = String(html || "");
  var match = text.match(/episode&#34;:&#34;(更新至|全)(\d+)集&#34;/) || text.match(/"episode":"(更新至|全)(\d+)集"/);
  if (match === null) {
    return { remark: "", total: 0, finished: false };
  }
  return {
    remark: match[1] + match[2] + "集",
    total: parseInt(match[2], 10) || 0,
    finished: match[1] === "全"
  };
}

function episodesOf(data, html, id) {
  var byNumber = {};
  var tracking = data.trackingEpisodes;
  if (tracking !== null && typeof tracking === "object") {
    for (var key in tracking) {
      if (!Object.prototype.hasOwnProperty.call(tracking, key)) {
        continue;
      }
      var num = parseInt(key, 10);
      if (isNaN(num) || num <= 0) {
        continue;
      }
      var row = tracking[key];
      var duration = row !== null && typeof row === "object" ? parseInt(row.drama_duration, 10) || 0 : 0;
      byNumber[num] = duration;
    }
  }
  if (Object.keys(byNumber).length === 0 && data.episodeDurationLabels !== null && typeof data.episodeDurationLabels === "object") {
    for (var labelKey in data.episodeDurationLabels) {
      if (!Object.prototype.hasOwnProperty.call(data.episodeDurationLabels, labelKey)) {
        continue;
      }
      var n = parseInt(labelKey, 10);
      if (isNaN(n) || n <= 0) {
        continue;
      }
      var parts = textOf(data.episodeDurationLabels[labelKey]).split(":");
      var seconds = 0;
      for (var p = 0; p < parts.length; p++) {
        seconds = seconds * 60 + (parseInt(parts[p], 10) || 0);
      }
      byNumber[n] = seconds;
    }
  }
  if (Object.keys(byNumber).length === 0) {
    var linkPattern = new RegExp("/video/" + id + "/ep-(\\d+)/", "g");
    var linkMatch = null;
    byNumber[1] = 0;
    while ((linkMatch = linkPattern.exec(String(html || ""))) !== null) {
      byNumber[parseInt(linkMatch[1], 10)] = 0;
    }
  }
  var out = [];
  for (var epKey in byNumber) {
    if (Object.prototype.hasOwnProperty.call(byNumber, epKey)) {
      out.push({ number: parseInt(epKey, 10), duration: byNumber[epKey] || 0 });
    }
  }
  out.sort(function (a, b) {
    return a.number - b.number;
  });
  return out;
}

function detailEntry(id) {
  var cached = cacheGet("detail:" + id);
  if (cached !== null && typeof cached === "object" && textOf(cached.title) !== "") {
    return cached;
  }
  var html = null;
  try {
    html = pageWithRetry("/video/" + id + "/", 3, 22000);
  } catch (error) {
    throw new Error("没找到这部剧，可能已经下架");
  }
  var data = initialDataOf(html);
  if (data === null) {
    throw new Error("这部剧的详情解析不出来，稍后再试");
  }
  var status = statusOf(html);
  var episodes = episodesOf(data, html, id);
  var total = status.total > 0 ? status.total : episodes.length;
  var tags = [];
  if (isArray(data.tags)) {
    for (var i = 0; i < data.tags.length && tags.length < 24; i++) {
      var tagName = textOf(data.tags[i]).trim();
      if (tagName !== "" && tags.indexOf(tagName) < 0) {
        tags.push(tagName);
      }
    }
  }
  var categoryName = "";
  if (isArray(data.breadcrumb) && data.breadcrumb.length > 0) {
    categoryName = textOf(data.breadcrumb[data.breadcrumb.length - 1].name).trim();
  }
  var ogMatch = html.match(/<meta property="og:image" content="([^"]+)"/);
  var cover = ogMatch === null ? "" : unescapeHtml(ogMatch[1]);
  var entry = {
    id: id,
    title: firstLine(data.title, 120),
    intro: firstLine(data.description, 900),
    cover: cover,
    channel: categoryName,
    total: total,
    finished: status.finished,
    remark: status.remark,
    heat: heatOf(data.views),
    publishedAt: dateOf(data.time),
    tags: tags,
    episodes: episodes
  };
  if (entry.title === "") {
    entry.title = id;
  }
  cacheSet("detail:" + id, entry, cacheDetailMs);
  return entry;
}

function buildDrama(entry) {
  var total = entry.episodes.length > 0 ? entry.episodes.length : entry.total;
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
    channelName: "黄瓜短剧",
    totalEpisode: String(total > 0 ? total : 1),
    episodeCount: total > 0 ? total : 1,
    releaseStatus: entry.finished ? "finished" : "ongoing"
  };
  if (entry.intro !== "") {
    drama.desc = entry.intro;
    drama.intro = entry.intro;
  }
  if (entry.remark !== "") {
    drama.remark = entry.remark;
  } else if (total > 0) {
    drama.remark = entry.finished ? "全 " + total + " 集" : "更新至 " + total + " 集";
  }
  if (entry.heat > 0) {
    drama.hot = entry.heat;
  }
  if (entry.publishedAt !== "") {
    drama.onlineDate = entry.publishedAt;
  }
  return drama;
}

function buildChapter(entry, episode) {
  var dramaId = host.dramaId(entry.id);
  var chapter = {
    id: host.chapterId(dramaId, String(episode.number)),
    source: host.source,
    title: String(episode.number),
    videoUrl: hlsScheme + entry.id + "/" + episode.number,
    currentEpisode: episode.number,
    mediaType: "video"
  };
  if (episode.duration > 0) {
    chapter.durationMs = episode.duration * 1000;
  }
  return chapter;
}

function detail(sourceId) {
  var id = textOf(sourceId).trim();
  if (!idPattern.test(id)) {
    throw new Error("片源标识无效");
  }
  var entry = detailEntry(id);
  var chapters = [];
  for (var i = 0; i < entry.episodes.length; i++) {
    chapters.push(buildChapter(entry, entry.episodes[i]));
  }
  if (chapters.length === 0) {
    chapters.push(buildChapter(entry, { number: 1, duration: 0 }));
  }
  return { drama: buildDrama(entry), chapters: chapters };
}

// —— 取流 ——

// 新站 SSR 不再预置播放地址：公开接口回当集签名 m3u8（免登录，
// 站点自家前端未登录时亦行呢条路）。
function playApiUrl(id, number) {
  var response = host.fetch({
    method: "GET",
    url: siteBase + "/api/videos/" + id + "/play?ep=" + number + "&page_texts=0",
    headers: {
      "User-Agent": userAgent,
      Accept: "application/json, text/plain, */*",
      "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.6",
      Referer: siteBase + "/video/" + id + "/"
    },
    followRedirects: true,
    anyStatus: true,
    limit: 1024 * 1024,
    timeoutMs: 20000
  });
  if (response === null || response === undefined) {
    return "";
  }
  var status = typeof response.status === "number" ? response.status : 0;
  if (status !== 200) {
    return "";
  }
  var body = typeof response.body === "string" ? response.body : String(response.body || "");
  try {
    var parsed = JSON.parse(body);
    if (parsed !== null && typeof parsed === "object" && parsed.data !== null && typeof parsed.data === "object" &&
        typeof parsed.data.video_url === "string" && /^https?:\/\//.test(parsed.data.video_url)) {
      return parsed.data.video_url;
    }
  } catch (error) {}
  return "";
}

function playUrlOf(id, number) {
  var cacheKey = "play:" + id + ":" + number;
  var cached = cacheGet(cacheKey);
  if (typeof cached === "string" && /^https?:\/\//.test(cached)) {
    return cached;
  }
  var path = number > 1 ? "/video/" + id + "/ep-" + number + "/" : "/video/" + id + "/";
  var lastError = null;
  for (var attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) {
      try {
        host.sleep(attempt * 400);
      } catch (error) {}
    }
    try {
      var html = null;
      try {
        html = pageWithRetry(path, 1, 20000);
      } catch (error) {
        throw new Error(number > 1 ? "这一集不存在，换个集数试试" : "播放页打不开，稍后再试");
      }
      var data = initialDataOf(html);
      if (data === null) {
        throw new Error("这一集没有返回播放信息");
      }
      var url = textOf(data.videoSrc);
      if (!/^https?:\/\//.test(url) && data.epPlaySrcs !== null && typeof data.epPlaySrcs === "object") {
        url = textOf(data.epPlaySrcs[String(number)]);
      }
      if (!/^https?:\/\//.test(url)) {
        url = playApiUrl(id, number);
      }
      if (!/^https?:\/\//.test(url)) {
        throw new Error("这一集没有可用的播放地址");
      }
      cacheSet(cacheKey, url, cacheMediaMs);
      return url;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError === null ? new Error("取播放地址失败") : lastError;
}

function parseTarget(task) {
  var chapter = task.chapter || {};
  var id = "";
  var number = 0;
  var videoUrl = textOf(chapter.videoUrl);
  if (videoUrl.indexOf(hlsScheme) === 0) {
    var parts = videoUrl.slice(hlsScheme.length).split("/");
    id = textOf(parts[0]).trim();
    number = parseInt(parts[1], 10);
  }
  if (!idPattern.test(id)) {
    var dramaId = textOf(task.dramaId).trim();
    var segments = dramaId.split(":");
    id = segments[segments.length - 1].trim();
  }
  if (!(number > 0)) {
    number = parseInt(chapter.currentEpisode, 10);
  }
  if (!(number > 0)) {
    number = 1;
  }
  return { id: id, number: number };
}

function resolveMedia(task) {
  var payload = task === null || task === undefined ? {} : task;
  var target = parseTarget(payload);
  if (!idPattern.test(target.id)) {
    throw new Error("片源标识无效，请刷新后重试");
  }
  var url = playUrlOf(target.id, target.number);
  var media = {
    url: url,
    referer: siteBase + "/video/" + target.id + (target.number > 1 ? "/ep-" + target.number : "") + "/",
    headers: {
      "User-Agent": userAgent,
      Referer: siteBase + "/"
    }
  };
  var chapter = payload.chapter || {};
  if (chapter.durationMs > 0) {
    media.durationMs = chapter.durationMs;
  } else {
    var entry = cacheGet("detail:" + target.id);
    if (entry !== null && typeof entry === "object" && isArray(entry.episodes)) {
      for (var i = 0; i < entry.episodes.length; i++) {
        if (entry.episodes[i].number === target.number && entry.episodes[i].duration > 0) {
          media.durationMs = entry.episodes[i].duration * 1000;
          break;
        }
      }
    }
  }
  try {
    return host.finishMedia(media);
  } catch (error) {
    return media;
  }
}

// —— 推荐 ——

function validRecommendation(genre, cursor) {
  return true;
}

function recommendations(genre, cursor, seen) {
  var exclude = {};
  if (seen !== null && typeof seen === "object") {
    for (var key in seen) {
      if (Object.prototype.hasOwnProperty.call(seen, key)) {
        exclude[key] = true;
      }
    }
  }
  var items = [];
  var picked = {};
  function take(list) {
    for (var i = 0; i < list.length; i++) {
      var drama = list[i];
      if (exclude[drama.id] === true || exclude[drama.sourceId] === true || picked[drama.sourceId] === true) {
        continue;
      }
      picked[drama.sourceId] = true;
      items.push(drama);
    }
  }
  try {
    var html = pageWithRetry("/recommend", 2, 20000);
    take(cardsFromHtml(mainSlice(html), null));
  } catch (error) {}
  if (items.length < 10) {
    try {
      take(homeCards().items);
    } catch (error) {}
  }
  return { items: items, hasMore: false };
}

// —— 封面 / 补充信息 ——

function coverAddress(drama, id) {
  if (drama !== null && typeof drama === "object" && textOf(drama.cover) !== "") {
    return drama.cover;
  }
  var videoId = textOf(id || (drama && drama.sourceId)).trim();
  if (!idPattern.test(videoId)) {
    throw new Error("片源标识无效");
  }
  var entry = detailEntry(videoId);
  return entry.cover;
}

function needsExtraMetadata(drama) {
  if (drama === null || typeof drama !== "object") {
    return false;
  }
  return !drama.description || !drama.onlineDate;
}

function extraMetadata(drama, id) {
  var videoId = textOf(id || (drama && drama.sourceId)).trim();
  if (!idPattern.test(videoId)) {
    return null;
  }
  try {
    var entry = detailEntry(videoId);
    var patch = { id: host.dramaId(videoId), sourceId: videoId, source: host.source };
    if (entry.intro !== "") {
      patch.desc = entry.intro;
      patch.intro = entry.intro;
    }
    if (entry.publishedAt !== "") {
      patch.onlineDate = entry.publishedAt;
    }
    if (entry.cover !== "") {
      patch.cover = entry.cover;
      patch.coverUrl = entry.cover;
    }
    if (entry.tags.length > 0) {
      patch.tags = entry.tags.slice(0);
    }
    if (entry.total > 0) {
      patch.totalEpisode = String(entry.total);
      patch.episodeCount = entry.total;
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

module.exports = {
  categories: categories,
  validCategory: validCategory,
  catalogPage: catalogPage,
  filters: filters,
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
  restoreCatalogState: restoreCatalogState
};
