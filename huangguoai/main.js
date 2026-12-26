// 黄果 AI 2.0.0 全自动重构：单线复用+连续失败2次换线+坏线冷却5分钟、镜像收割、列表18分钟/详情15分钟缓存、5小时自动清、推荐排除已见、补专辑/标签分类 — 接口2(api2)：目录/榜单/搜索/详情/播放，封面 AES-CBC 解密（coverDecrypt 声明），列表集数
// 封面实测（2026-12-23）：8 分类 2 页 + 搜索共 391 张封面全在 pic.hfdqcn.cn，
// 整文件 AES-128-CBC + PKCS7 加密，key/iv 为 ASCII f5d965df75336270 / 97b60394abc2fbe1，
// 解密后为 JPEG 原图。旧版 api1 只有 coverTransform、无 coverDecrypt，宿主解不出故没封面。
"use strict";
var UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.6 Mobile/15E148 Safari/604.1";
var MIRRORS = ["https://huangguoai.io", "https://thu.agdkczeyx.cc", "https://ttvoij.ediayikma.cc", "https://00b4b.adihsppe.cc", "https://huangguoai.com", "https://huangguoai.me", "https://huangguoai.ai", "https://hgai12.com"];
var CHANNELS = [
  { slug: "recommend", name: "精选推荐", kind: "html" },
  { slug: "newest", name: "最近上新", kind: "html" },
  { slug: "hot", name: "热播榜", kind: "rank" },
  { slug: "rank-recommend", name: "推荐榜", kind: "rank" },
  { slug: "potential", name: "潜力榜", kind: "rank" },
  { slug: "ai-duanju", name: "AI短剧", kind: "api" },
  { slug: "ai-manju", name: "AI漫剧", kind: "api" },
  { slug: "original", name: "黄果原创", kind: "html" }
];
var coverTransform = { type: "aes", key: "f5d965df75336270", iv: "97b60394abc2fbe1", keyEncoding: "utf8", ivEncoding: "utf8", mode: "cbc", padding: "pkcs7" };
// 只拦未成年标题词，其余分类不删不拦
var MINOR_WORDS = ["萝莉", "幼女", "未成年", "初中", "高中", "在校学生", "学生妹", "小学生", "中学生"];
function isMinorTitle(title) {
  var t = str(title);
  for (var i = 0; i < MINOR_WORDS.length; i++) if (t.indexOf(MINOR_WORDS[i]) >= 0) return true;
  return false;
}
function hexText(text) {
  var out = "";
  for (var i = 0; i < text.length; i++) out += ("0" + text.charCodeAt(i).toString(16)).slice(-2);
  return out;
}
var BASE = "", BASE_AT = 0, BAD = {}, FAIL = {};
function str(v) { return v == null ? "" : String(v); }
function intOf(v) { var n = parseInt(v, 10); return isFinite(n) ? n : 0; }
function unesc(s) { return str(s).replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\\\//g, "/"); }
function clean(s) { return unesc(str(s).replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim(); }
function cacheGet(key) { try { var r = host.cacheGet(key); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
function cacheSet(key, v, ttl) { try { host.cacheSet(key, JSON.stringify(v), ttl); } catch (e) {} }
function rq(url, opt) {
  opt = opt || {};
  var h = { "User-Agent": UA, Accept: opt.accept || "application/json,*/*;q=0.01", "Accept-Language": "zh-CN,zh;q=0.9" };
  if (opt.referer) h.Referer = opt.referer;
  if (opt.headers) for (var k in opt.headers) h[k] = opt.headers[k];
  var o = { method: opt.method || "GET", url: url, headers: h, followRedirects: true, limit: 8 << 20, timeoutMs: opt.timeout || 9000, direct: true };
  if (opt.body !== undefined) o.body = typeof opt.body === "string" ? opt.body : JSON.stringify(opt.body);
  var r = host.fetch(o);
  return { status: r && typeof r.status === "number" ? r.status : 0, url: str(r && r.url) || url, body: r && typeof r.body === "string" ? r.body : "" };
}
function rqJson(url, opt) {
  var r = rq(url, opt);
  if (r.status !== 200) throw new Error("黄果接口 HTTP " + r.status);
  try { return JSON.parse(r.body); } catch (e) { throw new Error("黄果接口返回非 JSON"); }
}
function origin(u) { var m = str(u).match(/^(https?:\/\/[^\/]+)/); return m ? m[1] : ""; }
function probe(base) {
  try {
    var r = rq(base + "/api/videos/category/ai-duanju?sort=hot&page=1&size=1", { referer: base + "/", timeout: 4000 });
    if (r.status !== 200) return "";
    var j = JSON.parse(r.body);
    if (!j || !j.data || !Array.isArray(j.data.items) || !j.data.items.length) return "";
    return origin(r.url) || base;
  } catch (e) { return ""; }
}
function ensureBase() {
  if (BASE && !(BAD[BASE] && Date.now() - BAD[BASE] < 300000)) return BASE;
  var cachedBase = cacheGet("hg:base:v121");
  if (cachedBase && cachedBase.base && !(BAD[cachedBase.base] && Date.now() - BAD[cachedBase.base] < 300000)) { BASE = cachedBase.base; BASE_AT = Date.now(); return BASE; }
  var cands = [], seen = {};
  var add = function (x) { if (x && !seen[x] && !(BAD[x] && Date.now() - BAD[x] < 300000)) { seen[x] = 1; cands.push(x); } };
  var cached = cacheGet("hg:base:v121"); if (cached) add(cached.base);
  MIRRORS.forEach(add);
  for (var i = 0; i < cands.length; i++) {
    var b = probe(cands[i]);
    if (b) { BASE = b; BASE_AT = Date.now(); cacheSet("hg:base:v121", { base: b }, 6 * 3600 * 1000); FAIL[b] = 0; return b; }
  }
  try {
    var r = rq("https://huangguoai.com/go-home/", { accept: "text/html", timeout: 5000 });
    var re = /https:\/\/((?:[a-z0-9-]+\.)?(?:adihsppe\.cc|agdkczeyx\.cc|ediayikma\.cc|huangguoai\.(?:com|io|me|ai)|hgai\d*\.com))(?=[\/"'\s<])/gi, m;
    while ((m = re.exec(r.body)) !== null) {
      var b2 = probe("https://" + m[1]);
      if (b2) { BASE = b2; BASE_AT = Date.now(); cacheSet("hg:base:v121", { base: b2 }, 6 * 3600 * 1000); FAIL[b2] = 0; return b2; }
    }
  } catch (e) {}
  throw new Error("黄果线路均不可用，请稍后重试");
}
function isEncryptedCover(u) {
  var l = str(u).toLowerCase();
  return /drleao\.|qnlycc\.|gwvoos\.|hfdqcn\.|tjyyjk\./.test(l) || (l.indexOf("//pic.") >= 0 && l.indexOf("/upload_01/") >= 0);
}
function remarks(eps, fin) { if (!eps) return fin ? "已完结" : ""; return fin ? "全" + eps + "集" : "更新至" + eps + "集"; }
function drama(id, title, cover, eps, fin, tags, epText) {
  var d = {
    id: host.dramaId(str(id)), source: host.source, sourceId: str(id),
    title: title, name: title, cover: cover || "", coverUrl: cover || "",
    categoryName: "AI短剧", channelName: "黄果 AI",
    desc: "", intro: "",
    episodeCount: eps || 0, totalEpisode: eps || 0, totalEpisodes: eps || 0,
    badge: epText || remarks(eps, fin),
    remark: epText || remarks(eps, fin), remarks: epText || remarks(eps, fin),
    releaseStatus: fin ? "finished" : "ongoing"
  };
  if (cover) {
    d.coverHeaders = { "User-Agent": UA, Referer: (BASE || "https://huangguoai.io") + "/" };
    if (isEncryptedCover(cover)) { d.coverTransform = coverTransform; d.transform = coverTransform; }
  }
  if (tags && tags.length) d.tags = tags;
  return d;
}
function jsonCards(j) {
  var items = (j && j.data && Array.isArray(j.data.items)) ? j.data.items : [], out = [], seen = {};
  items.forEach(function (v) {
    if (!v || v.id == null || seen[v.id] || isMinorTitle(v.title)) return; seen[v.id] = 1;
    var eps = intOf(v.episode_count || v.total_episodes);
    var fin = v.is_finished === true || intOf(v.is_finished) === 1;
    out.push(drama(v.id, str(v.title), str(v.cover), eps, fin, Array.isArray(v.tags) ? v.tags : [], ""));
  });
  return out;
}
function attr(block, names) {
  for (var i = 0; i < names.length; i++) {
    var m = new RegExp("\\b" + names[i] + "\\s*=\\s*[\"']([^\"']+)[\"']", "i").exec(block);
    if (m) return unesc(m[1]).trim();
  }
  return "";
}
function htmlCards(html, base) {
  var markup = html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "");
  var out = [], seen = {}, starts = [], re = /<div\b[^>]*class=["'][^"']*\bhg-drama-card\b[^"']*["'][^>]*>/gi, m;
  while ((m = re.exec(markup)) !== null) starts.push(m.index);
  for (var i = 0; i < starts.length; i++) {
    var block = markup.slice(starts[i], i + 1 < starts.length ? starts[i + 1] : markup.length);
    var id = attr(block, ["data-track-id"]);
    if (!id) { var mm = /href=["'][^"']*\/(?:video|detail)\/([^"'/?#]+)/i.exec(block); if (mm) id = mm[1]; }
    if (!id || seen[id]) continue;
    var title = attr(block, ["data-track-title"]);
    if (!title) { var tm = /hg-drama-card__title[^>]*>([\s\S]*?)</i.exec(block); if (tm) title = clean(tm[1]); }
    if (!title) title = attr(block, ["alt", "title"]);
    if (!title || isMinorTitle(title)) continue; seen[id] = 1;
    var cover = attr(block, ["data-src", "data-original", "src"]);
    if (cover.indexOf("cover-placeholder") >= 0) cover = "";
    if (cover && cover.indexOf("http") !== 0) cover = base + (cover[0] === "/" ? "" : "/") + cover;
    var em = /hg-drama-card__episode[^>]*>([\s\S]*?)</i.exec(block);
    var epText = em ? clean(em[1]) : "";
    var eps = intOf(attr(block, ["data-ep-base"]));
    if (!eps && epText) { var nm = epText.match(/(\d+)\s*集/); if (nm) eps = intOf(nm[1]); }
    out.push(drama(id, title, cover, eps, /全|完结/.test(epText), [], epText));
  }
  return out;
}
function rankCards(html, slug) {
  var covers = {}, m, hre = /href=["'][^"']*\/video\/(\d+)[^"']*["']/gi;
  while ((m = hre.exec(html)) !== null) {
    if (covers[m[1]]) continue;
    var w = html.slice(m.index, m.index + 1200);
    var c = /(https:\/\/pic\.(?:drleao\.cn|qnlycc\.cn|gwvoos\.com|hfdqcn\.cn)\/[^"'\s<>]+|https:\/\/pic\.[a-z0-9.-]+\/upload_01\/[^"'\s<>]+)/i.exec(w);
    if (c) covers[m[1]] = c[1];
  }
  var sre = /<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi;
  while ((m = sre.exec(html)) !== null) {
    var o; try { o = JSON.parse(unesc(m[1])); } catch (e) { continue; }
    var graph = o && Array.isArray(o["@graph"]) ? o["@graph"] : [];
    for (var i = 0; i < graph.length; i++) {
      var node = graph[i];
      if (!node || node["@type"] !== "ItemList" || str(node["@id"]).indexOf("/ranks/" + slug + "/#itemlist") < 0) continue;
      var out = [];
      (node.itemListElement || []).forEach(function (el) {
        var id = (str(el.url).match(/\/video\/(\d+)/) || [])[1];
        if (!id || !el.name || isMinorTitle(el.name)) return;
        var d = drama(id, str(el.name), covers[id] || "", 0, false, [], "");
        d.rank = intOf(el.position); out.push(d);
      });
      return out;
    }
  }
  return [];
}
function noteFail(base) { FAIL[base] = (FAIL[base] || 0) + 1; if (FAIL[base] >= 2) { BAD[base] = Date.now(); if (BASE === base) BASE = ""; } }
function maybeClean() { try { var k = "hg:clean:v121", last = cacheGet(k); if (!last || Date.now() - (last.at || 0) > 5 * 3600 * 1000) { cacheSet(k, { at: Date.now() }, 30 * 24 * 3600 * 1000); ["hg:base:v110"].forEach(function (x) { try { host.cacheSet(x, "", 1); } catch (e) {} }); } } catch (e) {} }
function list(slug, page, optRetry) {
  var ch = null;
  CHANNELS.forEach(function (c) { if (c.slug === slug) ch = c; });
  if (!ch && slug.indexOf("topic:") === 0) ch = { slug: slug, name: "专辑", kind: "topic" };
  if (!ch && slug.indexOf("tag:") === 0) ch = { slug: slug, name: "标签", kind: "tag" };
  if (!ch) throw new Error("分类不存在");
  maybeClean(); var key = "hg:list:v121:" + slug + ":" + page;
  var hit = cacheGet(key);
  if (hit && Array.isArray(hit.items) && hit.items.length) return hit;
  var base = ensureBase(), v;
  try {
    if (ch.kind === "rank") {
      if (page > 1) v = { items: [], hasMore: false };
      else {
        var s = slug.replace("rank-", "");
        var r = rq(base + "/ranks/" + s + "/", { accept: "text/html", referer: base + "/", timeout: 10000 });
        if (r.status !== 200) throw new Error("黄果榜单 HTTP " + r.status);
        v = { items: rankCards(r.body, s), hasMore: false };
      }
    } else if (ch.kind === "topic") {
      if (page > 1) v = { items: [], hasMore: false };
      else { var tj = rqJson(base + "/api/topics/" + slug.slice(6), { referer: base + "/topics/", timeout: 10000 });
        var tv = (tj && tj.data && tj.data.videos && Array.isArray(tj.data.videos.items)) ? tj.data.videos.items : [];
        v = { items: jsonCards({ data: { items: tv } }), hasMore: false }; }
    } else if (ch.kind === "tag") {
      var tr = rq(base + "/tag/" + slug.slice(4) + "/" + (page > 1 ? page + "/" : ""), { accept: "text/html", referer: base + "/", timeout: 10000 });
      if (tr.status === 404) v = { items: [], hasMore: false };
      else { if (tr.status !== 200) throw new Error("黄果标签 HTTP " + tr.status);
        var ti = htmlCards(tr.body, base); v = { items: ti, hasMore: ti.length > 0 && tr.body.indexOf("/tag/" + slug.slice(4) + "/" + (page + 1) + "/") >= 0 }; }
    } else if (ch.kind === "api") {
      var j = rqJson(base + "/api/videos/category/" + slug + "?sort=hot&page=" + page + "&size=24", { referer: base + "/" + slug + "/", timeout: 10000 });
      var items = jsonCards(j);
      v = { items: items, hasMore: items.length >= 24 };
    } else {
      var r2 = rq(base + "/" + slug + "/" + page + "/", { accept: "text/html", referer: base + "/", timeout: 10000 });
      if (r2.status === 404) { v = { items: [], hasMore: false }; }
      else {
        if (r2.status !== 200) throw new Error("黄果频道 HTTP " + r2.status);
        var items2 = htmlCards(r2.body, base);
        var nextRe = new RegExp("/" + slug + "/" + (page + 1) + "/");
        v = { items: items2, hasMore: items2.length > 0 && nextRe.test(r2.body) };
      }
    }
  } catch (e) {
    if (base && !optRetry) return list(slug, page, 1);
    if (base && optRetry === 1) { noteFail(base); noteFail(base); return list(slug, page, 2); }
    throw e;
  }
  if (v.items.length) cacheSet(key, v, 18 * 60 * 1000); FAIL[base] = 0;
  return v;
}
function categories() {
  var out = CHANNELS.map(function (c) { return { id: c.slug, name: c.name }; });
  var hit = cacheGet("hg:cats:v121");
  if (hit && Array.isArray(hit.items) && hit.items.length) return out.concat(hit.items);
  try {
    var base = ensureBase(), extra = [], seen = {};
    var tj = rqJson(base + "/api/topics", { referer: base + "/topics/", timeout: 10000 });
    ((tj && tj.data && tj.data.items) || []).forEach(function (t) { if (t && t.slug && !seen["topic:" + t.slug]) { seen["topic:" + t.slug] = 1; extra.push({ id: "topic:" + t.slug, name: str(t.title).replace(/AI短剧专辑|专辑/g, "") || str(t.title) }); } });
    var gj = rqJson(base + "/api/tags", { referer: base + "/", timeout: 10000 });
    ((gj && gj.data && gj.data.categories) || []).forEach(function (c) { (c.tags || []).forEach(function (t) { if (t && t.slug && t.name && !seen["tag:" + t.slug]) { seen["tag:" + t.slug] = 1; extra.push({ id: "tag:" + t.slug, name: str(t.name) }); } }); });
    if (extra.length) cacheSet("hg:cats:v121", { items: extra }, 18 * 60 * 1000);
    return out.concat(extra);
  } catch (e) { return out; }
}
function validCategory(c) { if (!c) return true; return typeof c === "string" && (CHANNELS.some(function (x) { return x.slug === c; }) || c.indexOf("topic:") === 0 || c.indexOf("tag:") === 0); }
function catalogPage(number, category) {
  var page = typeof number === "number" && number > 0 ? Math.floor(number) : 1;
  var slug = (category && validCategory(category)) ? category : "recommend";
  return list(slug, page);
}
function cleanKeyword(q) {
  var s = typeof q === "string" ? q : str(q && (q.keyword || q.text || q.query || q.q));
  return s.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, "").replace(/\s+/g, " ").trim().slice(0, 50);
}
function search(number, query, optRetry) {
  var q = cleanKeyword(query);
  var page = typeof number === "number" && number > 0 ? Math.floor(number) : 1;
  if (!q) return { items: [], hasMore: false };
  var base = ensureBase();
  var j;
  try { j = rqJson(base + "/api/search?q=" + encodeURIComponent(q) + "&page=" + page + "&size=24", { referer: base + "/", timeout: 9000 }); }
  catch (e) { if (!optRetry) return search(number, query, 1); if (optRetry === 1) { noteFail(base); noteFail(base); return search(number, query, 2); } throw e; }
  var items = jsonCards(j);
  var pg = j && j.data ? j.data.pagination : null, pages = pg ? intOf(pg.pages) : 0;
  return { items: items, hasMore: pages > 0 ? (page < pages && items.length > 0) : items.length >= 24 };
}
function suggestions(query) {
  var q = cleanKeyword(query); if (!q) return [];
  try { return search(1, q).items.slice(0, 10).map(function (d) { return { text: d.title }; }); } catch (e) { return []; }
}
function detail(sourceId, optRetry) {
  var id = str(sourceId).trim();
  if (!/^\d+$/.test(id)) throw new Error("黄果剧集 ID 无效");
  var key = "hg:detail:v121:" + id, hit = cacheGet(key);
  if (hit && hit.drama && Array.isArray(hit.chapters) && hit.chapters.length) return hit;
  var base = ensureBase();
  var j;
  try { j = rqJson(base + "/api/videos/" + id, { referer: base + "/video/" + id + "/", timeout: 10000 }); }
  catch (e) { if (!optRetry) return detail(sourceId, 1); if (optRetry === 1) { noteFail(base); noteFail(base); return detail(sourceId, 2); } throw e; }
  var d = j && j.data ? j.data : {}, chapters = [];
  if (isMinorTitle(d.title)) throw new Error("该内容不在放行范围内");
  (Array.isArray(d.episodes) ? d.episodes : []).forEach(function (e) {
    var n = intOf(e.ep_num);
    if (n > 0) chapters.push({
      id: host.chapterId(host.dramaId(id), String(n)), source: host.source,
      title: "第 " + n + " 集", videoUrl: "hg-hls://" + id + "/" + n,
      currentEpisode: n, mediaType: "video", durationMs: intOf(e.duration) * 1000
    });
  });
  if (!chapters.length) throw new Error("黄果详情没有可播放分集");
  var eps = chapters.length, fin = d.is_finished === true || intOf(d.is_finished) === 1;
  var dr = drama(id, str(d.title) || ("黄果 " + id), str(d.cover), eps, fin, Array.isArray(d.tags) ? d.tags : [], "");
  if (d.description) { dr.desc = str(d.description); dr.intro = str(d.description); }
  var out = { drama: dr, chapters: chapters };
  cacheSet(key, out, 15 * 60 * 1000);
  return out;
}
function resolveMedia(task, optRetry) {
  var payload = task || {}, chapter = payload.chapter || {};
  var videoUrl = str(chapter.videoUrl), id = "", ep = 0;
  if (videoUrl.indexOf("hg-hls://") === 0) {
    var parts = videoUrl.slice(9).split("/"); id = str(parts[0]); ep = intOf(parts[1]);
  }
  if (!/^\d+$/.test(id)) id = str(payload.sourceId || payload.dramaId).replace(/\D/g, "");
  if (!(ep > 0)) ep = intOf(chapter.currentEpisode) || 1;
  if (!/^\d+$/.test(id) || ep <= 0) throw new Error("黄果分集参数无效");
  var base = ensureBase(), page = base + "/video/" + id + "/";
  var env;
  try { env = rqJson(base + "/api/videos/" + id + "/episodes/" + ep + "/playback", {
    method: "POST", body: {}, referer: page, timeout: 10000,
    headers: { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest", Origin: base }
  }); }
  catch (e) { if (!optRetry) return resolveMedia(task, 1); if (optRetry === 1) { noteFail(base); noteFail(base); return resolveMedia(task, 2); } throw e; }
  if (!(intOf(env.status) === 1 || intOf(env.code) === 200)) throw new Error(str(env.msg) || "黄果取流失败");
  var data = env.data || {}, streams = data.streams || {};
  var headers = { Referer: page, "User-Agent": UA };
  var cdn = data.cdn || {};
  if ((cdn.m3u8Enabled === true || cdn.otherEnabled === true) && str(cdn.authKey).toLowerCase() === "x-cdn-auth" && cdn.authValue && cdn.app) {
    headers["x-cdn-auth"] = str(cdn.authValue); headers["x-cdn-app"] = str(cdn.app);
  }
  var url = str(streams.main).indexOf("https://") === 0 ? str(streams.main) : str(streams.hevc);
  if (url.indexOf("https://") !== 0) throw new Error("黄果未返回播放地址");
  var chapterId = host.chapterId(host.dramaId(id), String(ep));
  var variants = [];
  if (str(streams.main).indexOf("https://") === 0) variants.push({ id: chapterId, url: str(streams.main), referer: page, quality: 0 });
  if (str(streams.hevc).indexOf("https://") === 0 && str(streams.hevc) !== str(streams.main)) variants.push({ id: chapterId, url: str(streams.hevc), referer: page, quality: 1 });
  var media = {
    id: chapterId, episode: ep, url: url, referer: page,
    credentials: { referer: page, origin: base, userAgent: UA, omitFetchMetadata: true },
    variants: variants
  };
  return host.prepareWebMedia(media, "黄果 AI");
}
function recommendations(genre, cursor, seen) {
  var page = intOf(cursor) > 0 ? intOf(cursor) : 1;
  var seenSet = {};
  (Array.isArray(seen) ? seen : []).forEach(function (x) { seenSet[str(x)] = 1; seenSet[str(x).split(":").pop()] = 1; });
  var sources = [["recommend", page], ["newest", page], ["hot", 1]];
  for (var round = 0; round < 6; round++) {
    var src = sources[(page - 1 + round) % sources.length];
    var v = list(src[0], src[0] === "hot" ? 1 : src[1] + Math.floor(round / sources.length));
    var items = v.items.filter(function (d) { return !seenSet[str(d.id)] && !seenSet[str(d.sourceId)]; });
    if (items.length) return { items: items, hasMore: true, cursor: page + 1, nextCursor: page + 1 };
  }
  return { items: [], hasMore: false, cursor: page + 1, nextCursor: page + 1 };
}
function coverAddress(dr, id) {
  if (dr && typeof dr === "object" && str(dr.cover)) return dr.cover;
  return detail(str(id || (dr && dr.sourceId))).drama.cover;
}
function coverDecrypt(address) {
  var text = str(address);
  if (!/^https?:\/\//i.test(text)) return null;
  if (!isEncryptedCover(text)) return null;
  return { type: "aes-cbc", key: hexText("f5d965df75336270"), iv: hexText("97b60394abc2fbe1"), padding: "pkcs7" };
}
function needsExtraMetadata(dr) { return !dr || typeof dr !== "object" || !dr.episodeCount || (!!dr.cover && isEncryptedCover(dr.cover) && !dr.coverTransform); }
function extraMetadata(dr, id) {
  try {
    var det = detail(str(id || (dr && dr.sourceId)));
    var p = { id: det.drama.id, sourceId: det.drama.sourceId, source: host.source,
      cover: det.drama.cover, coverUrl: det.drama.coverUrl,
      episodeCount: det.drama.episodeCount, totalEpisode: det.drama.totalEpisode,
      totalEpisodes: det.drama.totalEpisodes, badge: det.drama.badge, remark: det.drama.remark, remarks: det.drama.remarks };
    if (det.drama.coverTransform) { p.coverTransform = det.drama.coverTransform; p.transform = det.drama.coverTransform; }
    if (det.drama.coverHeaders) p.coverHeaders = det.drama.coverHeaders;
    return p;
  } catch (e) { return null; }
}
module.exports = {
  categories: categories, validCategory: validCategory, catalogPage: catalogPage,
  search: search, detail: detail, resolveMedia: resolveMedia,
  suggestions: suggestions, validRecommendation: function () { return true; },
  recommendations: recommendations, coverAddress: coverAddress, coverDecrypt: coverDecrypt,
  needsExtraMetadata: needsExtraMetadata, extraMetadata: extraMetadata,
  catalogState: function () { return {}; }, restoreCatalogState: function () {},
  lines: function () { return { current: BASE || MIRRORS[0], all: MIRRORS.slice(), fastest: [] }; }
};
