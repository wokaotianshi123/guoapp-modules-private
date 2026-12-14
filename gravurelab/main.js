var BASE = "https://gravurelab.com";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var CF_CHALLENGE_MSG = "CF_CHALLENGE：GravureLab 需要人機驗證（Cloudflare），請在 App 內用瀏覽器完成驗證後重試";

var CATEGORIES = [
  { id: "all", name: "最新瀏覽", path: "/" },
  { id: "hot", name: "熱門推薦", path: "/hot" },
  { id: "chinese", name: "華語寫真", path: "/tags/chinese" },
  { id: "japanese", name: "日本寫真", path: "/tags/japanese" },
  { id: "korean", name: "韓國寫真", path: "/tags/korean" },
  { id: "cosplay", name: "Cosplay", path: "/tags/cosplay" },
  { id: "western", name: "歐美寫真", path: "/tags/western" },
  { id: "xiuren", name: "秀人網", path: "/tags/xiuren" },
  { id: "ugirls", name: "尤果網", path: "/tags/ugirls" },
  { id: "nude", name: "全裸寫真", path: "/tags/nude" },
  { id: "photobook", name: "電子寫真集", path: "/tags/photobook" }
];

var CAT_MAP = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CAT_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
}

function str(v) {
  return v === null || v === undefined ? "" : String(v);
}

function decodeHtml(text) {
  return str(text)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#0?39;|&#x0*27;/gi, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function stripTags(text) {
  return decodeHtml(str(text).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function isCfChallenge(status, body) {
  var b = str(body).slice(0, 8192).toLowerCase();
  if (status === 403 || status === 503) return true;
  return b.indexOf("just a moment") >= 0 ||
    b.indexOf("attention required") >= 0 ||
    b.indexOf("cf-chl") >= 0 ||
    b.indexOf("cf-turnstile") >= 0 ||
    b.indexOf("cf-browser-verification") >= 0 ||
    b.indexOf("challenge-platform") >= 0 ||
    b.indexOf("enable javascript and cookies") >= 0;
}

function isCfErrorMessage(err) {
  var m = str(err && err.message);
  return /CF_CHALLENGE|秒后重试|秒後重試|HTTP (?:403|429|503)|验证|驗證/i.test(m);
}

function fetchOk(path, referer) {
  var res;
  try {
    res = host.fetch({
      url: BASE + path,
      headers: {
        "User-Agent": UA,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8",
        "Referer": referer || (BASE + "/")
      },
      timeoutMs: 25000,
      limit: 8 * 1024 * 1024,
      acceptStatus: [400, 403, 404, 429, 500, 503]
    });
  } catch (e) {
    if (isCfErrorMessage(e)) throw new Error(CF_CHALLENGE_MSG);
    throw e;
  }
  var status = (res && res.status) || 200;
  var body = str(res && res.body);
  if (status === 429 || isCfChallenge(status, body)) {
    throw new Error(CF_CHALLENGE_MSG);
  }
  if (status < 200 || status >= 300 || !body) {
    throw new Error("GravureLab 請求失敗（HTTP " + status + "）");
  }
  return body;
}

function cacheGet(key) {
  try {
    return host.cacheGet(key);
  } catch (e) {
    return null;
  }
}

function cacheSet(key, value, ttlMs) {
  try {
    host.cacheSet(key, value, ttlMs);
  } catch (e) {}
}

function validCategory(category) {
  var c = str(category);
  if (!c || CAT_MAP[c]) return true;
  return c.indexOf("tag:") === 0 && c.length > 4;
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function parseCards(html, categoryName) {
  var items = [];
  var seen = {};
  var blocks = str(html).split(/data-gallery-id="/);
  for (var i = 1; i < blocks.length; i++) {
    var chunk = blocks[i].slice(0, 4500);
    var idM = /^([A-Za-z0-9_-]{6,64})"/.exec(chunk);
    if (!idM) continue;
    var gid = idM[1];
    if (seen[gid]) continue;
    seen[gid] = true;

    var imgM = /<img[^>]*\ssrc="([^"]+)"/i.exec(chunk) ||
      /data-image-url="([^"]+)"/i.exec(chunk);
    var cover = imgM ? decodeHtml(imgM[1]) : "";
    if (cover.indexOf("//") === 0) cover = "https:" + cover;

    var titleM = /<h2[^>]*>([\s\S]*?)<\/h2>/i.exec(chunk) ||
      /<a[^>]*href="\/gallery\/[^"]*"[^>]*\saria-label="([^"]+)"/i.exec(chunk) ||
      /<img[^>]*\salt="([^"]+)"/i.exec(chunk);
    var title = titleM ? stripTags(titleM[1]) : "";
    if (!title) continue;

    var tags = [];
    var tagRe = /href="\/tags\/[^"]*"[^>]*>([^<]+)<\/a>/gi;
    var tm;
    while ((tm = tagRe.exec(chunk)) !== null) {
      var t = stripTags(tm[1]);
      if (t && tags.indexOf(t) < 0) tags.push(t);
    }

    var item = {
      id: host.dramaId(gid),
      source: host.source,
      sourceId: gid,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      categoryName: categoryName || tags[0] || "寫真",
      tags: tags,
      image: true,
      comic: true,
      totalEpisode: 1,
      episodeCount: 1
    };
    if (tags.length > 0) {
      item.badges = tags.slice(0, 2);
      item.remark = tags.slice(0, 3).join(" · ");
    }
    items.push(item);
  }
  return items;
}

function hasNextPage(html, currentPage) {
  var next = currentPage + 1;
  var text = str(html);
  return text.indexOf("page=" + next) >= 0;
}

function catalogPage(page, category) {
  var current = pageOf(page);
  var catKey = str(category) || "all";
  var cat = CAT_MAP[catKey];
  var basePath;
  var catName;
  if (cat) {
    basePath = cat.path;
    catName = cat.name;
  } else if (catKey.indexOf("tag:") === 0) {
    var slug = catKey.slice(4).trim();
    basePath = "/tags/" + encodeURIComponent(slug);
    catName = slug;
  } else {
    throw new Error("GravureLab 沒有分類 " + catKey);
  }
  var path = current > 1 ? (basePath + "?page=" + current) : basePath;
  var html = fetchOk(path);
  var items = parseCards(html, catName);
  return {
    items: items,
    hasMore: items.length > 0 && hasNextPage(html, current)
  };
}

function search(page, query) {
  var keyword = stripTags(query);
  if (!keyword) return { items: [], hasMore: false };
  var current = pageOf(page);
  var path = "/search?q=" + encodeURIComponent(keyword) +
    (current > 1 ? "&page=" + current : "");
  var html = fetchOk(path);
  var items = parseCards(html, "搜尋");
  return {
    items: items,
    hasMore: items.length > 0 && hasNextPage(html, current)
  };
}

function detail(sourceId) {
  var gid = str(sourceId).trim().replace(/^\/+|\/+$/g, "");
  var pre = host.source + ":";
  if (gid.indexOf(pre) === 0) gid = gid.slice(pre.length);
  if (gid.indexOf("gallery/") === 0) gid = gid.slice("gallery/".length);
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(gid)) {
    throw new Error("GravureLab 圖集編號無效");
  }
  var detailPath = "/gallery/" + gid;
  var html = fetchOk(detailPath);

  var titleM = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  var title = titleM ? stripTags(titleM[1]) : "";
  if (!title) {
    var tm = /<title>([\s\S]*?)<\/title>/i.exec(html);
    title = tm ? stripTags(tm[1]).split("|")[0].trim() : "";
  }
  if (!title) throw new Error("GravureLab 找不到這組圖集");

  var coverM = /<meta\s+property="og:image"\s+content="([^"]+)"/i.exec(html) ||
    /<img[^>]*class="lazy-img[^"]*"[^>]*\ssrc="([^"]+)"/i.exec(html);
  var cover = coverM ? decodeHtml(coverM[1]) : "";
  if (cover.indexOf("//") === 0) cover = "https:" + cover;

  var descM = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html);
  var desc = descM ? decodeHtml(descM[1]) : title;

  var countM = />(\d+)\s*(?:photos|張圖片|枚|사진)<\/p>/i.exec(html);
  var photoCount = countM ? parseInt(countM[1], 10) : 0;

  var tags = [];
  var tagRe = /<a\s+href="\/tags\/[^"]*"[^>]*>([^<]+)<\/a>/gi;
  var tgm;
  while ((tgm = tagRe.exec(html)) !== null) {
    var t = stripTags(tgm[1]);
    if (t && tags.indexOf(t) < 0) tags.push(t);
  }

  var chapTitle = photoCount > 0 ? ("全集 (" + photoCount + "P)") : "全集";
  var galleryUrl = BASE + detailPath;
  var chapters = [{
    id: host.chapterId(gid, "1"),
    source: host.source,
    title: chapTitle,
    name: chapTitle,
    currentEpisode: 1,
    pageUrl: galleryUrl,
    referer: galleryUrl
  }];

  var drama = {
    id: host.dramaId(gid),
    source: host.source,
    sourceId: gid,
    title: title,
    name: title,
    desc: desc,
    intro: desc,
    cover: cover,
    coverUrl: cover,
    tags: tags,
    categoryName: tags[0] || "寫真",
    remark: photoCount > 0 ? (photoCount + "P") : "",
    image: true,
    comic: true,
    totalEpisode: 1,
    episodeCount: 1
  };
  if (tags.length > 0) drama.badges = tags.slice(0, 2);
  return { drama: drama, chapters: chapters };
}

function comicPages(task) {
  var ch = (task && task.chapter) || {};
  var pageUrl = str(ch.pageUrl || "");
  var gid = "";
  var pm = /\/gallery\/([A-Za-z0-9_-]{6,64})/.exec(pageUrl);
  if (pm) {
    gid = pm[1];
  } else {
    var parts = str(ch.id || "").split(":");
    if (parts.length >= 2 && /^[A-Za-z0-9_-]{6,64}$/.test(parts[1])) {
      gid = parts[1];
    }
  }
  if (!gid) throw new Error("GravureLab 圖集地址無效");

  var html = fetchOk("/gallery/" + gid, BASE + "/gallery/" + gid);
  var pages = [];
  var seen = {};
  function addUrl(u) {
    var clean = decodeHtml(u);
    if (!clean) return;
    if (clean.indexOf("//") === 0) clean = "https:" + clean;
    if (!/^https?:\/\//i.test(clean)) return;
    if (!seen[clean]) {
      seen[clean] = true;
      pages.push({ url: clean });
    }
  }

  // 主圖與後續圖：先取 lazy-img src，再取 data-image-url，去重保序
  var imgRe = /<img[^>]*class="lazy-img[^"]*"[^>]*\ssrc="([^"]+)"/gi;
  var im;
  while ((im = imgRe.exec(html)) !== null) {
    addUrl(im[1]);
  }
  var dataRe = /data-image-url="([^"]+)"/gi;
  var dm;
  while ((dm = dataRe.exec(html)) !== null) {
    addUrl(dm[1]);
  }

  if (!pages.length) {
    throw new Error("GravureLab 此圖集暫無圖片");
  }
  return { pages: pages };
}

function suggestions(query) {
  try {
    var keyword = stripTags(query);
    if (!keyword || keyword.length > 128) return [];
    var cacheKey = "suggest:" + keyword;
    var cached = cacheGet(cacheKey);
    if (Array.isArray(cached)) return cached;
    var result = search(1, keyword);
    var items = (result && result.items) || [];
    var names = [];
    for (var i = 0; i < items.length && names.length < 8; i++) {
      var title = str(items[i] && items[i].title).trim();
      if (title && title !== keyword && names.indexOf(title) < 0) {
        names.push(title);
      }
    }
    cacheSet(cacheKey, names, 5 * 60 * 1000);
    return names;
  } catch (e) {
    return [];
  }
}

function validRecommendation(genre, cursor) {
  return true;
}

function recommendations(genre, cursor, seen) {
  var page = cursor && typeof cursor.page === "number" && cursor.page > 0
    ? Math.floor(cursor.page) : 1;
  var cat = validCategory(genre) && str(genre) ? str(genre) : "hot";
  var result = catalogPage(page, cat);
  var seenSet = {};
  if (Array.isArray(seen)) {
    for (var i = 0; i < seen.length; i++) seenSet[str(seen[i])] = true;
  }
  var items = ((result && result.items) || []).filter(function (it) {
    return it && !seenSet[str(it.id)];
  });
  var hasMore = Boolean(result && result.hasMore);
  return {
    items: items,
    cursor: hasMore ? { page: page + 1 } : null,
    hasMore: hasMore
  };
}

function resolveMedia(task) {
  throw new Error("圖片模組不支援影片播放，請用圖集閱讀器");
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  comicPages: comicPages,
  suggestions: suggestions,
  validRecommendation: validRecommendation,
  recommendations: recommendations,
  resolveMedia: resolveMedia
};
