var BASES = [
  "https://www.4kcz.com",
  "https://www.cz4k.com",
  "https://czzy.top"
];
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var activeBase = BASES[0];

var CATEGORIES = [
  { id: "movie_bt", name: "近日更新" },
  { id: "zuixindianying", name: "最新電影" },
  { id: "dbtop250", name: "豆瓣Top250" },
  { id: "gaofenyingshi", name: "高分影視" },
  { id: "huayudianying", name: "華語電影" },
  { id: "oumeidianying", name: "歐美電影" },
  { id: "ribendianying", name: "日本電影" },
  { id: "hanguodianying", name: "韓國電影" },
  { id: "yindudianying", name: "印度電影" },
  { id: "eluosidianying", name: "俄羅斯電影" },
  { id: "jianadadianying", name: "加拿大電影" },
  { id: "dongmanjuchangban", name: "劇場版" },
  { id: "gcj", name: "國產劇" },
  { id: "meijutt", name: "美劇" },
  { id: "hanjutv", name: "韓劇" },
  { id: "riju", name: "日劇" },
  { id: "haiwaijuqita", name: "海外劇其他" },
  { id: "fanju", name: "番劇" }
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
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function stripTags(text) {
  return decodeHtml(str(text).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function absUrl(url, base) {
  var u = decodeHtml(url);
  if (!u || u.indexOf("data:image") === 0 || u.indexOf("blank.gif") >= 0) return "";
  if (/^https?:\/\//i.test(u)) return u;
  if (u.indexOf("//") === 0) return "https:" + u;
  var b = base || activeBase;
  if (u.charAt(0) === "/") return b + u;
  return b + "/" + u;
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function fetchPath(path, referer) {
  var lastErr = null;
  for (var i = 0; i < BASES.length; i++) {
    var base = i === 0 ? activeBase : BASES[i];
    if (i > 0 && base === activeBase) continue;
    try {
      var res = host.fetch({
        url: base + path,
        headers: {
          "User-Agent": UA,
          "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
          "Accept-Language": "zh-CN,zh;q=0.9,zh-TW;q=0.8",
          "Referer": referer || (base + "/")
        },
        timeoutMs: 20000,
        limit: 8 * 1024 * 1024,
        acceptStatus: [400, 403, 404, 500]
      });
      var st = (res && res.status) || 200;
      var body = str(res && res.body);
      // 站方用 SafeLine WAF，機房 IP 會被擋（403＋攔截頁）；報清楚啲
      if (body.indexOf("safeline") >= 0 || body.indexOf("slg-title") >= 0) {
        lastErr = new Error("廠長資源拒絕存取（WAF 攔截），請稍後再試或檢查網絡");
        continue;
      }
      if (st >= 200 && st < 300 && body.length > 20) {
        activeBase = base;
        return body;
      }
      lastErr = new Error("廠長資源請求失敗（HTTP " + st + "）");
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("廠長資源無法連線");
}

function fetchUrl(url, referer) {
  // 絕對 URL 單次請求（播放器頁唔喺 BASES 入面，唔行 fetchPath 輪換）
  var res = host.fetch({
    url: url,
    headers: {
      "User-Agent": UA,
      "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9,zh-TW;q=0.8",
      "Referer": referer || (activeBase + "/")
    },
    timeoutMs: 20000,
    limit: 8 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var st = (res && res.status) || 200;
  var body = str(res && res.body);
  if (st >= 200 && st < 300 && body.length > 20) return body;
  throw new Error("廠長資源請求失敗（HTTP " + st + "）");
}

function parseCards(html, categoryName) {
  var items = [];
  var seen = {};
  var blocks = str(html).split(/<li>/i);
  for (var i = 1; i < blocks.length; i++) {
    var chunk = blocks[i].slice(0, 2000);
    var idM = /href="(?:https?:\/\/[^/]+)?\/movie\/(\d+)\.html"/i.exec(chunk);
    if (!idM) continue;
    var vid = idM[1];
    if (seen[vid]) continue;
    seen[vid] = true;

    var titleM = /<h3 class="dytit"[^>]*>\s*<a[^>]*>([\s\S]*?)<\/a>/i.exec(chunk) ||
      /alt="([^"]+)"/i.exec(chunk);
    var title = titleM ? stripTags(titleM[1]) : ("影視 " + vid);

    var imgM = /data-original="([^"]+)"/i.exec(chunk) ||
      /<img[^>]*src="(?!data:image)([^"]+)"/i.exec(chunk);
    var cover = imgM ? absUrl(imgM[1]) : "";

    var jidiM = /<div class="jidi"[^>]*>\s*<span>([\s\S]*?)<\/span>/i.exec(chunk);
    var hdM = /<div class="hdinfo"[^>]*>\s*<span[^>]*>([\s\S]*?)<\/span>/i.exec(chunk);
    var remark = jidiM ? stripTags(jidiM[1]) : (hdM ? stripTags(hdM[1]) : "");

    items.push({
      id: host.dramaId(vid),
      source: host.source,
      sourceId: vid,
      title: title,
      name: title,
      remark: remark,
      desc: remark,
      intro: "",
      cover: cover,
      coverUrl: cover,
      categoryName: categoryName || "",
      totalEpisode: 1,
      episodeCount: 1
    });
  }
  return items;
}

function hasNextPage(html, currentPage) {
  var next = currentPage + 1;
  var text = str(html);
  return text.indexOf("/page/" + next) >= 0 ||
    text.indexOf("&p=" + next) >= 0 ||
    text.indexOf("&amp;p=" + next) >= 0 ||
    /下一页|下一頁/i.test(text);
}

function validCategory(category) {
  return !!CAT_MAP[str(category)];
}

function categories() {
  return CATEGORIES.map(function (c) { return { id: c.id, name: c.name }; });
}

function filters() {
  return [];
}

function catalogPage(page, category) {
  var current = pageOf(page);
  var cat = CAT_MAP[str(category)] || CATEGORIES[0];
  var path = "/" + cat.id + (current > 1 ? ("/page/" + current) : "");
  var html = fetchPath(path);
  var items = parseCards(html, cat.name);
  return { items: items, hasMore: items.length > 0 && hasNextPage(html, current) };
}

function search(page, query) {
  var kw = stripTags(query);
  if (!kw) return { items: [], hasMore: false };
  var current = pageOf(page);
  var path = "/nimasile?q=" + encodeURIComponent(kw) + (current > 1 ? ("&f=_all&p=" + current) : "");
  var html = fetchPath(path);
  var items = parseCards(html, "");
  return { items: items, hasMore: items.length > 0 && hasNextPage(html, current) };
}

function detail(sourceId) {
  var sid = str(sourceId).trim();
  var pre = host.source + ":";
  if (sid.indexOf(pre) === 0) sid = sid.slice(pre.length);
  sid = sid.replace(/[^\d]/g, "");
  if (!sid) throw new Error("廠長資源編號無效");

  var html = fetchPath("/movie/" + sid + ".html");
  var titleM = /<div class="moviedteail_tt"[^>]*>\s*<h1>([\s\S]*?)<\/h1>/i.exec(html) ||
    /<h3 class="dy_tit_big[^"]*"[^>]*>([\s\S]*?)(?:<var|<\/h3>)/i.exec(html);
  var title = titleM ? stripTags(titleM[1]) : ("影視 " + sid);

  var imgM = /<div class="dyimg[^"]*"[^>]*>\s*<img[^>]*src="([^"]+)"/i.exec(html) ||
    /<meta\s+property="og:image"\s+content="([^"]+)"/i.exec(html);
  var cover = imgM ? absUrl(imgM[1]) : "";

  var introM = /<div class="yp_context">([\s\S]*?)<\/div>/i.exec(html) ||
    /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html);
  var intro = introM ? stripTags(introM[1]) : "";

  var tags = [];
  var typeM = /类型：([\s\S]*?)<\/li>/i.exec(html);
  if (typeM) {
    var tRe = /<a[^>]*>([^<]+)<\/a>/gi;
    var tm;
    while ((tm = tRe.exec(typeM[1])) !== null && tags.length < 10) {
      var t = stripTags(tm[1]);
      if (t && tags.indexOf(t) < 0) tags.push(t);
    }
  }

  var chapters = [];
  var listM = /<div class="paly_list_btn">([\s\S]*?)<\/div>/i.exec(html);
  if (listM) {
    var epRe = /<a[^>]*href="(?:https?:\/\/[^/]+)?(\/v_play\/([^"]+)\.html)"[^>]*>([\s\S]*?)<\/a>/gi;
    var em;
    while ((em = epRe.exec(listM[1])) !== null) {
      var epPath = em[1];
      var playKey = em[2];
      var epName = stripTags(em[3]) || ("第" + (chapters.length + 1) + "集");
      var numM = /(\d+)/.exec(epName);
      var epNo = numM ? parseInt(numM[1], 10) : (chapters.length + 1);
      chapters.push({
        id: host.chapterId(sid, playKey),
        source: host.source,
        title: epName,
        name: epName,
        currentEpisode: epNo,
        pageUrl: activeBase + epPath,
        referer: activeBase + "/movie/" + sid + ".html"
      });
    }
  }

  // 集數只顯示純數字：全部有集數就按集數升序排；否則按站方順序編 1..N
  var lastLabel = chapters.length ? chapters[chapters.length - 1].title : "";
  var allNumbered = chapters.length > 0 && chapters.every(function (c) { return c.currentEpisode > 0; });
  if (allNumbered) {
    chapters.sort(function (a, b) { return a.currentEpisode - b.currentEpisode; });
    chapters.forEach(function (c) { c.title = String(c.currentEpisode); c.name = c.title; });
  } else {
    chapters.forEach(function (c, i) { c.title = String(i + 1); c.name = c.title; c.currentEpisode = i + 1; });
  }

  return {
    drama: {
      id: host.dramaId(sid),
      source: host.source,
      sourceId: sid,
      title: title,
      name: title,
      remark: lastLabel,
      desc: intro,
      intro: intro,
      cover: cover,
      coverUrl: cover,
      tags: tags,
      categoryName: tags[0] || "影視",
      totalEpisode: chapters.length,
      episodeCount: chapters.length
    },
    chapters: chapters
  };
}

function resolveMedia(task) {
  var ch = (task && task.chapter) || {};
  var pageUrl = str(ch.pageUrl || "");
  var path = pageUrl.replace(/^https?:\/\/[^/]+/i, "");
  if (!path) {
    var parts = str(ch.id || "").split(":");
    var key = parts[parts.length - 1] || "";
    if (key) path = "/v_play/" + key + ".html";
  }
  if (!path) throw new Error("廠長資源播放地址無效");

  var playUrl = pageUrl || (activeBase + path);
  var html = fetchPath(path, ch.referer || activeBase + "/");

  // 播放頁 iframe 嘅 src 係播放器頁（py.php），唔係串流地址；入面 url=
  // 參數係加密 token（"videos"＋base64url 亂碼），絕對唔可以直接當串流用。
  var iframeM = /<iframe[^>]*class="[^"]*viframe[^"]*"[^>]*src="([^"]+)"/i.exec(html) ||
    /<iframe[^>]*src="([^"]*py\.php[^"]*)"/i.exec(html);
  if (!iframeM) throw new Error("廠長資源未找到播放地址");
  var playerUrl = absUrl(decodeHtml(iframeM[1]), activeBase);
  if (!/^https?:\/\//i.test(playerUrl)) throw new Error("廠長資源未找到播放地址");

  // 播放器頁要帶 Referer＝播放頁先回 200（無 Referer 會 403）
  var playerHtml = fetchUrl(playerUrl, playUrl);

  // 真串流喺播放器頁：const mysvg = 'https://...bytetos.com/...&name=bgm.mp4'，
  // 之後 art.url = mysvg（ArtPlayer 5.2.1，MP4 直鏈，帶簽名＋有效期）
  var streamM = /const\s+mysvg\s*=\s*['"]([^'"]+)['"]/i.exec(playerHtml) ||
    /(https?:\/\/[a-z0-9-]+\.bytetos\.com\/[^'"\s<>]+)/i.exec(playerHtml);
  var finalUrl = streamM ? streamM[1] : "";
  if (!finalUrl || !/^https?:\/\//i.test(finalUrl)) throw new Error("廠長資源未找到播放地址");

  return {
    url: finalUrl,
    referer: playerUrl,
    quality: 1080,
    label: "MP4",
    credentials: {
      userAgent: UA,
      referer: playerUrl
    },
    variants: [{
      url: finalUrl,
      referer: playerUrl,
      quality: 1080,
      label: "MP4",
      credentials: { userAgent: UA, referer: playerUrl }
    }]
  };
}

function suggestions(query) {
  try {
    var res = search(1, query);
    var out = [];
    for (var i = 0; i < res.items.length && out.length < 8; i++) {
      var t = res.items[i].title;
      if (t && out.indexOf(t) < 0) out.push(t);
    }
    return out;
  } catch (e) {
    return [];
  }
}

function validRecommendation() { return true; }

function recommendations(genre, cursor, seen) {
  var page = (typeof cursor === "number" && cursor > 0) ? Math.floor(cursor) : 1;
  var exclude = {};
  if (Array.isArray(seen)) {
    seen.forEach(function (v) { exclude[str(v)] = true; });
  }
  var res = catalogPage(page, validCategory(genre) ? genre : "movie_bt");
  var items = res.items.filter(function (it) { return !exclude[it.id] && !exclude[it.sourceId]; });
  return { items: items, cursor: page + 1, hasMore: res.hasMore };
}

function coverAddress(drama, sourceId) {
  if (drama && (drama.cover || drama.coverUrl)) return drama.cover || drama.coverUrl;
  var sid = str(sourceId || (drama && drama.sourceId)).trim();
  return sid ? detail(sid).drama.cover : "";
}

function needsExtraMetadata(drama) {
  return !drama || (!drama.intro && !drama.desc);
}

function extraMetadata(drama, sourceId) {
  try {
    var sid = str(sourceId || (drama && drama.sourceId)).trim();
    return sid ? detail(sid).drama : null;
  } catch (e) {
    return null;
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
  suggestions: suggestions,
  validRecommendation: validRecommendation,
  recommendations: recommendations,
  coverAddress: coverAddress,
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata
};
