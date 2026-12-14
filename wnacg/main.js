// 紳士漫畫 (wnacg) module for Hopeapp — generic comic capability
// (capabilities: ["search", "comic", "suggestions"], manifest
// comic:true, adult:true). Ported from the iDuanju hp-wnacg plugin
// logic (itself from Hentai-Park wnacg.js), rewritten to the Hopeapp
// contract; site scripts are parsed as data only, never executed.
// Public pages only, no login (live-verified 2026-12-03 from
// datacenter IPs: lists, search, tag pages, ranking, detail,
// multi-chapter collections and signed page images all reachable
// without Cloudflare challenge).
// Lines （自動切換線路）: the site rotates mirrors; every request
// tries the known origins in order and validates the returned page
// (list marker / detail wnacg{id} label / mReader.initData) so a
// stale mirror serving the homepage or a different work is skipped.
// When all known origins fail, origins are refreshed from the
// official publication pages wnacg01.link / wnacg02.link.
// Multi-chapter collections （多話合集）: a detail page with #sr_pub
// lists chapter aids (a[data-chid], 12 per page); each chapter's
// pages come from /photos-item-aid-{aid}.html (mReader.initData
// page_url with verify signatures; images need a browser UA and
// accept the origin as referer). resolveMedia throws: comics are
// read, not played.
var SITE = "https://www.wnacg.com";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";
var ORIGINS_CACHE_KEY = "wnacg:origins";
var ORIGINS_CACHE_MS = 6 * 60 * 60 * 1000;
var SUGGEST_CACHE_MS = 2 * 60 * 1000;
var SUGGESTION_LIMIT = 10;
var MAX_CHAPTER_PAGES = 100;

// Known mirrors (plugin ORIGINS first, then the live publication
// page list verified 2026-12-03). All serve the identical site.
var DEFAULT_ORIGINS = [
  "https://www.wn001.cfd",
  "https://www.wn002.cfd",
  "https://www.wn10.cfd",
  "https://www.wnacg.com",
  "https://www.wnacg.ru",
  "https://www.wncomics.shop",
  "https://www.wngallery.shop",
  "https://www.pagewn.shop",
  "https://www.wncomic.shop",
  "https://www.cloudwn.shop",
  "https://www.wnmanga.shop",
  "https://www.wnacg.buzz",
  "https://www.wnacg.site"
];
// Bare hosts allowed as origins (mirrors manifest hosts). Refreshed
// candidates outside this set are ignored: host.fetch only reaches
// declared hosts.
var ALLOWED_HOSTS = {
  "wn001.cfd": true, "wn002.cfd": true, "wn10.cfd": true,
  "wnacg.com": true, "wnacg.ru": true,
  "wncomics.shop": true, "wngallery.shop": true, "pagewn.shop": true,
  "wncomic.shop": true, "cloudwn.shop": true, "wnmanga.shop": true,
  "wnacg.buzz": true, "wnacg.site": true
};
var LINK_PAGES = ["https://wnacg01.link/", "https://wnacg02.link/"];

// Site categories (live nav 2026-12-03; the plugin's 韩漫 cate-19 /
// 韩漫合集 cate-38 now return the 不存在 page and are omitted).
var CATEGORIES = [
  { id: "latest", name: "最新", cate: "" },
  { id: "ranking", name: "排行榜", cate: "" },
  { id: "doujin", name: "同人誌", cate: "5" },
  { id: "doujin-zh", name: "同人誌（漢化）", cate: "1" },
  { id: "doujin-ja", name: "同人誌（日語）", cate: "12" },
  { id: "doujin-en", name: "同人誌（英文）", cate: "16" },
  { id: "tankobon", name: "單行本", cate: "6" },
  { id: "tankobon-zh", name: "單行本（漢化）", cate: "9" },
  { id: "tankobon-ja", name: "單行本（日語）", cate: "13" },
  { id: "tankobon-en", name: "單行本（英文）", cate: "17" },
  { id: "magazine", name: "雜誌&短篇", cate: "7" },
  { id: "short-zh", name: "短篇（漢化）", cate: "10" },
  { id: "short-ja", name: "短篇（日語）", cate: "14" },
  { id: "short-en", name: "短篇（英文）", cate: "18" },
  { id: "cg", name: "CG畫集", cate: "2" },
  { id: "ai", name: "AI圖集", cate: "37" },
  { id: "3d", name: "3D漫畫", cate: "22" },
  { id: "cosplay", name: "Cosplay", cate: "3" }
];
var CATEGORY_MAP = {};
var CATE_NAMES = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CATEGORY_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
  if (CATEGORIES[ci].cate) {
    CATE_NAMES[CATEGORIES[ci].cate] = CATEGORIES[ci].name;
  }
}

var SORT_VALUES = {
  "": "create_time_DESC",
  "create_time_DESC": "create_time_DESC",
  "heat_day_DESC": "heat_day_DESC",
  "heat_week_DESC": "heat_week_DESC",
  "heat_month_DESC": "heat_month_DESC",
  "heat_year_DESC": "heat_year_DESC"
};
var PERIOD_VALUES = { "": "week", "day": "day", "week": "week", "month": "month", "year": "year" };

var SORT_GROUP = {
  id: "sort",
  name: "排序",
  options: [
    { id: "", name: "最新" },
    { id: "heat_day_DESC", name: "今日熱門" },
    { id: "heat_week_DESC", name: "本週熱門" },
    { id: "heat_month_DESC", name: "本月熱門" },
    { id: "heat_year_DESC", name: "今年熱門" }
  ]
};
var PERIOD_GROUP = {
  id: "period",
  name: "周期",
  options: [
    { id: "", name: "本週" },
    { id: "day", name: "今日" },
    { id: "week", name: "本週" },
    { id: "month", name: "本月" },
    { id: "year", name: "今年" }
  ]
};

function decodeHtml(text) {
  if (!text) {
    return "";
  }
  var value = String(text);
  value = value.replace(/&#x([0-9a-fA-F]+);/g, function (m, hex) {
    return String.fromCharCode(parseInt(hex, 16));
  });
  value = value.replace(/&#(\d+);/g, function (m, dec) {
    return String.fromCharCode(parseInt(dec, 10));
  });
  value = value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  value = value.replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&apos;/g, "'");
  value = value.replace(/&nbsp;/g, " ");
  return value.trim();
}

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

// Site image URLs arrive as "//host/..." or even "////host/...";
// normalize to https. Relative paths resolve against the origin
// that served the page.
function normalizeImageUrl(raw, origin) {
  var value = String(raw || "").trim();
  if (!value) {
    return "";
  }
  if (/^https?:\/\//i.test(value)) {
    return value.replace(/^http:\/\//i, "https://");
  }
  if (value.indexOf("//") === 0 || /^\/{3,}/.test(value)) {
    return "https://" + value.replace(/^\/+/, "");
  }
  if (value.charAt(0) === "/") {
    return origin + value;
  }
  return origin + "/" + value;
}

function origins() {
  try {
    var cached = host.cacheGet(ORIGINS_CACHE_KEY);
    var parsed = typeof cached === "string" && cached ? JSON.parse(cached) : cached;
    if (Array.isArray(parsed) && parsed.length) {
      var out = [];
      for (var i = 0; i < parsed.length; i++) {
        var o = String(parsed[i] || "");
        if (/^https:\/\/[a-z0-9.-]+$/i.test(o) && out.indexOf(o) < 0) {
          out.push(o);
        }
      }
      if (out.length) {
        return out;
      }
    }
  } catch (e) {}
  return DEFAULT_ORIGINS.slice();
}

function saveOrigins(list) {
  try {
    host.cacheSet(ORIGINS_CACHE_KEY, JSON.stringify(list.slice(0, 16)), ORIGINS_CACHE_MS);
  } catch (e) {}
}

var refreshedFound = [];

function refreshOrigins() {
  var found = [];
  for (var i = 0; i < LINK_PAGES.length; i++) {
    try {
      var res = host.fetch({
        url: LINK_PAGES[i],
        headers: { "User-Agent": USER_AGENT },
        timeoutMs: 15000,
        limit: 2 * 1024 * 1024,
        acceptStatus: [400, 403, 404, 500]
      });
      var html = String((res && res.body) || "");
      var re = /(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+\.(?:cfd|com|ru|shop|buzz|site))/gi;
      var m;
      while ((m = re.exec(html)) !== null) {
        var hostName = m[1].toLowerCase();
        if (ALLOWED_HOSTS[hostName]) {
          var origin = "https://www." + hostName;
          if (found.indexOf(origin) < 0) {
            found.push(origin);
          }
        }
      }
      if (found.length) {
        break;
      }
    } catch (e) {}
  }
  var merged = found.slice();
  var current = origins();
  for (var j = 0; j < current.length; j++) {
    if (merged.indexOf(current[j]) < 0) {
      merged.push(current[j]);
    }
  }
  if (found.length) {
    saveOrigins(merged);
  }
  refreshedFound = found;
  return merged;
}

// Page validation per request kind. A stale mirror may return the
// homepage, a 404 page, or a different work; anything that does
// not carry the expected marker is rejected and the next line is
// tried (plugin request()/document() behaviour).
function validatePage(html, kind, aid) {
  if (!html) {
    return false;
  }
  if (kind === "item") {
    // The reader endpoint returns a bare script fragment
    // (mReader.initData(...)) with no HTML tags at all.
    return html.indexOf("mReader.initData") >= 0;
  }
  if (html.indexOf("<") < 0) {
    return false;
  }
  if (kind === "detail") {
    if (html.indexOf("userwrap") < 0) {
      return false;
    }
    return new RegExp("wnacg" + aid + "(?!\\d)", "i").test(html);
  }
  return html.indexOf("gallary_wrap") >= 0;
}

function fetchPath(path, kind, aid) {
  var bases = origins();
  var lastError = null;
  var tried = {};
  for (var round = 0; round < 2; round++) {
    for (var i = 0; i < bases.length; i++) {
      var origin = bases[i];
      // Origins freshly re-published by refreshOrigins get one
      // retry in round 2 even if round 1 already tried them.
      if (tried[origin] && !(round === 1 && refreshedFound.indexOf(origin) >= 0 && tried[origin] === 1)) {
        continue;
      }
      tried[origin] = (tried[origin] || 0) + 1;
      try {
        var res = host.fetch({
          url: origin + path,
          headers: { Referer: origin + "/", "User-Agent": USER_AGENT },
          timeoutMs: 25000,
          limit: 8 * 1024 * 1024,
          acceptStatus: [400, 403, 404, 500]
        });
        var body = String((res && res.body) || "");
        if (validatePage(body, kind, aid)) {
          var promoted = [origin];
          for (var j = 0; j < bases.length; j++) {
            if (bases[j] !== origin) {
              promoted.push(bases[j]);
            }
          }
          saveOrigins(promoted);
          return { html: body, origin: origin };
        }
        lastError = new Error("紳士漫畫返回了無效頁面");
      } catch (e) {
        lastError = e;
      }
    }
    if (round === 0) {
      bases = refreshOrigins();
    }
  }
  throw lastError || new Error("紳士漫畫連接失敗");
}

function validCategory(category) {
  return !!CATEGORY_MAP[String(category)];
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function copyGroup(group) {
  return {
    id: group.id,
    name: group.name,
    options: group.options.map(function (o) { return { id: o.id, name: o.name }; })
  };
}

function filters(category) {
  if (!CATEGORY_MAP[String(category)]) {
    return [];
  }
  if (String(category) === "ranking") {
    return [copyGroup(PERIOD_GROUP)];
  }
  return [copyGroup(SORT_GROUP)];
}

function normSort(filtersArg) {
  var raw = filtersArg ? String(filtersArg.sort || "") : "";
  var value = SORT_VALUES[raw];
  return value === undefined ? "create_time_DESC" : value;
}

function normPeriod(filtersArg) {
  var raw = filtersArg ? String(filtersArg.period || "") : "";
  var value = PERIOD_VALUES[raw];
  return value === undefined ? "week" : value;
}

function cardsFromHtml(html, origin, fallbackCategoryName) {
  var items = [];
  var seen = {};
  var pattern = /<li class="li gallary_item">([\s\S]*?)<\/li>/g;
  var match;
  while ((match = pattern.exec(html)) !== null) {
    var block = match[1];
    var anchor = /<div class="title">\s*<a href="\/photos-index-aid-(\d+)\.html"[^>]*title="([^"]*)"/.exec(block) ||
      /<a href="\/photos-index-aid-(\d+)\.html"[^>]*title="([^"]*)"/.exec(block);
    if (!anchor) {
      continue;
    }
    var id = anchor[1];
    if (seen[id]) {
      continue;
    }
    seen[id] = true;
    var title = decodeHtml(anchor[2]);
    if (!title) {
      var textMatch = /<div class="title">\s*<a[^>]*>([\s\S]*?)<\/a>/.exec(block);
      title = textMatch ? stripTags(textMatch[1]) : "";
    }
    if (!title) {
      title = "紳士漫畫 " + id;
    }
    var cover = "";
    var imgMatch = /<img[^>]*(?:data-original|src)="([^"]+)"/.exec(block);
    if (imgMatch) {
      cover = normalizeImageUrl(decodeHtml(imgMatch[1]), origin);
    }
    var cateMatch = /pic_box cate-(\d+)/.exec(block);
    var categoryName = (cateMatch && CATE_NAMES[cateMatch[1]]) || fallbackCategoryName || "";
    items.push({
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: title,
      name: title,
      cover: cover,
      categoryName: categoryName
    });
  }
  return items;
}

// The paginator lists page links (…-page-N-… or ?p=N); hasMore when
// a link to page+1 exists. Search paginators carry an opaque c
// cursor, but page numbers work without it (live-verified), so the
// stateless page-number contract is kept.
function pagerHasMore(html, page) {
  var paginator = /<div class="f_left paginator">([\s\S]*?)<\/div>/.exec(html) ||
    /class="[^"]*paginator[^"]*"[^>]*>([\s\S]*?)<\/div>/.exec(html);
  if (!paginator) {
    return false;
  }
  var hrefRe = /href="([^"]+)"/g;
  var m;
  while ((m = hrefRe.exec(paginator[1])) !== null) {
    var href = m[1];
    var num = /-page-(\d+)[-.]/ .exec(href) || /[?&]p=(\d+)/.exec(href);
    if (num && parseInt(num[1], 10) === page + 1) {
      return true;
    }
  }
  return false;
}

function listing(path, page, categoryName) {
  var got = fetchPath(path, "list", "");
  var items = cardsFromHtml(got.html, got.origin, categoryName);
  return { items: items, hasMore: items.length > 0 && pagerHasMore(got.html, page) };
}

function catalogPage(page, category, filtersArg) {
  var cat = CATEGORY_MAP[String(category)];
  if (!cat) {
    throw new Error("紳士漫畫沒有分類 " + category);
  }
  var current = page > 0 ? page : 1;
  var path;
  if (cat.id === "ranking") {
    path = "/albums-favorite_ranking-page-" + current + "-type-" + normPeriod(filtersArg) + ".html";
  } else if (cat.cate) {
    path = current <= 1
      ? "/albums-index-cate-" + cat.cate + ".html"
      : "/albums-index-page-" + current + "-cate-" + cat.cate + ".html";
  } else {
    path = current <= 1 ? "/albums.html" : "/albums-index-page-" + current + ".html";
  }
  return listing(path, current, cat.name);
}

function directId(query) {
  var m = /^(wnacg|wn)?\s*[-_:：#]?\s*(\d{1,9})$/i.exec(String(query || "").trim());
  if (!m) {
    return "";
  }
  if (m[1] || m[2].length >= 5) {
    return m[2];
  }
  return "";
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = page > 0 ? page : 1;
  var sort = normSort(filtersArg);
  var direct = current === 1 ? directId(keyword) : "";
  if (direct) {
    try {
      var found = detail(direct);
      return {
        items: [{
          id: found.drama.id,
          source: host.source,
          sourceId: found.drama.sourceId,
          title: found.drama.title,
          name: found.drama.title,
          cover: found.drama.cover,
          categoryName: found.drama.categoryName || ""
        }],
        hasMore: false
      };
    } catch (e) {
      // Not a work id after all: fall through to keyword search.
    }
  }
  var path;
  var terms = keyword.split(/\s+/);
  var allTags = terms.length > 1;
  for (var i = 0; i < terms.length; i++) {
    if (!/^tag:[^\s,"，]+$/i.test(terms[i])) {
      allTags = false;
      break;
    }
  }
  if (allTags) {
    var names = terms.map(function (t) { return t.slice(4); }).join(",");
    path = "/search/index.php?q=*&f=_all&s=" + sort + "&syn=yes&tag=" + encodeURIComponent(names) + "&p=" + current;
  } else if (/^tag:/i.test(keyword)) {
    var tag = keyword.slice(4).trim().replace(/^"(.*)"$/, "$1");
    if (!tag) {
      return { items: [], hasMore: false };
    }
    path = "/albums-index-page-" + current + "-tag-" + encodeURIComponent(tag) + ".html";
  } else {
    path = "/search/?q=" + encodeURIComponent(keyword) + "&f=_all&s=" + sort + "&syn=yes&p=" + current;
  }
  return listing(path, current, "");
}

// Episode-title rule (same as 漫畫櫃）: a chapter title that is
// purely a chapter number ("第3話") is shown as the plain number
// only; titles carrying a real name are left untouched.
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

function collectChapters(html, albumId) {
  var chapters = [];
  var seen = {};
  var pattern = /<a[^>]*data-chid="(\d+)"[^>]*>([\s\S]*?)<\/a>/g;
  var match;
  while ((match = pattern.exec(html)) !== null) {
    var chid = match[1];
    if (seen[chid]) {
      continue;
    }
    seen[chid] = true;
    chapters.push({ chid: chid, label: stripTags(match[2]) });
  }
  return chapters;
}

function detail(sourceId) {
  var albumId = String(sourceId || "").trim();
  if (!/^\d{1,9}$/.test(albumId)) {
    throw new Error("紳士漫畫沒有找到這一部作品");
  }
  var got;
  try {
    got = fetchPath("/photos-index-aid-" + albumId + ".html?order=asc&mode=list", "detail", albumId);
  } catch (e) {
    throw new Error("紳士漫畫沒有找到這一部作品");
  }
  var html = got.html;
  var origin = got.origin;
  var titleMatch = /class="userwrap">\s*<h2>([\s\S]*?)<\/h2>/.exec(html) ||
    /<div id="bodywrap" class="userwrap">\s*<h2>([\s\S]*?)<\/h2>/.exec(html);
  var title = titleMatch ? stripTags(titleMatch[1]) : "";
  if (!title) {
    throw new Error("紳士漫畫沒有找到這一部作品");
  }
  var cover = "";
  var coverMatch = /uwthumb">\s*<img[^>]*src="([^"]+)"/.exec(html);
  if (coverMatch) {
    cover = normalizeImageUrl(decodeHtml(coverMatch[1]), origin);
  }
  var labels = [];
  var labelRe = /<label[^>]*>([^<]+)<\/label>/g;
  var lm;
  while ((lm = labelRe.exec(html)) !== null) {
    labels.push(decodeHtml(lm[1]));
  }
  var labelText = labels.join(" ");
  var categoryName = "";
  var pageCount = 0;
  var chapterTotal = 0;
  var favorites = 0;
  labels.forEach(function (label) {
    var cm = /^分類：(.+)$/.exec(label);
    if (cm) {
      categoryName = cm[1].trim();
    }
    var pm = /^頁數：(\d+)/.exec(label);
    if (pm) {
      pageCount = parseInt(pm[1], 10);
    }
    var tm = /^章節：(\d+)/.exec(label);
    if (tm) {
      chapterTotal = parseInt(tm[1], 10);
    }
    var fm = /^收藏：(\d+)/.exec(label);
    if (fm) {
      favorites = parseInt(fm[1], 10);
    }
  });
  var tags = [];
  var tagRe = /<a class="tagshow" href="\/albums-index-tag-[^"]*">([^<]+)<\/a>/g;
  var tm2;
  while ((tm2 = tagRe.exec(html)) !== null) {
    var tagName = decodeHtml(tm2[1]);
    if (tagName && tags.indexOf(tagName) < 0) {
      tags.push(tagName);
    }
  }
  // The intro paragraph follows 簡介： inside .uwconn; the first
  // <p> on the page is an empty hidden marker, so anchor on 簡介：.
  var intro = "";
  var introAt = html.indexOf("簡介：");
  if (introAt >= 0) {
    var introEnd = html.indexOf("</p>", introAt);
    if (introEnd > introAt) {
      intro = stripTags(html.slice(introAt + 3, introEnd));
    }
  }
  if (!intro) {
    var meta = [];
    if (pageCount > 0) {
      meta.push("共 " + pageCount + " 頁");
    }
    if (chapterTotal > 0) {
      meta.push("共 " + chapterTotal + " 話");
    }
    if (favorites > 0) {
      meta.push("收藏 " + favorites);
    }
    intro = meta.join(" · ");
  }
  var rawChapters = [];
  if (html.indexOf('id="sr_pub"') >= 0) {
    var totalMatch = /id="sr_pub"[^>]*data-total="(\d+)"/.exec(html);
    var total = totalMatch ? parseInt(totalMatch[1], 10) : chapterTotal;
    rawChapters = collectChapters(html, albumId);
    var seenIds = {};
    rawChapters.forEach(function (c) { seenIds[c.chid] = true; });
    var pageNum = 1;
    while (total > 0 && rawChapters.length < total && pageNum < MAX_CHAPTER_PAGES) {
      pageNum++;
      var next;
      try {
        next = fetchPath("/photos-index-aid-" + albumId + "-page-" + pageNum + ".html?order=asc&mode=list", "detail", albumId);
      } catch (e) {
        break;
      }
      var more = collectChapters(next.html, albumId);
      var added = 0;
      more.forEach(function (c) {
        if (!seenIds[c.chid]) {
          seenIds[c.chid] = true;
          rawChapters.push(c);
          added++;
        }
      });
      if (!added) {
        break;
      }
    }
  }
  var chapters;
  if (rawChapters.length) {
    chapters = rawChapters.map(function (c, idx) {
      return {
        id: host.chapterId(albumId, c.chid),
        source: host.source,
        title: c.label ? plainChapterTitle(c.label) : String(idx + 1),
        currentEpisode: idx + 1,
        pageUrl: SITE + "/photos-item-aid-" + c.chid + ".html",
        vip: false
      };
    });
  } else {
    chapters = [{
      id: host.chapterId(albumId, albumId),
      source: host.source,
      title: "全本",
      currentEpisode: 1,
      pageUrl: SITE + "/photos-item-aid-" + albumId + ".html",
      vip: false
    }];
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
    categoryName: categoryName,
    totalEpisode: chapters.length
  };
  return { drama: drama, chapters: chapters };
}

// Extract the balanced {...} object after mReader.initData( and
// parse it as data. The site emits JS arrays with trailing commas;
// strip commas that sit outside strings before JSON.parse (plugin
// imagePages behaviour).
function parseReaderData(script) {
  var call = /\bmReader\.initData\(\s*\{/.exec(script);
  if (!call) {
    throw new Error("紳士漫畫這一話沒有頁面數據");
  }
  var start = call.index + call[0].length - 1;
  var end = start;
  var depth = 0;
  var quoted = false;
  var escaped = false;
  for (; end < script.length; end++) {
    var ch = script.charAt(end);
    if (quoted) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === "\"") {
        quoted = false;
      }
    } else if (ch === "\"") {
      quoted = true;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        break;
      }
    }
  }
  if (depth !== 0 || quoted) {
    throw new Error("紳士漫畫頁面數據解析失敗");
  }
  var raw = script.slice(start, end + 1);
  var data;
  try {
    data = JSON.parse(raw.replace(/"(?:[^"\\]|\\.)*"|,\s*(?=[}\]])/g, function (token) {
      return token.charAt(0) === "\"" ? token : "";
    }));
  } catch (e) {
    throw new Error("紳士漫畫頁面數據解析失敗");
  }
  return data;
}

function comicPages(task) {
  var chapter = (task && task.chapter) || {};
  var aid = "";
  var pm = /photos-(?:item|slide)-aid-(\d+)/.exec(String(chapter.pageUrl || ""));
  if (pm) {
    aid = pm[1];
  } else {
    var parts = String(chapter.id || "").split(":");
    if (parts.length >= 3) {
      aid = parts[parts.length - 1];
    }
  }
  if (!/^\d{1,9}$/.test(aid)) {
    throw new Error("紳士漫畫這一話缺少頁面地址");
  }
  var got = fetchPath("/photos-item-aid-" + aid + ".html", "item", aid);
  var data = parseReaderData(got.html);
  var urls = (data && data.page_url) || [];
  if (!Array.isArray(urls) || !urls.length) {
    throw new Error("紳士漫畫這一話沒有頁面清單");
  }
  var pages = [];
  for (var i = 0; i < urls.length; i++) {
    var url = normalizeImageUrl(String(urls[i] || ""), got.origin);
    if (/^https:\/\//.test(url)) {
      pages.push({ url: url, referer: got.origin + "/" });
    }
  }
  if (!pages.length) {
    throw new Error("紳士漫畫這一話沒有頁面清單");
  }
  return { pages: pages };
}

function resolveMedia(task) {
  throw new Error("漫画模組不支援播放，請用漫畫閱讀器");
}

// Search suggestions from the site's own autocomplete endpoint
// (/search/suggest.php?term=, JSON array of strings). Fires while
// typing: never throw, fail soft with [] (7MMTV pattern).
function suggestions(query) {
  try {
    var keyword = String(query || "").trim();
    if (!keyword || keyword.length > 256) {
      return [];
    }
    var cacheKey = "suggest:" + keyword;
    try {
      var cached = host.cacheGet(cacheKey);
      var parsed = typeof cached === "string" && cached ? JSON.parse(cached) : cached;
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (e) {}
    var names = [];
    var bases = origins();
    for (var i = 0; i < bases.length && !names.length; i++) {
      try {
        var res = host.fetch({
          url: bases[i] + "/search/suggest.php?term=" + encodeURIComponent(keyword),
          headers: { Referer: bases[i] + "/", "User-Agent": USER_AGENT },
          timeoutMs: 12000,
          limit: 1024 * 1024,
          acceptStatus: [400, 403, 404, 500]
        });
        var list = JSON.parse(String((res && res.body) || ""));
        if (!Array.isArray(list)) {
          continue;
        }
        for (var j = 0; j < list.length && names.length < SUGGESTION_LIMIT; j++) {
          var item = list[j];
          var name = typeof item === "string" ? item : String((item && (item.label || item.value || item.name)) || "");
          name = name.trim();
          if (name && name !== keyword && names.indexOf(name) < 0) {
            names.push(name);
          }
        }
      } catch (e) {}
    }
    try {
      host.cacheSet(cacheKey, JSON.stringify(names), SUGGEST_CACHE_MS);
    } catch (e) {}
    return names;
  } catch (e) {
    return [];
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
  comicPages: comicPages,
  suggestions: suggestions
};
