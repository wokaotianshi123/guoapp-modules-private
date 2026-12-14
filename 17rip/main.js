"use strict";
// 17RIP 1.0.0：由海阔视界规则转写，按 huaduys-1.0.8 模式
// api=1 静态 hosts 多组备用后缀通配 + aliases/hostSuffixes；多镜像随机前缀；
// 从成功响应收获同族新线路域名缓存优先；多请求档案 browserFingerprint+cookie；
// 成功镜像+档案组合缓存；页面/接口缓存；播放解析缓存 20 分钟。
// 列表走 /index.php/ds_api/vod POST，搜索/详情/播放走 HTML（player_aaaa）。
var MIRRORS = ["https://17rip.com", "https://www.17rip.com", "https://17rib.com", "https://www.17rib.com"];
var MIRROR_SUFFIXES = ["17rip.com", "17rib.com"];
function randomMirror(suffix) { var p = ""; for (var i = 0; i < 5; i++) p += "abcdefghijklmnopqrstuvwxyz0123456789".charAt(Math.floor(Math.random() * 36)); return "https://" + p + "." + suffix; }
var MOBILE_UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";
var DESKTOP_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36";
var PROFILES = [
  { id: "p1", label: "档案1", ua: MOBILE_UA, direct: true, scheme: "https", kind: "python" },
  { id: "p2", label: "档案2", ua: MOBILE_UA, direct: false, scheme: "https", kind: "python" },
  { id: "p3", label: "档案3", ua: DESKTOP_UA, direct: false, scheme: "https", kind: "sec-desktop" },
  { id: "p4", label: "档案4", ua: MOBILE_UA, direct: true, scheme: "http", kind: "python" },
  { id: "p5", label: "档案5", ua: MOBILE_UA, direct: true, scheme: "https", kind: "sec-mobile" }
];
var CF_CHALLENGE_MSG = "CF_CHALLENGE：17RIP 需要人机验证（Cloudflare），请在 App 内用浏览器完成验证后重试";
function isCfChallenge(status, body) {
  var b = String(body || "").slice(0, 8192).toLowerCase();
  if (status === 403 || status === 503) {
    if (!b || b.indexOf("just a moment") >= 0 || b.indexOf("cf-chl") >= 0 || b.indexOf("cf-turnstile") >= 0 || b.indexOf("cloudflare") >= 0) return true;
  }
  return b.indexOf("just a moment") >= 0 || b.indexOf("cf-chl") >= 0 || b.indexOf("cf-turnstile") >= 0 || b.indexOf("challenge-platform") >= 0;
}
function badgesFromText(text) {
  var t = String(text || "");
  var out = [];
  var rules = [
    [/中文字幕|中文/, "中文字幕"],
    [/无码|無碼/, "无码"],
    [/高清|HD|1080P|4K/i, "高清"],
    [/OnlyFans/i, "OnlyFans"],
    [/国产|國產/, "国产"]
  ];
  for (var i = 0; i < rules.length && out.length < 4; i++) {
    if (rules[i][0].test(t) && out.indexOf(rules[i][1]) < 0) out.push(rules[i][1]);
  }
  return out;
}
function parseCastList(actorText) {
  var raw = String(actorText || "").trim();
  if (!raw || /^(?:未知|暂无|內詳|内详|-+)$/.test(raw)) return [];
  var parts = raw.split(/[,，\/、\s]+/);
  var out = [], seen = {};
  for (var i = 0; i < parts.length && out.length < 30; i++) {
    var name = parts[i].trim();
    if (!name || name.length > 30 || seen[name]) continue;
    seen[name] = true;
    out.push({ name: name, actor: name });
  }
  return out;
}
// 從詳情頁「演员」區塊抽取演員：優先取 <a> 連結（連結文字即名；href 內 URL-encoded 名作後備），
// 無連結時退回純文字。回傳 [{name, actor}]，actor 用名本身——本站詳情頁無女優頁連結／slug，
// 故無 slug 可用（同 MissAV og:video:actor 後備做法）；去重（名），keep first，最多 30。
function parseCastFromDetail(html) {
  var out = [], seen = {};
  function add(name) {
    name = String(name || "").trim();
    if (!name || name.length > 30 || seen[name]) return;
    seen[name] = true;
    if (out.length < 30) out.push({ name: name, actor: name });
  }
  var divM = /<strong[^>]*>演员[^<]*<\/strong>([\s\S]*?)<\/div>/i.exec(String(html || ""));
  if (divM) {
    var re = /<a[^>]+href="[^"]*?\/vodsearch\/-([^"]+?)-{6,}\.html"[^>]*>([^<]+)<\/a>/gi, m;
    while ((m = re.exec(divM[1])) !== null) {
      var text = clean(m[2]);
      var fromHref = "";
      try { fromHref = decodeURIComponent(m[1]); } catch (e) { fromHref = ""; }
      add(text || fromHref);
    }
    if (out.length) return out;
    return parseCastList(clean(divM[1]));
  }
  var actorM = /演员\s*[：:]\s*([^<]{1,200})/.exec(String(html || ""));
  return parseCastList(actorM ? clean(actorM[1]) : "");
}
function normalizeSourceId(sourceId) {
  var s = String(sourceId || "").trim();
  var pre = (typeof host !== "undefined" && host && host.source ? host.source : "17rip") + ":";
  if (s.indexOf(pre) === 0) s = s.slice(pre.length).trim();
  return s;
}
var currentHost = MIRRORS[0], currentProfile = PROFILES[0], currentCookie = "";
var CATEGORIES = [
  { id: "0", name: "最新" }, { id: "1", name: "AV" },
  { id: "2", name: "国产" }, { id: "4", name: "动漫" },
  { id: "33", name: "OnlyFans" }, { id: "5", name: "网曝门" },
  { id: "actor", name: "演员" }
];
var BLOCKED = ["未成年", "未满十八", "未满18", "18岁以下", "幼女", "萝莉", "少女", "小学生", "初中生", "儿童", "underage", "loli", "teen", "schoolgirl"];
function blockedTitle(t) { t = String(t || "").toLowerCase(); return BLOCKED.some(function (w) { return t.indexOf(w) >= 0; }); }
function hostOnly(url) { return String(url || "").replace(/^https?:\/\//i, "").replace(/\/.*$/, ""); }
function profileById(id) { for (var i = 0; i < PROFILES.length; i++) if (PROFILES[i].id === id) return PROFILES[i]; return null; }
function savedCombo() {
  var raw = "";
  try { raw = host.cacheGet("combo-v100") || ""; } catch (e) {}
  if (!raw) { try { raw = host.loadState("combo-v100") || ""; } catch (e) {} }
  if (!raw) return null;
  try {
    var v = JSON.parse(raw), profile = profileById(v && v.profile);
    if (v && profile && MIRROR_SUFFIXES.some(function (suf) { var h = hostOnly(v.host); return h === suf || h.slice(-(suf.length + 1)) === "." + suf; })) return { host: v.host, profile: profile };
  } catch (e) {}
  return null;
}
function cookieKey(mirror, profile) { return "cookie-v100:" + hostOnly(mirror) + ":" + profile.id; }
function cachedCookie(mirror, profile) { try { return String(host.cacheGet(cookieKey(mirror, profile)) || ""); } catch (e) { return ""; } }
function rememberCombo(mirror, profile, cookie) {
  currentHost = mirror; currentProfile = profile; currentCookie = cookie || "";
  var raw = JSON.stringify({ host: mirror, profile: profile.id });
  try { host.cacheSet("combo-v100", raw, 0); } catch (e) {}
  try { host.saveState("combo-v100", raw); } catch (e) {}
  if (cookie) { try { host.cacheSet(cookieKey(mirror, profile), cookie, 600000); } catch (e) {} }
}
function mergeCookie(existing, headers) {
  var map = {}, order = [];
  function put(pair) { var i = pair.indexOf("="); if (i <= 0) return; var n = pair.slice(0, i).trim(), v = pair.slice(i + 1).trim(); if (!n) return; if (!map.hasOwnProperty(n)) order.push(n); map[n] = v; }
  String(existing || "").split(";").forEach(function (p) { put(p.trim()); });
  if (headers) Object.keys(headers).forEach(function (key) {
    if (key.toLowerCase() !== "set-cookie") return;
    var values = headers[key]; if (!Array.isArray(values)) values = [values];
    values.forEach(function (v) { put(String(v || "").split(";")[0].trim()); });
  });
  return order.map(function (n) { return n + "=" + map[n]; }).join("; ");
}
function profileHeaders(profile, referer, cookie, extra) {
  var headers = { "User-Agent": profile.ua, "Referer": referer, "Accept": "text/html,application/xhtml+xml,application/json,*/*;q=0.8", "Accept-Language": "zh-CN,zh;q=0.9" };
  if (profile.kind === "sec-mobile" || profile.kind === "sec-desktop") {
    var desktop = profile.kind === "sec-desktop";
    headers["Upgrade-Insecure-Requests"] = "1";
    headers["Sec-Fetch-Site"] = "same-origin"; headers["Sec-Fetch-Mode"] = "navigate";
    headers["Sec-Fetch-User"] = "?1"; headers["Sec-Fetch-Dest"] = "document";
    headers["sec-ch-ua"] = desktop ? '"Chromium";v="150", "Google Chrome";v="150", "Not_A Brand";v="24"' : '"Chromium";v="120", "Google Chrome";v="120", "Not-A.Brand";v="99"';
    headers["sec-ch-ua-mobile"] = desktop ? "?0" : "?1";
    headers["sec-ch-ua-platform"] = desktop ? '"Windows"' : '"Android"';
  }
  if (cookie) headers["Cookie"] = cookie;
  if (extra) Object.keys(extra).forEach(function (k) { headers[k] = extra[k]; });
  return headers;
}
function fetchOnce(url, referer, timeoutMs, profile, cookie, method, body, extraHeaders) {
  profile = profile || currentProfile;
  var req = { url: url, followRedirects: true, anyStatus: true, direct: !!profile.direct,
    timeoutMs: Math.max(400, timeoutMs || 8000), headers: profileHeaders(profile, referer || (currentHost + "/"), cookie || "", extraHeaders) };
  if (method) req.method = method;
  if (body) req.body = body;
  var resp = host.fetch(req);
  var b = resp && resp.body;
  if (typeof b !== "string") b = host.utf8Decode(b);
  return { body: String(b || ""), url: (resp && resp.url) || url, status: (resp && resp.status) || 0,
           blocked: !!(resp && resp.blocked), headers: (resp && resp.headers) || {} };
}
function failReason(e) {
  var msg = String((e && e.message) || e || "");
  if (/context canceled|context deadline|timeout|timed out|超时/i.test(msg)) return "超时";
  if (/连接失败|connection|dial|dns|no such host|reset|eof/i.test(msg)) return "连接失败";
  var m = /HTTP\s*(\d{3})|status\s*(\d{3})/i.exec(msg);
  return m ? "HTTP " + (m[1] || m[2]) : "请求失败";
}
function harvestHosts(text) {
  try {
    var found = {}, re = /https?:\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)+)/gi, mm;
    while ((mm = re.exec(String(text || ""))) !== null) {
      var h = mm[1].toLowerCase();
      if (/(^|\.)17ri[pb]\.(com|net|org|vip|me)$/.test(h)) found[h] = true;
    }
    var list = Object.keys(found).slice(0, 12);
    if (list.length) host.cacheSet("hosts-v100", JSON.stringify(list), 86400000);
    return list;
  } catch (e) { return []; }
}
function harvestedHosts() {
  try {
    var list = JSON.parse(host.cacheGet("hosts-v100") || "[]");
    return Array.isArray(list) ? list.filter(function (h) { return typeof h === "string" && /(^|\.)17ri[pb]\.(com|net|org|vip|me)$/.test(h); }) : [];
  } catch (e) { return []; }
}
// 通用取页：path 以 / 开头；marker 为成功标记（字符串或函数）；opts: {method, body, headers, cacheTtlMs}
function getPath(path, marker, opts) {
  opts = opts || {};
  var cacheKey = opts.cacheTtlMs ? "html-v100:" + (opts.method || "GET") + ":" + path + ":" + (opts.body || "") : "";
  if (cacheKey) {
    try { var hit = host.cacheGet(cacheKey); if (hit && markerOk(hit, marker)) return hit; } catch (e) {}
  }
  var attempts = [], seen = {};
  function add(mirror, profile, cap) { var k = mirror + "|" + profile.id; if (seen[k]) return; seen[k] = true; attempts.push({ host: mirror, profile: profile, cap: cap }); }
  var saved = savedCombo();
  if (saved) add(saved.host, saved.profile, 6000);
  harvestedHosts().forEach(function (h) { add("https://" + h, PROFILES[0], 3000); });
  var caps = [6000, 3500, 3500, 3500, 3500];
  PROFILES.forEach(function (p, i) { add(MIRRORS[0], p, caps[i]); });
  MIRRORS.slice(1).forEach(function (m) { add(m, PROFILES[0], 2500); });
  MIRROR_SUFFIXES.forEach(function (suf) { add(randomMirror(suf), PROFILES[0], 1500); });
  var deadline = Date.now() + 30000, reasons = [];
  for (var i = 0; i < attempts.length; i++) {
    if (Date.now() >= deadline) break;
    var a = attempts[i];
    var base = a.profile.scheme + "://" + hostOnly(a.host);
    var cookie = cachedCookie(a.host, a.profile);
    try {
      var cap = Math.min(a.cap, deadline - Date.now());
      if (cap <= 350) { reasons.push(hostOnly(a.host) + "/" + a.profile.label + ":超时"); continue; }
      var r = fetchOnce(base + path, base + "/", cap, a.profile, cookie, opts.method, opts.body, opts.headers);
      cookie = mergeCookie(cookie, r.headers);
      if ((r.status === 403 || r.blocked) && cookie && remainingOk(deadline)) {
        r = fetchOnce(base + path, base + "/", Math.min(a.cap, deadline - Date.now()), a.profile, cookie, opts.method, opts.body, opts.headers);
        cookie = mergeCookie(cookie, r.headers);
      }
      if (r.status >= 200 && r.status < 300 && markerOk(r.body, marker)) {
        rememberCombo(a.host, a.profile, cookie);
        harvestHosts(r.body);
        if (cacheKey) { try { host.cacheSet(cacheKey, r.body, opts.cacheTtlMs); } catch (e) {} }
        return r.body;
      }
      if (cookie) { try { host.cacheSet(cookieKey(a.host, a.profile), cookie, 600000); } catch (e) {} }
      if (isCfChallenge(r.status, r.body)) {
        reasons.push(hostOnly(a.host) + "/" + a.profile.label + ":CF");
        opts._cfHit = true;
      } else {
        reasons.push(hostOnly(a.host) + "/" + a.profile.label + ":" + (r.status ? "HTTP " + r.status : "内容异常"));
      }
    } catch (e) { reasons.push(hostOnly(a.host) + "/" + a.profile.label + ":" + failReason(e)); }
  }
  if (opts._cfHit) throw new Error(CF_CHALLENGE_MSG);
  throw new Error("17RIP加载失败（" + reasons.join("，") + "），请稍后重试");
}
function remainingOk(deadline) { return deadline - Date.now() > 700; }
function markerOk(body, marker) {
  if (!body) return false;
  if (typeof marker === "function") { try { return !!marker(body); } catch (e) { return false; } }
  return body.indexOf(marker) >= 0;
}
function unesc(s) {
  return String(s || "").replace(/\\\//g, "/")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, function (_, d) { return String.fromCharCode(parseInt(d, 10)); })
    .replace(/&#x([0-9a-fA-F]+);/g, function (_, h) { return String.fromCharCode(parseInt(h, 16)); });
}
function clean(s) { return unesc(String(s || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim(); }
function absUrl(u) {
  u = unesc(String(u || "").trim());
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  if (u.slice(0, 2) === "//") return "https:" + u;
  return currentHost + (u.charAt(0) === "/" ? u : "/" + u);
}
function toDrama(id, title, cover, remark, actor, categoryName) {
  var tags = [];
  if (actor) {
    String(actor).split(/[,，\/、]/).forEach(function (a) {
      var t = a.trim();
      if (t && tags.indexOf(t) < 0 && tags.length < 12) tags.push(t);
    });
  }
  var item = { id: host.dramaId(String(id)), source: host.source, sourceId: String(id), title: title, name: title,
    desc: "", intro: "", cover: cover || "", coverUrl: cover || "", totalEpisode: 1, episodeCount: 1,
    categoryName: categoryName || "", remark: remark || "", score: "", onlineDate: "", tags: tags };
  var badges = badgesFromText((title || "") + " " + (remark || "") + " " + (categoryName || ""));
  if (badges.length > 0) item.badges = badges;
  return item;
}
function apiList(typeId, page) {
  var body = "type=" + encodeURIComponent(typeId) + "&class=&area=&year=&lang=&version=&state=&letter=&time=&level=0&weekday=&by=time&page=" + page;
  var text = getPath("/index.php/ds_api/vod", function (b) {
    try { var d = JSON.parse(b); return Number(d.code) === 1 && Array.isArray(d.list); } catch (e) { return false; }
  }, { method: "POST", body: body, cacheTtlMs: 300000,
       headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8", "X-Requested-With": "XMLHttpRequest" } });
  var data = JSON.parse(text), items = [];
  (data.list || []).forEach(function (it) {
    var id = String(it.vod_id || "");
    if (!id) { var m = /\/voddetail\/(\d+)\.html/.exec(String(it.url || "")); if (m) id = m[1]; }
    var title = clean(it.vod_name);
    if (!id || !title || blockedTitle(title)) return;
    var catObj = CATEGORIES.filter(function (c) { return c.id === String(typeId); })[0];
    items.push(toDrama(id, title, absUrl(it.vod_pic || it.vod_pic_thumb), clean(it.vod_remarks), clean(it.vod_actor), clean(it.type_name) || (catObj ? catObj.name : "")));
  });
  return { items: items, hasMore: page < (Number(data.pagecount) || page) };
}
// 搜尋頁分頁：站方搜尋每頁 10 條。由分頁列「尾页」連結取最後頁碼，
// hasMore = page < lastPage；無分頁列時退回用「共N条」總數估算，
// 再無就當單頁。切勿用 items.length >= 20——搜尋頁每頁得 10 條，
// 舊寫法令 hasMore 永遠 false，app 第一頁之後唔會再攞。
function searchHasMore(html, page) {
  var h = String(html || "");
  var m = /----------(\d+)---\.html"[^>]*title="尾页"/i.exec(h) ||
          /title="尾页"[^>]*?----------(\d+)---\.html/i.exec(h);
  if (m) return page < parseInt(m[1], 10);
  var t = /共\s*(\d+)\s*条/.exec(h);
  if (t) return page * 10 < parseInt(t[1], 10);
  return false;
}
function parseCards(html) {
  var items = [], seen = {};
  var re = /<a[^>]+href="\/voddetail\/(\d+)\.html"[^>]*>([\s\S]*?)<\/a>/gi, m;
  while ((m = re.exec(html)) !== null) {
    var id = m[1];
    if (seen[id]) continue;
    var inner = m[2];
    var img = /<img[^>]+(?:data-src|data-original|src)="([^"]+)"/i.exec(inner);
    var alt = /<img[^>]+alt="([^"]*)"/i.exec(inner);
    var title = clean(alt ? alt[1] : inner);
    if (!title || blockedTitle(title)) continue;
    seen[id] = true;
    items.push(toDrama(id, title, absUrl(img ? img[1] : ""), "", ""));
  }
  return items;
}
function actorCatalog(page) {
  if (page > 1) return { items: [], hasMore: false };
  var html = getPath("/index.php/actor/index.html", "/actor/detail/id/", { cacheTtlMs: 600000 });
  var items = [], seen = {};
  var re = /<a[^>]+href="\/actor\/detail\/id\/(\d+)\.html"[^>]*>([\s\S]*?)<\/a>/gi, m;
  while ((m = re.exec(html)) !== null) {
    var id = "actor" + m[1], name = clean(m[2]);
    if (seen[id] || !name || name.length > 30) continue;
    seen[id] = true;
    items.push(toDrama(id, name, "", "合集", ""));
  }
  return { items: items, hasMore: false };
}
function detailOf(sourceId) {
  var detailPath = "/voddetail/" + sourceId + ".html";
  var html = getPath(detailPath, "/vodplay/", { cacheTtlMs: 120000 });
  var titleM = /<title>([^<]+)<\/title>/i.exec(html);
  var title = clean(titleM ? titleM[1] : "").replace(/\s*[-_]\s*17RIP.*$/i, "").replace(/_[^_]{1,20}$/, "");
  if (!title || blockedTitle(title)) throw new Error("该内容不可用");
  var coverM = /property="og:image"\s+content="([^"]+)"/i.exec(html) || /<img[^>]+(?:data-src|src)="(https?:\/\/img\.omutf\.com\/[^"]+)"/i.exec(html);
  var descM = /name="description"\s+content="([^"]*)"/i.exec(html);
  var catM = /分类[：:]\s*(?:<[^>]+>)*([^<]{1,30})/.exec(html);
  var dateM = /(?:更新|日期|时间)[：:]\s*(?:<[^>]+>)*(\d{4}-\d{2}-\d{2})/.exec(html);
  var cast = parseCastFromDetail(html);
  var actorStr = cast.map(function (c) { return c.name; }).join("，");
  var catName = catM ? clean(catM[1]) : "";
  var drama = toDrama(sourceId, title, absUrl(coverM ? coverM[1] : ""), "", actorStr, catName);
  drama.desc = drama.intro = clean(descM ? descM[1] : "") || title;
  if (dateM) drama.onlineDate = dateM[1];
  if (cast.length > 0) { drama.cast = cast; drama.actors = cast.map(function (c) { return c.name; }); }
  var pageUrl = currentHost + detailPath;
  var chapters = [], seen = {};
  var re = /<a[^>]+href="(\/vodplay\/\d+-\d+-\d+\.html)"[^>]*>([\s\S]*?)<\/a>/gi, m;
  while ((m = re.exec(html)) !== null) {
    if (seen[m[1]]) continue;
    seen[m[1]] = true;
    var index = chapters.length + 1;
    chapters.push({ id: host.chapterId(sourceId, String(index)), source: host.source,
      title: clean(m[2]) || ("第 " + index + " 集"), videoUrl: m[1], pageUrl: pageUrl, referer: pageUrl, currentEpisode: index });
  }
  if (!chapters.length) chapters.push({ id: host.chapterId(sourceId, "1"), source: host.source,
    title: "正片", videoUrl: "/vodplay/" + sourceId + "-1-1.html", pageUrl: pageUrl, referer: pageUrl, currentEpisode: 1 });
  drama.totalEpisode = drama.episodeCount = chapters.length;
  return { drama: drama, chapters: chapters };
}
function actorDetail(sourceId) {
  var num = sourceId.replace(/^actor/, "");
  var html = getPath("/actor/detail/id/" + num + ".html", "/voddetail/", { cacheTtlMs: 300000 });
  var titleM = /<title>([^<]+)<\/title>/i.exec(html);
  var name = clean(titleM ? titleM[1] : "").replace(/_.*$/, "");
  var cards = parseCards(html);
  if (!cards.length) throw new Error("该演员暂无作品");
  var drama = toDrama(sourceId, name || "演员合集", cards[0].cover, "合集", "");
  var chapters = cards.map(function (c, i) {
    return { id: host.chapterId(sourceId, String(i + 1)), source: host.source,
      title: c.title, videoUrl: "/voddetail/" + c.sourceId + ".html", currentEpisode: i + 1 };
  });
  drama.totalEpisode = chapters.length;
  return { drama: drama, chapters: chapters };
}
function b64decode(s) {
  try { return host.utf8Decode(host.base64Decode(s)); } catch (e) { return ""; }
}
function playUrlFromPage(path) {
  var html = getPath(path, "player_aaaa", { cacheTtlMs: 120000 });
  var m = /player_aaaa\s*=\s*(\{[\s\S]*?\})\s*;?\s*<\/script>/.exec(html) || /player_aaaa\s*=\s*(\{[^\n]*\})/.exec(html);
  if (m) {
    try {
      var data = JSON.parse(m[1]), url = String(data.url || "");
      if (Number(data.encrypt) === 1) url = decodeURIComponent(url);
      else if (Number(data.encrypt) === 2) url = decodeURIComponent(b64decode(url));
      url = unesc(url);
      if (/^https?:\/\//i.test(url)) return url;
    } catch (e) {}
  }
  var direct = /https?:\/\/[^\s"'<>]+\.(?:m3u8|mp4)(?:\?[^\s"'<>]*)?/i.exec(html);
  if (direct) return unesc(direct[0]);
  throw new Error("播放地址解析失败，请稍后重试");
}
function isRecord(v) { return v !== null && typeof v === "object" && !Array.isArray(v); }
function suggestions(query) {
  try {
    var q = clean(query);
    if (!q || q.length > 128 || blockedTitle(q)) return [];
    var key = "suggest-v100:" + q;
    var cached = host.cacheGet(key);
    if (Array.isArray(cached)) return cached;
    var res = module.exports.search(1, q);
    var out = [];
    ((res && res.items) || []).forEach(function (it) {
      var t = String((it && it.title) || "").trim();
      if (t && t !== q && out.indexOf(t) < 0 && out.length < 8) out.push(t);
    });
    try { host.cacheSet(key, out, 300000); } catch (e) {}
    return out;
  } catch (e) { return []; }
}
function validRecommendation(genre, cursor) { return true; }
function recommendations(genre, cursor, seen) {
  var page = cursor && typeof cursor.page === "number" && cursor.page > 0 ? Math.floor(cursor.page) : 1;
  var cat = String(genre || "").trim();
  if (!module.exports.validCategory(cat) || !cat) cat = "0";
  var res = module.exports.catalogPage(page, cat);
  var seenSet = {};
  if (Array.isArray(seen)) seen.forEach(function (id) { seenSet[String(id)] = true; });
  var items = ((res && res.items) || []).filter(function (it) { return it && !seenSet[String(it.id)]; });
  var hasMore = !!(res && res.hasMore);
  return { items: items, cursor: hasMore ? { page: page + 1 } : null, hasMore: hasMore };
}
function coverAddress(drama, sourceID) {
  if (isRecord(drama)) {
    var existing = String(drama.cover || drama.coverUrl || "").trim();
    if (existing) return existing;
  }
  var sid = normalizeSourceId(sourceID || (isRecord(drama) ? drama.sourceId || drama.id : ""));
  if (!/^\d+$/.test(sid)) return "";
  try { return detailOf(sid).drama.cover || ""; } catch (e) { return ""; }
}
function needsExtraMetadata(drama) {
  if (!isRecord(drama)) return false;
  var desc = String(drama.description || drama.intro || drama.desc || "").trim();
  var hasTags = Array.isArray(drama.tags) && drama.tags.length > 0;
  return !desc || !hasTags;
}
function extraMetadata(drama, sourceID) {
  var sid = normalizeSourceId(sourceID || (isRecord(drama) ? drama.sourceId || drama.id : ""));
  if (!/^\d+$/.test(sid)) return null;
  try { return detailOf(sid).drama; } catch (e) { return null; }
}

module.exports = {
  validCategory: function (category) {
    var c = String(category || "").trim();
    if (c === "" || c === "all" || c === "全部" || c === "latest") return true;
    if (c.indexOf("tag:") === 0 || c.indexOf("actor:") === 0) return c.length > 6;
    return CATEGORIES.some(function (cat) { return cat.id === c; });
  },
  categories: function () { return CATEGORIES; },
  catalogPage: function (page, category) {
    page = Math.max(1, Number(page) || 1);
    var cat = String(category || "").trim();
    if (cat.indexOf("tag:") === 0) return module.exports.search(page, cat.slice(4).trim());
    if (cat.indexOf("actor:") === 0) return module.exports.search(page, cat.slice(6).trim());
    if (cat === "latest" || cat === "all" || cat === "全部" || cat === "") cat = "0";
    if (cat === "actor") return actorCatalog(page);
    return apiList(cat === "0" ? "1" : cat, page);
  },
  search: function (page, query) {
    page = Math.max(1, Number(page) || 1);
    query = String(query || "").trim();
    if (!query || blockedTitle(query)) return { items: [], hasMore: false };
    var html = getPath("/vodsearch/" + encodeURIComponent(query) + "----------" + page + "---.html",
      function (b) { return b.indexOf("/voddetail/") >= 0 || b.indexOf("暂无") >= 0; }, { cacheTtlMs: 120000 });
    var items = parseCards(html);
    return { items: items, hasMore: searchHasMore(html, page) };
  },
  detail: function (sourceId) {
    sourceId = normalizeSourceId(sourceId);
    if (/^actor\d+$/.test(sourceId)) return actorDetail(sourceId);
    if (!/^\d+$/.test(sourceId)) throw new Error("17RIP剧集 ID 无效");
    return detailOf(sourceId);
  },
  resolveMedia: function (task) {
    var chapter = (task && task.chapter) || {};
    var ref = String(chapter.videoUrl || chapter.video_url || "").trim();
    if (!ref) throw new Error("播放地址无效，请重新打开详情页");
    var cacheKey = "play-v100:" + ref, url = "";
    try { var hit = host.cacheGet(cacheKey); if (hit && /^https?:\/\//.test(hit)) url = hit; } catch (e) {}
    if (!url) {
      if (/^https?:\/\//i.test(ref) && /\.(m3u8|mp4)(\?|$)/i.test(ref)) url = ref;
      else if (ref.indexOf("/voddetail/") >= 0) {
        var idM = /\/voddetail\/(\d+)\.html/.exec(ref);
        var d = detailOf(idM[1]);
        url = playUrlFromPage(d.chapters[0].videoUrl);
      } else url = playUrlFromPage(ref.charAt(0) === "/" ? ref : "/" + ref);
      try { host.cacheSet(cacheKey, url, 1200000); } catch (e) {}
    }
    var media = { url: url, referer: currentHost + "/", userAgent: currentProfile.ua,
      credentials: { cookie: currentCookie, referer: currentHost + "/", origin: currentHost, userAgent: currentProfile.ua, omitFetchMetadata: true } };
    try { if (host.prepareWebMedia) return host.prepareWebMedia(media, "17RIP"); } catch (e) {}
    return media;
  },
  suggestions: suggestions,
  validRecommendation: validRecommendation,
  recommendations: recommendations,
  coverAddress: coverAddress,
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata
};
