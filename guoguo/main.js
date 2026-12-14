// 果果短剧 — Hopeapp module ported 2026-12-05 from the upstream
// i短剧 plugin com.idj.bundled.guoguo (research:
// ~/workspace/your_files/shortdrama-research.md — 72-ep drama
// ep1/37/72 all m3u8 206, no VIP).
//
// API: https://baidu.com.ifengying.cn/index.php/dsv1.{vod/show,
// vod/search, vod/player} — every response body is AES-128-CBC
// (key = IV = "EFCD8D3D1DAA31F4", PKCS7) base64. Decrypted JSON
// is MacCMS-shaped: list cards carry vod_id/vod_name/vod_pic;
// detail carries vod_play_from / vod_play_url ("$$$"-joined
// lines, "#"-joined episodes, "name$url" pairs).

var API = "https://baidu.com.ifengying.cn";
var PREFIX = "/index.php/dsv1.";
var AES_KEY_TEXT = "EFCD8D3D1DAA31F4";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
var SITE = "https://app.ggduanju.com/";
var ORIGIN = "https://app.ggduanju.com";
var channel = "果果短剧";

var CATS = [
  { id: "1", name: "短剧" },
  { id: "2", name: "电影" },
  { id: "3", name: "电视剧" },
  { id: "4", name: "动漫" }
];

var LINE_NAMES = {
  wwm3u8: "望望线路",
  modum3u8: "魔都线路",
  "1080zyk": "幼稚线路",
  bfzym3u8: "暴风线路",
  ffm3u8: "非凡线路",
  dyttm3u8: "天堂线路",
  tym3u8: "天涯线路",
  ffzy: "非凡资源",
  lzm3u8: "量子线路",
  snm3u8: "索尼线路",
  takm3u8: "天空线路"
};
var LINE_PREF = ["modum3u8", "wwm3u8", "tym3u8", "dyttm3u8", "ffm3u8", "1080zyk", "bfzym3u8", "ffzy", "lzm3u8", "snm3u8", "takm3u8"];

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
  return str(text)
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&lsquo;|&rsquo;/g, "'")
    .replace(/&hellip;/g, "...")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formEncode(obj) {
  var parts = [];
  var keys = Object.keys(obj || {});
  for (var i = 0; i < keys.length; i++) {
    parts.push(encodeURIComponent(keys[i]) + "=" + encodeURIComponent(str(obj[keys[i]])));
  }
  return parts.join("&");
}

function epNumOf(name) {
  var m = /(\d+)/.exec(str(name));
  if (!m) return 0;
  var n = Number(m[1]);
  return n >= 1 && n <= 9999 ? n : 0;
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

function bytesOf(data) {
  if (typeof data === "string") return host.utf8Encode(data);
  return data;
}

function decryptBody(body) {
  var key = host.utf8Encode(AES_KEY_TEXT);
  var cipher = host.base64Decode(str(body).replace(/ /g, "+"));
  var plain;
  try {
    plain = host.aesCbcDecrypt(key, key, cipher);
  } catch (e) {
    throw new Error(channel + " 響應解密失敗");
  }
  // Tolerate runtimes with padding on or off: strip a well-formed
  // PKCS7 tail when present.
  var bytes = bytesOf(plain);
  var len = bytes.length || 0;
  if (len > 0) {
    var pad = bytes[len - 1];
    if (pad >= 1 && pad <= 16 && pad <= len) {
      var ok = true;
      for (var i = 0; i < pad; i++) {
        if (bytes[len - 1 - i] !== pad) { ok = false; break; }
      }
      if (ok) bytes = bytes.slice(0, len - pad);
    }
  }
  var text = host.utf8Decode(bytes);
  var json = null;
  try {
    json = JSON.parse(host.preserveIntegers ? host.preserveIntegers(text) : text);
  } catch (e) {
    json = null;
  }
  if (!isRecord(json)) {
    throw new Error(channel + " 返回的數據讀不出來");
  }
  return json;
}

function apiRequest(path, params, method, what) {
  var url = API + PREFIX + path;
  var request = {
    url: url,
    method: method,
    headers: {
      "User-Agent": UA,
      Accept: "application/json, text/plain, */*",
      "Accept-Language": "zh-CN,zh;q=0.9",
      Origin: ORIGIN,
      Referer: SITE
    },
    timeoutMs: 20000
  };
  if (method === "POST") {
    request.headers["Content-Type"] = "application/x-www-form-urlencoded";
    request.body = formEncode(params || {});
  } else {
    var qs = formEncode(params || {});
    if (qs) request.url = url + "?" + qs;
  }
  var response;
  try {
    response = host.fetch(request);
  } catch (failure) {
    throw new Error(channel + " 連線失敗（" + what + "）：" + str(failure && failure.message));
  }
  var status = response.status || 0;
  if (status < 200 || status >= 300) {
    throw new Error(channel + " 請求失敗（" + what + "）：HTTP " + status);
  }
  var json = decryptBody(response.body);
  if (Number(json.code) !== 0) {
    throw new Error(channel + "：" + truncate(clean(json.msg) || "接口返回異常", 40));
  }
  return json;
}

function cardDrama(row, catName) {
  if (!isRecord(row)) return null;
  var sourceId = str(row.vod_id);
  if (!sourceId) return null;
  var title = clean(row.vod_name) || sourceId;
  var cover = str(row.vod_pic || row.vod_pic_thumb || "");
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: truncate(title, 512),
    name: truncate(title, 512),
    cover: cover,
    coverUrl: cover,
    categoryName: catName || "",
    remark: clean(row.vod_remarks) || "",
    description: truncate(clean(row.vod_blurb), 512)
  };
}

function parseGroup(groupText) {
  var eps = [];
  var seen = {};
  var parts = str(groupText).split("#");
  for (var i = 0; i < parts.length; i++) {
    var part = parts[i];
    if (!part) continue;
    var at = part.indexOf("$");
    var name = "";
    var url = "";
    if (at >= 0) {
      name = part.slice(0, at);
      url = part.slice(at + 1);
    } else {
      url = part;
    }
    url = str(url).trim();
    if (!/^https?:\/\//i.test(url)) continue;
    var n = epNumOf(name) || i + 1;
    if (seen[n]) continue;
    seen[n] = true;
    eps.push({ n: n, url: url });
  }
  eps.sort(function (a, b) { return a.n - b.n; });
  return eps;
}

function listLines(info) {
  var froms = str(info && info.vod_play_from).split("$$$");
  var urls = str(info && info.vod_play_url).split("$$$");
  var lines = [];
  for (var i = 0; i < urls.length; i++) {
    var code = str(froms[i]).trim() || "线路" + (i + 1);
    var eps = parseGroup(urls[i]);
    if (!eps.length) continue;
    var rank = LINE_PREF.indexOf(code);
    lines.push({
      code: code,
      name: LINE_NAMES[code] || code,
      eps: eps,
      rank: rank < 0 ? 99 : rank
    });
  }
  lines.sort(function (a, b) {
    return b.eps.length - a.eps.length || a.rank - b.rank;
  });
  return lines;
}

function verifyLine(line) {
  var first = line.eps && line.eps[0];
  if (!first || !first.url) return false;
  if (/\.mp4($|\?)/i.test(first.url)) return true;
  try {
    var response = host.fetch({
      url: first.url,
      method: "GET",
      headers: { "User-Agent": UA, Referer: SITE },
      timeoutMs: 8000
    });
    return (response.status || 0) === 200 && str(response.body).indexOf("#EXTM3U") === 0;
  } catch (e) {
    return false;
  }
}

function pickLineVerified(info, preferredCode) {
  var lines = listLines(info);
  if (!lines.length) return null;
  if (preferredCode) {
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].code === preferredCode) return lines[i];
    }
  }
  for (var j = 0; j < lines.length; j++) {
    if (verifyLine(lines[j])) return lines[j];
  }
  return lines[0];
}

function fetchPlayer(vodId) {
  var json = apiRequest("vod/player", { id: vodId, token: "" }, "GET", "讀取詳情");
  var info = json && json.info;
  if (!isRecord(info)) {
    throw new Error(channel + " 這部劇暫時沒有詳情");
  }
  return info;
}

function showList(catId, page) {
  var json = apiRequest(
    "vod/show",
    { id: catId, pid: "", by: "", page: page, token: "" },
    "POST",
    "讀取列表"
  );
  var rows = Array.isArray(json.list) ? json.list : [];
  var items = [];
  var seen = {};
  for (var i = 0; i < rows.length; i++) {
    var drama = cardDrama(rows[i], categoryName(catId));
    if (drama && !seen[drama.sourceId]) {
      seen[drama.sourceId] = true;
      items.push(drama);
    }
  }
  var pagecount = Number(json.pagecount) || 1;
  return { items: items, hasMore: page < pagecount };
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
    return showList(entry.id, p);
  },

  search: function (page, query) {
    var q = clean(query);
    if (!q) return { items: [], hasMore: false };
    var p = Math.max(1, Number(page) || 1);
    var json = apiRequest(
      "vod/search",
      { wd: q, page: p, token: "" },
      "POST",
      "搜尋"
    );
    var rows = Array.isArray(json.list) ? json.list : [];
    var items = [];
    var seen = {};
    for (var i = 0; i < rows.length; i++) {
      var drama = cardDrama(rows[i], "");
      if (drama && !seen[drama.sourceId]) {
        seen[drama.sourceId] = true;
        items.push(drama);
      }
    }
    var pagecount = Number(json.pagecount) || 1;
    return { items: items, hasMore: p < pagecount };
  },

  detail: function (sourceId) {
    var sid = str(sourceId).split(":")[0].trim();
    if (!sid) {
      throw new Error(channel + " 條目 ID 無效，請返回列表重新選擇");
    }
    var info = fetchPlayer(sid);
    var line = pickLineVerified(info, "");
    if (!line) {
      throw new Error(channel + " 這部劇暫時沒有可播線路");
    }
    var meta = [];
    if (clean(info.vod_year)) meta.push(clean(info.vod_year));
    if (clean(info.vod_area)) meta.push(clean(info.vod_area));
    if (clean(info.vod_actor)) meta.push("主演：" + clean(info.vod_actor));
    meta.push("线路：" + line.name + "（共" + line.eps.length + "集）");
    var descParts = [];
    var content = clean(info.vod_content);
    if (content) descParts.push(content);
    descParts.push("（" + meta.join(" · ") + "）");
    var tags = [];
    var typeName = clean(info.type_name);
    if (typeName) tags.push(typeName);
    var cast = [];
    if (clean(info.vod_actor)) {
      var names = clean(info.vod_actor).split(/[,，、\/]/);
      for (var a = 0; a < names.length; a++) {
        var nm = names[a].trim();
        if (nm) cast.push({ name: nm });
      }
    }
    var chapters = [];
    for (var i = 0; i < line.eps.length; i++) {
      var ep = line.eps[i];
      chapters.push({
        id: host.chapterId(sid, String(ep.n)),
        source: host.source,
        title: String(ep.n),
        currentEpisode: ep.n,
        vodId: sid,
        episodeIndex: ep.n,
        lineCode: line.code,
        vip: false
      });
    }
    var cover = str(info.vod_pic || info.vod_pic_thumb || "");
    var drama = {
      id: host.dramaId(sid),
      source: host.source,
      sourceId: sid,
      title: truncate(clean(info.vod_name) || sid, 512),
      name: truncate(clean(info.vod_name) || sid, 512),
      cover: cover,
      coverUrl: cover,
      description: truncate(descParts.join("\n"), 2000),
      tags: tags,
      categoryName: typeName || "",
      totalEpisode: chapters.length
    };
    if (cast.length) drama.cast = cast;
    return { drama: drama, chapters: chapters };
  },

  resolveMedia: function (task) {
    var chapter = task && isRecord(task.chapter) ? task.chapter : {};
    var vodId = str(chapter.vodId);
    var epIndex = Number(chapter.episodeIndex) || 0;
    var lineCode = str(chapter.lineCode);
    if (!vodId || !epIndex) {
      var parts = str(chapter.id).split(":");
      if (parts.length >= 3) {
        vodId = parts[1];
        epIndex = Number(parts[2]) || 0;
      }
    }
    if (!vodId || !epIndex) {
      throw new Error(channel + " 播放資訊無效，請返回詳情重新進入");
    }
    var info = fetchPlayer(vodId);
    var line = pickLineVerified(info, lineCode);
    if (!line) {
      throw new Error(channel + " 這部劇暫時沒有可播線路");
    }
    for (var i = 0; i < line.eps.length; i++) {
      if (line.eps[i].n === epIndex) {
        var media = { url: line.eps[i].url, referer: SITE, label: line.name };
        // Offer the other lines as variants for the same episode,
        // but only lines whose first episode actually serves a
        // playlist (some MacCMS lines 403 datacenter IPs).
        var all = listLines(info);
        var variants = [];
        var seenUrl = {};
        for (var j = 0; j < all.length; j++) {
          if (all[j].code !== line.code && !verifyLine(all[j])) continue;
          for (var k = 0; k < all[j].eps.length; k++) {
            if (all[j].eps[k].n === epIndex && !seenUrl[all[j].eps[k].url]) {
              seenUrl[all[j].eps[k].url] = true;
              variants.push({ url: all[j].eps[k].url, referer: SITE, label: all[j].name });
            }
          }
        }
        if (variants.length > 1) media.variants = variants;
        return media;
      }
    }
    throw new Error(channel + " 沒有第 " + epIndex + " 集（本線路共 " + line.eps.length + " 集）");
  }
};
