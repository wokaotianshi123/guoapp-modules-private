// CamwhoresBay录播 (www.camwhoresbay.com) module for Hopeapp.
// Public KVS pages (no login needed): the three Asian recording
// feeds are the site's own search pages — /search/korean/,
// /search/japanese/, /search/chinese/ — and search uses the same
// /search/<keyword>/ route. Page 1 is the plain search page;
// later pages and sorted views go through the site's async block
// endpoint (mode=async&function=get_block&
// block_id=list_videos_videos_list_search_result&q=<kw>&
// sort_by=<sort>&from_videos=<NN>&from_albums=<NN>), exactly as
// the site's own pagination/sort links do. Sorts: post_date,
// video_viewed, rating, duration, most_commented,
// most_favourited. Video ids are "<numeric>/<slug>".
// Playback: the watch page's flashvars carry video_url /
// video_alt_urlN (+ _text quality) pointing at /get_file/...mp4
// with a per-session token. Those URLs only serve when the
// request carries the session cookies set by the same watch-page
// response, so resolveMedia captures Set-Cookie from its fetch
// and passes it as media credentials (the URLs are also
// IP-bound; resolveMedia runs on the user's device). Static
// parse only — player scripts are never executed. Logic ported
// from the iDuanju hp-camwhoresbay-recording plugin (itself
// converted from Hentai-Park camwhoresbay_recording.js),
// rewritten to the Hopeapp contract. If Cloudflare ever fronts a
// request, fetchPage throws CF_CHALLENGE so the app's
// browserFetch self-heal can offer in-app verification.
var SITE = "https://www.camwhoresbay.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var ID_PATTERN = /^[1-9]\d{0,8}\/[a-z0-9-]+$/;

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
    throw new Error("CamwhoresBay录播 CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
}

function cookieOfHeaders(headers) {
  if (!headers || typeof headers !== "object") {
    return "";
  }
  var raw = headers["set-cookie"] || headers["Set-Cookie"] || "";
  var lines = Array.isArray(raw) ? raw : [String(raw)];
  var jar = {};
  var order = [];
  lines.forEach(function (line) {
    var match = /^\s*([A-Za-z0-9_\-]+)=([^;]*)/.exec(String(line || ""));
    if (match) {
      if (!jar.hasOwnProperty(match[1])) {
        order.push(match[1]);
      }
      jar[match[1]] = match[2];
    }
  });
  return order.map(function (name) {
    return name + "=" + jar[name];
  }).join("; ");
}

function fetchPage(url, referer) {
  var res = host.fetch({
    url: url,
    headers: { Referer: referer || SITE + "/", "User-Agent": USER_AGENT },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String(res.body || "");
  checkChallenge(body);
  if (res.blocked) {
    throw new Error("CamwhoresBay录播 CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("CamwhoresBay录播 請求失敗（HTTP " + res.status + "）");
  }
  return { body: body, cookie: cookieOfHeaders(res.headers) };
}

function fetchHtml(url, referer) {
  return fetchPage(url, referer).body;
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// The plugin's three feeds are the site's main categories.
var CATEGORIES = [
  { id: "korean", name: "韓國", keyword: "korean" },
  { id: "japanese", name: "日本", keyword: "japanese" },
  { id: "chinese", name: "中國", keyword: "chinese" }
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

// The site's sort_by values (its own sort list on search pages).
// "" keeps the site's default order.
var SORT_VALUES = ["post_date", "video_viewed", "rating", "duration", "most_commented", "most_favourited"];

function filters(category) {
  if (category !== "" && category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  return [{
    id: "sort",
    name: "排序",
    options: [
      { id: "", name: "預設" },
      { id: "post_date", name: "最新上傳" },
      { id: "video_viewed", name: "最多觀看" },
      { id: "rating", name: "評分最高" },
      { id: "duration", name: "最長影片" },
      { id: "most_commented", name: "最多評論" },
      { id: "most_favourited", name: "最多收藏" }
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

function encodeKeyword(keyword) {
  return encodeURIComponent(keyword).replace(/%20/g, "+");
}

function pad2(n) {
  var text = String(n);
  return text.length < 2 ? "0" + text : text;
}

// Plugin list(): page 1 (default sort) is the plain search page;
// any later page or explicit sort uses the async block endpoint.
function listUrl(keyword, page, sort) {
  var base = SITE + "/search/" + encodeKeyword(keyword) + "/";
  if (page <= 1 && !sort) {
    return base;
  }
  return base + "?mode=async&function=get_block" +
    "&block_id=list_videos_videos_list_search_result" +
    "&q=" + encodeKeyword(keyword) +
    "&category_ids=&sort_by=" + encodeURIComponent(sort || "") +
    "&from_videos=" + pad2(page) + "&from_albums=" + pad2(page);
}

function coverUrlFor(sourceId) {
  var match = /^([1-9]\d{0,8})\//.exec(String(sourceId || ""));
  if (!match) {
    return "";
  }
  var numeric = parseInt(match[1], 10);
  var bucket = Math.floor(numeric / 1000) * 1000;
  return "https://cwb.cdntrex.com/contents/videos_screenshots/" + bucket + "/" + numeric + "/300x168/1.jpg";
}

function absoluteCover(raw) {
  var text = decodeHtml(raw || "");
  if (text.indexOf("//") === 0) {
    text = "https:" + text;
  }
  return /^https:\/\/[^\s#]+$/.test(text) ? text : "";
}

function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var chunks = String(html || "").split("class=\"video-item");
  for (var i = 1; i < chunks.length; i++) {
    var chunk = chunks[i].slice(0, 8000);
    var anchorMatch = /<a\b[^>]*\bclass="thumb"[^>]*>/.exec(chunk);
    if (!anchorMatch) {
      continue;
    }
    var hrefMatch = /href="([^"]+)"/.exec(anchorMatch[0]);
    if (!hrefMatch) {
      continue;
    }
    var idMatch = /^(?:https:\/\/www\.camwhoresbay\.com)?\/videos\/([1-9]\d{0,8}\/[a-z0-9-]+)\/$/.exec(decodeHtml(hrefMatch[1]));
    if (!idMatch) {
      continue;
    }
    var sourceId = idMatch[1];
    if (seen[sourceId]) {
      continue;
    }
    var title = "";
    var titleAttr = /title="([^"]*)"/.exec(anchorMatch[0]);
    if (titleAttr) {
      title = decodeHtml(titleAttr[1]);
    }
    if (!title) {
      var altMatch = /<img[^>]*\balt="([^"]*)"/.exec(chunk);
      title = altMatch ? decodeHtml(altMatch[1]) : "";
    }
    if (!title || !safeTitle(title)) {
      continue;
    }
    seen[sourceId] = true;
    var cover = "";
    var imgAttrs = ["data-original", "data-src", "src"];
    for (var a = 0; a < imgAttrs.length && !cover; a++) {
      var attrMatch = new RegExp("<img[^>]*\\b" + imgAttrs[a] + "=\"([^\"]+)\"").exec(chunk);
      if (attrMatch && attrMatch[1].indexOf("data:") !== 0) {
        cover = absoluteCover(attrMatch[1]);
      }
    }
    if (!cover) {
      cover = coverUrlFor(sourceId);
    }
    var durMatch = /class="durations">([\s\S]{0,120}?)<\/div>/.exec(chunk);
    var viewsMatch = /class="viewsthumb">([^<]+)</.exec(chunk);
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: durMatch ? stripTags(durMatch[1]) : "",
      views: viewsMatch ? decodeHtml(viewsMatch[1]).replace(/[^0-9]/g, "") : "",
      tags: [],
      categoryName: categoryName(category)
    });
  }
  return items;
}

function maxPageOf(html) {
  var max = 1;
  var pattern = /from_videos\+from_albums:0*(\d+)/g;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    var value = parseInt(match[1], 10);
    if (value > max) {
      max = value;
    }
  }
  return max;
}

function hasNextLink(html) {
  return /<li class="next">\s*<a/.test(String(html || ""));
}

function listResult(html, page, category) {
  var items = cardsFromHtml(html, category);
  return {
    items: items,
    hasMore: items.length > 0 && (hasNextLink(html) || page < maxPageOf(html))
  };
}

function catalogPage(page, category, filters) {
  var def = categoryDef(category);
  if (!def) {
    throw new Error("CamwhoresBay录播 没有分类 " + category);
  }
  var current = pageOf(page);
  var html = fetchHtml(listUrl(def.keyword, current, filterSort(filters)));
  return listResult(html, current, def.id);
}

function search(page, query, filters) {
  var keyword = String(query || "").trim().slice(0, 80);
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var html = fetchHtml(listUrl(keyword, current, filterSort(filters)));
  return listResult(html, current, "");
}

function metaContent(html, attr, name) {
  var pattern = new RegExp(attr + "=\"" + name + "\" content=\"([^\"]*)\"");
  var match = pattern.exec(String(html || ""));
  return match ? decodeHtml(match[1]) : "";
}

function flashvar(html, name) {
  var pattern = new RegExp("\\b" + name + ":\\s*'([^']*)'");
  var match = pattern.exec(String(html || ""));
  return match ? decodeHtml(match[1]) : "";
}

function splitList(text, limit) {
  var out = [];
  var seen = {};
  String(text || "").split(",").forEach(function (raw) {
    var value = raw.trim();
    if (value && !seen[value] && out.length < limit) {
      seen[value] = true;
      out.push(value);
    }
  });
  return out;
}

function detail(sourceId) {
  var id = String(sourceId || "").trim();
  if (!ID_PATTERN.test(id)) {
    throw new Error("CamwhoresBay录播 錄播編號無效");
  }
  var pageUrl = SITE + "/videos/" + id + "/";
  var html = fetchHtml(pageUrl);
  var titleMatch = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);
  var title = titleMatch ? stripTags(titleMatch[1]) : "";
  if (!title) {
    throw new Error("CamwhoresBay录播 没有找到這一條錄播");
  }
  var cover = absoluteCover(metaContent(html, "property", "og:image")) || coverUrlFor(id);
  var videoCategories = splitList(flashvar(html, "video_categories"), 12);
  var videoTags = splitList(flashvar(html, "video_tags"), 24);
  var tags = [];
  var seenTag = {};
  videoCategories.concat(videoTags).forEach(function (tag) {
    if (!seenTag[tag] && tags.length < 24) {
      seenTag[tag] = true;
      tags.push(tag);
    }
  });
  var lines = [];
  var durationMatch = /Duration:\s*<em class="badge">([^<]+)</.exec(html);
  if (durationMatch) {
    lines.push("時長：" + decodeHtml(durationMatch[1]));
  }
  var viewsMatch = /Views:\s*<em class="badge">([^<]+)</.exec(html);
  if (viewsMatch) {
    lines.push("觀看：" + decodeHtml(viewsMatch[1]));
  }
  var submittedMatch = /Submitted:\s*<em class="badge">([^<]+)</.exec(html);
  if (submittedMatch) {
    lines.push("上傳：" + decodeHtml(submittedMatch[1]));
  }
  if (videoCategories.length) {
    lines.push("分類：" + videoCategories.join("、"));
  }
  var intro = lines.join("\n");
  var description = metaContent(html, "name", "description");
  if (description) {
    intro = intro ? intro + "\n\n" + description : description;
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
  var match = /\/videos\/([1-9]\d{0,8}\/[a-z0-9-]+)\//.exec(pageUrl);
  if (match) {
    return match[1];
  }
  var chapterId = String(chapter.id || "");
  if (chapterId.indexOf(prefix) === 0) {
    var rest = chapterId.slice(prefix.length);
    var cut = rest.lastIndexOf(":");
    var candidate = cut > 0 ? rest.slice(0, cut) : rest;
    if (ID_PATTERN.test(candidate)) {
      return candidate;
    }
  }
  return "";
}

function qualityOf(text, url) {
  var value = String(text || "").trim().toLowerCase();
  if (value === "4k") {
    return 2160;
  }
  if (value === "8k") {
    return 4320;
  }
  var match = /^(\d{3,4})p$/.exec(value);
  if (match) {
    return parseInt(match[1], 10);
  }
  var fileMatch = /_(\d{3,4})p?\.mp4(?:\/|\?|$)/i.exec(String(url || ""));
  return fileMatch ? parseInt(fileMatch[1], 10) : 0;
}

function resolveMedia(task) {
  var sourceId = sourceIdOfTask(task);
  if (!sourceId) {
    throw new Error("CamwhoresBay录播 播放信息無效，請刷新詳情");
  }
  var pageUrl = SITE + "/videos/" + sourceId + "/";
  var fetched = fetchPage(pageUrl);
  var html = fetched.body;
  var values = {};
  var pattern = /\b(video_(?:alt_)?url\d*(?:_text)?):\s*'([^']+)'/g;
  var match;
  while ((match = pattern.exec(html)) !== null) {
    values[match[1]] = decodeHtml(match[2]);
  }
  var options = [];
  var seenQuality = {};
  var seenUrl = {};
  Object.keys(values).forEach(function (key) {
    if (/_text$/.test(key)) {
      return;
    }
    var url = values[key];
    if (!/^https:\/\/[^\s#]+\/get_file\/[^\s#]+\.mp4(?:\/[^\s#]*)?$/.test(url) || seenUrl[url]) {
      return;
    }
    var quality = qualityOf(values[key + "_text"], url);
    if (!quality || quality < 1 || quality > 4320 || seenQuality[quality]) {
      return;
    }
    seenUrl[url] = true;
    seenQuality[quality] = true;
    options.push({
      url: url,
      referer: pageUrl,
      quality: quality,
      label: quality + "p · MP4",
      credentials: { cookie: fetched.cookie, referer: pageUrl, userAgent: USER_AGENT }
    });
  });
  if (!options.length) {
    // Plugin fallback: a bare video_url with no quality label.
    var raw = values["video_url"] || "";
    if (/^https:\/\/[^\s#]+\/get_file\/[^\s#]+\.mp4(?:\/[^\s#]*)?$/.test(raw)) {
      options.push({
        url: raw,
        referer: pageUrl,
        quality: 0,
        label: "原画 · MP4",
        credentials: { cookie: fetched.cookie, referer: pageUrl, userAgent: USER_AGENT }
      });
    }
  }
  if (!options.length) {
    throw new Error("CamwhoresBay录播 錄播暫無可用播放地址");
  }
  options.sort(function (a, b) {
    return b.quality - a.quality;
  });
  var primary = null;
  options.forEach(function (option) {
    if (!primary && option.quality <= 720) {
      primary = option;
    }
  });
  if (!primary) {
    primary = options[options.length - 1];
  }
  var media = {
    url: primary.url,
    referer: primary.referer,
    quality: primary.quality,
    label: primary.label,
    credentials: { cookie: fetched.cookie, referer: pageUrl, userAgent: USER_AGENT }
  };
  media.variants = options.map(function (option) {
    return {
      url: option.url,
      referer: option.referer,
      quality: option.quality,
      label: option.label,
      credentials: { cookie: fetched.cookie, referer: pageUrl, userAgent: USER_AGENT }
    };
  });
  return media;
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// The site has no autocomplete endpoint; suggestions are titles from
// the top search hits (cached per query, fails soft with [] — it
// fires while typing and must never throw). Recommendations page
// through the Korean feed by most-viewed with the page number as
// the cursor.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "camwhoresbay:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var html = fetchHtml(listUrl(keyword.slice(0, 80), 1, ""));
    var needle = keyword.toLowerCase();
    var out = [];
    var seen = {};
    cardsFromHtml(html, "").forEach(function (item) {
      if (item.title.toLowerCase().indexOf(needle) >= 0 && !seen[item.title] && out.length < 8) {
        seen[item.title] = true;
        out.push(item.title);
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
  var html = fetchHtml(listUrl("korean", current, "video_viewed"));
  var result = listResult(html, current, "korean");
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
    throw new Error("CamwhoresBay录播 條目 ID 無效");
  }
  var cover = absoluteCover(metaContent(fetchHtml(SITE + "/videos/" + sid + "/"), "property", "og:image"));
  if (!cover) {
    cover = coverUrlFor(sid);
  }
  if (!cover) {
    throw new Error("CamwhoresBay录播 封面暫不可用");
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
