// 恐龙短剧 (m.svipys.cn) — Hopeapp module ported 2026-12-05 from
// the upstream i短剧 plugin com.idj.bundled.xiaokonglong (research:
// ~/workspace/your_files/shortdrama-research.md — 75-ep drama
// ep1/38/75 all mp4 206, no VIP).
//
// Site API: https://m.svipys.cn/api (JSON {code:0, data}):
//   /duanju/discovery?content_type=drama (+ /more with ctx)
//   /duanju/search?key=&offset=&passback=&content_type=drama
//   /pseries/detail?pseries_id=   -> episodes[{index}]
//   /duanju/detail?book_id=       -> abstract/tags/author/thumb
//   /pseries/content?pseries_id=&episode_index= -> {urls:[mp4]}
// The full-library list (387 dramas) + genre channels come from
// the upstream-maintained static catalog
// (svipys-cover.web.zaka.live/catalog.json), fetched live and
// cached; if it is unreachable the discovery feed still serves
// the hot category. Covers for catalog dramas are hosted there
// too; feed items keep the site's own cover otherwise.

var SITE = "https://m.svipys.cn";
var API = SITE + "/api";
var PUB = "https://svipys-cover.web.zaka.live";
var COVER_BASE = PUB + "/cover/";
var CATALOG_URL = PUB + "/catalog.json";
var CATALOG_CACHE_KEY = "kl_catalog_v1";
var PAGE = 20;
var UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
var channel = "恐龙短剧";

// Genre channels snapshotted from catalog.json cats 2026-12-05.
var CATS = [
  { id: "hot", name: "热播榜" },
  { id: "all", name: "全部剧集" },
  { id: "latest", name: "最新推荐" },
  { id: "tag:打脸虐渣", name: "打脸虐渣" },
  { id: "tag:逆袭", name: "逆袭" },
  { id: "tag:都市爱情", name: "都市爱情" },
  { id: "tag:都市日常", name: "都市日常" },
  { id: "tag:马甲", name: "马甲" },
  { id: "tag:日久生情", name: "日久生情" },
  { id: "tag:奇幻脑洞", name: "奇幻脑洞" },
  { id: "tag:穿越", name: "穿越" },
  { id: "tag:女性成长", name: "女性成长" },
  { id: "tag:重生", name: "重生" },
  { id: "tag:战神归来", name: "战神归来" },
  { id: "tag:先婚后爱", name: "先婚后爱" },
  { id: "tag:剧情", name: "剧情" },
  { id: "tag:萌宝", name: "萌宝" },
  { id: "tag:闪婚", name: "闪婚" },
  { id: "tag:系统", name: "系统" },
  { id: "tag:无敌神医", name: "无敌神医" },
  { id: "tag:都市玄幻", name: "都市玄幻" },
  { id: "tag:反转", name: "反转" },
  { id: "tag:年代爱情", name: "年代爱情" },
  { id: "tag:都市脑洞", name: "都市脑洞" },
  { id: "tag:亲情", name: "亲情" },
  { id: "tag:大男主", name: "大男主" },
  { id: "tag:大女主", name: "大女主" }
];

function str(value) {
  return value === undefined || value === null ? "" : String(value);
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function truncate(text, max) {
  var s = str(text);
  return s.length > max ? s.slice(0, max) : s;
}

function https(url) {
  return str(url).replace(/^http:\/\//i, "https://");
}

function catEntry(category) {
  var id = str(category);
  for (var i = 0; i < CATS.length; i++) {
    if (CATS[i].id === id) return CATS[i];
  }
  return CATS[0];
}

function validCategory(category) {
  var id = str(category);
  if (id === "") return true;
  for (var i = 0; i < CATS.length; i++) {
    if (CATS[i].id === id) return true;
  }
  return false;
}

function categoryName(category) {
  return catEntry(category).name;
}

function qs(obj) {
  var parts = [];
  var keys = Object.keys(obj || {});
  for (var i = 0; i < keys.length; i++) {
    var v = obj[keys[i]];
    if (v === undefined || v === null || v === "") continue;
    parts.push(encodeURIComponent(keys[i]) + "=" + encodeURIComponent(str(v)));
  }
  return parts.length ? "?" + parts.join("&") : "";
}

function apiCall(path, what) {
  var url = path.indexOf("http") === 0 ? path : API + path;
  var response;
  try {
    response = host.fetch({
      url: url,
      method: "GET",
      headers: {
        "User-Agent": UA,
        Accept: "application/json, text/plain, */*",
        "Accept-Language": "zh-CN,zh;q=0.9",
        Referer: SITE + "/"
      },
      timeoutMs: 20000
    });
  } catch (failure) {
    throw new Error(channel + " 連線失敗（" + what + "）：" + str(failure && failure.message));
  }
  var status = response.status || 0;
  var body = str(response.body);
  var json = null;
  try {
    json = JSON.parse(host.preserveIntegers ? host.preserveIntegers(body) : body);
  } catch (e) {
    json = null;
  }
  if (isRecord(json) && json.code !== undefined && Number(json.code) !== 0) {
    var msg = str(json.msg);
    if (msg.indexOf("Tomato2ToutiaoIdConvert") >= 0) {
      throw new Error(channel + " 這部是站點的漫劇，片源加密播不了，請換一部真人短劇");
    }
    throw new Error(channel + "：" + (truncate(msg, 60) || "接口沒給數據，稍後再試"));
  }
  if (status === 404) {
    throw new Error(channel + " 站點上沒這條了（" + what + "）");
  }
  if (status < 200 || status >= 300) {
    throw new Error(channel + " 請求失敗（" + what + "）：HTTP " + status);
  }
  if (!isRecord(json) || json.data === undefined || json.data === null) {
    throw new Error(channel + " 返回的內容看不懂（" + what + "）");
  }
  return json.data;
}

var MEM_CATALOG = null;
function fetchCatalog() {
  if (MEM_CATALOG) return MEM_CATALOG;
  try {
    var cached = host.cacheGet ? host.cacheGet(CATALOG_CACHE_KEY) : null;
    if (cached) {
      var parsed = JSON.parse(str(cached));
      if (isRecord(parsed) && Array.isArray(parsed.items) && parsed.items.length) {
        MEM_CATALOG = buildCatalog(parsed);
        return MEM_CATALOG;
      }
    }
  } catch (e) {}
  try {
    var response = host.fetch({
      url: CATALOG_URL,
      method: "GET",
      headers: { "User-Agent": UA, Accept: "application/json" },
      timeoutMs: 12000
    });
    if ((response.status || 0) === 200) {
      var body = str(response.body);
      var data = JSON.parse(host.preserveIntegers ? host.preserveIntegers(body) : body);
      if (isRecord(data) && Array.isArray(data.items) && data.items.length) {
        try {
          if (host.cacheSet) host.cacheSet(CATALOG_CACHE_KEY, body);
        } catch (e) {}
        MEM_CATALOG = buildCatalog(data);
        return MEM_CATALOG;
      }
    }
  } catch (e) {}
  return null;
}

function buildCatalog(data) {
  var ids = {};
  for (var i = 0; i < data.items.length; i++) {
    ids[str(data.items[i] && data.items[i].id)] = true;
  }
  return { items: data.items, ids: ids, cats: Array.isArray(data.cats) ? data.cats : [] };
}

function coverOf(id) {
  return COVER_BASE + id + ".jpg";
}

function catDrama(row, catName) {
  if (!isRecord(row)) return null;
  var sourceId = str(row.id);
  if (!sourceId) return null;
  var title = str(row.t || row.id);
  var cover = coverOf(sourceId);
  var remark = "";
  if (row.e) remark += "共 " + row.e + " 集";
  if (row.h) remark += (remark ? " · " : "") + str(row.h);
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: truncate(title, 512),
    name: truncate(title, 512),
    cover: cover,
    coverUrl: cover,
    categoryName: catName || "",
    remark: remark,
    tags: Array.isArray(row.c) ? row.c.slice(0, 3) : []
  };
}

function isDrama(row) {
  if (!isRecord(row)) return false;
  var t = row.content_type;
  if (t === undefined || t === null || t === "") return true;
  return Number(t) === 1;
}

function feedDrama(row, catalogIds, catName) {
  if (!isDrama(row)) return null;
  var sourceId = str(row.book_id || row.series_id);
  if (!sourceId) return null;
  var count = Number(row.episode_count) || 0;
  var rec = str(row.rec_text).trim();
  var remark = count ? "共 " + count + " 集" : "";
  if (rec) remark = remark ? rec + " · " + remark : rec;
  var title = str(row.title || row.book_name).replace(/\s+/g, " ").trim() || sourceId;
  var cover = catalogIds && catalogIds[sourceId]
    ? coverOf(sourceId)
    : https(row.cover || row.thumb_url || "");
  var tags = str(row.category).split(/[·,，]/).map(function (s) { return s.trim(); })
    .filter(function (s) { return !!s; }).slice(0, 3);
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: truncate(title, 512),
    name: truncate(title, 512),
    cover: cover,
    coverUrl: cover,
    categoryName: catName || "",
    remark: remark,
    tags: tags
  };
}

// Discovery feed is cursor-based; cache pages in memory so the
// app's page-numbered catalogPage can walk it in order.
var FEED = { ctx: null, pages: [], done: false };
function feedPage(page, catName) {
  var p = Math.max(1, Math.floor(Number(page) || 1));
  var catalog = fetchCatalog();
  var catalogIds = catalog ? catalog.ids : null;
  if (!FEED.ctx) {
    var first = apiCall("/duanju/discovery" + qs({ content_type: "drama" }), "讀取推薦");
    FEED.ctx = {
      content_type: "drama",
      cell_id: first.cell_id,
      offset: Number(first.next_offset || 0),
      session_id: first.session_id,
      plan_id: first.plan_id,
      filter_ids: first.filter_ids
    };
    FEED.pages = [{
      items: (Array.isArray(first.items) ? first.items : [])
        .map(function (r) { return feedDrama(r, catalogIds, catName); })
        .filter(function (d) { return !!d; }),
      next: !!first.has_more
    }];
    FEED.done = !first.has_more;
  }
  while (FEED.pages.length < p && !FEED.done) {
    var ctx = FEED.ctx;
    var more = apiCall("/duanju/discovery/more" + qs({
      content_type: "drama",
      cell_id: ctx.cell_id,
      offset: ctx.offset,
      session_id: ctx.session_id,
      plan_id: ctx.plan_id,
      filter_ids: ctx.filter_ids
    }), "讀取推薦");
    var items = (Array.isArray(more.items) ? more.items : [])
      .map(function (r) { return feedDrama(r, catalogIds, catName); })
      .filter(function (d) { return !!d; });
    if (!items.length) {
      FEED.done = true;
      break;
    }
    FEED.pages.push({ items: items, next: !!more.has_more });
    ctx.offset = Number(more.next_offset || Number(ctx.offset) + items.length);
    if (more.session_id) ctx.session_id = more.session_id;
    if (more.plan_id) ctx.plan_id = more.plan_id;
    if (more.cell_id !== undefined && more.cell_id !== null) ctx.cell_id = more.cell_id;
    if (more.filter_ids) ctx.filter_ids = more.filter_ids;
    if (!more.has_more) FEED.done = true;
  }
  var got = FEED.pages[p - 1];
  return {
    items: got ? got.items : [],
    hasMore: !!got && (p < FEED.pages.length || !FEED.done)
  };
}

var SEARCH_ST = {};
function searchPage(keyword, page) {
  var p = Math.max(1, Math.floor(Number(page) || 1));
  var st = SEARCH_ST[keyword];
  if (!st) st = SEARCH_ST[keyword] = { pages: [], done: false };
  var catalog = fetchCatalog();
  var catalogIds = catalog ? catalog.ids : null;
  while (st.pages.length < p && !st.done && st.pages.length < 10) {
    var last = st.pages[st.pages.length - 1];
    var offset = last ? last.nextOffset : 0;
    var data = apiCall("/duanju/search" + qs({
      key: keyword,
      offset: offset,
      passback: offset ? (last.nextPassback || "") : "",
      content_type: "drama"
    }), "搜尋");
    var items = (Array.isArray(data.items) ? data.items : [])
      .map(function (r) { return feedDrama(r, catalogIds, ""); })
      .filter(function (d) { return !!d; });
    var next = !!data.has_more && items.length > 0;
    st.pages.push({
      items: items,
      nextOffset: Number(data.next_offset || offset + 10),
      nextPassback: str(data.next_passback),
      next: next
    });
    if (!next) st.done = true;
  }
  var got = st.pages[p - 1];
  return {
    items: got ? got.items : [],
    hasMore: !!got && (p < st.pages.length || !st.done)
  };
}

function seriesOf(id) {
  var data = apiCall("/pseries/detail" + qs({ pseries_id: id }), "讀取詳情");
  if (!isRecord(data) || !data.pseries_id) {
    throw new Error(channel + " 這部劇在站點上找不到了");
  }
  return data;
}

function abstractOf(id) {
  try {
    var data = apiCall("/duanju/detail" + qs({ book_id: id }), "讀取簡介");
    var d = isRecord(data) ? data : {};
    return {
      text: str(d.abstract || d.description).replace(/\s+/g, " ").trim(),
      tags: str(d.tags).split(",").map(function (s) { return s.trim(); })
        .filter(function (s) { return !!s; }),
      author: str(d.author).trim(),
      cover: https(d.thumb_url || "")
    };
  } catch (e) {
    return { text: "", tags: [], author: "", cover: "" };
  }
}

module.exports = {
  validCategory: validCategory,

  categories: function () {
    return CATS.map(function (entry) { return { id: entry.id, name: entry.name }; });
  },

  categoryName: categoryName,

  catalogPage: function (page, category) {
    if (!validCategory(category)) {
      throw new Error(channel + " 沒有這個分類");
    }
    var entry = catEntry(category);
    var p = Math.max(1, Math.floor(Number(page) || 1));
    if (entry.id === "latest") {
      return feedPage(p, entry.name);
    }
    var catalog = fetchCatalog();
    if (!catalog) {
      return feedPage(p, entry.name);
    }
    var rows = catalog.items;
    if (entry.id.indexOf("tag:") === 0) {
      var tagName = entry.id.slice(4);
      var filtered = rows.filter(function (row) {
        var cs = isRecord(row) && Array.isArray(row.c) ? row.c : [];
        for (var i = 0; i < cs.length; i++) {
          if (str(cs[i]) === tagName) return true;
        }
        return false;
      });
      if (filtered.length) rows = filtered;
    }
    if (entry.id === "hot") {
      // Hot = catalog order (heat-sorted upstream) + fresh feed
      // items not yet in the catalog, on page 1.
      var start = (p - 1) * PAGE;
      var hotItems = rows.slice(start, start + PAGE)
        .map(function (r) { return catDrama(r, entry.name); })
        .filter(function (d) { return !!d; });
      if (p === 1) {
        try {
          var feed = feedPage(1, entry.name);
          for (var i = 0; i < feed.items.length; i++) {
            if (!catalog.ids[feed.items[i].sourceId]) hotItems.push(feed.items[i]);
          }
        } catch (e) {}
      }
      return { items: hotItems, hasMore: start + PAGE < rows.length };
    }
    var from = (p - 1) * PAGE;
    var items = rows.slice(from, from + PAGE)
      .map(function (r) { return catDrama(r, entry.name); })
      .filter(function (d) { return !!d; });
    return { items: items, hasMore: from + PAGE < rows.length };
  },

  search: function (page, query) {
    var q = str(query).trim();
    if (!q) return { items: [], hasMore: false };
    var p = Math.max(1, Math.floor(Number(page) || 1));
    try {
      return searchPage(q, p);
    } catch (e) {
      var catalog = fetchCatalog();
      if (!catalog) throw e;
      var matched = catalog.items.filter(function (row) {
        return str(row && row.t).indexOf(q) >= 0;
      });
      var from = (p - 1) * PAGE;
      var items = matched.slice(from, from + PAGE)
        .map(function (r) { return catDrama(r, ""); })
        .filter(function (d) { return !!d; });
      return { items: items, hasMore: from + PAGE < matched.length };
    }
  },

  detail: function (sourceId) {
    var sid = str(sourceId).replace(/[^0-9]/g, "");
    if (!sid) {
      throw new Error(channel + " 條目 ID 無效，請返回列表重新選擇");
    }
    var series = seriesOf(sid);
    var abs = abstractOf(sid);
    var episodes = Array.isArray(series.episodes) ? series.episodes.slice() : [];
    if (!episodes.length) {
      throw new Error(channel + " 這部劇站點上還沒有可看的集");
    }
    var chapters = [];
    var seen = {};
    for (var i = 0; i < episodes.length; i++) {
      var n = Number(episodes[i] && episodes[i].index) || 0;
      if (!n || seen[n]) continue;
      seen[n] = true;
      chapters.push({
        id: host.chapterId(sid, String(n)),
        source: host.source,
        title: String(n),
        currentEpisode: n,
        seriesId: sid,
        episodeIndex: n,
        vip: false
      });
    }
    if (!chapters.length) {
      throw new Error(channel + " 這部劇站點上還沒有可看的集");
    }
    chapters.sort(function (a, b) { return a.currentEpisode - b.currentEpisode; });
    var tags = abs.tags.length
      ? abs.tags
      : str(series.category).split(",").map(function (s) { return s.trim(); })
          .filter(function (s) { return !!s; });
    var meta = [];
    meta.push("集数：" + chapters.length +
      (Number(series.total) > chapters.length
        ? "（站点只放出前 " + chapters.length + " 集）" : ""));
    if (series.update_status) meta.push("状态：" + str(series.update_status));
    if (series.hot_value) meta.push("热度：" + str(series.hot_value));
    if (tags.length) meta.push("标签：" + tags.slice(0, 8).join(" / "));
    var descParts = [meta.join("\n")];
    if (abs.text) descParts.push(abs.text);
    var catalog = fetchCatalog();
    var cover = catalog && catalog.ids[sid]
      ? coverOf(sid)
      : https(series.cover || abs.cover || "");
    var title = str(series.title || sid).replace(/\s+/g, " ").trim();
    var drama = {
      id: host.dramaId(sid),
      source: host.source,
      sourceId: sid,
      title: truncate(title, 512),
      name: truncate(title, 512),
      cover: cover,
      coverUrl: cover,
      description: truncate(descParts.join("\n\n"), 2000),
      tags: tags.slice(0, 8),
      categoryName: "",
      totalEpisode: chapters.length
    };
    return { drama: drama, chapters: chapters };
  },

  resolveMedia: function (task) {
    var chapter = task && isRecord(task.chapter) ? task.chapter : {};
    var seriesId = str(chapter.seriesId);
    var epIndex = Number(chapter.episodeIndex) || 0;
    if (!seriesId || !epIndex) {
      var parts = str(chapter.id).split(":");
      if (parts.length >= 3) {
        seriesId = parts[1];
        epIndex = Number(parts[2]) || 0;
      }
    }
    if (!seriesId || !epIndex) {
      throw new Error(channel + " 播放資訊無效，請返回詳情重新進入");
    }
    var data = apiCall("/pseries/content" + qs({
      pseries_id: seriesId,
      episode_index: epIndex
    }), "讀取播放地址");
    var urls = isRecord(data) && Array.isArray(data.urls) ? data.urls : [];
    var cleanUrls = [];
    var seen = {};
    for (var i = 0; i < urls.length; i++) {
      var u = str(urls[i]);
      if (u && /^https?:\/\//i.test(u) && !seen[u]) {
        seen[u] = true;
        cleanUrls.push(u);
      }
    }
    if (!cleanUrls.length) {
      throw new Error(channel + " 這一集站點沒給片源，換一集試試");
    }
    // NOTE: the toutiao CDN 403s when a Referer is sent (verified
    // live 2026-12-05: UA-only -> 206, +Referer m.svipys.cn -> 403),
    // so no referer is attached.
    var media = { url: cleanUrls[0], referer: "", label: "720P" };
    if (cleanUrls.length > 1) {
      media.variants = cleanUrls.map(function (u, idx) {
        return { url: u, referer: "", label: idx === 0 ? "720P" : "线路" + (idx + 1) };
      });
    }
    return media;
  }
};
