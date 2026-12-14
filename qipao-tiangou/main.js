// 站源模块：小果影视（guoapp）· 气泡TV·闪电秒播
// 站点：qipaotv.dpdns.org / www.qipaotv.com / qipaosp.dpdns.org
// 线路：闪电秒播（/api-tiangou/）

var HOSTAPI = (typeof host !== "undefined" && host) ? host : {};
var SOURCE_NAME = "气泡TV·闪电秒播";
var MODULE_ID = "qipao-tiangou";
// 模块标识：宿主给的 source 就是清单里的 id，内容编号必须带上它，App 才认得出归属
var SOURCE_KEY = (HOSTAPI && typeof HOSTAPI.source === "string" && HOSTAPI.source) ? HOSTAPI.source : MODULE_ID;
var LINE_INDEX = 2;
var LINES = ["/api-jisu/", "/api-vv/", "/api-tiangou/", "/api-hs/"];
var HOSTS = [
  "https://qipaotv.dpdns.org",
  "https://www.qipaotv.com",
  "https://qipaosp.dpdns.org"
];
var UA = "Mozilla/5.0 (Linux; Android 13; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
var TIMEOUT = 12000;
var PAGE_SIZE = 0;

var _state = { host: 0, token: {} };

function plog() {
  if (HOSTAPI && typeof HOSTAPI.log === "function") {
    try {
      HOSTAPI.log("[qipao] " + Array.prototype.slice.call(arguments).join(" "));
    } catch (e) {}
  }
}

/* ---------------- base64 / utf8 ---------------- */
var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function b64ToBytes(input) {
  var str = String(input == null ? "" : input).replace(/[^A-Za-z0-9+/=]/g, "");
  var out = [];
  var i = 0;
  while (i < str.length) {
    var c1 = B64.indexOf(str.charAt(i++));
    var c2 = B64.indexOf(str.charAt(i++));
    var c3 = B64.indexOf(str.charAt(i++));
    var c4 = B64.indexOf(str.charAt(i++));
    if (c1 < 0 || c2 < 0) break;
    out.push(((c1 << 2) | (c2 >> 4)) & 0xff);
    if (c3 >= 0) out.push(((c2 << 4) | (c3 >> 2)) & 0xff);
    if (c4 >= 0) out.push(((c3 << 6) | c4) & 0xff);
  }
  return out;
}

function utf8Decode(bytes) {
  var out = "";
  var i = 0;
  while (i < bytes.length) {
    var c = bytes[i++];
    if (c < 0x80) {
      out += String.fromCharCode(c);
    } else if (c >= 0xc0 && c < 0xe0) {
      out += String.fromCharCode(((c & 0x1f) << 6) | (bytes[i++] & 0x3f));
    } else if (c >= 0xe0 && c < 0xf0) {
      out += String.fromCharCode(((c & 0x0f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f));
    } else if (c >= 0xf0) {
      var cp = ((c & 0x07) << 18) | ((bytes[i++] & 0x3f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f);
      cp -= 0x10000;
      out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
    }
  }
  return out;
}

/* ---------------- 响应解码：反转 base64 + 动态盐 ---------------- */
function decodePayload(text) {
  var t = String(text == null ? "" : text).trim();
  if (!t) throw new Error("响应为空");
  if (t.charAt(0) === "{" || t.charAt(0) === "[") return JSON.parse(t);
  var rev = t.split("").reverse().join("");
  var raw = b64ToBytes(rev);
  if (raw.length > 2 && raw[0] === 0) {
    var salt = raw[1];
    var body = [];
    for (var i = 2; i < raw.length; i++) body.push(raw[i] ^ salt);
    return JSON.parse(utf8Decode(body));
  }
  return JSON.parse(utf8Decode(raw));
}

function bodyText(response) {
  var body = response ? response.body : null;
  if (body == null) return "";
  if (typeof body === "string") return body;
  if (typeof body === "object" && typeof body.length === "number") {
    var out = [];
    for (var i = 0; i < body.length; i++) out.push(body[i] & 0xff);
    return utf8Decode(out);
  }
  return String(body);
}

/* ---------------- 网络 ---------------- */
function doFetch(url, options) {
  options = options || {};
  if (!HOSTAPI || typeof HOSTAPI.fetch !== "function") throw new Error("宿主不支持网络请求");
  var payload = {
    url: String(url),
    method: String(options.method || "GET").toUpperCase(),
    headers: options.headers || {},
    timeoutMs: TIMEOUT,
    anyStatus: true,
    followRedirects: true,
    limit: 16 * 1024 * 1024
  };
  if (options.body != null) payload.body = options.body;
  var response = HOSTAPI.fetch(payload);
  if (!response) throw new Error("无响应");
  return {
    status: Number(response.status) || 0,
    body: bodyText(response),
    url: response.url || String(url)
  };
}

function baseHeaders(hostBase) {
  return {
    "User-Agent": UA,
    "Accept": "application/json, text/plain, */*",
    "Accept-Language": "zh-CN,zh;q=0.9",
    "Referer": hostBase + "/",
    "Origin": hostBase
  };
}

function cacheGet(key) {
  try {
    if (HOSTAPI && typeof HOSTAPI.cacheGet === "function") {
      var value = HOSTAPI.cacheGet(key);
      if (value != null && typeof value !== "undefined") return String(value);
    }
  } catch (e) {}
  return "";
}

function cacheSet(key, value, ttl) {
  try {
    if (HOSTAPI && typeof HOSTAPI.cacheSet === "function") HOSTAPI.cacheSet(key, value, ttl);
  } catch (e) {}
}

function getToken(hostBase) {
  var cached = _state.token[hostBase];
  if (cached && cached.exp > Date.now()) return cached.tk;
  var stored = cacheGet("qipao.tk." + hostBase);
  if (stored) {
    var seg = stored.split("|");
    if (seg.length === 2 && Number(seg[1]) > Date.now() + 60000 && seg[0]) {
      _state.token[hostBase] = { tk: seg[0], exp: Number(seg[1]) };
      return seg[0];
    }
  }
  var headers = baseHeaders(hostBase);
  headers["Content-Type"] = "application/json";
  var response = doFetch(hostBase + "/api-verify", {
    method: "POST",
    headers: headers,
    body: JSON.stringify({ token: "refresh" })
  });
  if (response.status >= 400) throw new Error("鉴权 HTTP " + response.status);
  var data = decodePayload(response.body);
  if (!data || !data.ok || !data.tk) throw new Error("鉴权失败");
  var exp = parseInt(String(data.tk).split(".")[0], 10) || 0;
  _state.token[hostBase] = { tk: data.tk, exp: exp - 60000 };
  cacheSet("qipao.tk." + hostBase, data.tk + "|" + (exp - 60000), 30 * 60 * 1000);
  return data.tk;
}

// 站点有的条目 id 本身带 %XX 转义，直接 encodeURIComponent 会二次编码导致 400
function enc(value) {
  return encodeURIComponent(String(value)).replace(/%25([0-9A-Fa-f]{2})/g, "%$1");
}

function buildQuery(params) {
  var parts = [];
  for (var key in params) {
    if (!Object.prototype.hasOwnProperty.call(params, key)) continue;
    var value = params[key];
    if (value === undefined || value === null || value === "") continue;
    parts.push(enc(key) + "=" + enc(value));
  }
  return parts.join("&");
}

// 带域名轮换的接口请求
function apiRequest(path, params) {
  var lastError = null;
  for (var attempt = 0; attempt < HOSTS.length; attempt++) {
    var hi = (_state.host + attempt) % HOSTS.length;
    var hostBase = HOSTS[hi];
    for (var retry = 0; retry < 2; retry++) {
      try {
        var token = getToken(hostBase);
        var headers = baseHeaders(hostBase);
        headers["x-app-token"] = token;
        var url = hostBase + path + "?" + buildQuery(params);
        var response = doFetch(url, { headers: headers });
        if (response.status === 403 && retry === 0) {
          delete _state.token[hostBase];
          continue;
        }
        if (response.status >= 400) throw new Error("HTTP " + response.status);
        var data = decodePayload(response.body);
        if (data && data.maintenance) throw new Error(String(data.msg || "站点维护中"));
        _state.host = hi;
        return data;
      } catch (error) {
        lastError = error;
        delete _state.token[hostBase];
        break;
      }
    }
  }
  throw lastError || new Error("接口无响应");
}

function linePath(index) {
  var i = Number(index);
  if (!(i >= 0 && i < LINES.length)) i = LINE_INDEX;
  return LINES[i];
}

/* ---------------- 工具 ---------------- */
function str(value) {
  return value == null ? "" : String(value);
}

function absolute(url, hostBase) {
  var u = str(url).trim();
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.charAt(0) === "/") return hostBase + u;
  return hostBase + "/" + u;
}

function hostOf(url) {
  var m = /^https?:\/\/[^/]+/i.exec(str(url));
  return m ? m[0] : HOSTS[_state.host];
}

/* ---------------- 分类 ---------------- */
var _categoryCache = null;

function loadCategories(force) {
  if (_categoryCache && !force) return _categoryCache;
  if (!force) {
    var stored = cacheGet("qipao.cats." + LINE_INDEX);
    if (stored) {
      try {
        var parsed = JSON.parse(stored);
        if (parsed && parsed.length) {
          _categoryCache = parsed;
          return parsed;
        }
      } catch (e) {}
    }
  }
  var data = apiRequest(linePath(LINE_INDEX), { ac: "list" });
  var list = data && data.class ? data.class : [];
  var out = [{ id: "", name: "全部" }];
  var seen = {};
  for (var i = 0; i < list.length; i++) {
    var item = list[i] || {};
    var id = str(item.type_id);
    var name = str(item.type_name);
    if (!id || !name) continue;
    if (Object.prototype.hasOwnProperty.call(seen, id)) continue;
    seen[id] = true;
    out.push({ id: id, name: name });
  }
  _categoryCache = out;
  cacheSet("qipao.cats." + LINE_INDEX, JSON.stringify(out), 6 * 60 * 60 * 1000);
  return out;
}

/* ---------------- 列表 ---------------- */
// 宿主要求：剧集/分集 id 一律是「模块标识:条目id」，来源字段也必须是模块标识
function dramaIdOf(sourceId) {
  var key = str(sourceId);
  if (HOSTAPI && typeof HOSTAPI.dramaId === "function") return HOSTAPI.dramaId(key);
  return SOURCE_KEY + ":" + key;
}

function chapterIdOf(sourceId, key) {
  var sid = str(sourceId);
  var ck = str(key);
  if (HOSTAPI && typeof HOSTAPI.chapterId === "function") return HOSTAPI.chapterId(sid, ck);
  return SOURCE_KEY + ":" + sid + ":" + ck;
}

function mapListItem(item) {
  if (!item) return null;
  var id = str(item.vod_id);
  if (!id) return null;
  var title = str(item.vod_name) || id;
  var cover = absolute(str(item.vod_pic), HOSTS[_state.host]);
  var drama = {
    id: dramaIdOf(id),
    sourceId: id,
    source: SOURCE_KEY,
    title: title,
    name: title,
    cover: cover,
    coverUrl: cover
  };
  var remark = str(item.vod_remarks);
  if (remark) drama.remark = remark;
  var typeName = str(item.type_name);
  if (typeName) {
    drama.typeName = typeName;
    drama.categoryName = typeName;
  }
  return drama;
}

function catalogPage(page, category) {
  var pageNo = Number(page) > 0 ? Math.floor(Number(page)) : 1;
  var params = { ac: "videolist", pg: pageNo };
  var type = str(category).trim();
  if (type) params.t = type;
  var data = null;
  try {
    data = apiRequest(linePath(LINE_INDEX), params);
  } catch (error) {
    // 主线路不通时退到其它线路兜底，保证还能出内容
    for (var li = 0; li < LINES.length; li++) {
      if (li === LINE_INDEX) continue;
      try {
        data = apiRequest(linePath(li), { ac: "videolist", pg: pageNo });
        if (data && data.list && data.list.length) break;
      } catch (e) {}
    }
    if (!data) throw error;
  }
  var raw = data && data.list ? data.list : [];
  var items = [];
  for (var i = 0; i < raw.length; i++) {
    var drama = mapListItem(raw[i]);
    if (drama) items.push(drama);
  }
  var current = Number(data && data.page) > 0 ? Number(data.page) : pageNo;
  var pages = Number(data && data.pagecount) > 0 ? Number(data.pagecount) : current;
  return { items: items, hasMore: current < pages, page: current, pageCount: pages };
}

/* ---------------- 搜索 ---------------- */
function search(page, query) {
  var keyword = str(query).trim();
  if (!keyword) return { items: [], hasMore: false };
  var data = apiRequest("/api-search", { wd: keyword });
  var raw = data && data.list ? data.list : [];
  var items = [];
  var seen = {};
  for (var i = 0; i < raw.length; i++) {
    var item = raw[i] || {};
    var vid = str(item.vod_id);
    if (!vid) continue;
    var lineIdx = Number(item.line_idx);
    if (!(lineIdx >= 0 && lineIdx < LINES.length)) lineIdx = LINE_INDEX;
    var key = lineIdx + "|" + vid;
    if (Object.prototype.hasOwnProperty.call(seen, key)) continue;
    seen[key] = true;
    item.vod_id = key;
    var drama = mapListItem(item);
    if (!drama) continue;
    drama.sourceId = key;
    drama.id = dramaIdOf(key);
    var tag = str(item.source_tag);
    if (tag) drama.remark = drama.remark ? drama.remark + " · " + tag : tag;
    items.push(drama);
  }
  return { items: items, hasMore: false };
}

/* ---------------- 详情 ---------------- */
function parseSourceId(sourceId) {
  var raw = str(sourceId).trim();
  // 容错：万一宿主把带模块前缀的 id 直接传回来
  var pre = SOURCE_KEY + ":";
  if (raw.indexOf(pre) === 0) raw = raw.substring(pre.length);
  var lineIdx = LINE_INDEX;
  var id = raw;
  var m = /^(\d+)\|([\s\S]+)$/.exec(raw);
  if (m) {
    var idx = Number(m[1]);
    if (idx >= 0 && idx < LINES.length) {
      lineIdx = idx;
      id = m[2];
    }
  }
  return { line: lineIdx, id: id };
}

function splitPlay(v) {
  var raw = str(v.vod_play_url);
  var fromNames = str(v.vod_play_from).split("$$$");
  var groups = raw.split("$$$");
  var result = [];
  for (var gi = 0; gi < groups.length; gi++) {
    var group = str(groups[gi]).trim();
    if (!group) continue;
    var parts = group.split("#");
    var episodes = [];
    for (var ei = 0; ei < parts.length; ei++) {
      var seg = str(parts[ei]).trim();
      if (!seg) continue;
      var cut = seg.indexOf("$");
      var name = cut > 0 ? seg.substring(0, cut) : "第" + (ei + 1) + "集";
      var url = cut >= 0 ? seg.substring(cut + 1) : seg;
      url = url.trim();
      if (!url) continue;
      episodes.push({ name: name, url: url });
    }
    if (episodes.length) {
      result.push({ name: str(fromNames[gi]) || "线路" + (gi + 1), episodes: episodes });
    }
  }
  if (!result.length) {
    var whole = str(v.vod_play_url).trim();
    if (whole && /^(https?:|\/)/i.test(whole)) {
      result.push({ name: "默认", episodes: [{ name: "正片", url: whole }] });
    }
  }
  return result;
}

function detail(sourceId) {
  var rawId = str(sourceId).trim();
  var parsed = parseSourceId(sourceId);
  if (!parsed.id) throw new Error("缺少影片ID");
  var data = apiRequest(linePath(parsed.line), { ac: "detail", ids: parsed.id });
  var v = data && data.list && data.list[0];
  if (!v) throw new Error("详情为空");
  var hostBase = HOSTS[_state.host];
  var title = str(v.vod_name) || parsed.id;
  var cover = absolute(str(v.vod_pic), hostBase);
  var intro = str(v.vod_content) || str(v.vod_blurb) || "";
  var lines = splitPlay(v);
  var chapters = [];
  var index = 0;
  for (var li = 0; li < lines.length; li++) {
    var line = lines[li];
    for (var ei = 0; ei < line.episodes.length; ei++) {
      var ep = line.episodes[ei];
      index += 1;
      var payload = { u: ep.url, l: line.name, i: parsed.line };
      chapters.push({
        id: chapterIdOf(rawId, String(index)),
        source: SOURCE_KEY,
        title: ep.name || "第" + index + "集",
        name: ep.name || "第" + index + "集",
        currentEpisode: index,
        episode: index,
        videoUrl: JSON.stringify(payload),
        referer: hostBase + "/"
      });
    }
  }
  if (!chapters.length) {
    chapters.push({
      id: chapterIdOf(rawId, "1"),
      source: SOURCE_KEY,
      title: "正片",
      name: "正片",
      currentEpisode: 1,
      episode: 1,
      videoUrl: JSON.stringify({ u: str(v.vod_play_url), l: "", i: parsed.line }),
      referer: hostBase + "/"
    });
  }
  var tags = [];
  var rawTags = [str(v.type_name), str(v.vod_class), str(v.vod_tag)].join(",");
  rawTags.split(",").forEach(function (t) {
    var ct = str(t).trim();
    if (ct && tags.indexOf(ct) < 0 && tags.length < 10) tags.push(ct);
  });
  var drama = {
    id: dramaIdOf(rawId),
    source: SOURCE_KEY,
    sourceId: rawId,
    title: title,
    name: title,
    cover: cover,
    coverUrl: cover,
    intro: intro,
    desc: intro,
    categoryName: str(v.type_name),
    tags: tags,
    totalEpisode: chapters.length,
    episodeCount: chapters.length
  };
  return { drama: drama, chapters: chapters };
}

/* ---------------- 取流 ---------------- */
function resolveMedia(task) {
  var ctx = task || {};
  var chapter = ctx.chapter || ctx;
  var raw = chapter.videoUrl != null ? chapter.videoUrl : chapter.url;
  var info = raw;
  if (typeof raw === "string" && raw.charAt(0) === "{") {
    try { info = JSON.parse(raw); } catch (e) { info = { u: raw }; }
  }
  var url = str(info && (info.u || info.url || info.src));
  if (!url) url = str(raw);
  if (!url) throw new Error("播放地址为空");
  var hostBase = hostOf(url.indexOf("http") === 0 ? url : HOSTS[_state.host]);
  url = absolute(url, hostBase);
  var referer = hostBase + "/";
  var media = {
    url: url,
    referer: referer,
    credentials: {
      userAgent: UA,
      referer: referer
    }
  };
  if (HOSTAPI && typeof HOSTAPI.prepareWebMedia === "function") {
    return HOSTAPI.prepareWebMedia(media, SOURCE_NAME);
  }
  return {
    streams: [
      {
        url: url,
        format: "hls",
        name: "自动",
        headers: { "User-Agent": UA, "Referer": referer }
      }
    ]
  };
}

/* ---------------- 导出 ---------------- */
module.exports = {
  validCategory: function (category) {
    if (category === undefined || category === null || category === "") return true;
    var list = loadCategories(false);
    var id = str(category);
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return true;
    }
    return false;
  },

  categories: function (force) {
    try {
      var list = loadCategories(!!force);
      return list.length ? list : [{ id: "", name: "全部" }];
    } catch (error) {
      plog("分类失败", error && error.message);
      return [{ id: "", name: "全部" }];
    }
  },

  catalogPage: function (page, category) {
    return catalogPage(page, category);
  },

  search: function (page, query) {
    return search(page, query);
  },

  detail: function (sourceId) {
    return detail(sourceId);
  },

  resolveMedia: function (task) {
    return resolveMedia(task);
  },

  suggestions: function (query) {
    try {
      var kw = str(query).trim();
      if (!kw || kw.length > 80) return [];
      var cacheKey = "qipao.suggest." + kw;
      var cached = cacheGet(cacheKey);
      if (cached) {
        try {
          var parsed = JSON.parse(cached);
          if (Array.isArray(parsed)) return parsed;
        } catch (e) {}
      }
      var res = search(1, kw);
      var list = (res && res.items) || [];
      var out = [];
      for (var i = 0; i < list.length && out.length < 8; i++) {
        var t = str(list[i] && list[i].title).trim();
        if (t && t !== kw && out.indexOf(t) < 0) out.push(t);
      }
      cacheSet(cacheKey, JSON.stringify(out), 2 * 60 * 1000);
      return out;
    } catch (e) {
      return [];
    }
  },

  validRecommendation: function () {
    return true;
  },

  recommendations: function (genre, cursor, seen) {
    var page = (typeof cursor === "number" && cursor > 0) ? Math.floor(cursor) : 1;
    var exclude = {};
    if (Array.isArray(seen)) {
      for (var i = 0; i < seen.length; i++) exclude[str(seen[i])] = true;
    }
    var res = catalogPage(page, str(genre).trim());
    var raw = (res && res.items) || [];
    var items = [];
    for (var j = 0; j < raw.length; j++) {
      var it = raw[j];
      if (!exclude[it.id] && !exclude[it.sourceId]) items.push(it);
    }
    return { items: items, cursor: page + 1, hasMore: !!(res && res.hasMore) };
  },

  coverAddress: function (drama, sourceId) {
    if (drama && (drama.cover || drama.coverUrl)) {
      return drama.cover || drama.coverUrl;
    }
    var sid = str(sourceId || (drama && drama.sourceId)).trim();
    if (!sid) return "";
    return detail(sid).drama.cover;
  },

  needsExtraMetadata: function (drama) {
    if (!drama) return false;
    return !drama.intro && !drama.desc;
  },

  extraMetadata: function (drama, sourceId) {
    try {
      var sid = str(sourceId || (drama && drama.sourceId)).trim();
      if (!sid) return null;
      return detail(sid).drama;
    } catch (e) {
      return null;
    }
  }
};
