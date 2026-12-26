// xbook小说 (xbookcn.net) module for Hopeapp — generic novel
// capability (capabilities: ["search", "suggestions", "novel"],
// manifest novel:true), ported from the iDuanju plugin
// com.idj.bundled.xbookcn 1.0.0 in duo.json. Two Blogger sites:
// book.xbookcn.net （长篇： /2000/01/list.html indexes every book as a
// /search/label/<书名> link; a label page lists that book's chapter
// posts in reading order, paged 20 at a time via the Blogger
// "older posts" pager) and blog.xbookcn.net （短篇： 8 label
// categories, one post = one complete short story). Search hits
// both sites' /search?q=. A book chapter post carries rel="tag"
// pointing at its book label, which is how a post URL resolves to
// its book. Chapter bodies are the <p> paragraphs inside
// div.post-body. No login, no signing, no covers on either site.
// Book/chapter ids are base64url of the post/label URL so they stay
// in the [0-9A-Za-z-_:] id charset; novelText prefers
// chapter.pageUrl and only decodes the id as a fallback.
// See RESEARCH.md in this staging directory for the data-flow notes.
var BOOK = "https://book.xbookcn.net";
var BLOG = "https://blog.xbookcn.net";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
var LIST_TTL_MS = 5 * 60 * 1000;
var SUGGEST_TTL_MS = 2 * 60 * 1000;
var PAGE_SIZE = 20;
var MAX_LABEL_PAGES = 30;

// 短篇 categories on blog.xbookcn.net (site label names, upstream data).
var DUAN_LABELS = ["现代情色", "人妻美妇", "学生校园", "教师学生", "武侠情色", "奇幻科幻", "日本情色", "精选作品"];

function decodeEntities(text) {
  return String(text || "")
    .replace(/&#(\d+);/g, function (whole, dec) {
      var code = parseInt(dec, 10);
      return code > 0 && code <= 1114111 ? String.fromCharCode(code) : whole;
    })
    .replace(/&#x([0-9a-fA-F]+);/g, function (whole, hex) {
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
  text = text.replace(/[ \t]+/g, " ");
  return text.trim();
}

// ---- base64url id codec (pure JS; URLs are percent-encoded ASCII,
// but go through UTF-8 so raw-UTF8 hrefs also survive) ----
var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function b64urlEncode(text) {
  var bin = unescape(encodeURIComponent(String(text || "")));
  var out = "";
  for (var i = 0; i < bin.length; i += 3) {
    var a = bin.charCodeAt(i);
    var hasB = i + 1 < bin.length;
    var hasC = i + 2 < bin.length;
    var b = hasB ? bin.charCodeAt(i + 1) : 0;
    var c = hasC ? bin.charCodeAt(i + 2) : 0;
    out += B64.charAt(a >> 2);
    out += B64.charAt(((a & 3) << 4) | (b >> 4));
    out += hasB ? B64.charAt(((b & 15) << 2) | (c >> 6)) : "=";
    out += hasC ? B64.charAt(c & 63) : "=";
  }
  return out.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDecode(value) {
  var text = String(value || "").replace(/-/g, "+").replace(/_/g, "/");
  while (text.length % 4) {
    text += "=";
  }
  var bin = "";
  for (var i = 0; i < text.length; i += 4) {
    var a = B64.indexOf(text.charAt(i));
    var b = B64.indexOf(text.charAt(i + 1));
    var c = text.charAt(i + 2) === "=" ? -1 : B64.indexOf(text.charAt(i + 2));
    var d = text.charAt(i + 3) === "=" ? -1 : B64.indexOf(text.charAt(i + 3));
    if (a < 0 || b < 0 || c < -1 || d < -1) {
      throw new Error("xbook小说地址解码失败");
    }
    bin += String.fromCharCode(((a << 2) | (b >> 4)) & 255);
    if (c >= 0) {
      bin += String.fromCharCode((((b & 15) << 4) | (c >> 2)) & 255);
    }
    if (d >= 0) {
      bin += String.fromCharCode((((c & 3) << 6) | d) & 255);
    }
  }
  return decodeURIComponent(escape(bin));
}

// A sourceId is base64url(URL); accept a raw http(s) URL too so ids
// handed back by older app state still resolve.
function urlOfSourceId(sourceId) {
  var raw = String(sourceId || "").trim();
  if (!raw) {
    return "";
  }
  if (raw.indexOf("http://") === 0 || raw.indexOf("https://") === 0) {
    return raw;
  }
  try {
    var decoded = b64urlDecode(raw);
    if (decoded.indexOf("http://") === 0 || decoded.indexOf("https://") === 0) {
      return decoded;
    }
  } catch (error) {}
  return "";
}

function isBook(url) {
  return String(url || "").indexOf("book.xbookcn.net") >= 0;
}

function isBlog(url) {
  return String(url || "").indexOf("blog.xbookcn.net") >= 0;
}

function isLabelUrl(url) {
  return String(url || "").indexOf("/search/label/") >= 0;
}

function fetchText(url) {
  var res = host.fetch({
    url: url,
    headers: { "User-Agent": USER_AGENT, "Accept-Language": "zh-CN,zh;q=0.9" },
    timeoutMs: 25000,
    limit: 8 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String((res && res.body) || "");
  if (res && res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("xbook小说请求失败（HTTP " + res.status + "）");
  }
  if (!body) {
    throw new Error("xbook小说没有返回页面");
  }
  return body;
}

// Blogger list pages (label / search): each post is an <h3> holding
// one <a href>title</a>. Returns [{url, title}] in page order.
function parsePostList(html) {
  var out = [];
  var blocks = String(html || "").match(/<h3[^>]*>[\s\S]*?<\/h3>/g) || [];
  for (var i = 0; i < blocks.length; i++) {
    var match = /<a[^>]*href=['"]([^'"]+)['"][^>]*>([^<]+)<\/a>/.exec(blocks[i]);
    if (!match) {
      continue;
    }
    var url = decodeEntities(match[1]).replace(/&amp;/g, "&");
    var title = decodeEntities(match[2]).trim();
    if (!title || !/^https?:\/\//.test(url)) {
      continue;
    }
    out.push({ url: url, title: title });
  }
  return out;
}

function nextPageUrl(html) {
  var match = /<a[^>]*class=['"][^'"]*blog-pager-older-link[^'"]*['"][^>]*href=['"]([^'"]+)/.exec(String(html || ""));
  return match ? decodeEntities(match[1]).replace(/&amp;/g, "&") : "";
}

// A book chapter post links its book label with rel="tag"
// (attribute order varies). Returns {url, name} or null.
function tagLink(html) {
  var text = String(html || "");
  var match = /<a[^>]*href=['"]([^'"]+)['"][^>]*rel=['"]tag['"][^>]*>([^<]+)<\/a>/.exec(text) ||
    /<a[^>]*rel=['"]tag['"][^>]*href=['"]([^'"]+)['"][^>]*>([^<]+)<\/a>/.exec(text);
  if (!match) {
    return null;
  }
  return {
    url: decodeEntities(match[1]).replace(/&amp;/g, "&"),
    name: decodeEntities(match[2]).trim()
  };
}

function titleOf(html) {
  var match = /<h3[^>]*class=['"][^'"]*post-title[^'"]*['"][^>]*>([\s\S]*?)<\/h3>/.exec(String(html || ""));
  return match ? stripTags(match[1]) : "";
}

// Inner HTML of div.post-body, div-balanced so a nested div cannot
// truncate the body (the upstream non-greedy regex happens to agree
// on current pages, which have no nested divs in the body).
function postBodyHtml(html) {
  var text = String(html || "");
  var open = /<div[^>]*class=['"][^'"]*post-body[^'"]*['"][^>]*>/.exec(text);
  if (!open) {
    return "";
  }
  var start = open.index + open[0].length;
  var depth = 1;
  var i = start;
  while (i < text.length && depth > 0) {
    var nextOpen = text.indexOf("<div", i);
    var nextClose = text.indexOf("</div>", i);
    if (nextClose < 0) {
      break;
    }
    if (nextOpen >= 0 && nextOpen < nextClose) {
      depth++;
      i = nextOpen + 4;
    } else {
      depth--;
      i = nextClose + 6;
    }
  }
  return text.slice(start, depth === 0 ? i - 6 : text.length);
}

function postBodyParagraphs(html) {
  var body = postBodyHtml(html);
  if (!body) {
    return [];
  }
  var paragraphs = [];
  var pieces = body.match(/<p[^>]*>([\s\S]*?)<\/p>/g) || [];
  for (var i = 0; i < pieces.length; i++) {
    var line = cleanText(stripTags(pieces[i]));
    if (line.length > 1) {
      paragraphs.push(line);
    }
  }
  if (!paragraphs.length) {
    var whole = cleanText(stripTags(body));
    if (whole) {
      paragraphs.push(whole);
    }
  }
  return paragraphs;
}

// ---- Categories: 长篇目录 + 8 短篇 labels ----
var CATEGORIES = [{ id: "chang:index", name: "长篇目录" }];
var CATEGORY_SET = { "chang:index": true };
var CATEGORY_NAMES = { "chang:index": "长篇目录" };
DUAN_LABELS.forEach(function (label, index) {
  var id = "duan:" + (index + 1);
  CATEGORIES.push({ id: id, name: label });
  CATEGORY_SET[id] = true;
  CATEGORY_NAMES[id] = label;
});

function validCategory(category) {
  return !!CATEGORY_SET[String(category)];
}

function categories() {
  return CATEGORIES.slice();
}

function filters(category) {
  return [];
}

function pageOf(page) {
  var n = Number(page);
  return isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function postToDrama(post, kind, categoryName) {
  var sourceId = b64urlEncode(post.url);
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: post.title,
    name: post.title,
    desc: "",
    intro: "",
    cover: "",
    coverUrl: "",
    tags: [kind],
    categoryName: categoryName || kind,
    channelName: "",
    remark: ""
  };
}

// 长篇目录： BOOK/2000/01/list.html links every book label once.
// Parsed list is cached in memory (and best-effort in host cache)
// so paging does not refetch the 120 KB index every time.
var changCache = { at: 0, list: null };

function changList() {
  var now = Date.now();
  if (changCache.list && now - changCache.at < LIST_TTL_MS) {
    return changCache.list;
  }
  try {
    var cached = host.cacheGet("xbook:changlist");
    if (typeof cached === "string" && cached) {
      var parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length) {
        changCache = { at: now, list: parsed };
        return parsed;
      }
    }
  } catch (error) {}
  var html = fetchText(BOOK + "/2000/01/list.html");
  var list = [];
  var seen = {};
  var pattern = /href=['"](https:\/\/book\.xbookcn\.net\/search\/label\/[^'"]+)['"][^>]*>([^<]+)<\/a>/g;
  var match;
  while ((match = pattern.exec(html)) !== null) {
    var url = decodeEntities(match[1]).replace(/&amp;/g, "&");
    var title = decodeEntities(match[2]).trim();
    if (!title || seen[url]) {
      continue;
    }
    seen[url] = true;
    list.push({ url: url, title: title });
  }
  if (!list.length) {
    throw new Error("xbook小说长篇目录为空（站点可能改了页面结构）");
  }
  changCache = { at: now, list: list };
  try {
    host.cacheSet("xbook:changlist", JSON.stringify(list), LIST_TTL_MS);
  } catch (error) {}
  return list;
}

// 短篇 label paging: Blogger pager URLs carry a timestamp cursor,
// so page N>1 needs the "older" link from page N-1. Cache each
// step (memory + host cache); on a miss, walk from page 1.
var duanUrlCache = {};

function duanPageUrl(label, page) {
  if (page <= 1) {
    return BLOG + "/search/label/" + encodeURIComponent(label);
  }
  var key = "xbook:next:duan:" + label + ":" + page;
  if (duanUrlCache[key]) {
    return duanUrlCache[key];
  }
  try {
    var cached = host.cacheGet(key);
    if (typeof cached === "string" && cached) {
      duanUrlCache[key] = cached;
      return cached;
    }
  } catch (error) {}
  var url = BLOG + "/search/label/" + encodeURIComponent(label);
  for (var step = 1; step < page && step <= MAX_LABEL_PAGES; step++) {
    var next = nextPageUrl(fetchText(url));
    if (!next || next === url) {
      return "";
    }
    url = next;
    var stepKey = "xbook:next:duan:" + label + ":" + (step + 1);
    duanUrlCache[stepKey] = url;
    try {
      host.cacheSet(stepKey, url, LIST_TTL_MS);
    } catch (error) {}
  }
  return url;
}

function catalogPage(page, category, filtersArg) {
  if (!validCategory(category)) {
    throw new Error("xbook小说没有分类 " + category);
  }
  var current = pageOf(page);
  var id = String(category);
  if (id === "chang:index") {
    var list = changList();
    var slice = list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
    var items = [];
    slice.forEach(function (book) {
      items.push(postToDrama(book, "长篇", "长篇目录"));
    });
    return { items: items, hasMore: current * PAGE_SIZE < list.length };
  }
  var label = DUAN_LABELS[parseInt(id.slice("duan:".length), 10) - 1];
  var url = duanPageUrl(label, current);
  if (!url) {
    return { items: [], hasMore: false };
  }
  var html = fetchText(url);
  var posts = parsePostList(html);
  var next = nextPageUrl(html);
  if (next) {
    var nextKey = "xbook:next:duan:" + label + ":" + (current + 1);
    duanUrlCache[nextKey] = next;
    try {
      host.cacheSet(nextKey, next, LIST_TTL_MS);
    } catch (error) {}
  }
  var dramas = [];
  posts.forEach(function (post) {
    dramas.push(postToDrama(post, "短篇", label));
  });
  return { items: dramas, hasMore: !!next };
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword || pageOf(page) > 1) {
    return { items: [], hasMore: false };
  }
  var encoded = encodeURIComponent(keyword);
  var items = [];
  var seen = {};
  function collect(base, kind) {
    try {
      parsePostList(fetchText(base + "/search?q=" + encoded)).forEach(function (post) {
        if (seen[post.url]) {
          return;
        }
        seen[post.url] = true;
        items.push(postToDrama(post, kind, kind));
      });
    } catch (error) {}
  }
  collect(BOOK, "长篇");
  collect(BLOG, "短篇");
  return { items: items, hasMore: false };
}

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "xbook:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var out = [];
    var seen = {};
    search(1, keyword).items.forEach(function (drama) {
      if (out.length >= 8 || seen[drama.title]) {
        return;
      }
      seen[drama.title] = true;
      out.push(drama.title);
    });
    try {
      host.cacheSet(cacheKey, JSON.stringify(out), SUGGEST_TTL_MS);
    } catch (error) {}
    return out;
  } catch (error) {
    return [];
  }
}

// Chapter lists per canonical book sourceId, for novelText
// next/prev (best-effort; detail() populates it).
var chapterCache = {};

function crawlLabel(labelUrl, bookSourceId) {
  var cached = chapterCache[bookSourceId];
  if (cached && Date.now() - cached.at < LIST_TTL_MS) {
    return cached.chapters;
  }
  var chapters = [];
  var seen = {};
  var url = labelUrl;
  for (var step = 0; step < MAX_LABEL_PAGES; step++) {
    var html = fetchText(url);
    parsePostList(html).forEach(function (post) {
      if (seen[post.url]) {
        return;
      }
      seen[post.url] = true;
      chapters.push({
        id: host.chapterId(bookSourceId, b64urlEncode(post.url)),
        source: host.source,
        title: post.title || ("第" + (chapters.length + 1) + "章"),
        currentEpisode: chapters.length + 1,
        pageUrl: post.url,
        referer: labelUrl
      });
    });
    var next = nextPageUrl(html);
    if (!next || next === url) {
      break;
    }
    url = next;
  }
  chapterCache[bookSourceId] = { at: Date.now(), chapters: chapters };
  return chapters;
}

function labelNameOf(labelUrl) {
  var path = String(labelUrl || "").split("?")[0];
  var segment = path.slice(path.lastIndexOf("/") + 1);
  try {
    return decodeURIComponent(segment);
  } catch (error) {
    return segment;
  }
}

function detail(sourceId) {
  var url = urlOfSourceId(sourceId);
  if (!url || (!isBook(url) && !isBlog(url))) {
    throw new Error("xbook小说没有找到这一本书");
  }
  if (isBlog(url)) {
    var blogHtml = fetchText(url);
    var blogTitle = titleOf(blogHtml);
    if (!blogTitle) {
      throw new Error("xbook小说文章不存在");
    }
    var blogSourceId = b64urlEncode(url);
    var blogChapters = [{
      id: host.chapterId(blogSourceId, b64urlEncode(url)),
      source: host.source,
      title: blogTitle,
      currentEpisode: 1,
      pageUrl: url,
      referer: BLOG + "/"
    }];
    chapterCache[blogSourceId] = { at: Date.now(), chapters: blogChapters };
    return {
      drama: {
        id: host.dramaId(blogSourceId),
        source: host.source,
        sourceId: blogSourceId,
        title: blogTitle,
        name: blogTitle,
        desc: "",
        intro: "",
        cover: "",
        coverUrl: "",
        tags: ["短篇"],
        categoryName: "短篇",
        channelName: "",
        remark: "",
        totalEpisode: 1,
        episodeCount: 1
      },
      chapters: blogChapters
    };
  }
  var labelUrl = url;
  var bookTitle = "";
  if (isLabelUrl(url)) {
    bookTitle = labelNameOf(url);
  } else {
    var tag = tagLink(fetchText(url));
    if (!tag) {
      throw new Error("xbook小说这篇没有找到小说标签（可能已下架）");
    }
    labelUrl = tag.url;
    bookTitle = tag.name;
  }
  var bookSourceId = b64urlEncode(labelUrl);
  var chapters = crawlLabel(labelUrl, bookSourceId);
  if (!chapters.length) {
    throw new Error("xbook小说目录为空（可能已下架）");
  }
  if (!bookTitle) {
    bookTitle = chapters[0].title;
  }
  return {
    drama: {
      id: host.dramaId(bookSourceId),
      source: host.source,
      sourceId: bookSourceId,
      title: bookTitle,
      name: bookTitle,
      desc: "",
      intro: "",
      cover: "",
      coverUrl: "",
      tags: ["长篇"],
      categoryName: "长篇",
      channelName: "",
      remark: chapters[chapters.length - 1].title,
      totalEpisode: chapters.length,
      episodeCount: chapters.length
    },
    chapters: chapters
  };
}

function chapterUrlOfTask(task) {
  var chapter = (task && task.chapter) || {};
  var pageUrl = String(chapter.pageUrl || "");
  if (pageUrl.indexOf("http") === 0) {
    return pageUrl;
  }
  var parts = String(chapter.id || "").split(":");
  var last = parts[parts.length - 1];
  if (last) {
    try {
      var decoded = b64urlDecode(last);
      if (decoded.indexOf("http") === 0) {
        return decoded;
      }
    } catch (error) {}
  }
  return "";
}

function novelText(task) {
  var url = chapterUrlOfTask(task);
  if (!url) {
    throw new Error("xbook小说这一章缺少阅读地址，请刷新目录");
  }
  var html = fetchText(url);
  var paragraphs = postBodyParagraphs(html);
  if (!paragraphs.length) {
    throw new Error("xbook小说这一章没有返回正文（可能已下架）");
  }
  var result = {
    title: titleOf(html) || cleanText(((task && task.chapter) || {}).title || ""),
    paragraphs: paragraphs
  };
  // next/prev from the chapter list detail() cached, when present.
  var dramaId = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  var bookSourceId = dramaId.indexOf(prefix) === 0 ? dramaId.slice(prefix.length) : "";
  var cached = bookSourceId ? chapterCache[bookSourceId] : null;
  if (cached && cached.chapters.length > 1) {
    for (var i = 0; i < cached.chapters.length; i++) {
      if (cached.chapters[i].pageUrl === url) {
        if (i + 1 < cached.chapters.length) {
          result.nextId = cached.chapters[i + 1].id;
        }
        if (i > 0) {
          result.prevId = cached.chapters[i - 1].id;
        }
        break;
      }
    }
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
