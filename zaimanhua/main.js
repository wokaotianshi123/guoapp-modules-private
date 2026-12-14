// 再漫畫 (zaimanhua.com) module for Hopeapp — generic comic
// capability (capabilities: ["search", "comic"], manifest comic:true).
// Public JSON API at v4api.zaimanhua.com/app/v1: no signature, no
// secret, no login needed for reading (live-verified 2026-12-02).
// Only an Android UA header is required. Page images live on
// images.zaimanhua.com and carry sign+t params supplied by the API;
// direct GET, no referer needed. comicPages returns plain image
// URLs (page_url_hd preferred); no band descramble. resolveMedia
// throws: comics are read, not played.
var API = "https://v4api.zaimanhua.com/app/v1";
var USER_AGENT = "Mozilla/5.0 (Linux; Android) Mobile";
var PAGE_SIZE = 20;

// Each category fixes at most one filter/list dimension:
//   dim "status" | "zone" | "cate" | "theme" with numeric value,
//   dim "latest" uses comic/update/list, dim "all" uses filter/list
//   with no dimension fixed.
var CATEGORIES = [
  { id: "latest", name: "最新更新", dim: "latest", value: "" },
  { id: "all", name: "全部漫画", dim: "all", value: "" },
  { id: "lianzai", name: "连载中", dim: "status", value: "2309" },
  { id: "wanjie", name: "已完结", dim: "status", value: "2310" },
  { id: "duanpian", name: "短篇", dim: "status", value: "29205" },
  { id: "japan", name: "日本漫画", dim: "zone", value: "2304" },
  { id: "korea", name: "韩国漫画", dim: "zone", value: "2305" },
  { id: "europe", name: "欧美漫画", dim: "zone", value: "2306" },
  { id: "hktw", name: "港台漫画", dim: "zone", value: "2307" },
  { id: "china", name: "内地漫画", dim: "zone", value: "2308" },
  { id: "other-zone", name: "其他地区", dim: "zone", value: "8435" },
  { id: "shaonian", name: "少年漫画", dim: "cate", value: "3262" },
  { id: "shaonv", name: "少女漫画", dim: "cate", value: "3263" },
  { id: "qingnian", name: "青年漫画", dim: "cate", value: "3264" },
  { id: "nvqing", name: "女青漫画", dim: "cate", value: "13626" },
  { id: "theme-4", name: "冒险", dim: "theme", value: "4" },
  { id: "theme-5", name: "欢乐向", dim: "theme", value: "5" },
  { id: "theme-6", name: "格斗", dim: "theme", value: "6" },
  { id: "theme-7", name: "科幻", dim: "theme", value: "7" },
  { id: "theme-8", name: "爱情", dim: "theme", value: "8" },
  { id: "theme-9", name: "侦探", dim: "theme", value: "9" },
  { id: "theme-10", name: "竞技", dim: "theme", value: "10" },
  { id: "theme-11", name: "魔法", dim: "theme", value: "11" },
  { id: "theme-12", name: "神鬼", dim: "theme", value: "12" },
  { id: "theme-13", name: "校园", dim: "theme", value: "13" },
  { id: "theme-14", name: "惊悚", dim: "theme", value: "14" },
  { id: "theme-16", name: "其他", dim: "theme", value: "16" },
  { id: "theme-17", name: "四格", dim: "theme", value: "17" },
  { id: "theme-3242", name: "亲情", dim: "theme", value: "3242" },
  { id: "theme-3243", name: "ゆり", dim: "theme", value: "3243" },
  { id: "theme-3244", name: "秀吉", dim: "theme", value: "3244" },
  { id: "theme-3245", name: "悬疑", dim: "theme", value: "3245" },
  { id: "theme-3246", name: "纯爱", dim: "theme", value: "3246" },
  { id: "theme-3248", name: "热血", dim: "theme", value: "3248" },
  { id: "theme-3249", name: "泛爱", dim: "theme", value: "3249" },
  { id: "theme-3250", name: "历史", dim: "theme", value: "3250" },
  { id: "theme-3251", name: "战争", dim: "theme", value: "3251" },
  { id: "theme-3252", name: "萌系", dim: "theme", value: "3252" },
  { id: "theme-3253", name: "宅系", dim: "theme", value: "3253" },
  { id: "theme-3254", name: "治愈", dim: "theme", value: "3254" },
  { id: "theme-3255", name: "励志", dim: "theme", value: "3255" },
  { id: "theme-3324", name: "武侠", dim: "theme", value: "3324" },
  { id: "theme-3325", name: "机战", dim: "theme", value: "3325" },
  { id: "theme-3326", name: "音乐舞蹈", dim: "theme", value: "3326" },
  { id: "theme-3327", name: "美食", dim: "theme", value: "3327" },
  { id: "theme-3328", name: "职场", dim: "theme", value: "3328" },
  { id: "theme-3365", name: "西方魔幻", dim: "theme", value: "3365" },
  { id: "theme-4459", name: "高清单行", dim: "theme", value: "4459" },
  { id: "theme-4518", name: "TS", dim: "theme", value: "4518" },
  { id: "theme-5077", name: "东方", dim: "theme", value: "5077" },
  { id: "theme-5806", name: "魔幻", dim: "theme", value: "5806" },
  { id: "theme-5848", name: "奇幻", dim: "theme", value: "5848" },
  { id: "theme-6219", name: "节操", dim: "theme", value: "6219" },
  { id: "theme-6316", name: "轻小说", dim: "theme", value: "6316" },
  { id: "theme-6437", name: "颜艺", dim: "theme", value: "6437" },
  { id: "theme-7568", name: "搞笑", dim: "theme", value: "7568" },
  { id: "theme-7900", name: "仙侠", dim: "theme", value: "7900" },
  { id: "theme-13627", name: "舰娘", dim: "theme", value: "13627" },
  { id: "theme-17192", name: "动画", dim: "theme", value: "17192" },
  { id: "theme-18522", name: "AA", dim: "theme", value: "18522" },
  { id: "theme-23323", name: "福瑞", dim: "theme", value: "23323" },
  { id: "theme-23388", name: "生存", dim: "theme", value: "23388" },
  { id: "theme-30788", name: "日常", dim: "theme", value: "30788" },
  { id: "theme-31137", name: "画集", dim: "theme", value: "31137" }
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
      { id: "", name: "更新排序" },
      { id: "hot", name: "人气排序" }
    ]
  },
  {
    id: "status",
    name: "进度",
    options: [
      { id: "", name: "全部" },
      { id: "2309", name: "连载中" },
      { id: "2310", name: "已完结" },
      { id: "29205", name: "短篇" }
    ]
  },
  {
    id: "zone",
    name: "地区",
    options: [
      { id: "", name: "全部" },
      { id: "2304", name: "日本" },
      { id: "2305", name: "韩国" },
      { id: "2306", name: "欧美" },
      { id: "2307", name: "港台" },
      { id: "2308", name: "内地" },
      { id: "8435", name: "其他" }
    ]
  },
  {
    id: "cate",
    name: "读者群",
    options: [
      { id: "", name: "全部" },
      { id: "3262", name: "少年漫画" },
      { id: "3263", name: "少女漫画" },
      { id: "3264", name: "青年漫画" },
      { id: "13626", name: "女青漫画" }
    ]
  }
];
var FILTER_ALLOWED = {};
FILTER_GROUPS.forEach(function (g) {
  var set = {};
  g.options.forEach(function (o) { set[o.id] = true; });
  FILTER_ALLOWED[g.id] = set;
});

function fetchJson(path) {
  var res = host.fetch({
    url: API + path,
    headers: { "User-Agent": USER_AGENT },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String((res && res.body) || "");
  if (!body) {
    throw new Error("再漫畫沒有返回數據");
  }
  var json;
  try {
    json = JSON.parse(body);
  } catch (e) {
    throw new Error("再漫畫返回數據解析失敗");
  }
  if (json && json.errno !== undefined && json.errno !== 0) {
    throw new Error("再漫畫：" + (json.errmsg || "請求失敗"));
  }
  return json;
}

function unwrap(json) {
  var data = (json && json.data) || {};
  if (data && data.data !== undefined && data.data !== null && typeof data.data === "object" && !Array.isArray(data.data)) {
    return data.data;
  }
  return data;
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
  if (!cat || cat.dim === "latest") {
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

function comicIdOf(item) {
  var id = item && (item.comic_id || item.id);
  var n = parseInt(id, 10);
  return n > 0 ? String(n) : "";
}

function cardsFromList(list, categoryName) {
  var items = [];
  var seen = {};
  (list || []).forEach(function (item) {
    var id = comicIdOf(item);
    if (!id || seen[id]) {
      return;
    }
    seen[id] = true;
    var title = String(item.title || item.name || "").trim();
    if (!title) {
      title = "漫画" + id;
    }
    items.push({
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: title,
      name: title,
      cover: String(item.cover || ""),
      categoryName: categoryName || ""
    });
  });
  return items;
}

function catalogPage(page, category, filtersArg) {
  var cat = CATEGORY_MAP[String(category)];
  if (!cat) {
    throw new Error("再漫畫沒有分類 " + category);
  }
  var current = page > 0 ? page : 1;
  if (cat.dim === "latest") {
    var upd = fetchJson("/comic/update/list/0/" + current);
    var updList = (upd && upd.data) || [];
    var updItems = cardsFromList(updList, cat.name);
    return { items: updItems, hasMore: updItems.length >= PAGE_SIZE };
  }
  var params = { status: "", theme: "", zone: "", cate: "", sortType: "1" };
  if (cat.dim !== "all") {
    params[cat.dim] = cat.value;
  }
  ["status", "zone", "cate"].forEach(function (dim) {
    if (dim !== cat.dim) {
      var v = filterValue(filtersArg, dim);
      if (v) {
        params[dim] = v;
      }
    }
  });
  if (filterValue(filtersArg, "sort") === "hot") {
    params.sortType = "2";
  }
  var query = "status=" + params.status + "&theme=" + params.theme +
    "&zone=" + params.zone + "&cate=" + params.cate +
    "&sortType=" + params.sortType + "&page=" + current + "&size=" + PAGE_SIZE;
  var json = fetchJson("/comic/filter/list?" + query);
  var data = (json && json.data) || {};
  var items = cardsFromList(data.comicList || [], cat.name);
  var total = parseInt(data.totalNum, 10) || 0;
  return { items: items, hasMore: items.length > 0 && current * PAGE_SIZE < total };
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = page > 0 ? page : 1;
  var json = fetchJson("/search/index?keyword=" + encodeURIComponent(keyword) +
    "&page=" + current + "&size=" + PAGE_SIZE);
  var data = (json && json.data) || {};
  var items = cardsFromList(data.list || [], "");
  var total = parseInt(data.total, 10) || 0;
  var hasMore = items.length > 0 && (total > 0 ? current * PAGE_SIZE < total : items.length >= PAGE_SIZE);
  return { items: items, hasMore: hasMore };
}

function tagNames(tags) {
  var names = [];
  (tags || []).forEach(function (t) {
    var name = "";
    if (typeof t === "string") {
      name = t;
    } else if (t && t.tag_name) {
      name = String(t.tag_name);
    }
    name = name.trim();
    if (name && names.indexOf(name) < 0) {
      names.push(name);
    }
  });
  return names;
}

function parseChapters(inner, comicId) {
  var chapters = [];
  var groups = inner.chapters || [];
  groups.forEach(function (group) {
    var list = (group && group.data) || [];
    // API lists chapters newest-first; chapter_order gives the
    // reading order. Fall back to reversed order when missing.
    var ordered = list.slice();
    var hasOrder = ordered.every(function (c) {
      return c && c.chapter_order !== undefined && c.chapter_order !== null;
    });
    if (hasOrder) {
      ordered.sort(function (a, b) {
        return (parseFloat(a.chapter_order) || 0) - (parseFloat(b.chapter_order) || 0);
      });
    } else {
      ordered.reverse();
    }
    ordered.forEach(function (c) {
      var cid = parseInt(c.chapter_id, 10);
      if (!(cid > 0)) {
        return;
      }
      var title = String(c.chapter_name || c.chapter_title || "").trim();
      if (!title) {
        title = "第" + (chapters.length + 1) + "话";
      }
      chapters.push({
        id: host.chapterId(comicId, String(cid)),
        source: host.source,
        title: title,
        currentEpisode: chapters.length + 1,
        pageUrl: API + "/comic/chapter/" + comicId + "/" + cid,
        vip: c.is_fee === true
      });
    });
  });
  return chapters;
}

function detail(sourceId) {
  var comicId = String(sourceId || "").trim();
  if (!/^\d+$/.test(comicId)) {
    throw new Error("再漫畫沒有找到這一部漫畫");
  }
  var json = fetchJson("/comic/detail/" + comicId + "?_v=2.2.5");
  var inner = unwrap(json);
  var title = String((inner && inner.title) || "").trim();
  if (!title) {
    throw new Error("再漫畫沒有找到這一部漫畫");
  }
  var tags = tagNames(inner.types).concat(tagNames(inner.authors));
  var chapters = parseChapters(inner, comicId);
  var drama = {
    id: host.dramaId(comicId),
    source: host.source,
    sourceId: comicId,
    title: title,
    name: title,
    intro: String(inner.description || "").trim(),
    cover: String(inner.cover || ""),
    tags: tags,
    categoryName: "",
    totalEpisode: chapters.length
  };
  return { drama: drama, chapters: chapters };
}

function comicPages(task) {
  var chapter = (task && task.chapter) || {};
  var comicId = "";
  var chapterId = "";
  var pm = /\/comic\/chapter\/(\d+)\/(\d+)/.exec(String(chapter.pageUrl || ""));
  if (pm) {
    comicId = pm[1];
    chapterId = pm[2];
  } else {
    var parts = String(chapter.id || "").split(":");
    if (parts.length >= 3) {
      comicId = parts[parts.length - 2];
      chapterId = parts[parts.length - 1];
    }
  }
  if (!/^\d+$/.test(comicId) || !/^\d+$/.test(chapterId)) {
    throw new Error("再漫畫這一話缺少頁面地址");
  }
  var json = fetchJson("/comic/chapter/" + comicId + "/" + chapterId + "?_v=2.2.5");
  var inner = unwrap(json);
  if (inner && inner.canRead === false) {
    throw new Error("再漫畫這一話需要登入或付費，暫時無法閱讀");
  }
  var urls = (inner && inner.page_url_hd) || [];
  if (!urls.length) {
    urls = (inner && inner.page_url) || [];
  }
  if (!urls.length) {
    throw new Error("再漫畫這一話沒有頁面清單");
  }
  var pages = [];
  urls.forEach(function (u) {
    var url = String(u || "").trim();
    if (/^https?:\/\//.test(url)) {
      pages.push({ url: url });
    }
  });
  if (!pages.length) {
    throw new Error("再漫畫這一話沒有頁面清單");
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
