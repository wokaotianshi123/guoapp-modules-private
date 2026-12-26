// Jable · guoapp 模块 · 作者 TNJKL · v1.2.10 (含标签、女优、点击跳转支持；扩展 API：建议/推荐/封面/元数据/目录状态)
// 分类 id 仅用小写/数字/连字符（无斜杠），避免客户端路由丢参
// 列表优先使用 /page/ 分页，兼容 ?page=

const LINE_POOL = ["https://jable66.com", "https://jable.tv", "https://jable02.net"];
let SITE = LINE_POOL[0];
function rememberLine(base) {
  if (LINE_POOL.indexOf(base) < 0) return;
  SITE = base;
  try { host.cacheSet("line", base, 0); } catch (e) {}
}
function storedLine() {
  let v = "";
  try { v = host.cacheGet("line"); } catch (e) { v = ""; }
  return typeof v === "string" && LINE_POOL.indexOf(v) >= 0 ? v : "";
}
function lineOrder() {
  const out = [];
  const push = function (b) { if (b && out.indexOf(b) < 0) out.push(b); };
  push(storedLine());
  push(SITE);
  for (let i = 0; i < LINE_POOL.length; i++) push(LINE_POOL[i]);
  return out;
}
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const ACTRESS_PREFIX = "女优:";
const ACTRESS_PREFIX_RE = /^(?:女优|女優|演员|演員|actress|model)\s*[:：]\s*/i;
const ROUTE_CACHE_MAX = 800;
const ROUTE_BY_TAG = {};
const ROUTE_ORDER = [];
const FIRST_ITEM_BY_ROUTE = {};

function rememberRoute(label, routePath) {
  const key = String(label || "").trim();
  const path = String(routePath || "").trim();
  if (!key || !path) return;
  if (!Object.prototype.hasOwnProperty.call(ROUTE_BY_TAG, key)) {
    if (ROUTE_ORDER.length >= ROUTE_CACHE_MAX) {
      const oldest = ROUTE_ORDER.shift();
      if (oldest) delete ROUTE_BY_TAG[oldest];
    }
    ROUTE_ORDER.push(key);
  }
  ROUTE_BY_TAG[key] = path;
}

// id 禁止出现 /；path 为站内真实路径前缀
const CATS = [
  { id: "latest", name: "最近更新", path: "/latest-updates/" },
  { id: "hot", name: "热门", path: "/hot/" },
  { id: "new", name: "新片", path: "/new-release/" },
  { id: "big-tits", name: "巨乳", path: "/categories/big-tits/" },
  { id: "mature", name: "熟女", path: "/categories/mature-woman/" },
  { id: "stockings", name: "丝袜", path: "/categories/stockings/" },
  { id: "cosplay", name: "Cosplay", path: "/categories/cosplay/" },
  { id: "uniform", name: "校服", path: "/categories/uniform/" },
  { id: "maid", name: "女仆", path: "/categories/maid/" },
  { id: "swimsuit", name: "泳装", path: "/categories/swimsuit/" },
];

// 同一分类的备用路径（tags / categories / 英文 slug 差异）
const PATH_ALIASES = {
  latest: ["/latest-updates/", "/latest-updates"],
  hot: ["/hot/", "/hot"],
  new: ["/new-release/", "/new-release/", "/new-releases/"],
  "big-tits": ["/categories/big-tits/", "/tags/big-tits/"],
  mature: ["/categories/mature-woman/", "/tags/mature-woman/", "/categories/mature/"],
  stockings: ["/categories/stockings/", "/tags/stockings/"],
  cosplay: ["/categories/cosplay/", "/tags/Cosplay/", "/tags/cosplay/", "/categories/Cosplay/"],
  uniform: ["/categories/uniform/", "/tags/school-uniform/", "/categories/school-uniform/"],
  maid: ["/categories/maid/", "/tags/maid/"],
  swimsuit: ["/categories/swimsuit/", "/tags/swimsuit/"],
};

function loadState() {
  const st = host.loadState("session") || {};
  return { cookie: typeof st.cookie === "string" ? st.cookie : "" };
}

function saveState(st) {
  host.saveState("session", { cookie: st.cookie || "" });
}

function jarMerge(st, raw) {
  if (!raw) return;
  const lines = Array.isArray(raw) ? raw : String(raw).split(/,(?=\s*[A-Za-z0-9_\-]+=)/);
  const jar = {};
  String(st.cookie || "")
    .split(";")
    .forEach(function (kv) {
      const i = kv.indexOf("=");
      if (i > 0) jar[kv.slice(0, i).trim()] = kv.slice(i + 1).trim();
    });
  for (let i = 0; i < lines.length; i++) {
    const m = String(lines[i]).match(/^\s*([A-Za-z0-9_\-]+)=([^;]*)/);
    if (m) jar[m[1]] = m[2];
  }
  st.cookie = Object.keys(jar)
    .map(function (k) {
      return k + "=" + jar[k];
    })
    .join("; ");
}

function headers(st, referer) {
  const h = {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-TW,zh;q=0.9,ja;q=0.8,en;q=0.7",
    Referer: referer || SITE + "/",
    "Cache-Control": "no-cache",
  };
  if (st.cookie) h.Cookie = st.cookie;
  return h;
}

function isChallenge(body, status) {
  const s = String(body || "");
  if (status === 403 || status === 503) return true;
  return /cf-browser-verification|Just a moment|Checking your browser/i.test(
    s
  );
}

function fetchOnce(st, full, referer, soft) {
  let res = null;
  try {
    res = host.fetch({
      url: full,
      method: "GET",
      headers: headers(st, referer),
      timeoutMs: 25000,
      anyStatus: true,
      followRedirects: true,
      limit: 8 * 1024 * 1024,
    });
  } catch (e) {
    const msg = String((e && e.message) || e);
    if (soft) return { ok: false, body: "", error: msg };
    throw new Error("连不上 Jable 线路：" + msg);
  }
  if (res && res.headers) {
    jarMerge(st, res.headers["set-cookie"] || res.headers["Set-Cookie"] || "");
    saveState(st);
  }
  const body = String((res && res.body) || "");
  const status = res ? res.status : 0;
  if (isChallenge(body, status)) {
    if (soft) return { ok: false, body: body, error: "cloudflare" };
    throw new Error("Jable 被 Cloudflare 拦截，请换能打开 jable.tv 的网络后重试");
  }
  if (status === 404) {
    if (soft) return { ok: false, body: "", error: "404" };
    throw new Error("页面不存在");
  }
  if (status >= 400) {
    if (soft) return { ok: false, body: body, error: "HTTP " + status };
    throw new Error("HTTP " + status);
  }
  if (!body) {
    if (soft) return { ok: false, body: "", error: "empty" };
    throw new Error("返回内容为空");
  }
  return { ok: true, body: body, error: "" };
}

function fetchHtml(st, url, soft) {
  if (/^https?:/i.test(url)) return fetchOnce(st, url, SITE + "/", soft);
  const order = lineOrder();
  let last = null;
  for (let i = 0; i < order.length; i++) {
    const base = order[i];
    let r;
    try {
      r = fetchOnce(st, base + url, base + "/", true);
    } catch (e) {
      r = { ok: false, body: "", error: String((e && e.message) || e) };
    }
    if (r.ok || /^(404|HTTP )/.test(String(r.error || ""))) {
      rememberLine(base);
      return r;
    }
    last = r;
  }
  if (soft) {
    return last || { ok: false, body: "", error: "empty" };
  }
  throw new Error("Jable 线路都连不上：" + String((last && last.error) || ""));
}

function abs(u) {
  if (!u) return "";
  u = String(u).trim();
  if (u.startsWith("//")) return "https:" + u;
  if (u.startsWith("/")) return SITE + u;
  return u;
}

// Jable 原始封面是横版 DVD 拼图，小果封面框为 2:3 直版。
// 通过 WordPress Photon 在服务端只取右侧约 44.8%（从 55.2% 起），
// 输出接近 2:3 的直图，也就是主封面人物，避免横图被压扁或只看到左半边文字。
function normalizeCover(u) {
  let url = abs(u).replace(/&amp;/gi, "&").trim();
  if (!/^https?:\/\//i.test(url)) return "";
  if (/\.gif(?:[?#]|$)/i.test(url)) return "";
  // 图片落在主站时改用专用 CDN，避免图片请求也撞上 Cloudflare 验证。
  url = url.replace(/^https?:\/\/(?:www\.)?jable\.tv\/contents\//i, "https://assets-cdn.jable.tv/contents/");
  // 去掉原图查询串，避免和 Photon 的裁剪参数冲突。
  url = url.split(/[?#]/)[0].trim();
  if (!/^https?:\/\//i.test(url)) return "";
  return (
    "https://i0.wp.com/" +
    url.replace(/^https?:\/\//i, "") +
    "?crop=55.2,0,44.8%25,100%25"
  );
}

function pickCover(seg) {
  const patterns = [
    /data-src=["']([^"']+)["']/gi,
    /data-original=["']([^"']+)["']/gi,
    /<img[^>]+src=["']([^"']+)["']/gi,
  ];
  for (let i = 0; i < patterns.length; i++) {
    let m;
    while ((m = patterns[i].exec(seg)) !== null) {
      const cover = normalizeCover(m[1]);
      if (cover) return cover;
    }
  }
  return "";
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
  );
}

function catById(id) {
  for (let i = 0; i < CATS.length; i++) {
    if (CATS[i].id === id) return CATS[i];
  }
  return null;
}

// ---- 筛选框架：排序（sort_by），仅 hot 分类 ----
// 2026-11-25 使用者 Edge 浏览器两轮实测（missav 式核实，jable.tv 直连）：
// 一般列表页根本没有排序选单，?sort_by= 完全无效——/latest-updates/
// （40148 部影片）不带参数、?sort_by=post_date、?sort_by=video_viewed
// 首 3 项完全相同（ROYD-368、ROE-572、ROYD-363）；站内唯一与排序有关
// 的控制是侧栏「选片」：新片优先 → /latest-updates/、热度优先 → /hot/，
// 两者都不含 sort_by。故非 hot 分类 filters() 回 []，不再给死选项。
// /hot/ 的 ?sort_by= 会切换时段分页并改变列表（页内时段分页是 href="#"
// 的 JS 分页）：无参数＝本周热门（HMN-919、MNGS-089、EBWH-391）；
// video_viewed → 所有时间（SSNI-647、ABW-087、MIDE-733）；
// video_viewed_month → 本月热门（HMN-917、MNGS-089、HMN-919）；
// video_viewed_week → 本周热门，与无参数完全相同（故不列出）；
// video_viewed_today（今日热门）未点击核实，与其余三值同一机制
// （同一组 JS 分页、同一参数名），保留但属推断。
// 1.2.8 的错误：一是一般分类的排序组（post_date_and_popularity／
// post_date／video_viewed／most_favourited）全是死选项；二是 hot 的
// 首选项 id "" 被标为「所有时间」，但无参数实际是本周热门（标错），
// 且欠缺真正的「所有时间」选项（video_viewed）。本版一并修正。
// filters() 为静态声明；取值经白名单校验后才拼入 URL。
const SORT_OPTIONS_HOT = [
  { id: "", name: "本週熱門" },
  { id: "video_viewed", name: "所有時間" },
  { id: "video_viewed_month", name: "本月熱門" },
  { id: "video_viewed_today", name: "今日熱門" },
];

function sortOptionsFor(catId) {
  return catId === "hot" ? SORT_OPTIONS_HOT : [];
}

function filters(category) {
  const id = normalizeCatId(category);
  if (id !== "hot") return [];
  return [{ id: "sort", name: "排序", options: sortOptionsFor(id).slice() }];
}

// 只接受该分类已声明的排序值，其余一律当作未选（行为与旧版一致）
function filterSortBy(filtersObj, catId) {
  if (!filtersObj || typeof filtersObj !== "object") return "";
  const value = filtersObj.sort;
  if (typeof value !== "string" || value === "") return "";
  const options = sortOptionsFor(catId);
  for (let i = 0; i < options.length; i++) {
    if (options[i].id === value) return value;
  }
  return "";
}

// 生成某分类某页的全部候选 URL
function listCandidateUrls(catId, page, sortBy) {
  page = Math.max(1, Number(page) || 1);
  const cat = catById(catId);
  const bases = [];
  if (cat) bases.push(cat.path);
  const aliases = PATH_ALIASES[catId] || [];
  for (let i = 0; i < aliases.length; i++) {
    if (bases.indexOf(aliases[i]) < 0) bases.push(aliases[i]);
  }
  // 兼容旧 id
  if (catId === "latest-updates" && bases.indexOf("/latest-updates/") < 0) {
    bases.push("/latest-updates/");
  }
  if (catId === "new-release" && bases.indexOf("/new-release/") < 0) {
    bases.push("/new-release/");
  }

  const urls = [];
  for (let i = 0; i < bases.length; i++) {
    let p = bases[i];
    if (!p.startsWith("/")) p = "/" + p;
    if (!p.endsWith("/")) p += "/";
    if (sortBy) {
      // 带排序时优先用站内 ?from= 分页（蜘蛛配置实测的组合），
      // 再退回路径分页 / ?page=，全部都带上 sort_by
      const query = "sort_by=" + sortBy;
      if (page <= 1) {
        urls.push(p + "?" + query);
      } else {
        const pad = page < 10 ? "0" + page : String(page);
        urls.push(p + "?from=" + pad + "&" + query);
        urls.push(p + "?from=" + page + "&" + query);
        urls.push(p + page + "/?" + query);
        urls.push(p + "?page=" + page + "&" + query);
      }
      continue;
    }
    if (page <= 1) {
      urls.push(p);
    } else {
      // Jable 真实分页为 /2/，必须排在最前面，避免 ?page=2 回传第 1 页重复资料
      urls.push(p + page + "/");
      urls.push(p + "page/" + page + "/");
      urls.push(p + "?page=" + page);
    }
  }
  return urls;
}

function parseList(html) {
  const s = String(html || "");
  const out = [];
  const seen = {};
  const chunks = s.split(/class=["'][^"']*video-img-box/i);
  for (let i = 1; i < chunks.length; i++) {
    const seg = chunks[i].slice(0, 5000);
    const hm = seg.match(/href=["'](?:https?:\/\/[^"'\/]+)?\/videos\/([a-z0-9\-]+)\//i);
    if (!hm) continue;
    const id = hm[1].toLowerCase();
    if (seen[id]) continue;
    const tm =
      seg.match(/<h6[^>]*class=["'][^"']*title[^"']*["'][^>]*>[\s\S]{0,200}?<a[^>]*>([\s\S]{1,400}?)<\/a>/i) ||
      seg.match(/<a[^>]*class=["'][^"']*title[^"']*["'][^>]*>([\s\S]{1,400}?)<\/a>/i) ||
      seg.match(/<h6[^>]*>([\s\S]{1,400}?)<\/h6>/i);
    const title = unesc(tm ? tm[1] : "");
    if (!title) continue;
    const dm = seg.match(/<span[^>]*class=["'][^"']*label[^"']*["'][^>]*>([0-9:]{4,10})<\/span>/i);
    seen[id] = 1;
    const cover = pickCover(seg);
    out.push({
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remarks: dm ? dm[1] : "",
      channelName: "Jable · TNJKL",
      totalEpisode: 1,
      episodeCount: 1,
    });
  }
  // 兜底：仅链接
  if (!out.length) {
    const re = /href=["'](?:https?:\/\/[^"'\/]+)?\/videos\/([a-z0-9\-]+)\//gi;
    let m;
    while ((m = re.exec(s))) {
      const id = m[1].toLowerCase();
      if (seen[id]) continue;
      seen[id] = 1;
      out.push({
        id: host.dramaId(id),
        source: host.source,
        sourceId: id,
        title: id,
        name: id,
        cover: "",
        coverUrl: "",
        channelName: "Jable · TNJKL",
        totalEpisode: 1,
        episodeCount: 1,
      });
      if (out.length >= 40) break;
    }
  }
  return out;
}

function hasNext(html, page, count) {
  const s = String(html || "");
  const next = page + 1;
  const nextPad = next < 10 ? "0" + next : String(next);
  if (new RegExp("[?&](?:amp;)?page=" + next + "(?![0-9])").test(s)) return true;
  if (new RegExp("(?:[?&](?:amp;)?from=|from:)0?" + next + "(?![0-9])").test(s)) return true;
  if (new RegExp("(?:[?&](?:amp;)?from=|from:)" + nextPad + "(?![0-9])").test(s)) return true;
  if (new RegExp("/" + next + "/[\"'\\s?]").test(s)) return true;
  if (/rel=["']next["']/i.test(s)) return true;
  return count >= 12 && page < 100;
}

function detailScope(html) {
  const s = String(html || "");
  let start = s.search(/class=["'][^"']*video-info\b/i);
  if (start < 0) start = s.search(/class=["'][^"']*info-header\b/i);
  if (start < 0) start = s.search(/<h4\b/i);
  if (start < 0) return "";
  let chunk = s.slice(start, start + 18000);
  const relPos = chunk.search(/class=["'][^"']*video-img-box\b/i);
  if (relPos > 0) chunk = chunk.slice(0, relPos);
  const footPos = chunk.search(/<footer\b/i);
  if (footPos > 0) chunk = chunk.slice(0, footPos);
  return chunk;
}

function extractRoutePath(href) {
  let u = String(href || "").replace(/&amp;/gi, "&").trim();
  if (!u || u.startsWith("#") || /^javascript:/i.test(u)) return "";
  u = u.replace(/^https?:\/\/[^\/]+/i, "");
  u = u.split(/[?#]/)[0];
  if (!u.startsWith("/")) return "";
  const m = u.match(/^\/(models|tags|categories)\/([^/]+)\/?$/i);
  if (!m) return "";
  return "/" + m[1].toLowerCase() + "/" + m[2] + "/";
}

function detailTags(html) {
  const scope = detailScope(html);
  if (!scope) return [];
  const models = [];
  const categories = [];
  const tags = [];

  const anchorRe = /<a\b([^>]*)>([\s\S]{1,300}?)<\/a>/gi;
  let m;
  while ((m = anchorRe.exec(scope)) !== null) {
    const attrs = m[1] || "";
    const inner = m[2] || "";
    const hrefMatch = attrs.match(/href=["']([^"']+)["']/i);
    if (!hrefMatch) continue;
    const routePath = extractRoutePath(hrefMatch[1]);
    if (!routePath) continue;

    // For models/actresses, Jable often renders a 1-char placeholder inside <span> while putting full name in title/data-original-title/alt
    const attrTitle =
      attrs.match(/(?:data-original-title|title|aria-label)=["']([^"']+)["']/i) ||
      inner.match(/(?:data-original-title|title|alt|aria-label)=["']([^"']+)["']/i);
    let text = unesc(inner);
    if (attrTitle) {
      const full = unesc(attrTitle[1]);
      if (full && (routePath.startsWith("/models/") || !text || full.length > text.length)) {
        text = full;
      }
    }
    if (!text || text.length > 48) continue;

    if (routePath.startsWith("/models/")) {
      const label = ACTRESS_PREFIX + text;
      rememberRoute(label, routePath);
      rememberRoute(text, routePath);
      if (models.indexOf(label) < 0) models.push(label);
    } else if (routePath.startsWith("/categories/")) {
      rememberRoute(text, routePath);
      if (categories.indexOf(text) < 0) categories.push(text);
    } else if (routePath.startsWith("/tags/")) {
      rememberRoute(text, routePath);
      if (tags.indexOf(text) < 0) tags.push(text);
    }
  }

  const out = [];
  const groups = [models, categories, tags];
  for (let g = 0; g < groups.length; g++) {
    for (let i = 0; i < groups[g].length; i++) {
      if (out.indexOf(groups[g][i]) < 0) out.push(groups[g][i]);
      if (out.length >= 24) return out;
    }
  }
  return out;
}

// Cast （演員陣容， detail 合約可選欄 cast）: the /models/ anchors
// detailTags() already turns into 女优: chips, kept separate here
// with the bare name (no prefix). Same scope + title-attribute name
// recovery as detailTags. If the anchor wraps an <img>, its
// data-src/src becomes the avatar; the common 1-char <span>
// placeholder shape carries no photo, so avatar is then omitted.
function detailCast(html) {
  const scope = detailScope(html);
  if (!scope) return [];
  const cast = [];
  const seen = {};
  const anchorRe = /<a\b([^>]*)>([\s\S]{1,300}?)<\/a>/gi;
  let m;
  while ((m = anchorRe.exec(scope)) !== null) {
    const attrs = m[1] || "";
    const inner = m[2] || "";
    const hrefMatch = attrs.match(/href=["']([^"']+)["']/i);
    if (!hrefMatch) continue;
    const routePath = extractRoutePath(hrefMatch[1]);
    if (!routePath || !routePath.startsWith("/models/")) continue;
    const attrTitle =
      attrs.match(/(?:data-original-title|title|aria-label)=["']([^"']+)["']/i) ||
      inner.match(/(?:data-original-title|title|alt|aria-label)=["']([^"']+)["']/i);
    let text = unesc(inner);
    if (attrTitle) {
      const full = unesc(attrTitle[1]);
      if (full && (!text || full.length > text.length)) {
        text = full;
      }
    }
    const name = String(text || "").replace(ACTRESS_PREFIX_RE, "").trim();
    if (!name || name.length > 48 || seen[name]) continue;
    seen[name] = 1;
    const member = { name: name };
    const imgMatch = inner.match(/<img[^>]*(?:data-src|data-original|src)=["']([^"']+)["']/i);
    if (imgMatch) {
      const avatar = abs(imgMatch[1].replace(/&amp;/gi, "&"));
      if (/^https?:\/\//i.test(avatar)) member.avatar = avatar;
    }
    cast.push(member);
    if (cast.length >= 30) break;
  }
  return cast;
}

function detailInfo(html) {
  const s = String(html || "");
  let title = unesc((s.match(/property=["']og:title["'][^>]*content=["']([^"']*)["']/i) || [])[1] || "");
  if (!title) {
    title = unesc((s.match(/content=["']([^"']*)["'][^>]*property=["']og:title["']/i) || [])[1] || "");
  }
  if (!title) {
    const i = s.indexOf("video-info");
    const seg = i >= 0 ? s.slice(i, i + 3000) : s;
    title = unesc((seg.match(/<h4[^>]*>([\s\S]{1,300}?)<\/h4>/i) || [])[1] || "");
  }
  if (!title) {
    title = unesc((s.match(/<h1[^>]*>([\s\S]{1,300}?)<\/h1>/i) || [])[1] || "");
  }
  let cover = normalizeCover((s.match(/property=["']og:image["'][^>]*content=["']([^"']*)["']/i) || [])[1] || "");
  if (!cover) {
    cover = normalizeCover((s.match(/content=["']([^"']*)["'][^>]*property=["']og:image["']/i) || [])[1] || "");
  }
  const desc = unesc((s.match(/property=["']og:description["'][^>]*content=["']([^"']*)["']/i) || [])[1] || "");
  const tags = detailTags(s);
  return { title: title, cover: cover, desc: desc, tags: tags };
}

function pickStream(html) {
  const s = String(html || "");
  let m = s.match(/hlsUrl\s*=\s*['"]([^'"]+)['"]/i);
  if (m) return abs(m[1].replace(/\\\//g, "/").replace(/&amp;/g, "&"));
  m = s.match(/(https?:\/\/[a-z0-9.\-]*mushroomtrack\.com\/hls\/[^'"\s<>\\]+\.m3u8[^'"\s<>\\]*)/i);
  if (m) return abs(m[1].replace(/\\\//g, "/").replace(/&amp;/g, "&"));
  m = s.match(/(https?:\/\/[^'"\s<>]+\/[^'"\s<>]*\.m3u8[^'"\s<>]*)/i);
  return m ? abs(m[1]) : "";
}

function fetchListPage(st, catId, page, sortBy) {
  const urls = listCandidateUrls(catId, page, sortBy);
  for (let i = 0; i < urls.length; i++) {
    const r = fetchHtml(st, urls[i], true);
    if (!r.ok) continue;
    const items = parseList(r.body);
    if (items.length > 0) {
      return { items: items, html: r.body };
    }
  }
  return { items: [], html: "" };
}

function validCategory(category) {
  if (!category || category === "" || category === "home" || category === "all") return true;
  const id = String(category);
  if (catById(id)) return true;
  // 兼容旧版带斜杠 id
  if (id === "latest-updates" || id === "new-release") return true;
  if (id.indexOf("tags/") === 0 || id.indexOf("categories/") === 0) return true;
  return false;
}

function categories() {
  return CATS.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function normalizeCatId(category) {
  let id = String(category || "latest");
  if (id === "" || id === "home" || id === "all") return "latest";
  if (id === "latest-updates") return "latest";
  if (id === "new-release" || id === "new-releases") return "new";
  if (id === "tags/big-tits" || id === "categories/big-tits") return "big-tits";
  if (id === "tags/mature-woman" || id === "categories/mature-woman") return "mature";
  if (id === "tags/stockings" || id === "categories/stockings") return "stockings";
  if (id === "tags/Cosplay" || id === "tags/cosplay" || id === "categories/cosplay") return "cosplay";
  if (id === "tags/school-uniform" || id === "categories/uniform") return "uniform";
  if (id === "tags/maid" || id === "categories/maid") return "maid";
  if (id === "tags/swimsuit" || id === "categories/swimsuit") return "swimsuit";
  return id;
}

function catalogPage(page, category, filters) {
  const st = loadState();
  page = Math.max(1, Number(page) || 1);
  const id = normalizeCatId(category);
  const sortBy = filterSortBy(filters, id);
  const got = fetchListPage(st, id, page, sortBy);
  return {
    items: got.items,
    hasMore: got.items.length > 0 && hasNext(got.html, page, got.items.length),
  };
}

function searchRoute(st, routePath, page) {
  const base = routePath.endsWith("/") ? routePath : routePath + "/";
  const pad = page < 10 ? "0" + page : String(page);
  const candidates =
    page <= 1
      ? [base]
      : [
          base + page + "/",
          base + "?from=" + pad,
          base + "?from=" + page,
          base + "?page=" + page,
          base + "page/" + page + "/",
        ];
  for (let i = 0; i < candidates.length; i++) {
    const r = fetchHtml(st, candidates[i], true);
    if (!r.ok) continue;
    const items = parseList(r.body);
    if (items.length > 0) {
      if (page <= 1) {
        FIRST_ITEM_BY_ROUTE[base] = items[0].sourceId;
      } else if (FIRST_ITEM_BY_ROUTE[base] && items[0].sourceId === FIRST_ITEM_BY_ROUTE[base]) {
        continue;
      }
      return { items: items, hasMore: hasNext(r.body, page, items.length) };
    }
  }
  return page > 1 ? { items: [], hasMore: false } : null;
}

function search(page, query) {
  const st = loadState();
  page = Math.max(1, Number(page) || 1);
  const kw = String(query || "").trim();
  if (!kw) return { items: [], hasMore: false };

  // 若点击的是已缓存的女优/分类/标签，直接走对应的 /models/ /categories/ /tags/ 页面
  if (Object.prototype.hasOwnProperty.call(ROUTE_BY_TAG, kw)) {
    const routed = searchRoute(st, ROUTE_BY_TAG[kw], page);
    if (routed) return routed;
  }

  // 若带有 "女优:" 前缀但缓存未命中，先尝试剥离前缀搜站内
  const searchKw = ACTRESS_PREFIX_RE.test(kw) ? kw.replace(ACTRESS_PREFIX_RE, "").trim() : kw;
  if (!searchKw) return { items: [], hasMore: false };

  const enc = encodeURIComponent(searchKw).replace(/%20/g, "+");
  const candidates = [
    "/search/" + enc + "/" + (page > 1 ? page + "/" : ""),
    "/search/" + enc + "/" + (page > 1 ? "?page=" + page : ""),
    "/search/" + enc + (page > 1 ? "/?page=" + page : "/"),
  ];
  for (let i = 0; i < candidates.length; i++) {
    const r = fetchHtml(st, candidates[i], true);
    if (!r.ok) continue;
    const items = parseList(r.body);
    if (items.length) {
      return { items: items, hasMore: hasNext(r.body, page, items.length) };
    }
  }
  return { items: [], hasMore: false };
}

function detail(sourceId) {
  const st = loadState();
  const vid = String(sourceId || "")
    .replace(/^\/+|\/+$/g, "")
    .replace(/^videos\//, "")
    .toLowerCase();
  if (!/^[a-z0-9][a-z0-9\-]{0,79}$/.test(vid)) {
    throw new Error("无效的影片 ID");
  }
  const r = fetchHtml(st, "/videos/" + vid + "/", false);
  const pageUrl = SITE + "/videos/" + vid + "/";
  const info = detailInfo(r.body);
  const hls = pickStream(r.body);
  const drama = {
    id: host.dramaId(vid),
    source: host.source,
    sourceId: vid,
    title: info.title || vid,
    name: info.title || vid,
    cover: info.cover,
    coverUrl: info.cover,
    intro: info.desc,
    desc: info.desc,
    tags: info.tags,
    channelName: "Jable · TNJKL",
    totalEpisode: 1,
    episodeCount: 1,
  };
  const cast = detailCast(r.body);
  if (cast.length > 0) drama.cast = cast;
  return {
    drama: drama,
    chapters: [
      {
        id: host.chapterId(vid, "1"),
        source: host.source,
        // Plain-number episode titles (user convention 2026-12-03): a
        // single-item video is episode "1". Id/URLs untouched.
        title: "1",
        name: "1",
        currentEpisode: 1,
        episode: 1,
        videoUrl: hls ? "jable://" + vid : vid + "|nosource",
        referer: pageUrl,
        pageUrl: pageUrl,
      },
    ],
  };
}

function resolveMedia(task) {
  const st = loadState();
  const prefix = host.source + ":";
  let vid = "";
  if (task && task.dramaId && String(task.dramaId).indexOf(prefix) === 0) {
    vid = String(task.dramaId).slice(prefix.length).trim();
  }
  if (!vid && task && task.chapter && task.chapter.videoUrl) {
    const vu = String(task.chapter.videoUrl);
    if (vu.indexOf("jable://") === 0) vid = vu.slice("jable://".length);
    else {
      const bar = vu.indexOf("|");
      vid = bar > 0 ? vu.slice(0, bar) : vu;
    }
  }
  vid = String(vid || "")
    .replace(/^\/+|\/+$/g, "")
    .replace(/^videos\//, "")
    .toLowerCase();
  if (!vid) throw new Error("播放信息无效，请返回详情重试");
  if (task && task.chapter && String(task.chapter.videoUrl || "").indexOf("|nosource") >= 0) {
    throw new Error("该条目没有可用片源");
  }
  const r = fetchHtml(st, "/videos/" + vid + "/", false);
  const url = pickStream(r.body);
  if (!url || !/^https?:\/\//i.test(url)) {
    throw new Error("页面里没有找到播放地址（可能被 Cloudflare 拦截或站点改版）");
  }
  return host.prepareWebMedia({ url: url, referer: SITE + "/" }, "Jable");
}

// ---- 扩展 API（1.2.10）：suggestions / recommendations / cover /
// metadata / catalogState（manifest capabilities 同名，同版出货）。
// 旧流程一字不改，新函数只在 app 调用时运行。session cookie 仍只存
// host state（"session"），绝不写入 catalogState。

const SUGGEST_LIMIT = 10;
const SUGGEST_CACHE_MS = 5 * 60 * 1000;
const SUGGEST_EMPTY_CACHE_MS = 60 * 1000;
const CATALOG_STATE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

function isRecordValue(v) {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

function cacheGetJson(key) {
  try {
    if (typeof host.cacheGet !== "function") return null;
    const raw = host.cacheGet(key);
    if (typeof raw !== "string" || raw === "") return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function cacheSetJson(key, value, ttlMs) {
  try {
    if (typeof host.cacheSet === "function") {
      host.cacheSet(key, JSON.stringify(value), ttlMs);
    }
  } catch (e) {
    // 缓存只是尽力而为
  }
}

// suggestions：打字时触发，必须 cache-first 且 fail-soft（任何失败回 []，
// 绝不抛错，尤其不能把 Cloudflare 挑战抛出去触发自愈引导）。
// 来源 (a)：内存 ROUTE_BY_TAG 的 label 前缀匹配（零请求，缓存热时质量
// 最好）；来源 (b)：search(1, q) 的标题（search 最多试 3 个候选 URL，
// 故按 query 硬缓存；挑战时 soft fetch 回空，照样只回 []）。
function suggestions(query) {
  try {
    const q = String(query || "").trim();
    if (!q || q.length > 256) return [];
    const cacheKey = "suggest:" + q;
    const cached = cacheGetJson(cacheKey);
    if (Array.isArray(cached)) return cached;

    const out = [];
    const seen = {};
    const qLower = q.toLowerCase();
    for (let i = 0; i < ROUTE_ORDER.length && out.length < SUGGEST_LIMIT; i++) {
      const label = ROUTE_ORDER[i];
      const bare = label.replace(ACTRESS_PREFIX_RE, "");
      if (label.toLowerCase().indexOf(qLower) === 0 || bare.toLowerCase().indexOf(qLower) === 0) {
        if (label !== q && !seen[label]) {
          seen[label] = 1;
          out.push(label);
        }
      }
    }
    if (out.length) {
      cacheSetJson(cacheKey, out, SUGGEST_CACHE_MS);
      return out;
    }

    const titles = [];
    try {
      const r = search(1, q);
      const items = (r && r.items) || [];
      for (let i = 0; i < items.length && titles.length < SUGGEST_LIMIT; i++) {
        const t = String((items[i] && items[i].title) || "").trim();
        if (t && t !== q && !seen[t]) {
          seen[t] = 1;
          titles.push(t);
        }
      }
    } catch (e) {
      titles.length = 0;
    }
    cacheSetJson(cacheKey, titles, titles.length ? SUGGEST_CACHE_MS : SUGGEST_EMPTY_CACHE_MS);
    return titles;
  } catch (e) {
    return [];
  }
}

// recommendations：本站没有推荐接口，用 /hot/ 时段排序合成（sort_by
// 机制 2026-11-25 Edge 实测：无参数＝本周、video_viewed＝所有时间、
// video_viewed_month＝本月；video_viewed_today 同机制推断，未点击核实）。
// genre："" / "find_drama"（app 固定 token）＝本周热门；时段 token＝
// /hot/ 对应时段；分类 id（同 validCategory）＝该分类列表；未知值回落
// 本周热门。cursor＝页码（数字）。
const HOT_PERIOD_TOKENS = ["video_viewed", "video_viewed_month", "video_viewed_today", "video_viewed_week"];

function recommendationTarget(genre) {
  const g = typeof genre === "string" ? genre.trim() : "";
  if (!g || g === "find_drama") return { catId: "hot", sortBy: "" };
  if (HOT_PERIOD_TOKENS.indexOf(g) >= 0) {
    return { catId: "hot", sortBy: g === "video_viewed_week" ? "" : g };
  }
  if (validCategory(g)) return { catId: normalizeCatId(g), sortBy: "" };
  return { catId: "hot", sortBy: "" };
}

function recommendationPage(cursor) {
  let page = 1;
  if (typeof cursor === "number" && isFinite(cursor) && cursor > 0) {
    page = Math.floor(cursor);
  } else if (typeof cursor === "string" && /^\d+$/.test(cursor.trim())) {
    page = parseInt(cursor.trim(), 10);
  } else if (isRecordValue(cursor) && typeof cursor.page === "number" && isFinite(cursor.page) && cursor.page > 0) {
    page = Math.floor(cursor.page);
  }
  if (page < 1) page = 1;
  if (page > 100000) page = 100000;
  return page;
}

function validRecommendation(genre, cursor) {
  // Quick call（5 秒超时）：只做形状校验，绝不发请求。未知 genre 一律
  // 回落本周热门（recommendationTarget），故不抛错，免得 app 换 token
  // 就整条推荐流失效。
  recommendationTarget(genre);
  recommendationPage(cursor);
  return null;
}

function recommendations(genre, cursor, seen) {
  const target = recommendationTarget(genre);
  const page = recommendationPage(cursor);
  const st = loadState();
  const got = fetchListPage(st, target.catId, page, target.sortBy);
  const exclude = {};
  if (Array.isArray(seen)) {
    const prefix = host.source + ":";
    for (let i = 0; i < seen.length; i++) {
      const raw = typeof seen[i] === "string" ? seen[i].trim() : "";
      if (!raw) continue;
      exclude[raw] = 1;
      if (raw.indexOf(prefix) === 0) exclude[raw.slice(prefix.length)] = 1;
    }
  }
  const items = got.items.filter(function (item) {
    return !exclude[item.id] && !exclude[item.sourceId];
  });
  return {
    items: items,
    cursor: page + 1,
    hasMore: got.items.length > 0 && hasNext(got.html, page, got.items.length),
  };
}

function extendedVid(drama, sourceID) {
  let vid = typeof sourceID === "string" ? sourceID.trim() : "";
  if (!vid && isRecordValue(drama) && typeof drama.sourceId === "string") {
    vid = drama.sourceId.trim();
  }
  if (!vid && isRecordValue(drama) && typeof drama.id === "string") {
    const prefix = host.source + ":";
    if (drama.id.indexOf(prefix) === 0) vid = drama.id.slice(prefix.length).trim();
  }
  vid = vid.replace(/^\/+|\/+$/g, "").replace(/^videos\//, "").toLowerCase();
  return /^[a-z0-9][a-z0-9\-]{0,79}$/.test(vid) ? vid : "";
}

function fetchDetailInfoSoft(vid) {
  const st = loadState();
  const r = fetchHtml(st, "/videos/" + vid + "/", true);
  if (!r.ok) return null;
  return detailInfo(r.body);
}

// coverAddress：drama 已带封面就原样回（本模块产出的封面已经过
// normalizeCover 的 Photon 裁剪，再加工会双重包裹）；没有才抓详情页
// 取 og:image（detailInfo 内部已做 normalizeCover）。
function coverAddress(drama, sourceID) {
  if (isRecordValue(drama)) {
    const existing = typeof drama.cover === "string" ? drama.cover.trim() : "";
    if (existing) return existing;
    const existingUrl = typeof drama.coverUrl === "string" ? drama.coverUrl.trim() : "";
    if (existingUrl) return existingUrl;
  }
  const vid = extendedVid(drama, sourceID);
  if (!vid) throw new Error("Jable 影片 ID 无效");
  const info = fetchDetailInfoSoft(vid);
  if (!info) throw new Error("Jable 封面获取失败");
  return info.cover || "";
}

function needsExtraMetadata(drama) {
  // Quick call：不发请求。app 传 LibraryDrama，简介键是 description
  // （intro/desc 一并认，兼容 Drama 形状）。detail() 只提供 desc +
  // tags，没有 onlineDate——绝不能拿它当条件，否则永远重抓。
  if (!isRecordValue(drama)) return false;
  const hasDesc = [drama.description, drama.intro, drama.desc].some(function (v) {
    return typeof v === "string" && v.trim() !== "";
  });
  const hasTags = Array.isArray(drama.tags) && drama.tags.length > 0;
  return !hasDesc || !hasTags;
}

function extraMetadata(drama, sourceID) {
  // patch 与 detail() 的 drama 同形；app 只在 patch.id === drama.id 时
  // 合并。失败一律回 null（不抛错）。
  try {
    const vid = extendedVid(drama, sourceID);
    if (!vid) return null;
    const info = fetchDetailInfoSoft(vid);
    if (!info) return null;
    const dramaId =
      isRecordValue(drama) && typeof drama.id === "string" && drama.id.trim() !== ""
        ? drama.id
        : host.dramaId(vid);
    return {
      id: dramaId,
      source: host.source,
      sourceId: vid,
      title: info.title || vid,
      name: info.title || vid,
      cover: info.cover,
      coverUrl: info.cover,
      intro: info.desc,
      desc: info.desc,
      tags: info.tags,
      channelName: "Jable · TNJKL",
      totalEpisode: 1,
      episodeCount: 1,
    };
  } catch (e) {
    return null;
  }
}

// catalogState：持久化 label→路由缓存（ROUTE_BY_TAG/ROUTE_ORDER，上限
// ROUTE_CACHE_MAX 同内存版）+ FIRST_ITEM_BY_ROUTE，让重启后点标签仍
// 直达 /models|tags|categories/ 页，不用退回关键词搜索。Quick call：
// 只序列化内存状态，不发请求；绝不含 cookie/session。
function catalogState() {
  try {
    if (!ROUTE_ORDER.length) return {};
    const entries = [];
    for (let i = 0; i < ROUTE_ORDER.length && entries.length < ROUTE_CACHE_MAX; i++) {
      const label = ROUTE_ORDER[i];
      const route = ROUTE_BY_TAG[label];
      if (typeof route === "string" && route) entries.push([label, route]);
    }
    if (!entries.length) return {};
    const firstItems = [];
    const routes = Object.keys(FIRST_ITEM_BY_ROUTE);
    for (let i = 0; i < routes.length && firstItems.length < ROUTE_CACHE_MAX; i++) {
      const firstId = FIRST_ITEM_BY_ROUTE[routes[i]];
      if (typeof firstId === "string" && firstId) firstItems.push([routes[i], firstId]);
    }
    return { v: 1, ts: Date.now(), entries: entries, firstItems: firstItems };
  } catch (e) {
    return {};
  }
}

function restoreCatalogState(raw) {
  // 校验形状与时效，只补内存里没有的条目（不覆盖更新的内存状态），
  // 任何损坏/过期/超大状态静默忽略。绝不抛错，绝不发请求。
  try {
    if (!isRecordValue(raw) || raw.v !== 1) return;
    const ts = raw.ts;
    if (typeof ts !== "number" || !isFinite(ts) || ts <= 0) return;
    const now = Date.now();
    if (ts > now || now - ts > CATALOG_STATE_MAX_AGE_MS) return;
    if (!Array.isArray(raw.entries) || raw.entries.length > ROUTE_CACHE_MAX * 2) return;
    for (let i = 0; i < raw.entries.length; i++) {
      const pair = raw.entries[i];
      if (!Array.isArray(pair) || pair.length !== 2) continue;
      const label = typeof pair[0] === "string" ? pair[0].trim() : "";
      const route = extractRoutePath(typeof pair[1] === "string" ? pair[1] : "");
      if (!label || label.length > 48 || !route) continue;
      if (!Object.prototype.hasOwnProperty.call(ROUTE_BY_TAG, label)) {
        rememberRoute(label, route);
      }
    }
    if (Array.isArray(raw.firstItems) && raw.firstItems.length <= ROUTE_CACHE_MAX * 2) {
      for (let i = 0; i < raw.firstItems.length; i++) {
        const pair = raw.firstItems[i];
        if (!Array.isArray(pair) || pair.length !== 2) continue;
        const route = extractRoutePath(typeof pair[0] === "string" ? pair[0] : "");
        const firstId = typeof pair[1] === "string" ? pair[1].trim().toLowerCase() : "";
        if (!route || !/^[a-z0-9][a-z0-9\-]{0,79}$/.test(firstId)) continue;
        if (!Object.prototype.hasOwnProperty.call(FIRST_ITEM_BY_ROUTE, route)) {
          FIRST_ITEM_BY_ROUTE[route] = firstId;
        }
      }
    }
  } catch (e) {
    // 损坏状态不能拖垮目录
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
  catalogState: catalogState,
  restoreCatalogState: restoreCatalogState,
};
