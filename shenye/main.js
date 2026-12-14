// 深夜短劇 (licefor.aisydj.cc) module for Hopeapp.
// Ported from the upstream i短剧 plugin com.idj.bundled.shenye
// (research 2026-12-05: fully free, no VIP wall).
// MacCMS site: lists /aidj/{slug}/page/{n}/, detail /detail/{id}/,
// play /play/{id}-1-{n}/. The play page embeds MacCMS player_data
// with url="{internalId}|{ep}"; the stream comes from
// /huangguo.php?ac=play&id={internalId}&ep={ep} (needs the player
// iframe Referer) which returns a proxied, AES-128-encrypted HLS
// playlist (/huangguo.php?ac=media&t=...) whose key/segments are
// relative URLs on the same host — the player resolves them.
var SITE = "https://licefor.aisydj.cc";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

var CATEGORIES = [
  { id: "AIchengrenduanju", name: "AI成人短劇" },
  { id: "AIchengrenmanju", name: "AI成人漫劇" }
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
    headers: { Referer: referer || SITE + "/home/", "User-Agent": USER_AGENT },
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

// Cards: <a class="card" href="/detail/{id}/" title="..."> with
// .card-poster img, .card-eps remark, .card-title.
function cardsFromHtml(html, categoryName) {
  var items = [];
  var seen = {};
  var pattern = /<a class="card" href="\/detail\/(\d+)\/"[^>]*title="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g;
  var match;
  while ((match = pattern.exec(html)) !== null) {
    var sourceId = match[1];
    if (seen[sourceId]) {
      continue;
    }
    seen[sourceId] = true;
    var title = decodeHtml(match[2]) || stripTags(extract("card-title\">([\\s\\S]*?)</div>", match[3]));
    if (!title) {
      continue;
    }
    var cover = extract("<img[^>]*src=\"([^\"]+)\"", match[3]);
    var remark = stripTags(extract("card-eps\">([\\s\\S]*?)</span>", match[3]));
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      remark: remark,
      categoryName: categoryName || ""
    });
  }
  return items;
}

function catalogPage(page, category, filters) {
  var cat = categoryOf(category);
  if (!cat) {
    throw new Error("深夜短劇 没有分类 " + category);
  }
  var current = page > 0 ? page : 1;
  var url = current > 1
    ? SITE + "/aidj/" + cat.id + "/page/" + current + "/"
    : SITE + "/aidj/" + cat.id + "/";
  var html = fetchHtml(url);
  var items = cardsFromHtml(html, cat.name);
  var hasMore = items.length > 0 && html.indexOf("/aidj/" + cat.id + "/page/" + (current + 1) + "/") >= 0;
  return { items: items, hasMore: hasMore };
}

function search(page, query, filters) {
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
  var kw = encodeURIComponent(keyword);
  // MacCMS search route: /search/{wd}-------------/ page 1,
  // /search/{wd}----------{page}---/ afterwards (verified live).
  var url = current > 1
    ? SITE + "/search/" + kw + "----------" + current + "---/"
    : SITE + "/search/" + kw + "-------------/";
  var html = fetchHtml(url);
  var items = cardsFromHtml(html, "");
  var hasMore = items.length > 0 && html.indexOf("----------" + (current + 1) + "---/") >= 0;
  return { items: items, hasMore: hasMore };
}

function detail(sourceId) {
  var sid = String(sourceId || "");
  if (!/^\d+$/.test(sid)) {
    throw new Error("深夜短劇 條目 ID 無效");
  }
  var html = fetchHtml(SITE + "/detail/" + sid + "/");
  var title = extract("<title>([^<]+)</title>", html).replace(/\s*-\s*AI深夜短剧.*$/, "").trim() || sid;
  var cover = "";
  var posterMatch = /detail-poster[\s\S]{0,400}?<img[^>]*src="([^"]+)"/.exec(html) || /<img[^>]*src="(https:\/\/media\.hgpicimg\.cc\/[^"]+)"/.exec(html);
  if (posterMatch) {
    cover = decodeHtml(posterMatch[1]);
  }
  var intro = stripTags(extract("watch-desc\">([\\s\\S]*?)</div>", html));
  var tags = [];
  var tagPattern = /<a class="chip"[^>]*>([^<]+)<\/a>/g;
  var tagMatch;
  while ((tagMatch = tagPattern.exec(html)) !== null && tags.length < 12) {
    var tag = decodeHtml(tagMatch[1]);
    if (tag && tags.indexOf(tag) < 0) {
      tags.push(tag);
    }
  }
  var chapters = [];
  var seen = {};
  var epPattern = /<a class="ep-btn" href="\/play\/(\d+)-(\d+)-(\d+)\/"[^>]*>([^<]*)<\/a>/g;
  var epMatch;
  while ((epMatch = epPattern.exec(html)) !== null) {
    var key = epMatch[2] + "-" + epMatch[3];
    if (seen[key]) {
      continue;
    }
    seen[key] = true;
    var epNum = Number(epMatch[3]) || (chapters.length + 1);
    chapters.push({
      id: host.chapterId(sid, key),
      source: host.source,
      title: String(epNum),
      currentEpisode: epNum,
      pageUrl: SITE + "/play/" + epMatch[1] + "-" + epMatch[2] + "-" + epMatch[3] + "/",
      referer: SITE + "/detail/" + sid + "/",
      vip: false
    });
  }
  if (!chapters.length) {
    throw new Error("深夜短劇 这一部影片暂无可播放的集数");
  }
  chapters.sort(function (a, b) {
    return a.currentEpisode - b.currentEpisode;
  });
  var drama = {
    id: host.dramaId(sid),
    source: host.source,
    sourceId: sid,
    title: title,
    name: title,
    intro: intro,
    cover: cover,
    tags: tags,
    categoryName: tags.length ? tags[0] : "",
    onlineDate: "",
    totalEpisode: chapters.length
  };
  return { drama: drama, chapters: chapters };
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var playUrl = chapter.pageUrl || "";
  if (!playUrl && chapter.id) {
    var parts = String(chapter.id).split(":");
    if (parts.length >= 3) {
      playUrl = SITE + "/play/" + parts[parts.length - 2] + "-" + parts[parts.length - 1] + "/";
    }
  }
  if (!playUrl) {
    throw new Error("深夜短劇 这一集缺少播放页地址");
  }
  var html = fetchHtml(playUrl);
  var dataMatch = /player_data\s*=\s*(\{[^<]*?\})<\/script>/.exec(html);
  if (!dataMatch) {
    throw new Error("深夜短劇 播放页没有返回播放參數");
  }
  var playerData = JSON.parse(dataMatch[1].replace(/\\\//g, "/"));
  var urlParts = String(playerData.url || "").split("|");
  var internalId = urlParts[0] || "";
  var ep = urlParts[1] || "1";
  if (!internalId) {
    throw new Error("深夜短劇 播放页没有返回播放參數");
  }
  var iframeReferer = SITE + "/static/player/huangguo.html?url=" + encodeURIComponent(internalId + "|" + ep);
  var res = host.fetch({
    url: SITE + "/huangguo.php?ac=play&id=" + encodeURIComponent(internalId) + "&ep=" + encodeURIComponent(ep),
    headers: {
      Referer: iframeReferer,
      "User-Agent": USER_AGENT,
      "X-Requested-With": "XMLHttpRequest"
    },
    timeoutMs: 25000,
    limit: 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var parsed = JSON.parse(String(res.body || ""));
  if (!parsed || parsed.code !== 1 || !parsed.url) {
    throw new Error("深夜短劇 播放接口没有返回播放地址");
  }
  var mediaUrl = String(parsed.url);
  if (mediaUrl.charAt(0) === "/") {
    mediaUrl = SITE + mediaUrl;
  }
  return { url: mediaUrl, referer: playUrl, quality: 0, label: "" };
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia
};
