var SITE = "https://ppp.porn";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var ID_RE = /^[a-z0-9]{4,24}$/i;

var CATEGORIES = [
  { id: "new", name: "最新上架", path: "/new/" },
  { id: "hot", name: "熱門排行", path: "/pp1/hot/" },
  { id: "amateur", name: "素人自拍", path: "/categories/amateur/" },
  { id: "taiwan", name: "台灣", path: "/categories/taiwan/" },
  { id: "hongkong", name: "香港", path: "/categories/hongkong/" },
  { id: "china-av", name: "中國AV", path: "/categories/china-av/" },
  { id: "china", name: "中國", path: "/categories/china/" },
  { id: "korea", name: "韓國", path: "/categories/korea/" },
  { id: "japan", name: "日本", path: "/categories/japan/" },
  { id: "japan-producer", name: "日本片商", path: "/categories/japan-producer/" },
  { id: "se-asia", name: "東南亞", path: "/categories/se-asia/" },
  { id: "91-tanhua", name: "探花", path: "/categories/91-tanhua/" },
  { id: "released", name: "流出", path: "/categories/released/" },
  { id: "uncensored", name: "無碼", path: "/categories/uncensored/" },
  { id: "first-person-pov", name: "主觀視角", path: "/categories/first-person-pov/" },
  { id: "drama", name: "劇情", path: "/categories/drama/" },
  { id: "cosplay", name: "Cosplay", path: "/categories/cosplay/" },
  { id: "streamer", name: "主播", path: "/categories/streamer/" },
  { id: "student", name: "學生", path: "/categories/student/" },
  { id: "pantyhose", name: "絲襪", path: "/categories/pantyhose/" },
  { id: "office-lady", name: "OL", path: "/categories/office-lady/" },
  { id: "maid", name: "女僕", path: "/categories/maid/" },
  { id: "nurse", name: "護士", path: "/categories/nurse/" },
  { id: "lesbian", name: "百合", path: "/categories/lesbian/" }
];

var CATEGORY_MAP = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CATEGORY_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
}

function decodeHtml(text) {
  return String(text || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#0?39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function fetchHtml(url, referer) {
  var res = host.fetch({
    url: url,
    headers: {
      "User-Agent": USER_AGENT,
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "zh-TW,zh-HK;q=0.9,zh-CN;q=0.8,en;q=0.6",
      "Referer": referer || SITE + "/"
    },
    timeoutMs: 20000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var status = (res && res.status) || 200;
  if (status < 200 || status >= 300) {
    throw new Error("PPP 請求失敗（HTTP " + status + "）");
  }
  return String((res && res.body) || "");
}

function absUrl(url) {
  var u = decodeHtml(url);
  if (!u) {
    return "";
  }
  if (u.indexOf("//") === 0) {
    return "https:" + u;
  }
  if (u.charAt(0) === "/") {
    return SITE + u;
  }
  return u;
}

function cardsFromHtml(html, categoryName) {
  var items = [];
  var seen = {};
  var blocks = String(html || "").split(/<div class="card-video__img">/);
  for (var i = 1; i < blocks.length; i++) {
    var chunk = blocks[i].slice(0, 2600);
    var linkMatch = /href="(?:https?:\/\/(?:www\.)?ppp\.porn)?\/v\/([a-z0-9]+)\/?"/i.exec(chunk);
    if (!linkMatch) {
      continue;
    }
    var vid = linkMatch[1];
    if (!ID_RE.test(vid) || seen[vid]) {
      continue;
    }
    seen[vid] = true;

    var imgMatch = /data-src="([^"]+)"/i.exec(chunk) || /<img[^>]*src="([^"]+)"/i.exec(chunk);
    var cover = imgMatch ? absUrl(imgMatch[1]) : "";
    if (cover.indexOf("video-placeholder") >= 0) {
      cover = "";
    }

    var titleMatch = /alt="([^"]+)"/i.exec(chunk) ||
      /<h4 class="card-video__title"[^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i.exec(chunk);
    var title = titleMatch ? stripTags(titleMatch[1]) : vid;
    if (!title) {
      title = vid;
    }

    var durMatch = /class="card-video__duration"[^>]*>([^<]+)</i.exec(chunk);
    var duration = durMatch ? stripTags(durMatch[1]) : "";
    var tags = [];
    if (duration && duration !== "AD") {
      tags.push(duration);
    }

    items.push({
      id: host.dramaId(vid),
      source: host.source,
      sourceId: vid,
      title: title,
      name: title,
      desc: duration ? ("時長：" + duration) : "",
      intro: duration ? ("時長：" + duration) : "",
      cover: cover,
      coverUrl: cover,
      tags: tags,
      categoryName: categoryName || "",
      onlineDate: "",
      totalEpisode: 1,
      episodeCount: 1
    });
  }
  return items;
}

function hasNextPage(html, currentPage, basePath, itemCount) {
  if (itemCount >= 16) {
    return true;
  }
  var next = currentPage + 1;
  var text = String(html || "");
  return text.indexOf(basePath + next + "/") >= 0 ||
    text.indexOf("/" + next + "/\"") >= 0 ||
    text.indexOf("from=" + next) >= 0 ||
    text.indexOf("from_videos=" + next) >= 0 ||
    /rel="next"/i.test(text);
}

function validCategory(category) {
  return !!CATEGORY_MAP[String(category || "")];
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function catalogPage(page, category) {
  var current = pageOf(page);
  var def = CATEGORY_MAP[String(category || "")] || CATEGORIES[0];
  var url = SITE + def.path + (current > 1 ? (current + "/") : "");
  var html = fetchHtml(url, SITE + "/");
  var items = cardsFromHtml(html, def.name);
  return { items: items, hasMore: items.length > 0 && hasNextPage(html, current, def.path, items.length) };
}

function search(page, query) {
  var keyword = stripTags(query);
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var basePath = "/search/" + encodeURIComponent(keyword) + "/";
  var url = SITE + basePath + (current > 1 ? (current + "/") : "");
  var html = fetchHtml(url, SITE + "/");
  var items = cardsFromHtml(html, "");
  return { items: items, hasMore: items.length > 0 && hasNextPage(html, current, basePath, items.length) };
}

function parseDetailHtml(html, vid) {
  var raw = String(html || "");
  var titleM = /<h2 class="content-details__title"[^>]*>([\s\S]*?)<\/h2>/i.exec(raw) ||
    /<meta property="og:title" content="([^"]+)"/i.exec(raw);
  var title = titleM ? stripTags(titleM[1]) : vid;
  title = title.replace(/\s*\|\s*PPP\.Porn.*$/i, "").trim() || vid;

  var posterM = /<video[^>]*poster="([^"]+)"/i.exec(raw) ||
    /<meta property="og:image" content="([^"]+)"/i.exec(raw);
  var cover = posterM ? absUrl(posterM[1]) : "";

  var tags = [];
  var metaM = /class="[^"]*content-details__meta[^"]*"[^>]*>([\s\S]*?)<\/div>/i.exec(raw);
  if (metaM) {
    var tagRe = /<a[^>]*>([^<]+)<\/a>/gi;
    var tm;
    while ((tm = tagRe.exec(metaM[1])) !== null) {
      var t = stripTags(tm[1]);
      if (t && tags.indexOf(t) < 0) {
        tags.push(t);
      }
    }
  }

  var pageUrl = SITE + "/v/" + vid + "/";
  var drama = {
    id: host.dramaId(vid),
    source: host.source,
    sourceId: vid,
    title: title,
    name: title,
    desc: tags.length ? ("分類：" + tags.join(" · ")) : "",
    intro: tags.length ? ("分類：" + tags.join(" · ")) : "",
    cover: cover,
    coverUrl: cover,
    tags: tags,
    categoryName: tags[0] || "",
    onlineDate: "",
    totalEpisode: 1,
    episodeCount: 1
  };
  var chapters = [{
    id: host.chapterId(vid, "1"),
    source: host.source,
    title: "1",
    currentEpisode: 1,
    pageUrl: pageUrl,
    referer: SITE + "/"
  }];
  return { drama: drama, chapters: chapters };
}

function detail(sourceId) {
  var vid = String(sourceId || "").trim();
  if (!ID_RE.test(vid)) {
    throw new Error("PPP 影片編號無效");
  }
  var html = fetchHtml(SITE + "/v/" + vid + "/", SITE + "/");
  return parseDetailHtml(html, vid);
}

function vidOfTask(task) {
  var ch = (task && task.chapter) || {};
  var m = /\/v\/([a-z0-9]+)/i.exec(String(ch.pageUrl || ""));
  if (m) {
    return m[1];
  }
  var did = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  if (did.indexOf(prefix) === 0 && ID_RE.test(did.slice(prefix.length))) {
    return did.slice(prefix.length);
  }
  var parts = String(ch.id || "").split(":");
  for (var i = 0; i < parts.length; i++) {
    if (ID_RE.test(parts[i])) {
      return parts[i];
    }
  }
  return "";
}

function resolveMedia(task) {
  var vid = vidOfTask(task);
  if (!vid) {
    throw new Error("PPP 播放資訊無效");
  }
  var pageUrl = SITE + "/v/" + vid + "/";
  var html = fetchHtml(pageUrl, SITE + "/");
  var streamM = /var\s+stream\s*=\s*['"]([^'"]+)['"]/i.exec(html) ||
    /<source[^>]*src=['"]([^'"]+\.(?:m3u8|mp4)[^'"]*)['"]/i.exec(html) ||
    /https?:\/\/[^"'\s<>]+\.m3u8(?:\?[^"'\s<>]*)?/i.exec(html);
  if (!streamM) {
    throw new Error("PPP 詳情頁未搵到影片串流");
  }
  var streamUrl = absUrl(streamM[1] || streamM[0]);
  var isHls = /\.m3u8(?:[?#]|$)/i.test(streamUrl);
  var label = isHls ? "HLS" : "MP4";
  var creds = {
    userAgent: USER_AGENT,
    referer: pageUrl,
    origin: SITE
  };
  return {
    url: streamUrl,
    referer: pageUrl,
    quality: 0,
    label: label,
    credentials: creds,
    variants: [{ url: streamUrl, referer: pageUrl, quality: 0, label: label, credentials: creds }]
  };
}

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var kw = stripTags(query);
    if (!kw || kw.length > 80) {
      return [];
    }
    var key = "ppp:suggest:" + kw.toLowerCase();
    try {
      var cached = host.cacheGet(key);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {}
    var res = search(1, kw);
    var out = [];
    for (var i = 0; i < res.items.length && out.length < 8; i++) {
      var t = res.items[i].title;
      if (t && out.indexOf(t) < 0) {
        out.push(t);
      }
    }
    try {
      host.cacheSet(key, JSON.stringify(out), SUGGEST_CACHE_MS);
    } catch (e) {}
    return out;
  } catch (e) {
    return [];
  }
}

function validRecommendation() { return true; }

function recommendations(genre, cursor, seen) {
  var page = (typeof cursor === "number" && cursor > 0) ? Math.floor(cursor) : 1;
  var exclude = {};
  if (Array.isArray(seen)) {
    seen.forEach(function (v) { exclude[String(v)] = true; });
  }
  var res = catalogPage(page, "hot");
  var items = res.items.filter(function (it) {
    return !exclude[it.id] && !exclude[it.sourceId];
  });
  return { items: items, cursor: page + 1, hasMore: res.hasMore };
}

function coverAddress(drama, id) {
  if (drama && (drama.cover || drama.coverUrl)) {
    return drama.cover || drama.coverUrl;
  }
  var vid = String(id || (drama && drama.sourceId) || "").trim();
  if (!ID_RE.test(vid)) {
    throw new Error("PPP 影片編號無效");
  }
  return detail(vid).drama.cover;
}

function needsExtraMetadata(drama) {
  if (!drama) {
    return false;
  }
  return !Array.isArray(drama.tags) || drama.tags.length <= 1;
}

function extraMetadata(drama, id) {
  try {
    var vid = String(id || (drama && drama.sourceId) || "").trim();
    if (!ID_RE.test(vid)) {
      return null;
    }
    return detail(vid).drama;
  } catch (e) {
    return null;
  }
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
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
