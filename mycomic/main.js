// MyComic (mycomic.com) module for Hopeapp — generic comic
// capability (capabilities: ["search", "comic"], manifest comic:true,
// browserFetch:true). Pure HTML scraping route (Laravel server-
// rendered pages, no public API, no packer/LZ layer). Lists live at
// /comics?filter[...]=...&page=N, search at /comics?q=, album pages
// embed the full chapter list as JSON in Alpine x-data (newest
// first), chapter pages carry page images as <img src/data-src>.
// Images live on biccam.com (Cloudflare anycast) and require a
// Referer (403 without); URLs are permanent, plain JPEG, no
// scramble. comicPages returns plain image URLs with the chapter
// page as referer; no band descramble. resolveMedia throws: comics
// are read, not played.
//
// Cloudflare: the main site serves a managed "Just a moment..."
// challenge to datacenter IPs (live-verified 2026-12-02). Following
// the 7MMTV pattern, fetchHtml detects the challenge page and
// throws CF_CHALLENGE so the app's self-heal offers in-app browser
// verification; after the user passes it, GET fetches route through
// the WebView bridge (manifest browserFetch:true). Image downloads
// do not go through the bridge (Go core fetches biccam.com direct).
//
// Bridge fetches return the RENDERED DOM (document.documentElement
// .outerHTML), not raw HTML: attribute quotes inside Alpine x-data
// are entity-encoded (&quot;), lozad may have swapped data-src into
// src, and Alpine renders chapter anchors into the DOM. The
// parsers below therefore accept both raw HTML and serialized DOM:
// entity-decode before JSON.parse, fall back to rendered chapter
// anchors, read meta tags in any attribute order, and resolve card
// covers from data-src/src/srcset wherever the <img> sits relative
// to its anchor (fixed in 1.0.126 after in-app detail() reported
// "沒有找到" on the bridge path).
//
// 1.0.128 fixes (user reports on 1.0.126): (a) the header's
// Alpine-bound random-comic nav links gain evaluated
// /comics/{randomId} hrefs in serialized DOM and leaked into the
// catalog as 繁體中文/隨機漫畫 "cards" — bound anchors are now
// skipped; (b) chapter order was a blind reverse() of the site's
// id-descending JSON, which is upload order, not reading order
// （美麗新世界！ opened 第100話 as episode 1) — chapters are now
// sorted by the number in their titles when present.
var SITE = "https://mycomic.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

// Each category fixes at most one filter dimension:
//   dim "end" | "country" | "audience" | "tag" with the site's
//   filter value, dim "all" fixes nothing.
var CATEGORIES = [
  { id: "all", name: "全部漫畫", dim: "all", value: "" },
  { id: "lianzai", name: "連載中", dim: "end", value: "0" },
  { id: "wanjie", name: "已完結", dim: "end", value: "1" },
  { id: "japan", name: "日本", dim: "country", value: "japan" },
  { id: "korea", name: "韓國", dim: "country", value: "korea" },
  { id: "china", name: "內地", dim: "country", value: "china" },
  { id: "hongkong", name: "港台", dim: "country", value: "hongkong" },
  { id: "europe", name: "歐美", dim: "country", value: "europe" },
  { id: "other", name: "其他", dim: "country", value: "other" },
  { id: "shaonian", name: "少年", dim: "audience", value: "shaonian" },
  { id: "shaonv", name: "少女", dim: "audience", value: "shaonv" },
  { id: "qingnian", name: "青年", dim: "audience", value: "qingnian" },
  { id: "ertong", name: "兒童", dim: "audience", value: "ertong" },
  { id: "tongyong", name: "通用", dim: "audience", value: "tongyong" },
  { id: "aiqing", name: "愛情", dim: "tag", value: "aiqing" },
  { id: "rexue", name: "熱血", dim: "tag", value: "rexue" },
  { id: "maoxian", name: "冒險", dim: "tag", value: "maoxian" },
  { id: "gaoxiao", name: "搞笑", dim: "tag", value: "gaoxiao" },
  { id: "kehuan", name: "科幻", dim: "tag", value: "kehuan" },
  { id: "kongbu", name: "恐怖", dim: "tag", value: "kongbu" },
  { id: "wuxia", name: "武俠", dim: "tag", value: "wuxia" },
  { id: "danmei", name: "耽美", dim: "tag", value: "danmei" },
  { id: "baihe", name: "百合", dim: "tag", value: "baihe" },
  { id: "mohuan", name: "魔幻", dim: "tag", value: "mohuan" },
  { id: "mofa", name: "魔法", dim: "tag", value: "mofa" },
  { id: "xuanyi", name: "懸疑", dim: "tag", value: "xuanyi" },
  { id: "zhentan", name: "偵探", dim: "tag", value: "zhentan" },
  { id: "xiaoyuan", name: "校園", dim: "tag", value: "xiaoyuan" },
  { id: "sige", name: "四格", dim: "tag", value: "sige" },
  { id: "shengui", name: "神鬼", dim: "tag", value: "shengui" },
  { id: "wudao", name: "舞蹈", dim: "tag", value: "wudao" },
  { id: "yinyue", name: "音樂", dim: "tag", value: "yinyue" },
  { id: "hougong", name: "後宮", dim: "tag", value: "hougong" },
  { id: "jizhan", name: "機戰", dim: "tag", value: "jizhan" },
  { id: "gedou", name: "格鬥", dim: "tag", value: "gedou" },
  { id: "mengxi", name: "萌系", dim: "tag", value: "mengxi" },
  { id: "shehui", name: "社會", dim: "tag", value: "shehui" },
  { id: "lishi", name: "歷史", dim: "tag", value: "lishi" },
  { id: "lizhi", name: "勵志", dim: "tag", value: "lizhi" },
  { id: "zhichang", name: "職場", dim: "tag", value: "zhichang" },
  { id: "shenghuo", name: "生活", dim: "tag", value: "shenghuo" },
  { id: "zhiyu", name: "治癒", dim: "tag", value: "zhiyu" },
  { id: "weiniang", name: "偽娘", dim: "tag", value: "weiniang" },
  { id: "heidao", name: "黑道", dim: "tag", value: "heidao" },
  { id: "zhanzheng", name: "戰爭", dim: "tag", value: "zhanzheng" },
  { id: "jingji", name: "競技", dim: "tag", value: "jingji" },
  { id: "tiyu", name: "體育", dim: "tag", value: "tiyu" },
  { id: "meishi", name: "美食", dim: "tag", value: "meishi" },
  { id: "funv", name: "腐女", dim: "tag", value: "funv" },
  { id: "zhainan", name: "宅男", dim: "tag", value: "zhainan" },
  { id: "tuili", name: "推理", dim: "tag", value: "tuili" },
  { id: "zazhi", name: "雜誌", dim: "tag", value: "zazhi" }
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
      { id: "", name: "最新上架" },
      { id: "-update", name: "最近更新" },
      { id: "-views", name: "最高人氣" }
    ]
  },
  {
    id: "audience",
    name: "讀者群",
    options: [
      { id: "", name: "全部" },
      { id: "shaonian", name: "少年" },
      { id: "shaonv", name: "少女" },
      { id: "qingnian", name: "青年" },
      { id: "ertong", name: "兒童" },
      { id: "tongyong", name: "通用" }
    ]
  },
  {
    id: "country",
    name: "地區",
    options: [
      { id: "", name: "全部" },
      { id: "japan", name: "日本" },
      { id: "korea", name: "韓國" },
      { id: "china", name: "內地" },
      { id: "hongkong", name: "港台" },
      { id: "europe", name: "歐美" },
      { id: "other", name: "其他" }
    ]
  },
  {
    id: "end",
    name: "進度",
    options: [
      { id: "", name: "全部" },
      { id: "0", name: "連載中" },
      { id: "1", name: "已完結" }
    ]
  },
  {
    id: "year",
    name: "年份",
    options: [
      { id: "", name: "全部" },
      { id: "2026", name: "2026" },
      { id: "2025", name: "2025" },
      { id: "2024", name: "2024" },
      { id: "2023", name: "2023" },
      { id: "2022", name: "2022" },
      { id: "2021", name: "2021" },
      { id: "2020", name: "2020" },
      { id: "2019", name: "2019" },
      { id: "2018", name: "2018" },
      { id: "2017", name: "2017" },
      { id: "2016", name: "2016" },
      { id: "2015", name: "2015" },
      { id: "2014", name: "2014" },
      { id: "2013", name: "2013" },
      { id: "2012", name: "2012" },
      { id: "2011", name: "2011" },
      { id: "2010", name: "2010" },
      { id: "200x", name: "00年代" },
      { id: "199x", name: "90年代" },
      { id: "198x", name: "80年代" },
      { id: "197x", name: "70年代或更早" }
    ]
  }
];
var FILTER_ALLOWED = {};
FILTER_GROUPS.forEach(function (g) {
  var set = {};
  g.options.forEach(function (o) { set[o.id] = true; });
  FILTER_ALLOWED[g.id] = set;
});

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

// Full entity decode for JSON embedded in serialized-DOM attribute
// values (bridge outerHTML encodes quotes as &quot;). &amp; is
// decoded last so already-escaped sequences are not double-decoded.
function decodeEntities(text) {
  var value = String(text || "");
  value = value.replace(/&quot;/g, "\"").replace(/&#34;/g, "\"").replace(/&#x22;/gi, "\"");
  value = value.replace(/&apos;/g, "'").replace(/&#39;/g, "'").replace(/&#x27;/gi, "'");
  value = value.replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  value = value.replace(/&amp;/g, "&");
  return value;
}

// Attribute value from a single tag string, any quote style.
function attrValue(tag, name) {
  var re = new RegExp("\\b" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))", "i");
  var m = re.exec(tag);
  if (!m) {
    return "";
  }
  if (m[1] !== undefined) {
    return m[1];
  }
  if (m[2] !== undefined) {
    return m[2];
  }
  return m[3] || "";
}

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

// mycomic.com serves a Cloudflare managed challenge ("Just a
// moment...") to datacenter IPs. Detect the challenge page and
// throw an error carrying the CF_CHALLENGE marker + Cloudflare
// 人机验证 wording so the app's self-heal guide offers the in-app
// browser verification; after the user passes it, GET fetches for
// mycomic.com route through the WebView bridge. Markers are checked
// in the first 16KB (challenge pages are small; real pages never
// contain them), plus the "Attention Required" hard-block page
// (live-captured 2026-12-02: plain-curl datacenter requests get
// "Sorry, you have been blocked"), which needs the same
// verification flow. Block-page markers are only honoured on
// short bodies so a real page mentioning Cloudflare in a script
// can never false-positive.
function looksLikeChallenge(body) {
  var text = String(body || "");
  var head = text.slice(0, 16384);
  if (head.indexOf("Just a moment") >= 0 ||
      head.indexOf("challenges.cloudflare.com") >= 0 ||
      head.indexOf("_cf_chl_opt") >= 0 ||
      head.indexOf("Attention Required") >= 0 ||
      head.indexOf("Verify you are human") >= 0 ||
      head.indexOf("cf-turnstile") >= 0) {
    return true;
  }
  if (text.length < 60000 &&
      (text.indexOf("Sorry, you have been blocked") >= 0 ||
       text.indexOf("cf-error-details") >= 0 ||
       text.indexOf("cdn-cgi/styles/cf.errors.css") >= 0)) {
    return true;
  }
  return false;
}

function checkChallenge(body) {
  if (looksLikeChallenge(body)) {
    throw new Error("MyComic CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
}

function fetchHtml(path, referer) {
  var res = host.fetch({
    url: SITE + path,
    headers: { Referer: referer || (SITE + "/"), "User-Agent": USER_AGENT },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String((res && res.body) || "");
  checkChallenge(body);
  if (!body || body.indexOf("<") < 0) {
    throw new Error("MyComic 沒有返回頁面");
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
  if (!cat) {
    return [];
  }
  var groups = [];
  FILTER_GROUPS.forEach(function (g) {
    if (g.id === cat.dim) {
      return;
    }
    groups.push({
      id: g.id,
      name: g.name,
      options: g.options.map(function (o) { return { id: o.id, name: o.name }; })
    });
  });
  return groups;
}

function filterValue(filtersArg, groupId) {
  if (!filtersArg) {
    return "";
  }
  var raw = String(filtersArg[groupId] || "");
  return FILTER_ALLOWED[groupId] && FILTER_ALLOWED[groupId][raw] ? raw : "";
}

function listPath(params, page) {
  var parts = [];
  ["audience", "country", "end", "tag", "year"].forEach(function (dim) {
    if (params[dim]) {
      parts.push("filter%5B" + dim + "%5D=" + encodeURIComponent(params[dim]));
    }
  });
  if (params.sort) {
    parts.push("sort=" + encodeURIComponent(params.sort));
  }
  parts.push("page=" + page);
  return "/comics?" + parts.join("&");
}

// Cover URL from one <img>/<source> tag: data-src / data-original
// win over src (lozad lazy cards carry a base64 placeholder in src
// and the real cover in data-src; after lozad runs on the bridge
// path src is already the real URL and data-src is gone).
function coverFromTag(tag) {
  var candidates = [
    attrValue(tag, "data-src"),
    attrValue(tag, "data-original"),
    attrValue(tag, "src")
  ];
  var srcset = attrValue(tag, "srcset") || attrValue(tag, "data-srcset");
  if (srcset) {
    candidates.push(srcset.split(",")[0].trim().split(/\s+/)[0]);
  }
  for (var i = 0; i < candidates.length; i++) {
    var url = decodeEntities(candidates[i] || "");
    if (url.indexOf("//") === 0) {
      url = "https:" + url;
    }
    if (/^https?:\/\//.test(url)) {
      return url;
    }
  }
  return "";
}

// Site navigation entries that are NOT comics: the header's
// random-comic links are Alpine-bound
// (:href="comicUrl({ id: Math.floor(Math.random() * maxComicId) })"),
// so on the bridge path the serialized DOM carries an evaluated
// href="/comics/{randomId}" and they match the card pattern. Real
// grid cards are server-rendered with a plain href and never carry
// an Alpine :href binding — skip bound anchors. Belt-and-braces:
// drop items whose extracted title is exactly a nav label (the
// language switcher's flag img alt leaks in as a title when the
// region window reaches it).
var NAV_TITLES = { "繁體中文": true, "簡體中文": true, "隨機漫畫": true };

function cardsFromHtml(html, categoryName) {
  var items = [];
  var byId = {};
  var pattern = /<a\b[^>]*href\s*=\s*(?:"(?:https?:\/\/mycomic\.com)?\/comics\/(\d+)"|'(?:https?:\/\/mycomic\.com)?\/comics\/(\d+)')[^>]*>([\s\S]{0,4000}?)<\/a>/g;
  var matches = [];
  var match;
  while ((match = pattern.exec(html)) !== null) {
    matches.push({
      id: match[1] || match[2],
      tag: match[0].slice(0, match[0].indexOf(">") + 1),
      inner: match[3] || "",
      start: match.index,
      end: match.index + match[0].length
    });
  }
  matches.forEach(function (card, idx) {
    var id = card.id;
    if (card.tag.indexOf(":href=") >= 0) {
      return;
    }
    // Region: the anchor itself plus a window before it (featured
    // cards may put the <img> outside/before the anchor), bounded
    // by the previous anchor's end so covers never bleed across
    // cards, and up to the next anchor's start.
    var prevEnd = idx > 0 ? matches[idx - 1].end : 0;
    var nextStart = idx + 1 < matches.length ? matches[idx + 1].start : html.length;
    var regionStart = Math.max(prevEnd, card.start - 1200);
    var region = html.slice(regionStart, nextStart);
    var cover = "";
    var title = "";
    var imgPattern = /<(?:img|source)\b[^>]*>/g;
    var imgMatch;
    while ((imgMatch = imgPattern.exec(region)) !== null) {
      var tag = imgMatch[0];
      var url = coverFromTag(tag);
      if (!url) {
        continue;
      }
      if (!cover) {
        cover = url;
      }
      if (!title) {
        title = decodeHtml(attrValue(tag, "alt")) || decodeHtml(attrValue(tag, "title"));
      }
      if (cover && title) {
        break;
      }
    }
    if (!title) {
      title = decodeHtml(attrValue(card.tag, "title"));
    }
    if (!title) {
      var heading = /<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/.exec(region);
      if (heading) {
        title = stripTags(heading[1]);
      }
    }
    if (!title) {
      var anchorText = stripTags(card.inner);
      // Card overlays carry chapter badges ("第07話", "短篇 [完]");
      // those are not titles.
      if (anchorText && !/^第.*[話话卷回]/.test(anchorText) && anchorText.length <= 80) {
        title = anchorText;
      }
    }
    if (title && NAV_TITLES[title]) {
      return;
    }
    var existing = byId[id];
    if (existing) {
      // A bare duplicate anchor (e.g. a text link) may precede the
      // real card; keep whichever occurrence carries more data.
      if (!existing.cover && cover) {
        existing.cover = cover;
      }
      if ((existing.title === "漫畫" + id) && title) {
        existing.title = title;
        existing.name = title;
      }
      return;
    }
    if (!title) {
      title = "漫畫" + id;
    }
    var item = {
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: title,
      name: title,
      cover: cover,
      categoryName: categoryName || ""
    };
    byId[id] = item;
    items.push(item);
  });
  return items;
}

function pagerMaxPage(html) {
  var max = 0;
  var pattern = /[?&]page=(\d+)/g;
  var match;
  while ((match = pattern.exec(html)) !== null) {
    var n = parseInt(match[1], 10);
    if (n > max) {
      max = n;
    }
  }
  return max;
}

function catalogPage(page, category, filtersArg) {
  var cat = CATEGORY_MAP[String(category)];
  if (!cat) {
    throw new Error("MyComic 沒有分類 " + category);
  }
  var current = page > 0 ? page : 1;
  var params = { audience: "", country: "", end: "", tag: "", year: "", sort: "" };
  if (cat.dim !== "all") {
    params[cat.dim] = cat.value;
  }
  ["audience", "country", "end", "year"].forEach(function (dim) {
    if (dim !== cat.dim) {
      var v = filterValue(filtersArg, dim);
      if (v) {
        params[dim] = v;
      }
    }
  });
  params.sort = filterValue(filtersArg, "sort");
  var html = fetchHtml(listPath(params, current));
  var items = cardsFromHtml(html, cat.name);
  var maxPage = pagerMaxPage(html);
  return { items: items, hasMore: items.length > 0 && maxPage > current };
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = page > 0 ? page : 1;
  var html = fetchHtml("/comics?q=" + encodeURIComponent(keyword) + "&page=" + current);
  var items = cardsFromHtml(html, "");
  var maxPage = pagerMaxPage(html);
  return { items: items, hasMore: items.length > 0 && maxPage > current };
}

// Meta tag content in any attribute order / quote style (raw
// origin HTML writes property first; re-serialized DOM may not).
function metaContent(html, property) {
  var tagPattern = /<meta\b[^>]*>/gi;
  var match;
  while ((match = tagPattern.exec(html)) !== null) {
    var tag = match[0];
    var prop = attrValue(tag, "property") || attrValue(tag, "name");
    if (prop === property) {
      return decodeHtml(attrValue(tag, "content"));
    }
  }
  return "";
}

function pageTitle(html) {
  var title = metaContent(html, "og:title");
  if (!title) {
    var titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
    title = titleMatch ? stripTags(titleMatch[1]) : "";
  }
  if (!title) {
    var h1Match = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
    title = h1Match ? stripTags(h1Match[1]) : "";
  }
  return title.replace(/\s*-\s*MYCOMIC\s*-\s*我的漫畫\s*$/, "");
}

function extractJsonArray(text, start) {
  var depth = 0;
  var inString = false;
  var escaped = false;
  for (var i = start; i < text.length; i++) {
    var ch = text.charAt(i);
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === "\"") {
        inString = false;
      }
      continue;
    }
    if (ch === "\"") {
      inString = true;
    } else if (ch === "[") {
      depth++;
    } else if (ch === "]") {
      depth--;
      if (depth === 0) {
        return text.slice(start, i + 1);
      }
    }
  }
  return "";
}

// Tolerant fallback for a chapters array JSON.parse rejects
// (single-quoted JS literals, trailing commas, partially
// entity-encoded quotes in serialized DOM): pull the id/title
// pairs straight out of the array text.
function chapterPairsFromText(jsonText) {
  var out = [];
  var patterns = [
    /"id"\s*:\s*(\d+)\s*,\s*"title"\s*:\s*"((?:[^"\\]|\\.)*)"/g,
    /'id'\s*:\s*(\d+)\s*,\s*'title'\s*:\s*'((?:[^'\\]|\\.)*)'/g,
    /"id"\s*:\s*(\d+)/g
  ];
  for (var p = 0; p < patterns.length; p++) {
    var re = patterns[p];
    var m;
    out = [];
    while ((m = re.exec(jsonText)) !== null) {
      var title = "";
      if (m[2] !== undefined) {
        title = m[2];
        try {
          title = JSON.parse("\"" + title.replace(/"/g, "\\\"") + "\"");
        } catch (e) {
          // Keep the raw title text.
        }
      }
      out.push({ id: parseInt(m[1], 10), title: title });
    }
    if (out.length) {
      return out;
    }
  }
  return out;
}

function chaptersCandidates(text) {
  var out = [];
  var searchFrom = 0;
  while (true) {
    var pos = text.indexOf("chapters:", searchFrom);
    var posQuoted = text.indexOf("\"chapters\":", searchFrom);
    if (posQuoted >= 0 && (pos < 0 || posQuoted < pos)) {
      pos = posQuoted;
    }
    if (pos < 0) {
      return out;
    }
    var start = text.indexOf("[", pos);
    if (start < 0) {
      return out;
    }
    var jsonText = extractJsonArray(text, start);
    if (jsonText) {
      var parsed = null;
      try {
        parsed = JSON.parse(jsonText);
      } catch (e) {
        parsed = null;
      }
      if (Array.isArray(parsed) && parsed.length &&
          parsed[0] && parsed[0].id !== undefined) {
        out.push(parsed);
      } else {
        // JSON.parse failed or the array shape is unexpected:
        // try the tolerant pair extractor. Empty arrays are
        // never candidates — an empty `chapters: []` elsewhere
        // on the page must not mask the real list or the
        // anchors fallback (1.0.290: detail() returned zero
        // chapters in-app for single-volume albums).
        var pairs = chapterPairsFromText(jsonText);
        if (pairs.length) {
          out.push(pairs);
        }
      }
    }
    searchFrom = pos + 1;
  }
}

// On the bridge path the album page arrives as serialized DOM:
// the Alpine x-data attribute's JSON quotes become &quot;, so the
// raw text will not JSON.parse. Collect candidates from both the
// raw and an entity-decoded copy and take the longest — the main
// chapter list dwarfs the volume/extra lists embedded alongside
// it, and a partially-encoded page must not let a shorter raw
// list win over the decoded main list.
function chaptersFromHtml(html) {
  var candidates = chaptersCandidates(html);
  var decoded = decodeEntities(html);
  if (decoded !== html) {
    candidates = candidates.concat(chaptersCandidates(decoded));
  }
  if (!candidates.length) {
    return null;
  }
  candidates.sort(function (a, b) { return b.length - a.length; });
  return candidates[0];
}

// Last resort for serialized DOM: Alpine renders the chapter list
// as real anchors. Album pages also carry unrelated /chapters/
// anchors (sidebars, recommendations), so take the longest
// contiguous run of chapter anchors (the rendered list) in
// document order. Order is normalized later by sortChapters().
function chaptersFromAnchors(html) {
  var pattern = /<a\b[^>]*href\s*=\s*(?:"(?:https?:\/\/mycomic\.com)?\/chapters\/(\d+)(?:[#?][^"]*)?"|'(?:https?:\/\/mycomic\.com)?\/chapters\/(\d+)(?:[#?][^']*)?')[^>]*>([\s\S]*?)<\/a>/g;
  var anchors = [];
  var match;
  while ((match = pattern.exec(html)) !== null) {
    anchors.push({
      pos: match.index,
      id: parseInt(match[1] || match[2], 10),
      title: stripTags(match[3] || "")
    });
  }
  if (!anchors.length) {
    return null;
  }
  var runs = [];
  var current = [anchors[0]];
  for (var i = 1; i < anchors.length; i++) {
    if (anchors[i].pos - current[current.length - 1].pos < 2000) {
      current.push(anchors[i]);
    } else {
      runs.push(current);
      current = [anchors[i]];
    }
  }
  runs.push(current);
  // Prefer the run rendered by the Alpine chapter template
  // (nearest after x-for="chapter in chapters") over a longer
  // recommendation/sidebar run elsewhere on the page.
  var tplPos = html.indexOf("x-for=\"chapter in chapters\"");
  var chosen = null;
  if (tplPos >= 0) {
    runs.forEach(function (run) {
      if (run[0].pos > tplPos && (!chosen || run[0].pos < chosen[0].pos)) {
        chosen = run;
      }
    });
  }
  if (!chosen) {
    runs.sort(function (a, b) { return b.length - a.length; });
    chosen = runs[0];
  }
  var seen = {};
  var out = [];
  chosen.forEach(function (a) {
    if (seen[a.id]) {
      return;
    }
    seen[a.id] = true;
    out.push({ id: a.id, title: a.title });
  });
  return out.length ? out : null;
}

// Episode-title rule: a chapter title that is purely a chapter
// number ("第3话", "第12回", "Chapter 5", "698話") carries no real
// name, so it is shown as the plain number only ("3", "12", "5",
// "698"). Titles with a real name ("第679回 G-5真漢子",
// "第00話前傳") and volumes ("第01卷") are left untouched.
function plainChapterTitle(title) {
  var t = String(title || "").trim();
  var m = /^第\s*(\d+(?:\.\d+)?)\s*[話话章回]$/.exec(t) ||
          /^(\d+(?:\.\d+)?)\s*[話话回]$/.exec(t) ||
          /^Chapter\s+(\d+(?:\.\d+)?)$/i.exec(t);
  if (!m) {
    return t;
  }
  var n = parseFloat(m[1]);
  return isNaN(n) ? t : String(n);
}

// Chapter number from a chapter title ("第262话", "第680回 G-5…",
// "698話", "第01卷", or a plain-number title "262"). Returns null
// when the title carries no number (番外, 特別篇, …).
function chapterNumber(title) {
  var text = String(title || "");
  var m = /第\s*(\d+)\s*[話话回卷]/.exec(text) ||
          /^\s*(\d+)\s*[話话回卷]/.exec(text) ||
          /第\s*(\d+)/.exec(text) ||
          /^\s*(\d+)\s*$/.exec(text);
  return m ? parseInt(m[1], 10) : null;
}

// True reading order. The site's chapter JSON is sorted by
// chapter id descending, and ids are upload order — NOT reading
// order (live-verified 2026-12-02 on 美麗新世界！/54348: chapters
// 1-99 carry higher ids than 100-262, so blindly reversing the
// JSON put 第100話 first). When every title carries a chapter
// number, sort by that number (id breaks ties, e.g. 上/下 parts);
// otherwise fall back to id ascending.
function sortChapters(list) {
  var decorated = list.map(function (c, i) {
    return {
      c: c,
      num: chapterNumber(c && c.title),
      id: parseInt(c && c.id, 10) || 0,
      i: i
    };
  });
  var allNumeric = decorated.every(function (d) { return d.num !== null; });
  decorated.sort(function (a, b) {
    if (allNumeric && a.num !== b.num) {
      return a.num - b.num;
    }
    if (a.id !== b.id) {
      return a.id - b.id;
    }
    return a.i - b.i;
  });
  return decorated.map(function (d) { return d.c; });
}

function detail(sourceId) {
  var albumId = String(sourceId || "").trim();
  if (!/^\d+$/.test(albumId)) {
    throw new Error("MyComic 沒有找到這一部漫畫");
  }
  var html = fetchHtml("/comics/" + albumId);
  var title = pageTitle(html);
  var rawChapters = chaptersFromHtml(html);
  if (!rawChapters || !rawChapters.length) {
    rawChapters = chaptersFromAnchors(html);
  }
  if (!title || rawChapters === null) {
    // A challenge/block page that slipped past fetchHtml's head
    // scan must surface as CF_CHALLENGE (app offers verification),
    // never as a misleading "not found".
    if (looksLikeChallenge(html) ||
        (html.length < 60000 && /cloudflare/i.test(html))) {
      throw new Error("MyComic CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
    }
    throw new Error("MyComic 沒有找到這一部漫畫");
  }
  var cover = metaContent(html, "og:image");
  var intro = metaContent(html, "og:description");
  var tags = [];
  function addTag(t) {
    t = decodeHtml(t);
    if (t && tags.indexOf(t) < 0) {
      tags.push(t);
    }
  }
  var tagPattern = /href="[^"]*filter%5Btag%5D=[a-z]+"[^>]*>([\s\S]*?)<\/a>/g;
  var tagMatch;
  while ((tagMatch = tagPattern.exec(html)) !== null) {
    addTag(stripTags(tagMatch[1]));
  }
  var authorMatch = /作者:<\/label>[\s\S]{0,300}?<a[^>]*>([\s\S]*?)<\/a>/.exec(html);
  if (authorMatch) {
    addTag(stripTags(authorMatch[1]));
  }
  // Entries are {id, title} only. Order by true reading order
  // (chapter number when titles carry one, else chapter id) —
  // the site's JSON order is id-descending upload order, which
  // is not always reading order.
  var ordered = sortChapters(rawChapters);
  var chapters = [];
  ordered.forEach(function (c) {
    var cid = parseInt(c && c.id, 10);
    if (!(cid > 0)) {
      return;
    }
    var label = String((c && c.title) || "").trim();
    if (!label) {
      label = String(chapters.length + 1);
    }
    label = plainChapterTitle(label);
    chapters.push({
      id: host.chapterId(albumId, String(cid)),
      source: host.source,
      title: label,
      currentEpisode: chapters.length + 1,
      pageUrl: SITE + "/chapters/" + cid,
      referer: SITE + "/comics/" + albumId,
      vip: false
    });
  });
  if (!chapters.length) {
    // Parsed candidates existed but none carried a usable id:
    // surface as a failure (app offers retry/verification)
    // instead of a misleading zero-episode detail.
    if (looksLikeChallenge(html) ||
        (html.length < 60000 && /cloudflare/i.test(html))) {
      throw new Error("MyComic CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
    }
    throw new Error("MyComic 沒有找到這一部漫畫");
  }
  var drama = {
    id: host.dramaId(albumId),
    source: host.source,
    sourceId: albumId,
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
  var albumId = "";
  var cid = "";
  var pm = /\/chapters\/(\d+)/.exec(String(chapter.pageUrl || ""));
  if (pm) {
    cid = pm[1];
  }
  var parts = String(chapter.id || "").split(":");
  if (parts.length >= 3) {
    albumId = parts[parts.length - 2];
    if (!cid) {
      cid = parts[parts.length - 1];
    }
  }
  if (!/^\d+$/.test(cid)) {
    throw new Error("MyComic 這一話缺少頁面地址");
  }
  var chapterUrl = SITE + "/chapters/" + cid;
  var referer = /^\d+$/.test(albumId) ? (SITE + "/comics/" + albumId) : (SITE + "/");
  var html = fetchHtml("/chapters/" + cid, referer);
  // First pages use src (eager), the rest data-src (lozad); on the
  // bridge path lozad may already have swapped them. Read every
  // <img> tag's URL attributes in document order either way.
  var pages = [];
  var seen = {};
  var imgPattern = /<img\b[^>]*>/g;
  var imgMatch;
  while ((imgMatch = imgPattern.exec(html)) !== null) {
    var tag = imgMatch[0];
    var attrs = [attrValue(tag, "data-src"), attrValue(tag, "data-original"), attrValue(tag, "src")];
    for (var ai = 0; ai < attrs.length; ai++) {
      var url = decodeEntities(attrs[ai] || "");
      if (/^https:\/\/biccam\.com\/chapters\/\d+\//.test(url) && !seen[url]) {
        seen[url] = true;
        pages.push({ url: url, referer: chapterUrl });
        break;
      }
    }
  }
  if (!pages.length) {
    throw new Error("MyComic 這一話沒有頁面清單");
  }
  return { pages: pages };
}

function resolveMedia(task) {
  throw new Error("漫画模組不支援播放，請用漫畫閱讀器");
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
