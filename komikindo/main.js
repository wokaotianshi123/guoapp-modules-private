// Komikindo (komikindo.blog, MangaThemesia theme) module for
// Hopeapp — generic comic capability (capabilities: ["search",
// "comic", "suggestions"], manifest comic:true, adult:true).
// Public pages only, no login. Logic rewritten from the iDuanju
// komikindo plugin (site structure only):
//   lists   /manga/?page=N&order=update|popular|latest,
//           /genres/<slug>/[page/N/], search /[page/N/]?s=<kw>
//   detail  /manga/<slug>/  (.infotable status/author,
//           .seriestugenre genres, #chapterlist chapters)
//   pages   /<chapter-slug>/  ts_reader.run({...}) JSON sources,
//           fallback #readerarea img
// Chapter images need a Referer (plugin sends Referer for every
// request); comicPages sets referer on every page. Covers are
// plain URLs (i*.wp.com / linksaya.com). resolveMedia throws:
// comics are read, not played. NOTE: komikindo.blog blocks
// datacenter IPs (403/520 from the build VM, 2026-12-03), so
// this module is fixture-verified, live-unverified from here;
// on-device (residential IP) it uses the same public pages.
var SITE = "https://komikindo.blog";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var SLUG_RE = /^[A-Za-z0-9._~-]+$/;

// Order categories fix the /manga/ order param; genre categories
// (id "g:<slug>") browse /genres/<slug>/. Genre list per the
// reference plugin (the site's main genres).
var CATEGORIES = [
  { id: "update", name: "最近更新" },
  { id: "popular", name: "熱門" },
  { id: "latest", name: "最新上架" },
  { id: "g:manhwa", name: "Manhwa" },
  { id: "g:manga", name: "Manga" },
  { id: "g:full-color", name: "Full Color" },
  { id: "g:romance", name: "Romance" },
  { id: "g:drama", name: "Drama" },
  { id: "g:comedy", name: "Comedy" },
  { id: "g:harem", name: "Harem" },
  { id: "g:fantasy", name: "Fantasy" },
  { id: "g:mature", name: "Mature" },
  { id: "g:milf", name: "MILF" },
  { id: "g:webtoon", name: "Webtoon" }
];
var CATEGORY_MAP = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CATEGORY_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
}

var SORT_GROUP = {
  id: "sort",
  name: "排序",
  options: [
    { id: "", name: "跟分類" },
    { id: "update", name: "最近更新" },
    { id: "popular", name: "熱門" },
    { id: "latest", name: "最新上架" }
  ]
};
var SORT_ALLOWED = { "": true, "update": true, "popular": true, "latest": true };

function decodeHtml(text) {
  return String(text || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, " ")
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

function isChallenge(body) {
  return /just a moment|cf-challenge|attention required|your request was blocked/i.test(String(body || ""));
}

function fetchHtml(path) {
  var res = host.fetch({
    url: SITE + path,
    headers: { "User-Agent": USER_AGENT, "Referer": SITE + "/" },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [301, 302, 303, 307, 308, 400, 403, 404, 500, 502, 503, 520, 525]
  });
  var status = (res && res.status) || 200;
  var body = String((res && res.body) || "");
  if (status === 404) {
    throw new Error("Komikindo 頁面不存在（404）");
  }
  if (isChallenge(body)) {
    throw new Error("CF_CHALLENGE Komikindo 需要 Cloudflare 人机验证");
  }
  if (status < 200 || status >= 300 || !body) {
    throw new Error("Komikindo HTTP " + status);
  }
  return body;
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
  var cat = CATEGORY_MAP[String(category)];
  if (!cat || cat.id.indexOf("g:") === 0) {
    // Genre archives take no order param; only the /manga/
    // order categories support the sort filter.
    return [];
  }
  return [{
    id: SORT_GROUP.id,
    name: SORT_GROUP.name,
    options: SORT_GROUP.options.map(function (o) { return { id: o.id, name: o.name }; })
  }];
}

function sortValue(filtersArg) {
  if (!filtersArg) {
    return "";
  }
  var raw = String(filtersArg.sort || "");
  return SORT_ALLOWED[raw] ? raw : "";
}

// Cards are .bsx blocks: <a href=".../manga/<slug>/" title="...">
// wrapping <img>, .tt (title), .epxs (latest chapter) and
// .typename. Parse per .bsx chunk so nav links like
// /manga/list-mode or /manga/feed/ never become bogus cards.
function parseCards(html, categoryName) {
  var items = [];
  var seen = {};
  var chunks = String(html || "").split(/class="bsx"/);
  for (var i = 1; i < chunks.length; i++) {
    var block = chunks[i].slice(0, 2000);
    var aM = /<a\s[^>]*href="[^"]*\/manga\/([^"\/?#]+)\/?"[^>]*>/.exec(block);
    if (!aM) {
      continue;
    }
    var slug = aM[1];
    if (!SLUG_RE.test(slug) || seen[slug]) {
      continue;
    }
    var titleM = /title="([^"]*)"/.exec(aM[0]);
    var ttM = /class="tt"[^>]*>([\s\S]*?)<\/div>/.exec(block);
    var title = decodeHtml(titleM ? titleM[1] : "") || stripTags(ttM ? ttM[1] : "");
    if (!title) {
      continue;
    }
    seen[slug] = true;
    var imgM = /<img[^>]+(?:data-src|src)="([^"]+)"/.exec(block);
    items.push({
      id: host.dramaId(slug),
      source: host.source,
      sourceId: slug,
      title: title,
      name: title,
      cover: absUrl(imgM ? decodeHtml(imgM[1]) : ""),
      categoryName: categoryName || ""
    });
  }
  return items;
}

function hasNext(html, page) {
  var text = String(html || "");
  if (/class="hpage"[\s\S]{0,300}?class="r"/.test(text)) {
    return true;
  }
  if (/next page-numbers/.test(text)) {
    return true;
  }
  var n = page + 1;
  return text.indexOf("page/" + n + "/") >= 0 || text.indexOf("page=" + n) >= 0;
}

function catalogPage(page, category, filtersArg) {
  var cat = CATEGORY_MAP[String(category)];
  if (!cat) {
    throw new Error("Komikindo 沒有分類 " + category);
  }
  var current = page > 0 ? page : 1;
  var path;
  if (cat.id.indexOf("g:") === 0) {
    path = "/genres/" + cat.id.slice(2) + "/" + (current > 1 ? "page/" + current + "/" : "");
  } else {
    var order = sortValue(filtersArg) || cat.id;
    path = "/manga/?page=" + current + "&order=" + encodeURIComponent(order);
  }
  var html = fetchHtml(path);
  var items = parseCards(html, cat.name);
  return { items: items, hasMore: items.length > 0 && hasNext(html, current) };
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = page > 0 ? page : 1;
  var path = (current > 1 ? "/page/" + current + "/" : "/") + "?s=" + encodeURIComponent(keyword);
  var html = fetchHtml(path);
  var items = parseCards(html, "");
  return { items: items, hasMore: items.length > 0 && hasNext(html, current) };
}

function detail(sourceId) {
  var slug = String(sourceId || "").trim();
  if (!SLUG_RE.test(slug)) {
    throw new Error("Komikindo 沒有找到這一部漫畫");
  }
  var html;
  try {
    html = fetchHtml("/manga/" + encodeURIComponent(slug) + "/");
  } catch (e) {
    if (e && String(e.message || "").indexOf("404") >= 0) {
      throw new Error("Komikindo 沒有找到這一部漫畫");
    }
    throw e;
  }
  var titleM = /<h1[^>]*class="entry-title"[^>]*>([\s\S]*?)<\/h1>/.exec(html);
  var title = stripTags(titleM ? titleM[1] : "");
  if (!title) {
    throw new Error("Komikindo 沒有找到這一部漫畫");
  }
  var coverM = /class="thumb"[\s\S]{0,400}?<img[^>]+(?:data-src|src)="([^"]+)"/.exec(html);
  var cover = absUrl(coverM ? decodeHtml(coverM[1]) : "");
  var descM = /class="entry-content-single"[^>]*>([\s\S]*?)<\/div>/.exec(html);
  var intro = stripTags(descM ? descM[1] : "");
  var status = "";
  var author = "";
  var rowRe = /<tr[^>]*>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/g;
  var rm;
  while ((rm = rowRe.exec(html)) !== null) {
    var key = stripTags(rm[1]).toLowerCase();
    var val = stripTags(rm[2]);
    if (key === "status") {
      status = /complete|tamat/i.test(val) ? "已完結" : "連載中";
    }
    if (key === "author") {
      author = val === "N/A" ? "" : val;
    }
  }
  if (status) {
    intro = intro ? intro + "（" + status + "）" : status;
  }
  var tags = [];
  var genreRe = /class="(?:seriestugenre|mgen)"[\s\S]*?<\/div>/g;
  var gm;
  while ((gm = genreRe.exec(html)) !== null) {
    var aRe = /<a[^>]*>([\s\S]*?)<\/a>/g;
    var am;
    while ((am = aRe.exec(gm[0])) !== null) {
      var gname = stripTags(am[1]);
      if (gname && tags.indexOf(gname) < 0) {
        tags.push(gname);
      }
    }
  }
  if (author && tags.indexOf(author) < 0) {
    tags.push(author);
  }
  var listM = /id="chapterlist"([\s\S]*?)(?:<\/ul>|<div class="[^"]*(?:related|comment))/i.exec(html);
  var listHtml = listM ? listM[1] : html;
  var seen = {};
  var raw = [];
  var chRe = /<a\s[^>]*href="(?:https:\/\/komikindo\.click)?\/([^"\/?#]+)\/?"[^>]*>([\s\S]*?)<\/a>/g;
  var cm;
  while ((cm = chRe.exec(listHtml)) !== null) {
    var chSlug = cm[1];
    if (!SLUG_RE.test(chSlug) || seen[chSlug] || !/chapter/i.test(chSlug)) {
      continue;
    }
    seen[chSlug] = true;
    var numM = /class="chapternum"[^>]*>([\s\S]*?)<\/span>/.exec(cm[2]);
    var name = stripTags(numM ? numM[1] : cm[2]);
    raw.push({ slug: chSlug, name: name });
  }
  raw.reverse(); // site lists newest first; reading order is oldest first
  var chapters = raw.map(function (c, i) {
    return {
      id: host.chapterId(slug, c.slug),
      source: host.source,
      title: c.name || ("第" + (i + 1) + "話"),
      currentEpisode: i + 1,
      pageUrl: SITE + "/" + c.slug + "/",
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

function parseReaderPages(html) {
  var urls = [];
  var m = /ts_reader\.run\((\{[\s\S]*?\})\);/.exec(String(html || ""));
  if (m) {
    try {
      var obj = JSON.parse(m[1]);
      var sources = (obj && obj.sources) || [];
      for (var i = 0; i < sources.length; i++) {
        var images = (sources[i] && sources[i].images) || [];
        if (images.length) {
          urls = images.map(function (u) { return absUrl(u); });
          break;
        }
      }
    } catch (e) {
      urls = [];
    }
  }
  if (!urls.length) {
    var areaM = /id="readerarea"([\s\S]*?)(?:<\/div>\s*<div|<div class="[^"]*(?:nav|chapter))/i.exec(String(html || ""));
    var area = areaM ? areaM[1] : String(html || "");
    var imgRe = /<img[^>]+(?:data-src|src)="([^"]+)"/g;
    var im;
    while ((im = imgRe.exec(area)) !== null) {
      urls.push(absUrl(decodeHtml(im[1])));
    }
  }
  var out = [];
  var seen = {};
  urls.forEach(function (u) {
    if (/^https:\/\//.test(u) && !seen[u]) {
      seen[u] = true;
      out.push(u);
    }
  });
  return out;
}

function comicPages(task) {
  var chapter = (task && task.chapter) || {};
  var chSlug = "";
  var pm = /komikindo\.click\/([^\/]+)\//.exec(String(chapter.pageUrl || ""));
  if (pm) {
    chSlug = pm[1];
  } else {
    var parts = String(chapter.id || "").split(":");
    if (parts.length >= 3) {
      chSlug = parts[parts.length - 1];
    }
  }
  if (!SLUG_RE.test(chSlug) || !/chapter/i.test(chSlug)) {
    throw new Error("Komikindo 這一話缺少頁面地址");
  }
  var html = fetchHtml("/" + chSlug + "/");
  var urls = parseReaderPages(html);
  if (!urls.length) {
    throw new Error("Komikindo 這一話沒有頁面清單");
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
  // Fires while typing: never throw. A single page-1 search,
  // cached per query, failing soft with [].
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
    var result = search(1, keyword);
    var items = (result && result.items) || [];
    var names = [];
    for (var i = 0; i < items.length && names.length < SUGGESTION_LIMIT; i++) {
      var title = String((items[i] && items[i].title) || "").trim();
      if (title && title !== keyword && names.indexOf(title) < 0) {
        names.push(title);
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
