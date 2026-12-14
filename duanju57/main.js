// 57短劇 (57duanju.org) module for Hopeapp.
// Ported from the upstream i短剧 plugin com.idj.bundled.57duanju
// (research 2026-12-05: fully free, no VIP wall).
// Site shape: category lists mix drama collections (/dramas/{id}/)
// and single episodes (/events/{id}/). A drama detail page carries
// an ld+json TVSeries itemList of its episode event pages; each
// event page embeds <video data-hls-src data-fallback-src> with
// streams on s.chigua.media (Referer-gated).
var SITE = "https://57duanju.org";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

// pageStyle: "slash" -> /{cat}/{n}/, "page" -> /{cat}/page/{n}/,
// "single" -> only page 1 exists.
var CATEGORIES = [
  { id: "aichengduanju", name: "成人AI短劇", pageStyle: "slash" },
  { id: "ongoing", name: "連載", pageStyle: "page" },
  { id: "hot-dramas", name: "熱播", pageStyle: "single" },
  { id: "popular", name: "人氣", pageStyle: "single" },
  { id: "top", name: "高分", pageStyle: "single" }
];

function decodeHtml(text) {
  if (!text) {
    return "";
  }
  var value = String(text);
  value = value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  value = value.replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&#43;/g, "+");
  value = value.replace(/&nbsp;/g, " ");
  return value.trim();
}

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function fetchHtml(url, referer) {
  var res = host.fetch({
    url: url,
    headers: { Referer: referer || SITE + "/", "User-Agent": USER_AGENT },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  return String(res.body || "");
}

function extract(pattern, text, index) {
  var match = new RegExp(pattern).exec(text);
  return match ? decodeHtml(match[index || 1]) : "";
}

function categoryOf(category) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === String(category)) {
      return CATEGORIES[i];
    }
  }
  return null;
}

function validCategory(category) {
  return categoryOf(category) !== null;
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function listUrl(category, page) {
  var cat = categoryOf(category);
  if (page <= 1) {
    return SITE + "/" + cat.id + "/";
  }
  if (cat.pageStyle === "slash") {
    return SITE + "/" + cat.id + "/" + page + "/";
  }
  if (cat.pageStyle === "page") {
    return SITE + "/" + cat.id + "/page/" + page + "/";
  }
  return "";
}

// Cards: <a href="/dramas/{id}/" class="group block min-w-0"> with a
// title span and an <img src alt> cover. Event cards share the shape
// with /events/{id}/; they become single-episode dramas ("e" prefix).
function cardsFromHtml(html, categoryName) {
  var items = [];
  var seen = {};
  var pattern = /<a href="\/(dramas|events)\/(\d+)\/" class="group block[^"]*">([\s\S]*?)<\/a>/g;
  var match;
  while ((match = pattern.exec(html)) !== null) {
    var kind = match[1];
    var rawId = match[2];
    var sourceId = kind === "events" ? "e" + rawId : rawId;
    if (seen[sourceId]) {
      continue;
    }
    seen[sourceId] = true;
    var inner = match[3];
    var title = extract("<img[^>]*alt=\"([^\"]+)\"", inner);
    if (!title) {
      title = stripTags(extract("<span[^>]*>([\\s\\S]*?)</span>", inner));
    }
    if (!title) {
      continue;
    }
    var cover = extract("<img[^>]*src=\"(https?://[^\"]+)\"", inner);
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      remark: kind === "events" ? "單集" : "",
      categoryName: categoryName || ""
    });
  }
  return items;
}

function catalogPage(page, category, filters) {
  var cat = categoryOf(category);
  if (!cat) {
    throw new Error("57短劇 没有分类 " + category);
  }
  var current = page > 0 ? page : 1;
  var url = listUrl(category, current);
  if (!url) {
    return { items: [], hasMore: false };
  }
  var html = fetchHtml(url);
  var items = cardsFromHtml(html, cat.name);
  var hasMore = false;
  if (items.length > 0 && cat.pageStyle !== "single") {
    var nextPattern = cat.pageStyle === "slash"
      ? "href=\"/" + cat.id + "/" + (current + 1) + "/\""
      : "href=\"/" + cat.id + "/page/" + (current + 1) + "/\"";
    hasMore = html.indexOf(nextPattern) >= 0;
  }
  return { items: items, hasMore: hasMore };
}

function search(page, query, filters) {
  // Defensive: tolerate search(query, page) callers.
  if (typeof page === "string" && typeof query === "number") {
    var tmp = page;
    page = query;
    query = tmp;
  }
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = page > 0 ? page : 1;
  if (current > 1) {
    // Site search is single-page (page param ignored, verified live).
    return { items: [], hasMore: false };
  }
  var html = fetchHtml(SITE + "/search/?q=" + encodeURIComponent(keyword));
  var items = cardsFromHtml(html, "");
  return { items: items, hasMore: false };
}

function parseLdJson(html) {
  var match = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
  if (!match) {
    return null;
  }
  try {
    return JSON.parse(match[1]);
  } catch (error) {
    return null;
  }
}

function dramaDetail(sourceId) {
  var html = fetchHtml(SITE + "/dramas/" + sourceId + "/");
  var ld = parseLdJson(html);
  var title = "";
  var intro = "";
  var episodes = [];
  if (ld && ld.name) {
    title = String(ld.name).trim();
    intro = String(ld.description || "").trim();
    var list = ld.containsSeason && ld.containsSeason.itemListElement;
    if (Array.isArray(list)) {
      for (var i = 0; i < list.length; i++) {
        var entry = list[i] || {};
        var urlMatch = /\/events\/(\d+)\//.exec(String(entry.url || ""));
        if (urlMatch) {
          episodes.push({ eventId: urlMatch[1], name: String(entry.name || "") });
        }
      }
    }
  }
  if (!episodes.length) {
    var seen = {};
    var linkPattern = /href="\/events\/(\d+)\/"/g;
    var linkMatch;
    while ((linkMatch = linkPattern.exec(html)) !== null) {
      if (!seen[linkMatch[1]]) {
        seen[linkMatch[1]] = true;
        episodes.push({ eventId: linkMatch[1], name: "" });
      }
    }
  }
  if (!title) {
    title = extract("<title>([^<]+)</title>", html).replace(/^AI成人短剧《/, "").replace(/》.*$/, "").trim() || sourceId;
  }
  if (!intro) {
    intro = extract("<meta name=\"description\" content=\"([^\"]+)\"", html);
  }
  var cover = "";
  var playMatch = /data-play="([^"]*)"/.exec(html);
  if (playMatch) {
    try {
      var playData = JSON.parse(decodeHtml(playMatch[1]));
      if (Array.isArray(playData) && playData.length && playData[0].poster) {
        cover = String(playData[0].poster);
      }
    } catch (error) {}
  }
  if (!cover) {
    cover = extract("<img[^>]*src=\"(https://s\\.chigua\\.media/[^\"]+\\.jpg)\"", html);
  }
  if (!episodes.length) {
    throw new Error("57短劇 这一部影片暂无可播放的集数");
  }
  var chapters = episodes.map(function (ep, index) {
    return {
      id: host.chapterId(sourceId, ep.eventId),
      source: host.source,
      title: String(index + 1),
      currentEpisode: index + 1,
      pageUrl: SITE + "/events/" + ep.eventId + "/",
      referer: SITE + "/",
      vip: false
    };
  });
  var drama = {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: title,
    name: title,
    intro: intro,
    cover: cover,
    tags: [],
    categoryName: "成人AI短劇",
    onlineDate: "",
    totalEpisode: chapters.length
  };
  return { drama: drama, chapters: chapters };
}

function eventDetail(sourceId) {
  var eventId = sourceId.slice(1);
  var html = fetchHtml(SITE + "/events/" + eventId + "/");
  var title = extract("<title>([^<]+)</title>", html);
  title = title.replace(/\s*-\s*57吃瓜.*$/, "").replace(/^AI成人短剧\s*/, "").trim() || eventId;
  var cover = extract("poster=\"(https?://[^\"]+)\"", html);
  var intro = extract("<meta name=\"description\" content=\"([^\"]+)\"", html);
  var drama = {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: title,
    name: title,
    intro: intro,
    cover: cover,
    tags: [],
    categoryName: "成人AI短劇",
    onlineDate: "",
    totalEpisode: 1
  };
  var chapters = [{
    id: host.chapterId(sourceId, eventId),
    source: host.source,
    title: "1",
    currentEpisode: 1,
    pageUrl: SITE + "/events/" + eventId + "/",
    referer: SITE + "/",
    vip: false
  }];
  return { drama: drama, chapters: chapters };
}

function detail(sourceId) {
  var sid = String(sourceId || "");
  if (/^e\d+$/.test(sid)) {
    return eventDetail(sid);
  }
  if (!/^\d+$/.test(sid)) {
    throw new Error("57短劇 條目 ID 無效");
  }
  return dramaDetail(sid);
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var playUrl = chapter.pageUrl || "";
  if (!playUrl && chapter.id) {
    var parts = String(chapter.id).split(":");
    var eventId = parts[parts.length - 1];
    if (/^\d+$/.test(eventId)) {
      playUrl = SITE + "/events/" + eventId + "/";
    }
  }
  if (!playUrl) {
    throw new Error("57短劇 这一集缺少播放页地址");
  }
  var html = fetchHtml(playUrl);
  var hls = extract("data-hls-src=\"([^\"]+)\"", html);
  var mp4 = extract("data-fallback-src=\"([^\"]+)\"", html);
  if (!hls && !mp4) {
    // Fallback: data-play JSON on the page.
    var playMatch = /data-play="([^"]*)"/.exec(html);
    if (playMatch) {
      try {
        var playData = JSON.parse(decodeHtml(playMatch[1]));
        if (Array.isArray(playData) && playData.length) {
          hls = String(playData[0].hls || "");
          mp4 = String(playData[0].mp4 || "");
        }
      } catch (error) {}
    }
  }
  var options = [];
  if (hls) {
    options.push({ url: hls, referer: SITE + "/", quality: 0, label: "HLS" });
  }
  if (mp4) {
    options.push({ url: mp4, referer: SITE + "/", quality: 0, label: "MP4" });
  }
  if (!options.length) {
    throw new Error("57短劇 播放页没有返回播放地址");
  }
  var primary = options[0];
  var media = { url: primary.url, referer: primary.referer, quality: primary.quality, label: primary.label };
  media.variants = options.slice();
  return media;
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia
};
