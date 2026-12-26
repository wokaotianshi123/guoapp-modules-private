var SITE = "https://91crdjai.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

var CATEGORIES = [
  { id: "duanju", name: "成人短劇", path: "/duanju/" },
  { id: "manju", name: "成人漫劇", path: "/manju/" },
  { id: "zhenrenju", name: "真人劇", path: "/zhenrenju/" },
  { id: "shipin", name: "成人視頻", path: "/shipin/" },
  { id: "paihang", name: "熱播榜", path: "/paihang/" }
];

var CATEGORY_MAP = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CATEGORY_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
}

var FILTER_GROUPS = [
  {
    id: "sort",
    name: "排序",
    options: [
      { id: "new", name: "最新" },
      { id: "hot", name: "最熱" }
    ]
  }
];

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

function absUrl(url) {
  var u = decodeHtml(url);
  if (!u || u.indexOf("data:image") === 0) {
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

function fetchHtml(url, referer) {
  var res = host.fetch({
    url: url,
    followRedirects: true,
    headers: {
      "User-Agent": USER_AGENT,
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.7",
      "Referer": referer || SITE + "/"
    },
    timeoutMs: 20000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var status = (res && res.status) || 200;
  if (status < 200 || status >= 300) {
    throw new Error("91成人短劇請求失敗（HTTP " + status + "）");
  }
  return String((res && res.body) || "");
}

function postJson(url, body, referer) {
  var res = host.fetch({
    method: "POST",
    url: url,
    headers: {
      "User-Agent": USER_AGENT,
      "Accept": "application/json,text/plain,*/*",
      "Content-Type": "application/json",
      "X-Requested-With": "XMLHttpRequest",
      "Origin": SITE,
      "Referer": referer || SITE + "/"
    },
    body: JSON.stringify(body || {}),
    timeoutMs: 15000,
    limit: 2 * 1024 * 1024,
    acceptStatus: [400, 401, 403, 404, 500]
  });
  var status = (res && res.status) || 200;
  if (status < 200 || status >= 300) {
    throw new Error("91成人短劇介面失敗（HTTP " + status + "）");
  }
  return JSON.parse(String((res && res.body) || "{}"));
}

function encodeSid(path) {
  var clean = String(path || "").replace(/^https?:\/\/[^/]+/i, "");
  clean = clean.replace(/^\/+|\/+$/g, "");
  return clean.replace(/\//g, "~");
}

function decodeSid(sourceId) {
  var raw = String(sourceId || "").trim();
  if (!raw) {
    return "";
  }
  if (/^https?:\/\//i.test(raw)) {
    raw = raw.replace(/^https?:\/\/[^/]+/i, "");
  }
  raw = raw.replace(/^\/+|\/+$/g, "");
  return "/" + raw.replace(/~/g, "/") + "/";
}

function cardsFromHtml(html, categoryName) {
  var items = [];
  var seen = {};
  var blocks = String(html || "").split(/<a\s+class="card"\s+href="/i);
  for (var i = 1; i < blocks.length; i++) {
    var chunk = blocks[i].slice(0, 2600);
    var hrefM = /^([^"]+)"/i.exec(chunk);
    if (!hrefM) {
      continue;
    }
    var href = decodeHtml(hrefM[1]);
    if (!/^\/(?:duanju|manju|zhenrenju|shipin)\/\d+/i.test(href)) {
      continue;
    }
    var sid = encodeSid(href);
    if (!sid || seen[sid]) {
      continue;
    }
    seen[sid] = true;

    var imgM = /data-src="([^"]+)"/i.exec(chunk) || /<img[^>]*src="([^"]+)"/i.exec(chunk);
    var cover = imgM ? absUrl(imgM[1]) : "";

    var titleM = /<h3>([\s\S]*?)<\/h3>/i.exec(chunk) || /alt="([^"]+)"/i.exec(chunk);
    var title = titleM ? stripTags(titleM[1]) : sid;

    var epM = /class="eps-flag"[^>]*>([\s\S]*?)<\/span>/i.exec(chunk);
    var epText = epM ? stripTags(epM[1]) : "";
    var totalEp = 1;
    var numM = /(\d+)\s*集/.exec(epText);
    if (numM) {
      totalEp = parseInt(numM[1], 10) || 1;
    }

    var scoreM = /class="score"[^>]*>([\s\S]*?)<\/span>/i.exec(chunk);
    var score = scoreM ? stripTags(scoreM[1]) : "";
    var tags = [];
    if (epText) {
      tags.push(epText);
    }
    if (score) {
      tags.push(score);
    }

    items.push({
      id: host.dramaId(sid),
      source: host.source,
      sourceId: sid,
      title: title,
      name: title,
      desc: epText,
      intro: epText,
      cover: cover,
      coverUrl: cover,
      tags: tags,
      categoryName: categoryName || "成人短劇",
      onlineDate: "",
      totalEpisode: totalEp,
      episodeCount: totalEp
    });
  }
  return items;
}

function hasNextPage(html, currentPage) {
  var next = currentPage + 1;
  var text = String(html || "");
  var pagesM = /data-pages="(\d+)"/i.exec(text);
  if (pagesM) {
    var totalPages = parseInt(pagesM[1], 10) || 0;
    if (totalPages > 0) {
      return currentPage < totalPages;
    }
  }
  return text.indexOf("/page/" + next + "/") >= 0 ||
    text.indexOf("page=" + next) >= 0 ||
    /<a[^>]*class="[^"]*pg-next[^"]*"[^>]*href=/i.test(text);
}

function validCategory(category) {
  return !!CATEGORY_MAP[String(category || "")];
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function filters(category) {
  if (String(category || "") === "paihang") {
    return [];
  }
  return FILTER_GROUPS;
}

function catalogPage(page, category, activeFilters) {
  var current = pageOf(page);
  var def = CATEGORY_MAP[String(category || "")] || CATEGORIES[0];
  var sort = (activeFilters && activeFilters.sort === "hot") ? "hot" : "";
  var url = SITE + def.path + (current > 1 ? ("page/" + current + "/") : "");
  if (sort) {
    url += "?sort=" + encodeURIComponent(sort);
  }
  var html = fetchHtml(url, SITE + "/");
  var items = cardsFromHtml(html, def.name);
  return { items: items, hasMore: items.length > 0 && hasNextPage(html, current) };
}

function search(page, query) {
  var kw = stripTags(query);
  if (!kw) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var url = SITE + "/search/?keyword=" + encodeURIComponent(kw) + (current > 1 ? ("&page=" + current) : "");
  var html = fetchHtml(url, SITE + "/");
  var items = cardsFromHtml(html, "");
  return { items: items, hasMore: items.length > 0 && hasNextPage(html, current) };
}

function parsePlayInitialData(html) {
  var m = /id="playInitialData"[^>]*>([\s\S]*?)<\/script>/i.exec(String(html || ""));
  if (!m) {
    return null;
  }
  try {
    return JSON.parse(m[1]);
  } catch (e) {
    return null;
  }
}

function detail(sourceId) {
  var rel = decodeSid(sourceId);
  if (!rel) {
    throw new Error("91成人短劇編號無效");
  }
  var sid = encodeSid(rel);
  var detailUrl = SITE + rel;
  var playUrl = detailUrl + "1/";
  var html = fetchHtml(playUrl, detailUrl);
  var init = parsePlayInitialData(html);
  if (!init) {
    html = fetchHtml(detailUrl, SITE + "/");
    init = parsePlayInitialData(html);
  }

  var title = (init && init.title) ? stripTags(init.title) : "";
  if (!title) {
    var h1M = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
    title = h1M ? stripTags(h1M[1]) : sid;
  }
  var cover = (init && init.poster) ? absUrl(init.poster) : "";
  var intro = (init && init.description) ? stripTags(init.description) : "";
  var tags = [];
  if (init && init.tracking && init.tracking.drama_tag_name) {
    String(init.tracking.drama_tag_name).split(",").forEach(function (t) {
      var ct = stripTags(t);
      if (ct && tags.indexOf(ct) < 0) {
        tags.push(ct);
      }
    });
  }

  var eps = (init && Array.isArray(init.eps) && init.eps.length) ? init.eps : [{ n: 1, title: "第1集" }];
  var videoId = (init && init.id) ? String(init.id) : "";
  if (!videoId) {
    var idM = /\/(\d+)-/.exec(rel);
    if (idM) {
      videoId = idM[1];
    }
  }

  var chapters = eps.map(function (ep, idx) {
    var n = Number(ep.n) || (idx + 1);
    return {
      id: host.chapterId(sid, String(videoId ? (videoId + "_" + n) : n)),
      source: host.source,
      title: ep.title ? stripTags(ep.title) : ("第" + n + "集"),
      currentEpisode: n,
      pageUrl: detailUrl + n + "/",
      referer: detailUrl
    };
  });

  var drama = {
    id: host.dramaId(sid),
    source: host.source,
    sourceId: sid,
    title: title,
    name: title,
    desc: intro,
    intro: intro,
    cover: cover,
    coverUrl: cover,
    tags: tags,
    categoryName: (init && init.tracking && init.tracking.drama_type_name) || "成人短劇",
    onlineDate: "",
    totalEpisode: chapters.length,
    episodeCount: chapters.length
  };
  return { drama: drama, chapters: chapters };
}

function resolveMedia(task) {
  var ch = (task && task.chapter) || {};
  var pageUrl = String(ch.pageUrl || "");
  var epNum = Number(ch.currentEpisode) || 1;
  var videoId = "";

  var m = /\/(\d+)(?:-[^/]+)?\/(\d+)\/?$/.exec(pageUrl);
  if (m) {
    videoId = m[1];
    epNum = Number(m[2]) || epNum;
  } else {
    var parts = String(ch.id || "").split(":");
    var last = parts[parts.length - 1] || "";
    var pm = /^(\d+)_(\d+)$/.exec(last);
    if (pm) {
      videoId = pm[1];
      epNum = Number(pm[2]) || epNum;
    }
  }

  if (!videoId) {
    throw new Error("91成人短劇播放資訊無效");
  }

  function extractPayload(raw) {
    if (!raw || typeof raw !== "object") {
      return {};
    }
    if (raw.data && typeof raw.data === "object") {
      return raw.data;
    }
    return raw;
  }

  var isShipin = /\/shipin\//i.test(pageUrl);
  var urlsToTry = isShipin
    ? [
        SITE + "/api/videos/" + videoId + "/playback",
        SITE + "/api/videos/" + videoId + "/episodes/" + epNum + "/playback"
      ]
    : [
        SITE + "/api/videos/" + videoId + "/episodes/" + epNum + "/playback",
        SITE + "/api/videos/" + videoId + "/playback"
      ];

  var raw = null;
  var payload = {};
  var mainUrl = "";
  var hevcUrl = "";
  var lastErr = "";

  for (var ui = 0; ui < urlsToTry.length; ui++) {
    try {
      raw = postJson(urlsToTry[ui], {}, pageUrl || SITE + "/");
      payload = extractPayload(raw);
      var streams = (payload && payload.streams) || (raw && raw.streams) || {};
      mainUrl = absUrl(streams.main || payload.url || payload.src || (raw && raw.url) || "");
      hevcUrl = absUrl(streams.hevc || "");
      if (!mainUrl && hevcUrl) {
        mainUrl = hevcUrl;
      }
      if (mainUrl) {
        break;
      }
      if (raw && (raw.msg || raw.message || raw.error)) {
        lastErr = String(raw.msg || raw.message || raw.error);
      }
    } catch (e) {
      lastErr = String(e && e.message ? e.message : e);
    }
  }

  if (!mainUrl) {
    var hint = lastErr ? ("：" + lastErr) : (raw ? ("（keys=" + Object.keys(raw).join(",") + "）") : "");
    throw new Error("91成人短劇未取得播放地址" + hint);
  }

  var cdn = (payload && payload.cdn) || (raw && raw.cdn) || {};
  var headers = {};
  if (cdn.authKey && cdn.authValue) {
    headers[cdn.authKey] = cdn.authValue;
  }
  if (cdn.app) {
    headers["x-cdn-app"] = String(cdn.app);
  }
  var creds = {
    userAgent: USER_AGENT,
    referer: pageUrl || SITE + "/",
    origin: SITE,
    headers: headers
  };
  var isHls = /\.m3u8(?:[?#]|$)/i.test(mainUrl);
  var variants = [{
    url: mainUrl,
    referer: pageUrl || SITE + "/",
    quality: 1080,
    label: isHls ? "HLS" : "MP4",
    credentials: creds
  }];
  if (hevcUrl && hevcUrl !== mainUrl) {
    variants.push({
      url: hevcUrl,
      referer: pageUrl || SITE + "/",
      quality: 1080,
      label: "HEVC",
      credentials: creds
    });
  }
  return {
    url: mainUrl,
    referer: pageUrl || SITE + "/",
    quality: 1080,
    label: variants[0].label,
    credentials: creds,
    variants: variants
  };
}

function suggestions(query) {
  try {
    var kw = stripTags(query);
    if (!kw || kw.length > 80) {
      return [];
    }
    var res = search(1, kw);
    var out = [];
    for (var i = 0; i < res.items.length && out.length < 8; i++) {
      var t = res.items[i].title;
      if (t && out.indexOf(t) < 0) {
        out.push(t);
      }
    }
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
  var res = catalogPage(page, "duanju", { sort: "hot" });
  var items = res.items.filter(function (it) {
    return !exclude[it.id] && !exclude[it.sourceId];
  });
  return { items: items, cursor: page + 1, hasMore: res.hasMore };
}

function coverAddress(drama, id) {
  if (drama && (drama.cover || drama.coverUrl)) {
    return drama.cover || drama.coverUrl;
  }
  var sid = String(id || (drama && drama.sourceId) || "").trim();
  return detail(sid).drama.cover;
}

function needsExtraMetadata(drama) {
  if (!drama) {
    return false;
  }
  return !drama.intro && !drama.desc;
}

function extraMetadata(drama, id) {
  try {
    var sid = String(id || (drama && drama.sourceId) || "").trim();
    return detail(sid).drama;
  } catch (e) {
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
