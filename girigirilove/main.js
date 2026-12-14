// 主站改用 bg 域名直連：anime.girigirilove.com 301 去 bg，但約三成機會
// 回 301 指返自己（無限重定向），每次燒 20-25 秒（2026-12-08 實測 13 次有 4 次）；
// 兩個 base 各等 20 秒會超過 app deadline。bg 係 301 指示嘅正式域名，直連
// 5/5 快（1.3-1.6 秒）；.icu 後備亦直連、無重定向。
var BASES = [
  "https://bg.girigirilove.com",
  "https://anime.girigirilove.icu"
];
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var activeBase = BASES[0];

var CATEGORIES = [
  { id: "2", name: "日番" },
  { id: "3", name: "美番" },
  { id: "21", name: "劇場版" },
  { id: "20", name: "真人番劇" },
  { id: "24", name: "BD副音軌" },
  { id: "26", name: "演唱會&周邊" }
];

var CAT_MAP = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CAT_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
}

// 站方類型清單（2026-12-08 真站核實，逐分類唔同；id 為站方簡體原文，
// name 為繁體顯示）。戰鬥唔喺站方清單，唔收。
function cls(id, name) { return { id: id, name: name }; }
var CLASS_MAP = {
  "2": [cls("乙女", "乙女"), cls("冒险", "冒險"), cls("剧情", "劇情"), cls("动作", "動作"), cls("后宫", "後宮"), cls("喜剧", "喜劇"), cls("奇幻", "奇幻"), cls("异世界", "異世界"), cls("恐怖", "恐怖"), cls("悬疑", "懸疑"), cls("战争", "戰爭"), cls("日常", "日常"), cls("机甲", "機甲"), cls("校园", "校園"), cls("热血", "熱血"), cls("爱情", "愛情"), cls("爱抖露", "愛抖露"), cls("百合", "百合"), cls("科幻", "科幻"), cls("职场", "職場"), cls("萌", "萌"), cls("运动", "運動"), cls("音乐", "音樂"), cls("魔法少女", "魔法少女")],
  "3": [cls("冒险", "冒險"), cls("剧情", "劇情"), cls("动作", "動作"), cls("后宫", "後宮"), cls("奇幻", "奇幻"), cls("恐怖", "恐怖"), cls("悬疑", "懸疑"), cls("战争", "戰爭"), cls("搞笑", "搞笑"), cls("校园", "校園"), cls("热血", "熱血"), cls("爱情", "愛情"), cls("科幻", "科幻"), cls("运动", "運動")],
  "21": [cls("冒险", "冒險"), cls("剧情", "劇情"), cls("动作", "動作"), cls("后宫", "後宮"), cls("喜剧", "喜劇"), cls("奇幻", "奇幻"), cls("异世界", "異世界"), cls("恐怖", "恐怖"), cls("悬疑", "懸疑"), cls("战争", "戰爭"), cls("日常", "日常"), cls("机甲", "機甲"), cls("校园", "校園"), cls("热血", "熱血"), cls("爱情", "愛情"), cls("爱抖露", "愛抖露"), cls("百合", "百合"), cls("科幻", "科幻"), cls("耽美", "耽美"), cls("运动", "運動"), cls("音乐", "音樂"), cls("魔法少女", "魔法少女")],
  "20": [cls("乙女", "乙女"), cls("冒险", "冒險"), cls("剧情", "劇情"), cls("动作", "動作"), cls("后宫", "後宮"), cls("喜剧", "喜劇"), cls("奇幻", "奇幻"), cls("异世界", "異世界"), cls("恐怖", "恐怖"), cls("悬疑", "懸疑"), cls("战争", "戰爭"), cls("日常", "日常"), cls("机甲", "機甲"), cls("校园", "校園"), cls("热血", "熱血"), cls("爱情", "愛情"), cls("爱抖露", "愛抖露"), cls("百合", "百合"), cls("科幻", "科幻"), cls("纪录片", "紀錄片"), cls("职场", "職場"), cls("萌", "萌"), cls("运动", "運動"), cls("音乐", "音樂"), cls("魔法少女", "魔法少女")],
  "24": [cls("乙女", "乙女"), cls("冒险", "冒險"), cls("剧情", "劇情"), cls("动作", "動作"), cls("后宫", "後宮"), cls("喜剧", "喜劇"), cls("奇幻", "奇幻"), cls("异世界", "異世界"), cls("恐怖", "恐怖"), cls("悬疑", "懸疑"), cls("战争", "戰爭"), cls("日常", "日常"), cls("机甲", "機甲"), cls("校园", "校園"), cls("热血", "熱血"), cls("爱情", "愛情"), cls("爱抖露", "愛抖露"), cls("百合", "百合"), cls("科幻", "科幻"), cls("运动", "運動"), cls("音乐", "音樂"), cls("魔法少女", "魔法少女")],
  "26": [cls("其他", "其他"), cls("周边活动", "周邊活動"), cls("演唱会", "演唱會")]
};

// 語言（逐分類唔同；24/26 冇語言篩選）
var LANG_MAP = {
  "2": [cls("国语", "國語"), cls("日语", "日語")],
  "3": [cls("国语", "國語"), cls("英语", "英語")],
  "21": [cls("中文", "中文"), cls("日语", "日語"), cls("英语", "英語")],
  "20": [cls("日语", "日語"), cls("泰语", "泰語"), cls("英语", "英語")]
};

// 改編來源／版本（只得日番有）
var ADAPT_OPTS = [cls("原创", "原創"), cls("小说改", "小說改"), cls("游戏改", "遊戲改"), cls("漫画改", "漫畫改")];
var VERSION_OPTS = [cls("TV番", "TV番"), cls("泡面番", "泡面番"), cls("轻动画", "輕動畫"), cls("OVA", "OVA")];

var SORT_OPTS = [
  { id: "", name: "全部" },
  { id: "time", name: "最新" },
  { id: "hits", name: "最熱" },
  { id: "score", name: "評分" }
];

var AREA_OPTS = [
  { id: "", name: "全部" },
  { id: "一月", name: "一月" },
  { id: "四月", name: "四月" },
  { id: "七月", name: "七月" },
  { id: "十月", name: "十月" }
];

function yearOptions() {
  var opts = [{ id: "", name: "全部" }];
  for (var y = 2026; y >= 2000; y--) opts.push({ id: String(y), name: String(y) });
  opts.push({ id: "2000至90年代", name: "2000至90年代" });
  return opts;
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
    var base = i === 0 ? activeBase : (BASES[0] === activeBase ? BASES[1] : BASES[0]);
    try {
      var res = host.fetch({
        url: base + path,
        headers: {
          "User-Agent": UA,
          "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
          "Accept-Language": "zh-TW,zh;q=0.9,zh-CN;q=0.8",
          "Referer": referer || (base + "/")
        },
        timeoutMs: 10000,
        limit: 8 * 1024 * 1024,
        acceptStatus: [400, 403, 404, 500]
      });
      var st = (res && res.status) || 200;
      var body = str(res && res.body);
      if (st >= 200 && st < 300 && body.length > 20) {
        activeBase = base;
        return body;
      }
      lastErr = new Error("GiriGiri愛動漫請求失敗（HTTP " + st + "）");
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("GiriGiri愛動漫無法連線");
}

function base64Decode(s) {
  var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var input = str(s).replace(/[^A-Za-z0-9+/=]/g, "");
  var out = "", i = 0;
  while (i < input.length) {
    var c1 = chars.indexOf(input.charAt(i++));
    var c2 = chars.indexOf(input.charAt(i++));
    var c3 = chars.indexOf(input.charAt(i++));
    var c4 = chars.indexOf(input.charAt(i++));
    if (c1 < 0 || c2 < 0) break;
    out += String.fromCharCode((c1 << 2) | (c2 >> 4));
    if (c3 >= 0) out += String.fromCharCode(((c2 & 15) << 4) | (c3 >> 2));
    if (c4 >= 0) out += String.fromCharCode(((c3 & 3) << 6) | c4);
  }
  return out;
}

function unescapeUrl(s) {
  var out = str(s).replace(/\\u([0-9a-fA-F]{4})/g, function (_, h) {
    return String.fromCharCode(parseInt(h, 16));
  });
  try {
    out = decodeURIComponent(out);
  } catch (e) {}
  return out;
}

function parseCards(html, categoryName) {
  var items = [];
  var seen = {};
  var blocks = str(html).split(/<div class="public-list-box[^"]*">/i);
  for (var i = 1; i < blocks.length; i++) {
    var chunk = blocks[i].slice(0, 3500);
    var idM = /href="\/GV(\d+)\/?"/i.exec(chunk);
    if (!idM) continue;
    var vid = idM[1];
    if (seen[vid]) continue;
    seen[vid] = true;

    var titleM = /title="([^"]+)"/i.exec(chunk) || /alt="([^"]+)"/i.exec(chunk);
    var title = titleM ? stripTags(titleM[1]) : ("番劇 " + vid);

    var imgM = /data-src="([^"]+)"/i.exec(chunk) || /<img[^>]*src="(?!data:image)([^"]+)"/i.exec(chunk);
    var cover = imgM ? absUrl(imgM[1]) : "";

    var remM = /class="public-list-prb[^"]*"[^>]*>([\s\S]*?)<\/span>/i.exec(chunk);
    var remark = remM ? stripTags(remM[1]) : "";

    var subM = /class="public-list-subtitle[^"]*"[^>]*>([\s\S]*?)<\/div>/i.exec(chunk);
    var intro = subM ? stripTags(subM[1]) : "";

    items.push({
      id: host.dramaId(vid),
      source: host.source,
      sourceId: vid,
      title: title,
      name: title,
      remark: remark,
      desc: remark,
      intro: intro,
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
  if (text.indexOf("/page/" + next + "/") >= 0) return true;
  // 站方分頁連結用段格式 /show/{id}-...-{page}-.../，下一页 anchor 的 href
  // 在 title 之前，舊寫法 title="下一页"...href= 永遠對唔上。取下一页連結
  // 的第 9 段（頁碼）對比；尾頁嘅下一页指返自己（66），唔會誤判。
  var tagRe = /<a[^>]*title="下一页"[^>]*>/gi;
  var tm;
  while ((tm = tagRe.exec(text)) !== null) {
    var hrefM = /href="([^"]+)"/i.exec(tm[0]);
    if (!hrefM) continue;
    var href = hrefM[1];
    if (href.indexOf("/page/" + next + "/") >= 0) return true;
    var showM = /^\/show\/([^\/]+)\/?$/.exec(href);
    if (showM) {
      var parts = showM[1].split("-");
      if (parts.length >= 9 && parseInt(parts[8], 10) === next) return true;
    }
  }
  return false;
}

function validCategory(category) {
  return !!CAT_MAP[str(category)];
}

function categories() {
  return CATEGORIES.map(function (c) { return { id: c.id, name: c.name }; });
}

function filters(category) {
  var cat = CAT_MAP[str(category)] || CATEGORIES[0];
  var groups = [
    { id: "sort", name: "排序", options: SORT_OPTS },
    { id: "class", name: "類型", options: [{ id: "", name: "全部" }].concat(CLASS_MAP[cat.id] || []) },
    { id: "area", name: "季度", options: AREA_OPTS }
  ];
  if (LANG_MAP[cat.id]) {
    groups.push({ id: "lang", name: "語言", options: [{ id: "", name: "全部" }].concat(LANG_MAP[cat.id]) });
  }
  if (cat.id === "2") {
    groups.push({ id: "adapt", name: "改編", options: [{ id: "", name: "全部" }].concat(ADAPT_OPTS) });
    groups.push({ id: "version", name: "版本", options: [{ id: "", name: "全部" }].concat(VERSION_OPTS) });
  }
  groups.push({ id: "year", name: "年份", options: yearOptions() });
  return groups;
}

function buildShowPath(catId, activeFilters, page) {
  var f = activeFilters || {};
  var area = f.area ? encodeURIComponent(str(f.area)) : "";
  var by = f.sort ? encodeURIComponent(str(f.sort)) : "";
  var cls = f.class ? encodeURIComponent(str(f.class)) : "";
  var lang = f.lang ? encodeURIComponent(str(f.lang)) : "";
  var adapt = f.adapt ? encodeURIComponent(str(f.adapt)) : "";
  var year = f.year ? encodeURIComponent(str(f.year)) : "";
  var version = f.version ? encodeURIComponent(str(f.version)) : "";
  // MacCMS show 格式（真站核實）：/show/{id}-{area}-{by}-{class}-{lang}-{letter}---{page}-{adapt}--{year}/
  // 12 段以 "-" 連接；分頁一律用 /page/{n}/ 後綴（已驗證等同站方段格式）；
  // version 為後綴 /version/{v}/（分頁時喺 /page/{n}/ 之前）。
  var parts = [catId, area, by, cls, lang, "", "", "", "", adapt, "", year];
  var path = "/show/" + parts.join("-") + "/";
  if (version) path += "version/" + version + "/";
  if (page > 1) path += "page/" + page + "/";
  return path;
}

function catalogPage(page, category, activeFilters) {
  var current = pageOf(page);
  var cat = CAT_MAP[str(category)] || CATEGORIES[0];
  var path = buildShowPath(cat.id, activeFilters, current);
  var html = fetchPath(path);
  var items = parseCards(html, cat.name);
  return { items: items, hasMore: items.length > 0 && (hasNextPage(html, current) || items.length >= 24) };
}

function search(page, query) {
  var kw = stripTags(query);
  if (!kw) return { items: [], hasMore: false };
  var current = pageOf(page);
  if (current > 1) return { items: [], hasMore: false };
  var raw = fetchPath("/index.php/ajax/suggest?mid=1&wd=" + encodeURIComponent(kw));
  var json;
  try {
    json = JSON.parse(raw);
  } catch (e) {
    return { items: [], hasMore: false };
  }
  var list = (json && Array.isArray(json.list)) ? json.list : [];
  var items = [];
  for (var i = 0; i < list.length; i++) {
    var it = list[i] || {};
    var vid = str(it.id).replace(/[^\d]/g, "");
    if (!vid) continue;
    var title = stripTags(it.name || vid);
    var cover = absUrl(it.pic || "");
    items.push({
      id: host.dramaId(vid),
      source: host.source,
      sourceId: vid,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      totalEpisode: 1,
      episodeCount: 1
    });
  }
  return { items: items, hasMore: false };
}

function detail(sourceId) {
  var sid = str(sourceId).trim();
  var pre = host.source + ":";
  if (sid.indexOf(pre) === 0) sid = sid.slice(pre.length);
  sid = sid.replace(/[^\d]/g, "");
  if (!sid) throw new Error("GiriGiri愛動漫編號無效");

  var html = fetchPath("/GV" + sid + "/");
  var titleM = /<h3 class="slide-info-title[^"]*"[^>]*>([\s\S]*?)<\/h3>/i.exec(html) ||
    /<title>([\s\S]*?)<\/title>/i.exec(html);
  var title = titleM ? stripTags(titleM[1]).split("_")[0].trim() : ("番劇 " + sid);

  var imgM = /class="detail-pic"[\s\S]{0,400}?data-src="([^"]+)"/i.exec(html) ||
    /class="detail-pic"[\s\S]{0,400}?src="(?!data:image)([^"]+)"/i.exec(html);
  var cover = imgM ? absUrl(imgM[1]) : "";

  var introM = /id="height_limit"[^>]*>([\s\S]*?)<\/div>/i.exec(html) ||
    /name="description"\s+content="([^"]*)"/i.exec(html);
  var intro = introM ? stripTags(introM[1]) : "";

  var remM = /class="slide-info-remarks[^"]*"[^>]*>([\s\S]*?)<\/span>/i.exec(html);
  var remark = remM ? stripTags(remM[1]) : "";

  var tags = [];
  var tagRe = /href="\/show\/\d+---[^"]+"[^>]*>([^<]+)<\/a>|href="\/search\/----[^"]+"[^>]*>([^<]+)<\/a>/gi;
  var tm;
  while ((tm = tagRe.exec(html)) !== null && tags.length < 10) {
    var t = stripTags(tm[1] || tm[2]);
    if (t && tags.indexOf(t) < 0) tags.push(t);
  }

  // 演員：導演＋主演（聲優），站方只有名，冇頭像；role 用繁體。
  // 撳演員時 app 以名搜尋（唔設 actor 參照）。
  var cast = [];
  var castSeen = {};
  function addCast(name, role) {
    var n = stripTags(name);
    if (!n || castSeen[n] || cast.length >= 30) return;
    castSeen[n] = true;
    cast.push({ name: n, role: role });
  }
  function castNamesFrom(block) {
    var out = [];
    var aRe = /<a[^>]*>([^<]+)<\/a>/gi;
    var am;
    while ((am = aRe.exec(block)) !== null) {
      var n = stripTags(am[1]);
      if (n) out.push(n);
    }
    return out;
  }
  var dirM = /导演\s*:\s*<\/strong>([\s\S]*?)<\/div>/i.exec(html);
  if (dirM) {
    castNamesFrom(dirM[1]).forEach(function (n) { addCast(n, "導演"); });
  }
  var actM = /(?:演员|主演)\s*[:：]\s*(?:<\/strong>|<\/em>)([\s\S]*?)<\/div>/i.exec(html);
  if (actM) {
    castNamesFrom(actM[1]).forEach(function (n) { addCast(n, "聲優"); });
  }

  // Parse playlist tabs (e.g. 繁中, 简中) and episodes
  var tabNames = [];
  var tabBoxM = /<div class="anthology-tab[\s\S]*?<\/div>\s*<\/div>/i.exec(html);
  if (tabBoxM) {
    var tbRe = /<a[^>]*>([\s\S]*?)<\/a>/gi;
    var tbm;
    while ((tbm = tbRe.exec(tabBoxM[0])) !== null) {
      var tn = stripTags(tbm[1]).replace(/\d+$/, "").trim();
      tabNames.push(tn || ("線路" + (tabNames.length + 1)));
    }
  }

  var chapters = [];
  var boxRe = /<ul class="anthology-list-play[^"]*">([\s\S]*?)<\/ul>/gi;
  var bm;
  var lineIdx = 0;
  while ((bm = boxRe.exec(html)) !== null) {
    var lineLabel = tabNames[lineIdx] || "";
    var epRe = /href="(\/playGV\d+-\d+-\d+\/?)"[^>]*>([\s\S]*?)<\/a>/gi;
    var em;
    while ((em = epRe.exec(bm[1])) !== null) {
      var epPath = em[1];
      var epName = stripTags(em[2]);
      var numM = /(\d+)/.exec(epName);
      var epNo = numM ? parseInt(numM[1], 10) : (chapters.length + 1);
      var mSid = /playGV\d+-(\d+)-(\d+)/i.exec(epPath);
      var key = mSid ? (mSid[1] + "-" + mSid[2]) : String(chapters.length + 1);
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
        referer: activeBase + "/GV" + sid + "/"
      });
    }
    lineIdx++;
    // Only keep primary line (e.g. 繁中) by default if multiple lines exist? Wait: Hopeapp shows all chapters; keeping first non-empty line avoids duplicate episodes in continuous play!
    if (chapters.length > 0) break;
  }

  if (!chapters.length) {
    chapters.push({
      id: host.chapterId(sid, "1-1"),
      source: host.source,
      title: "1",
      name: "1",
      currentEpisode: 1,
      pageUrl: activeBase + "/playGV" + sid + "-1-1/",
      referer: activeBase + "/GV" + sid + "/"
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
      cast: cast,
      categoryName: tags[0] || "動漫",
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
    if (did) path = "/playGV" + did + "-" + key + "/";
  }
  if (!path) throw new Error("GiriGiri愛動漫播放地址無效");

  var html = fetchPath(path, ch.referer || activeBase + "/");
  var pm = /var\s+player_aaaa\s*=\s*(\{[\s\S]*?\})\s*<\/script>/i.exec(html);
  if (!pm) throw new Error("GiriGiri愛動漫未找到播放數據");
  var info = JSON.parse(pm[1]);
  var rawUrl = str(info.url);
  var enc = parseInt(info.encrypt, 10) || 0;
  if (enc === 2 && rawUrl) {
    rawUrl = unescapeUrl(base64Decode(rawUrl));
  } else if (enc === 1 && rawUrl) {
    rawUrl = unescapeUrl(rawUrl);
  }
  if (!rawUrl) throw new Error("GiriGiri愛動漫播放地址為空");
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
  var res = catalogPage(page, validCategory(genre) ? genre : "2");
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
