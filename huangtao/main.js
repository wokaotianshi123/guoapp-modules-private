// 黄桃短剧 2.0.2 封面修复：api2+coverDecrypt（封面 pic.hfdqcn.cn AES 加密，宿主按规则解密），其余与 2.0.1 一致
// 黄桃短剧 2.0.0 全面重构（基于 1.0.2 的站点结构与解析选择器）
// 找线全自动：双发布页合并解析（跳板域+学校子域+forever），候选一律过
// /ai-duanju/ 分类页验签（必须有 drama-card）才采用；永久域优先、测速封顶、
// 线路池/当前线/学到的同族域名/动态标签全部持久缓存，站点轮换域名不用等新版。
// manifest 用宽后缀通配，新跳板域/封面域/HLS 域轮换不会被白名单拦。
// 不捞“最新地址”任意链接：/go-home/ 只收同族域名与已知跳板后缀，且仍要验签。
const siteName = "黄桃短剧";
const userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36";

const permanentHosts = ["https://aihuangdou.com"];
const publishSources = [
  "https://huangdoudj.github.io/publish.js",
  "https://huangdoudj.pages.dev/publish.js"
];
const homeRoute = "/go-home/";
// 发布页拿不到时的兜底跳板域（2026-12-13 实查：fqbsvqpl 为当前正式组）
const seedRelays = ["fqbsvqpl.cc", "mcdkghtu.cc", "mtgmgdcw.cc", "xnghjjvj.cc"];
const seedSchools = ["thu", "pku", "fdu", "sjtu", "zju", "nju", "xmu", "sysu", "whu", "jlu", "scu", "ruc", "bnu", "nku", "tju", "sdu", "hust", "xjtu", "hit"];
// 落地跳转页：首页 200 但分类页 404，不是 API 源，候选里直接排除
const jumpHosts = ["huangdougw.com", "huangtaob.com"];

const baseCacheKey = "huangtao:base";
const poolCacheKey = "huangtao:lines";
const learnedCacheKey = "huangtao:learned";
const catsCacheKey = "huangtao:cats:v200";
const baseTtlMs = 6 * 60 * 60 * 1000;
const poolTtlMs = 12 * 60 * 60 * 1000;
const learnedTtlMs = 30 * 24 * 60 * 60 * 1000;
const catsTtlMs = 12 * 60 * 60 * 1000;
const probeBudget = 8;

const CATS = [
  { id: "duanju", name: "AI短剧", path: "/ai-duanju/" },
  { id: "manju", name: "AI漫剧", path: "/ai-manju/" },
  { id: "meinv", name: "AI美女", path: "/ai-meinv/" },
  { id: "mogai", name: "AI魔改", path: "/ai-mogai/" },
  { id: "rank", name: "热度榜单", path: "/rankings/", kind: "rank" },
  { id: "home", name: "最新推荐", path: "/", kind: "flat" }
];
// 标签兜底表：在线收割失败时分类也齐全；收割到新标签自动追加，ID 保持 tag-<slug>
const FALLBACK_TAGS = [
  ["dushi", "都市"], ["xuanyi", "悬疑"], ["qinggan", "情感"], ["jiating", "家庭"],
  ["xiaoyuan", "校园"], ["fanzhuan", "反转"], ["chengzhang", "成长"], ["aiqing", "爱情"],
  ["nixi", "逆袭"], ["juqing", "剧情"]
];

let memoryBase = "";
let forceRefreshNext = false;
let lastTimings = [];
const failedHosts = {};

function textOf(value) {
  return value === undefined || value === null ? "" : String(value);
}

// 封面 auth_key 只活约 2 小时，app 缓存后过期变空白；图片无签名也能打开，统一剥掉查询串。
function coverUrlOf(value) {
  const u = textOf(value).trim();
  if (u === "") return "";
  const q = u.indexOf("?");
  return q >= 0 ? u.slice(0, q) : u;
}

function truncate(text, limit) {
  const chars = Array.from(textOf(text));
  return chars.length <= limit ? textOf(text) : chars.slice(0, limit).join("") + "…";
}

function decodeEntities(s) {
  return textOf(s)
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (m, d) => { try { return String.fromCharCode(Number(d)); } catch (e) { return m; } });
}

function cleanText(t) {
  return decodeEntities(textOf(t).replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function assertPage(page) {
  const n = Math.floor(Number(page));
  if (!isFinite(n) || n < 1 || n > 500) throw new Error("黄桃短剧 页码无效");
  return n;
}

function assertId(v) {
  const n = Math.floor(Number(v));
  if (!isFinite(n) || n < 1 || n > 99999999) throw new Error("黄桃短剧 内容 ID 无效");
  return n;
}

function rawFetch(url, options) {
  const settings = options || {};
  const headers = Object.assign({
    "User-Agent": userAgent,
    Accept: settings.accept || "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9"
  }, settings.headers || {});
  if (settings.referer) headers.Referer = settings.referer;
  const request = {
    method: settings.method || "GET",
    url: url,
    headers: headers,
    limit: 8 << 20,
    timeoutMs: settings.timeoutMs || 20000,
    direct: true,
    followRedirects: true
  };
  if (settings.body !== undefined && settings.body !== null) request.body = settings.body;
  return host.fetch(request);
}

function cacheGetJson(key) {
  try {
    const raw = host.cacheGet(key);
    if (!raw) return null;
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (error) {
    return null;
  }
}

function cacheSetJson(key, value, ttlMs) {
  try {
    const payload = JSON.stringify(value);
    if (typeof ttlMs === "number" && ttlMs > 0) host.cacheSet(key, payload, ttlMs);
    else host.cacheSet(key, payload);
  } catch (error) {
    // 缓存不可用不影响主流程
  }
}

// ---------- 线路发现：双发布页合并 + 同族过滤 + 分类页验签 ----------
const allowedTlds = ["cc", "com", "net", "cn", "top", "vip", "xyz", "icu", "online", "site", "club", "tv", "io", "org", "me", "ai", "lol", "live", "store", "app", "pro", "fun", "best", "world", "life", "ink", "run", "link", "today", "dev"];
const skipHosts = ["localhost", "google.com", "gstatic.com", "googletagmanager.com", "googleapis.com", "yandex.ru", "schema.org", "t.me", "x.com", "twitter.com", "facebook.com", "gitlab.com", "github.com", "tiktok.com", "youtube.com", "qq.com", "weixin.qq.com", "apple.com", "microsoft.com", "theporndude.com"];

function candidateHostname(hostname) {
  const host = textOf(hostname).toLowerCase().replace(/\.$/, "");
  const labels = host.split(".");
  if (labels.length < 2 || host.length > 80 || allowedTlds.indexOf(labels[labels.length - 1]) < 0) return "";
  if (!labels.every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) return "";
  if (skipHosts.some((value) => host === value || host.endsWith("." + value))) return "";
  if (jumpHosts.indexOf(host) >= 0) return "";
  return host;
}

function hostnameOf(raw) {
  let value = textOf(raw).trim().replace(/\\\//g, "/");
  if (value === "") return "";
  if (value.indexOf("//") === 0) value = "https:" + value;
  if (!/^https?:\/\//i.test(value)) value = "https://" + value.replace(/^\/+/, "");
  const match = value.match(/^https?:\/\/([a-z0-9.-]+)/i);
  return match ? candidateHostname(match[1]) : "";
}

function uniqHosts(list) {
  const seen = new Set();
  const out = [];
  for (const raw of list || []) {
    const hostname = hostnameOf(raw);
    if (hostname === "" || seen.has(hostname)) continue;
    seen.add(hostname);
    out.push("https://" + hostname);
  }
  return out;
}

function quotedStrings(text) {
  const out = [];
  const re = /'([^']*)'|"([^"]*)"|`([^`]*)`/g;
  let match;
  while ((match = re.exec(textOf(text))) !== null) {
    const value = match[1] !== undefined ? match[1] : (match[2] !== undefined ? match[2] : match[3]);
    if (value !== undefined && value !== "") out.push(value);
  }
  return out;
}

function parsePublishScript(text) {
  const result = { relays: [], forevers: [], schools: [] };
  const block = (name) => {
    const re = new RegExp("(?:var|let|const)?\\s*" + name + "\\s*=\\s*\\[([\\s\\S]*?)\\](?:;|,|\\n)");
    const hit = re.exec(textOf(text));
    return hit ? hit[1] : "";
  };
  const addUnique = (list, value) => {
    if (value && list.indexOf(value) < 0) list.push(value);
  };
  for (const item of quotedStrings(block("subdomains"))) {
    const value = item.trim().toLowerCase();
    if (/^[a-z0-9][a-z0-9-]{0,30}$/.test(value)) addUnique(result.schools, value);
  }
  for (const item of quotedStrings(block("urls"))) {
    addUnique(result.relays, hostnameOf(item));
  }
  for (const item of quotedStrings(block("foreverUrls"))) {
    const hostname = hostnameOf(item);
    if (hostname) addUnique(result.forevers, "https://" + hostname);
  }
  // 发布脚本以后改变量名/写法时，从全部引号字符串补提取：同族域名作 forever，
  // 两段式 .cc 根域作跳板候选（仍要过分类页验签，误收也用不上）。
  for (const item of quotedStrings(text)) {
    const hostname = hostnameOf(item);
    if (!hostname) continue;
    if (/huangdou|huangtao/.test(hostname) && !/github\.io|pages\.dev/.test(hostname)) {
      addUnique(result.forevers, "https://" + hostname);
    } else if (hostname.split(".").length === 2 && /\.cc$/.test(hostname)) {
      addUnique(result.relays, hostname);
    }
  }
  result.relays = result.relays.filter((root) => root && !/huangdou|huangtao/.test(root));
  return result;
}

// /go-home/ 只收同族域名和已知跳板后缀的主机，广告/外链一律不收；收进来的仍要验签。
function homeRouteLines(relayRoots) {
  const lines = [];
  const push = (value) => {
    for (const item of uniqHosts([value])) {
      if (lines.indexOf(item) < 0) lines.push(item);
    }
  };
  for (const permanent of permanentHosts) {
    let html = "";
    try {
      const res = rawFetch(permanent + homeRoute, { referer: permanent + "/", timeoutMs: 8000 });
      if (res && res.status === 200 && typeof res.body === "string") html = res.body;
    } catch (error) {
      continue;
    }
    if (html === "") continue;
    for (const item of html.match(/https?:\/\/[a-z0-9.-]+\.[a-z]{2,24}/gi) || []) {
      const hostname = hostnameOf(item);
      if (!hostname) continue;
      if (/huangdou|huangtao/.test(hostname)) push(item);
      else if (relayRoots.some((root) => hostname === root || hostname.endsWith("." + root))) push(item);
    }
    if (lines.length > 0) break;
  }
  return lines;
}

function learnedHosts() {
  const cached = cacheGetJson(learnedCacheKey);
  if (cached && Array.isArray(cached.hosts)) return cached.hosts.filter((h) => typeof h === "string");
  return [];
}

function learnHostsFrom(html) {
  try {
    const found = [];
    for (const item of textOf(html).match(/https?:\/\/[a-z0-9.-]+\.[a-z]{2,24}/gi) || []) {
      const hostname = hostnameOf(item);
      if (hostname && /huangdou|huangtao/.test(hostname) && !/github\.io|pages\.dev/.test(hostname)) {
        const url = "https://" + hostname;
        if (found.indexOf(url) < 0) found.push(url);
      }
    }
    if (found.length === 0) return;
    const merged = learnedHosts();
    for (const url of found) if (merged.indexOf(url) < 0) merged.push(url);
    cacheSetJson(learnedCacheKey, { hosts: merged.slice(0, 24), at: Date.now() }, learnedTtlMs);
  } catch (error) {
    // 学习失败不挡主流程
  }
}

function collectLines(force) {
  const cached = cacheGetJson(poolCacheKey);
  if (!force && cached && Array.isArray(cached.lines) && cached.lines.length > 0 &&
      Date.now() - Number(cached.at || 0) < poolTtlMs) {
    return cached.lines;
  }
  const lines = [];
  const seen = new Set();
  const push = (value) => {
    for (const item of uniqHosts([value])) {
      if (!seen.has(item)) {
        seen.add(item);
        lines.push(item);
      }
    }
  };
  const pools = [];
  for (const source of publishSources) {
    try {
      const res = rawFetch(source, { referer: permanentHosts[0] + "/", timeoutMs: 8000 });
      if (res && res.status === 200 && typeof res.body === "string") {
        const parsed = parsePublishScript(res.body);
        if (parsed.relays.length > 0 || parsed.forevers.length > 0) pools.push(parsed);
      }
    } catch (error) {
      // 换下一个发布页源
    }
  }
  const relays = [];
  const schools = [];
  for (const pool of pools) {
    for (const root of pool.relays) if (relays.indexOf(root) < 0) relays.push(root);
    for (const sub of pool.schools) if (schools.indexOf(sub) < 0) schools.push(sub);
  }
  const useRelays = relays.length > 0 ? relays : seedRelays;
  const useSchools = schools.length > 0 ? schools : seedSchools;
  // 永久域最稳排第一；forever 同族次之；跳板组合随后；学到的与 go-home 兜底。
  for (const host of permanentHosts) push(host);
  for (const pool of pools) for (const host of pool.forevers) push(host);
  for (const root of useRelays) {
    for (const sub of useSchools.slice(0, 4)) push("https://" + sub + "." + root);
  }
  for (const host of learnedHosts()) push(host);
  for (const host of homeRouteLines(useRelays)) push(host);
  if (relays.length === 0) {
    for (const root of seedRelays) {
      for (const sub of seedSchools.slice(0, 4)) push("https://" + sub + "." + root);
    }
  }
  if (lines.length > 0) cacheSetJson(poolCacheKey, { lines: lines, at: Date.now() }, poolTtlMs);
  return lines;
}

// 分类页验签：首页 200 的可能是发布页/跳转页，只有分类页出 drama-card 才是主站。
function probeLine(base, timeoutMs) {
  const started = Date.now();
  try {
    const res = rawFetch(base + "/ai-duanju/", { referer: base + "/", timeoutMs: timeoutMs || 8000 });
    if (!res || res.status !== 200 || typeof res.body !== "string") return -1;
    if (res.body.indexOf("drama-card") < 0) return -1;
    return Date.now() - started;
  } catch (error) {
    return -1;
  }
}

function pickFastest(candidates, budget) {
  const tested = [];
  const seen = new Set();
  let checked = 0;
  for (const base of candidates || []) {
    if (!base || seen.has(base) || failedHosts[base] || checked >= budget) continue;
    seen.add(base);
    checked++;
    const ms = probeLine(base, checked === 1 ? 8000 : 6000);
    if (ms >= 0) tested.push({ url: base, ms: ms });
    // 探到够快的线路就停：分类页 100KB 级，逐条探满预算冷启动太慢
    if (ms >= 0 && ms <= 700 && permanentHosts.indexOf(base) >= 0) break;
    if (ms >= 0 && ms <= 1000 && tested.length >= 3) break;
  }
  lastTimings = tested.slice();
  if (tested.length === 0) return "";
  tested.sort((a, b) => a.ms - b.ms);
  const best = tested[0];
  // 国内优先：永久域落在最快档 1.25 倍 +100ms 内就用它，地址最稳。
  for (const item of tested) {
    if (permanentHosts.indexOf(item.url) >= 0 && item.ms <= best.ms * 1.25 + 100) return item.url;
  }
  return best.url;
}

function rememberBase(base) {
  memoryBase = base;
  cacheSetJson(baseCacheKey, { base: base, at: Date.now() }, baseTtlMs);
  return memoryBase;
}

function currentBase() {
  const force = forceRefreshNext;
  forceRefreshNext = false;
  if (memoryBase !== "" && !force) return memoryBase;
  const cached = cacheGetJson(baseCacheKey);
  const cachedBase = cached && typeof cached.base === "string" ? cached.base : "";
  if (!force && cachedBase !== "" && !failedHosts[cachedBase]) {
    if (Date.now() - Number(cached.at || 0) < baseTtlMs) {
      memoryBase = cachedBase;
      return memoryBase;
    }
    // 缓存线路过期先验一次活，活着直接续用，不拉发布页。
    if (probeLine(cachedBase, 8000) >= 0) return rememberBase(cachedBase);
    failedHosts[cachedBase] = Date.now();
  }
  const picked = pickFastest(collectLines(force), probeBudget);
  if (picked !== "") return rememberBase(picked);
  if (cachedBase !== "") return cachedBase;
  return permanentHosts[0];
}

function dropBase() {
  if (memoryBase !== "") failedHosts[memoryBase] = Date.now();
  memoryBase = "";
  forceRefreshNext = true;
  try { host.cacheSet(baseCacheKey, JSON.stringify({ base: "", at: 0 }), 1000); } catch (error) {}
}

function fetchHtml(path) {
  let last = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const base = currentBase();
    let res = null;
    try {
      res = rawFetch(base + path, { referer: base + "/", timeoutMs: 18000 });
    } catch (error) {
      res = null;
    }
    if (!res || typeof res.body !== "string") {
      last = new Error("黄桃短剧 无响应");
      last.network = true;
      dropBase();
      continue;
    }
    if (res.status === 200) {
      learnHostsFrom(res.body);
      return { base: base, html: res.body };
    }
    if (res.status === 404) {
      const e = new Error("黄桃短剧 没有这个页面");
      e.notFound = true;
      throw e;
    }
    last = new Error("黄桃短剧 页面异常（HTTP " + res.status + "）");
    last.network = true;
    if (res.status >= 500 || res.status === 403) dropBase();
  }
  throw last || new Error("黄桃短剧 访问失败");
}

function parseCards(html) {
  const out = [];
  const blocks = html.split('<article class="drama-card">');
  for (let i = 1; i < blocks.length; i++) {
    const seg = blocks[i];
    const idm = /<a[^>]*href="\/drama\/(\d+)\/"/.exec(seg);
    if (!idm) continue;
    const id = idm[1];
    const nameM = /data-track-item-name="([^"]*)"/.exec(seg);
    const imgM = /data-src="([^"]+)"/.exec(seg);
    const scoreM = /card-score[^>]*>\s*([\d.]+)/.exec(seg);
    const epsM = /eps-flag[^>]*>([^<]*)</.exec(seg);
    const introM = /hover-panel"><span>([\s\S]*?)<\/span>/.exec(seg);
    const title = cleanText(nameM ? nameM[1] : "");
    if (title === "") continue;
    const epsText = cleanText(epsM ? epsM[1] : "");
    const epsNum = Number((/(\d+)\s*集/.exec(epsText) || [])[1] || 0);
    const descParts = [];
    if (epsText !== "") descParts.push(epsText);
    if (scoreM) descParts.push(scoreM[1] + " 分");
    descParts.push("免费");
    out.push({
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: truncate(title, 200),
      name: truncate(title, 200),
      desc: descParts.join(" · "),
      intro: cleanText(introM ? introM[1] : "") || descParts.join(" · "),
      cover: coverUrlOf(imgM ? imgM[1] : ""),
      coverUrl: coverUrlOf(imgM ? imgM[1] : ""),
      channelName: siteName,
      episodeCount: epsNum > 0 ? epsNum : 1,
      totalEpisode: epsNum > 0 ? epsNum : 1
    });
  }
  return out;
}

function coverMap(html) {
  const map = {};
  const re = /href="\/drama\/(\d+)\/"[^>]*>[\s\S]{0,900}?data-src="(https:\/\/[^"]+)"/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    if (!map[m[1]]) map[m[1]] = m[2];
  }
  return map;
}

function parseRank(html) {
  const covers = coverMap(html);
  const metas = {};
  const metaRe = /href="\/drama\/(\d+)\/"><h3>([\s\S]*?)<\/h3><\/a>\s*<p>([\s\S]*?)<\/p>/g;
  let mm;
  while ((mm = metaRe.exec(html)) !== null) {
    metas[mm[1]] = { title: cleanText(mm[2]), sub: cleanText(mm[3]) };
  }
  const heat = {};
  const heatRe = /href="\/drama\/(\d+)\/" data-track-item-id[\s\S]{0,2500}?rank-row-metric"><b>([\d,]+)<\/b>/g;
  let hm;
  while ((hm = heatRe.exec(html)) !== null) heat[hm[1]] = hm[2];

  const order = [];
  const lm = /"itemListElement":\[([\s\S]*?)\]\}\s*\]/.exec(html);
  const scope = lm ? lm[1] : html;
  const itemRe = /"name":"([^"]{1,120})","position":(\d+),"url":"https?:\/\/[^"]*?\/drama\/(\d+)\//g;
  let im;
  while ((im = itemRe.exec(scope)) !== null) {
    order.push({ id: im[3], name: im[1], pos: Number(im[2]) });
  }
  order.sort((a, b) => a.pos - b.pos);

  const out = [];
  for (const it of order) {
    const meta = metas[it.id] || {};
    const title = cleanText(meta.title || it.name);
    if (title === "") continue;
    const parts = [];
    if (heat[it.id]) parts.push("热力 " + heat[it.id]);
    if (meta.sub) parts.push(meta.sub);
    parts.push("免费");
    const sub = parts.join(" · ");
    out.push({
      id: host.dramaId(it.id),
      source: host.source,
      sourceId: it.id,
      title: truncate(title, 200),
      name: truncate(title, 200),
      desc: sub,
      intro: sub,
      cover: coverUrlOf(covers[it.id] || ""),
      coverUrl: coverUrlOf(covers[it.id] || ""),
      channelName: siteName,
      episodeCount: 1,
      totalEpisode: 1
    });
  }
  if (out.length > 0) {
    let filled = 0;
    for (let i = 0; i < out.length && filled < 3; i++) {
      if (out[i].cover !== "") continue;
      filled++;
      try {
        const d = fetchHtml("/drama/" + out[i].sourceId + "/");
        const og = metaOf(d.html, "og:image");
        if (og !== "") { out[i].cover = coverUrlOf(og); out[i].coverUrl = coverUrlOf(og); }
      } catch (e) { }
    }
    return out;
  }
  return parseCards(html).map((x) => {
    if (x.cover === "" && covers[x.sourceId]) { x.cover = coverUrlOf(covers[x.sourceId]); x.coverUrl = coverUrlOf(covers[x.sourceId]); }
    return x;
  });
}

function dynamicCats() {
  const cached = cacheGetJson(catsCacheKey);
  if (cached && Array.isArray(cached.cats) && cached.cats.length > 0 &&
      Date.now() - Number(cached.at || 0) < catsTtlMs) {
    return cached.cats;
  }
  const tags = [];
  const seen = new Set();
  const addTag = (slug, name) => {
    if (!/^[a-z0-9][a-z0-9-]{0,40}$/.test(slug) || seen.has(slug)) return;
    seen.add(slug);
    tags.push({ id: "tag-" + slug, name: name || slug, path: "/tag/" + slug + "/" });
  };
  try {
    const got = fetchHtml("/tags/");
    const re = /href="\/tag\/([a-z0-9][a-z0-9-]*)\/"[^>]*>([^<]{1,20})</g;
    let m;
    while ((m = re.exec(got.html)) !== null) addTag(m[1], cleanText(m[2]));
  } catch (error) {
    // 收割失败用兜底表
  }
  for (const pair of FALLBACK_TAGS) addTag(pair[0], pair[1]);
  const cats = CATS.concat(tags);
  cacheSetJson(catsCacheKey, { cats: cats, at: Date.now() }, catsTtlMs);
  return cats;
}

function categoryFor(id) {
  const key = textOf(id).trim();
  if (key === "") return CATS[0];
  for (const cat of CATS) {
    if (cat.id === key || cat.name === key) return cat;
  }
  if (/^tag-[a-z0-9][a-z0-9-]{0,40}$/.test(key)) {
    return { id: key, name: key.slice(4), path: "/tag/" + key.slice(4) + "/" };
  }
  for (const cat of dynamicCats()) {
    if (cat.id === key || cat.name === key) return cat;
  }
  return null;
}

function pickEpisode(task) {
  const ch = task && task.chapter;
  const cands = [];
  if (ch && typeof ch === "object") {
    cands.push(ch.currentEpisode, ch.episodeNumber, ch.number, ch.episode, ch.index, ch.ep, ch.id, ch.chapterId, ch.pageUrl, ch.name, ch.title);
  } else if (ch !== undefined && ch !== null) {
    cands.push(ch);
  }
  if (task && typeof task === "object") {
    cands.push(task.chapterId, task.episode, task.ep, task.episodeNumber, task.index, task.pageUrl);
  }
  for (const v of cands) {
    if (v === undefined || v === null || v === "" || typeof v === "object") continue;
    const str = String(v);
    let m = /#\s*(\d{1,4})\s*$/.exec(str);
    if (m) return Number(m[1]);
    m = /第\s*(\d{1,4})\s*集/.exec(str);
    if (m) return Number(m[1]);
    m = /\/video\/\d+\/(\d{1,4})\/?/.exec(str);
    if (m) return Number(m[1]);
    m = /^(\d{1,4})$/.exec(str);
    if (m) return Number(m[1]);
  }
  return 1;
}

function probeManifest(url, base) {
  const isHls = /\.m3u8(\?|$)/i.test(url);
  try {
    const h = { "User-Agent": userAgent, Referer: base + "/" };
    if (!isHls) h.Range = "bytes=0-0";
    const res = host.fetch({ method: "GET", url: url, headers: h, timeoutMs: 14000, direct: true, followRedirects: true });
    if (!res) return { ok: false, code: 0 };
    if (!isHls) return { ok: res.status === 200 || res.status === 206, code: res.status };
    if (res.status !== 200) return { ok: false, code: res.status };
    const body = textOf(res.body);
    return { ok: body.indexOf("#EXTM3U") >= 0 || body.indexOf("#EXTINF") >= 0, code: res.status };
  } catch (error) {
    return { ok: false, code: 0 };
  }
}

function metaOf(html, prop) {
  const re = new RegExp('<meta[^>]+(?:property|name)="' + prop + '"[^>]+content="([^"]*)"', "i");
  const m = re.exec(html);
  return m ? decodeEntities(m[1]) : "";
}

function requestPlayback(base, id, want) {
  const referer = base + "/video/" + id + "/" + (want > 1 ? want + "/" : "");
  const res = rawFetch(base + "/api/videos/" + id + "/episodes/" + want + "/playback", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: base },
    body: "{}",
    referer: referer,
    timeoutMs: 18000,
    accept: "application/json, text/plain, */*"
  });
  if (!res || typeof res.body !== "string") {
    const e = new Error("黄桃短剧 播放接口无响应");
    e.network = true;
    throw e;
  }
  if (res.status !== 200) {
    if (res.status === 404) throw new Error("黄桃短剧 没有这一集");
    if (res.status === 403) throw new Error("黄桃短剧 这一集需要登录或权限");
    const e = new Error("黄桃短剧 播放接口异常（HTTP " + res.status + "）");
    e.network = res.status >= 500;
    throw e;
  }
  let j = null;
  try { j = JSON.parse(res.body); } catch (error) { j = null; }
  if (!j || typeof j !== "object") throw new Error("黄桃短剧 播放数据解析失败");
  const d = j.data || {};
  const streams = d.streams || {};
  return {
    url: textOf(streams.main || d.src || streams.preview || ""),
    videoKey: textOf(d.videoKey || "")
  };
}


// 2.0.2 封面修复：封面 pic.hfdqcn.cn 已变 AES 加密字节，按小果2.0.7契约 api2 + capabilities 声明
// coverDecrypt，宿主调用 JS 导出的 coverDecrypt(address) 取 AES-CBC 规则后自行解密；明文/未知地址返回 null。
function coverDecrypt(address) {
  const text = typeof address === "string" ? address.trim() : "";
  if (text === "") return null;
  const normalized = text.startsWith("//") ? "https:" + text : text;
  if (!/^https?:\/\//i.test(normalized)) return null;
  if (normalized.toLowerCase().indexOf("hfdqcn.cn") === -1) return null;
  return {
    type: "aes-cbc",
    key: "66356439363564663735333336323730",
    iv: "39376236303339346162633266626531",
    padding: "pkcs7"
  };
}

module.exports = {
  coverDecrypt: coverDecrypt,
  categories() {
    return dynamicCats().map((c) => ({ id: c.id, name: c.name }));
  },

  validCategory(id) {
    return !!categoryFor(textOf(id).trim());
  },

  // 当前实际使用与已发现的线路，便于排查线路变化
  lines() {
    return {
      current: currentBase(),
      all: collectLines(false).slice(0, 40),
      fastest: lastTimings.slice(0, 8).map((t) => ({ url: t.url, ms: t.ms }))
    };
  },

  catalogPage(page, category) {
    const current = assertPage(page);
    const cat = categoryFor(category);
    if (!cat) throw new Error("黄桃短剧 分类无效");
    if (cat.kind === "flat" && current > 1) return { items: [], hasMore: false };
    let path = cat.path;
    if (current > 1) path = path.replace(/\/+$/, "") + "/" + current + "/";
    const got = fetchHtml(path);
    const items = cat.kind === "rank" ? parseRank(got.html) : parseCards(got.html);
    if (items.length === 0) {
      if (current > 1) return { items: [], hasMore: false };
      throw new Error("黄桃短剧 这一页没有内容");
    }
    const statusM = /第\s*(\d+)\s*\/\s*(\d+)\s*页/.exec(got.html);
    const totalPages = statusM ? Number(statusM[2]) : 0;
    return {
      items: items,
      hasMore: cat.kind === "flat" ? false : (totalPages > 0 ? current < totalPages : items.length >= 20)
    };
  },

  search(page, query) {
    const current = assertPage(page);
    const q = cleanText(query);
    if (q === "" || Array.from(q).length > 60) throw new Error("黄桃短剧 搜索词无效");
    const path = "/search/?q=" + encodeURIComponent(q) + (current > 1 ? "&page=" + current : "");
    const got = fetchHtml(path);
    const items = parseCards(got.html);
    if (items.length === 0) {
      if (current > 1) return { items: [], hasMore: false };
      throw new Error("黄桃短剧 没有搜到内容");
    }
    return { items: items, hasMore: items.length >= 20 };
  },

  detail(sourceId) {
    const id = assertId(sourceId);
    const got = fetchHtml("/drama/" + id + "/");
    const html = got.html;
    let title = metaOf(html, "og:title") || metaOf(html, "title");
    if (title === "") {
      const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);
      title = cleanText(h1 ? h1[1] : "");
    }
    title = cleanText(title)
      .replace(/\s*-\s*黄桃短剧\s*$/, "")
      .replace(/(_[^_]*)*_黄桃短剧\s*$/, "")
      .replace(/全集在线观看.*$/, "")
      .replace(/\|.*$/, "")
      .trim();
    if (title === "") throw new Error("黄桃短剧 详情解析失败");
    const cover = coverUrlOf(metaOf(html, "og:image") || ((/data-src="(https:\/\/[^"]+)"/.exec(html) || [])[1] || ""));
    const intro = cleanText(metaOf(html, "og:description") || metaOf(html, "description"));

    let count = Number((/共\s*(\d{1,4})\s*集/.exec(html) || [])[1] || 0);
    const tags = [];
    const kw = metaOf(html, "keywords");
    if (kw !== "") {
      const parts = kw.split(",").map((s) => cleanText(s)).filter((s) => s !== "");
      for (const part of parts) {
        if (tags.length >= 8) break;
        if (part !== siteName && part !== title) tags.push(part);
      }
    }
    if (count === 0) {
      try {
        const vg = fetchHtml("/video/" + id + "/");
        const tm = /data-total="(\d{1,4})"/.exec(vg.html);
        if (tm) count = Number(tm[1]);
      } catch (error) { count = 0; }
    }
    if (count === 0) count = 1;
    if (count > 500) count = 500;

    const descParts = [];
    if (tags.length) descParts.push(tags.slice(0, 3).join(" "));
    descParts.push(count + " 集");
    descParts.push("全站免费 · 无需会员");
    const chapters = [];
    for (let n = 1; n <= count; n++) {
      chapters.push({
        id: host.chapterId(String(id), n),
        source: host.source,
        title: "第 " + n + " 集",
        name: "第 " + n + " 集",
        currentEpisode: n,
        episodeNumber: n,
        index: n,
        pageUrl: got.base + "/video/" + id + "/" + (n > 1 ? n + "/" : "")
      });
    }
    return {
      drama: {
        id: host.dramaId(String(id)),
        source: host.source,
        sourceId: String(id),
        title: truncate(title, 200),
        name: truncate(title, 200),
        desc: descParts.join(" · "),
        intro: intro || descParts.join(" · "),
        cover: textOf(cover),
        coverUrl: textOf(cover),
        channelName: siteName,
        episodeCount: chapters.length,
        totalEpisode: chapters.length,
        tags: tags
      },
      chapters: chapters
    };
  },

  resolveMedia(task) {
    const dramaId = textOf(task && task.dramaId).trim();
    const sep = dramaId.indexOf(":");
    const id = assertId(sep < 0 ? "" : dramaId.slice(sep + 1));
    const want = Math.max(1, Math.min(pickEpisode(task), 500));
    let base = currentBase();
    let got = null;
    try {
      got = requestPlayback(base, id, want);
    } catch (error) {
      if (!error.network) throw error;
      dropBase();
      base = currentBase();
      got = requestPlayback(base, id, want);
    }
    let url = got.url;
    if (url === "") throw new Error("黄桃短剧 这一集还没有播放资源");
    const headers = { Referer: base + "/", "User-Agent": userAgent };
    if (got.videoKey) headers["X-Video-Key"] = got.videoKey;
    if (/\.(m3u8|mp4)(\?|$)/i.test(url)) {
      let pr = probeManifest(url, base);
      if (!pr.ok && (pr.code === 403 || pr.code === 429 || pr.code === 0)) {
        // 换一条线路重新取签名再试一次
        dropBase();
        const base2 = currentBase();
        try {
          const alt = requestPlayback(base2, id, want);
          if (alt.url !== "" && alt.url !== url) {
            const pr2 = probeManifest(alt.url, base2);
            if (pr2.ok) {
              url = alt.url;
              base = base2;
              pr = pr2;
              headers.Referer = base + "/";
              if (alt.videoKey) headers["X-Video-Key"] = alt.videoKey;
            }
          }
        } catch (error) { }
      }
      if (!pr.ok) {
        if (pr.code === 403 || pr.code === 429) throw new Error("黄桃短剧 取流被 CDN 限流，请稍后再试");
        if (pr.code === 404) throw new Error("黄桃短剧 该集源文件缺失（原站文件已失效）");
        throw new Error("黄桃短剧 取流失败（清单无响应）");
      }
    }
    const cid = host.chapterId(String(id), want);
    const kind = /\.m3u8(\?|$)/i.test(url) ? "hls" : "mp4";
    return host.prepareWebMedia({
      id: cid,
      episode: want,
      url: url,
      referer: base + "/",
      kind: kind,
      headers: headers,
      variants: [{ id: cid, url: url, referer: base + "/", kind: kind, quality: 0 }]
    }, siteName);
  }
};
