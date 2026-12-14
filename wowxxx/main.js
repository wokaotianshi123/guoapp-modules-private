// WOWXXX (wowxxx.to) module for Hopeapp.
// KVS adult video site, server-rendered HTML. Streams come from the
// watch page's <source> tags (2160p/720p/480p mp4 get_file URLs that
// 302 to a CDN with an IP-bound, ~1h token) — resolveMedia re-reads
// the watch page at play time and hands every quality to the player
// as variants, highest first. Ported from the iDuanju wowxxx plugin,
// rewritten to the Hopeapp contract.
var SITE = "https://www.wowxxx.to";
var LANG = "/zh";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

var CATEGORIES = [
  { id: "latest-updates", name: "最新視頻" },
  { id: "most-popular", name: "熱門影片" },
  { id: "top-rated", name: "最佳視頻" },
  { id: "categories/asian", name: "亞洲" },
  { id: "categories/japanese", name: "日本" },
  { id: "categories/chinese", name: "中國" },
  { id: "categories/korean", name: "韓國" },
  { id: "categories/milf", name: "MILF 熟女" },
  { id: "categories/mature", name: "成熟" },
  { id: "categories/big-tits", name: "巨乳" },
  { id: "categories/big-ass", name: "大屁股" },
  { id: "categories/anal", name: "肛交" },
  { id: "categories/blowjob", name: "口活" },
  { id: "categories/deepthroat", name: "深喉" },
  { id: "categories/creampie", name: "內射" },
  { id: "categories/squirt", name: "潮吹" },
  { id: "categories/threesome", name: "三人行" },
  { id: "categories/lesbian", name: "女同" },
  { id: "categories/interracial", name: "跨種族" },
  { id: "categories/ebony", name: "黑人" },
  { id: "categories/latina", name: "拉美" },
  { id: "categories/amateur", name: "素人" },
  { id: "categories/uniform", name: "制服" },
  { id: "categories/stockings", name: "絲襪" },
  { id: "categories/office", name: "辦公室" },
  { id: "categories/cheating", name: "出軌" },
  { id: "categories/gym", name: "健身房" },
  { id: "categories/massage", name: "按摩" },
  { id: "categories/outdoor", name: "戶外" },
  { id: "categories/jav-uncensored", name: "JAV 無碼" },
  { id: "categories/jav-censored", name: "JAV 有碼" },
  { id: "categories/animation", name: "動漫" }
];

var QORDER = [2160, 1440, 1080, 720, 480, 360, 240];

function str(value) {
  return value === undefined || value === null ? "" : String(value);
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function decodeHtml(text) {
  if (!text) {
    return "";
  }
  var value = String(text);
  value = value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  value = value.replace(/&quot;/g, "\"").replace(/&#0?39;/g, "'").replace(/&apos;/g, "'");
  value = value.replace(/&nbsp;/g, " ").replace(/&#8211;/g, "-").replace(/&#8217;/g, "'");
  return value.trim();
}

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function absUrl(value) {
  var url = str(value).trim();
  if (!url || /^data:/i.test(url)) {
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

function cookieOfHeaders(headers) {
  if (!headers || typeof headers !== "object") {
    return "";
  }
  var raw = headers["set-cookie"] || headers["Set-Cookie"] || "";
  var lines = Array.isArray(raw) ? raw : [String(raw)];
  var jar = {};
  var order = [];
  lines.forEach(function (line) {
    var match = /^\s*([A-Za-z0-9_\-]+)=([^;]*)/.exec(String(line || ""));
    if (match) {
      if (!jar.hasOwnProperty(match[1])) {
        order.push(match[1]);
      }
      jar[match[1]] = match[2];
    }
  });
  return order.map(function (name) {
    return name + "=" + jar[name];
  }).join("; ");
}

function fetchHtml(url) {
  var res = host.fetch({
    url: url,
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
      Referer: SITE + LANG + "/"
    },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 410, 500]
  });
  return { status: Number(res.status || 0), body: String(res.body || ""), cookie: cookieOfHeaders(res.headers) };
}

function coverOf(block) {
  var match = /<img[^>]+data-src="([^"]+)"/i.exec(block) || /<img[^>]+src="([^"]+)"/i.exec(block);
  if (!match) {
    return "";
  }
  var url = decodeHtml(match[1]);
  if (!url || /^data:/i.test(url) || /AjaxLoader|loading\.gif/i.test(url)) {
    return "";
  }
  return absUrl(url);
}

function parseList(html) {
  var items = [];
  var seen = {};
  var source = String(html || "");
  var re = /<a\s+href="(https?:\/\/[^"]*\/videos\/[^"\/]+\/)"[^>]*?title="([^"]*)"[^>]*?class="thumb_img"([\s\S]{0,2500})/gi;
  var match;
  while ((match = re.exec(source)) !== null) {
    var url = decodeHtml(match[1]);
    var slugMatch = /\/videos\/([^\/]+)\//.exec(url);
    var slug = slugMatch ? slugMatch[1] : "";
    if (!slug || seen[slug]) {
      continue;
    }
    seen[slug] = 1;
    var title = stripTags(match[2]);
    if (!title) {
      var alt = /alt="([^"]+)"/i.exec(match[3]);
      title = alt ? stripTags(alt[1]) : slug;
    }
    var cover = coverOf(match[3]);
    items.push({
      id: host.dramaId(slug),
      source: host.source,
      sourceId: slug,
      title: title,
      name: title,
      desc: "",
      intro: "",
      cover: cover,
      coverUrl: cover,
      remark: "",
      badge: "",
      totalEpisode: 1,
      episodeCount: 1
    });
  }
  return items;
}

function hasNext(html, path, page) {
  var next = path + (page + 1) + "/";
  return html.indexOf("href=\"" + next + "\"") >= 0 || html.indexOf("href=\"" + SITE + next + "\"") >= 0;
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
  var cat = String(category || "latest-updates");
  if (!validCategory(cat) || cat === "") {
    cat = "latest-updates";
  }
  var current = pageOf(page);
  var path = LANG + "/" + cat + "/";
  var url = SITE + path + (current > 1 ? current + "/" : "");
  var res = fetchHtml(url);
  if (res.status >= 400) {
    throw new Error("WOWXXX 這個分類暫時打不開（HTTP " + res.status + "）");
  }
  var items = parseList(res.body);
  if (!items.length && current === 1) {
    throw new Error("WOWXXX 這個分類暫時沒有內容");
  }
  return { items: items, hasMore: items.length > 0 && hasNext(res.body, path, current) };
}

function search(page, query, filters) {
  var keyword = String(query || "").replace(/[?#&\/]+/g, " ").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var path = LANG + "/search/" + encodeURIComponent(keyword).replace(/%20/g, "-") + "/relevance/";
  var url = SITE + path + (current > 1 ? current + "/" : "");
  var res = fetchHtml(url);
  if (res.status >= 400) {
    return { items: [], hasMore: false };
  }
  var items = parseList(res.body);
  return { items: items, hasMore: items.length > 0 && hasNext(res.body, path, current) };
}

function metaContent(html, prop) {
  var re = new RegExp("<meta[^>]+(?:property|name)=[\"']" + prop + "[\"'][^>]+content=[\"']([^\"']*)[\"']", "i");
  var match = re.exec(String(html || ""));
  return match ? decodeHtml(match[1]) : "";
}

function collectLinks(html, segment) {
  var out = [];
  var seen = {};
  var re = new RegExp("<a[^>]+href=\"[^\"]*\\/zh\\/" + segment + "\\/([^\"\\/]+)\\/\"[^>]*>([\\s\\S]{0,120}?)<\\/a>", "gi");
  var match;
  while ((match = re.exec(String(html || ""))) !== null) {
    var name = stripTags(match[2]);
    if (!name || seen[name]) {
      continue;
    }
    seen[name] = 1;
    out.push(name);
  }
  return out;
}

function sourcesOf(html) {
  var out = [];
  var seen = {};
  var source = String(html || "");
  var match;
  var re1 = /<source\s+src=['"]([^'"]+)['"][^>]*?label=["']([^"']*)["']/gi;
  while ((match = re1.exec(source)) !== null) {
    var url1 = decodeHtml(match[1]);
    if (!url1 || /download=true/i.test(url1) || seen[url1]) {
      continue;
    }
    seen[url1] = 1;
    out.push({ url: absUrl(url1), label: String(match[2] || "").toLowerCase() });
  }
  var re2 = /<source\s+label=["']([^"']*)["'][^>]*?src=['"]([^'"]+)['"]/gi;
  while ((match = re2.exec(source)) !== null) {
    var url2 = decodeHtml(match[2]);
    if (!url2 || /download=true/i.test(url2) || seen[url2]) {
      continue;
    }
    seen[url2] = 1;
    out.push({ url: absUrl(url2), label: String(match[1] || "").toLowerCase() });
  }
  return out;
}

function qualityOf(label) {
  return parseInt(String(label || "").replace(/[^\d]/g, ""), 10) || 0;
}

function rankOf(label) {
  var idx = QORDER.indexOf(qualityOf(label));
  return idx < 0 ? QORDER.length : idx;
}

function sortSources(sources) {
  return sources.slice().sort(function (a, b) {
    var diff = rankOf(a.label) - rankOf(b.label);
    if (diff !== 0) {
      return diff;
    }
    return qualityOf(b.label) - qualityOf(a.label);
  });
}

function slugOf(id) {
  var value = str(id).trim();
  var match = /\/videos\/([^/?#]+)/.exec(value);
  if (match) {
    return match[1];
  }
  return value.replace(/^\/+|\/+$/g, "").replace(/^videos\//, "");
}

function detail(sourceId) {
  var slug = slugOf(sourceId);
  if (!/^[A-Za-z0-9][A-Za-z0-9-]{0,200}$/.test(slug)) {
    throw new Error("WOWXXX 條目 ID 無效");
  }
  var pageUrl = SITE + LANG + "/videos/" + slug + "/";
  var res = fetchHtml(pageUrl);
  if (res.status === 404 || res.status === 410) {
    throw new Error("WOWXXX 這一部在站點上找不到了");
  }
  if (res.status >= 400) {
    throw new Error("WOWXXX 詳情暫時打不開（HTTP " + res.status + "）");
  }
  var html = res.body;
  var title = metaContent(html, "og:title").replace(/\s*(?:免費A片|免费A片)\s*[-–]\s*WOWXXX\.TO.*$/i, "").trim();
  if (!title) {
    var h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
    title = h1 ? stripTags(h1[1]) : slug;
  }
  title = title.replace(/\s*\/\s*\d{1,2}\.\d{1,2}\.\d{4}\s*$/, "").trim();
  if (!title) {
    throw new Error("WOWXXX 詳情沒解析出來（站點可能改版了）");
  }
  var cover = absUrl(metaContent(html, "og:image"));
  var summary = metaContent(html, "og:description");
  var models = collectLinks(html, "models").slice(0, 8);
  var tags = collectLinks(html, "categories").slice(0, 10);
  var introParts = [];
  if (models.length) {
    introParts.push("演員：" + models.join(" / "));
  }
  if (summary) {
    introParts.push(summary);
  }
  var intro = introParts.join("\n\n");
  var sources = sourcesOf(html);
  if (!sources.length) {
    throw new Error("WOWXXX 這一部暫時沒有可用片源");
  }
  var drama = {
    id: host.dramaId(slug),
    source: host.source,
    sourceId: slug,
    title: title,
    name: title,
    desc: intro,
    intro: intro,
    cover: cover,
    coverUrl: cover,
    tags: tags,
    categoryName: tags.length ? tags[0] : "",
    onlineDate: "",
    totalEpisode: 1,
    episodeCount: 1
  };
  if (models.length) {
    drama.cast = models.map(function (name) {
      return { name: name };
    });
  }
  var chapters = [{
    id: host.chapterId(slug, "1"),
    source: host.source,
    title: "1",
    currentEpisode: 1,
    pageUrl: pageUrl,
    referer: SITE + LANG + "/"
  }];
  return { drama: drama, chapters: chapters };
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var pageUrl = str(chapter.pageUrl);
  if (!pageUrl) {
    var dramaId = String((task && task.dramaId) || "");
    var prefix = host.source + ":";
    var slug = dramaId.indexOf(prefix) === 0 ? slugOf(dramaId.slice(prefix.length)) : "";
    if (slug) {
      pageUrl = SITE + LANG + "/videos/" + slug + "/";
    }
  }
  if (!pageUrl) {
    throw new Error("WOWXXX 播放信息無效，請刷新詳情");
  }
  var res = fetchHtml(pageUrl);
  if (res.status >= 400) {
    throw new Error("WOWXXX 詳情頁打不開（HTTP " + res.status + "）");
  }
  var sources = sortSources(sourcesOf(res.body));
  if (!sources.length) {
    throw new Error("WOWXXX 這一部暫時沒有可用片源");
  }
  var options = [];
  var seenQuality = {};
  sources.forEach(function (source) {
    var quality = qualityOf(source.label);
    var key = quality ? "q" + quality : source.url;
    if (seenQuality[key]) {
      return;
    }
    seenQuality[key] = 1;
    options.push({
      url: source.url,
      referer: pageUrl,
      quality: quality,
      label: quality ? quality + "p · MP4" : "原画 · MP4",
      credentials: { cookie: res.cookie, referer: pageUrl, userAgent: USER_AGENT }
    });
  });
  options = options.slice(0, 4);
  var primary = options[0];
  var media = host.prepareWebMedia({
    url: primary.url,
    referer: primary.referer,
    quality: primary.quality,
    label: primary.label,
    credentials: primary.credentials
  }, "WOWXXX");
  var result = {
    url: media.url || primary.url,
    referer: media.referer || primary.referer,
    quality: media.quality || primary.quality,
    label: media.label || primary.label,
    credentials: media.credentials || primary.credentials
  };
  result.variants = options;
  return result;
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia
};
