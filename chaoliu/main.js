// 潮流AV 模块 · 原作者 TNJKL · 1.0.9
const SITES = [
  "https://mjv011.com",
  "https://mjv001.com",
  "https://mjv012.com",
  "https://mjv009.com",
  "https://mjv002.com",
  "https://mjv013.com",
  "https://mjv010.com",
  "https://mjv003.com",
  "https://mjv004.com",
  "https://mjv005.com",
  "https://mjv006.com",
  "https://mjv007.com",
  "https://mjv008.com",
  "https://mjv014.com",
  "https://mjv015.com",
];

const CATS = [
  { id: "chinese" },
  { id: "censored" },
  { id: "uncensored" },
  { id: "reducing-mosaic" },
  { id: "amateurjav" },
  { id: "dt" },
  { id: "animation" },
  { id: "CensoredAnimation" },
  { id: "UncensoredAnimation" },
  { id: "tdAnimation" },
];

const GATE_PATHS = [
  "/zh/chinese_IamOverEighteenYearsOld/19/index.html",
  "/zh/chinese_IamOverEighteenYearsOld/19/",
  "/zh/censored_IamOverEighteenYearsOld/19/index.html",
];

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36";

function loadState() {
  let st = {};
  try {
    st = JSON.parse(host.loadState("session") || "{}") || {};
  } catch (e) {
    st = {};
  }
  return {
    site: st.site || SITES[0],
    cookie: st.cookie || "YES_Eighteen=IamOverEighteenYearsOld",
    siteIdx: Number(st.siteIdx) || 0,
    gateIdx: Number(st.gateIdx) || 0,
  };
}

function saveState(st) {
  try {
    host.saveState(
      "session",
      JSON.stringify({
        site: st.site,
        cookie: st.cookie,
        siteIdx: st.siteIdx,
        gateIdx: st.gateIdx,
      })
    );
  } catch (e) {}
}

function switchSite(st) {
  st.siteIdx = (st.siteIdx + 1) % SITES.length;
  st.site = SITES[st.siteIdx];
  st.gateIdx = 0;
  saveState(st);
}

function jarMerge(st, raw) {
  if (!raw) return;
  const lines = Array.isArray(raw) ? raw : String(raw).split(/,(?=\s*[A-Za-z0-9_\-]+=)/);
  const jar = {};
  String(st.cookie || "")
    .split(";")
    .forEach((kv) => {
      const i = kv.indexOf("=");
      if (i > 0) jar[kv.slice(0, i).trim()] = kv.slice(i + 1).trim();
    });
  for (let i = 0; i < lines.length; i++) {
    const m = String(lines[i]).match(/^\s*([A-Za-z0-9_\-]+)=([^;]*)/);
    if (m) jar[m[1]] = m[2];
  }
  if (!jar.YES_Eighteen) jar.YES_Eighteen = "IamOverEighteenYearsOld";
  st.cookie = Object.keys(jar)
    .map((k) => k + "=" + jar[k])
    .join("; ");
}

function isAgeGate(body) {
  const s = String(body || "");
  if (!s) return false;
  if (s.indexOf("scale_content") >= 0) return true;
  if (s.length < 8000 && (s.indexOf("IamOverEighteenYearsOld") >= 0 || s.indexOf("Eighteen_declaration") >= 0)) {
    return true;
  }
  return false;
}

function looksOffsite(body) {
  const s = String(body || "");
  if (!s || s.length < 400) return false;
  if (isAgeGate(s)) return false;
  const hasSite =
    s.indexOf("_content/") >= 0 ||
    s.indexOf("_list/") >= 0 ||
    s.indexOf("mvarr") >= 0 ||
    s.indexOf("application/ld+json") >= 0 ||
    /class=['"]post/i.test(s) ||
    s.indexOf("chinese_list") >= 0 ||
    s.indexOf("fc_search") >= 0 ||
    s.indexOf("play.php") >= 0 ||
    s.indexOf("numresolution") >= 0 ||
    s.indexOf("jfun_show") >= 0;
  if (hasSite) return false;
  const adHeavy =
    /mavrtracktor|popads|popcash|exoclick|juicyads|propellerads|adsterra|clickadu/i.test(s) ||
    (/window\.location\s*=\s*['"]https?:\/\//i.test(s) && s.length < 3000) ||
    (/<meta[^>]+http-equiv=['"]refresh['"]/i.test(s) && s.length < 3000);
  return adHeavy;
}

function passGate(st, gateBody) {
  const s = String(gateBody || "");
  const links = [];
  const re = /window\.location\s*=\s*['"]([^'"]+)['"]/g;
  let m;
  while ((m = re.exec(s))) {
    let path = m[1];
    if (!/IamOverEighteenYearsOld/i.test(path)) continue;
    const hm = path.match(/^https?:\/\/[^/]+(\/.*)$/i);
    if (hm) path = hm[1];
    if (path.charAt(0) === "/") links.push(path);
  }
  const list = links.concat(GATE_PATHS);
  const max = Math.min(list.length, 2);
  for (let i = 0; i < max; i++) {
    const path = list[(st.gateIdx + i) % list.length];
    st.gateIdx++;
    try {
      const res = host.fetch({
        url: st.site + path,
        method: "GET",
        headers: baseHeaders(st, st.site + "/"),
        timeoutMs: 10000,
        anyStatus: true,
        followRedirects: true,
      });
      if (res && res.headers) jarMerge(st, res.headers["set-cookie"] || res.headers["Set-Cookie"] || "");
      const body = String((res && res.body) || "");
      if (body && !isAgeGate(body) && !looksOffsite(body)) {
        saveState(st);
        return true;
      }
    } catch (e) {}
  }
  saveState(st);
  return false;
}

function baseHeaders(st, referer) {
  return {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en-US;q=0.8,en;q=0.7",
    "Cache-Control": "no-cache",
    Pragma: "no-cache",
    "Upgrade-Insecure-Requests": "1",
    Referer: referer || st.site + "/",
    Cookie: st.cookie || "YES_Eighteen=IamOverEighteenYearsOld",
  };
}

function stripTags(s) {
  return String(s == null ? "" : s)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function unesc(s) {
  return stripTags(
    String(s == null ? "" : s)
      .replace(/&amp;?/g, "&")
      .replace(/&lt;?/g, "<")
      .replace(/&gt;?/g, ">")
      .replace(/&quot;?/g, '"')
      .replace(/&#0?39;?/g, "'")
      .replace(/&nbsp;?/g, " ")
  );
}

function abs(st, u) {
  const s = String(u == null ? "" : u).trim();
  if (!s) return "";
  if (s.startsWith("//")) return "https:" + s;
  if (/^https?:/i.test(s)) return s;
  if (s.startsWith("/")) return st.site + s;
  return st.site + "/" + s;
}

function relPath(path) {
  if (!path) return "/";
  if (/^https?:/i.test(path)) {
    try {
      const u = host.parseUrl(path);
      return (u && u.path) || "/";
    } catch (e) {
      return "/";
    }
  }
  return path.charAt(0) === "/" ? path : "/" + path;
}

function getHtml(st, path, referer, maxRetries) {
  const MAX = Math.max(0, Number(maxRetries));
  let lastMsg = "";
  for (let n = 0; n <= MAX; n++) {
    if (n > 0) switchSite(st);
    const tryPath = relPath(path);
    const url = st.site + tryPath;
    let res;
    try {
      res = host.fetch({
        url: url,
        method: "GET",
        headers: baseHeaders(st, referer || st.site + "/"),
        timeoutMs: 12000,
        anyStatus: true,
        followRedirects: true,
        limit: 6 * 1024 * 1024,
      });
      if (res && res.headers) jarMerge(st, res.headers["set-cookie"] || res.headers["Set-Cookie"] || "");
    } catch (e) {
      lastMsg = String((e && e.message) || e);
      continue;
    }
    const body = String((res && res.body) || "");
    if (!res) {
      lastMsg = "无响应";
      continue;
    }
    if (res.blocked) {
      lastMsg = "拦截页";
      continue;
    }
    if (res.status === 404) throw new Error("页面不存在（可能已下架）");
    if (res.status === 403 || res.status === 503 || res.status === 429) {
      lastMsg = "HTTP " + res.status;
      continue;
    }
    if (res.status >= 400) {
      lastMsg = "HTTP " + res.status;
      continue;
    }
    if (!body) {
      lastMsg = "内容为空";
      continue;
    }
    if (isAgeGate(body)) {
      passGate(st, body);
      lastMsg = "年龄门";
      try {
        res = host.fetch({
          url: st.site + tryPath,
          method: "GET",
          headers: baseHeaders(st, referer || st.site + "/"),
          timeoutMs: 12000,
          anyStatus: true,
          followRedirects: true,
          limit: 6 * 1024 * 1024,
        });
        if (res && res.headers) jarMerge(st, res.headers["set-cookie"] || res.headers["Set-Cookie"] || "");
        const body2 = String((res && res.body) || "");
        if (body2 && !res.blocked && !isAgeGate(body2) && !looksOffsite(body2) && res.status === 200) {
          saveState(st);
          return body2;
        }
      } catch (e) {}
      continue;
    }
    if (looksOffsite(body)) {
      lastMsg = "广告跳板";
      continue;
    }
    saveState(st);
    return body;
  }
  throw new Error("连不上潮流AV" + (lastMsg ? "（" + lastMsg + "）" : ""));
}

function listUrl(type, page) {
  return "/zh/" + type + "_list/all/" + (page > 1 ? page : 1) + ".html";
}

function parseList(st, html) {
  const s = String(html || "");
  const out = [];
  const seen = {};
  const parts = s.split(/<div\s+class=['"]post/i);
  for (let i = 1; i < parts.length; i++) {
    const seg = parts[i].slice(0, 2600);
    let hm = seg.match(
      /href=["'](?:https?:)?\/\/[^"']*?\/zh\/([A-Za-z0-9\-]+)_content\/(\d+)\/([^"'\/?#]+?)\.html/i
    );
    if (!hm) hm = seg.match(/href=["']\/?zh\/([A-Za-z0-9\-]+)_content\/(\d+)\/([^"'\/?#]+?)\.html/i);
    if (!hm) continue;
    const id = hm[1] + "_content/" + hm[2] + "/" + hm[3];
    if (seen[id]) continue;
    seen[id] = 1;
    let title = "";
    let tm = seg.match(/<h3[^>]*>[\s\S]{0,200}?<a[^>]*>([\s\S]{1,400}?)<\/a>/i);
    if (!tm) tm = seg.match(/<h3[^>]*>([\s\S]{1,400}?)<\/h3>/i);
    if (tm) title = unesc(tm[1]);
    if (!title) title = hm[3].replace(/-/g, " ");
    let cover = "";
    const imgTag = seg.match(/<img[^>]*>/i);
    if (imgTag) {
      const cm = imgTag[0].match(/(?:data-original|data-src|src)=['"]([^'"]+)['"]/i);
      if (cm) cover = abs(st, cm[1]);
    }
    out.push({
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      channelName: "潮流AV",
      totalEpisode: 1,
      episodeCount: 1,
    });
  }
  return out;
}

function lastPage(html, prefix) {
  let max = 1;
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(escaped + "/(\\d+)\\.html", "gi");
  let m;
  while ((m = re.exec(String(html || "")))) {
    const n = Number(m[1]);
    if (n > max) max = n;
  }
  return max;
}

function ldInfo(html) {
  const m = String(html || "").match(
    /<script[^>]*type=['"]application\/ld\+json['"][^>]*>([\s\S]*?)<\/script>/i
  );
  if (!m) return {};
  try {
    const data = JSON.parse(m[1]);
    if (Array.isArray(data)) {
      for (let i = 0; i < data.length; i++) {
        if (data[i] && data[i].name) return data[i];
      }
      return data[0] || {};
    }
    return data || {};
  } catch (e) {
    return {};
  }
}

function metaField(html, label) {
  const re = new RegExp(
    label + "[\\s\\S]{0,80}?<[^>]+>([^<]{1,80})<\\/a>|" + label + "[\\s\\S]{0,40}?[:：]\\s*([^<\\n]{1,80})",
    "i"
  );
  const m = String(html || "").match(re);
  return m ? unesc(m[1] || m[2] || "") : "";
}

function parseConsts(html) {
  const s = String(html || "");
  const out = { key: "0123456789abcdef", iv: "0123456789abcdef", base: 11, xor: 18 };
  const keyM =
    s.match(/argdeqweqweqwe\s*=\s*['"]([0-9a-f]{16})['"]/i) ||
    s.match(/hdddedd252\s*=\s*['"]([0-9a-f]{16})['"]/i);
  const ivM =
    s.match(/hdddedg252\s*=\s*['"]([0-9a-f]{16})['"]/i) ||
    s.match(/argdeqweqweqww\s*=\s*['"]([0-9a-f]{16})['"]/i);
  const baseM = s.match(/hcdeedg252\s*=\s*(\d+)/i);
  const xorM = s.match(/hadeedg252\s*=\s*(\d+)/i);
  if (keyM) out.key = keyM[1];
  if (ivM) out.iv = ivM[1];
  if (baseM) out.base = Number(baseM[1]);
  if (xorM) out.xor = Number(xorM[1]);
  if (out.base > 25) out.base = out.base % 25;
  if (out.base < 2) out.base = 11;
  return out;
}

// 增强版：兼容数组/对象写法，过滤空数组，提取最长密文
function parseMvarr(html) {
  const s = String(html || "");
  const out = [];
  const seen = {};

  // 数组形式 mvarr['10_1'] = [ ... '密文' ... ]
  const reArr = /mvarr\[(['"]?)([\w.]+)\1\]\s*=\s*\[([\s\S]*?)\];/g;
  let m;
  while ((m = reArr.exec(s))) {
    const key = m[2];
    if (seen[key]) continue;
    const body = (m[3] || "").trim();
    if (!body) continue;
    let enc = "";
    const sr = /['"]([0-9A-Za-z+/=]{16,})['"]/g;
    let sm;
    while ((sm = sr.exec(body))) {
      if (/^[0-9A-Za-z]+$/.test(sm[1]) && sm[1].length >= 20) {
        if (!enc || sm[1].length > enc.length) enc = sm[1];
      }
    }
    if (!enc) continue;
    seen[key] = 1;
    let res = 720;
    if (/1080/.test(key) || /1080/.test(body)) res = 1080;
    else if (/480/.test(key)) res = 480;
    out.push({ key: key, enc: enc, res: res });
  }

  // 对象形式
  const reObj = /mvarr\[(['"]?)([\w.]+)\1\]\s*=\s*\{([\s\S]*?)\};/g;
  while ((m = reObj.exec(s))) {
    const key = m[2];
    if (seen[key]) continue;
    const body = m[3] || "";
    let enc = "";
    const sr = /['"]([0-9A-Za-z+/=]{16,})['"]/g;
    let sm;
    while ((sm = sr.exec(body))) {
      if (/^[0-9A-Za-z]+$/.test(sm[1]) && sm[1].length >= 20) {
        enc = sm[1];
        break;
      }
    }
    if (!enc) continue;
    seen[key] = 1;
    const resM = body.match(/numresolution=(\d+)/);
    out.push({ key: key, enc: enc, res: resM ? Number(resM[1]) : 1080 });
  }
  return out;
}

// 从页面画质按钮推断有几条线路（仅用于展示，无密文仍不可播）
function parseQualityHints(html) {
  const s = String(html || "");
  const out = [];
  const seen = {};
  // jfun_show_vfcz_1080p / jfun_show_mvinnerHTML('10_1')
  const re = /jfun_show_vfcz_(\d+)p\s*\(\)\s*\{[^}]*jfun_show_mvinnerHTML\(\s*['"]([\w.]+)['"]\s*\)/gi;
  let m;
  while ((m = re.exec(s))) {
    const res = Number(m[1]);
    const key = m[2];
    if (seen[key]) continue;
    seen[key] = 1;
    out.push({ key: key, res: res, enc: "" });
  }
  out.sort((a, b) => b.res - a.res);
  return out;
}

function decrypto(enc, base, xor) {
  base = 25 >= base ? base : base % 25;
  if (base < 2) base = 11;
  const sep = String.fromCharCode(base + 97);
  const parts = String(enc).split(sep);
  let out = "";
  for (let i = 0; i < parts.length; i++) {
    const v = parseInt(parts[i], base);
    if (!isFinite(v)) return "";
    const ch = (v ^ xor) & 0xff;
    if (ch < 32 || ch > 126) return "";
    out += String.fromCharCode(ch);
  }
  return out;
}

function decodePlayId(enc, consts) {
  const candidates = [];
  const primary = decrypto(enc, consts.base, consts.xor);
  if (primary && /^[A-Za-z0-9+/]+={0,2}$/.test(primary)) candidates.push(primary);
  for (let base = 2; base <= 25; base++) {
    for (let xor = 0; xor <= 32; xor++) {
      const t = decrypto(enc, base, xor);
      if (t && t.length >= 16 && /^[A-Za-z0-9+/]+={0,2}$/.test(t) && candidates.indexOf(t) < 0) {
        candidates.push(t);
        if (candidates.length >= 12) break;
      }
    }
    if (candidates.length >= 12) break;
  }
  const keyBytes = host.utf8Encode(consts.key);
  const ivBytes = host.utf8Encode(consts.iv);
  for (let i = 0; i < candidates.length; i++) {
    try {
      const raw = host.base64Decode(candidates[i]);
      let dec = host.aesCbcDecrypt(keyBytes, ivBytes, raw);
      const arr = Array.from(dec);
      if (arr.length) {
        const pad = arr[arr.length - 1];
        if (pad > 0 && pad <= 16 && pad <= arr.length) arr.length -= pad;
      }
      const plain = host.utf8Decode(new Uint8Array(arr));
      const id = String(plain || "").replace(/[^A-Za-z0-9\-_.]/g, "");
      if (id.length >= 12) return id;
    } catch (e) {}
  }
  throw new Error("播放地址解密失败");
}

function parseSources(st, html) {
  const s = String(html || "");
  const out = [];
  const seen = {};
  const re =
    /src:\s*['"]([^'"]+?\.(?:m3u8|mp4)[^'"]*)['"]\s*(?:,\s*type:\s*['"][^'"]*['"]\s*)?(?:,\s*size:\s*(\d+))?/gi;
  let m;
  while ((m = re.exec(s))) {
    if (seen[m[1]]) continue;
    seen[m[1]] = 1;
    out.push({ url: abs(st, m[1]), size: m[2] ? Number(m[2]) : 0 });
  }
  if (!out.length) {
    const re2 = /(https?:\/\/[^'"\s<>]+?\.(?:m3u8|mp4)[^'"\s<>]*)/gi;
    while ((m = re2.exec(s))) {
      if (seen[m[1]]) continue;
      seen[m[1]] = 1;
      out.push({ url: m[1], size: 0 });
    }
  }
  return out;
}

function sourceIdFromTask(task) {
  const prefix = host.source + ":";
  let id = "";
  if (task && task.dramaId && String(task.dramaId).indexOf(prefix) === 0) {
    id = String(task.dramaId).slice(prefix.length).trim();
  }
  if (!id && task && task.chapter && task.chapter.videoUrl) {
    const vu = String(task.chapter.videoUrl);
    const bar = vu.indexOf("|");
    id = bar > 0 ? vu.slice(0, bar) : vu;
  }
  return String(id || "")
    .replace(/^\/+|\/+$/g, "")
    .replace(/\.html$/, "");
}

function lineKeyFromTask(task) {
  if (task && task.chapter && task.chapter.videoUrl) {
    const vu = String(task.chapter.videoUrl);
    const bar = vu.indexOf("|");
    if (bar > 0) return vu.slice(bar + 1);
  }
  return "";
}

function validCategory(category) {
  if (!category || category === "" || category === "home" || category === "all") return true;
  return CATS.some((c) => c.id === category);
}

function categoryNames(html) {
  const names = {};
  const re =
    /<a[^>]+href=["'][^"']*?\/zh\/([A-Za-z0-9\-]+)_random\/all\/index\.html["'][^>]*>([\s\S]{0,120}?)<\/a>/gi;
  let m;
  while ((m = re.exec(String(html || "")))) {
    const id = m[1];
    if (names[id]) continue;
    const text = unesc(m[2]).split(/[,，、]/)[0].trim();
    if (text) names[id] = text;
  }
  return names;
}

function categories(force) {
  if (!force) {
    try {
      const cached = JSON.parse(host.cacheGet("categories") || "null");
      if (Array.isArray(cached) && cached.length) return cached;
    } catch (e) {}
  }
  let names = {};
  try {
    const st = loadState();
    names = categoryNames(getHtml(st, listUrl("chinese", 1), st.site + "/", 1));
  } catch (e) {
    names = {};
  }
  const items = CATS.map((c) => ({ id: c.id, name: names[c.id] || c.id }));
  try {
    host.cacheSet("categories", JSON.stringify(items), 12 * 60 * 60 * 1000);
  } catch (e) {}
  return items;
}

// Filter framework: the app asks filters(category) for the groups a module
// offers and passes the user's picks back as catalogPage's third argument,
// an object mapping group id -> chosen option id ("" or missing = default).
// The site exposes no sort dimension on its list pages (only _list/all),
// but each type has a genre taxonomy at /zh/<type>_categorylist/list/
// linking to /zh/<type>_category/<num>/<name>/<page>.html (verified live
// 2026-11-25 on mjv001.com: ~400 genres for chinese, genre pages paginate
// and contain the same _content cards parseList already reads). Options
// are scraped live per type and cached; any failure degrades to no group.
// Older app versions call catalogPage with two arguments; the module then
// behaves exactly as unfiltered.
function genrePick(filters) {
  if (!filters || typeof filters !== "object") return "";
  const value = filters.genre;
  if (value === undefined || value === null) return "";
  const text = String(value).trim();
  const slash = text.indexOf("/");
  if (slash <= 0) return "";
  const num = text.slice(0, slash);
  const name = text.slice(slash + 1).trim();
  if (!/^\d{1,6}$/.test(num) || !name || name.length > 80 || /[\x00-\x1f?#]/.test(name)) return "";
  return num + "/" + name;
}

function scrapeGenres(st, type) {
  const html = getHtml(st, "/zh/" + type + "_categorylist/list/index.html", st.site + "/", 1);
  const options = [{ id: "", name: "全部" }];
  const seen = {};
  const re = new RegExp(
    "<a[^>]+href=[\"'][^\"']*?/zh/" + type + "_category/(\\d+)/[^\"']*?/\\d+\\.html[\"'][^>]*>([\\s\\S]{0,120}?)</a>",
    "gi"
  );
  let m;
  while ((m = re.exec(String(html || "")))) {
    const num = m[1];
    if (seen[num]) continue;
    const name = unesc(m[2]).split(/[,，、]/)[0].trim();
    if (!name) continue;
    // Rebuild the option id from the href itself so names containing "/"
    // or parentheses survive exactly as the site links them.
    const hrefM = m[0].match(new RegExp("/zh/" + type + "_category/(\\d+/.+?)/\\d+\\.html", "i"));
    if (!hrefM) continue;
    let rawName = hrefM[1].slice(num.length + 1);
    try { rawName = decodeURIComponent(rawName); } catch (e) {}
    if (!rawName || /[\x00-\x1f?#]/.test(rawName)) continue;
    seen[num] = 1;
    options.push({ id: num + "/" + rawName, name: name });
    if (options.length > 600) break;
  }
  return options.length > 1 ? [{ id: "genre", name: "類別", options: options }] : [];
}

function filters(category) {
  let type = String(category || "chinese").trim();
  if (!validCategory(type) || type === "home" || type === "all") type = "chinese";
  const cacheKey = "filters-" + type;
  try {
    const cached = JSON.parse(host.cacheGet(cacheKey) || "null");
    if (Array.isArray(cached)) return cached;
  } catch (e) {}
  let groups = [];
  try {
    const st = loadState();
    groups = scrapeGenres(st, type);
  } catch (e) {
    groups = [];
  }
  try {
    host.cacheSet(cacheKey, JSON.stringify(groups), 12 * 60 * 60 * 1000);
  } catch (e) {}
  return groups;
}

function catalogPage(page, category, filters) {
  const st = loadState();
  page = Math.max(1, Number(page) || 1);
  let type = String(category || "chinese").trim();
  if (!validCategory(type) || type === "home" || type === "all") type = "chinese";
  const genre = genrePick(filters);
  if (genre) {
    const path = "/zh/" + type + "_category/" + genre + "/" + page + ".html";
    const html = getHtml(st, path, st.site + "/", 1);
    const items = parseList(st, html);
    const max = lastPage(html, "_category/" + genre);
    return {
      items: items,
      page: page,
      hasMore: page < max,
      totalPage: max,
    };
  }
  const html = getHtml(st, listUrl(type, page), st.site + "/", 1);
  const items = parseList(st, html);
  const max = lastPage(html, "_list/all");
  return {
    items: items,
    page: page,
    hasMore: page < max,
    totalPage: max,
  };
}

function search(page, query) {
  const st = loadState();
  page = Math.max(1, Number(page) || 1);
  const q = String(query || "").trim();
  if (!q) return { items: [], page: 1, hasMore: false };
  const encoded = encodeURIComponent(q).replace(/%20/g, "+");
  const path = "/zh/fc_search/all/" + encoded + "/" + page + ".html";
  const html = getHtml(st, path, st.site + "/", 1);
  const items = parseList(st, html);
  rememberSuggestTitles(items);
  const max = lastPage(html, "fc_search/all/" + encoded);
  return {
    items: items,
    page: page,
    hasMore: page < max,
    totalPage: max,
  };
}

function detail(sourceId) {
  const st = loadState();
  const path = String(sourceId || "")
    .replace(/^\/+|\/+$/g, "")
    .replace(/\.html$/, "");
  if (!path) throw new Error("缺少影片 id");
  const pageUrl = st.site + "/zh/" + path + ".html";
  const html = getHtml(st, "/zh/" + path + ".html", st.site + "/", 1);
  const ld = ldInfo(html);
  let title = unesc(ld.name || "");
  if (!title) {
    const h1 = html.match(/<h1[^>]*>([\s\S]{1,300}?)<\/h1>/i);
    title = unesc(h1 ? h1[1] : path.split("/").pop());
  }
  const cover = abs(st, ld.thumbnailUrl || "");
  const code = metaField(html, "番號") || "";
  const descLines = [];
  if (ld.description) descLines.push(unesc(ld.description));
  const maker = metaField(html, "發行商");
  const studio = metaField(html, "製作商");
  if (maker && maker !== "未知") descLines.push("發行商：" + maker);
  if (studio && studio !== "未知") descLines.push("製作商：" + studio);

  // 单部作品只显示 1 集。1080P/720P 是同一内容的不同画质，不能拆成两集。
  const lines = parseMvarr(html);
  const hasSource = lines.some(function (l) {
    return l && l.enc;
  });
  const hints = parseQualityHints(html);

  if (!hasSource) {
    if (hints.length > 0) {
      descLines.unshift(
        "站方页面有画质按钮（" +
          hints.map((h) => h.res + "P").join("/") +
          "），但未下发播放密文（mvarr 为空），当前无法在线播放。"
      );
    } else {
      descLines.unshift("站方未下发播放密文，当前无法在线播放。");
    }
  }

  const chapters = [
    {
      id: host.chapterId(path, "1"),
      source: host.source,
      // Plain-number episode titles only (user rule 2026-12-03): a single
      // movie chapter is "1".
      title: "1",
      name: "正片",
      currentEpisode: 1,
      episode: 1,
      // 不按画质拆集；取流时在 resolveMedia 里自动选最高画质
      videoUrl: path + "|" + (hasSource ? "auto" : "nosource"),
      referer: pageUrl,
      pageUrl: pageUrl,
    },
  ];

  const drama = {
    id: host.dramaId(path),
    source: host.source,
    sourceId: path,
    title: title,
    name: title,
    cover: cover,
    coverUrl: cover,
    intro: descLines.join("\n"),
    desc: descLines.join("\n"),
    remark: code,
    channelName: "潮流AV",
    totalEpisode: 1,
    episodeCount: 1,
  };
  // Cast （演員陣容， detail 合約可選欄 cast）: the 女優 block holds one
  // <div class='actor-right-images-part'> per actress with a DMM
  // portrait <img src> and the name in <p><a ...>name</a></p>
  // (verified live on mjv011.com 2026-12-04). DMM's nowprinting.gif
  // placeholder is dropped. Videos without the block add nothing.
  const cast = [];
  const castSeen = {};
  const castPattern = /actor-right-images-part'>([\s\S]*?)<\/div>/g;
  let castBlock;
  while ((castBlock = castPattern.exec(html)) !== null) {
    const block = castBlock[1];
    const castNameMatch = /<p><a[^>]*>([^<]+)<\/a>/.exec(block);
    const castName = castNameMatch ? unesc(castNameMatch[1]).trim() : "";
    if (!castName || castSeen[castName]) {
      continue;
    }
    castSeen[castName] = true;
    const member = { name: castName };
    const avatarMatch = /<img[^>]*src=["']([^"']+)["']/.exec(block);
    const avatar = avatarMatch ? abs(st, avatarMatch[1]) : "";
    if (avatar && avatar.indexOf("nowprinting") < 0 && /^https?:\/\//.test(avatar)) {
      member.avatar = avatar;
    }
    cast.push(member);
    if (cast.length >= 30) {
      break;
    }
  }
  if (cast.length > 0) {
    drama.cast = cast;
  }

  return {
    drama: drama,
    chapters: chapters,
  };
}

function resolveMedia(task) {
  const st = loadState();
  const path = sourceIdFromTask(task);
  const key = lineKeyFromTask(task);

  if (!path) throw new Error("播放信息无效，请返回详情页重试");
  if (key === "nosource") {
    throw new Error("该条目没有可用片源（站方未下发播放密文）");
  }

  const pageUrl = st.site + "/zh/" + path + ".html";
  const html = getHtml(st, "/zh/" + path + ".html", pageUrl, 1);
  const lines = parseMvarr(html).filter(function (l) {
    return l && l.enc;
  });

  if (!lines.length) {
    const hints = parseQualityHints(html);
    if (hints.length > 0) {
      throw new Error(
        "详情页有画质选项（" +
          hints.map((h) => h.res + "P").join("/") +
          "）但无播放密文，站方已屏蔽取流数据"
      );
    }
    throw new Error("该条目没有可用片源（详情页无播放密文）");
  }

  // auto / 未知 key：选最高画质；指定 key 则优先匹配
  let line = null;
  if (key && key !== "auto" && key !== "nosource") {
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].key === key) {
        line = lines[i];
        break;
      }
    }
  }
  if (!line) line = lines.slice().sort(function (a, b) {
    return b.res - a.res;
  })[0];
  if (!line || !line.enc) {
    throw new Error("该线路缺少播放密文，无法取流");
  }

  const consts = parseConsts(html);
  const playId = decodePlayId(line.enc, consts);
  const playerPath =
    "/js/player/play.php?numresolution=" +
    (line.res || 720) +
    "&id=" +
    encodeURIComponent(playId);

  let lastErr = "";
  for (let n = 0; n < 2; n++) {
    if (n > 0) switchSite(st);
    const playPage = st.site + "/zh/" + path + ".html";
    try {
      const res = host.fetch({
        url: st.site + playerPath,
        method: "GET",
        headers: baseHeaders(st, playPage),
        timeoutMs: 12000,
        anyStatus: true,
        followRedirects: true,
        limit: 2 * 1024 * 1024,
      });
      if (res && res.headers) jarMerge(st, res.headers["set-cookie"] || res.headers["Set-Cookie"] || "");
      if (res && res.blocked) {
        lastErr = "拦截页";
        continue;
      }
      const playHtml = String((res && res.body) || "");
      if (playHtml && res && res.status < 400) {
        const sources = parseSources(st, playHtml);
        if (sources.length) {
          sources.sort((a, b) => (b.size || 0) - (a.size || 0));
          const best = sources[0];
          if (best.url && /^https?:\/\//i.test(best.url)) {
            saveState(st);
            return host.prepareWebMedia({ url: best.url, referer: playPage }, "潮流AV");
          }
        }
        lastErr = "播放页无地址";
      } else {
        lastErr = "HTTP " + ((res && res.status) || "?");
      }
    } catch (e) {
      lastErr = String((e && e.message) || e);
    }
  }
  throw new Error("播放页没有拿到地址" + (lastErr ? "（" + lastErr + "）" : ""));
}

// —— Extended API (1.0.80): suggestions / recommendations / cover /
// metadata. Existing flows above are untouched; these only run when
// the app calls the new functions. suggestions is cache-first ONLY
// (genre names from the filters cache + titles from the last search,
// both already in host.cache): any fetch on this site can trigger
// age-gate passing and mirror switching, so the typing path must
// never touch the network. recommendations uses the site's _random
// pages (fresh items per fetch, verified live 2026-11-28).

const SUGGEST_TITLES_KEY = "suggest-titles";
const SUGGEST_TITLES_TTL = 24 * 60 * 60 * 1000;
const SUGGEST_TITLES_MAX = 200;

function rememberSuggestTitles(items) {
  try {
    if (!Array.isArray(items) || !items.length) return;
    let list = [];
    try {
      const cached = JSON.parse(host.cacheGet(SUGGEST_TITLES_KEY) || "[]");
      if (Array.isArray(cached)) list = cached;
    } catch (e) {}
    const seen = {};
    const out = [];
    const push = function (t) {
      const s = String(t == null ? "" : t).trim();
      if (s && !seen[s] && out.length < SUGGEST_TITLES_MAX) {
        seen[s] = 1;
        out.push(s);
      }
    };
    items.forEach(function (it) {
      push(it && it.title);
    });
    list.forEach(push);
    host.cacheSet(SUGGEST_TITLES_KEY, JSON.stringify(out), SUGGEST_TITLES_TTL);
  } catch (e) {}
}

function cachedGenreNames() {
  const names = [];
  const seen = {};
  for (let i = 0; i < CATS.length; i++) {
    let groups = null;
    try {
      groups = JSON.parse(host.cacheGet("filters-" + CATS[i].id) || "null");
    } catch (e) {
      groups = null;
    }
    if (!Array.isArray(groups)) continue;
    groups.forEach(function (g) {
      const opts = g && Array.isArray(g.options) ? g.options : [];
      opts.forEach(function (o) {
        const n = String((o && o.name) || "").trim();
        if (n && n !== "全部" && !seen[n]) {
          seen[n] = 1;
          names.push(n);
        }
      });
    });
  }
  return names;
}

function suggestions(query) {
  try {
    const q = String(query == null ? "" : query).trim();
    if (!q) return [];
    const needle = q.toLowerCase();
    const out = [];
    const seen = {};
    const push = function (t) {
      const s = String(t == null ? "" : t).trim();
      if (s && !seen[s] && out.length < 10) {
        seen[s] = 1;
        out.push(s);
      }
    };
    cachedGenreNames().forEach(function (n) {
      if (n.toLowerCase().indexOf(needle) >= 0) push(n);
    });
    let titles = [];
    try {
      const cached = JSON.parse(host.cacheGet(SUGGEST_TITLES_KEY) || "[]");
      if (Array.isArray(cached)) titles = cached;
    } catch (e) {}
    titles.forEach(function (t) {
      if (String(t).toLowerCase().indexOf(needle) >= 0) push(t);
    });
    return out;
  } catch (e) {
    return [];
  }
}

function validRecommendation(genre, cursor) {
  return true;
}

function recommendations(genre, cursor, seen) {
  const st = loadState();
  let type = String(genre || "chinese").trim();
  if (!validCategory(type) || type === "home" || type === "all") type = "chinese";
  let round = 1;
  if (typeof cursor === "number" && cursor > 0) round = Math.floor(cursor);
  else if (cursor && typeof cursor === "object" && typeof cursor.page === "number" && cursor.page > 0)
    round = Math.floor(cursor.page);
  else if (typeof cursor === "string" && /^\d+$/.test(cursor)) round = Math.max(1, Number(cursor));
  const exclude = {};
  if (Array.isArray(seen)) {
    seen.forEach(function (s) {
      exclude[String(s)] = 1;
    });
  } else if (seen && typeof seen === "object") {
    Object.keys(seen).forEach(function (k) {
      exclude[k] = 1;
    });
  }
  const html = getHtml(st, "/zh/" + type + "_random/all/index.html", st.site + "/", 1);
  const items = parseList(st, html).filter(function (d) {
    return !exclude[d.id] && !exclude[d.sourceId];
  });
  return { items: items, cursor: round + 1, hasMore: true };
}

function sourceIdOf(drama, id) {
  let sid = String(id == null ? "" : id).trim();
  if (!sid && drama && typeof drama === "object") sid = String(drama.sourceId || "").trim();
  if (!sid && drama && typeof drama === "object") {
    const full = String(drama.id || "");
    const prefix = host.source + ":";
    if (full.indexOf(prefix) === 0) sid = full.slice(prefix.length).trim();
  }
  return sid.replace(/^\/+|\/+$/g, "").replace(/\.html$/, "");
}

function validSourcePath(path) {
  return /^[A-Za-z0-9\-]+_content\/\d+\/[^\/\x00-\x1f?#]+$/.test(String(path || ""));
}

function detailTags(html, ld) {
  const tags = [];
  const seen = {};
  const push = function (t) {
    const s = unesc(t).trim();
    if (s && !seen[s] && tags.length < 24) {
      seen[s] = 1;
      tags.push(s);
    }
  };
  const re = /<a[^>]+href=["'][^"']*?_category\/\d+\/[^"']*?\/\d+\.html["'][^>]*>([\s\S]{0,120}?)<\/a>/gi;
  let m;
  while ((m = re.exec(String(html || "")))) push(m[1]);
  if (!tags.length && ld && ld.keywords) {
    String(ld.keywords)
      .split(/[,，]/)
      .forEach(push);
  }
  return tags;
}

function coverAddress(drama, id) {
  if (drama && typeof drama === "object") {
    const existing = String(drama.cover || drama.coverUrl || "").trim();
    if (existing) return existing;
  }
  const path = sourceIdOf(drama, id);
  if (!validSourcePath(path)) throw new Error("影片 id 無效");
  const st = loadState();
  const html = getHtml(st, "/zh/" + path + ".html", st.site + "/", 1);
  const ld = ldInfo(html);
  return abs(st, ld.thumbnailUrl || "");
}

function needsExtraMetadata(drama) {
  if (!drama || typeof drama !== "object") return false;
  const hasDesc = String(drama.description || "").trim() !== "";
  const hasTags = Array.isArray(drama.tags) && drama.tags.length > 0;
  return !hasDesc || !hasTags;
}

function extraMetadata(drama, id) {
  try {
    const path = sourceIdOf(drama, id);
    if (!validSourcePath(path)) return null;
    const st = loadState();
    const html = getHtml(st, "/zh/" + path + ".html", st.site + "/", 1);
    const ld = ldInfo(html);
    const descLines = [];
    if (ld.description) descLines.push(unesc(ld.description));
    const maker = metaField(html, "發行商");
    const studio = metaField(html, "製作商");
    if (maker && maker !== "未知") descLines.push("發行商：" + maker);
    if (studio && studio !== "未知") descLines.push("製作商：" + studio);
    const patch = { id: host.dramaId(path), sourceId: path, source: host.source };
    const desc = descLines.join("\n");
    if (desc) {
      patch.desc = desc;
      patch.intro = desc;
    }
    const tags = detailTags(html, ld);
    if (tags.length) patch.tags = tags;
    const cover = abs(st, ld.thumbnailUrl || "");
    if (cover) {
      patch.cover = cover;
      patch.coverUrl = cover;
    }
    const uploaded = String(ld.uploadDate || "").trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(uploaded)) patch.onlineDate = uploaded.slice(0, 10);
    return patch;
  } catch (e) {
    return null;
  }
}

// ---- 同番號不同版本（1.0.402；manifest sameCodeVersions: true）----
// App 嘅 ⇄ 下拉經 relatedVersions(drama) 攞同一番號喺站內嘅其他版本
// （例：[中字]、[无码破解]、原版）。做法：由 drama 抽番號（優先
// detail() 寫入 drama.remark 嘅「番號」欄，其次由標題抽，再其次由
// sourceId 尾段 slug 抽），用番號行一次站內搜尋（search 只取第 1 頁），
// 篩走唔同番號嘅結果（例：搜 CHN-174 要篩走 CHN-1740、CHN-17），
// 排除當前項本身，按版本分組每版只留一項。版本標籤取自標題開頭嘅
// [...] 前綴原文（例：「无码破解」「中字」；無前綴即原版，無 badge，
// App 會顯示「原版」）；標籤唔翻譯，App 按繁簡設定轉換顯示。
// 失敗時回 []（fail-soft，唔好拖垮詳情頁）。

// 番號形狀：CHN-174、MIDA-537、FC2-PPV-1234567、010125-001（日期碼）。
var relatedCodePattern = /(fc2-ppv-\d{6,7}|\d{6}-\d{2,3}|[a-z]{2,10}-?\d{2,7})/i;

function relatedCodeKey(code) {
  return String(code || "")
    .toLowerCase()
    .replace(/-/g, "");
}

function relatedCodeOfText(text) {
  var m = String(text || "").match(relatedCodePattern);
  return m ? m[1].toLowerCase() : "";
}

function relatedCodeOfDrama(drama) {
  if (!drama || typeof drama !== "object") return "";
  // 1) detail() 嘅 remark 就係「番號」欄（最準）。
  var fromRemark = relatedCodeOfText(drama.remark);
  if (fromRemark) return fromRemark;
  // 2) 標題（例：「[无码破解]CHN-174 新・绝对的美少女…」）。
  var fromTitle = relatedCodeOfText(drama.title);
  if (fromTitle) return fromTitle;
  // 3) sourceId 尾段 slug（例：chinese_content/317676/MIDA-537）。
  var bare = sourceIdOf(drama, "");
  var tail = String(bare || "")
    .split("/")
    .pop();
  return relatedCodeOfText(tail);
}

// 標題開頭連續嘅 [...] 前綴（站方原文，逐個做 badge）。
function relatedBadgesOfTitle(title) {
  var badges = [];
  var rest = String(title || "").trim();
  var m;
  while ((m = /^\[([^\]\[]+)\]\s*/.exec(rest)) !== null) {
    var badge = m[1].trim();
    if (badge && badges.indexOf(badge) < 0) badges.push(badge);
    rest = rest.slice(m[0].length);
  }
  return badges;
}

function relatedVersions(drama) {
  try {
    if (!drama || typeof drama !== "object") return [];
    var code = relatedCodeOfDrama(drama);
    if (!code) return [];
    var wanted = relatedCodeKey(code);
    var currentPath = sourceIdOf(drama, "")
      .replace(/^\/*|\/*$/g, "")
      .replace(/\.html$/, "");
    var currentId = String(drama.id || "").trim();
    var result = search(1, code);
    var seenVersions = {};
    var versions = [];
    var items = (result && result.items) || [];
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (!item || typeof item !== "object") continue;
      var itemPath = String(item.sourceId || "")
        .replace(/^\/*|\/*$/g, "")
        .replace(/\.html$/, "");
      if (itemPath && itemPath === currentPath) continue; // 排除當前項本身
      if (currentId && String(item.id || "") === currentId) continue;
      var itemCode =
        relatedCodeOfText(item.title) ||
        relatedCodeOfText(
          String(itemPath || "")
            .split("/")
            .pop()
        );
      if (!itemCode || relatedCodeKey(itemCode) !== wanted) {
        continue; // 唔同番號（例：搜 CHN-174 撈到 CHN-1740、CHN-17）
      }
      var badges = relatedBadgesOfTitle(item.title);
      var versionKey = badges.length > 0 ? badges.join("+") : "original";
      if (seenVersions[versionKey]) continue; // 同版本只留第一項
      seenVersions[versionKey] = 1;
      if (badges.length > 0) {
        item.badges = badges.slice();
      } else {
        delete item.badges;
      }
      versions.push(item);
    }
    return versions;
  } catch (e) {
    try {
      host.log(
        "潮流AV relatedVersions 失敗：" + ((e && e.message) || String(e))
      );
    } catch (e2) {}
    return [];
  }
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  filters: filters,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia,
  suggestions: suggestions,
  validRecommendation: validRecommendation,
  recommendations: recommendations,
  coverAddress: coverAddress,
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata,
  relatedVersions: relatedVersions,
};
