// 荔枝短劇 (liz01.com) module for Hopeapp.
// Ported from the upstream i短剧 plugin com.idj.bundled.lizhi
// (research 2026-12-05: fully free, no VIP wall).
// JSON API at /api/v1: /drama/list, /rank, /search, /drama/{id},
// /drama/{id}/episodes. Playback: the episode page /drama/{id}/ep-{n}/
// embeds a signed manifest.m3u8 URL (AES-128 HLS, absolute key and
// segment URLs on the CDN). Site covers (www.xnimgaaa.com) are
// AES-128-CBC encrypted images; the Hopeapp cover cache decrypts
// them on download (nativeDecodeCover), so cover URLs pass through.
var SITE = "https://liz01.com";
var API = SITE + "/api/v1";
var USER_AGENT = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
var PAGE_SIZE = 50;

var CATEGORIES = [
  { id: "all", name: "全部短劇" },
  { id: "hot", name: "熱門" },
  { id: "rank", name: "熱播周榜" },
  { id: "c390", name: "都市" },
  { id: "c397", name: "現言" },
  { id: "c408", name: "古裝" },
  { id: "c415", name: "玄幻" },
  { id: "c391", name: "商戰" },
  { id: "c409", name: "古言" },
  { id: "c416", name: "仙俠" },
  { id: "c392", name: "戰神" },
  { id: "c399", name: "甜寵" },
  { id: "c417", name: "奇幻" },
  { id: "c394", name: "逆襲" },
  { id: "c400", name: "青春" },
  { id: "c411", name: "權謀" },
  { id: "c418", name: "科幻" },
  { id: "c395", name: "動作" },
  { id: "c402", name: "家庭" },
  { id: "c404", name: "穿越" },
  { id: "c454", name: "男同" }
];

function fetchRaw(url, referer) {
  var res = host.fetch({
    url: url,
    headers: {
      Referer: referer || SITE + "/",
      "User-Agent": USER_AGENT,
      Accept: "application/json, text/plain, */*"
    },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  return String(res.body || "");
}

function qs(params) {
  var parts = [];
  for (var key in params) {
    if (params[key] === undefined || params[key] === null || params[key] === "") {
      continue;
    }
    parts.push(encodeURIComponent(key) + "=" + encodeURIComponent(params[key]));
  }
  return parts.length ? "?" + parts.join("&") : "";
}

function api(path, params) {
  var body = fetchRaw(API + path + qs(params || {}));
  var parsed = JSON.parse(body);
  if (!parsed || parsed.success === false) {
    throw new Error("荔枝短劇 接口返回異常");
  }
  return parsed.data;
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

function itemOf(row, categoryName) {
  if (!row || row.id === undefined || row.id === null) {
    return null;
  }
  var sourceId = String(row.id);
  var title = String(row.title || "").replace(/\s+/g, " ").trim() || sourceId;
  var remarkParts = [];
  if (row.totalEpisodes) {
    remarkParts.push(row.totalEpisodes + "集");
  }
  if (row.displayViewText) {
    remarkParts.push(row.displayViewText + "熱度");
  }
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: title,
    name: title,
    cover: String(row.coverUrl || ""),
    remark: remarkParts.join(" · "),
    categoryName: categoryName || ""
  };
}

function pageOf(data) {
  if (!data) {
    return null;
  }
  if (data.page) {
    return data.page;
  }
  if (data.result && data.result.page) {
    return data.result.page;
  }
  return data;
}

function listResult(data, categoryName) {
  var page = pageOf(data);
  var rows = (page && page.items) || [];
  var items = [];
  for (var i = 0; i < rows.length; i++) {
    var item = itemOf(rows[i], categoryName);
    if (item) {
      items.push(item);
    }
  }
  var hasMore = false;
  if (page) {
    if (page.hasMore !== undefined && page.hasMore !== null) {
      hasMore = !!page.hasMore;
    } else if (page.total !== undefined && page.total !== null) {
      hasMore = Number(page.page || 1) * Number(page.size || PAGE_SIZE) < Number(page.total);
    }
  }
  return { items: items, hasMore: hasMore };
}

function catalogPage(page, category, filters) {
  var cat = categoryOf(category);
  if (!cat) {
    throw new Error("荔枝短劇 没有分类 " + category);
  }
  var current = page > 0 ? page : 1;
  if (cat.id === "rank") {
    var data = api("/rank", { page: current, size: 20 });
    var rows = (data && data.items) || [];
    var items = [];
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i] || {};
      var item = itemOf(row.drama || row, cat.name);
      if (item) {
        if (row.rankNo) {
          item.remark = "第" + row.rankNo + "名" + (item.remark ? " · " + item.remark : "");
        }
        items.push(item);
      }
    }
    var hasMore = false;
    if (data && data.hasMore !== undefined && data.hasMore !== null) {
      hasMore = !!data.hasMore;
    } else if (data && data.total !== undefined && data.total !== null) {
      hasMore = current * 20 < Number(data.total);
    }
    return { items: items, hasMore: hasMore };
  }
  var params = { page: current, size: PAGE_SIZE, sort: cat.id === "hot" ? "hot" : "new" };
  if (/^c\d+$/.test(cat.id)) {
    params.categoryId = cat.id.slice(1);
  }
  return listResult(api("/drama/list", params), cat.name);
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
  return listResult(api("/search", { keyword: keyword, page: current, size: PAGE_SIZE }), "");
}

function detail(sourceId) {
  var sid = String(sourceId || "").replace(/[^0-9]/g, "");
  if (!sid) {
    throw new Error("荔枝短劇 條目 ID 無效");
  }
  var d = api("/drama/" + sid, null);
  if (!d || d.id === undefined || d.id === null) {
    throw new Error("荔枝短劇 没有找到这一部影片");
  }
  var episodes = [];
  try {
    var eps = api("/drama/" + sid + "/episodes", null);
    if (Array.isArray(eps)) {
      episodes = eps;
    }
  } catch (error) {}
  var chapters = [];
  for (var i = 0; i < episodes.length; i++) {
    var ep = episodes[i] || {};
    if (ep.available === false || ep.episodeId === undefined || ep.episodeId === null) {
      continue;
    }
    var epNum = Number(ep.epNo) || (chapters.length + 1);
    chapters.push({
      id: host.chapterId(sid, String(epNum)),
      source: host.source,
      title: String(epNum),
      currentEpisode: epNum,
      pageUrl: SITE + "/drama/" + sid + "/ep-" + epNum + "/",
      referer: SITE + "/drama/" + sid + "/",
      vip: false
    });
  }
  if (!chapters.length) {
    var count = Number(d.totalEpisodes) || 1;
    for (var n = 1; n <= count; n++) {
      chapters.push({
        id: host.chapterId(sid, String(n)),
        source: host.source,
        title: String(n),
        currentEpisode: n,
        pageUrl: SITE + "/drama/" + sid + "/ep-" + n + "/",
        referer: SITE + "/drama/" + sid + "/",
        vip: false
      });
    }
  }
  var tags = [];
  if (Array.isArray(d.tags)) {
    for (var t = 0; t < d.tags.length && tags.length < 12; t++) {
      var tagName = String((d.tags[t] && d.tags[t].name) || "");
      if (tagName && tags.indexOf(tagName) < 0) {
        tags.push(tagName);
      }
    }
  }
  var drama = {
    id: host.dramaId(sid),
    source: host.source,
    sourceId: sid,
    title: String(d.title || sid),
    name: String(d.title || sid),
    intro: String(d.description || ""),
    cover: String(d.coverUrl || ""),
    tags: tags,
    categoryName: tags.length ? tags[0] : "",
    onlineDate: String(d.publishedAt || "").slice(0, 10),
    totalEpisode: chapters.length
  };
  return { drama: drama, chapters: chapters };
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var parts = String(chapter.id || "").split(":");
  var sid = parts.length >= 2 ? parts[parts.length - 2] : "";
  var ep = parts.length >= 1 ? parts[parts.length - 1] : "";
  var pageUrl = chapter.pageUrl || "";
  if (!pageUrl && /^\d+$/.test(sid) && /^\d+$/.test(ep)) {
    pageUrl = SITE + "/drama/" + sid + "/ep-" + ep + "/";
  }
  if (!pageUrl) {
    throw new Error("荔枝短劇 这一集缺少播放页地址");
  }
  var html = fetchRaw(pageUrl, SITE + "/");
  var match = /"contentUrl"\s*:\s*"([^"]*?manifest\.m3u8[^"]*)"/.exec(html);
  var url = match ? match[1] : "";
  if (!url) {
    match = /\/api\/v1\/cdn\/video\/[0-9a-fA-F-]{36}\/manifest\.m3u8[^"'\\\s<>]*/.exec(html);
    url = match ? match[0] : "";
  }
  url = url.replace(/\\u002F/gi, "/").replace(/\\u0026/gi, "&").replace(/\\\//g, "/").replace(/&amp;/g, "&").replace(/\\+$/, "");
  if (!url) {
    throw new Error("荔枝短劇 播放页没有返回播放地址");
  }
  if (!/^https?:\/\//i.test(url)) {
    url = SITE + url;
  }
  return { url: url, referer: pageUrl, quality: 0, label: "" };
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia
};
