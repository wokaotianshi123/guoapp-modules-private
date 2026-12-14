// 只有 aigm.tv 先係真站：gimy.tv 會將所有路徑 301 去 aigm.tv 首頁，
// 當後備 base 用只會靜默攞錯頁（詳情變「影視 <sid>」＋共 1 集、
// 播放報「未找到播放密鑰」），所以唔可以留喺 BASES 入面。
// www.aigm.tv 同樣 301 死循環，唔係可用後備。
var BASES = [
  "https://aigm.tv"
];
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var activeBase = BASES[0];

var CATEGORIES = [
  { id: "22", name: "電視劇" },
  { id: "21", name: "電影" },
  { id: "24", name: "動漫" },
  { id: "49", name: "綜藝" },
  { id: "54", name: "短劇" },
  { id: "33", name: "陸劇" },
  { id: "40", name: "韓劇" },
  { id: "36", name: "美劇" },
  { id: "35", name: "日劇" },
  { id: "34", name: "台劇" },
  { id: "41", name: "港劇" },
  { id: "42", name: "紀錄片" },
  { id: "26", name: "動作片" },
  { id: "27", name: "喜劇片" },
  { id: "28", name: "愛情片" },
  { id: "29", name: "科幻片" },
  { id: "30", name: "恐怖片" },
  { id: "31", name: "劇情片" },
  { id: "32", name: "戰爭片" },
  { id: "44", name: "動畫電影" },
  { id: "51", name: "海外劇" },
  { id: "58", name: "AI漫劇" }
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
  if (!u || u.indexOf("data:image") === 0) return "";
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

function extractCookies(headers) {
  if (!headers) return "";
  var raw = headers["set-cookie"] || headers["Set-Cookie"] || "";
  if (Array.isArray(raw)) raw = raw.join("; ");
  if (!raw) return "";
  var out = [];
  var parts = str(raw).split(/,(?=[^ ;]+=)/);
  for (var i = 0; i < parts.length; i++) {
    var kv = parts[i].split(";")[0].trim();
    if (kv && kv.indexOf("=") > 0) out.push(kv);
  }
  return out.join("; ");
}

function unwrapJsonHtml(body) {
  // 站方會按 Accept 內容協商：帶 application/json 時會將成頁 HTML 包成
  // JSON 字串回傳（仲要係雙重轉義，\" 仲喺度），解析前要解返開。
  // 無包裝嘅正常 HTML 原樣返，唔郁佢。
  var s = str(body);
  var t = s.trim();
  if (t.charAt(0) !== '"') return s;
  try {
    var d = JSON.parse(t);
    if (typeof d !== "string" || d.indexOf("<") < 0) return s;
    s = d;
  } catch (e) {
    return s;
  }
  if (s.indexOf('\\"') >= 0 || s.indexOf("\\u") >= 0) {
    s = s.replace(/\\"/g, '"').replace(/\\\//g, "/").replace(/\\n/g, "\n")
      .replace(/\\r/g, "\r").replace(/\\t/g, "\t")
      .replace(/\\u([0-9a-fA-F]{4})/g, function (m, h) { return String.fromCharCode(parseInt(h, 16)); });
  }
  return s;
}

function fetchRaw(path, referer, cookie) {
  var lastErr = null;
  for (var i = 0; i < BASES.length; i++) {
    var base = i === 0 ? activeBase : BASES[i];
    if (i > 0 && base === activeBase) continue;
    try {
      var hdrs = {
        "User-Agent": UA,
        // 唔好帶 application/json：站方見到會將 HTML 包成 JSON 字串回傳，
        // parseCards 搵唔到卡片，全部 tab 變空白
        "Accept": "text/html,application/xhtml+xml,*/*;q=0.8",
        "Accept-Language": "zh-TW,zh;q=0.9,zh-CN;q=0.8",
        "Referer": referer || (base + "/")
      };
      if (cookie) hdrs["Cookie"] = cookie;
      var res = host.fetch({
        url: base + path,
        headers: hdrs,
        timeoutMs: 20000,
        limit: 8 * 1024 * 1024,
        acceptStatus: [400, 403, 404, 500]
      });
      var st = (res && res.status) || 200;
      var body = unwrapJsonHtml(str(res && res.body));
      // 首頁陷阱：有啲域名／重定向會將 /play/、/type/ 等路徑指去首頁；
      // 首頁 <title> 固定係「Gimy愛劇迷-海量高清視頻線上看」，唔係任何
      // 詳情／目錄頁，收到即當失敗，唔好當正常頁面解析
      if (path !== "/" && body.indexOf("<title>Gimy愛劇迷-海量高清視頻線上看</title>") >= 0) {
        lastErr = new Error("Gimy請求返回首頁（地址重定向），請稍後再試");
        continue;
      }
      if (st >= 200 && st < 300 && body.length > 20 && body.indexOf("_cf_chl_opt") < 0) {
        activeBase = base;
        return { body: body, cookie: extractCookies(res && res.headers) };
      }
      lastErr = new Error("Gimy請求失敗（HTTP " + st + "）");
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("Gimy無法連線");
}

function fetchPath(path, referer, cookie) {
  return fetchRaw(path, referer, cookie).body;
}

function episodeCountFromScore(score) {
  var s = str(score).trim();
  if (!s) return 0;
  // 只有「完結」標記先係真正總集數：N集全 / 全N集。
  // 「更新至/更新第N集」只係「更新到第 N 集」，唔係總集數——站方數據
  // 可以滯後（重生的鈿女卡片話「更新第04集」，詳情頁實際有 10 集而且
  // 全部有真實串流），當總集數顯示會同詳情頁唔一致，所以唔填，等 app
  // 唔顯示集數行，詳情頁先係準。
  var m = /(\d+)\s*集全/.exec(s) || /全\s*(\d+)\s*集/.exec(s);
  if (!m) return 0;
  var n = parseInt(m[1], 10);
  return (n > 0 && n < 10000) ? n : 0;
}

function parseCards(html, categoryName) {
  var items = [];
  var seen = {};
  var blocks = str(html).split(/<div class="vc">/i);
  for (var i = 1; i < blocks.length; i++) {
    var chunk = blocks[i].slice(0, 2500);
    var idM = /href="\/play\/([A-Za-z0-9_-]+)"/i.exec(chunk);
    if (!idM) continue;
    var vid = idM[1];
    if (seen[vid]) continue;
    seen[vid] = true;

    var titleM = /<a class="vc__title"[^>]*>([\s\S]*?)<\/a>/i.exec(chunk) ||
      /alt="([^"]+)"/i.exec(chunk);
    var title = titleM ? stripTags(titleM[1]) : ("影視 " + vid);

    var imgM = /<img[^>]*src="(?!data:image)([^"]+)"/i.exec(chunk) ||
      /data-bg="([^"]+)"/i.exec(chunk);
    var cover = imgM ? absUrl(imgM[1]) : "";

    var remM = /<span class="vc__score"[^>]*>([\s\S]*?)<\/span>/i.exec(chunk);
    var remark = remM ? stripTags(remM[1]) : "";

    var subM = /<div class="vc__sub"[^>]*>([\s\S]*?)<\/div>/i.exec(chunk);
    var sub = subM ? stripTags(subM[1]) : "";

    var storyM = /<em>簡介:<\/em>([\s\S]*?)<\/div>/i.exec(chunk);
    var intro = storyM ? stripTags(storyM[1]) : "";

    // 卡片 vc__score 只有「完結」標記（N集全／全N集）先係真正總集數；
    // 「更新至/更新第N集」只係更新到第幾集，唔係總數，唔填，等 app
    // 唔顯示集數行，唔好寫死 1 集
    var epCount = episodeCountFromScore(remark);
    var item = {
      id: host.dramaId(vid),
      source: host.source,
      sourceId: vid,
      title: title,
      name: title,
      remark: remark,
      desc: intro || remark,
      intro: intro,
      cover: cover,
      coverUrl: cover,
      categoryName: categoryName || sub || ""
    };
    if (epCount > 0) {
      item.totalEpisode = epCount;
      item.episodeCount = epCount;
    }
    items.push(item);
  }
  return items;
}

function hasNextPage(html, currentPage, count) {
  var next = currentPage + 1;
  var text = str(html);
  if (text.indexOf("-" + next + ".html") >= 0 || /下一頁|下一页/i.test(text)) return true;
  return count >= 24;
}

function validCategory(category) {
  return !!CAT_MAP[str(category)];
}

function categories() {
  return CATEGORIES.map(function (c) { return { id: c.id, name: c.name }; });
}

var SORTS = {
  "time_add": "最新上架",
  "time": "最近更新",
  "hits_week": "本週熱門",
  "hits": "人氣最高"
};

function filters() {
  return [{
    id: "sort",
    name: "排序",
    options: [
      { id: "", name: "預設" },
      { id: "time_add", name: "最新上架" },
      { id: "time", name: "最近更新" },
      { id: "hits_week", name: "本週熱門" },
      { id: "hits", name: "人氣最高" }
    ]
  }];
}

function catalogPage(page, category, opts) {
  var current = pageOf(page);
  var cat = CAT_MAP[str(category)] || CATEGORIES[0];
  var sort = (opts && typeof opts.sort === "string") ? opts.sort : "";
  var path;
  if (sort && SORTS[sort]) {
    // 站方 /show/ 列表：/show/{id}--{sort}---------.html，分頁 /show/{id}--{sort}------{p}---.html
    path = current > 1
      ? ("/show/" + cat.id + "--" + sort + "------" + current + "---.html")
      : ("/show/" + cat.id + "--" + sort + "---------.html");
  } else {
    path = current > 1
      ? ("/type/" + cat.id + "-" + current + ".html")
      : ("/type/" + cat.id + ".html");
  }
  var html = fetchPath(path);
  var items = parseCards(html, cat.name);
  return { items: items, hasMore: items.length > 0 && hasNextPage(html, current, items.length) };
}

function search(page, query) {
  var kw = stripTags(query);
  if (!kw) return { items: [], hasMore: false };
  var current = pageOf(page);

  try {
    var path = current > 1
      ? ("/search/" + encodeURIComponent(kw) + "----------" + current + "---.html")
      : ("/search/-------------.html?wd=" + encodeURIComponent(kw));
    var html = fetchPath(path);
    var items = parseCards(html, "");
    if (items.length > 0) {
      return { items: items, hasMore: hasNextPage(html, current, items.length) };
    }
  } catch (e) {}

  if (current > 1) return { items: [], hasMore: false };
  var lower = kw.toLowerCase();
  var fallbackPaths = ["/", "/type/22.html", "/type/21.html", "/type/24.html", "/type/49.html"];
  var matched = [];
  var seen = {};
  for (var i = 0; i < fallbackPaths.length; i++) {
    try {
      var pageHtml = fetchPath(fallbackPaths[i]);
      var cards = parseCards(pageHtml, "");
      for (var j = 0; j < cards.length; j++) {
        var it = cards[j];
        if (seen[it.sourceId]) continue;
        if (it.title.toLowerCase().indexOf(lower) >= 0) {
          seen[it.sourceId] = true;
          matched.push(it);
        }
      }
    } catch (e2) {}
  }
  return { items: matched, hasMore: false };
}

function detail(sourceId) {
  var sid = str(sourceId).trim();
  var pre = host.source + ":";
  if (sid.indexOf(pre) === 0) sid = sid.slice(pre.length);
  sid = sid.replace(/[^A-Za-z0-9_-]/g, "");
  if (!sid) throw new Error("Gimy編號無效");

  var html = fetchPath("/play/" + sid);
  // 詳情頁結構驗證：攞錯頁（例如重定向去首頁）時唔好扮有結果；
  // 冇 vi__title／episodes-grid／vi__pic 任何一樣，即係唔係詳情頁，
  // 直接報錯，唔好回「影視 <sid>」＋假嘅共 1 集
  if (html.indexOf("vi__title") < 0 && html.indexOf("episodes-grid") < 0 && html.indexOf("vi__pic") < 0) {
    throw new Error("Gimy詳情頁載入異常，請稍後再試");
  }
  var titleM = /<div class="vi__title[^"]*">\s*<h1>\s*<a[^>]*>([\s\S]*?)<\/a>/i.exec(html) ||
    /<title>([\s\S]*?)<\/title>/i.exec(html);
  var title = titleM ? stripTags(titleM[1]).split("-")[0].trim() : ("影視 " + sid);

  var imgM = /<div class="vi__pic"[^>]*>\s*<img[^>]*src="([^"]+)"/i.exec(html);
  var cover = imgM ? absUrl(imgM[1]) : "";

  var introM = /<div class="vi__story[^"]*"[^>]*>([\s\S]*?)<\/div>/i.exec(html);
  var intro = introM ? stripTags(introM[1]) : "";

  var tags = [];
  var tagBoxM = /<div class="vi__tags"[^>]*>([\s\S]*?)<\/div>/i.exec(html);
  if (tagBoxM) {
    var tRe = /<a[^>]*>([\s\S]*?)<\/a>/gi;
    var tm;
    while ((tm = tRe.exec(tagBoxM[1])) !== null && tags.length < 10) {
      var t = stripTags(tm[1]);
      if (t && tags.indexOf(t) < 0) tags.push(t);
    }
  }

  var badges = [];
  for (var bi = 0; bi < tags.length; bi++) {
    if (/^\d{4}$/.test(tags[bi])) { badges.push(tags[bi]); break; }
  }

  var cast = [];
  var castM = /<em>主演：<\/em><span class="vi__actors">([\s\S]*?)<\/span>/i.exec(html);
  if (castM) {
    var cRe = /<a[^>]*>([\s\S]*?)<\/a>/gi;
    var cm;
    while ((cm = cRe.exec(castM[1])) !== null && cast.length < 12) {
      var cn = stripTags(cm[1]);
      if (cn) cast.push({ name: cn, actor: cn });
    }
  }
  var dirM = /<em>導演：<\/em><span class="vi__actors">([\s\S]*?)<\/span>/i.exec(html);
  if (dirM) {
    var dRe = /<a[^>]*>([\s\S]*?)<\/a>/gi;
    var dm;
    while ((dm = dRe.exec(dirM[1])) !== null) {
      var dn = stripTags(dm[1]);
      if (dn) cast.push({ name: dn, role: "導演" });
    }
  }

  var chapters = [];
  var gridM = /<div class="episodes-grid eps"[^>]*>([\s\S]*?)<\/div>/i.exec(html);
  if (gridM) {
    var epRe = /<a[^>]*href="(\/play\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
    var em;
    while ((em = epRe.exec(gridM[1])) !== null) {
      var epPath = em[1];
      var epName = stripTags(em[2]);
      var epKeyM = /[?&]ep=([^&]+)/i.exec(epPath);
      var epKey = epKeyM ? epKeyM[1] : "1-1";
      var numM = /(\d+)/.exec(epName);
      var epNo = numM ? parseInt(numM[1], 10) : (chapters.length + 1);
      // 集數標題只顯示純數字（1、2、3…），唔用站方「第01集」
      var epTitle = String(epNo);
      chapters.push({
        id: host.chapterId(sid, epKey),
        source: host.source,
        title: epTitle,
        name: epTitle,
        currentEpisode: epNo,
        pageUrl: activeBase + epPath,
        referer: activeBase + "/play/" + sid
      });
    }
  }

  if (!chapters.length) {
    chapters.push({
      id: host.chapterId(sid, "1-1"),
      source: host.source,
      title: "1",
      name: "1",
      currentEpisode: 1,
      pageUrl: activeBase + "/play/" + sid,
      referer: activeBase + "/play/" + sid
    });
  }

  return {
    drama: {
      id: host.dramaId(sid),
      source: host.source,
      sourceId: sid,
      title: title,
      name: title,
      remark: chapters.length > 1 ? ("共" + chapters.length + "集") : "正片",
      desc: intro,
      intro: intro,
      cover: cover,
      coverUrl: cover,
      tags: tags,
      badges: badges,
      cast: cast,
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
    var did = str(task && task.dramaId || "").split(":")[1] || "";
    var key = parts[parts.length - 1] || "1-1";
    if (did) path = "/play/" + did + (key === "1-1" ? "" : ("?ep=" + encodeURIComponent(key)));
  }
  if (!path) throw new Error("Gimy播放地址無效");

  var pageRes = fetchRaw(path, ch.referer || activeBase + "/");
  var pkM = /id="player-frame"[^>]*data-pk="([^"]+)"/i.exec(pageRes.body) ||
    /data-pk="([^"]+)"/i.exec(pageRes.body);
  if (!pkM) throw new Error("Gimy未找到播放密鑰");
  var pk = pkM[1];

  var apiRaw = fetchPath("/api.php/pk/q?k=" + encodeURIComponent(pk), activeBase + path, pageRes.cookie);
  var json;
  try {
    json = JSON.parse(apiRaw);
  } catch (e) {
    throw new Error("Gimy播放數據解析失敗");
  }
  var list = (json && Array.isArray(json.l)) ? json.l : [];
  var variants = [];
  for (var i = 0; i < list.length; i++) {
    var item = list[i] || {};
    var u = str(item.u).trim();
    if (!/^https?:\/\//i.test(u)) continue;
    var isHls = /\.m3u8(?:[?#]|$)/i.test(u);
    variants.push({
      url: u,
      referer: activeBase + "/",
      quality: 1080,
      label: "線路" + (variants.length + 1) + " " + (isHls ? "HLS" : "MP4"),
      credentials: { userAgent: UA, referer: activeBase + "/" }
    });
  }
  if (!variants.length) throw new Error("Gimy暫無可用直連播放線路");
  var primary = variants[0];
  return {
    url: primary.url,
    referer: primary.referer,
    quality: primary.quality,
    label: primary.label,
    credentials: primary.credentials,
    variants: variants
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
  var res = catalogPage(page, validCategory(genre) ? genre : "22");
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
