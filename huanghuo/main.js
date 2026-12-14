// 黄火短劇 (huanghuo.ai) module for Hopeapp.
// Public JSON API: /api/v1/works (list/search), /api/v1/works/{slug}
// (detail), /api/v1/works/{slug}/units (episodes), /api/v1/units/{token}
// (playlist_url). Covers come back as site-proxy URLs (/media/img?...)
// which serve plain PNG, so they pass through untouched. Ported from
// the iDuanju huanghuo plugin, rewritten to the Hopeapp contract.
var SITE = "https://huanghuo.ai";
var USER_AGENT = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
var PAGE_SIZE = 20;

var CATEGORIES = [
  { id: "short", name: "短劇" },
  { id: "manju", name: "漫劇" },
  { id: "adult", name: "成人" }
];

function str(value) {
  return value === undefined || value === null ? "" : String(value);
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function apiGet(path, params) {
  var query = [];
  if (params) {
    for (var key in params) {
      var value = params[key];
      if (value !== undefined && value !== null && value !== "") {
        query.push(encodeURIComponent(key) + "=" + encodeURIComponent(String(value)));
      }
    }
  }
  var url = SITE + path + (query.length ? "?" + query.join("&") : "");
  var res = host.fetch({
    url: url,
    headers: { "User-Agent": USER_AGENT, Accept: "application/json", Referer: SITE + "/" },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  if (res.status && res.status !== 200) {
    throw new Error("黄火短劇 請求失敗（HTTP " + res.status + "）");
  }
  var data = null;
  try {
    data = JSON.parse(String(res.body || ""));
  } catch (error) {
    data = null;
  }
  if (!data || typeof data !== "object") {
    throw new Error("黄火短劇 站點返回無法解析");
  }
  return data;
}

function absUrl(value) {
  var url = str(value).trim();
  if (!url) {
    return "";
  }
  if (url.indexOf("//") === 0) {
    return "https:" + url;
  }
  if (/^https?:\/\//i.test(url)) {
    return url;
  }
  if (url.charAt(0) === "/") {
    return SITE + url;
  }
  return SITE + "/" + url;
}

function cardOf(work) {
  var sid = str(work && work.slug);
  var title = str(work && work.title);
  var cover = absUrl(work && (work.cover_url || (work.cover && work.cover.url) || ""));
  var remark = str(work && work.latest_unit_label);
  if (!remark && work && work.rating) {
    remark = "評分 " + work.rating;
  }
  return {
    id: host.dramaId(sid),
    source: host.source,
    sourceId: sid,
    title: title,
    name: title,
    desc: str(work && work.synopsis),
    intro: str(work && work.synopsis),
    cover: cover,
    coverUrl: cover,
    remark: remark,
    badge: remark,
    totalEpisode: 0,
    episodeCount: 0
  };
}

function listWorks(params, page) {
  var query = {};
  for (var key in params) {
    query[key] = params[key];
  }
  query.limit = PAGE_SIZE;
  query.page = pageOf(page);
  var data = apiGet("/api/v1/works", query);
  var rows = Array.isArray(data.data) ? data.data : [];
  var items = [];
  for (var i = 0; i < rows.length; i++) {
    if (rows[i] && rows[i].slug) {
      items.push(cardOf(rows[i]));
    }
  }
  var meta = data.meta || {};
  return { items: items, hasMore: meta.has_more === true || items.length >= PAGE_SIZE };
}

function validCategory(category) {
  if (category === "" || category === undefined || category === null) {
    return true;
  }
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === String(category)) {
      return true;
    }
  }
  return false;
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function catalogPage(page, category, filters) {
  var cat = String(category || "short");
  if (!validCategory(cat) || cat === "") {
    cat = "short";
  }
  return listWorks({ sort: "latest", type: cat }, page);
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  return listWorks({ q: keyword }, page);
}

function unitsOf(slug) {
  var data = apiGet("/api/v1/works/" + encodeURIComponent(slug) + "/units");
  var rows = Array.isArray(data.data) ? data.data : [];
  rows = rows.filter(function (u) {
    return u && Number(u.idx) > 0;
  });
  rows.sort(function (a, b) {
    return Number(a.idx) - Number(b.idx);
  });
  return rows;
}

function detail(sourceId) {
  var sid = String(sourceId || "").trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9-]{0,127}$/.test(sid)) {
    throw new Error("黄火短劇 條目 ID 無效");
  }
  var work = apiGet("/api/v1/works/" + encodeURIComponent(sid));
  if (!work || !work.slug) {
    throw new Error("黄火短劇 沒有找到這一部");
  }
  var units = unitsOf(sid);
  if (!units.length) {
    throw new Error("黄火短劇 這一部暫無選集");
  }
  var cover = absUrl(work.cover_url || (work.cover && work.cover.url) || "");
  var genres = [];
  if (Array.isArray(work.genres)) {
    work.genres.forEach(function (g) {
      var name = (g && g.name_i18n && g.name_i18n.zh) || (g && g.slug) || "";
      if (name && genres.indexOf(name) < 0) {
        genres.push(name);
      }
    });
  }
  var intro = str(work.synopsis);
  if (genres.length) {
    intro = intro ? genres.join(" / ") + "\n\n" + intro : genres.join(" / ");
  }
  var drama = {
    id: host.dramaId(sid),
    source: host.source,
    sourceId: sid,
    title: str(work.title),
    name: str(work.title),
    desc: intro,
    intro: intro,
    cover: cover,
    coverUrl: cover,
    tags: genres.slice(0, 24),
    categoryName: genres.length ? genres[0] : "",
    onlineDate: "",
    totalEpisode: units.length,
    episodeCount: units.length
  };
  var chapters = units.map(function (unit) {
    var idx = Number(unit.idx);
    return {
      id: host.chapterId(sid, String(idx)),
      source: host.source,
      title: String(idx),
      currentEpisode: idx,
      pageUrl: SITE + "/works/" + sid,
      referer: SITE + "/"
    };
  });
  return { drama: drama, chapters: chapters };
}

function resolveMedia(task) {
  var dramaId = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  var sid = dramaId.indexOf(prefix) === 0 ? dramaId.slice(prefix.length).trim() : "";
  var chapter = (task && task.chapter) || {};
  var epIndex = Number(chapter.currentEpisode) || 0;
  if (!epIndex) {
    var cid = String(chapter.id || (task && task.chapterId) || "");
    var pos = cid.lastIndexOf(":");
    epIndex = Number(pos >= 0 ? cid.slice(pos + 1) : cid) || 0;
  }
  if (!sid || !epIndex) {
    throw new Error("黄火短劇 播放信息無效，請刷新詳情");
  }
  var units = unitsOf(sid);
  var token = "";
  for (var i = 0; i < units.length; i++) {
    if (Number(units[i].idx) === epIndex) {
      token = str(units[i].token);
      break;
    }
  }
  if (!token) {
    throw new Error("黄火短劇 這一集編號無效");
  }
  var unit = apiGet("/api/v1/units/" + encodeURIComponent(token));
  var streamUrl = absUrl(unit.playlist_url || unit.video_url || "");
  if (!streamUrl) {
    throw new Error("黄火短劇 這一集暫無可播放地址");
  }
  return host.prepareWebMedia({ url: streamUrl, referer: SITE + "/", label: "原画 · HLS" }, "黄火短劇");
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia
};
