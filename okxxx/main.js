var SITE = "https://ok.xxx";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var ID_RE = /^\d{3,12}$/;

var CATEGORIES = [
  { id: "new", name: "最新", path: "/" },
  { id: "popular", name: "熱門", path: "/popular/" },
  { id: "trending", name: "飆升", path: "/trending/" }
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
      "Accept-Language": "en-US,en;q=0.9",
      "Referer": referer || SITE + "/"
    },
    timeoutMs: 20000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var status = (res && res.status) || 200;
  if (status < 200 || status >= 300) {
    throw new Error("OKXXX 請求失敗（HTTP " + status + "）");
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
  var blocks = String(html || "").split(/<div class="[^"]*thumb-bl-video[^"]*">/);
  for (var i = 1; i < blocks.length; i++) {
    var chunk = blocks[i].slice(0, 3500);
    var linkM = /href="(?:https?:\/\/(?:www\.)?ok\.xxx)?\/video\/(\d+)\/?"/i.exec(chunk);
    if (!linkM) {
      continue;
    }
    var vid = linkM[1];
    if (!ID_RE.test(vid) || seen[vid]) {
      continue;
    }
    seen[vid] = true;

    var imgM = /data-original="([^"]+)"/i.exec(chunk) || /data-src="([^"]+)"/i.exec(chunk) || /<img[^>]*src="([^"]+)"/i.exec(chunk);
    var cover = imgM ? absUrl(imgM[1]) : "";
    if (cover.indexOf("data:image") === 0) {
      cover = "";
    }

    var titleM = /alt="([^"]+)"/i.exec(chunk) || /title="([^"]+)"/i.exec(chunk);
    var title = titleM ? stripTags(titleM[1]) : ("Video " + vid);

    var durM = /<i class="fa fa-clock-o"><\/i>\s*<span>([^<]+)<\/span>/i.exec(chunk);
    var duration = durM ? stripTags(durM[1]) : "";
    var tags = [];
    if (duration) {
      tags.push(duration);
    }
    var metaRe = /<a href="\/(?:sites|models)\/[^"]+"[^>]*title="([^"]+)"/gi;
    var mm;
    while ((mm = metaRe.exec(chunk)) !== null && tags.length < 5) {
      var t = stripTags(mm[1]);
      if (t && tags.indexOf(t) < 0) {
        tags.push(t);
      }
    }

    items.push({
      id: host.dramaId(vid),
      source: host.source,
      sourceId: vid,
      title: title,
      name: title,
      desc: duration ? ("Duration: " + duration) : "",
      intro: duration ? ("Duration: " + duration) : "",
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
    text.indexOf("/" + next + "/'") >= 0 ||
    text.indexOf("from=" + next) >= 0 ||
    text.indexOf("from_videos=" + next) >= 0 ||
    text.indexOf("from:" + next) >= 0 ||
    /class="[^"]*next[^"]*"/i.test(text) ||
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
  var kw = stripTags(query);
  if (!kw) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var slug = encodeURIComponent(kw.replace(/\s+/g, "-"));
  var basePath = "/search/" + slug + "/";
  var url = SITE + basePath + (current > 1 ? (current + "/") : "");
  var html = fetchHtml(url, SITE + "/");
  var items = cardsFromHtml(html, "");
  return { items: items, hasMore: items.length > 0 && hasNextPage(html, current, basePath, items.length) };
}

function parseDetailHtml(html, vid) {
  var raw = String(html || "");
  var titleM = /data-title="([^"]+)"/i.exec(raw) ||
    /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(raw) ||
    /<title>([\s\S]*?)<\/title>/i.exec(raw);
  var title = titleM ? stripTags(titleM[1]) : ("Video " + vid);
  title = title.replace(/\s*[-|].*OK\.XXX.*$/i, "").trim() || ("Video " + vid);

  var posterM = /<video[^>]*poster=['"]([^'"]+)['"]/i.exec(raw) ||
    /class="kt-player[\s\S]{0,600}?<img[^>]*src="([^"]+)"/i.exec(raw);
  var cover = posterM ? absUrl(posterM[1]) : "";

  var tags = [];
  var tagRe = /href="\/(?:tags|models|sites|channels)\/[^"]+"[^>]*>([^<]+)<\/a>/gi;
  var tm;
  while ((tm = tagRe.exec(raw)) !== null && tags.length < 16) {
    var t = stripTags(tm[1]);
    if (t && tags.indexOf(t) < 0) {
      tags.push(t);
    }
  }

  var pageUrl = SITE + "/video/" + vid + "/";
  var drama = {
    id: host.dramaId(vid),
    source: host.source,
    sourceId: vid,
    title: title,
    name: title,
    desc: tags.length ? ("Tags: " + tags.join(", ")) : "",
    intro: tags.length ? ("Tags: " + tags.join(", ")) : "",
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
    throw new Error("OKXXX 影片編號無效");
  }
  var html = fetchHtml(SITE + "/video/" + vid + "/", SITE + "/");
  return parseDetailHtml(html, vid);
}

function vidOfTask(task) {
  var ch = (task && task.chapter) || {};
  var m = /\/video\/(\d+)/i.exec(String(ch.pageUrl || ""));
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
    throw new Error("OKXXX 播放資訊無效");
  }
  var pageUrl = SITE + "/video/" + vid + "/";
  var html = fetchHtml(pageUrl, SITE + "/");
  var videoBlockM = /<video[^>]*id=['"]my-video['"][^>]*>([\s\S]*?)<\/video>/i.exec(html);
  var scope = videoBlockM ? videoBlockM[1] : html;
  var sourceRe = /<source\b([^>]*)>/gi;
  var sm;
  var seenUrl = {};
  var variants = [];
  var creds = {
    userAgent: USER_AGENT,
    referer: pageUrl,
    origin: SITE
  };
  while ((sm = sourceRe.exec(scope)) !== null) {
    var attrs = sm[1];
    var srcM = /\bsrc=['"]([^'"]+)['"]/i.exec(attrs);
    if (!srcM || !srcM[1]) {
      continue;
    }
    var u = absUrl(srcM[1]);
    if (!u || seenUrl[u]) {
      continue;
    }
    seenUrl[u] = true;
    var labelM = /\b(?:label|title)=['"]([^'"]+)['"]/i.exec(attrs);
    var label = labelM ? stripTags(labelM[1]) : "MP4";
    var qM = /(\d{3,4})p/i.exec(label) || /(\d{3,4})p/i.exec(u);
    var quality = qM ? parseInt(qM[1], 10) : (label.toLowerCase() === "auto" ? 0 : 480);
    variants.push({
      url: u,
      referer: pageUrl,
      quality: quality,
      label: label || (quality ? (quality + "p") : "MP4"),
      credentials: creds
    });
  }
  if (!variants.length) {
    throw new Error("OKXXX 詳情頁未搵到可播放影片");
  }
  variants.sort(function (a, b) { return b.quality - a.quality; });
  var best = variants[0];
  return {
    url: best.url,
    referer: pageUrl,
    quality: best.quality,
    label: best.label,
    credentials: creds,
    variants: variants
  };
}

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var kw = stripTags(query);
    if (!kw || kw.length > 80) {
      return [];
    }
    var key = "okxxx:suggest:" + kw.toLowerCase();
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
  var res = catalogPage(page, "popular");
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
    throw new Error("OKXXX 影片編號無效");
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
