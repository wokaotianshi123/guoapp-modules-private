// Manga18fx (manga18fx.com) module for Hopeapp — generic comic
// capability (capabilities: ["search", "comic", "suggestions"],
// manifest comic:true, adult:true). English adult manhwa site,
// public pages only, no login. Server-rendered HTML parsed with
// regexes (cards are .bsx-item blocks; detail chapters are
// a.chapter-name links listed newest-first and reversed here;
// reader pages are .read-content images on img*.manga18fx.com).
// Listings: home /page/N, genres /manga-genre/{slug}/N, popular
// /hot-manga?page=N, raw /manhwa-raw/N, search /search?q=&page=N.
// The site offers no sort/filter parameters on listings, so
// filters() returns []. Suggestions use the site's own live
// search endpoint POST /s (search_query=... -> JSON [{name,slug}]).
// Page images need no referer (live-verified plain GET 200);
// comicPages still sets one defensively, which the reader
// supports. Unknown manga slugs 302 to the home page; detail
// detects the missing title and reports not found. resolveMedia
// throws: comics are read, not played.
var SITE = "https://manga18fx.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var SLUG_RE = /^[a-zA-Z0-9][a-zA-Z0-9-]*$/;
var PAGE_IMG_RE = /^https?:\/\/img\d*\.manga18fx\.com\//i;

// Each category maps to one listing path scheme:
//   kind "home"  -> / , /page/N
//   kind "hot"   -> /hot-manga , /hot-manga?page=N
//   kind "raw"   -> /manhwa-raw , /manhwa-raw/N
//   kind "genre" -> /manga-genre/{id} , /manga-genre/{id}/N
var CATEGORIES = [
  { id: "latest", name: "最新更新", kind: "home" },
  { id: "popular", name: "熱門排行", kind: "hot" },
  { id: "manhwa-raw", name: "韓漫 Raw", kind: "raw" },
  { id: "manhwa", name: "韓漫 Manhwa", kind: "genre" },
  { id: "manhua", name: "國漫 Manhua", kind: "genre" },
  { id: "uncensored-manhwa", name: "無修正韓漫", kind: "genre" },
  { id: "adult", name: "成人 Adult", kind: "genre" },
  { id: "action", name: "動作 Action", kind: "genre" },
  { id: "adventure", name: "冒險 Adventure", kind: "genre" },
  { id: "comedy", name: "喜劇 Comedy", kind: "genre" },
  { id: "drama", name: "劇情 Drama", kind: "genre" },
  { id: "ecchi", name: "Ecchi", kind: "genre" },
  { id: "fantasy", name: "奇幻 Fantasy", kind: "genre" },
  { id: "harem", name: "後宮 Harem", kind: "genre" },
  { id: "historical", name: "歷史 Historical", kind: "genre" },
  { id: "isekai", name: "異世界 Isekai", kind: "genre" },
  { id: "martial-arts", name: "武術 Martial Arts", kind: "genre" },
  { id: "mature", name: "成熟向 Mature", kind: "genre" },
  { id: "mystery", name: "推理 Mystery", kind: "genre" },
  { id: "psychological", name: "心理 Psychological", kind: "genre" },
  { id: "reincarnation", name: "轉生 Reincarnation", kind: "genre" },
  { id: "romance", name: "愛情 Romance", kind: "genre" },
  { id: "school-life", name: "校園 School Life", kind: "genre" },
  { id: "sci-fi", name: "科幻 Sci-Fi", kind: "genre" },
  { id: "seinen", name: "青年 Seinen", kind: "genre" },
  { id: "shoujo", name: "少女 Shoujo", kind: "genre" },
  { id: "shounen", name: "少年 Shounen", kind: "genre" },
  { id: "slice-of-life", name: "日常 Slice of Life", kind: "genre" },
  { id: "smut", name: "Smut", kind: "genre" },
  { id: "supernatural", name: "超自然 Supernatural", kind: "genre" },
  { id: "thriller", name: "驚悚 Thriller", kind: "genre" },
  { id: "tragedy", name: "悲劇 Tragedy", kind: "genre" }
];
var CATEGORY_MAP = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CATEGORY_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
}

function decodeHtml(text) {
  return String(text || "")
    .replace(/&#x([0-9a-fA-F]+);/g, function (m, hex) {
      return String.fromCharCode(parseInt(hex, 16));
    })
    .replace(/&#(\d+);/g, function (m, dec) {
      return String.fromCharCode(parseInt(dec, 10));
    })
    .replace(/&hellip;/g, "…")
    .replace(/&rsquo;/g, "’")
    .replace(/&lsquo;/g, "‘")
    .replace(/&rdquo;/g, "”")
    .replace(/&ldquo;/g, "“")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .trim();
}

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function absUrl(u) {
  var s = String(u || "").trim();
  if (!s) {
    return "";
  }
  if (s.indexOf("//") === 0) {
    return "https:" + s;
  }
  if (s.charAt(0) === "/") {
    return SITE + s;
  }
  return s.replace(/^http:\/\//i, "https://");
}

function headerValue(headers, name) {
  if (!headers) {
    return "";
  }
  var lower = name.toLowerCase();
  var keys = Object.keys(headers);
  for (var i = 0; i < keys.length; i++) {
    if (String(keys[i]).toLowerCase() === lower) {
      var v = headers[keys[i]];
      return String(Array.isArray(v) ? (v[0] || "") : (v || ""));
    }
  }
  return "";
}

function resolveUrl(location, currentUrl) {
  var loc = String(location || "").trim();
  if (!loc) {
    return "";
  }
  if (/^https?:\/\//i.test(loc)) {
    return loc;
  }
  var m = /^(https?:\/\/[^\/]+)/i.exec(String(currentUrl || ""));
  if (!m) {
    return loc;
  }
  if (loc.charAt(0) === "/") {
    return m[1] + loc;
  }
  var base = String(currentUrl || "").replace(/[?#].*$/, "");
  var slash = base.lastIndexOf("/");
  return (slash > 0 ? base.slice(0, slash + 1) : m[1] + "/") + loc;
}

function isChallenge(body) {
  return body.indexOf("Just a moment") >= 0 ||
    body.indexOf("cf-challenge") >= 0 ||
    body.indexOf("Attention Required") >= 0 ||
    body.indexOf("challenge-platform") >= 0;
}

// One request with manual redirect following (unknown manga
// slugs 302 to the home page). If the host already follows
// redirects this is a no-op single hop.
function fetchPage(path) {
  var current = SITE + path;
  for (var hop = 0; hop < 4; hop++) {
    var res = host.fetch({
      url: current,
      headers: { "User-Agent": USER_AGENT, "Referer": SITE + "/" },
      timeoutMs: 25000,
      limit: 6 * 1024 * 1024,
      acceptStatus: [301, 302, 303, 307, 308, 400, 403, 404, 500, 502, 503]
    });
    var status = (res && res.status) || 200;
    var body = String((res && res.body) || "");
    if (status >= 300 && status < 400) {
      var next = resolveUrl(headerValue(res && res.headers, "location"), current);
      if (!next || next === current) {
        return { status: status, body: body, url: current };
      }
      current = next;
      continue;
    }
    if (isChallenge(body)) {
      throw new Error("Manga18fx CF_CHALLENGE：站點要求 Cloudflare 人機驗證，請完成人機驗證後重試");
    }
    return { status: status, body: body, url: current };
  }
  throw new Error("Manga18fx 重定向過多");
}

function fetchHtml(path) {
  var r = fetchPage(path);
  if (r.status === 404) {
    throw new Error("Manga18fx 頁面不存在");
  }
  if (r.status < 200 || r.status >= 300 || !r.body) {
    throw new Error("Manga18fx HTTP " + r.status);
  }
  return r.body;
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
  // The site exposes no sort/filter parameters on its listings.
  return [];
}

function parseCards(html, categoryName) {
  var items = [];
  var seen = {};
  var blocks = String(html || "").split("class=\"bsx-item");
  for (var i = 1; i < blocks.length; i++) {
    var b = blocks[i];
    var a = /<a href="\/manga\/([^"\/?#]+)"[^>]*title="([^"]*)"/.exec(b) ||
      /<a href="\/manga\/([^"\/?#]+)"/.exec(b);
    if (!a || !a[1] || seen[a[1]]) {
      continue;
    }
    var slug = a[1];
    if (!SLUG_RE.test(slug)) {
      continue;
    }
    seen[slug] = true;
    var title = decodeHtml(a[2] || "");
    if (!title) {
      var h3 = /<h3[^>]*>\s*<a[^>]*>([\s\S]*?)<\/a>/.exec(b);
      title = h3 ? stripTags(h3[1]) : "";
    }
    if (!title) {
      title = slug;
    }
    var img = /<img[^>]+(?:data-src|src)="([^"]+)"/.exec(b);
    var cover = img ? absUrl(decodeHtml(img[1])) : "";
    var ch = /<a href="\/manga\/[^"\/?#]+\/(chapter-[^"\/?#]+)"[^>]*>([^<]+)<\/a>/.exec(b);
    var remark = ch ? decodeHtml(ch[2]) : "";
    items.push({
      id: host.dramaId(slug),
      source: host.source,
      sourceId: slug,
      title: title,
      name: title,
      cover: cover,
      categoryName: categoryName || "",
      remark: remark
    });
  }
  return items;
}

function listingPath(cat, page) {
  if (cat.kind === "home") {
    return page > 1 ? "/page/" + page : "/";
  }
  if (cat.kind === "hot") {
    return page > 1 ? "/hot-manga?page=" + page : "/hot-manga";
  }
  if (cat.kind === "raw") {
    return page > 1 ? "/manhwa-raw/" + page : "/manhwa-raw";
  }
  return page > 1 ? "/manga-genre/" + cat.id + "/" + page : "/manga-genre/" + cat.id;
}

function nextPagePattern(cat, page) {
  var n = page + 1;
  var opt = "(?:https://manga18fx\\.com)?";
  if (cat.kind === "home") {
    return new RegExp("href=\"" + opt + "/page/" + n + "\"");
  }
  if (cat.kind === "hot") {
    return new RegExp("href=\"" + opt + "/hot-manga\\?page=" + n + "\"");
  }
  if (cat.kind === "raw") {
    return new RegExp("href=\"" + opt + "/manhwa-raw/" + n + "\"");
  }
  return new RegExp("href=\"" + opt + "/manga-genre/" + cat.id + "/" + n + "\"");
}

function catalogPage(page, category, filtersArg) {
  var cat = CATEGORY_MAP[String(category)];
  if (!cat) {
    throw new Error("Manga18fx 沒有分類 " + category);
  }
  var current = page > 0 ? page : 1;
  var html = fetchHtml(listingPath(cat, current));
  var items = parseCards(html, cat.name);
  return { items: items, hasMore: items.length > 0 && nextPagePattern(cat, current).test(html) };
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = page > 0 ? page : 1;
  var path = "/search?q=" + encodeURIComponent(keyword) + (current > 1 ? "&page=" + current : "");
  var html = fetchHtml(path);
  var items = parseCards(html, "");
  var nextRe = new RegExp("(?:&amp;|&)page=" + (current + 1) + "(?=[\"&])");
  return { items: items, hasMore: items.length > 0 && nextRe.test(html) };
}

function chapterTitle(chSlug, text) {
  var m = /^chapter-(\d+)(?:-(\d+))?$/.exec(chSlug);
  if (m) {
    return m[2] ? m[1] + "." + m[2] : m[1];
  }
  var t = String(text || "").replace(/^Chapter\s*/i, "").trim();
  return t || chSlug;
}

function detail(sourceId) {
  var slug = String(sourceId || "").trim();
  if (!SLUG_RE.test(slug)) {
    throw new Error("Manga18fx 沒有找到這一部漫畫");
  }
  var r;
  try {
    r = fetchPage("/manga/" + encodeURIComponent(slug));
  } catch (e) {
    throw e;
  }
  if (r.status === 404 || !r.body) {
    throw new Error("Manga18fx 沒有找到這一部漫畫");
  }
  var html = r.body.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<script[\s\S]*?<\/script>/gi, "");
  var h1 = /post-title"[^>]*>\s*<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);
  var title = h1 ? stripTags(h1[1]) : "";
  if (!title) {
    // Unknown slugs redirect to the home page, which has no
    // post-title heading.
    throw new Error("Manga18fx 沒有找到這一部漫畫");
  }
  var cover = "";
  var cm = /summary_image"[^>]*>[\s\S]*?<img[^>]+(?:data-src|src)="([^"]+)"/.exec(html);
  if (cm) {
    cover = absUrl(decodeHtml(cm[1]));
  }
  var intro = "";
  var dm = /class="dsct"[^>]*>([\s\S]*?)<\/div>/.exec(html);
  if (dm) {
    intro = stripTags(dm[1]);
  }
  var tags = [];
  var genreBlock = /genres-content">([\s\S]*?)<\/div>/.exec(html);
  if (genreBlock) {
    var am;
    var are = /<a[^>]*>([\s\S]*?)<\/a>/g;
    while ((am = are.exec(genreBlock[1])) !== null) {
      var gn = stripTags(am[1]);
      if (gn && tags.indexOf(gn) < 0) {
        tags.push(gn);
      }
    }
  }
  var authorM = /author-content">\s*<a[^>]*>([\s\S]*?)<\/a>/.exec(html);
  if (authorM) {
    var author = stripTags(authorM[1]);
    if (author && tags.indexOf(author) < 0) {
      tags.push(author);
    }
  }
  var artistM = /artist-content">\s*<a[^>]*>([\s\S]*?)<\/a>/.exec(html);
  if (artistM) {
    var artist = stripTags(artistM[1]);
    if (artist && tags.indexOf(artist) < 0) {
      tags.push(artist);
    }
  }
  var seen = {};
  var raw = [];
  var chRe = /class="chapter-name[^"]*"\s+href="\/manga\/[^"\/?#]+\/([^"\/?#]+)"[^>]*>([^<]+)<\/a>/g;
  var m;
  while ((m = chRe.exec(html)) !== null) {
    var chSlug = m[1];
    if (!SLUG_RE.test(chSlug) || seen[chSlug]) {
      continue;
    }
    seen[chSlug] = true;
    raw.push({ slug: chSlug, text: decodeHtml(m[2]) });
  }
  raw.reverse(); // site lists newest first; app wants oldest first
  var chapters = raw.map(function (c, i) {
    return {
      id: host.chapterId(slug, c.slug),
      source: host.source,
      title: chapterTitle(c.slug, c.text),
      currentEpisode: i + 1,
      pageUrl: SITE + "/manga/" + slug + "/" + c.slug,
      vip: false
    };
  });
  var drama = {
    id: host.dramaId(slug),
    source: host.source,
    sourceId: slug,
    title: title,
    name: title,
    intro: intro,
    cover: cover,
    tags: tags,
    categoryName: "",
    totalEpisode: chapters.length
  };
  return { drama: drama, chapters: chapters };
}

function comicPages(task) {
  var chapter = (task && task.chapter) || {};
  var slug = "";
  var chSlug = "";
  var pm = /\/manga\/([^\/\?#]+)\/([^\/\?#]+)/.exec(String(chapter.pageUrl || ""));
  if (pm) {
    slug = pm[1];
    chSlug = pm[2];
  } else {
    var parts = String(chapter.id || "").split(":");
    if (parts.length >= 3) {
      slug = parts[parts.length - 2];
      chSlug = parts[parts.length - 1];
    }
  }
  if (!SLUG_RE.test(slug) || !SLUG_RE.test(chSlug)) {
    throw new Error("Manga18fx 這一話缺少頁面地址");
  }
  var html = fetchHtml("/manga/" + slug + "/" + chSlug);
  var idx = html.indexOf("read-content");
  var scope = idx >= 0 ? html.slice(idx) : html;
  var urls = [];
  var seen = {};
  var imgRe = /<img[^>]+(?:data-src|src)="([^"]+)"/g;
  var m;
  while ((m = imgRe.exec(scope)) !== null) {
    var u = absUrl(decodeHtml(m[1]));
    if (u && PAGE_IMG_RE.test(u) && !seen[u]) {
      seen[u] = true;
      urls.push(u);
    }
  }
  if (!urls.length) {
    throw new Error("Manga18fx 這一話沒有頁面清單");
  }
  return {
    pages: urls.map(function (url) {
      return { url: url, referer: SITE + "/" };
    })
  };
}

var SUGGESTION_LIMIT = 10;
var SUGGESTION_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  // Fires while typing: never throw. Uses the site's live
  // search endpoint POST /s, cached per query, failing soft
  // with [] (with a plain search fallback on transport errors).
  try {
    var keyword = String(query || "").trim();
    if (!keyword || keyword.length > 256) {
      return [];
    }
    var cacheKey = "suggest:" + keyword;
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } else if (Array.isArray(cached)) {
        return cached;
      }
    } catch (cacheError) {
      // No host cache (or a stale entry): fall through live.
    }
    var names = [];
    try {
      var res = host.fetch({
        method: "POST",
        url: SITE + "/s",
        headers: {
          "User-Agent": USER_AGENT,
          "Referer": SITE + "/",
          "Content-Type": "application/x-www-form-urlencoded",
          "X-Requested-With": "XMLHttpRequest"
        },
        body: "search_query=" + encodeURIComponent(keyword),
        timeoutMs: 15000,
        limit: 2 * 1024 * 1024,
        acceptStatus: [400, 403, 404, 500]
      });
      var list = JSON.parse(String((res && res.body) || ""));
      if (Array.isArray(list)) {
        for (var i = 0; i < list.length && names.length < SUGGESTION_LIMIT; i++) {
          var name = String((list[i] && list[i].name) || "").trim();
          if (name && name !== keyword && names.indexOf(name) < 0) {
            names.push(name);
          }
        }
      }
    } catch (postError) {
      var result = search(1, keyword);
      var items = (result && result.items) || [];
      for (var j = 0; j < items.length && names.length < SUGGESTION_LIMIT; j++) {
        var title = String((items[j] && items[j].title) || "").trim();
        if (title && title !== keyword && names.indexOf(title) < 0) {
          names.push(title);
        }
      }
    }
    try {
      host.cacheSet(cacheKey, JSON.stringify(names), SUGGESTION_CACHE_MS);
    } catch (cacheError) {
      // Caching is best-effort; the live result still stands.
    }
    return names;
  } catch (error) {
    return [];
  }
}

function resolveMedia(task) {
  throw new Error("漫畫模組不支援播放，請用漫畫閱讀器");
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  filters: filters,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia,
  comicPages: comicPages,
  suggestions: suggestions
};
