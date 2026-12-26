// 海角网 2.0.2 封面修复：api2+coverDecrypt（封面 pic.utukdp.cn AES 加密，宿主按规则解密），其余与 2.0.1 一致
// 海角网 2.0.1 CDN直取：resolveMedia现抓详情取新鲜auth_key直链，分片域入白名单；图文帖如实报错不误报登录
// 海角网 2.0.0 重构（Miss 方法）：单线路复用+失败换线、入口页解密线路+页面镜像收割进池30天、
// 列表缓存18分、详情15分、5小时自动清缓存、推荐排除已见轮换、搜索去重。无永久域名：导航 hjw2026.com/入口 biarwwag.cc 解密 domain
const ENTRIES = ["https://www.biarwwag.cc", "https://hjw2026.com", "https://hjwang42.com"];
const FALLBACK_LINES = [
  "https://advice.fddmfiwe.cc", "https://alcohol.fddmfiwe.cc", "https://arrest.fddmfiwe.cc",
  "https://area.fddmfiwe.cc", "https://because.fddmfiwe.cc", "https://both.fddmfiwe.cc",
  "https://advice.wcskzfisp.cc", "https://alcohol.wcskzfisp.cc", "https://arrest.wcskzfisp.cc",
];
const LIST_MS = 18*60*1000, DETAIL_MS = 15*60*1000, POOL_MS = 30*24*3600*1000;
let originMemo = "", autoCleanDone = false;
function cacheGet(k){try{return host.cacheGet(k)}catch(e){return null}}
function cacheSet(k,v,ms){try{host.cacheSet(k,v,ms)}catch(e){}}
function cacheJson(k){try{const r=cacheGet(k);return r?JSON.parse(r):null}catch(e){return null}}
function maybeAutoClean(){
  if(autoCleanDone)return; autoCleanDone=true;
  const last=Number(cacheGet("haijiao:cleaned")||0);
  if(Date.now()-last<5*3600*1000)return;
  cacheSet("haijiao:cleaned",String(Date.now()),POOL_MS);
  CATEGORIES.forEach(c=>{for(let p=1;p<=3;p++)cacheSet("haijiao:list:"+c.id+":"+p,"",1)});
}
function harvest(html){
  const found={},re=/https?:\/\/([a-z0-9-]+\.(?:fddmfiwe|wcskzfisp)\.cc)/gi;let m;
  while((m=re.exec(html)))found["https://"+m[1].toLowerCase()]=1;
  let pool=[];try{pool=JSON.parse(cacheGet("haijiao:pool")||"[]")}catch(e){}
  Object.keys(found).forEach(u=>{if(!pool.includes(u)&&!FALLBACK_LINES.includes(u))pool.push(u)});
  cacheSet("haijiao:pool",JSON.stringify(pool.slice(-30)),POOL_MS);
}
const UA = "Mozilla/5.0 (Linux; U; Android 13; zh-Hans-CN; PFJM10 Build/TP1A.220905.001) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/135.0.4896.58 Quark/6.13.6.581 Mobile Safari/537.36";
const CATEGORIES = [
  { id: "authors", name: "UP主", path: "/authors_blogger/creator/" },
  { id: "home", name: "海角首页", path: "/" },
  { id: "hot", name: "海角热门", path: "/order/hot/" },
  { id: "today", name: "今日更新", path: "/order/today/" },
  { id: "hjyc", name: "海角原创", path: "/category/hjyc/" },
  { id: "hjll", name: "海角乱伦", path: "/category/hjll/" },
  { id: "hjcg", name: "热门吃瓜", path: "/category/hjcg/" },
  { id: "hjkp", name: "看片娱乐", path: "/category/hjkp/" },
  { id: "hjwh", name: "网黄精品", path: "/category/hjwh/" },
  { id: "hjth", name: "探花合集", path: "/category/hjth/" },
  { id: "hjaidj", name: "AI短剧", path: "/category/hjaidj/" },
  { id: "lmyq", name: "绿帽淫妻", path: "/category/lmyq/" },
  { id: "hjdm", name: "成人动漫", path: "/category/hjdm/" },
  { id: "hjby", name: "海角搬运", path: "/category/hjby/" },
  { id: "community", name: "海角社区", path: "/communitys/video/" },
];

function headers(referer) {
  const h = { "User-Agent": UA, "Accept-Language": "zh-CN,zh;q=0.9" };
  if (referer) h.Referer = referer;
  return h;
}
function fetchText(url, referer) {
  const r = host.fetch({ method: "GET", url, headers: headers(referer), timeoutMs: 20000, limit: 8 * 1024 * 1024, followRedirects: true, anyStatus: true });
  if (!r || r.blocked || r.status >= 400 || !r.body) throw new Error("海角网请求失败 HTTP " + (r && r.status) + " " + url);
  return r.body;
}
function decryptLines(html) {
  try {
    const m = html.match(/window\.appConfig\s*=\s*\{([\s\S]*?)\}\s*;/);
    if (!m) return null;
    const dm = m[1].match(/data\s*:\s*["']([A-Za-z0-9+/=\s]+)["']/);
    const km = m[1].match(/key\s*:\s*["']([^"']+)["']/);
    if (!dm || !km) return null;
    const raw = host.base64Decode(dm[1].replace(/\s+/g, ""));
    const key = host.sha256(host.utf8Encode(km[1].trim()));
    const iv = raw.subarray ? raw.subarray(0, 16) : raw.slice(0, 16);
    const ct = raw.subarray ? raw.subarray(16) : raw.slice(16);
    let pt = host.aesCbcDecrypt(key, iv, ct);
    const pad = pt[pt.length - 1];
    if (pad >= 1 && pad <= 16) pt = pt.subarray ? pt.subarray(0, pt.length - pad) : pt.slice(0, pt.length - pad);
    const cfg = JSON.parse(host.utf8Decode(pt));
    const lines = [];
    for (const d of [].concat(cfg.domain || [], cfg.backup_domain || [])) {
      if (d && d.value && /^https?:\/\//.test(d.value)) lines.push(String(d.value).replace(/\/+$/, ""));
    }
    return lines.length ? lines : null;
  } catch (e) { return null; }
}
function lineCandidates() {
  const list = [];
  const add = (u) => { if (u && !list.includes(u)) list.push(u); };
  add(originMemo); add(cacheGet("haijiao:line"));
  let pool = []; try { pool = JSON.parse(cacheGet("haijiao:pool") || "[]"); } catch (e) {}
  pool.forEach(add); FALLBACK_LINES.forEach(add);
  return list;
}
function refreshLines() {
  for (const entry of ENTRIES) {
    try {
      const lines = decryptLines(fetchText(entry));
      if (lines && lines.length) {
        let pool = []; try { pool = JSON.parse(cacheGet("haijiao:pool") || "[]"); } catch (e) {}
        lines.forEach(u => { if (!pool.includes(u)) pool.unshift(u); });
        cacheSet("haijiao:pool", JSON.stringify(pool.slice(0, 30)), POOL_MS);
        return lines;
      }
    } catch (e) {}
  }
  return [];
}
function fetchSite(path) {
  let lastErr = null;
  const tried = {};
  for (let round = 0; round < 2; round++) {
    for (const base of lineCandidates()) {
      if (tried[base]) continue; tried[base] = 1;
      try {
        const body = fetchText(base + path, base + "/");
        if (!/xqbj-list-rows|rank-card|videoplayer|海角/.test(body)) throw new Error("页面无内容");
        originMemo = base;
        cacheSet("haijiao:line", base, 6 * 3600 * 1000);
        harvest(body);
        return { base, body };
      } catch (e) { lastErr = e; if (originMemo === base) originMemo = ""; }
    }
    if (round === 0) refreshLines(); // 全失败才去入口页解密新线路
  }
  throw new Error("海角网所有线路不可用：" + (lastErr && lastErr.message));
}
function unescapeHtml(s) {
  return String(s || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/\\\//g, "/").trim();
}
function stripTags(s) { return unescapeHtml(String(s || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim(); }
function drama(sourceId, title, cover, intro, channel) {
  const d = {
    id: host.dramaId(sourceId), source: host.source, sourceId,
    title, name: title, intro: intro || "", desc: intro || "",
    channelName: channel || "海角网", totalEpisode: 1, episodeCount: 1,
  };
  if (cover) { d.cover = cover; d.coverUrl = cover; }
  return d;
}
function parseRows(html, channel) {
  const items = [], seen = {};
  const chunks = html.split('class="xqbj-list-rows"').slice(1);
  for (const chunk of chunks) {
    const seg = chunk.slice(0, 6000);
    const a = seg.match(/<a href="(\/(?:archives|community)\/[^"]+)" title="([^"]*)"/) ||
              seg.match(/<a href="(\/(?:archives|community)\/[^"]+)"/);
    if (!a) continue;
    const path = a[1].replace(/\/+$/, "");
    if (seen[path]) continue;
    let title = unescapeHtml(a[2] || "");
    if (!title) { const h = seg.match(/<h3>([\s\S]*?)<\/h3>/); title = h ? stripTags(h[1]) : ""; }
    if (!title) continue;
    const img = seg.match(/z-image-loader-url="`?(https?:\/\/[^"`]+)`?"/);
    const tags = [];
    const tagRe = /xqbj-list-rows-bottom-tags-text[^"]*"[^>]*>([\s\S]*?)<\/div>/g;
    let tm;
    while ((tm = tagRe.exec(seg)) && tags.length < 4) { const t = stripTags(tm[1]); if (t) tags.push(t); }
    const author = tags[0] || "";
    if (author.includes("管理员")) continue;
    const intro = tags.length ? ("作者:" + (tags[0] || "") + " 播放:" + (tags[1] || "") + " 评论:" + (tags[2] || "") + " 时间:" + (tags[3] || "")) : "";
    seen[path] = 1;
    items.push(drama(path, title, img ? img[1] : "", intro, channel));
  }
  return items;
}
function parseAuthors(html) {
  const items = [], seen = {};
  const chunks = html.split('class="rank-card"').slice(1);
  for (const chunk of chunks) {
    const seg = chunk.slice(0, 4000);
    const a = seg.match(/<a href="(\/author\/[^"]+)"/);
    if (!a) continue;
    const path = a[1].replace(/\/+$/, "");
    if (seen[path]) continue;
    const h = seg.match(/<h2[^>]*>([\s\S]*?)<\/h2>/);
    const title = h ? stripTags(h[1]) : "";
    if (!title) continue;
    const img = seg.match(/z-image-loader-url="`?(https?:\/\/[^"`]+)`?"/);
    seen[path] = 1;
    items.push(drama(path, title, img ? img[1] : "", "UP主", "海角UP主"));
  }
  return items;
}
function hasNext(html, page) {
  const m = html.match(/id="next"[\s\S]{0,300}?href="([^"]+)"/);
  return !!m;
}
function pagedPath(path, page) {
  if (page <= 1) return path;
  return path.replace(/\/?$/, "/") + page + "/";
}
function validCategory(category) {
  return category === "" || CATEGORIES.some((c) => c.id === category);
}
function categories() { return CATEGORIES.map((c) => ({ id: c.id, name: c.name })); }
function catalogPage(page, category) {
  maybeAutoClean();
  page = Math.max(1, page || 1);
  const cat = CATEGORIES.find((c) => c.id === category) || CATEGORIES[1];
  const key = "haijiao:list:" + cat.id + ":" + page;
  const hit = cacheJson(key);
  if (hit && hit.items && Date.now() - hit.at < LIST_MS) return { items: hit.items, hasMore: hit.hasMore };
  const { body } = fetchSite(pagedPath(cat.path, page));
  const items = cat.id === "authors" ? parseAuthors(body) : parseRows(body, cat.name);
  if (!items.length && page === 1) throw new Error("海角网分类「" + cat.name + "」未解析到内容");
  const out = { items, hasMore: hasNext(body, page) && items.length > 0 };
  cacheSet(key, JSON.stringify({ items: out.items, hasMore: out.hasMore, at: Date.now() }), LIST_MS);
  return out;
}
function search(page, query) {
  maybeAutoClean();
  page = Math.max(1, page || 1);
  const q = String(query || "").trim();
  if (!q) return { items: [], hasMore: false };
  const path = "/search/" + encodeURIComponent(q) + "/";
  const { body } = fetchSite(pagedPath(path, page));
  const items = parseRows(body, "搜索");
  return { items, hasMore: hasNext(body, page) && items.length > 0 };
}
function extractVideos(html) {
  const urls = [];
  const re = /data-config='([^']+)'/g;
  let m;
  while ((m = re.exec(html))) {
    try {
      const cfg = JSON.parse(unescapeHtml(m[1]));
      if (cfg && cfg.video && cfg.video.url) urls.push(cfg.video.url.replace(/\\\//g, "/"));
    } catch (e) {}
  }
  if (!urls.length) {
    const re2 = /https?:\\?\/\\?\/[^\s"'<>]+\.m3u8[^\s"'<>]*/g;
    while ((m = re2.exec(html))) urls.push(m[0].replace(/\\\//g, "/"));
  }
  return [...new Set(urls)];
}
function detail(sourceId) {
  maybeAutoClean();
  const path = String(sourceId || "");
  const dkey = "haijiao:detail:" + path;
  const dhit = cacheJson(dkey);
  if (dhit && dhit.drama && Date.now() - dhit.at < DETAIL_MS) return { drama: dhit.drama, chapters: dhit.chapters };
  if (!/^\/(archives|community|author)\//.test(path)) throw new Error("海角网详情 ID 无效");
  const { base, body } = fetchSite(path + "/");
  if (path.startsWith("/author/")) {
    const rows = parseRows(body, "UP主");
    const t = body.match(/<title>([^<]*)/);
    const title = t ? stripTags(t[1]).replace(/的最新发布.*$/, "") : "UP主";
    if (!rows.length) throw new Error("海角网该UP主暂无视频");
    const authorOut = {
      drama: drama(path, title, rows[0].cover || "", "UP主最新发布", "海角UP主"),
      chapters: rows.map((r, i) => ({
        id: host.chapterId(path, i + 1), source: host.source, title: r.title,
        currentEpisode: i + 1, videoUrl: r.sourceId, referer: base + path + "/",
      })),
    };
    cacheSet(dkey, JSON.stringify({ drama: authorOut.drama, chapters: authorOut.chapters, at: Date.now() }), DETAIL_MS);
    return authorOut;
  }
  const h1 = body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  const title = h1 ? stripTags(h1[1]) : "海角网视频";
  const urls = extractVideos(body);
  if (!urls.length) throw new Error("海角网这篇是图文帖，没有视频");
  const img = body.match(/z-image-loader-url="`?(https?:\/\/[^"`]+)`?"/);
  const d = drama(path, title, img ? img[1] : "", "", "海角网");
  d.totalEpisode = urls.length; d.episodeCount = urls.length;
  const out = {
    drama: d,
    chapters: urls.map((u, i) => ({
      id: host.chapterId(path, i + 1), source: host.source,
      title: urls.length > 1 ? "第" + (i + 1) + "集" : "正片",
      currentEpisode: i + 1, videoUrl: u, referer: base + path + "/",
    })),
  };
  cacheSet(dkey, JSON.stringify({ drama: out.drama, chapters: out.chapters, at: Date.now() }), DETAIL_MS);
  return out;
}
function resolveMedia(task) {
  const chapter = (task && task.chapter) || {};
  let url = String(chapter.videoUrl || "");
  let referer = chapter.referer || "";
  // CDN直取：auth_key会过期，播放时现抓详情页拿新鲜直链，不用缓存里的旧链
  const pathM = referer.match(/\/(archives|community)\/[^/]+/) || url.match(/^\/(archives|community)\/[^/]+/);
  if (pathM) {
    try {
      const fresh = fetchSite(pathM[0] + "/");
      const urls = extractVideos(fresh.body);
      if (urls.length) {
        const ep = Math.max(1, chapter.currentEpisode || 1);
        url = urls[Math.min(ep, urls.length) - 1];
        referer = fresh.base + pathM[0] + "/";
      }
    } catch (e) {}
  }
  if (/^\/(archives|community)\//.test(url)) {
    const det = detail(url);
    const ep = Math.max(1, chapter.currentEpisode || 1);
    const ch = det.chapters[Math.min(ep, det.chapters.length) - 1] || det.chapters[0];
    url = ch.videoUrl; referer = ch.referer;
  }
  if (!/^https?:\/\//.test(url)) throw new Error("海角网未返回可播放地址");
  const media = {
    url, referer, kind: "hls",
    headers: { "User-Agent": UA, Referer: referer },
    credentials: { userAgent: UA, referer },
  };
  return host.prepareWebMedia ? host.prepareWebMedia(media, "海角网") : media;
}
function validRecommendation() { return true; }
function recommendations(genre, cursor, seen) {
  const exclude = {};
  if (seen && typeof seen === "object") for (const k in seen) if (Object.prototype.hasOwnProperty.call(seen, k)) exclude[k] = true;
  const sources = validCategory(genre) && genre ? [genre] : ["hot", "today", "hjyc", "home"];
  const start = cursor ? parseInt(cursor, 10) || 1 : 1;
  const items = [], used = {}; let last = start;
  for (let round = 0; round < 6 && items.length < 12; round++) {
    last = start + round;
    for (const src of sources) {
      if (items.length >= 24) break;
      let result; try { result = catalogPage(last, src); } catch (e) { continue; }
      for (const d of result.items || []) {
        if (!d || used[d.id] || exclude[d.id] || exclude[d.sourceId]) continue;
        used[d.id] = true; items.push(d);
      }
    }
  }
  return { items, hasMore: true, cursor: String(last + 1), nextCursor: String(last + 1) };
}

// 2.0.2 封面修复：封面 pic.utukdp.cn 已变 AES 加密字节，按小果2.0.7契约 api2 + capabilities 声明
// coverDecrypt，宿主调用 JS 导出的 coverDecrypt(address) 取 AES-CBC 规则后自行解密；明文/未知地址返回 null。
function coverDecrypt(address) {
  const text = typeof address === "string" ? address.trim() : "";
  if (text === "") return null;
  const normalized = text.startsWith("//") ? "https:" + text : text;
  if (!/^https?:\/\//i.test(normalized)) return null;
  if (normalized.toLowerCase().indexOf("utukdp.cn") === -1) return null;
  return {
    type: "aes-cbc",
    key: "66356439363564663735333336323730",
    iv: "39376236303339346162633266626531",
    padding: "pkcs7"
  };
}

module.exports = { coverDecrypt, validCategory, categories, catalogPage, search, detail, resolveMedia, validRecommendation, recommendations };
