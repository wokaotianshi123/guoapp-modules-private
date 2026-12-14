var BASES = [
  "https://www.mutedm.com",
  "https://www.mutefun.tv",
  "https://www.2kdm.com"
];
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var activeBase = BASES[0];

var CATEGORIES = [
  { id: "20", name: "日漫" },
  { id: "24", name: "美漫" },
  { id: "25", name: "特攝" },
  { id: "26", name: "日劇" },
  { id: "new", name: "今日更新" },
  { id: "newtab1", name: "新片上線" },
  { id: "week", name: "週期表" }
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
      if (st >= 200 && st < 300 && body.length > 20) {
        activeBase = base;
        return body;
      }
      lastErr = new Error("MuteFun請求失敗（HTTP " + st + "）");
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("MuteFun無法連線");
}

// 集數由卡片 <span class="poster-status"> 抽（之前寫死 1，全部錯）：
//   更新至10集 / 更新至第10集 -> 10；12集全 -> 12；共10集 -> 10
//   劇場版 / 電影 / 真人劇場版係單部影片 -> 1（事實，唔係估）
//   OVA 或者無狀態：抽唔到 -> 0，留空等 App 唔顯示（cover badge 只喺
//   episodes > 0 先出），唔寫死 1 誤導
function episodeCountOf(remark) {
  var r = str(remark).trim();
  if (!r) return 0;
  var m = /更新至(?:第)?\s*(\d+)\s*[集话話]/i.exec(r) ||
    /(\d+)\s*[集话話]全/.exec(r) ||
    /共\s*(\d+)\s*[集话話]/.exec(r) ||
    /第\s*(\d+)\s*[集话話]/.exec(r);
  if (m) {
    var n = parseInt(m[1], 10);
    return n > 0 ? n : 0;
  }
  if (/[劇剧][場场]版|[電电]影|真人[劇剧][場场]版/.test(r)) return 1;
  return 0;
}

function parseCards(html, categoryName) {
  var items = [];
  var seen = {};
  var blocks = str(html).split(/<a class="video-card"/i);
  for (var i = 1; i < blocks.length; i++) {
    var chunk = blocks[i].slice(0, 2500);
    var idM = /href="(?:https?:\/\/[^/]+)?\/video\/(\d+)"/i.exec(chunk);
    if (!idM) continue;
    var vid = idM[1];
    if (seen[vid]) continue;
    seen[vid] = true;

    var titleM = /<span class="video-card-title"[^>]*>([\s\S]*?)<\/span>/i.exec(chunk);
    var title = titleM ? stripTags(titleM[1]) : ("番劇 " + vid);

    var imgM = /<img[^>]*src="(?!data:image)([^"]+)"/i.exec(chunk) ||
      /data-src="([^"]+)"/i.exec(chunk);
    var cover = imgM ? absUrl(imgM[1]) : "";

    var remM = /<span class="poster-status"[^>]*>([\s\S]*?)<\/span>/i.exec(chunk);
    var remark = remM ? stripTags(remM[1]) : "";
    var epCount = episodeCountOf(remark);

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
      totalEpisode: epCount,
      episodeCount: epCount
    });
  }
  return items;
}

function hasNextPage(html, currentPage) {
  var next = currentPage + 1;
  var text = str(html).replace(/&amp;/g, "&");
  return text.indexOf("?page=" + next) >= 0 ||
    text.indexOf("&page=" + next) >= 0 ||
    /rel="next"/i.test(text);
}

function validCategory(category) {
  return !!CAT_MAP[str(category)];
}

function categories() {
  return CATEGORIES.map(function (c) { return { id: c.id, name: c.name }; });
}

function filters() {
  // 站方篩選頁 /screen 會觸發圖片驗證碼（普通 fetch 攞唔到），
  // 分類頁本身亦冇篩選參數；有篩選 UI 唔等於用得，故意留空，
  // 唔好加個撳落去 403 嘅假篩選。
  return [];
}

function catalogPage(page, category) {
  var current = pageOf(page);
  var cat = CAT_MAP[str(category)] || CATEGORIES[0];
  var path;
  if (cat.id === "new") {
    if (current > 1) return { items: [], hasMore: false };
    path = "/new";
  } else if (cat.id === "newtab1") {
    path = "/new?tab=1" + (current > 1 ? ("&page=" + current) : "");
  } else if (cat.id === "week") {
    if (current > 1) return { items: [], hasMore: false };
    path = "/week";
  } else {
    path = "/category/" + cat.id + (current > 1 ? ("?page=" + current) : "");
  }
  var html = fetchPath(path);
  var items = parseCards(html, cat.name);
  var more = (cat.id === "new" || cat.id === "week")
    ? false
    : (items.length > 0 && hasNextPage(html, current));
  return { items: items, hasMore: more };
}

function search(page, query) {
  var kw = stripTags(query);
  if (!kw) return { items: [], hasMore: false };
  var current = pageOf(page);

  // Try native /search first; if WAF returns 403, fall back to catalog matching
  try {
    var html = fetchPath("/search?q=" + encodeURIComponent(kw) + (current > 1 ? ("&page=" + current) : ""));
    var items = parseCards(html, "");
    if (items.length > 0) {
      return { items: items, hasMore: hasNextPage(html, current) };
    }
  } catch (e) {}

  if (current > 1) return { items: [], hasMore: false };
  var lower = kw.toLowerCase();
  var fallbackPaths = ["/new", "/category/20", "/category/24", "/category/25", "/category/26"];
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
  sid = sid.replace(/[^\d]/g, "");
  if (!sid) throw new Error("MuteFun編號無效");

  var html = fetchPath("/video/" + sid);
  var titleM = /<h1>([\s\S]*?)<\/h1>/i.exec(html) ||
    /<title>([\s\S]*?)<\/title>/i.exec(html);
  var title = titleM ? stripTags(titleM[1]).replace(/\s*-\s*MuteFun.*$/i, "").trim() : ("番劇 " + sid);

  var imgM = /class="detail-poster[^"]*"[^>]*src="(?!data:image)([^"]+)"/i.exec(html) ||
    /<meta\s+property="og:image"\s+content="([^"]+)"/i.exec(html);
  var cover = imgM ? absUrl(imgM[1]) : "";

  var introM = /<p class="detail-summary"[^>]*>([\s\S]*?)<\/p>/i.exec(html) ||
    /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html);
  var intro = introM ? stripTags(introM[1]) : "";

  var metaM = /<div class="detail-meta"[^>]*>([\s\S]*?)<\/div>/i.exec(html);
  var remark = "";
  if (metaM) {
    var spanRe = /<span>([^<]+)<\/span>/gi;
    var sm;
    var parts = [];
    while ((sm = spanRe.exec(metaM[1])) !== null) {
      var val = stripTags(sm[1]);
      if (val) parts.push(val);
    }
    remark = parts.join(" · ");
  }

  var tags = [];
  var tagRe = /class="detail-genre"[^>]*>([\s\S]*?)<\/a>/gi;
  var tm;
  while ((tm = tagRe.exec(html)) !== null && tags.length < 10) {
    var t = stripTags(tm[1]);
    if (t && tags.indexOf(t) < 0) tags.push(t);
  }

  // Parse tab names by sourceId
  var tabMap = {};
  var tabRe = /id="video-\d+-source-(\d+)-tab"[\s\S]*?<span class="episode-source-name">([\s\S]*?)<\/span>/gi;
  var tbm;
  while ((tbm = tabRe.exec(html)) !== null) {
    tabMap[tbm[1]] = stripTags(tbm[2]);
  }

  // Parse episode panels; keep first non-empty line for clean continuous playback
  var chapters = [];
  var panelParts = html.split(/<div id="video-\d+-source-/i);
  for (var pi = 1; pi < panelParts.length; pi++) {
    var pChunk = panelParts[pi];
    var pidM = /^(\d+)"/i.exec(pChunk);
    if (!pidM) continue;
    var lineSid = pidM[1];
    if (pChunk.indexOf("episode-panel") < 0) continue;
    var lineLabel = tabMap[lineSid] || ("線路" + lineSid);

    var epRe = /href="(?:https?:\/\/[^/]+)?(\/video\/\d+\/play\/(\d+)\/(\d+))"[^>]*>[\s\S]*?<span class="episode-label">([\s\S]*?)<\/span>/gi;
    var em;
    while ((em = epRe.exec(pChunk)) !== null) {
      var epPath = em[1];
      var playSid = em[2];
      var epIdx = em[3];
      var epName = stripTags(em[4]);
      var numM = /(\d+)/.exec(epName);
      var epNo = numM ? parseInt(numM[1], 10) : (chapters.length + 1);
      var key = playSid + "-" + epIdx;
      // 集數標題只顯示數字（Hopeapp 慣例）；多線路只留首條線，
      // 免得同一集喺連續播放重複出現。
      var label = String(epNo);
      chapters.push({
        id: host.chapterId(sid, key),
        source: host.source,
        title: label,
        name: label,
        currentEpisode: epNo,
        pageUrl: activeBase + epPath,
        referer: activeBase + "/video/" + sid
      });
    }
    if (chapters.length > 0) break;
  }

  if (!chapters.length) {
    chapters.push({
      id: host.chapterId(sid, "2-1"),
      source: host.source,
      title: "1",
      name: "1",
      currentEpisode: 1,
      pageUrl: activeBase + "/video/" + sid + "/play/2/1",
      referer: activeBase + "/video/" + sid
    });
  }

  return {
    drama: {
      id: host.dramaId(sid),
      source: host.source,
      sourceId: sid,
      title: title,
      name: title,
      remark: remark,
      desc: intro || remark,
      intro: intro,
      cover: cover,
      coverUrl: cover,
      tags: tags,
      categoryName: tags[0] || "動漫",
      totalEpisode: chapters.length,
      episodeCount: chapters.length
    },
    chapters: chapters
  };
}

function unescapeJsString(raw) {
  try {
    return JSON.parse("\"" + raw.replace(/"/g, "\\\"") + "\"");
  } catch (e) {
    return str(raw).replace(/\\\//g, "/");
  }
}

function resolveMedia(task) {
  var ch = (task && task.chapter) || {};
  var pageUrl = str(ch.pageUrl || "");
  var path = pageUrl.replace(/^https?:\/\/[^/]+/i, "");
  if (!path) {
    var parts = str(ch.id || "").split(":");
    var did = str(task && task.dramaId || "").split(":")[1] || "";
    var keyParts = (parts[parts.length - 1] || "2-1").split("-");
    if (did && keyParts.length >= 2) {
      path = "/video/" + did + "/play/" + keyParts[0] + "/" + keyParts[1];
    }
  }
  if (!path) throw new Error("MuteFun播放地址無效");

  var html = fetchPath(path, ch.referer || activeBase + "/");
  var cfgM = /MXPRO_DPLAYER_CONFIG\s*=\s*\{[\s\S]*?\bsource\s*:\s*"((?:\\.|[^"\\])*)"/i.exec(html);
  var rawUrl = cfgM ? unescapeJsString(cfgM[1]) : "";

  if (!rawUrl) {
    var mediaM = /(https?:\\?\/\\?\/[^"'\s<>]+\.(?:m3u8|mp4)(?:[^"'\s<>]*))/i.exec(html);
    if (mediaM) rawUrl = unescapeJsString(mediaM[1]);
  }
  if (!rawUrl) throw new Error("MuteFun未找到播放地址");

  var finalUrl = absUrl(rawUrl, activeBase);
  var isHls = /\.m3u8(?:[?#]|$)/i.test(finalUrl);
  return {
    url: finalUrl,
    referer: activeBase + "/",
    quality: 1080,
    label: isHls ? "HLS" : "MP4",
    credentials: {
      userAgent: UA,
      referer: activeBase + "/"
    },
    variants: [{
      url: finalUrl,
      referer: activeBase + "/",
      quality: 1080,
      label: isHls ? "HLS" : "MP4",
      credentials: { userAgent: UA, referer: activeBase + "/" }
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
  var res = catalogPage(page, validCategory(genre) ? genre : "20");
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
