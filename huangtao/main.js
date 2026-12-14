const siteName = "黄桃短剧";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36";

// 主站，优先级最高
const SEEDS = ["https://aihuangdou.com"];

// 落地跳转页：首页 200 但没有分类入口，不能作为 API 源，只用于展示
const JUMP_PAGES = ["https://huangdougw.com", "https://huangtaob.com"];

// 官方发布页，用来读出跳板域与最新子域规则
const PUBLISH_SOURCES = [
  "https://huangdoudj.github.io/publish.js",
  "https://huangdoudj.pages.dev/publish.js"
];

// 发布页解析失败时的兜底跳板域
const FALLBACK_RELAY = ["mcdkghtu.cc", "mtgmgdcw.cc", "xnghjjvj.cc"];
const FALLBACK_SCHOOLS = ["thu", "pku", "fdu", "sjtu", "zju", "nju", "xmu", "sysu", "whu", "jlu", "scu", "ruc", "bnu", "nku", "tju", "sdu", "hust", "xjtu", "hit"];

const CATS = [
  { id: "duanju", name: "AI短剧", path: "/ai-duanju/" },
  { id: "manju", name: "AI漫剧", path: "/ai-manju/" },
  { id: "meinv", name: "AI美女", path: "/ai-meinv/" },
  { id: "mogai", name: "AI魔改", path: "/ai-mogai/" },
  { id: "rank", name: "热度榜单", path: "/rankings/", kind: "rank" },
  { id: "home", name: "最新推荐", path: "/", kind: "flat" }
];

let cachedOrigin = "";
let cachedAt = 0;
let knownLines = [];
const ORIGIN_TTL = 20 * 60 * 1000;

function textOf(v) { return v === undefined || v === null ? "" : String(v); }

function truncate(t, n) {
  const a = Array.from(textOf(t));
  return a.length <= n ? textOf(t) : a.slice(0, n).join("") + "…";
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

function httpGet(url, timeoutMs) {
  const res = host.fetch({
    method: "GET",
    url: url,
    headers: {
      "User-Agent": UA,
      "Accept": "text/html,application/json,*/*",
      "Accept-Language": "zh-CN,zh;q=0.9"
    },
    timeoutMs: timeoutMs || 15000,
    direct: true
  });
  return res;
}

function httpPost(url, body, referer, timeoutMs) {
  const res = host.fetch({
    method: "POST",
    url: url,
    headers: {
      "User-Agent": UA,
      "Content-Type": "application/json",
      "Accept": "application/json, text/plain, */*",
      "Origin": origin(),
      "Referer": referer || (origin() + "/")
    },
    body: body === undefined ? "{}" : body,
    timeoutMs: timeoutMs || 15000,
    direct: true
  });
  return res;
}

// 从发布页 JS 里抠出字符串数组
function pickArray(src, name) {
  const re = new RegExp(name + "\\s*=\\s*\\[([\\s\\S]*?)\\]");
  const m = re.exec(src);
  if (!m) return [];
  const out = [];
  const q = /['"]([^'"]{1,80})['"]/g;
  let x;
  while ((x = q.exec(m[1])) !== null) out.push(x[1].trim());
  return out.filter((v) => v !== "");
}

function buildLines() {
  const lines = [];
  const push = (u) => {
    const v = textOf(u).trim().replace(/\/+$/, "");
    if (v === "" || !/^https:\/\//i.test(v)) return;
    if (lines.indexOf(v) < 0) lines.push(v);
  };

  SEEDS.forEach(push);

  let relay = FALLBACK_RELAY.slice();
  let schools = FALLBACK_SCHOOLS.slice();
  for (let i = 0; i < PUBLISH_SOURCES.length; i++) {
    let js = "";
    try {
      const res = httpGet(PUBLISH_SOURCES[i], 12000);
      if (res && res.status === 200) js = textOf(res.body);
    } catch (e) { js = ""; }
    if (js === "") continue;
    const f = pickArray(js, "foreverUrls");
    for (let k = 0; k < f.length; k++) push(f[k]);
    const r = pickArray(js, "urls");
    const s = pickArray(js, "subdomains");
    if (r.length) relay = r;
    if (s.length) schools = s;
    break;
  }

  // 跳板域按 学校简称 拼子域，取前若干个做探测，避免一次打太多
  for (let i = 0; i < relay.length; i++) {
    for (let k = 0; k < schools.length && k < 4; k++) {
      push("https://" + schools[k] + "." + relay[i]);
    }
  }
  return lines;
}

// 用分类页判定：首页 200 的可能是发布页或跳转页，只有分类页能出卡片才是主站
function probe(originUrl) {
  try {
    const res = httpGet(originUrl + "/ai-duanju/", 14000);
    if (!res || res.status !== 200) return false;
    const body = textOf(res.body);
    return body.indexOf("drama-card") >= 0;
  } catch (e) {
    return false;
  }
}

function discover() {
  const lines = buildLines();
  knownLines = lines;
  for (let i = 0; i < lines.length; i++) {
    if (probe(lines[i])) return lines[i];
  }
  return "";
}

function origin() {
  if (cachedOrigin !== "" && (Date.now() - cachedAt) < ORIGIN_TTL) return cachedOrigin;
  const found = discover();
  if (found !== "") {
    cachedOrigin = found;
    cachedAt = Date.now();
    return cachedOrigin;
  }
  if (cachedOrigin !== "") return cachedOrigin;
  cachedOrigin = SEEDS[0];
  cachedAt = Date.now();
  return cachedOrigin;
}

function dropOrigin() {
  cachedOrigin = "";
  cachedAt = 0;
}

function fetchHtml(path) {
  let last = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const base = origin();
    const res = httpGet(base + path, 18000);
    if (!res || typeof res.body !== "string") {
      last = new Error("黄桃短剧 无响应");
      dropOrigin();
      continue;
    }
    if (res.status === 200) return { base: base, html: res.body };
    if (res.status === 404) {
      const e = new Error("黄桃短剧 没有这个页面");
      e.notFound = true;
      throw e;
    }
    last = new Error("黄桃短剧 页面异常（HTTP " + res.status + "）");
    if (res.status >= 500 || res.status === 403) dropOrigin();
  }
  const e = last || new Error("黄桃短剧 访问失败");
  e.network = true;
  throw e;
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
    out.push({
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: truncate(title, 200),
      name: truncate(title, 200),
      desc: descParts.join(" · "),
      intro: cleanText(introM ? introM[1] : "") || descParts.join(" · "),
      cover: textOf(imgM ? imgM[1] : ""),
      coverUrl: textOf(imgM ? imgM[1] : ""),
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
  for (let i = 0; i < order.length; i++) {
    const it = order[i];
    const meta = metas[it.id] || {};
    let title = cleanText(meta.title || it.name);
    if (title === "") continue;
    const parts = [];
    if (heat[it.id]) parts.push("热力 " + heat[it.id]);
    if (meta.sub) parts.push(meta.sub);
    const sub = parts.join(" · ");
    out.push({
      id: host.dramaId(it.id),
      source: host.source,
      sourceId: it.id,
      title: truncate(title, 200),
      name: truncate(title, 200),
      desc: sub,
      intro: sub,
      cover: textOf(covers[it.id] || ""),
      coverUrl: textOf(covers[it.id] || ""),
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
        const pc = posterCover(d.html) || metaOf(d.html, "og:image");
        if (pc !== "") { out[i].cover = pc; out[i].coverUrl = pc; }
      } catch (e) { }
    }
    return out;
  }
  return parseCards(html).map((x) => {
    if (x.cover === "" && covers[x.sourceId]) { x.cover = covers[x.sourceId]; x.coverUrl = covers[x.sourceId]; }
    return x;
  });
}

function categoryFor(id) {
  const key = textOf(id).trim();
  if (key === "") return CATS[0];
  for (let i = 0; i < CATS.length; i++) {
    if (CATS[i].id === key || CATS[i].name === key) return CATS[i];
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
  for (let i = 0; i < cands.length; i++) {
    const v = cands[i];
    if (v === undefined || v === null || v === "") continue;
    if (typeof v === "object") continue;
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

function metaOf(html, prop) {
  const re = new RegExp('<meta[^>]+(?:property|name)="' + prop + '"[^>]+content="([^"]*)"', "i");
  const m = re.exec(html);
  return m ? decodeEntities(m[1]) : "";
}

// 詳情頁主海報：優先取 poster-img 的 data-src（pic 圖床，實測可用）；
// og:image 行 expose.eisees.com，實測回 200 但 body 係空（Content-Length: 0），
// 入詳情頁後會經 App 的 MergeNativeDrama 蓋走分類頁的好封面，返出嚟變 placeholder。
function posterCover(html) {
  const m = /<img[^>]*class="poster-img"[^>]*data-src="(https:\/\/[^"]+)"/.exec(html)
    || /data-src="(https:\/\/[^"]+)"/.exec(html);
  return m ? m[1] : "";
}

module.exports = {
  categories() {
    return CATS.map((c) => ({ id: c.id, name: c.name }));
  },

  validCategory(id) {
    return !!categoryFor(textOf(id).trim());
  },

  // 当前实际使用与已发现的线路，便于排查线路变化
  lines() {
    if (knownLines.length === 0) knownLines = buildLines();
    return {
      current: origin(),
      all: knownLines.slice(0, 40),
      jump: JUMP_PAGES.slice()
    };
  },

  catalogPage(page, category) {
    const current = assertPage(page);
    const cat = categoryFor(category);
    if (!cat) throw new Error("黄桃短剧 分类无效");
    if (cat.kind === "flat" && current > 1) return { items: [], hasMore: false };
    let path = cat.path;
    if (current > 1) {
      path = path.replace(/\/+$/, "") + "/" + current + "/";
    }
    const got = fetchHtml(path);
    const items = cat.kind === "rank" ? parseRank(got.html) : parseCards(got.html);
    if (items.length === 0) {
      return { items: [], hasMore: false };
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
    if (q === "" || Array.from(q).length > 60) return { items: [], hasMore: false };
    const path = "/search/?q=" + encodeURIComponent(q) + (current > 1 ? "&page=" + current : "");
    const got = fetchHtml(path);
    const items = parseCards(got.html);
    if (items.length === 0) {
      return { items: [], hasMore: false };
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
    title = cleanText(title).replace(/\s*-\s*黄桃短剧\s*$/, "").replace(/\|.*$/, "").trim();
    if (title === "") throw new Error("黄桃短剧 详情解析失败");
    const cover = posterCover(html) || metaOf(html, "og:image") || "";
    let intro = metaOf(html, "og:description") || metaOf(html, "description");
    intro = cleanText(intro);

    // 集数：优先用详情页的「共 N 集」描述，再看播放页的 data-total
    let count = Number((/共\s*(\d{1,4})\s*集/.exec(html) || [])[1] || 0);
    const tags = [];
    const kw = metaOf(html, "keywords");
    if (kw !== "") {
      const parts = kw.split(",").map((s) => cleanText(s)).filter((s) => s !== "");
      for (let i = 0; i < parts.length && tags.length < 8; i++) {
        if (parts[i] !== siteName && parts[i] !== title) tags.push(parts[i]);
      }
    }
    if (count === 0) {
      try {
        const vg = fetchHtml("/video/" + id + "/");
        const tm = /data-total="(\d{1,4})"/.exec(vg.html);
        if (tm) count = Number(tm[1]);
      } catch (e) { count = 0; }
    }
    if (count === 0) count = 1;
    if (count > 500) count = 500;

    const descParts = [];
    if (tags.length) descParts.push(tags.slice(0, 3).join(" "));
    descParts.push(count + " 集");
    const chapters = [];
    for (let n = 1; n <= count; n++) {
      chapters.push({
        id: host.chapterId(String(id), n),
        source: host.source,
        title: String(n),
        name: String(n),
        currentEpisode: n,
        episodeNumber: n,
        index: n,
        pageUrl: origin() + "/video/" + id + "/" + (n > 1 ? n + "/" : "")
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
    const base = origin();
    const referer = base + "/video/" + id + "/" + (want > 1 ? want + "/" : "");
    const res = httpPost(base + "/api/videos/" + id + "/episodes/" + want + "/playback", "{}", referer, 18000);
    if (!res || typeof res.body !== "string") {
      dropOrigin();
      throw new Error("黄桃短剧 播放接口无响应");
    }
    if (res.status !== 200) {
      if (res.status === 404) throw new Error("黄桃短剧 没有这一集");
      if (res.status === 403) throw new Error("黄桃短剧 这一集需要登录或权限");
      throw new Error("黄桃短剧 播放接口异常（HTTP " + res.status + "）");
    }
    let j = null;
    try { j = JSON.parse(res.body); } catch (e) { j = null; }
    if (!j || typeof j !== "object") throw new Error("黄桃短剧 播放数据解析失败");
    const d = j.data || {};
    const streams = d.streams || {};
    let url = textOf(streams.main || d.src || streams.preview || "");
    if (url === "") throw new Error("黄桃短剧 这一集还没有播放资源");
    // 清单与分片在另一批 CDN 域，需带上 Referer 才不会 403
    const headers = { "Referer": base + "/", "User-Agent": UA };
    if (d.videoKey) headers["X-Video-Key"] = textOf(d.videoKey);
    const cid = host.chapterId(String(id), want);
    return host.prepareWebMedia({
      id: cid,
      episode: want,
      url: url,
      referer: base + "/",
      kind: "hls",
      headers: headers,
      variants: [{ id: cid, url: url, referer: base + "/", kind: "hls", quality: 0 }]
    }, siteName);
  }
};