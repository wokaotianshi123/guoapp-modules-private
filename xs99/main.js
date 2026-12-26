// 99小说 (99xs.sbs) module for Hopeapp — generic novel capability
// (capabilities: ["search", "suggestions", "novel"], manifest
// novel:true). Ported from the upstream iDuanJu plugin
// com.idj.bundled.xs99 v1.0.1 (xduo.bbroot.com/idj/xs99.js,
// obfuscated ESM; logic deobfuscated and rewritten clean here
// against Hopeapp's sync host API). The site is a WordPress-style
// article list: one article is one "book", split into synthetic
// chapters by its pagination (共 N 页, /article/<id>/<page>).
// An age gate may answer instead of content (cookie
// x-index-auth=authed, then /enter); fetchText seeds that cookie,
// merges Set-Cookie into a persisted jar, and replays the
// upstream /enter retry when a gate page is detected. The
// upstream channel promo line in detail desc is dropped.
var SITE = "https://99xs.sbs";
var USER_AGENT = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";
var SUGGEST_TTL_MS = 2 * 60 * 1000;
var MAX_PAGES = 200;

// ---- Cookie jar (age-gate cookie + any Set-Cookie the site sends) ----
var jarLoaded = false;
var jarCookie = "";

function loadJar() {
  if (jarLoaded) {
    return;
  }
  jarLoaded = true;
  try {
    var st = JSON.parse(host.loadState("session") || "{}") || {};
    jarCookie = String(st.cookie || "");
  } catch (error) {
    jarCookie = "";
  }
  if (jarCookie.indexOf("x-index-auth=") < 0) {
    jarCookie = jarCookie ? jarCookie + "; x-index-auth=authed" : "x-index-auth=authed";
  }
}

function saveJar() {
  try {
    host.saveState("session", JSON.stringify({ cookie: jarCookie }));
  } catch (error) {}
}

function jarMerge(headers) {
  if (!headers) {
    return;
  }
  var raw = headers["set-cookie"] || headers["Set-Cookie"] || "";
  if (!raw) {
    return;
  }
  loadJar();
  var lines = Array.isArray(raw) ? raw : String(raw).split(/,(?=\s*[A-Za-z0-9_\-]+=)/);
  var jar = {};
  jarCookie.split(";").forEach(function (kv) {
    var i = kv.indexOf("=");
    if (i > 0) {
      jar[kv.slice(0, i).trim()] = kv.slice(i + 1).trim();
    }
  });
  for (var i = 0; i < lines.length; i++) {
    var m = /^\s*([A-Za-z0-9_\-]+)=([^;]*)/.exec(String(lines[i]));
    if (m) {
      jar[m[1]] = m[2];
    }
  }
  if (!jar["x-index-auth"]) {
    jar["x-index-auth"] = "authed";
  }
  jarCookie = Object.keys(jar).map(function (k) { return k + "=" + jar[k]; }).join("; ");
  saveJar();
}

function isGatePage(body) {
  var text = String(body || "");
  return text.indexOf("你是否已满18岁") >= 0 ||
    text.indexOf("继续访问进入主页") >= 0 ||
    text.indexOf("continueBtn") >= 0;
}

// Timeouts are bounded so the whole fetch chain (content +
// gate dance + one transient retry) stays well under the app
// core's 60s module-call limit; the site is flaky (504s and
// timeouts observed), so a single 30s attempt could leave the
// detail page stuck on its loading skeleton until the call was
// killed. anyStatus is required: the age-gate page answers
// HTTP 500, and the core only honors acceptStatus for JSON
// bodies, so without anyStatus host.fetch throws before the
// gate dance below can see the gate body.
var FETCH_TIMEOUT_MS = 15000;
var ENTER_TIMEOUT_MS = 10000;

function doFetch(url, timeoutMs) {
  loadJar();
  var res = host.fetch({
    url: url,
    headers: {
      Referer: SITE + "/enter",
      "User-Agent": USER_AGENT,
      "Accept-Language": "zh-CN,zh;q=0.9",
      Cookie: jarCookie
    },
    timeoutMs: timeoutMs || FETCH_TIMEOUT_MS,
    limit: 8 * 1024 * 1024,
    anyStatus: true,
    acceptStatus: [400, 403, 404, 500, 502, 503, 504]
  });
  jarMerge(res && res.headers);
  return res;
}

function fetchText(path) {
  var url = String(path || "").indexOf("http") === 0 ? String(path) : SITE + path;
  var res = null;
  var body = "";
  var lastError = null;
  for (var attempt = 0; attempt < 2; attempt++) {
    try {
      res = doFetch(url);
      body = String((res && res.body) || "");
      lastError = null;
    } catch (error) {
      lastError = error;
      res = null;
      body = "";
      continue;
    }
    if (isGatePage(body)) {
      try {
        doFetch(SITE + "/enter", ENTER_TIMEOUT_MS);
      } catch (error) {}
      try {
        res = doFetch(url);
        body = String((res && res.body) || "");
        lastError = null;
      } catch (error) {
        lastError = error;
        res = null;
        body = "";
      }
    }
    // Retry once on transient 5xx (site flakiness); a gate page
    // that survived the dance is not retried as a 5xx.
    if (res && res.status >= 500 && !isGatePage(body) && attempt === 0) {
      continue;
    }
    break;
  }
  if (!res) {
    throw lastError || new Error("99小说请求失败，请稍后再试");
  }
  if (isGatePage(body)) {
    throw new Error("99小说被年龄确认页拦截，请稍后再试");
  }
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("99小说请求失败（HTTP " + res.status + "）");
  }
  if (!body) {
    throw new Error("99小说没有返回页面");
  }
  return body;
}

// ---- Text helpers (upstream semantics) ----
function decodeEntities(text) {
  return String(text || "")
    .replace(/&#(\d{1,7});/g, function (whole, dec) {
      var code = parseInt(dec, 10);
      return code > 0 && code <= 1114111 ? String.fromCharCode(code) : whole;
    })
    .replace(/&#x([0-9a-fA-F]{1,6});/g, function (whole, hex) {
      var code = parseInt(hex, 16);
      return code > 0 && code <= 1114111 ? String.fromCharCode(code) : whole;
    })
    .replace(/&nbsp;/g, " ")
    .replace(/&ensp;/gi, "\u2002")
    .replace(/&emsp;/gi, "\u2003")
    .replace(/&thinsp;/gi, "\u2009")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&middot;/g, "·")
    .replace(/&mdash;/g, "—")
    .replace(/&hellip;/g, "…")
    .replace(/&rsquo;/g, "’")
    .replace(/&lsquo;/g, "‘")
    .replace(/&rdquo;/g, "”")
    .replace(/&ldquo;/g, "“");
}

function stripTags(html) {
  return decodeEntities(String(html || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function cleanText(value) {
  var text = String(value === undefined || value === null ? "" : value);
  text = text.split("\u00a0").join(" ");
  text = text.replace(/https?:\/\/[^\s]+/g, "");
  text = text.split("99xs.sbs").join("");
  text = text.split("CA情色小说").join("");
  text = text.replace(/[ \t]+/g, " ");
  return text.trim();
}

function cleanField(value) {
  return cleanText(decodeEntities(String(value === undefined || value === null ? "" : value)));
}

// ---- Site parsing (upstream regexes; <p> widened to allow attrs) ----
function contentBlock(html) {
  var text = String(html || "");
  var m = /<div[^>]*class="[^"]*entry-inner[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<!--\/\.entry-->/.exec(text);
  if (m) {
    return m[1];
  }
  m = /<div[^>]*class="[^"]*entry-content[^"]*"[^>]*>([\s\S]*?)<\/div>/.exec(text);
  if (m) {
    return m[1];
  }
  m = /<div[^>]*class="[^"]*entry themeform[^"]*"[^>]*>([\s\S]*?)<\/div>/.exec(text);
  if (m) {
    return m[1];
  }
  m = /<article[\s\S]*?>([\s\S]*?)<\/article>/.exec(text);
  return m ? m[1] : "";
}

function paragraphTexts(html) {
  var block = contentBlock(html);
  var out = [];
  if (!block) {
    return out;
  }
  var re = /<p[^>]*>([\s\S]*?)<\/p>/g;
  var m;
  while ((m = re.exec(block)) !== null) {
    var text = cleanText(stripTags(m[1]));
    if (text.length > 1) {
      out.push(text);
    }
  }
  if (!out.length) {
    var whole = cleanText(stripTags(block));
    if (whole) {
      out.push(whole);
    }
  }
  return out;
}

function introFrom(html) {
  var block = contentBlock(html);
  if (!block) {
    return "";
  }
  var parts = [];
  var re = /<p[^>]*>([\s\S]*?)<\/p>/g;
  var m;
  while ((m = re.exec(block)) !== null && parts.length < 3) {
    var text = cleanText(stripTags(m[1]));
    if (text.length > 2) {
      parts.push(text);
    }
  }
  var intro = parts.join(" ");
  if (intro.length > 300) {
    intro = intro.substring(0, 300) + "…";
  }
  return intro;
}

function totalPagesOf(html) {
  var m = /共\s*(\d+)\s*页/.exec(String(html || ""));
  var n = m ? parseInt(m[1], 10) : 1;
  if (!(n > 0)) {
    n = 1;
  }
  if (n > MAX_PAGES) {
    n = MAX_PAGES;
  }
  return n;
}

function titleOf(html) {
  var m = /<h1[^>]*class="[^"]*post-title[^"]*"[^>]*>([\s\S]*?)<\/h1>/.exec(String(html || ""));
  return m ? stripTags(m[1]) : "";
}

function parseArticles(html) {
  var items = [];
  var blocks = String(html || "").match(/<article[\s\S]*?<\/article>/g) || [];
  for (var i = 0; i < blocks.length; i++) {
    var block = blocks[i];
    var tm = /<h2[^>]*class="[^"]*post-title[^"]*"[^>]*>\s*<a\s+href="([^"]+)"[^>]*>([^<]+)<\/a>/.exec(block);
    if (!tm) {
      continue;
    }
    var url = tm[1];
    var idm = /\/article\/(\d+)/.exec(url);
    var id = idm ? idm[1] : url;
    var catm = /<p[^>]*class="[^"]*post-category[^"]*"[^>]*>\s*<a[^>]*>([^<]+)<\/a>/.exec(block);
    var authm = /<span[^>]*class="fn"[^>]*>\s*<a[^>]*>([^<]+)<\/a>/.exec(block);
    var excm = /<div[^>]*class="[^"]*entry excerpt[^"]*"[^>]*>\s*<p[^>]*>([\s\S]*?)<\/p>/.exec(block);
    var timem = /<time[^>]*>([^<]+)<\/time>/.exec(block);
    items.push({
      id: id,
      title: cleanField(tm[2]),
      author: authm ? cleanField(authm[1]) : "",
      desc: excm ? stripTags(excm[1]).slice(0, 200) : "",
      tags: catm ? [cleanField(catm[1])] : [],
      url: url,
      date: timem ? timem[1].trim() : ""
    });
  }
  return items;
}

function hasMorePage(html) {
  return String(html || "").indexOf("nextpostslink") >= 0;
}

function parseDetail(html) {
  var text = String(html || "");
  var authm = /<p[^>]*class="[^"]*post-byline[^"]*"[^>]*>[\s\S]*?<span[^>]*class="fn"[^>]*>\s*<a[^>]*>([^<]+)<\/a>/.exec(text);
  var tags = [];
  var tagBlock = /<p[^>]*class="[^"]*post-tags[^"]*"[^>]*>([\s\S]*?)<\/p>/.exec(text);
  if (tagBlock) {
    var re = /<a[^>]*>([^<]+)<\/a>/g;
    var m;
    while ((m = re.exec(tagBlock[1])) !== null) {
      var tag = cleanField(m[1]);
      if (tag) {
        tags.push(tag);
      }
    }
  }
  return {
    title: titleOf(text),
    author: authm ? cleanField(authm[1]) : "",
    tags: tags,
    intro: introFrom(text),
    totalPages: totalPagesOf(text)
  };
}

// ---- Categories (upstream list, site paths) ----
var CATEGORIES = [
  { id: "home:latest", name: "最新更新", path: "/page" },
  { id: "cat:dushi", name: "都市小品", path: "/article/category/%e9%83%bd%e5%b8%82%e5%b0%8f%e5%93%81" },
  { id: "cat:renqi", name: "人妻熟女", path: "/article/category/%e4%ba%ba%e5%a6%bb%e7%86%9f%e5%a5%b3" },
  { id: "cat:xiaoyuan", name: "校园师生", path: "/article/category/%e6%a0%a1%e5%9c%92%e5%b8%ab%e7%94%9f" },
  { id: "cat:luanlun", name: "乱伦小说", path: "/article/category/%e4%ba%82%e5%80%ab%e5%b0%8f%e8%aa%aa" },
  { id: "cat:qiangbao", name: "强暴虐待", path: "/article/category/%e5%bc%b7%e6%9a%b4%e8%99%90%e5%be%85" },
  { id: "cat:gudian", name: "古典武侠", path: "/article/category/%e5%8f%a4%e5%85%b8%e6%ad%a6%e4%be%a0" },
  { id: "cat:tongzhi", name: "同志小说", path: "/article/category/%e5%90%8c%e5%bf%97%e5%b0%8f%e8%aa%aa" },
  { id: "cat:waiguo", name: "外国翻译", path: "/article/category/%e5%a4%96%e5%9c%8b%e7%bf%bb%e8%ad%af" },
  { id: "cat:mingren", name: "名人明星", path: "/article/category/%e5%90%8d%e4%ba%ba%e6%98%8e%e6%98%9f" }
];

var CATEGORY_SET = {};
var CATEGORY_BY_ID = {};
CATEGORIES.forEach(function (cat) {
  CATEGORY_SET[cat.id] = true;
  CATEGORY_BY_ID[cat.id] = cat;
});

function validCategory(category) {
  return !!CATEGORY_SET[String(category)];
}

function categories() {
  return CATEGORIES.map(function (cat) {
    return { id: cat.id, name: cat.name };
  });
}

function filters(category) {
  return [];
}

function pageOf(page) {
  var n = Number(page);
  return isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function articleToDrama(item, fallbackCategory) {
  var tags = (item.tags || []).slice(0, 4);
  return {
    id: host.dramaId(item.id),
    source: host.source,
    sourceId: item.id,
    title: item.title,
    name: item.title,
    desc: item.desc || "",
    intro: item.desc || "",
    cover: "",
    coverUrl: "",
    tags: tags,
    categoryName: tags[0] || fallbackCategory || "",
    channelName: item.author || "",
    remark: item.date || ""
  };
}

function dramasOf(html, fallbackCategory) {
  var items = [];
  var seen = {};
  parseArticles(html).forEach(function (item) {
    if (!item.id || !item.title || seen[item.id]) {
      return;
    }
    seen[item.id] = true;
    items.push(articleToDrama(item, fallbackCategory));
  });
  return items;
}

function catalogPage(page, category, filtersArg) {
  if (!validCategory(category)) {
    throw new Error("99小说没有分类 " + category);
  }
  var cat = CATEGORY_BY_ID[String(category)];
  var current = pageOf(page);
  var path = cat.id === "home:latest"
    ? "/page/" + current
    : cat.path + (current > 1 ? "/page/" + current : "");
  var html = fetchText(path);
  return { items: dramasOf(html, cat.name), hasMore: hasMorePage(html) };
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var html = fetchText("/search/" + encodeURIComponent(keyword) + "/page/" + current);
  return { items: dramasOf(html, ""), hasMore: hasMorePage(html) };
}

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "xs99:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var html = fetchText("/search/" + encodeURIComponent(keyword) + "/page/1");
    var out = [];
    var seen = {};
    parseArticles(html).slice(0, 8).forEach(function (item) {
      if (item.title && !seen[item.title]) {
        seen[item.title] = true;
        out.push(item.title);
      }
    });
    try {
      host.cacheSet(cacheKey, JSON.stringify(out), SUGGEST_TTL_MS);
    } catch (error) {}
    return out;
  } catch (error) {
    return [];
  }
}

function bookIdOf(sourceId) {
  var raw = String(sourceId || "").trim();
  var m = /\/article\/(\d+)/.exec(raw);
  var id = m ? m[1] : raw;
  return /^\d{1,12}$/.test(id) ? id : "";
}

function detail(sourceId) {
  var bookId = bookIdOf(sourceId);
  if (!bookId) {
    throw new Error("99小说没有找到这一篇文章");
  }
  var articleUrl = SITE + "/article/" + bookId;
  var html = fetchText(articleUrl);
  var parsed = parseDetail(html);
  if (!parsed.title) {
    throw new Error("99小说没有找到这一篇文章");
  }
  var chapters = [];
  for (var n = 1; n <= parsed.totalPages; n++) {
    chapters.push({
      id: host.chapterId(bookId, String(n)),
      source: host.source,
      title: "第" + n + "页",
      currentEpisode: n,
      pageUrl: n === 1 ? articleUrl : articleUrl + "/" + n,
      referer: articleUrl
    });
  }
  if (!chapters.length) {
    throw new Error("99小说目录为空（可能需要登录或文章已下架）");
  }
  var drama = {
    id: host.dramaId(bookId),
    source: host.source,
    sourceId: bookId,
    title: parsed.title,
    name: parsed.title,
    desc: parsed.intro,
    intro: parsed.intro,
    cover: "",
    coverUrl: "",
    tags: parsed.tags.slice(0, 8),
    categoryName: parsed.tags[0] || "",
    channelName: parsed.author,
    remark: parsed.totalPages > 1 ? "共 " + parsed.totalPages + " 页" : "",
    totalEpisode: parsed.totalPages,
    episodeCount: parsed.totalPages
  };
  return { drama: drama, chapters: chapters };
}

function taskTarget(task) {
  var chapter = (task && task.chapter) || {};
  var pageUrl = String(chapter.pageUrl || "");
  var m = /\/article\/(\d+)(?:\/(\d+))?\/?(?:[?#].*)?$/.exec(pageUrl);
  if (m) {
    return { bookId: m[1], page: m[2] ? parseInt(m[2], 10) : 1 };
  }
  var parts = String(chapter.id || "").split(":");
  if (parts.length >= 3) {
    var book = parts[parts.length - 2];
    var page = parts[parts.length - 1];
    if (/^\d{1,12}$/.test(book) && /^\d{1,6}$/.test(page)) {
      return { bookId: book, page: parseInt(page, 10) };
    }
  }
  var dramaId = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  if (dramaId.indexOf(prefix) === 0) {
    var sid = bookIdOf(dramaId.slice(prefix.length));
    if (sid) {
      var index = Number(task && task.index);
      return { bookId: sid, page: isFinite(index) && index >= 0 ? Math.floor(index) + 1 : 1 };
    }
  }
  return { bookId: "", page: 1 };
}

function novelText(task) {
  var target = taskTarget(task);
  if (!target.bookId || !(target.page > 0)) {
    throw new Error("99小说这一页缺少阅读地址，请刷新目录");
  }
  var articleUrl = SITE + "/article/" + target.bookId;
  var url = target.page === 1 ? articleUrl : articleUrl + "/" + target.page;
  var html = fetchText(url);
  var paragraphs = paragraphTexts(html);
  if (!paragraphs.length) {
    throw new Error("99小说这一页没有返回正文（可能已下架或需要登录）");
  }
  var result = {
    title: titleOf(html) || cleanField(((task && task.chapter) || {}).title || ""),
    paragraphs: paragraphs
  };
  var total = totalPagesOf(html);
  if (target.page < total) {
    result.nextId = host.chapterId(target.bookId, String(target.page + 1));
  }
  if (target.page > 1) {
    result.prevId = host.chapterId(target.bookId, String(target.page - 1));
  }
  return result;
}

function resolveMedia(task) {
  throw new Error("小说模组不支援播放，请用小说阅读器");
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  filters: filters,
  catalogPage: catalogPage,
  search: search,
  suggestions: suggestions,
  detail: detail,
  novelText: novelText,
  resolveMedia: resolveMedia
};
