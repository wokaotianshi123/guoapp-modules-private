// 汽水短劇 (noyboiwy.com) module for Hopeapp.
// Next.js SSR site: /category/{id}?page=, /search?q=&page=,
// /drama/{uuid} detail, /drama/{uuid}/{n} episode pages. Playback
// needs a guest session: POST /api/age {adult:true} then
// POST /api/account/bootstrap creates a guest account (cookies), then
// GET /api/playback/{uuid}/{n} returns a signed /api/playlist/... URL
// that only serves with the session cookie (HTTP 428 without it).
// resolveMedia runs that flow, fetches the playlist with the session,
// rewrites every segment/key URI to an absolute CDN URL, and hands
// the player the inline playlist plus the session cookie as media
// credentials — no third-party re-hosting involved. Covers are
// AES-ECB-encrypted .bnc files the site decrypts in-browser; the app
// cover decoder does not know that scheme, so covers may show as
// placeholders (playback is unaffected). Ported from the iDuanju
// noyboiwy plugin, rewritten to the Hopeapp contract.
var SITE = "https://noyboiwy.com";
var USER_AGENT = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
var UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var SESSION_CACHE_KEY = "qishui:session";
var SESSION_TTL_MS = 20 * 60 * 1000;

var CATEGORIES = [
  { id: "ai_duanju", name: "AI短劇" },
  { id: "ai_manju", name: "AI漫劇" },
  { id: "ai_huanlian", name: "AI換臉" },
  { id: "ai_mogai", name: "AI魔改" },
  { id: "zrdj", name: "真人短劇" }
];

function str(value) {
  return value === undefined || value === null ? "" : String(value);
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function decodeHtml(text) {
  if (!text) {
    return "";
  }
  var value = String(text);
  value = value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  value = value.replace(/&quot;/g, "\"").replace(/&#0?39;/g, "'").replace(/&apos;/g, "'");
  value = value.replace(/&nbsp;/g, " ");
  return value.trim();
}

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function fetchPage(url, referer) {
  var res = host.fetch({
    url: url,
    headers: { "User-Agent": USER_AGENT, Referer: referer || SITE + "/" },
    timeoutMs: 25000,
    limit: 8 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 428, 500]
  });
  if (res.status === 404) {
    throw new Error("汽水短劇 頁面不存在");
  }
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("汽水短劇 請求失敗（HTTP " + res.status + "）");
  }
  return String(res.body || "");
}

function flightCovers(html) {
  var map = {};
  var re = /https?:\/\/[^"'\s\\]+\/qishui\/pub\/drama\/cover\/([0-9a-f-]{36})\/[^"'\s\\]+?\.bnc/g;
  var match;
  while ((match = re.exec(String(html || ""))) !== null) {
    if (!map[match[1]]) {
      map[match[1]] = match[0];
    }
  }
  return map;
}

function parseCards(html) {
  var items = [];
  var seen = {};
  var covers = flightCovers(html);
  var source = String(html || "");
  var re = /<a\b[^>]*href="\/drama\/([0-9a-f-]{36})"[^>]*>/gi;
  var match;
  while ((match = re.exec(source)) !== null) {
    var uuid = match[1];
    var tag = match[0];
    var labelMatch = /aria-label="([^"]*)"/i.exec(tag);
    var title = labelMatch ? decodeHtml(labelMatch[1]).replace(/，查看詳情$/, "").replace(/，查看详情$/, "").replace(/查看詳情$/, "").replace(/查看详情$/, "").trim() : "";
    if (!title) {
      var rest = source.slice(match.index, match.index + 1200);
      var altMatch = /<img[^>]+alt="([^"]+)"/i.exec(rest);
      title = altMatch ? decodeHtml(altMatch[1]) : "";
    }
    if (!title) {
      continue;
    }
    if (seen[uuid]) {
      if (title.length > seen[uuid].title.length) {
        seen[uuid].title = title;
        seen[uuid].name = title;
      }
      continue;
    }
    var cover = covers[uuid] || "";
    var item = {
      id: host.dramaId(uuid),
      source: host.source,
      sourceId: uuid,
      title: title,
      name: title,
      desc: "",
      intro: "",
      cover: cover,
      coverUrl: cover,
      remark: "",
      badge: "",
      totalEpisode: 0,
      episodeCount: 0
    };
    seen[uuid] = item;
    items.push(item);
  }
  return items;
}

function validCategory(category) {
  if (category === "" || category === undefined || category === null) {
    return true;
  }
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === String(category)) {
      return true;
    }
  }
  return false;
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function catalogPage(page, category, filters) {
  var cat = String(category || "ai_duanju");
  if (!validCategory(cat) || cat === "") {
    cat = "ai_duanju";
  }
  var current = pageOf(page);
  var html = fetchPage(SITE + "/category/" + cat + "?page=" + current);
  var items = parseCards(html);
  return { items: items, hasMore: items.length >= 12 };
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var html = fetchPage(SITE + "/search?q=" + encodeURIComponent(keyword) + "&page=" + current);
  var items = parseCards(html);
  return { items: items, hasMore: items.length >= 12 };
}

function isAgeNotice(text) {
  return /年滿\s*18\s*(周歲|歲)|年满\s*18\s*(周岁|岁)|本站含有成人內容|本站含有成人内容|僅限年滿|仅限年满|未滿\s*18|未满\s*18/.test(String(text || ""));
}

function totalCount(html) {
  var text = String(html || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  var match = /(?:更新至|共|全)\s*(\d{1,3})\s*集/.exec(text);
  if (!match) {
    return 0;
  }
  var n = Number(match[1]);
  return n >= 1 && n <= 200 ? n : 0;
}

function detail(sourceId) {
  var uuid = String(sourceId || "").trim().toLowerCase();
  if (!UUID_PATTERN.test(uuid)) {
    throw new Error("汽水短劇 條目 ID 無效");
  }
  var pageUrl = SITE + "/drama/" + uuid;
  var html = fetchPage(pageUrl);
  var h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  var title = h1 ? stripTags(h1[1]) : uuid;
  var intro = "";
  var synopsis = /<[^>]+class="[^"]*poster-preview-synopsis[^"]*"[^>]*>([\s\S]*?)<\//i.exec(html);
  if (synopsis) {
    intro = stripTags(synopsis[1]);
  }
  if (!intro) {
    var meta = /<meta[^>]+(?:name="description"|property="og:description")[^>]+content="([^"]*)"/i.exec(html);
    if (meta) {
      var text = decodeHtml(meta[1]);
      if (text.length > 10 && !isAgeNotice(text)) {
        intro = text;
      }
    }
  }
  var covers = flightCovers(html);
  var cover = covers[uuid] || "";
  var numbers = {};
  var epRe = new RegExp("href=\"/drama/" + uuid + "/(\\d+)\"", "gi");
  var match;
  while ((match = epRe.exec(html)) !== null) {
    numbers[Number(match[1])] = true;
  }
  if (!Object.keys(numbers).length) {
    var flight = String(html).replace(/\\\//g, "/");
    var flightRe = new RegExp("/drama/" + uuid + "/(\\d+)(?:/|[\"'\\s]|$)", "g");
    while ((match = flightRe.exec(flight)) !== null) {
      numbers[Number(match[1])] = true;
    }
  }
  if (!Object.keys(numbers).length) {
    var total = totalCount(html);
    for (var i = 1; i <= total; i++) {
      numbers[i] = true;
    }
  }
  if (!Object.keys(numbers).length) {
    numbers[1] = true;
  }
  var sorted = Object.keys(numbers).map(Number).sort(function (a, b) {
    return a - b;
  });
  var drama = {
    id: host.dramaId(uuid),
    source: host.source,
    sourceId: uuid,
    title: title,
    name: title,
    desc: intro,
    intro: intro,
    cover: cover,
    coverUrl: cover,
    tags: [],
    categoryName: "",
    onlineDate: "",
    totalEpisode: sorted.length,
    episodeCount: sorted.length
  };
  var chapters = sorted.map(function (n) {
    return {
      id: host.chapterId(uuid, String(n)),
      source: host.source,
      title: String(n),
      currentEpisode: n,
      pageUrl: pageUrl + "/" + n,
      referer: pageUrl
    };
  });
  return { drama: drama, chapters: chapters };
}

function mergeCookies(jar, headers) {
  if (!headers || typeof headers !== "object") {
    return;
  }
  var raw = headers["set-cookie"] || headers["Set-Cookie"] || "";
  var lines = Array.isArray(raw) ? raw : String(raw).split(/,\s*(?=[^;,\s]+=)/);
  lines.forEach(function (line) {
    var pair = String(line || "").split(";")[0];
    var idx = pair.indexOf("=");
    if (idx > 0) {
      var name = pair.slice(0, idx).trim();
      var value = pair.slice(idx + 1).trim();
      if (name && value) {
        jar[name] = value;
      }
    }
  });
}

function cookieHeader(jar) {
  return Object.keys(jar).map(function (name) {
    return name + "=" + jar[name];
  }).join("; ");
}

function apiRequest(jar, method, url, body, referer) {
  var headers = { "User-Agent": USER_AGENT, Referer: referer || SITE + "/" };
  var cookie = cookieHeader(jar);
  if (cookie) {
    headers.Cookie = cookie;
  }
  if (method === "POST") {
    headers.Origin = SITE;
    headers["Content-Type"] = "application/json";
  }
  var res = host.fetch({
    method: method,
    url: url,
    headers: headers,
    body: body,
    timeoutMs: 25000,
    limit: 4 * 1024 * 1024,
    acceptStatus: [400, 401, 403, 404, 428, 500]
  });
  mergeCookies(jar, res.headers);
  var json = null;
  try {
    json = JSON.parse(String(res.body || "null"));
  } catch (error) {}
  return { status: Number(res.status || 0), json: json, body: String(res.body || "") };
}

function loadCachedSession() {
  try {
    var raw = host.cacheGet(SESSION_CACHE_KEY);
    if (typeof raw === "string" && raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.cookie && Date.now() - (parsed.at || 0) < SESSION_TTL_MS) {
        return parsed.cookie;
      }
    }
  } catch (error) {}
  return "";
}

function saveCachedSession(cookie) {
  try {
    host.cacheSet(SESSION_CACHE_KEY, JSON.stringify({ at: Date.now(), cookie: cookie }), SESSION_TTL_MS);
  } catch (error) {}
}

function clearCachedSession() {
  try {
    host.cacheSet(SESSION_CACHE_KEY, "", 1);
  } catch (error) {}
}

function ensureSession(referer) {
  var cached = loadCachedSession();
  if (cached) {
    return cached;
  }
  var jar = {};
  var age = apiRequest(jar, "POST", SITE + "/api/age", JSON.stringify({ adult: true }), referer);
  if (age.status < 200 || age.status >= 300) {
    throw new Error("汽水短劇 年齡確認失敗（HTTP " + age.status + "）");
  }
  var account = apiRequest(jar, "GET", SITE + "/api/account", null, referer);
  if (account.json && account.json.signedIn === true) {
    var cookie1 = cookieHeader(jar);
    saveCachedSession(cookie1);
    return cookie1;
  }
  var lastInfo = "account HTTP " + account.status;
  for (var attempt = 0; attempt < 4; attempt++) {
    var boot = apiRequest(jar, "POST", SITE + "/api/account/bootstrap", JSON.stringify({ share_source: "direct" }), referer);
    if (boot.json && boot.json.signedIn === true) {
      var cookie2 = cookieHeader(jar);
      saveCachedSession(cookie2);
      return cookie2;
    }
    if (boot.status !== 202 && (boot.status < 200 || boot.status >= 300)) {
      throw new Error("汽水短劇 訪客帳號建立失敗（HTTP " + boot.status + "）");
    }
    lastInfo = "bootstrap HTTP " + boot.status;
    var check = apiRequest(jar, "GET", SITE + "/api/account", null, referer);
    if (check.json && check.json.signedIn === true) {
      var cookie3 = cookieHeader(jar);
      saveCachedSession(cookie3);
      return cookie3;
    }
  }
  throw new Error("汽水短劇 訪客帳號未就緒（" + lastInfo + "）");
}

function absolutizePlaylist(text, playlistUrl) {
  var base = String(playlistUrl || "").replace(/[?#].*$/, "");
  var dir = base.slice(0, base.lastIndexOf("/") + 1);
  var origin = (base.match(/^https?:\/\/[^\/]+/) || [""])[0];
  function abs(value) {
    var url = String(value || "").trim();
    if (!url) {
      return url;
    }
    if (/^https?:\/\//i.test(url)) {
      return url;
    }
    if (url.indexOf("//") === 0) {
      return "https:" + url;
    }
    if (url.charAt(0) === "/") {
      return origin + url;
    }
    return dir + url;
  }
  var out = [];
  String(text).split("\n").forEach(function (line) {
    var trimmed = line.replace(/\s+$/, "");
    if (!trimmed) {
      return;
    }
    if (trimmed.charAt(0) === "#") {
      out.push(trimmed.replace(/URI="([^"]*)"/g, function (m, uri) {
        return "URI=\"" + abs(uri) + "\"";
      }));
    } else {
      out.push(abs(trimmed));
    }
  });
  return out.join("\n") + "\n";
}

function resolveMedia(task) {
  var dramaId = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  var uuid = dramaId.indexOf(prefix) === 0 ? dramaId.slice(prefix.length).trim().toLowerCase() : "";
  var chapter = (task && task.chapter) || {};
  var epIndex = Number(chapter.currentEpisode) || 0;
  if (!epIndex) {
    var cid = String(chapter.id || (task && task.chapterId) || "");
    var pos = cid.lastIndexOf(":");
    epIndex = Number(pos >= 0 ? cid.slice(pos + 1) : cid) || 0;
  }
  if (!UUID_PATTERN.test(uuid) || !epIndex) {
    throw new Error("汽水短劇 播放信息無效，請刷新詳情");
  }
  var playPage = SITE + "/drama/" + uuid + "/" + epIndex;
  var lastError = "";
  for (var attempt = 0; attempt < 2; attempt++) {
    var cookie = ensureSession(playPage);
    var jar = {};
    cookie.split(/;\s*/).forEach(function (pair) {
      var idx = pair.indexOf("=");
      if (idx > 0) {
        jar[pair.slice(0, idx)] = pair.slice(idx + 1);
      }
    });
    var playback = apiRequest(jar, "GET", SITE + "/api/playback/" + uuid + "/" + epIndex, null, playPage);
    if (playback.status === 200 && playback.json && playback.json.url) {
      var streamUrl = String(playback.json.url);
      if (streamUrl.charAt(0) === "/") {
        streamUrl = SITE + streamUrl;
      }
      var sessionCookie = cookieHeader(jar);
      saveCachedSession(sessionCookie);
      var type = playback.json.type === "mp4" ? "mp4" : "hls";
      if (type === "mp4") {
        return host.prepareWebMedia({
          url: streamUrl,
          referer: playPage,
          label: "高清 · MP4",
          credentials: { cookie: sessionCookie, origin: SITE, referer: playPage, userAgent: USER_AGENT }
        }, "汽水短劇");
      }
      var listRes = host.fetch({
        url: streamUrl,
        headers: { "User-Agent": USER_AGENT, Referer: playPage, Cookie: sessionCookie },
        timeoutMs: 25000,
        limit: 4 * 1024 * 1024,
        acceptStatus: [400, 403, 404, 428, 500]
      });
      var playlistText = String(listRes.body || "");
      if (listRes.status >= 200 && listRes.status < 300 && playlistText.indexOf("#EXTM3U") >= 0) {
        var rewritten = absolutizePlaylist(playlistText, streamUrl);
        var media = host.prepareWebMedia({
          url: streamUrl,
          playlist: rewritten,
          referer: playPage,
          label: "高清 · HLS",
          credentials: { cookie: sessionCookie, origin: SITE, referer: playPage, userAgent: USER_AGENT }
        }, "汽水短劇");
        var result = {
          url: media.url || streamUrl,
          referer: media.referer || playPage,
          label: media.label || "高清 · HLS",
          credentials: media.credentials || { cookie: sessionCookie, origin: SITE, referer: playPage, userAgent: USER_AGENT }
        };
        result.playlist = media.playlist || rewritten;
        result.variants = [{
          url: result.url,
          referer: result.referer,
          label: result.label,
          playlist: result.playlist,
          credentials: result.credentials
        }];
        return result;
      }
      lastError = "playlist HTTP " + listRes.status;
      clearCachedSession();
      continue;
    }
    lastError = "playback HTTP " + playback.status + (playback.json && playback.json.message ? "：" + playback.json.message : "");
    clearCachedSession();
  }
  throw new Error("汽水短劇 播放失敗（" + lastError + "）");
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia
};
