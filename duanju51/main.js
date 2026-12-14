// 51短劇 (51dj20.com mirrors aa/ab/ac.dtfjefgfr.cc) module for Hopeapp.
// Ported from the upstream i短剧 plugin com.idj.bundled.51duanju
// (research 2026-12-05: fully free, no VIP wall).
// Site shape: HTML category lists (/{cat}/{n}/), JSON API for detail
// (/api/videos/{id}) and playback (/api/videos/{id}/play?ep=N ->
// signed m3u8 on hls.ohjzmm.cn). Mirror hosts rotate; we try the
// known mirrors in order and cache the first that answers.
var MIRRORS = ["https://aa.dtfjefgfr.cc", "https://ab.dtfjefgfr.cc", "https://ac.dtfjefgfr.cc"];
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

var CATEGORIES = [
  { id: "ai-duanju", name: "AI成人短劇" },
  { id: "51-yuanchuang", name: "51原創" },
  { id: "ai-manju", name: "AI成人漫劇" },
  { id: "ai-huanlian", name: "AI換臉" },
  { id: "ai-mogai", name: "AI魔改" },
  { id: "topics", name: "專題" },
  { id: "ranks/hot", name: "排行榜" },
  { id: "chigua", name: "吃瓜" }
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

function rawFetch(url, referer) {
  var res = host.fetch({
    url: url,
    headers: { Referer: referer || url, "User-Agent": USER_AGENT, Accept: "text/html,application/json,*/*" },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  return res;
}

function base() {
  try {
    var cached = host.cacheGet("duanju51:base");
    if (typeof cached === "string" && cached) {
      return cached;
    }
  } catch (error) {}
  return MIRRORS[0];
}

function rememberBase(value) {
  try {
    host.cacheSet("duanju51:base", value, 30 * 60 * 1000);
  } catch (error) {}
}

// Fetch a path on the first mirror that returns a usable body
// (HTTP 200 + non-trivial length). Returns {body, base}.
function fetchPath(path, refererPath) {
  var order = [base()];
  for (var i = 0; i < MIRRORS.length; i++) {
    if (order.indexOf(MIRRORS[i]) < 0) {
      order.push(MIRRORS[i]);
    }
  }
  var lastError = null;
  for (var j = 0; j < order.length; j++) {
    try {
      var res = rawFetch(order[j] + path, order[j] + (refererPath || "/"));
      var body = String(res.body || "");
      if (res.status === 200 && body.length > 200) {
        rememberBase(order[j]);
        return { body: body, base: order[j] };
      }
      lastError = new Error("HTTP " + res.status);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("51短劇 站點連不上");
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

// Cards: <a class="hg-drama-card__cover-link" href="/video/{id}/">
// <img data-src="cover" alt="title">. Episode count sits in a
// sibling .hg-drama-card__episode element inside the card wrapper.
function cardsFromHtml(html, categoryName) {
  var items = [];
  var seen = {};
  var pattern = /<a class="hg-drama-card__cover-link" href="\/video\/(\d+)\/">([\s\S]*?)<\/a>/g;
  var match;
  while ((match = pattern.exec(html)) !== null) {
    var sourceId = match[1];
    if (seen[sourceId]) {
      continue;
    }
    seen[sourceId] = true;
    var inner = match[2];
    var title = extract("<img[^>]*alt=\"([^\"]+)\"", inner);
    if (!title) {
      continue;
    }
    var cover = extract("data-src=\"([^\"]+)\"", inner) || extract("<img[^>]*src=\"(https?://[^\"]+)\"", inner);
    var tail = html.slice(pattern.lastIndex, pattern.lastIndex + 1200);
    var remark = extract("hg-drama-card__episode\">\\s*([^<]+?)\\s*<", tail);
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
    throw new Error("51短劇 没有分类 " + category);
  }
  var current = page > 0 ? page : 1;
  var path = current > 1 ? "/" + cat.id + "/" + current + "/" : "/" + cat.id + "/";
  var got = fetchPath(path);
  var items = cardsFromHtml(got.body, cat.name);
  var hasMore = items.length > 0 && got.body.indexOf("href=\"/" + cat.id + "/" + (current + 1) + "/\"") >= 0;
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
  var path = "/search/video/" + encodeURIComponent(keyword) + "/" + (current > 1 ? current + "/" : "");
  var got = fetchPath(path);
  var items = cardsFromHtml(got.body, "");
  var hasMore = items.length > 0 && got.body.indexOf("/search/video/" + encodeURIComponent(keyword) + "/" + (current + 1) + "/") >= 0;
  return { items: items, hasMore: hasMore };
}

// The site tunnels API calls through an edge envelope
// (POST /api/edge/request {method,path,body,content_type}); calling
// /api/videos/... directly hits a CloudFront cache that ignores the
// query string (ep always resolves to episode 1). Verified live.
function apiJson(path, refererPath) {
  var order = [base()];
  for (var i = 0; i < MIRRORS.length; i++) {
    if (order.indexOf(MIRRORS[i]) < 0) {
      order.push(MIRRORS[i]);
    }
  }
  var payload = JSON.stringify({ method: "GET", path: path, body: "", content_type: "" });
  var lastError = null;
  for (var j = 0; j < order.length; j++) {
    try {
      var res = host.fetch({
        url: order[j] + "/api/edge/request",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
          Referer: order[j] + (refererPath || "/"),
          "User-Agent": USER_AGENT
        },
        timeoutMs: 25000,
        limit: 6 * 1024 * 1024,
        acceptStatus: [400, 403, 404, 500]
      });
      var parsed = JSON.parse(String(res.body || ""));
      if (parsed && parsed.status === 1 && parsed.data) {
        rememberBase(order[j]);
        return { data: parsed.data, base: order[j] };
      }
      lastError = new Error("51短劇 接口返回異常");
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("51短劇 接口連不上");
}

function detail(sourceId) {
  var sid = String(sourceId || "");
  if (!/^\d+$/.test(sid)) {
    throw new Error("51短劇 條目 ID 無效");
  }
  var got = apiJson("/api/videos/" + sid, "/video/" + sid + "/");
  var d = got.data;
  var episodes = Array.isArray(d.episodes) ? d.episodes.slice() : [];
  episodes.sort(function (a, b) {
    return (Number(a.ep_num) || 0) - (Number(b.ep_num) || 0);
  });
  if (!episodes.length) {
    var count = Number(d.episode_count) || 1;
    for (var i = 1; i <= count; i++) {
      episodes.push({ ep_num: i, title: "第" + i + "集" });
    }
  }
  var tags = Array.isArray(d.tags) ? d.tags.map(function (t) { return String(t); }).filter(Boolean) : [];
  var chapters = episodes.map(function (ep, index) {
    var epNum = Number(ep.ep_num) || (index + 1);
    return {
      id: host.chapterId(sid, String(epNum)),
      source: host.source,
      title: String(epNum),
      currentEpisode: epNum,
      pageUrl: got.base + "/video/" + sid + "/",
      referer: got.base + "/",
      vip: false
    };
  });
  var categoryName = "";
  if (Array.isArray(d.breadcrumb) && d.breadcrumb.length) {
    categoryName = String(d.breadcrumb[d.breadcrumb.length - 1].name || "");
  }
  var drama = {
    id: host.dramaId(sid),
    source: host.source,
    sourceId: sid,
    title: String(d.title || sid),
    name: String(d.title || sid),
    intro: String(d.description || ""),
    cover: String(d.cover || ""),
    tags: tags,
    categoryName: categoryName,
    onlineDate: String(d.created_at || "").slice(0, 10),
    totalEpisode: chapters.length
  };
  return { drama: drama, chapters: chapters };
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var parts = String(chapter.id || "").split(":");
  var sid = parts.length >= 2 ? parts[parts.length - 2] : "";
  var ep = parts.length >= 1 ? parts[parts.length - 1] : "";
  if (!/^\d+$/.test(sid) || !/^\d+$/.test(ep)) {
    throw new Error("51短劇 这一集缺少播放參數");
  }
  var got = apiJson("/api/videos/" + sid + "/play?ep=" + ep + "&page_texts=0", "/video/" + sid + "/");
  var url = String(got.data.video_url || "");
  if (!/^https?:\/\//.test(url)) {
    throw new Error("51短劇 播放接口没有返回播放地址");
  }
  return { url: url, referer: got.base + "/video/" + sid + "/", quality: 0, label: "" };
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia
};
