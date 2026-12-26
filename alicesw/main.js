"use strict";

var BASE = "https://www.alicesw.com";
var BASES = [
  "https://www.alicesw.com",
  "https://www.alicesw.tw",
  "https://www.alicesw1.homes",
  "https://www.alicesw3.homes",
  "https://www.alicesw4.homes",
  "https://www.alicesw5.homes",
  "https://www.alicesw6.homes",
  "https://www.alicesw7.homes"
];
var IMG_CDN = "https://img.321cdn.com";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var CF_CHALLENGE_MSG = "CF_CHALLENGE：爱丽丝书屋需要人机验证（Cloudflare），请在 App 内用浏览器完成验证后重试";

var CATEGORIES = [
  { id: "latest", name: "最新更新" },
  { id: "rank_hot", name: "热度榜" },
  { id: "rank_rising", name: "飙升榜" },
  { id: "rank_serializing", name: "连载榜" },
  { id: "rank_new", name: "新书榜" },
  { id: "rank_favorites", name: "收藏榜" },
  { id: "rank_words", name: "字数榜" },
  { id: "17", name: "校园" },
  { id: "18", name: "玄幻" },
  { id: "19", name: "乡村" },
  { id: "20", name: "都市" },
  { id: "21", name: "乱伦" },
  { id: "22", name: "武侠" },
  { id: "23", name: "系统" },
  { id: "24", name: "穿越" },
  { id: "25", name: "科幻" },
  { id: "27", name: "同人" },
  { id: "28", name: "奇幻" },
  { id: "26", name: "明星" },
  { id: "7", name: "百合" },
  { id: "4", name: "重口" },
  { id: "5", name: "反差" },
  { id: "3", name: "纯爱" },
  { id: "10", name: "伪娘" },
  { id: "6", name: "凌辱" },
  { id: "11", name: "媚黑" },
  { id: "12", name: "NTR" },
  { id: "13", name: "熟女" },
  { id: "16", name: "言情" },
  { id: "15", name: "调教" },
  { id: "30", name: "耽美" },
  { id: "2", name: "堕落" },
  { id: "29", name: "经典" },
  { id: "14", name: "其他" }
];

var CAT_MAP = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CAT_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
}

var RANK_TABS = {
  rank_hot: { tab: "hot", defaultPeriod: "week" },
  rank_rising: { tab: "rising", defaultPeriod: "week" },
  rank_serializing: { tab: "serializing", defaultPeriod: "week" },
  rank_new: { tab: "new_hot", defaultPeriod: "week" },
  rank_favorites: { tab: "favorites", defaultPeriod: "total" },
  rank_words: { tab: "words", defaultPeriod: "" }
};

function makeDramaId(bookNo) {
  var id = str(bookNo).trim();
  if (typeof host !== "undefined" && typeof host.dramaId === "function") {
    return host.dramaId(id);
  }
  return "alicesw:" + id;
}

function makeChapterId(bookNo, cid) {
  var b = str(bookNo).trim();
  var c = str(cid).trim();
  if (typeof host !== "undefined" && typeof host.chapterId === "function") {
    return host.chapterId(b, c);
  }
  return "alicesw:" + b + ":" + c;
}

function normalizeChapterId(rawId, pageUrl) {
  var s = str(rawId).trim();
  if (s.indexOf(":") >= 0) {
    s = s.split(":").pop().trim();
  }
  var m = /\/read\/(\d+)/.exec(s);
  if (m) return m[1];
  if (/^\d+$/.test(s)) return s;
  if (pageUrl) {
    var um = /\/read\/(\d+)/.exec(str(pageUrl));
    if (um) return um[1];
  }
  return s;
}

function str(v) {
  return v === null || v === undefined ? "" : String(v);
}

function isRecord(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function pageOf(page) {
  var n = Number(page);
  return isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function decodeHtml(text) {
  return str(text)
    .replace(/&ensp;/gi, "\u2002")
    .replace(/&emsp;/gi, "\u2003")
    .replace(/&thinsp;/gi, "\u2009")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#0?39;|&#x0*27;/gi, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, function (_, dec) {
      var code = parseInt(dec, 10);
      return isFinite(code) && code > 0 ? String.fromCharCode(code) : _;
    })
    .replace(/&#x([0-9a-f]+);/gi, function (_, hex) {
      var code = parseInt(hex, 16);
      return isFinite(code) && code > 0 ? String.fromCharCode(code) : _;
    })
    .trim();
}

function stripTags(text) {
  return decodeHtml(str(text).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function isCfChallenge(status, body) {
  var b = str(body).slice(0, 8192).toLowerCase();
  if (status === 403 || status === 503) {
    if (!b || b.indexOf("just a moment") >= 0 || b.indexOf("cf-chl") >= 0 || b.indexOf("cf-turnstile") >= 0 || b.indexOf("cloudflare") >= 0) {
      return true;
    }
  }
  return b.indexOf("just a moment") >= 0 ||
    b.indexOf("attention required") >= 0 ||
    b.indexOf("cf-chl") >= 0 ||
    b.indexOf("cf-turnstile") >= 0;
}

var memAuth = null;

function hasAuthCookie(cookieStr) {
  var c = str(cookieStr).trim();
  if (!c) return false;
  var pairs = c.split(";");
  for (var i = 0; i < pairs.length; i++) {
    var seg = pairs[i].trim();
    if (!seg) continue;
    var eq = seg.indexOf("=");
    if (eq <= 0) continue;
    var name = seg.slice(0, eq).trim().toLowerCase();
    var val = seg.slice(eq + 1).trim();
    if (!val) continue;
    if (name === "cf_clearance" || name === "__cf_bm" || name.indexOf("_ga") === 0 || name === "_gid" || name === "theme") {
      continue;
    }
    return true;
  }
  return false;
}

function getSavedAuth() {
  if (memAuth && typeof memAuth === "object") return memAuth;
  try {
    if (typeof host !== "undefined" && typeof host.loadState === "function") {
      var raw = str(host.loadState("auth")).trim();
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          memAuth = {
            cookie: str(parsed.cookie).trim(),
            userAgent: str(parsed.userAgent).trim(),
            token: str(parsed.token).trim()
          };
          return memAuth;
        }
      }
    }
  } catch (e) {}
  return { cookie: "", userAgent: "", token: "" };
}

function saveAuth(cookie, userAgent, token) {
  var next = {
    cookie: str(cookie).trim(),
    userAgent: str(userAgent).trim(),
    token: str(token).trim()
  };
  memAuth = next;
  try {
    if (typeof host !== "undefined" && typeof host.saveState === "function") {
      host.saveState("auth", (next.cookie || next.token) ? JSON.stringify(next) : "");
    }
  } catch (e) {}
  return next;
}

function fetchRaw(path, referer, extraHeaders, skipCookie) {
  var auth = getSavedAuth();
  var reqUA = auth.userAgent || UA;
  var isAbs = /^https?:\/\//i.test(path);
  var candidates = isAbs ? [path] : BASES.map(function (b) { return b + path; });
  var lastErr = null;

  for (var i = 0; i < candidates.length; i++) {
    var url = candidates[i];
    var headers = {
      "User-Agent": reqUA,
      "Referer": referer || (BASE + "/"),
      "Accept": "text/html,application/xhtml+xml,application/json,*/*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9,zh-TW;q=0.8"
    };
    if (!skipCookie && auth.cookie) headers["Cookie"] = auth.cookie;
    if (extraHeaders) {
      for (var k in extraHeaders) {
        if (Object.prototype.hasOwnProperty.call(extraHeaders, k)) headers[k] = extraHeaders[k];
      }
    }
    try {
      var resp = host.fetch({
        url: url,
        headers: headers,
        followRedirects: true,
        anyStatus: true,
        timeoutMs: 12000,
        limit: 8 * 1024 * 1024
      });
      var body = resp && resp.body;
      if (typeof body !== "string") body = host.utf8Decode(body);
      var status = (resp && resp.status) || 0;
      if (isCfChallenge(status, body)) {
        throw new Error(CF_CHALLENGE_MSG);
      }
      if (status >= 200 && status < 300 && body) {
        return { status: status, body: str(body), url: (resp && resp.url) || url };
      }
      lastErr = new Error("爱丽丝书屋请求失败（HTTP " + status + "）");
      if (status >= 400 && status < 500 && status !== 404 && status !== 429) {
        throw lastErr;
      }
    } catch (e) {
      if (str(e && e.message).indexOf("CF_CHALLENGE") >= 0) throw e;
      lastErr = e;
    }
  }
  throw lastErr || new Error("爱丽丝书屋请求失败");
}

function fetchJsonOptional(path, referer) {
  try {
    var auth = getSavedAuth();
    var headers = {
      "User-Agent": auth.userAgent || UA,
      "Referer": referer || (BASE + "/"),
      "Accept": "application/json,text/plain,*/*"
    };
    if (auth.cookie) headers["Cookie"] = auth.cookie;
    if (auth.token) headers["Authorization"] = "Bearer " + auth.token;
    var resp = host.fetch({
      url: /^https?:\/\//i.test(path) ? path : (BASE + path),
      headers: headers,
      followRedirects: true,
      anyStatus: true,
      timeoutMs: 12000,
      limit: 4 * 1024 * 1024
    });
    if (!resp || resp.status < 200 || resp.status >= 300) return null;
    var body = resp.body;
    if (typeof body !== "string") body = host.utf8Decode(body);
    return JSON.parse(str(body));
  } catch (e) {
    return null;
  }
}

function extractNextF(html) {
  var src = str(html);
  var out = [];
  var marker = 'self.__next_f.push([1,"';
  var pos = 0;
  while (pos < src.length) {
    var idx = src.indexOf(marker, pos);
    if (idx < 0) break;
    var strStart = idx + marker.length - 1;
    var i = strStart + 1;
    var escaped = false;
    while (i < src.length) {
      var ch = src.charAt(i);
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        break;
      }
      i++;
    }
    if (i >= src.length) break;
    try {
      out.push(JSON.parse(src.slice(strStart, i + 1)));
    } catch (e) {}
    pos = i + 1;
  }
  return out.join("");
}

function extractJsonAt(text, startIdx) {
  if (startIdx < 0 || startIdx >= text.length) return null;
  var open = text.charAt(startIdx);
  var close = open === "{" ? "}" : (open === "[" ? "]" : "");
  if (!close) return null;
  var depth = 0;
  var inStr = false;
  var escaped = false;
  for (var i = startIdx; i < text.length; i++) {
    var ch = text.charAt(i);
    if (inStr) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === "\"") {
        inStr = false;
      }
      continue;
    }
    if (ch === "\"") {
      inStr = true;
    } else if (ch === open) {
      depth++;
    } else if (ch === close) {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(startIdx, i + 1));
        } catch (e) {
          return null;
        }
      }
    }
  }
  return null;
}

function extractNextFObject(nf, marker) {
  var idx = nf.indexOf(marker);
  if (idx < 0) return null;
  var start = nf.lastIndexOf("{", idx);
  if (start < 0) return null;
  return extractJsonAt(nf, start);
}

function utf8SliceByBytes(text, startIdx, byteLen) {
  var bytes = 0;
  var i = startIdx;
  while (i < text.length && bytes < byteLen) {
    var code = text.charCodeAt(i);
    if (code < 0x80) {
      bytes += 1;
      i += 1;
    } else if (code < 0x800) {
      bytes += 2;
      i += 1;
    } else if (code >= 0xD800 && code <= 0xDBFF && i + 1 < text.length) {
      var next = text.charCodeAt(i + 1);
      if (next >= 0xDC00 && next <= 0xDFFF) {
        bytes += 4;
        i += 2;
      } else {
        bytes += 3;
        i += 1;
      }
    } else {
      bytes += 3;
      i += 1;
    }
  }
  return text.slice(startIdx, i);
}

function resolveFlightTextRef(nf, ref) {
  var r = str(ref).trim();
  if (r.charAt(0) !== "$") return r;
  var id = r.slice(1);
  if (!id || id === "undefined") return "";
  var re = new RegExp("(?:^|\\n)" + id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ":T([0-9a-f]+),");
  var m = re.exec(nf);
  if (!m) return "";
  var byteLen = parseInt(m[1], 16);
  if (!isFinite(byteLen) || byteLen <= 0) return "";
  return utf8SliceByBytes(nf, m.index + m[0].length, byteLen);
}

function formatCover(coverUrl) {
  var c = str(coverUrl).trim();
  if (!c || c === "$undefined") return "";
  if (/^https?:\/\//i.test(c)) return c;
  var m = /^\/api\/v1\/media\/([a-f0-9]+)$/i.exec(c);
  if (m) return IMG_CDN + "/api/v1/media/t/480/" + m[1];
  if (c.indexOf("/api/v1/media/") === 0) return IMG_CDN + c;
  return BASE + (c.charAt(0) === "/" ? c : "/" + c);
}

function formatWords(n) {
  var num = Number(n);
  if (!isFinite(num) || num <= 0) return "";
  if (num >= 10000) return (Math.round(num / 1000) / 10) + "万字";
  return Math.floor(num) + "字";
}

function mapStatus(s) {
  var v = str(s).toLowerCase();
  if (v === "completed" || v === "finished") return "完结";
  if (v === "serializing" || v === "published" || v === "ongoing") return "连载中";
  return "";
}

var bookIdCache = {};

function cacheBookId(bookNo, bookId) {
  var bn = str(bookNo).trim();
  var bid = str(bookId).trim();
  if (!/^\d+$/.test(bn) || !/^\d+$/.test(bid)) return;
  bookIdCache[bn] = bid;
  try {
    if (typeof host !== "undefined" && typeof host.cacheSet === "function") {
      host.cacheSet("asw_bid:" + bn, bid, 24 * 60 * 60 * 1000);
    }
  } catch (e) {}
}

function getCachedBookId(bookNo) {
  var bn = str(bookNo).trim();
  if (bookIdCache[bn]) return bookIdCache[bn];
  try {
    if (typeof host !== "undefined" && typeof host.cacheGet === "function") {
      var v = str(host.cacheGet("asw_bid:" + bn)).trim();
      if (/^\d+$/.test(v)) {
        bookIdCache[bn] = v;
        return v;
      }
    }
  } catch (e) {}
  return "";
}

function resolveBookId(bookNo) {
  var cached = getCachedBookId(bookNo);
  if (cached) return cached;
  var res = fetchRaw("/books/" + bookNo, BASE + "/");
  var nf = extractNextF(res.body);
  var bookPayload = extractNextFObject(nf, '"initialBook":{') || extractNextFObject(nf, '{"bookId":');
  if (bookPayload && isRecord(bookPayload.initialBook) && bookPayload.initialBook.id) {
    var bid = str(bookPayload.initialBook.id).trim();
    if (/^\d+$/.test(bid)) {
      cacheBookId(bookNo, bid);
      return bid;
    }
  }
  throw new Error("未能获取小说内部 ID（book_id）");
}

function mapBook(b) {
  if (!isRecord(b)) return null;
  var bookNo = str(b.book_no || b.id).trim();
  if (b.book_no && b.id) cacheBookId(b.book_no, b.id);
  if (!bookNo) return null;
  var title = str(b.title).trim();
  if (!title) return null;
  var author = str(b.author_name && b.author_name !== "$undefined" ? b.author_name : (b.original_author && b.original_author !== "$undefined" ? b.original_author : "")).trim();
  var catName = str(b.category_name && b.category_name !== "$undefined" ? b.category_name : "").trim();
  var statusText = mapStatus(b.status);
  var chapters = Number(b.total_chapters) || 0;
  var wordsText = formatWords(b.total_words);
  var cover = formatCover(b.cover_url);
  var summary = str(b.summary && b.summary !== "$undefined" ? b.summary : "").trim();

  var tags = [];
  if (catName) tags.push(catName);
  if (Array.isArray(b.tags)) {
    for (var i = 0; i < b.tags.length && tags.length < 8; i++) {
      var t = str(b.tags[i]).trim();
      if (t && tags.indexOf(t) < 0) tags.push(t);
    }
  }

  var badges = [];
  if (catName) badges.push(catName);
  if (statusText) badges.push(statusText);
  if (chapters > 0) badges.push(chapters + "章");

  var metaParts = [];
  if (author) metaParts.push(author);
  if (wordsText) metaParts.push(wordsText);
  if (statusText) metaParts.push(statusText);

  return {
    id: makeDramaId(bookNo),
    source: "alicesw",
    sourceId: bookNo,
    title: title,
    name: title,
    author: author,
    cover: cover,
    coverUrl: cover,
    desc: summary,
    intro: summary,
    category: catName,
    tags: tags,
    badges: badges,
    episodes: chapters,
    totalEpisode: chapters,
    chapterCount: chapters,
    status: statusText,
    releaseStatus: statusText,
    meta: metaParts.join(" · "),
    pageUrl: BASE + "/books/" + bookNo
  };
}

function parseBookArticlesHtml(html) {
  var items = [];
  var seen = {};
  var re = /<article\b([^>]*)>([\s\S]*?)<\/article>/gi;
  var m;
  while ((m = re.exec(str(html))) !== null) {
    var attrs = m[1];
    if (/\bfeed-pick\b/i.test(attrs)) continue;
    var block = m[2];
    var linkM = /href=["']\/books\/(\d+)["']/.exec(block);
    if (!linkM) continue;
    var bookNo = linkM[1];
    if (seen[bookNo]) continue;
    seen[bookNo] = true;
    var titleM = /<h[23][^>]*>([\s\S]*?)<\/h[23]>/.exec(block) || /title=["']([^"']+)["']/.exec(block);
    var title = titleM ? stripTags(titleM[1]) : ("书号 " + bookNo);
    var imgM = /<img[^>]+src=["']([^"']+)["']/.exec(block);
    var cover = imgM ? formatCover(decodeHtml(imgM[1])) : "";
    items.push({
      id: makeDramaId(bookNo),
      source: "alicesw",
      sourceId: bookNo,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      pageUrl: BASE + "/books/" + bookNo
    });
  }
  return items;
}

function parseSearchPayload(html, page) {
  var nf = extractNextF(html);
  var resObj = null;
  var payload = extractNextFObject(nf, '{"initial":{"categories":') || extractNextFObject(nf, '{"categories":');
  if (payload && payload.initial && payload.initial.results) {
    resObj = payload.initial.results;
  } else if (payload && payload.results) {
    resObj = payload.results;
  } else {
    var idx = nf.indexOf('"results":{');
    if (idx >= 0) resObj = extractJsonAt(nf, nf.indexOf("{", idx));
  }
  if (resObj && Array.isArray(resObj.data)) {
    var items = [];
    for (var i = 0; i < resObj.data.length; i++) {
      var mapped = mapBook(resObj.data[i]);
      if (mapped) items.push(mapped);
    }
    return { items: items, hasMore: computeHasMore(resObj, html, page, items.length, 20) };
  }
  var fallback = parseBookArticlesHtml(html);
  return { items: fallback, hasMore: computeHasMore(null, html, page, fallback.length, 20) };
}

function computeHasMore(obj, html, page, itemCount, defaultPageSize) {
  if (!itemCount || itemCount <= 0) return false;
  var o = isRecord(obj) ? obj : {};
  var pag = isRecord(o.pagination) ? o.pagination : {};
  if (typeof pag.has_next === "boolean") return pag.has_next;
  if (typeof o.has_next === "boolean") return o.has_next;
  if (typeof o.hasMore === "boolean") return o.hasMore;

  var explicitPage = Number(pag.current_page || o.current_page || o.page) || 0;
  if (explicitPage > 0 && explicitPage < page) return false;
  var curPage = explicitPage || page;

  var totalPages = Number(pag.total_pages || o.total_pages || o.max_page || o.totalPages) || 0;
  if (totalPages <= 0) {
    var total = Number(pag.total_count || pag.total || o.total_count || o.total || o.totalCount) || 0;
    var perPage = Number(pag.per_page || pag.page_size || o.per_page || o.page_size || o.pageSize) || defaultPageSize;
    if (total > 0 && perPage > 0) totalPages = Math.ceil(total / perPage);
  }
  if (totalPages > 0) {
    return curPage >= page && curPage < totalPages;
  }
  var h = str(html).replace(/<!--[^>]*-->/g, "");
  var countM = /共\s*(\d+)\s*部作品/.exec(h);
  if (countM) {
    var totalHtml = Number(countM[1]) || 0;
    var step = Math.max(itemCount, defaultPageSize);
    if (totalHtml > 0) return page * step < totalHtml;
  }
  return page < 200;
}

function parseRankPayload(html, page) {
  var nf = extractNextF(html);
  var rankObj = null;
  var payload = extractNextFObject(nf, '{"initial":{"blocks":') || extractNextFObject(nf, '{"blocks":');
  if (payload && payload.initial && payload.initial.ranks) {
    rankObj = payload.initial.ranks;
  } else if (payload && payload.ranks) {
    rankObj = payload.ranks;
  } else {
    var idx = nf.indexOf('"ranks":{');
    if (idx >= 0) rankObj = extractJsonAt(nf, nf.indexOf("{", idx));
  }
  if (rankObj && Array.isArray(rankObj.data)) {
    var items = [];
    for (var i = 0; i < rankObj.data.length; i++) {
      var mapped = mapBook(rankObj.data[i]);
      if (mapped) items.push(mapped);
    }
    return { items: items, hasMore: computeHasMore(rankObj, html, page, items.length, 12) };
  }
  var fallback = parseBookArticlesHtml(html);
  return { items: fallback, hasMore: computeHasMore(null, html, page, fallback.length, 12) };
}

function validCategory(id) {
  return Boolean(CAT_MAP[str(id)]);
}

function categories() {
  return CATEGORIES;
}

function genreFilterOptions() {
  var opts = [{ id: "", name: "全部" }];
  for (var i = 0; i < CATEGORIES.length; i++) {
    var c = CATEGORIES[i];
    if (/^\d+$/.test(c.id)) {
      opts.push({ id: c.id, name: c.name });
    }
  }
  return opts;
}

function filters(category) {
  var cat = str(category).trim();
  if (RANK_TABS[cat]) {
    var groups = [];
    if (cat !== "rank_words") {
      groups.push({
        id: "period",
        name: "周期",
        options: [
          { id: "day", name: "日榜" },
          { id: "week", name: "周榜" },
          { id: "month", name: "月榜" },
          { id: "total", name: "总榜" }
        ]
      });
    }
    groups.push({
      id: "genre",
      name: "分类",
      options: genreFilterOptions()
    });
    return groups;
  }
  var groups = [
    {
      id: "sort",
      name: "排序",
      options: [
        { id: "latest", name: "最新更新" },
        { id: "hot", name: "最热" },
        { id: "views", name: "浏览最多" },
        { id: "favorites", name: "收藏最多" },
        { id: "words", name: "字数最多" }
      ]
    },
    {
      id: "status",
      name: "状态",
      options: [
        { id: "", name: "全部" },
        { id: "serializing", name: "连载中" },
        { id: "completed", name: "已完结" }
      ]
    }
  ];
  return groups;
}

function catalogPage(page, category, filterPicks) {
  var p = pageOf(page);
  var cat = str(category).trim() || "latest";
  var picks = isRecord(filterPicks) ? filterPicks : {};

  if (RANK_TABS[cat]) {
    var cfg = RANK_TABS[cat];
    var period = str(picks.period || cfg.defaultPeriod).trim();
    var genre = str(picks.genre || picks.category || "").trim();
    var qs = "tab=" + encodeURIComponent(cfg.tab);
    if (period) qs += "&period=" + encodeURIComponent(period);
    if (/^\d+$/.test(genre)) qs += "&category=" + encodeURIComponent(genre);
    if (p > 1) qs += "&page=" + p;
    var rankUrl = "/rankings?" + qs;
    var rankRes = fetchRaw(rankUrl, BASE + "/rankings");
    return parseRankPayload(rankRes.body, p);
  }

  var sort = str(picks.sort || "latest").trim();
  var statusFilter = str(picks.status || "").trim();
  var params = ["sort=" + encodeURIComponent(sort)];
  if (cat !== "latest" && /^\d+$/.test(cat)) {
    params.push("category=" + encodeURIComponent(cat));
  }
  if (statusFilter) {
    params.push("status=" + encodeURIComponent(statusFilter));
  }
  if (p > 1) params.push("page=" + p);
  var searchPath = "/search?" + params.join("&");
  var res = fetchRaw(searchPath, BASE + "/search");
  return parseSearchPayload(res.body, p);
}

function search(page, query, filterPicks) {
  var p = pageOf(page);
  var q = str(query).trim();
  if (!q) return catalogPage(p, "latest", filterPicks);

  var picks = isRecord(filterPicks) ? filterPicks : {};
  var sort = str(picks.sort).trim();
  var params = [];
  if (q.charAt(0) === "#") {
    params.push("tag=" + encodeURIComponent(q.slice(1).trim()));
  } else if (/^tag:/i.test(q)) {
    params.push("tag=" + encodeURIComponent(q.slice(4).trim()));
  } else {
    params.push("q=" + encodeURIComponent(q));
  }
  if (sort) params.push("sort=" + encodeURIComponent(sort));
  if (p > 1) params.push("page=" + p);
  var path = "/search?" + params.join("&");
  var res = fetchRaw(path, BASE + "/search");
  return parseSearchPayload(res.body, p);
}

function normalizeBookId(sourceID) {
  var s = str(sourceID).trim();
  if (s.indexOf(":") >= 0) {
    s = s.split(":").pop().trim();
  }
  var m = /\/books\/(\d+)/.exec(s);
  if (m) return m[1];
  m = /^(\d+)$/.exec(s);
  return m ? m[1] : s;
}

function mapChapterList(rawChapters, bookNo) {
  var list = [];
  var seen = {};
  for (var i = 0; i < rawChapters.length; i++) {
    var ch = rawChapters[i];
    if (!isRecord(ch)) continue;
    var cid = str(ch.chapter_no || ch.id).trim();
    if (!cid || seen[cid]) continue;
    seen[cid] = true;
    var idx = Number(ch.chapter_index || ch.display_number || (i + 1));
    var title = str(ch.display_title && ch.display_title !== "$undefined" ? ch.display_title : (ch.title || ("第" + idx + "章"))).trim();
    list.push({
      id: makeChapterId(bookNo, cid),
      title: title,
      currentEpisode: idx,
      pageUrl: BASE + "/read/" + cid,
      vip: ch.is_free === false
    });
  }
  list.sort(function (a, b) {
    return (Number(a.currentEpisode) || 0) - (Number(b.currentEpisode) || 0);
  });
  return list;
}

function detail(sourceID) {
  var bookNo = normalizeBookId(sourceID);
  if (!bookNo) throw new Error("无效的小说编号");
  var pageUrl = BASE + "/books/" + bookNo;
  var res = fetchRaw("/books/" + bookNo, BASE + "/");
  var nf = extractNextF(res.body);
  var bookPayload = extractNextFObject(nf, '"initialBook":{') || extractNextFObject(nf, '{"bookId":');
  if (!bookPayload || !isRecord(bookPayload.initialBook)) {
    throw new Error("未找到小说详情信息");
  }
  var drama = mapBook(bookPayload.initialBook);
  if (!drama) throw new Error("小说信息解析失败");

  var rawChapters = Array.isArray(bookPayload.initialChapters) ? bookPayload.initialChapters : [];
  var totalChapters = Number(bookPayload.initialChapterTotal || bookPayload.initialBook.total_chapters || rawChapters.length) || rawChapters.length;

  if (rawChapters.length < totalChapters && bookPayload.initialBook.id) {
    var apiData = fetchJsonOptional("/api/v1/books/" + bookPayload.initialBook.id + "/chapters?page=1&page_size=1000", pageUrl);
    var apiChapters = null;
    if (Array.isArray(apiData)) {
      apiChapters = apiData;
    } else if (apiData && Array.isArray(apiData.data)) {
      apiChapters = apiData.data;
    } else if (apiData && Array.isArray(apiData.chapters)) {
      apiChapters = apiData.chapters;
    }
    if (apiChapters && apiChapters.length > rawChapters.length) {
      rawChapters = apiChapters;
    }
  }

  var chapters = mapChapterList(rawChapters, bookNo);
  return {
    drama: drama,
    chapters: chapters
  };
}

function isPlaceholderParagraph(text) {
  var t = str(text).trim();
  if (!t) return true;
  if (/^(?:正在加载章节|正在加載章節|加载中|加載中)[.…]*$/i.test(t)) return true;
  if (t.indexOf("我们使用 Cookie 和本地存储保持登录") >= 0 || t.indexOf("我們使用 Cookie 和本地存儲保持登錄") >= 0) return true;
  return false;
}

function splitCleanParagraphs(raw) {
  var decoded = decodeHtml(str(raw));
  if (!decoded) return [];
  var normalized = decoded
    .replace(/<\s*br\s*\/?\s*>/gi, "\n")
    .replace(/<\s*\/?\s*(?:p|div|li|h[1-6]|blockquote)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  var parts = normalized.split(/\r?\n/);
  var out = [];
  for (var i = 0; i < parts.length; i++) {
    var line = parts[i].replace(/^[\s\u3000]+|[\s\u3000]+$/g, "").replace(/\s+/g, " ");
    if (!isPlaceholderParagraph(line)) out.push(line);
  }
  return out;
}

function parseChapterParagraphsFromHtml(html) {
  var src = str(html);
  var scope = "";
  var artStart = src.indexOf("<article");
  if (artStart >= 0) {
    var artEnd = src.indexOf("</article>", artStart);
    scope = artEnd > artStart ? src.slice(artStart, artEnd) : src.slice(artStart);
  }
  var ccBase = scope || src;
  var ccIdx = ccBase.indexOf("ChapterContent_content__");
  if (ccIdx >= 0) {
    var ccGt = ccBase.indexOf(">", ccIdx);
    if (ccGt >= 0) scope = ccBase.slice(ccGt + 1);
  }
  if (!scope) return [];

  var paragraphs = [];
  var pos = 0;
  while (pos < scope.length) {
    var idx = scope.indexOf("data-indent-line", pos);
    if (idx < 0) break;
    var gt = scope.indexOf(">", idx);
    if (gt < 0) break;
    var endDiv = scope.indexOf("</div>", gt + 1);
    if (endDiv < 0) break;
    var inner = scope.slice(gt + 1, endDiv);
    var cleanedParts = splitCleanParagraphs(inner);
    for (var ci = 0; ci < cleanedParts.length; ci++) {
      paragraphs.push(cleanedParts[ci]);
    }
    pos = endDiv + 6;
  }
  if (paragraphs.length > 0) return paragraphs;

  if (ccIdx >= 0) {
    pos = 0;
    while (pos < scope.length) {
      var pIdx = scope.indexOf("<p", pos);
      if (pIdx < 0) break;
      var nextCh = scope.charAt(pIdx + 2);
      if (nextCh !== ">" && nextCh !== " " && nextCh !== "\t" && nextCh !== "\n") {
        pos = pIdx + 2;
        continue;
      }
      var pGt = scope.indexOf(">", pIdx);
      if (pGt < 0) break;
      var pEnd = scope.indexOf("</p>", pGt + 1);
      if (pEnd < 0) break;
      var pParts = splitCleanParagraphs(scope.slice(pGt + 1, pEnd));
      for (var pi = 0; pi < pParts.length; pi++) {
        paragraphs.push(pParts[pi]);
      }
      pos = pEnd + 4;
    }
  }
  return paragraphs;
}

function parseChapterNavFromHtml(html) {
  var navM = /<nav[^>]*snapshotNav[^>]*>([\s\S]*?)<\/nav>/i.exec(str(html));
  if (!navM) return { prevId: "", nextId: "" };
  var navHtml = navM[1];
  var prevId = "";
  var nextId = "";
  var aRe = /<a[^>]+href=["']\/read\/(\d+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  var am;
  while ((am = aRe.exec(navHtml)) !== null) {
    var label = stripTags(am[2]);
    if (/上一章/.test(label)) prevId = am[1];
    else if (/下一章/.test(label)) nextId = am[1];
  }
  return { prevId: prevId, nextId: nextId };
}

function novelText(task) {
  var chObj = isRecord(task && task.chapter) ? task.chapter : {};
  var cid = normalizeChapterId(chObj.id, chObj.pageUrl);
  if (!cid) throw new Error("章节编号无效");

  var referer = task && task.dramaId ? (BASE + "/books/" + normalizeBookId(task.dramaId)) : (BASE + "/");

  function extractFromPage(html) {
    var nf = extractNextF(html);
    var payload = extractNextFObject(nf, '"chapter":{"');
    if (payload && isRecord(payload.initial)) payload = payload.initial;
    var chapterInfo = payload && isRecord(payload.chapter) ? payload.chapter : null;
    var paras = parseChapterParagraphsFromHtml(html);
    if (paras.length === 0 && chapterInfo && chapterInfo.content) {
      var rawText = resolveFlightTextRef(nf, chapterInfo.content);
      if (rawText) {
        paras = splitCleanParagraphs(rawText);
      }
    }
    return { html: html, chapterInfo: chapterInfo, paragraphs: paras };
  }

  // 不带 Cookie 先请求：若已登记 WebViewBridge，原生层会走真浏览器抓页（带齐 Cookie 与 localStorage）
  var res = fetchRaw("/read/" + cid, referer, null, true);
  var parsed = extractFromPage(res.body);

  // 若仍无正文且本地存有 Cookie，再带 Cookie 直连一次（适配无 WebViewBridge 的环境）
  var auth = getSavedAuth();
  if (parsed.paragraphs.length === 0 && auth.cookie) {
    var resCookie = fetchRaw("/read/" + cid, referer, null, false);
    var parsedCookie = extractFromPage(resCookie.body);
    if (parsedCookie.paragraphs.length > 0 || parsedCookie.chapterInfo) {
      parsed = parsedCookie;
    }
  }

  var html = parsed.html;
  var chapterInfo = parsed.chapterInfo;
  var paragraphs = parsed.paragraphs;

  if (paragraphs.length === 0 && chapterInfo && chapterInfo.can_read === false) {
    if (!hasAuthCookie(auth.cookie)) {
      var loginErr = new Error("该章节需要登录爱丽丝书屋后阅读");
      loginErr.loginRequired = true;
      throw loginErr;
    }
    throw new Error("该章节暂无阅读权限（可能需要购买或会员权限）");
  }

  var title = str(
    (chapterInfo && (chapterInfo.display_title !== "$undefined" ? chapterInfo.display_title : chapterInfo.title)) ||
    chObj.title ||
    ""
  ).trim();
  if (!title) {
    var h1M = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
    if (h1M) title = stripTags(h1M[1]);
  }

  if (paragraphs.length === 0) {
    var apiChapter = fetchJsonOptional("/api/v1/chapters/" + cid, referer);
    var apiObj = (apiChapter && isRecord(apiChapter.data)) ? apiChapter.data : apiChapter;
    var apiText = str(apiObj && apiObj.content).trim();
    if (apiText && apiText !== "$undefined") {
      paragraphs = splitCleanParagraphs(apiText);
    }
  }

  if (paragraphs.length === 0) {
    var authNow = getSavedAuth();
    if (!hasAuthCookie(authNow.cookie)) {
      var needLogin = new Error("该章节需要登录爱丽丝书屋后阅读");
      needLogin.loginRequired = true;
      throw needLogin;
    }
    throw new Error("未能获取章节正文（请确认已在 App 浏览器内完成登录，或该章节需要会员/购买解锁）");
  }

  var nav = parseChapterNavFromHtml(html);
  var nextId = chapterInfo && chapterInfo.next_chapter_id && chapterInfo.next_chapter_id !== "$undefined"
    ? str(chapterInfo.next_chapter_id).trim()
    : nav.nextId;
  var prevId = chapterInfo && chapterInfo.prev_chapter_id && chapterInfo.prev_chapter_id !== "$undefined"
    ? str(chapterInfo.prev_chapter_id).trim()
    : nav.prevId;

  var out = {
    title: title || ("第" + cid + "章"),
    paragraphs: paragraphs
  };
  if (nextId) out.nextId = nextId;
  if (prevId) out.prevId = prevId;
  return out;
}

function suggestions(query) {
  try {
    var q = stripTags(query);
    if (!q || q.length > 64) return [];
    var key = "asw_suggest:" + q;
    if (typeof host !== "undefined" && typeof host.cacheGet === "function") {
      var cached = host.cacheGet(key);
      if (Array.isArray(cached)) return cached;
    }
    var res = search(1, q);
    var out = [];
    var items = (res && res.items) || [];
    for (var i = 0; i < items.length && out.length < 8; i++) {
      var t = str(items[i] && items[i].title).trim();
      if (t && t !== q && out.indexOf(t) < 0) out.push(t);
    }
    if (typeof host !== "undefined" && typeof host.cacheSet === "function") {
      try { host.cacheSet(key, out, 5 * 60 * 1000); } catch (e) {}
    }
    return out;
  } catch (e) {
    return [];
  }
}

function validRecommendation() {
  return true;
}

function recommendations(genre, cursor, seen) {
  var page = cursor && typeof cursor.page === "number" && cursor.page > 0 ? Math.floor(cursor.page) : 1;
  var cat = validCategory(genre) && str(genre) ? str(genre) : "rank_hot";
  var res = catalogPage(page, cat);
  var seenSet = {};
  if (Array.isArray(seen)) {
    for (var i = 0; i < seen.length; i++) seenSet[str(seen[i])] = true;
  }
  var items = ((res && res.items) || []).filter(function (it) { return it && !seenSet[str(it.id)]; });
  var hasMore = !!(res && res.hasMore);
  return { items: items, cursor: hasMore ? { page: page + 1 } : null, hasMore: hasMore };
}

function coverAddress(drama) {
  if (isRecord(drama)) {
    var existing = str(drama.cover || drama.coverUrl).trim();
    if (existing) return existing;
  }
  return "";
}

function needsExtraMetadata(drama) {
  if (!isRecord(drama)) return false;
  var desc = str(drama.description || drama.intro || drama.desc).trim();
  var hasTags = Array.isArray(drama.tags) && drama.tags.length > 0;
  return !desc || !hasTags;
}

function extraMetadata(drama, sourceID) {
  var id = normalizeBookId(sourceID || (isRecord(drama) ? (drama.sourceId || drama.id) : ""));
  if (!/^\d+$/.test(id)) return null;
  try { return detail(id).drama; } catch (e) { return null; }
}


function extractJwtFromCookie(cookieStr) {
  var c = str(cookieStr).trim();
  if (!c) return "";
  var pairs = c.split(";");
  for (var i = 0; i < pairs.length; i++) {
    var seg = pairs[i].trim();
    var eq = seg.indexOf("=");
    if (eq <= 0) continue;
    var val = seg.slice(eq + 1).trim();
    if (val.indexOf("eyJ") === 0 && val.split(".").length === 3) {
      return val;
    }
  }
  return "";
}

function mapBookshelfItem(it) {
  if (!isRecord(it)) return null;
  var bookNo = str(it.book_no || it.bookNo || it.book_id || it.id).trim();
  if (!/^\d+$/.test(bookNo)) return null;
  if (it.book_no && it.book_id) cacheBookId(it.book_no, it.book_id);
  var title = str(it.book_title || it.title || it.name).trim();
  if (!title) return null;
  var author = str(it.book_author || it.author_name || it.author || "").trim();
  var cover = formatCover(it.book_cover_url || it.cover_url || it.cover);
  var chapters = Number(it.chapter_count || it.total_chapters) || 0;
  var wordsText = formatWords(it.word_count || it.total_words);
  var statusText = mapStatus(it.book_status || it.status);

  var badges = [];
  if (statusText) badges.push(statusText);
  if (chapters > 0) badges.push(chapters + "章");

  var metaParts = [];
  if (author) metaParts.push(author);
  if (wordsText) metaParts.push(wordsText);
  if (statusText) metaParts.push(statusText);

  return {
    id: makeDramaId(bookNo),
    source: "alicesw",
    sourceId: bookNo,
    title: title,
    name: title,
    author: author,
    cover: cover,
    coverUrl: cover,
    badges: badges,
    episodes: chapters,
    totalEpisode: chapters,
    chapterCount: chapters,
    status: statusText,
    releaseStatus: statusText,
    meta: metaParts.join(" · "),
    pageUrl: BASE + "/books/" + bookNo
  };
}

function parseBookshelfJson(payload, page) {
  if (!isRecord(payload)) return null;
  var data = isRecord(payload.data) ? payload.data : payload;
  var rawItems = Array.isArray(data.items) ? data.items : (Array.isArray(data.books) ? data.books : null);
  if (!rawItems) return null;
  var items = [];
  for (var i = 0; i < rawItems.length; i++) {
    var mapped = mapBookshelfItem(rawItems[i]);
    if (mapped) items.push(mapped);
  }
  var pag = isRecord(data.pagination) ? data.pagination : {};
  var curPage = Number(pag.current_page) || page;
  var totalPages = Number(pag.total_pages) || curPage;
  var hasMore = Boolean(pag.has_next) || (curPage >= page && curPage < totalPages);
  return { items: items, hasMore: hasMore };
}

function parseBookshelfHtml(html, page) {
  var src = str(html);
  var trimmed = src.trim();
  if (trimmed.charAt(0) === "{") {
    try {
      var direct = parseBookshelfJson(JSON.parse(trimmed), page);
      if (direct) return direct;
    } catch (e) {}
  }
  var preStart = src.indexOf("<pre");
  if (preStart >= 0) {
    var preGt = src.indexOf(">", preStart);
    var preEnd = src.indexOf("</pre>", preGt + 1);
    if (preGt >= 0 && preEnd > preGt) {
      var preText = decodeHtml(src.slice(preGt + 1, preEnd)).trim();
      if (preText.charAt(0) === "{") {
        try {
          var preParsed = parseBookshelfJson(JSON.parse(preText), page);
          if (preParsed) return preParsed;
        } catch (e) {}
      }
    }
  }

  var area = src;
  var listIdx = src.indexOf('bookshelf-list');
  if (listIdx >= 0) {
    var listStart = src.lastIndexOf("<div", listIdx);
    if (listStart >= 0) area = src.slice(listStart);
  } else {
    var mainIdx = src.indexOf("<main");
    if (mainIdx >= 0) area = src.slice(mainIdx);
  }

  var items = [];
  var seen = {};
  var pos = 0;
  while (pos < area.length) {
    var hrefIdx = area.indexOf("/books/", pos);
    if (hrefIdx < 0) break;
    var rest = area.slice(hrefIdx + 7, hrefIdx + 24);
    var numM = /^(\d+)/.exec(rest);
    if (!numM) {
      pos = hrefIdx + 7;
      continue;
    }
    var bookNo = numM[1];
    pos = hrefIdx + 7 + bookNo.length;
    if (seen[bookNo]) continue;

    var blockStart = Math.max(0, hrefIdx - 400);
    var rowIdx = area.lastIndexOf("shelf-row", hrefIdx);
    var artIdx = area.lastIndexOf("<article", hrefIdx);
    if (rowIdx > blockStart) blockStart = Math.max(0, area.lastIndexOf("<", rowIdx));
    else if (artIdx > blockStart) blockStart = artIdx;

    var blockEnd = Math.min(area.length, hrefIdx + 900);
    var nextArt = area.indexOf("</article>", hrefIdx);
    if (nextArt > hrefIdx && nextArt < blockEnd) blockEnd = nextArt + 10;
    var block = area.slice(blockStart, blockEnd);

    var title = "";
    var hM = /<h[1-4][^>]*>([^<]+)<\/h[1-4]>/i.exec(block);
    if (hM) title = stripTags(hM[1]);
    if (!title) {
      var aOpen = area.lastIndexOf("<a", hrefIdx);
      var aClose = area.indexOf("</a>", hrefIdx);
      if (aOpen >= 0 && aClose > hrefIdx && aClose - aOpen < 500) {
        var aHtml = area.slice(aOpen, aClose + 4);
        var tAttr = /title=["']([^"']+)["']/i.exec(aHtml);
        title = tAttr ? decodeHtml(tAttr[1]) : stripTags(aHtml);
      }
    }
    if (!title || title === "继续阅读" || title === "开始阅读" || title === "详情") {
      var tClass = /class=["'][^"']*(?:book-title|shelf-title|title)[^"']*["'][^>]*>([^<]+)</i.exec(block);
      if (tClass) title = stripTags(tClass[1]);
    }
    if (!title) title = "书号 " + bookNo;

    var cover = "";
    var imgM = /<img[^>]+src=["']([^"']+)["']/i.exec(block);
    if (imgM) cover = formatCover(decodeHtml(imgM[1]));

    var author = "";
    var authM = /class=["'][^"']*author[^"']*["'][^>]*>([^<]+)</i.exec(block);
    if (authM) author = stripTags(authM[1]);

    seen[bookNo] = true;
    items.push({
      id: makeDramaId(bookNo),
      source: "alicesw",
      sourceId: bookNo,
      title: title,
      name: title,
      author: author,
      cover: cover,
      coverUrl: cover,
      meta: author,
      pageUrl: BASE + "/books/" + bookNo
    });
  }

  if (items.length === 0) {
    var artItems = parseBookArticlesHtml(src);
    if (artItems.length > 0) items = artItems;
  }

  var hasNext = src.indexOf("page=" + (page + 1)) >= 0 || items.length >= 20;
  return { items: items, hasMore: hasNext };
}

function libraryItems(kind, page) {
  var k = str(kind || "favorites").trim();
  if (k && k !== "favorites") {
    throw new Error("爱丽丝书屋未支持此收藏种类：" + k);
  }
  var p = pageOf(page);
  var auth = getSavedAuth();
  var jwt = str(auth.token || extractJwtFromCookie(auth.cookie)).trim();

  if (jwt) {
    try {
      var apiRes = fetchRaw(
        "/api/v1/bookshelf?page=" + p + "&page_size=20",
        BASE + "/bookshelf",
        {
          "Authorization": "Bearer " + jwt,
          "Accept": "application/json,text/plain,*/*"
        },
        false
      );
      var parsedApi = parseBookshelfJson(JSON.parse(apiRes.body), p);
      if (parsedApi) return parsedApi;
    } catch (e) {}
  }

  var res = fetchRaw("/bookshelf?page=" + p, BASE + "/", null, true);
  var parsed = parseBookshelfHtml(res.body, p);
  if (parsed.items.length === 0) {
    var lower = str(res.body).toLowerCase();
    var needAuth = lower.indexOf("/login") >= 0 ||
      str(res.body).indexOf("请先登录") >= 0 ||
      str(res.body).indexOf("請先登入") >= 0 ||
      str(res.body).indexOf("登录后查看") >= 0 ||
      str(res.body).indexOf("登入後查看") >= 0;
    if (needAuth || !hasAuthCookie(auth.cookie)) {
      var loginErr = new Error("请先在「我的 › 模块 › 爱丽丝书屋」内完成登录并保存验证结果");
      loginErr.loginRequired = true;
      throw loginErr;
    }
  }
  return parsed;
}


function libraryWrite(kind, drama, add) {
  var k = str(kind || "favorites").trim();
  if (k && k !== "favorites") {
    var errKind = new Error("爱丽丝书屋未支持此收藏种类：" + k);
    errKind.notImplemented = true;
    throw errKind;
  }
  var auth = getSavedAuth();
  var token = str(auth.token || extractJwtFromCookie(auth.cookie)).trim();
  if (!token) {
    var loginErr = new Error("请先在「我的 › 模块 › 爱丽丝书屋」内登录并保存验证结果");
    loginErr.loginRequired = true;
    throw loginErr;
  }
  var bookNo = normalizeBookId(isRecord(drama) ? (drama.sourceId || drama.id) : drama);
  if (!/^\d+$/.test(bookNo)) {
    throw new Error("无效的小说编号");
  }
  var bookId = resolveBookId(bookNo);
  var method = add ? "POST" : "DELETE";
  var headers = {
    "User-Agent": auth.userAgent || UA,
    "Referer": BASE + "/books/" + bookNo,
    "Origin": BASE,
    "Accept": "application/json, text/plain, */*",
    "Authorization": "Bearer " + token
  };
  if (auth.cookie) headers["Cookie"] = auth.cookie;

  var lastStatus = 0;
  for (var i = 0; i < BASES.length; i++) {
    var resp = host.fetch({
      url: BASES[i] + "/api/v1/bookshelf/books/" + bookId,
      method: method,
      headers: headers,
      followRedirects: true,
      anyStatus: true,
      timeoutMs: 12000,
      limit: 1024 * 1024
    });
    var status = (resp && resp.status) || 0;
    lastStatus = status;
    if (status === 401) {
      var expiredErr = new Error("登录令牌已过期，请重新在「我的 › 模块 › 爱丽丝书屋」内登录并保存");
      expiredErr.loginRequired = true;
      throw expiredErr;
    }
    if (status >= 200 && status < 300) {
      return { ok: true };
    }
    if (status >= 400 && status < 500 && status !== 404 && status !== 429) {
      break;
    }
  }
  throw new Error("爱丽丝书屋" + (add ? "加入书架" : "取消收藏") + "失败（HTTP " + lastStatus + "）");
}

function account(command, payload) {
  var cmd = str(command).trim();
  var body = isRecord(payload) ? payload : {};
  if (cmd === "setCookies") {
    var ls = isRecord(body.localStorage) ? body.localStorage : {};
    var token = str(ls.access_token || body.access_token || body.token || extractJwtFromCookie(body.cookie)).trim();
    var saved = saveAuth(body.cookie, body.ua || body.userAgent, token);
    return {
      loggedIn: Boolean(saved.token || hasAuthCookie(saved.cookie)),
      saved: Boolean(saved.cookie || saved.token),
      hasToken: Boolean(saved.token)
    };
  }
  if (cmd === "clearCookies" || cmd === "logout") {
    saveAuth("", "", "");
    return { loggedIn: false };
  }
  var cur = getSavedAuth();
  return {
    loggedIn: Boolean(cur.token || hasAuthCookie(cur.cookie))
  };
}

module.exports = {
  account: account,
  libraryItems: libraryItems,
  libraryWrite: libraryWrite,
  validCategory: validCategory,
  categories: categories,
  filters: filters,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  novelText: novelText,
  suggestions: suggestions,
  validRecommendation: validRecommendation,
  recommendations: recommendations,
  coverAddress: coverAddress,
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata
};
