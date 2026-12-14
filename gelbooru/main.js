// Gelbooru (gelbooru.com) module for Hopeapp — generic comic
// capability (capabilities: ["search", "comic"], manifest comic:true,
// adult:true). HTML transport, no login: list page
// (index.php?page=post&s=list&tags=...&pid=...) and detail page
// (index.php?page=post&s=view&id=...), the same routes the iDuanju
// hp-gelbooru plugin uses. The JSON dapi
// (index.php?page=dapi&s=post&q=index&json=1) is NOT used: since
// 2025-08 Gelbooru requires a per-account api_key + user_id there
// (anonymous requests get 401), so the public HTML pages are the
// only keyless route. Tag metatags work the same in both: rating:
// (general/sensitive/questionable/explicit) and sort: (score/id/
// updated, :desc). Gelbooru is a per-post image gallery, fitted to
// the comic contract like danbooru: catalog item = post (cover =
// thumbnail), detail = single chapter "1", comicPages = [original
// file URL]. Video posts (mp4/webm) cannot be told apart on the
// list page; they are rejected in detail/comicPages. Image files
// live on img*.gelbooru.com; the plugin sends Referer
// https://gelbooru.com/ for images, so comicPages/chapter set it
// defensively (the reader supports per-page referer).
// resolveMedia throws: images are read, not played.
//
// LIVE-UNVERIFIED (2026-12-03): gelbooru.com answers 429 to every
// datacenter egress available here (Muse VM, InstaBox, Oracle
// micro) and the image CDN is unreachable from the VM, so parsing
// is verified against fixtures shaped from the plugin's selectors
// only. Needs an in-app/device check. browserFetch is declared
// (plugin declares a cloudflare permission) so a challenge page
// can self-heal through in-app WebView verification.
var SITE = "https://gelbooru.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
var PAGE_SIZE = 42;
var IMAGE_EXT_RE = /\.(jpg|jpeg|png|gif|webp|avif)(\?|#|$)/i;

// Gelbooru has a single popularity signal (score). danbooru's
// rank/score split maps to updated/score here: 熱門 = most
// recently updated (active), 評分 = top scored, 最新 = newest id.
var CATEGORIES = [
  { id: "popular", name: "熱門", order: "updated" },
  { id: "score", name: "評分", order: "score" },
  { id: "latest", name: "最新", order: "date" }
];
var CATEGORY_MAP = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CATEGORY_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
}

var FILTER_GROUPS = [
  {
    id: "rating",
    name: "分級",
    options: [
      { id: "", name: "全部" },
      { id: "general", name: "General 安全" },
      { id: "sensitive", name: "Sensitive 擦邊" },
      { id: "questionable", name: "Questionable 限制級" },
      { id: "explicit", name: "Explicit R18" }
    ]
  },
  {
    id: "sort",
    name: "排序",
    options: [
      { id: "", name: "跟分類" },
      { id: "date", name: "最新" },
      { id: "score", name: "評分" },
      { id: "updated", name: "熱門" }
    ]
  }
];
var FILTER_ALLOWED = {};
FILTER_GROUPS.forEach(function (g) {
  var set = {};
  g.options.forEach(function (o) { set[o.id] = true; });
  FILTER_ALLOWED[g.id] = set;
});
var SORT_TAG = { date: "sort:id:desc", score: "sort:score:desc", updated: "sort:updated:desc" };

function checkChallenge(body) {
  var head = String(body || "").slice(0, 16384);
  if (head.indexOf("Just a moment") >= 0 ||
      head.indexOf("challenges.cloudflare.com") >= 0 ||
      head.indexOf("_cf_chl_opt") >= 0) {
    throw new Error("Gelbooru CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
}

function fetchHtml(path) {
  var res = host.fetch({
    url: SITE + path,
    headers: { "User-Agent": USER_AGENT, Referer: SITE + "/", Accept: "text/html" },
    timeoutMs: 30000,
    limit: 8 * 1024 * 1024,
    acceptStatus: [403, 404, 429, 500, 503]
  });
  var body = String((res && res.body) || "");
  if ((res && res.status === 429) || body.indexOf("429 Too Many Requests") >= 0) {
    throw new Error("Gelbooru 請求太頻密，請稍後再試");
  }
  checkChallenge(body);
  if (!body || body.indexOf("<") < 0) {
    throw new Error("Gelbooru 沒有返回頁面");
  }
  return body;
}

function decodeHtml(text) {
  return String(text || "")
    .replace(/&#x([0-9a-f]+);/gi, function (m, hex) { return String.fromCharCode(parseInt(hex, 16)); })
    .replace(/&#(\d+);/g, function (m, dec) { return String.fromCharCode(parseInt(dec, 10)); })
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function stripTags(html) {
  return decodeHtml(String(html || "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

// Resolves relative/protocol-relative URLs against the site and
// keeps only https *.gelbooru.com URLs (plugin siteUrl rule).
function gelUrl(value) {
  var url = decodeHtml(String(value || "")).trim();
  if (!url) {
    return "";
  }
  if (url.indexOf("//") === 0) {
    url = "https:" + url;
  } else if (url.indexOf("/") === 0) {
    url = SITE + url;
  } else if (!/^https?:\/\//i.test(url)) {
    url = SITE + "/" + url;
  }
  return /^https:\/\/([a-z0-9-]+\.)*gelbooru\.com\//i.test(url) ? url : "";
}

function attrValue(tag, name) {
  var re = new RegExp("\\b" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)')", "i");
  var m = re.exec(String(tag || ""));
  return m ? (m[1] !== undefined ? m[1] : m[2]) : "";
}

function validCategory(category) {
  return !!CATEGORY_MAP[String(category)];
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function filters(category) {
  if (!CATEGORY_MAP[String(category)]) {
    return [];
  }
  return FILTER_GROUPS.map(function (g) {
    return {
      id: g.id,
      name: g.name,
      options: g.options.map(function (o) { return { id: o.id, name: o.name }; })
    };
  });
}

function filterValue(filtersArg, groupId) {
  if (!filtersArg) {
    return "";
  }
  var raw = String(filtersArg[groupId] || "");
  return FILTER_ALLOWED[groupId] && FILTER_ALLOWED[groupId][raw] ? raw : "";
}

// Builds the tags query (plugin rule): a set filter wins over the
// user's own rating:/sort: metatags; unset filters leave user
// metatags untouched.
function buildTags(words, rating, sortKey) {
  var out = (words || []).slice();
  if (rating) {
    out = out.filter(function (w) { return !/^-?rating:/i.test(w); });
  }
  if (sortKey) {
    out = out.filter(function (w) { return !/^-?sort:/i.test(w); });
  }
  if (rating) {
    out.push("rating:" + rating);
  }
  if (sortKey && SORT_TAG[sortKey]) {
    out.push(SORT_TAG[sortKey]);
  }
  return out.join(" ");
}

function listPath(tags, page) {
  return "/index.php?page=post&s=list&tags=" + encodeURIComponent(tags) +
    "&pid=" + ((page - 1) * PAGE_SIZE);
}

// Parses list-page thumbnails (plugin cards(): post/view anchors
// wrapping an <img>). rawCount = unique post ids seen (drives
// hasMore, danbooru-style: full raw page means more).
function parseCards(html, categoryName) {
  var items = [];
  var seen = {};
  var rawSeen = {};
  var rawCount = 0;
  var re = /<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/a>/gi;
  var m;
  while ((m = re.exec(html)) !== null) {
    var href = decodeHtml(m[1] !== undefined ? m[1] : m[2]);
    if (href.indexOf("page=post") < 0 || href.indexOf("s=view") < 0) {
      continue;
    }
    var idm = /[?&]id=(\d+)/.exec(href);
    if (!idm) {
      continue;
    }
    var id = idm[1];
    if (!rawSeen[id]) {
      rawSeen[id] = true;
      rawCount++;
    }
    if (seen[id]) {
      continue;
    }
    var imgm = /<img\b[^>]*>/i.exec(m[3]);
    if (!imgm) {
      continue;
    }
    var cover = gelUrl(attrValue(imgm[0], "src") || attrValue(imgm[0], "data-src"));
    if (!cover) {
      continue;
    }
    seen[id] = true;
    var title = decodeHtml(attrValue(imgm[0], "alt")).trim() || ("Gelbooru #" + id);
    items.push({
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: title,
      name: title,
      cover: cover,
      categoryName: categoryName || ""
    });
  }
  return { items: items, rawCount: rawCount };
}

function catalogPage(page, category, filtersArg) {
  var cat = CATEGORY_MAP[String(category)];
  if (!cat) {
    throw new Error("Gelbooru 沒有分類 " + category);
  }
  var current = page > 0 ? page : 1;
  var rating = filterValue(filtersArg, "rating");
  var sort = filterValue(filtersArg, "sort");
  var tags = buildTags([], rating, sort || cat.order);
  var html = fetchHtml(listPath(tags, current));
  var parsed = parseCards(html, cat.name);
  return { items: parsed.items, hasMore: parsed.rawCount >= PAGE_SIZE };
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = page > 0 ? page : 1;
  var rating = filterValue(filtersArg, "rating");
  var sort = filterValue(filtersArg, "sort");
  var words = keyword.split(/\s+/).filter(function (w) { return !!w; });
  var tags = buildTags(words, rating, sort);
  var html = fetchHtml(listPath(tags, current));
  var parsed = parseCards(html, "");
  return { items: parsed.items, hasMore: parsed.rawCount >= PAGE_SIZE };
}

function detailPath(postId) {
  return "/index.php?page=post&s=view&id=" + postId;
}

// Parses a detail page (plugin detail(): #image + "Original
// image" link + <title> before " - Image View"). Tags come from
// the sidebar tag links; rating/score/source from the statistics
// text when present. Throws for missing/video posts.
function parseDetail(html, postId) {
  var original = "";
  var are = /<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/a>/gi;
  var am;
  while ((am = are.exec(html)) !== null) {
    if (/original image/i.test(stripTags(am[3]))) {
      original = gelUrl(am[1] !== undefined ? am[1] : am[2]);
      break;
    }
  }
  var sample = "";
  var ire = /<img\b[^>]*>/gi;
  var im;
  while ((im = ire.exec(html)) !== null) {
    if (attrValue(im[0], "id") === "image") {
      sample = gelUrl(attrValue(im[0], "src"));
      break;
    }
  }
  var hasVideo = /<video\b/i.test(html);
  var url = original || sample;
  if (!url) {
    if (hasVideo) {
      throw new Error("Gelbooru 這張圖不是可用圖片（影片或已刪除）");
    }
    throw new Error("Gelbooru 沒有找到這張圖");
  }
  if (!IMAGE_EXT_RE.test(url)) {
    throw new Error("Gelbooru 這張圖不是可用圖片（影片或已刪除）");
  }
  var title = "Gelbooru #" + postId;
  var tm = /<title>([\s\S]*?)<\/title>/i.exec(html);
  if (tm) {
    var t = decodeHtml(tm[1]).split(" - Image View")[0].trim();
    if (t) {
      title = t;
    }
  }
  var tags = [];
  var tagSeen = {};
  var tre = /<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>/gi;
  var tg;
  while ((tg = tre.exec(html)) !== null) {
    var href = decodeHtml(tg[1] !== undefined ? tg[1] : tg[2]);
    if (href.indexOf("s=list") < 0) {
      continue;
    }
    var qm = /[?&]tags=([^&]*)/.exec(href);
    if (!qm) {
      continue;
    }
    var decoded = qm[1];
    try {
      decoded = decodeURIComponent(decoded.replace(/\+/g, " "));
    } catch (e) {
      decoded = decoded.replace(/\+/g, " ");
    }
    decoded.split(/\s+/).forEach(function (w) {
      if (w && w.indexOf(":") < 0 && !tagSeen[w] && tags.length < 100) {
        tagSeen[w] = true;
        tags.push(w);
      }
    });
  }
  var text = stripTags(html);
  var introParts = [];
  var rm = /Rating:\s*(General|Sensitive|Questionable|Explicit|Safe)/i.exec(text);
  if (rm) {
    var rating = rm[1].toLowerCase();
    introParts.push("rating:" + rating);
    if (tags.indexOf("rating:" + rating) < 0) {
      tags.unshift("rating:" + rating);
    }
  }
  var sm = /Score:\s*(-?\d+)/.exec(text);
  if (sm) {
    introParts.push("score:" + (parseInt(sm[1], 10) || 0));
  }
  var srcm = /Source:\s*<a[^>]*\bhref\s*=\s*"([^"]+)"/i.exec(html);
  if (srcm) {
    introParts.push(decodeHtml(srcm[1]));
  }
  return {
    title: title,
    cover: sample || original,
    url: url,
    tags: tags,
    intro: introParts.join("\n")
  };
}

function fetchDetail(postId) {
  return parseDetail(fetchHtml(detailPath(postId)), postId);
}

function detail(sourceId) {
  var postId = String(sourceId || "").trim();
  if (!/^\d+$/.test(postId)) {
    throw new Error("Gelbooru 沒有找到這張圖");
  }
  var post = fetchDetail(postId);
  var drama = {
    id: host.dramaId(postId),
    source: host.source,
    sourceId: postId,
    title: post.title,
    name: post.title,
    intro: post.intro,
    cover: post.cover,
    tags: post.tags,
    categoryName: "",
    totalEpisode: 1
  };
  var chapters = [{
    id: host.chapterId(postId, "1"),
    source: host.source,
    title: "1",
    currentEpisode: 1,
    pageUrl: SITE + detailPath(postId),
    referer: SITE + "/",
    vip: false
  }];
  return { drama: drama, chapters: chapters };
}

function comicPages(task) {
  var chapter = (task && task.chapter) || {};
  var postId = "";
  var pm = /[?&]id=(\d+)/.exec(String(chapter.pageUrl || ""));
  if (pm) {
    postId = pm[1];
  } else {
    var parts = String(chapter.id || "").split(":");
    if (parts.length >= 3) {
      postId = parts[parts.length - 2];
    }
  }
  if (!/^\d+$/.test(postId)) {
    throw new Error("Gelbooru 這張圖缺少頁面地址");
  }
  var post = fetchDetail(postId);
  return { pages: [{ url: post.url, referer: SITE + "/" }] };
}

function resolveMedia(task) {
  throw new Error("圖片模組不支援播放，請用漫畫閱讀器");
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  filters: filters,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia,
  comicPages: comicPages
};
