// 小唐短剧 / 大肥鱼短剧 (xiaobingduanju.com)。前端已改为 REST 接口，
// 旧版 RSC HTML 解析在 2026-12 已失效；这里改为直接调用 /api/v1。
var SITE = "https://xiaobingduanju.com";
var UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
var channel = "小唐短剧";

var CATS = [
  { id: "latest", name: "最新", total: 1978 },
  { id: "rank", name: "排行榜", total: 5 },
  { id: "all", name: "全部视频", total: 1978 },
  { id: "tag:2413", name: "AI短剧", total: 1566 },
  { id: "tag:2211", name: "AI漫剧", total: 54 },
  { id: "tag:2212", name: "真人短剧", total: 41 },
  { id: "tag:2738", name: "红豆短剧", total: 145 },
  { id: "tag:1897", name: "古装", total: 31 },
  { id: "tag:1899", name: "穿越", total: 20 },
  { id: "tag:2202", name: "奇幻", total: 16 },
  { id: "tag:2206", name: "系统流", total: 13 },
  { id: "tag:1895", name: "剧情", total: 9 },
  { id: "tag:1798", name: "职场", total: 8 },
  { id: "tag:308", name: "都市", total: 5 },
  { id: "tag:1862", name: "同人", total: 5 },
  { id: "tag:2758", name: "爱情", total: 4 },
  { id: "tag:263", name: "逆袭", total: 2 },
  { id: "tag:1911", name: "恋爱番", total: 3 },
  { id: "tag:1909", name: "后宫番", total: 21 }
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

function clean(text) {
  return str(text).replace(/\s+/g, " ").trim();
}

function fmtDur(text) {
  return clean(text);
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

function apiGet(path, what) {
  var url = str(path).indexOf("http") === 0 ? str(path) : SITE + path;
  var response;
  try {
    response = host.fetch({
      url: url,
      method: "GET",
      headers: {
        Referer: SITE + "/feed",
        "User-Agent": UA,
        Accept: "application/json, text/plain, */*"
      },
      timeoutMs: 25000,
      acceptStatus: [400, 403, 404, 410, 429, 500]
    });
  } catch (failure) {
    throw new Error(channel + " 連線失敗（" + what + "）：" + str(failure && failure.message));
  }
  var status = response.status || 0;
  if (status === 404 || status === 410) {
    throw new Error(channel + " 內容不存在（" + what + "）");
  }
  if (status < 200 || status >= 300) {
    throw new Error(channel + " 請求失敗（" + what + "）：HTTP " + status);
  }
  var body = str(response.body);
  var data;
  try {
    data = JSON.parse(body);
  } catch (e) {
    throw new Error(channel + " 返回格式無效（" + what + "）");
  }
  if (!isRecord(data) || Number(data.code) !== 0) {
    var msg = isRecord(data) ? clean(data.msg) : "";
    var code = isRecord(data) ? Number(data.code) : 0;
    if (code === 403 || code === 11002) {
      throw new Error(channel + " 播放憑證已失效，請重新進入本集");
    }
    throw new Error(channel + " 請求失敗（" + what + "）：" + (msg || "未知錯誤"));
  }
  return data.data;
}

function coverPath(item) {
  var cover = clean(item.cover_image || item.cover_imagey);
  if (!cover) return "";
  if (cover.indexOf("http") === 0) return cover;
  return SITE + (cover.indexOf("/") === 0 ? cover : "/" + cover);
}

function cardDrama(item, catName) {
  var id = str(item.id);
  var title = truncate(clean(item.name), 512);
  var tags = [];
  if (Array.isArray(item.tags)) {
    for (var i = 0; i < item.tags.length; i++) {
      var t = clean(item.tags[i] && item.tags[i].name);
      if (t) tags.push(t);
    }
  }
  var ep = "";
  if (isRecord(item.video)) ep = fmtDur(item.video.duration);
  var desc = clean(item.description);
  return {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: title,
    name: title,
    cover: coverPath(item),
    coverUrl: coverPath(item),
    categoryName: catName || "",
    description: truncate(desc, 512),
    desc: truncate(desc, 512),
    tags: tags,
    remark: ep,
    totalEpisode: 0
  };
}

function mapList(list, catName) {
  var items = [];
  if (!Array.isArray(list)) return items;
  for (var i = 0; i < list.length; i++) {
    var row = list[i];
    if (!isRecord(row) || !row.id) continue;
    items.push(cardDrama(row, catName));
  }
  return items;
}

function listPath(category, page) {
  var p = Math.max(1, Number(page) || 1);
  var base = "/api/v1/content/list?content_type=1&page=" + p + "&page_size=24";
  if (category === "latest") return base + "&sort=latest";
  if (category === "all") return base;
  if (category && category.indexOf("tag:") === 0) {
    return base + "&sort=latest&source_tag_ids=" + encodeURIComponent(category.slice(4));
  }
  return base;
}

function metaLine(item) {
  var parts = [];
  var watch = clean(item.watch_num);
  if (watch && watch !== "0") parts.push("播放 " + watch);
  if (isRecord(item.video)) {
    var actor = clean(item.video.actor);
    if (actor) parts.push("主演：" + actor);
    var director = clean(item.video.director);
    if (director) parts.push("导演：" + director);
    var duration = clean(item.video.duration);
    if (duration) parts.push("时长 " + duration);
  }
  return parts;
}

function fetchDetail(id) {
  var data = apiGet(
    "/api/v1/content/detail?content_type=1&id=" + encodeURIComponent(id),
    "讀取詳情"
  );
  if (!isRecord(data) || !isRecord(data.content)) {
    throw new Error(channel + " 找不到這一部劇");
  }
  return data.content;
}

function fetchEpisodes(rid) {
  var all = [];
  var page = 1;
  while (page <= 10) {
    var data = apiGet(
      "/api/v1/content/episodes?resource_id=" + encodeURIComponent(rid) +
        "&content_type=1&page=" + page + "&page_size=200",
      "讀取選集"
    );
    var list = isRecord(data) && Array.isArray(data.list) ? data.list : [];
    for (var i = 0; i < list.length; i++) all.push(list[i]);
    var total = Number(isRecord(data) ? data.total : 0) || all.length;
    if (!list.length || all.length >= total) break;
    page++;
  }
  return all;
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
    var p = Math.max(1, Number(page) || 1);
    var rid = clean(entry.id);
    var data;
    if (rid === "rank") {
      data = apiGet(
        "/api/v1/content/ranking?content_type=1&period=1&page=" + p + "&page_size=20",
        "讀取排行榜"
      );
    } else if (rid === "latest" || rid === "all") {
      data = apiGet(listPath(rid, p), "讀取列表");
    } else {
      data = apiGet(listPath(entry.id, p), "讀取列表");
    }
    var rows = isRecord(data) && Array.isArray(data.list) ? data.list : [];
    var items = mapList(rows, entry.name);
    var hasMore = false;
    if (isRecord(data)) {
      if (data.has_more !== undefined) hasMore = !!data.has_more;
      else if (Number(data.total) > 0) hasMore = p * 20 < Number(data.total);
      else hasMore = rows.length > 0;
    }
    return { items: items, hasMore: hasMore };
  },

  search: function (page, query) {
    var q = clean(query);
    if (!q) return { items: [], hasMore: false };
    var p = Math.max(1, Number(page) || 1);
    var data = apiGet(
      "/api/v1/content/list?content_type=1&page=" + p + "&page_size=24&keyword=" +
        encodeURIComponent(q),
      "搜尋"
    );
    var rows = isRecord(data) && Array.isArray(data.list) ? data.list : [];
    var items = mapList(rows, "");
    var hasMore = !!(isRecord(data) && data.has_more !== undefined ? data.has_more : rows.length > 0);
    return { items: items, hasMore: hasMore };
  },

  detail: function (sourceId) {
    var id = str(sourceId).split(":")[0].trim();
    if (!id || id.indexOf("/") >= 0 || id.indexOf("..") >= 0 || !/^[0-9a-fA-F]+$/.test(id)) {
      throw new Error(channel + " 條目 ID 無效，請返回列表重新選擇");
    }
    var content = fetchDetail(id);
    var rid = str(content.resource_id) || id;
    var episodes = fetchEpisodes(rid);
    if (!episodes.length) {
      throw new Error(channel + " 這部劇暫無選集");
    }
    var chapters = [];
    for (var i = 0; i < episodes.length; i++) {
      var ep = episodes[i];
      var epId = str(ep.detail_id);
      if (!epId) continue;
      var index = Number(ep.index) || (i + 1);
      var title = clean(ep.name) || ("第" + index + "集");
      var pricing = isRecord(ep.pricing) ? ep.pricing : {};
      var vip = Number(pricing.access) === 0 || pricing.is_buy === true;
      chapters.push({
        id: host.chapterId(rid, epId),
        source: host.source,
        title: title,
        currentEpisode: index,
        pageUrl: SITE + "/feed",
        vip: vip
      });
    }
    if (!chapters.length) {
      throw new Error(channel + " 這部劇暫無選集");
    }
    var tags = [];
    if (Array.isArray(content.tags)) {
      for (var t = 0; t < content.tags.length; t++) {
        var tn = clean(content.tags[t] && content.tags[t].name);
        if (tn) tags.push(tn);
      }
    }
    var descParts = [];
    var desc = clean(content.description) || clean(content.body_text);
    if (desc) descParts.push(desc);
    var meta = metaLine(content);
    if (meta.length) descParts.push(meta.join("｜"));
    if (isRecord(content.video)) {
      var actor = clean(content.video.actor);
      if (actor) descParts.push("主演：" + actor);
    }
    var title = clean(content.name) || id;
    var cover = coverPath(content);
    var vip = false;
    if (isRecord(content.pricing)) {
      vip = Number(content.pricing.access) === 0 || content.pricing.is_buy === true;
    }
    var drama = {
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: truncate(title, 512),
      name: truncate(title, 512),
      cover: cover,
      coverUrl: cover,
      description: truncate(descParts.join("\n"), 2000),
      desc: truncate(descParts.join("\n"), 2000),
      categoryName: tags.length ? tags[0] : "",
      totalEpisode: chapters.length,
      tags: tags,
      vip: vip
    };
    return { drama: drama, chapters: chapters };
  },

  resolveMedia: function (task) {
    var chapter = task && isRecord(task.chapter) ? task.chapter : {};
    var id = str(chapter.id);
    var parts = id.split(":");
    var rid = parts.length >= 3 ? parts[1] : "";
    var detailId = parts.length >= 3 ? parts[2] : "";
    if (!/^[0-9a-fA-F]+$/.test(rid) || !/^[0-9a-fA-F]+$/.test(detailId)) {
      throw new Error(channel + " 播放資訊無效，請返回詳情重新進入");
    }
    var body = apiGet(
      "/api/v1/content/body?resource_id=" + encodeURIComponent(rid) +
        "&content_type=1&detail_id=" + encodeURIComponent(detailId),
      "讀取播放資訊"
    );
    var sources = isRecord(body) && Array.isArray(body.playback_sources) ? body.playback_sources : [];
    if (!sources.length) {
      var reason = isRecord(body) ? clean(body.playback_unavailable_reason) : "";
      if (reason) throw new Error(channel + " 暫不可播：" + reason);
      if (isRecord(body) && body.access !== undefined && Number(body.access) === 0) {
        throw new Error(channel + " 本集需要付費解鎖，本站無法直接播放");
      }
    }
    var url = "";
    for (var i = 0; i < sources.length; i++) {
      var src = sources[i];
      if (!isRecord(src) || !src.url) continue;
      var candidate = str(src.url);
      url = candidate.indexOf("http") === 0 ? candidate : SITE + candidate;
      break;
    }
    if (!url) {
      throw new Error(channel + " 本站暫無本集播放地址");
    }
    var referer = SITE + "/feed";
    var playlist;
    try {
      playlist = host.fetchPlaylist({ url: url, referer: referer });
    } catch (failure) {
      playlist = null;
    }
    if (playlist && playlist.playlist) {
      return host.finishMedia({ url: url, referer: referer, playlist: playlist.playlist });
    }
    throw new Error(channel + " 播放清單讀取失敗，請稍後重試");
  }
};

module.exports.coverDecrypt = function () {
  return { type: "aes-ecb", key: "35323532303266393134396530363164", padding: "pkcs7" };
};
