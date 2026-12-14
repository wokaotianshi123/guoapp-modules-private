const siteName = "绿果短剧";
const site = "https://www.lvguodj.com";
const apiBase = site + "/api/v1";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36";

const CATS = [
  { id: "latest", name: "最新上架", params: {}, fixedSort: true },
  { id: "hot", name: "播放最多", params: { sort: "views" }, fixedSort: true },
  { id: "mochuang", name: "魔创", params: { category: "魔创" } },
  { id: "manju", name: "漫剧", params: { category: "漫剧" } },
  { id: "mogai", name: "魔改", params: { category: "魔改" } },
  { id: "wuye", name: "午夜", params: { category: "午夜" } },
  { id: "reye", name: "热夜", params: { category: "热夜" } }
];

const FILTER_GROUPS = [
  {
    id: "sort",
    name: "排序",
    options: [
      { id: "latest", name: "最新" },
      { id: "views", name: "播放最多" }
    ]
  }
];

let ageToken = "";
let ageTokenAt = 0;

function textOf(v) { return v === undefined || v === null ? "" : String(v); }

function truncate(t, n) {
  const a = Array.from(textOf(t));
  return a.length <= n ? textOf(t) : a.slice(0, n).join("") + "…";
}

function cleanText(t) {
  return textOf(t).replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}

function assertPage(page) {
  const n = Math.floor(Number(page));
  if (!isFinite(n) || n < 1 || n > 2000) throw new Error("绿果短剧 页码无效");
  return n;
}

function assertId(v) {
  const n = Math.floor(Number(v));
  if (!isFinite(n) || n < 1 || n > 99999999) throw new Error("绿果短剧 内容 ID 无效");
  return n;
}

function ensureAgeToken(forceRefresh) {
  if (!forceRefresh && ageToken !== "" && (Date.now() - ageTokenAt) < 6 * 3600 * 1000) return ageToken;
  const res = host.fetch({
    method: "POST",
    url: apiBase + "/age/confirm",
    headers: {
      "User-Agent": UA,
      "Content-Type": "application/json",
      "Accept": "application/json, text/plain, */*",
      "Origin": site,
      "Referer": site + "/age-gate"
    },
    body: "{}",
    timeoutMs: 15000,
    direct: true
  });
  if (res && typeof res.body === "string" && res.status === 200) {
    let j = null;
    try { j = JSON.parse(res.body); } catch (e) { j = null; }
    const t = j && j.data && j.data.token ? textOf(j.data.token) : "";
    if (t !== "") {
      ageToken = t;
      ageTokenAt = Date.now();
    }
  }
  return ageToken;
}

function fetchJson(path, params, options) {
  const opt = options || {};
  const qp = [];
  const p = params || {};
  for (const k in p) {
    const v = p[k];
    if (v === undefined || v === null || v === "") continue;
    qp.push(encodeURIComponent(k) + "=" + encodeURIComponent(String(v)));
  }
  const url = apiBase + path + (qp.length ? "?" + qp.join("&") : "");
  let res = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const tok = ensureAgeToken(attempt > 0);
    const headers = {
      "User-Agent": UA,
      "Accept": "application/json, text/plain, */*",
      "Origin": site,
      "Referer": site + (opt.referer || "/")
    };
    if (tok !== "") headers["X-Age-Token"] = tok;
    res = host.fetch({
      method: "GET",
      url: url,
      headers: headers,
      timeoutMs: 20000,
      direct: true,
      acceptStatus: [400, 403, 404, 500]
    });
    if (res && res.status === 403 && attempt === 0) {
      ageToken = "";
      ageTokenAt = 0;
      continue;
    }
    break;
  }
  if (!res || typeof res.body !== "string") {
    const e = new Error("绿果短剧 接口无响应");
    e.network = true;
    throw e;
  }
  if (res.status === 403) {
    const e = new Error("绿果短剧 需要年龄确认或权限");
    e.network = true;
    e.status = 403;
    throw e;
  }
  if (res.status === 404) {
    const e = new Error("绿果短剧 没有这个内容");
    e.notFound = true;
    throw e;
  }
  if (res.status !== 200) {
    const e = new Error("绿果短剧 接口异常（HTTP " + res.status + "）");
    e.network = true;
    e.status = res.status;
    throw e;
  }
  let j = null;
  try { j = JSON.parse(res.body); } catch (err) { j = null; }
  if (!j || typeof j !== "object") throw new Error("绿果短剧 接口返回异常");
  return j;
}

function isFreeDrama(raw) {
  return textOf(raw && raw.watch_permission).trim() === "free";
}

function toDrama(raw) {
  if (!raw || typeof raw !== "object") return null;
  const id = Number(raw.id);
  if (!isFinite(id) || id <= 0) return null;
  const eps = Number(raw.episode_count || raw.total_episodes || 1);
  const cat = cleanText(raw.category) || "";
  const sub = [
    cat,
    eps > 1 ? (eps + " 集") : "",
    raw.creator_nickname ? ("作者 " + cleanText(raw.creator_nickname)) : "",
    isFreeDrama(raw) ? "" : "原站需会员 · 本站直连可看"
  ].filter((v) => v !== "").join(" · ");
  const tags = [];
  if (cat) tags.push(cat);
  if (cleanText(raw.tags)) {
    cleanText(raw.tags).split(",").forEach((t) => {
      const ct = cleanText(t);
      if (ct && tags.indexOf(ct) < 0 && tags.length < 8) tags.push(ct);
    });
  }
  return {
    id: host.dramaId(String(id)),
    source: host.source,
    sourceId: String(id),
    title: truncate(cleanText(raw.title), 200),
    name: truncate(cleanText(raw.title), 200),
    desc: sub,
    intro: cleanText(raw.description) || sub,
    cover: textOf(raw.cover_url || ""),
    coverUrl: textOf(raw.cover_url || ""),
    categoryName: cat,
    channelName: siteName,
    tags: tags,
    episodeCount: eps > 0 ? eps : 1,
    totalEpisode: eps > 0 ? eps : 1
  };
}

function categoryFor(id) {
  const key = textOf(id).trim();
  if (key === "") return CATS[0];
  for (const c of CATS) if (c.id === key || c.name === key) return c;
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
    m = /^(\d{1,4})$/.exec(str);
    if (m) return Number(m[1]);
  }
  return 1;
}

function cdnUrl(episodeId) {
  const n = Number(episodeId);
  if (!isFinite(n) || n <= 0) return "";
  return "https://cdn.lvguodj.com/hls/" + n + "/master.m3u8";
}

function probeHls(url) {
  try {
    const res = host.fetch({
      method: "GET",
      url: url,
      headers: { "User-Agent": UA, "Referer": site + "/", "Accept": "*/*" },
      timeoutMs: 12000,
      direct: true
    });
    return !!res && res.status === 200 && String(res.body || "").indexOf("#EXTM3U") >= 0;
  } catch (e) {
    return false;
  }
}

function playUrlOf(dramaId, episodeId) {
  try {
    const j = fetchJson("/dramas/" + dramaId + "/episodes/" + episodeId + "/play-url", null, { referer: "/dramas/" + dramaId });
    return textOf(j && j.data && j.data.url);
  } catch (e) {
    return "";
  }
}

function fetchEpisodes(dramaId) {
  const j = fetchJson("/dramas/" + dramaId + "/episodes", null, { referer: "/dramas/" + dramaId });
  return Array.isArray(j.data) ? j.data : (j.data && Array.isArray(j.data.items) ? j.data.items : []);
}

function episodeOf(list, n) {
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    if (!e) continue;
    if (Number(e.episode_number) === n) return e;
  }
  const idx = n - 1;
  return idx >= 0 && idx < list.length ? list[idx] : null;
}

function categories() {
  return CATS.map((c) => ({ id: c.id, name: c.name }));
}

function validCategory(id) {
  return !!categoryFor(textOf(id).trim());
}

function filters(category) {
  const cat = categoryFor(category);
  if (!cat || cat.fixedSort) return [];
  return FILTER_GROUPS;
}

function catalogPage(page, category, activeFilters) {
  const current = assertPage(page);
  const cat = categoryFor(category);
  if (!cat) throw new Error("绿果短剧 分类无效");
  const params = { page: current, limit: 20 };
  for (const k in cat.params) params[k] = cat.params[k];
  if (!cat.fixedSort && activeFilters && activeFilters.sort === "views") {
    params.sort = "views";
  }
  const j = fetchJson("/dramas", params, { referer: "/" });
  const raw = Array.isArray(j.data) ? j.data : (Array.isArray(j.items) ? j.items : []);
  const items = raw.map(toDrama).filter((v) => v !== null);
  const total = Number(j.total || 0);
  if (items.length === 0) {
    return { items: [], hasMore: false };
  }
  return {
    items: items,
    hasMore: total > 0 ? current * 20 < total : items.length >= 20
  };
}

function search(page, query) {
  const current = assertPage(page);
  const q = cleanText(query);
  if (q === "" || Array.from(q).length > 60) {
    return { items: [], hasMore: false };
  }
  const j = fetchJson("/dramas", { q: q, page: current, limit: 20 }, { referer: "/search" });
  const raw = Array.isArray(j.data) ? j.data : [];
  const items = raw.map(toDrama).filter((v) => v !== null);
  const total = Number(j.total || 0);
  if (items.length === 0) {
    return { items: [], hasMore: false };
  }
  return {
    items: items,
    hasMore: total > 0 ? current * 20 < total : items.length >= 20
  };
}

function detail(sourceId) {
  const id = assertId(sourceId);
  const j = fetchJson("/dramas/" + id, null, { referer: "/dramas/" + id });
  const info = j.data || {};
  if (!info || typeof info !== "object" || !info.id) throw new Error("绿果短剧 详情解析失败");
  const eps = fetchEpisodes(id);
  const count = eps.length || 1;
  const declared = Number(info.total_episodes || 0);
  const epText = declared > count ? (count + " 集（标注 " + declared + " 集）") : (count + " 集");
  const desc = [
    cleanText(info.category) || "",
    epText,
    info.creator_nickname ? ("作者 " + cleanText(info.creator_nickname)) : "",
    isFreeDrama(info) ? "免费" : "原站第 2 集起需会员 · 本站直连可看"
  ].filter((v) => v !== "").join(" · ");
  const chapters = [];
  for (let n = 1; n <= Math.min(count, 999); n++) {
    const e = episodeOf(eps, n);
    const no = e && e.episode_number ? Number(e.episode_number) : n;
    chapters.push({
      id: host.chapterId(String(id), no),
      source: host.source,
      title: "第 " + no + " 集",
      name: "第 " + no + " 集",
      currentEpisode: no,
      episodeNumber: no,
      index: no,
      pageUrl: site + "/dramas/" + id + "?ep=" + no
    });
  }
  return {
    drama: {
      id: host.dramaId(String(id)),
      source: host.source,
      sourceId: String(id),
      title: truncate(cleanText(info.title), 200),
      name: truncate(cleanText(info.title), 200),
      desc: desc,
      intro: cleanText(info.description) || desc,
      cover: textOf(info.cover_url || ""),
      coverUrl: textOf(info.cover_url || ""),
      categoryName: cleanText(info.category) || "",
      channelName: siteName,
      episodeCount: chapters.length,
      totalEpisode: chapters.length,
      tags: cleanText(info.tags) ? cleanText(info.tags).split(",").map(cleanText).filter(Boolean).slice(0, 8) : []
    },
    chapters: chapters
  };
}

function resolveMedia(task) {
  const dramaId = textOf(task && task.dramaId).trim();
  const sep = dramaId.indexOf(":");
  const id = assertId(sep < 0 ? "" : dramaId.slice(sep + 1));
  const want = Math.max(1, Math.min(pickEpisode(task), 999));
  const eps = fetchEpisodes(id);
  if (eps.length === 0) throw new Error("绿果短剧 这一部没有剧集");
  const e = episodeOf(eps, want);
  if (!e) throw new Error("绿果短剧 没有这一集");
  const epId = assertId(e.id);
  const url = cdnUrl(epId) !== "" && probeHls(cdnUrl(epId)) ? cdnUrl(epId) : playUrlOf(id, epId);
  if (url === "") throw new Error("绿果短剧 这一集还没有播放资源");
  const no = e.episode_number ? Number(e.episode_number) : want;
  const cid = host.chapterId(String(id), no);
  return host.prepareWebMedia({
    id: cid,
    episode: no,
    url: url,
    referer: site + "/",
    kind: "hls",
    headers: { "Referer": site + "/", "User-Agent": UA, "X-Age-Token": ensureAgeToken() },
    variants: [{ id: cid, url: url, referer: site + "/", kind: "hls", quality: 720 }]
  }, siteName);
}

function suggestions(query) {
  try {
    const q = cleanText(query);
    if (!q || Array.from(q).length > 60) return [];
    const cacheKey = "suggest:" + q;
    try {
      const cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) return parsed;
      } else if (Array.isArray(cached)) {
        return cached;
      }
    } catch (_) {}
    const res = search(1, q);
    const out = [];
    for (let i = 0; i < res.items.length && out.length < 8; i++) {
      const t = textOf(res.items[i] && res.items[i].title).trim();
      if (t && t !== q && out.indexOf(t) < 0) out.push(t);
    }
    try {
      host.cacheSet(cacheKey, JSON.stringify(out), 2 * 60 * 1000);
    } catch (_) {}
    return out;
  } catch (e) {
    return [];
  }
}

function validRecommendation() {
  return true;
}

function recommendations(genre, cursor, seen) {
  const page = (typeof cursor === "number" && cursor > 0) ? Math.floor(cursor) : 1;
  const exclude = {};
  if (Array.isArray(seen)) {
    seen.forEach((v) => { exclude[String(v)] = true; });
  }
  const catId = categoryFor(genre) ? categoryFor(genre).id : "hot";
  const res = catalogPage(page, catId);
  const items = res.items.filter((it) => !exclude[it.id] && !exclude[it.sourceId]);
  return { items: items, cursor: page + 1, hasMore: res.hasMore };
}

function rankingPage(boardId, page) {
  const catId = boardId === "lvguo-new" ? "latest" : "hot";
  const res = catalogPage(page, catId);
  return { items: res.items, hasMore: res.hasMore };
}

function coverAddress(drama, sourceId) {
  if (drama && (drama.cover || drama.coverUrl)) {
    return drama.cover || drama.coverUrl;
  }
  const sid = textOf(sourceId || (drama && drama.sourceId)).trim();
  if (!sid) return "";
  return detail(sid).drama.cover;
}

function needsExtraMetadata(drama) {
  if (!drama) return false;
  return !drama.intro || drama.intro === drama.desc || !Array.isArray(drama.tags) || drama.tags.length === 0;
}

function extraMetadata(drama, sourceId) {
  try {
    const sid = textOf(sourceId || (drama && drama.sourceId)).trim();
    if (!sid) return null;
    return detail(sid).drama;
  } catch (e) {
    return null;
  }
}

module.exports = {
  categories: categories,
  validCategory: validCategory,
  filters: filters,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia,
  suggestions: suggestions,
  validRecommendation: validRecommendation,
  recommendations: recommendations,
  rankingPage: rankingPage,
  coverAddress: coverAddress,
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata
};
