// 911爆料 (911bl) module for Hopeapp.
// Public article pages (no login needed): listings on / (home),
// /category/<slug>/ and /search/<keyword>/; detail on
// /archives/<id>/. A post body (.post-content) mixes text, images
// and one or more DPlayer instances; each `.dplayer[data-config]`
// JSON carries the HLS stream URLs (video.url plus fallback lines
// in video.urls) signed by the site at page-render time, so
// resolveMedia re-reads the detail page and returns those URLs.
// Stream hosts rotate across throwaway .cn domains; media URLs are
// not gated by the manifest host list (only host.fetch is).
// Covers/posters on pic.vojggi.cn are AES-128-CBC encrypted bytes
// (the site decrypts them in-page). Hopeapp's cover cache decrypts
// them on download (nativeDecodeCover), so the URLs are passed
// through as-is.
// If Cloudflare ever fronts a request, fetchHtml throws CF_CHALLENGE
// so the app's browserFetch self-heal can offer in-app verification.
// The site rotates its entry domains and 301-redirects old ones to
// the current live domain, so fetchHtml must follow cross-origin
// redirects (followRedirects) or the core blocks the hop and every
// page fails with a redirect error that no verification can fix
// (1.0.358).
var SITE = "https://blw66.com";
var USER_AGENT = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
var ID_PATTERN = /^\d{1,12}$/;
var CATEGORY_PATTERN = /^[a-z0-9-]{1,60}$/;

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

// Ad/promo filtering mirrored from the reference plugin's card rules.
var AD_TITLE = /(?:广告|推广|赞助|商务合作|新葡京|威尼斯人|澳门博彩|棋牌|彩票|娱乐城|首存|注册送|充值优惠|最新地址|永久地址|回家地址|备用网址|官方app|官方直营|app直播|章鱼导航|官方QQ群|AI换脸|立即下载)/i;
var PROMO_TEXT = /(?:最新吃瓜地址|永久回家地址|永久网站地址|回家邮箱|911爆料官方app)/i;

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
  return decodeHtml(String(text || "").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function challengeError() {
  return new Error("911爆料 CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
}

function checkChallenge(body) {
  var head = String(body || "").slice(0, 16384);
  if (head.indexOf("Just a moment") >= 0 ||
      head.indexOf("challenges.cloudflare.com") >= 0 ||
      head.indexOf("_cf_chl_opt") >= 0) {
    throw challengeError();
  }
}

// The core detects challenge pages itself and throws before the
// module ever sees a body (error carries blocked=true / status, but
// no CF_CHALLENGE marker), so checkChallenge alone never runs and
// the app self-heal never triggers. Convert core-thrown challenge /
// forbidden errors to CF_CHALLENGE here (same fix as jmcomic
// 1.0.356).
function isChallengeError(e) {
  if (e && e.blocked === true) {
    return true;
  }
  var msg = String((e && e.message) || e || "");
  return /CF_CHALLENGE|站点要求浏览器验证|站點要求瀏覽器驗證|Cloudflare|完成人机验证/.test(msg);
}

function isForbiddenError(e) {
  if (e && Number(e.status) === 403) {
    return true;
  }
  var msg = String((e && e.message) || e || "");
  return /HTTP 403\b/.test(msg);
}

function fetchHtml(url, referer) {
  var res;
  try {
    res = host.fetch({
      url: url,
      headers: { Referer: referer || SITE + "/", "User-Agent": USER_AGENT },
      timeoutMs: 25000,
      limit: 6 * 1024 * 1024,
      followRedirects: true,
      acceptStatus: [400, 403, 404, 500]
    });
  } catch (e) {
    if (isChallengeError(e) || isForbiddenError(e)) {
      throw challengeError();
    }
    throw e;
  }
  var body = String(res.body || "");
  checkChallenge(body);
  if (res.status && (res.status < 200 || res.status >= 300)) {
    if (res.status === 403) {
      throw challengeError();
    }
    throw new Error("911爆料 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// Site navigation as shown on the live home page (2026-12-03).
// Any other /category/<slug>/ still works through
// validCategory/catalogPage; only the listed ones get tabs.
var CATEGORIES = [
  { id: "home", name: "首頁" },
  { id: "jrgb", name: "今日大瓜" },
  { id: "aidj", name: "AI短劇" },
  { id: "shijiebei", name: "優先投放區" },
  { id: "mrds", name: "每日大賽" },
  { id: "ssdbl", name: "熱點吃瓜" },
  { id: "blqw", name: "獵奇吃瓜" },
  { id: "hjsq", name: "海角社區" },
  { id: "crfys", name: "午夜劇場" },
  { id: "thjx", name: "探花經典" },
  { id: "fljq", name: "福利視頻" },
  { id: "dmhv", name: "動漫天堂" },
  { id: "crlz", name: "網黃專輯" },
  { id: "bgzq", name: "反差爆料" },
  { id: "tksm", name: "偷窺洩密" },
  { id: "rmgb", name: "911獨家爆料" },
  { id: "xyss", name: "校園吃瓜" },
  { id: "whbl", name: "網紅黑料" },
  { id: "zksr", name: "SM專區" },
  { id: "slec", name: "影視床戲" },
  { id: "sgpjs", name: "水果派解說" },
  { id: "rlph", name: "黑料排行" },
  { id: "mxhl", name: "明星吃瓜" },
  { id: "kpzj", name: "看片專輯" },
  { id: "ntll", name: "男男女女" },
  { id: "mjmsjb", name: "世界盃黑料" },
  { id: "zqbb", name: "世界盃寶貝" },
  { id: "sports-live", name: "體育直播" }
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
  var value = String(category === undefined || category === null ? "" : category);
  if (categoryDef(value)) {
    return true;
  }
  return CATEGORY_PATTERN.test(value);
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

// The site exposes no listing filters.
function filters(category) {
  return [];
}

function listUrl(category, page) {
  var p = pageOf(page);
  if (!category || category === "home") {
    return SITE + "/" + (p > 1 ? "page/" + p + "/" : "");
  }
  return SITE + "/category/" + encodeURIComponent(category) + "/" + (p > 1 ? p + "/" : "");
}

function searchUrl(keyword, page) {
  var p = pageOf(page);
  return SITE + "/search/" + encodeURIComponent(keyword) + "/" + (p > 1 ? p + "/" : "");
}

function hasMoreOf(html) {
  return /<li[^>]*class="[^"]*\bnext\b[^"]*"[^>]*>\s*<a/i.test(String(html || "")) ||
    /<link[^>]*rel="next"/i.test(String(html || ""));
}

// pic.vojggi.cn serves AES-128-CBC encrypted image bytes for its
// cover paths (site JS decrypts in-page). Hopeapp's cover cache
// decrypts them on download (nativeDecodeCover in app_covers.go,
// same key/IV), so encrypted-cover URLs are passed through.
function usableCover(url) {
  var value = decodeHtml(url || "");
  if (!/^https?:\/\//i.test(value)) {
    return "";
  }
  return value;
}

function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var chunks = String(html || "").split('itemtype="http://schema.org/BlogPosting"');
  for (var i = 1; i < chunks.length; i++) {
    var chunk = chunks[i].slice(0, 9000);
    // Ad cards carry post-list-ad / data-ad markers.
    var head = chunk.slice(0, 400);
    if (/post-list-ad|post-card-ads|data-ad-id|data-creative-id|data-ad-slot-key/i.test(head)) {
      continue;
    }
    var idMatch = /href="(?:https?:\/\/[^"/]+)?\/archives\/(\d+)\/"/.exec(chunk);
    if (!idMatch) {
      continue;
    }
    var sourceId = idMatch[1];
    if (seen[sourceId]) {
      continue;
    }
    var titleMatch = /post-card-title"[^>]*>([\s\S]{0,600}?)<\/h2>/.exec(chunk) ||
      /itemprop="headline"[^>]*>([\s\S]{0,600}?)<\//.exec(chunk);
    var title = titleMatch ? stripTags(titleMatch[1]).replace(/\s*熱搜\s*HOT\s*$/i, "").replace(/\s*热搜\s*HOT\s*$/i, "") : "";
    if (!title || !safeTitle(title) || AD_TITLE.test(title)) {
      continue;
    }
    var text = stripTags(chunk.slice(0, 3000));
    if (PROMO_TEXT.test(text)) {
      continue;
    }
    seen[sourceId] = true;
    var coverMatch = /loadBannerDirect\(\s*'([^']+)'/.exec(chunk) ||
      /<img[^>]*(?:data-xkrkllgl|data-original|data-src|src)="([^"]+)"/.exec(chunk);
    var cover = coverMatch ? usableCover(coverMatch[1]) : "";
    var dateMatch = /itemprop="datePublished"\s+content="(\d{4}-\d{2}-\d{2})/.exec(chunk) ||
      /content="(\d{4}-\d{2}-\d{2})T[^"]*"[^>]*itemprop="datePublished"/.exec(chunk);
    var infoMatch = /post-card-info"[^>]*>([\s\S]{0,1200}?)<\/div>/.exec(chunk);
    var tags = [];
    if (infoMatch) {
      stripTags(infoMatch[1]).split(/[•,，]/).forEach(function (part) {
        var tag = part.trim();
        if (tag && tag.indexOf("20") !== 0 && tags.length < 4 && !/^\d{4}\s*年/.test(tag)) {
          tags.push(tag);
        }
      });
    }
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: dateMatch ? dateMatch[1] : "",
      views: "",
      tags: tags,
      categoryName: categoryName(category)
    });
  }
  return items;
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("911爆料 没有分类 " + category);
  }
  var current = pageOf(page);
  var html = fetchHtml(listUrl(category, current));
  var items = cardsFromHtml(html, category);
  return { items: items, hasMore: items.length > 0 && hasMoreOf(html) };
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var html = fetchHtml(searchUrl(keyword, current));
  var items = cardsFromHtml(html, "");
  return { items: items, hasMore: items.length > 0 && hasMoreOf(html) };
}

// Each DPlayer block: <div class="dplayer" ... data-config='{json}'>.
// The JSON is single-quoted in the HTML; parse it directly (never
// eval). config.video.url is the default line; config.video.urls
// lists fallback lines (线路1..N) on rotating stream hosts.
function videosOf(html) {
  var videos = [];
  var seen = {};
  var pattern = /data-config='(\{[\s\S]*?\})'\s*(?:data-|>|\/>)/g;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    var config;
    try {
      config = JSON.parse(decodeHtml(match[1]));
    } catch (error) {
      continue;
    }
    var video = (config && config.video) || {};
    var urls = [];
    var seenUrl = {};
    function addUrl(raw) {
      var url = decodeHtml(raw || "");
      if (/^https?:\/\/[^\s#]+\.m3u8(?:\?[^\s#]*)?$/i.test(url) && !seenUrl[url]) {
        seenUrl[url] = true;
        urls.push(url);
      }
    }
    addUrl(video.url);
    if (Array.isArray(video.urls)) {
      video.urls.forEach(function (row) {
        addUrl(row && row.url);
      });
    }
    if (!urls.length || seen[urls[0]]) {
      continue;
    }
    seen[urls[0]] = true;
    videos.push({ urls: urls, poster: usableCover(video.pic || "") });
    if (videos.length >= 50) {
      break;
    }
  }
  return videos;
}

function detail(sourceId) {
  var id = String(sourceId || "").trim();
  if (!ID_PATTERN.test(id)) {
    throw new Error("911爆料 文章編號無效");
  }
  var pageUrl = SITE + "/archives/" + id + "/";
  var html = fetchHtml(pageUrl);
  var titleMatch = /<h1[^>]*class="[^"]*post-title[^"]*"[^>]*>([\s\S]{0,800}?)<\/h1>/.exec(html) ||
    /<meta[^>]*property="og:title"[^>]*content="([^"]+)"/.exec(html);
  var title = titleMatch ? stripTags(titleMatch[1]) : "";
  if (!title) {
    throw new Error("911爆料 没有找到这一篇文章");
  }
  var videos = videosOf(html);
  if (!videos.length) {
    throw new Error("911爆料 这一篇文章暂无可播放的视频");
  }
  var descMatch = /<meta[^>]*property="og:description"[^>]*content="([^"]+)"/.exec(html);
  var desc = descMatch ? decodeHtml(descMatch[1]) : "";
  var tags = [];
  var seenTag = {};
  function addTag(tag) {
    tag = decodeHtml(tag || "").trim();
    if (tag && !seenTag[tag] && tags.length < 24) {
      seenTag[tag] = true;
      tags.push(tag);
    }
  }
  var tagNameMatch = /data-video_tag_name="([^"]+)"/.exec(html);
  if (tagNameMatch) {
    tagNameMatch[1].split(",").forEach(addTag);
  }
  var kwMatch = /<meta[^>]*name="keywords"[^>]*content="([^"]+)"/.exec(html);
  if (kwMatch) {
    kwMatch[1].split(",").forEach(addTag);
  }
  var cover = videos[0].poster || "";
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
    tags: tags,
    categoryName: "",
    onlineDate: "",
    totalEpisode: videos.length,
    episodeCount: videos.length
  };
  var chapters = videos.map(function (video, index) {
    return {
      id: host.chapterId(id, String(index + 1)),
      source: host.source,
      title: String(index + 1),
      currentEpisode: index + 1,
      pageUrl: pageUrl,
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
  return "";
}

function episodeNumberOfTask(task) {
  var chapter = (task && task.chapter) || {};
  var current = Number(chapter.currentEpisode);
  if (Number.isFinite(current) && current > 0) {
    return Math.floor(current);
  }
  var parts = String(chapter.id || "").split(":");
  var last = Number(parts[parts.length - 1]);
  return Number.isFinite(last) && last > 0 ? Math.floor(last) : 1;
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var sourceId = sourceIdOfTask(task);
  var pageUrl = String(chapter.pageUrl || "");
  if (!sourceId) {
    var m = /\/archives\/(\d+)\//.exec(pageUrl);
    if (m) {
      sourceId = m[1];
    }
  }
  if (!sourceId) {
    throw new Error("911爆料 播放信息無效，請刷新詳情");
  }
  if (!/^https?:\/\//i.test(pageUrl)) {
    pageUrl = SITE + "/archives/" + sourceId + "/";
  }
  // Stream URLs are signed at page-render time; always re-read.
  var videos = videosOf(fetchHtml(pageUrl));
  var wanted = episodeNumberOfTask(task);
  var video = videos[wanted - 1] || videos[0];
  if (!video) {
    throw new Error("911爆料 播放线路暂不可用");
  }
  var options = video.urls.slice(0, 8).map(function (url, index) {
    return { url: url, referer: pageUrl, quality: 0, label: "線路" + (index + 1) + " · HLS" };
  });
  // Fresh root object (never hang variants off options[0] itself, or
  // media.variants[0] === media and host serialization fails).
  var primary = options[0];
  var media = { url: primary.url, referer: primary.referer, quality: primary.quality, label: primary.label };
  media.variants = options.slice();
  return media;
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// No autocomplete endpoint; suggestions are top search-hit titles
// (cached per query, fails soft with [] — it fires while typing and
// must never throw). Recommendations page through the home feed.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "bl911:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var html = fetchHtml(searchUrl(keyword, 1));
    var out = [];
    cardsFromHtml(html, "").forEach(function (item) {
      if (out.length < 8 && item.title) {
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
  var page = pageOf(cursor);
  var html = fetchHtml(listUrl("home", page));
  var items = cardsFromHtml(html, "home").filter(function (item) {
    return !exclude[item.id] && !exclude[item.sourceId];
  });
  var more = items.length > 0 && hasMoreOf(html);
  return { items: items, cursor: more ? String(page + 1) : "", hasMore: more };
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
    throw new Error("911爆料 條目 ID 無效");
  }
  return detail(sid).drama.cover || "";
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
