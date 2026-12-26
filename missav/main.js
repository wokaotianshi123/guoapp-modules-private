// 線路池：熱門域名最先被牆，冷門鏡像排前面；成功的線路記入
// missav-origin 與 missav-origin-rank，下次優先。候選域名須寫進 manifest hosts。
const mirrorOrigins = [
  "https://missav.mrst.cc",
  "https://missav.mrst.one",
  "https://missav.click",
  "https://missav.study",
  "https://missav.bar",
  "https://missav.surf",
  "https://thisav66.com",
  "https://www.njavtv01.com",
  "https://missav.courses",
  "https://missav.homes",
  "https://missav.rest",
  "https://missav.media",
  "https://missav.living",
  "https://missav.forum",
  "https://missav.world",
  "https://missav.team",
  "https://missav.fans",
  "https://www-missav.com",
  "https://www.missav.art",
  "https://www.thisav.pw",
  "https://www.thisav33.com",
  "https://missav01.com",
];
let siteBaseUrl = mirrorOrigins[0];
const mirrorOriginKey = "missav-origin";
const mirrorRankKey = "missav-origin-rank";
const mirrorRankTtlMs = 30 * 24 * 60 * 60 * 1000;
const streamCacheTtlMs = 15 * 60 * 1000;
const playCacheTtlMs = 15 * 60 * 1000;
const pageFetchBudgetMs = 25000;
// 正常頁面本身會掛 /cdn-cgi/challenge-platform 腳本，不能當驗證頁；只認攔截頁標記。
const challengePattern = /Just a moment|Attention Required!|Enable JavaScript and cookies|__cf_chl|cf-browser-verification|challenge-error-text/i;

function originOfUrl(raw) {
  const parsed = parseAddress(String(raw || ""));
  if (!parsed || !parsed.hostname) {
    return "";
  }
  return "https://" + parsed.hostname;
}

function cachedRank() {
  let raw = "";
  try {
    raw = host.cacheGet(mirrorRankKey);
  } catch (error) {
    raw = "";
  }
  let list = [];
  if (typeof raw === "string" && raw !== "") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        list = parsed;
      }
    } catch (error) {
      list = [];
    }
  } else if (Array.isArray(raw)) {
    list = raw;
  }
  return list.filter((origin) => typeof origin === "string" && mirrorOrigins.includes(origin));
}

function rankOrigin(origin) {
  if (typeof origin !== "string" || !mirrorOrigins.includes(origin)) {
    return;
  }
  const order = [origin].concat(cachedRank().filter((item) => item !== origin));
  try {
    host.cacheSet(mirrorRankKey, JSON.stringify(order), mirrorRankTtlMs);
  } catch (error) {}
}

function currentOrigin() {
  let saved = "";
  try {
    saved = host.cacheGet(mirrorOriginKey);
  } catch (error) {
    saved = "";
  }
  if (typeof saved === "string" && mirrorOrigins.includes(saved)) {
    return saved;
  }
  return siteBaseUrl;
}

function rememberOrigin(origin) {
  if (typeof origin !== "string" || origin === "" || !origin.startsWith("https://")) {
    return;
  }
  if (!mirrorOrigins.includes(origin)) {
    return;
  }
  siteBaseUrl = origin;
  try {
    host.cacheSet(mirrorOriginKey, origin, 0);
  } catch (error) {}
}

// App 只經 fetchText/fetchPlaylist 記錄 preferredSite，host.fetch 不記；
// 讀一次即可把「app 內已確認可用」的線路排到前面。
function preferredOrigin() {
  try {
    const site = originOfUrl(host.preferredSite());
    if (site !== "" && mirrorOrigins.includes(site)) {
      return site;
    }
  } catch (error) {}
  return "";
}

function originOfFinal(url, fallback) {
  const origin = originOfUrl(url);
  if (origin !== "" && mirrorOrigins.includes(origin)) {
    return origin;
  }
  return fallback;
}

function orderedOrigins() {
  const list = [];
  const add = (origin) => {
    if (typeof origin === "string" && origin !== "" && mirrorOrigins.includes(origin) && !list.includes(origin)) {
      list.push(origin);
    }
  };
  add(currentOrigin());
  add(preferredOrigin());
  for (const origin of cachedRank()) {
    add(origin);
  }
  for (const origin of mirrorOrigins) {
    add(origin);
  }
  return list;
}

function forgetOrigin() {
  siteBaseUrl = preferredOrigin() || mirrorOrigins[0];
  try {
    host.cacheSet(mirrorOriginKey, "", 0);
  } catch (error) {}
}

// 鏡像返回 200 但內容不是站點頁面（維護頁、廣告跳轉）時換線；
// 詳情頁有 og:title，列表頁有 thumbnail 卡，登入頁有空 h1。
function looksLikePage(body) {
  return body.includes("og:title") || body.includes("thumbnail") || /<h1[\s>]/i.test(body);
}

function fetchPageBundle(address) {
  const parsed = parseAddress(address);
  if (!parsed) {
    throw new Error("MissAV 页面地址无效");
  }
  const path = parsed.path + (parsed.query ? "?" + parsed.query : "");
  const failures = [];
  const started = Date.now();
  const origins = orderedOrigins();
  for (let index = 0; index < origins.length; index++) {
    const origin = origins[index];
    if (index > 0 && Date.now() - started > pageFetchBudgetMs) {
      failures.push("线路探测超时");
      break;
    }
    try {
      const response = host.fetch({
        url: origin + path,
        headers: {
          Referer: origin + "/",
          "User-Agent": userAgent,
          "Accept-Language": "zh-CN,zh;q=0.9",
        },
        timeoutMs: index < 4 ? 5500 : 4000,
        limit: 3 * 1024 * 1024,
        followRedirects: true,
        anyStatus: true,
      });
      const body = typeof response.body === "string" ? response.body : "";
      const status = response.status || 0;
      // 單一鏡像 404 只代表這條線沒有此頁，繼續試；全部 404 才算下架。
      if (status < 200 || status > 299 || body.length < 500) {
        failures.push(origin + " HTTP " + status);
        continue;
      }
      if (challengePattern.test(body.slice(0, 8000))) {
        failures.push(origin + " 触发 Cloudflare 验证");
        continue;
      }
      if (!looksLikePage(body)) {
        failures.push(origin + " 返回非页面内容");
        continue;
      }
      const finalOrigin = originOfFinal(response.url, origin);
      rememberOrigin(finalOrigin);
      rankOrigin(finalOrigin);
      const finalUrl = typeof response.url === "string" && /^https?:\/\//.test(response.url) ? response.url : origin + path;
      return { body, url: finalUrl };
    } catch (error) {
      failures.push(origin + " " + (error && error.message ? error.message : "请求失败"));
    }
  }
  forgetOrigin();
  if (failures.length > 0 && failures.every((item) => / HTTP (?:404|410)$/.test(item))) {
    throw new Error("MissAV 影片不存在或已下架：" + failures[0]);
  }
  throw new Error("MissAV 所有线路均不可用（已试 " + failures.length + " 条）：" + failures.slice(0, 3).join("；"));
}

function fetchPage(address) {
  return fetchPageBundle(address).body;
}
const userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36";
const channel = "MissAV";

const slugPattern = /^[a-z0-9][a-z0-9._-]{0,127}$/;
const cardPattern = /\/(?:dm[0-9]+\/)?cn\/([a-z0-9][a-z0-9._-]{0,127})\/?$/;
const genrePattern = /\/(?:dm[0-9]+\/)?(?:cn\/)?genres\/([^/?#]+)\/?$/;
const tagPattern = /\/(?:dm[0-9]+\/)?(?:cn\/)?tags\/([^/?#]+)\/?$/;
const actressPattern = /\/(?:dm[0-9]+\/)?(?:cn\/)?actresses\/([^/?#]+)\/?$/;
const seriesPattern = /\/(?:dm[0-9]+\/)?(?:cn\/)?series\/([^/?#]+)\/?$/;
const makerPattern = /\/(?:dm[0-9]+\/)?(?:cn\/)?makers\/([^/?#]+)\/?$/;
const labelPattern = /\/(?:dm[0-9]+\/)?(?:cn\/)?labels\/([^/?#]+)\/?$/;
const directorPattern = /\/(?:dm[0-9]+\/)?(?:cn\/)?directors\/([^/?#]+)\/?$/;
const specialPathPattern = /\/(?:dm[0-9]+\/)?(?:cn\/)?(chinese-subtitle|uncensored-leak|english-subtitle|fc2|siro|luxu|gana|maan|scute|ara|heyzo|tokyohot|1pondo|caribbeancom|caribbeancompr|10musume|pacopacomama|gachinco|xxxav|marriedslash|naughty4610|naughty0930|madou)\/?$/i;
const actressTagPrefixPattern = /^(?:女优|女優|演员|演員|actress)\s*[:：]?\s*/i;

// 詳情頁女優 tag 嘅名係「中文名（日文名）」格式（例：香山美櫻 (香山美桜)），
// 但站方女優 slug 只用中文名部分；括號及之後成段唔要（半形 (...) 同
// 全形 （...） 都處理，以第一個括號為準）。
function stripBracketSuffix(name) {
  const cut = name.search(/[（(]/);
  return cut === -1 ? name : name.slice(0, cut).trim();
}
const pagePattern = /[?&]page=([0-9]{1,7})/;
const mediaPattern = /https?:\/\/[^\s"'<>\\]+\.m3u8(?:\?[^\s"'<>\\]*)?/i;
const packedPattern = /eval\(function\(p,a,c,k,e,[a-zA-Z0-9_$]+\)\{.*?\}\('((?:[^'\\]|\\.)*)',([0-9]+),([0-9]+),'((?:[^'\\]|\\.)*)'\.split\('\|'\)/gs;

const actressTagPrefix = "女优:";
const maxCacheEntries = 800;
const routeByTag = new Map([
  ["中文字幕", "/cn/chinese-subtitle"],
  ["无码流出", "/cn/uncensored-leak"],
  ["無碼流出", "/cn/uncensored-leak"],
  ["无码破解", "/cn/uncensored-leak"],
  ["無碼破解", "/cn/uncensored-leak"],
  ["英语字幕", "/cn/english-subtitle"],
  ["英語字幕", "/cn/english-subtitle"],
  ["麻豆传媒", "/cn/madou"],
  ["麻豆傳媒", "/cn/madou"],
]);
// Static seed labels stay in code; catalogState() (1.0.86) persists only
// the learned entries beyond these.
const routeSeedKeys = new Set(routeByTag.keys());
// badges 只出兩個版本標籤（1.0.293，用戶指定）：中文字幕、
// 无码流出（站方簡體形；app 顯示時跟用戶繁簡設定轉換）。
// 繁體寫法歸一返簡體形，確保同一標籤唔會出兩種寫法。
const versionBadgeLabels = new Map([
  ["中文字幕", "中文字幕"],
  ["无码流出", "无码流出"],
  ["無碼流出", "无码流出"],
]);

function badgesFromFlags(flags) {
  const badges = [];
  for (const flag of flags) {
    const badge = versionBadgeLabels.get(flag);
    if (badge && !badges.includes(badge)) {
      badges.push(badge);
    }
  }
  return badges;
}

// 頂層分類固定路由（1.0.32：跟返站方頂部導航嘅五個影片分類，順序一致；
// 1.0.28 起 categories() 不再刮 /cn/genres）：
// 中文字幕 /cn/chinese-subtitle、观看日本 AV /cn/new（下拉第一項「最近更新」）、
// 素人 /cn/genres/素人（站內類型）、无码影片 /cn/uncensored-leak（下拉第一項）、
// 亚洲 AV /cn/madou（下拉第一項「麻豆傳媒」）。
// 舊 id "madou" 保留（舊版 app 存咗嘅狀態可能用到），解去同一個 /cn/madou。
const topRoutes = new Map([
  ["chinese-subtitle", "/cn/chinese-subtitle"],
  ["japanese-av", "/cn/new"],
  ["uncensored-leak", "/cn/uncensored-leak"],
  ["madou", "/cn/madou"],
  ["asia-av", "/cn/madou"],
  ["素人", "/cn/genres/%E7%B4%A0%E4%BA%BA"],
]);

function rememberRoute(key, routePath) {
  key = String(key || "").trim();
  routePath = String(routePath || "").trim();
  if (key === "" || routePath === "") {
    return;
  }
  if (routeByTag.has(key)) {
    routeByTag.delete(key);
  } else if (routeByTag.size >= maxCacheEntries) {
    const oldestKey = routeByTag.keys().next().value;
    if (oldestKey !== undefined) {
      routeByTag.delete(oldestKey);
    }
  }
  routeByTag.set(key, routePath);
}

function safeDecode(text) {
  try {
    return decodeURIComponent(text);
  } catch (error) {
    return text;
  }
}

function truncate(text, limit) {
  const trimmed = text.trim();
  const characters = Array.from(trimmed);
  return characters.length <= limit ? trimmed : characters.slice(0, limit).join("") + "...";
}

function firstNonEmpty(...values) {
  for (const value of values) {
    if (typeof value === "string" && value.trim() !== "") {
      return value.trim();
    }
  }
  return "";
}

function pad2(value) {
  return value < 10 ? "0" + value : String(value);
}

function normalizeDate(text) {
  const matches = String(text).trim().match(/\d{4}-\d{1,2}-\d{1,2}/g) || [];
  for (const match of matches) {
    const [year, month, day] = match.split("-").map((part) => parseInt(part, 10));
    if (year >= 2000 && year <= 2100 && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return year + "-" + pad2(month) + "-" + pad2(day);
    }
  }
  return "";
}

function validDate(date) {
  const [year, month, day] = date.split("-").map((part) => parseInt(part, 10));
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

function releaseDate(value) {
  value = String(value || "").trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) {
    const stamp = Date.parse(value.replace(/(\.\d{3})\d+/, "$1"));
    if (!isNaN(stamp)) {
      const date = new Date(stamp + 8 * 3600 * 1000);
      value = date.getUTCFullYear() + "-" + pad2(date.getUTCMonth() + 1) + "-" + pad2(date.getUTCDate());
    }
  }
  const date = normalizeDate(value);
  return date !== "" && validDate(date) ? date : "";
}

function parseAddress(raw) {
  try {
    return host.parseUrl(raw);
  } catch (error) {
    return null;
  }
}

function htmlUnescape(text) {
  const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };
  return text.replace(/&(#[xX][0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g, (entity, body) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
    }
    return Object.prototype.hasOwnProperty.call(named, body) ? named[body] : entity;
  });
}

function resolveUrl(base, ref) {
  ref = htmlUnescape(String(ref || "")).trim();
  if (ref === "") {
    return "";
  }
  ref = ref.replace(/\\\//g, "/");
  if (ref.startsWith("//")) {
    return "https:" + ref;
  }
  const parsed = parseAddress(ref);
  if (!parsed) {
    return ref;
  }
  let resolved = parsed.href;
  if (parsed.scheme === "") {
    try {
      resolved = host.resolveUrl(base, ref);
    } catch (error) {
      return ref;
    }
  }
  return resolved.replace(/^http:/, "https:");
}

function pathEscape(text) {
  const kept = { "%24": "$", "%26": "&", "%2B": "+", "%2C": ",", "%3A": ":", "%3B": ";", "%3D": "=", "%40": "@" };
  return encodeURIComponent(text)
    .replace(/[!'()*]/g, (character) => "%" + character.charCodeAt(0).toString(16).toUpperCase())
    .replace(/%(?:24|26|2B|2C|3A|3B|3D|40)/g, (escaped) => kept[escaped]);
}

function htmlTree(body) {
  if (body.length > 4 << 20) {
    throw new Error("站源页面过大");
  }
  const root = host.parseHtml(body);
  const pending = [root];
  while (pending.length > 0) {
    const node = pending.pop();
    for (const child of node.children || []) {
      child.parent = node;
      pending.push(child);
    }
  }
  return root;
}

function htmlNodes(root, match) {
  const found = [];
  if (!root) {
    return found;
  }
  const pending = [root];
  while (pending.length > 0) {
    const node = pending.pop();
    if (match(node)) {
      found.push(node);
    }
    const children = node.children || [];
    for (let index = children.length - 1; index >= 0; index--) {
      pending.push(children[index]);
    }
  }
  return found;
}

function htmlAttr(node, name) {
  return node && node.attrs && typeof node.attrs[name] === "string" ? node.attrs[name] : "";
}

function htmlClass(node, name) {
  return htmlAttr(node, "class").split(/\s+/).includes(name);
}

function htmlFirstClass(root, name) {
  return htmlNodes(root, (node) => htmlClass(node, name))[0] || null;
}

function htmlText(root) {
  const parts = [];
  for (const node of htmlNodes(root, (node) => node.tag === undefined && typeof node.text === "string")) {
    if (node.parent && (node.parent.tag === "script" || node.parent.tag === "style")) {
      continue;
    }
    parts.push(node.text);
  }
  return parts.join(" ").split(/\s+/).filter((part) => part !== "").join(" ");
}

function tagged(...names) {
  return (node) => names.includes(node.tag);
}

function isExcludedDetailAncestor(node) {
  let current = node;
  while (current) {
    if (
      current.tag === "header" ||
      current.tag === "nav" ||
      current.tag === "footer" ||
      current.tag === "aside"
    ) {
      return true;
    }
    if (current.tag === "div" && htmlClass(current, "thumbnail") && htmlClass(current, "group")) {
      return true;
    }
    current = current.parent;
  }
  return false;
}

function validCategory(category) {
  if (category === "") {
    return true;
  }
  return category.length <= 96 && !/[/\\?#\x00\r\n]/.test(category);
}

// Internal wsrv.nl cover transform. Named coverAddressFor (1.0.86) so the
// exported extended-API coverAddress(drama, sourceID) below can keep the
// app-called name; behaviour is unchanged from the old coverAddress(raw).
function coverAddressFor(raw) {
  raw = String(raw || "").trim();
  if (raw === "" || raw.startsWith("data:")) {
    return "";
  }
  const parsed = parseAddress(resolveUrl(siteBaseUrl + "/", raw));
  if (!parsed || (parsed.scheme !== "https" && parsed.scheme !== "http") || parsed.hostname === "" || parsed.userInfo) {
    return "";
  }
  return "https://wsrv.nl/?url=" + encodeURIComponent(parsed.href) + "&w=400&h=560&fit=cover&a=right";
}

function pathMatch(href, pattern) {
  const parsed = parseAddress(String(href || "").trim());
  if (!parsed) {
    return "";
  }
  const match = parsed.path.match(pattern);
  return match ? safeDecode(match[1]).trim() : "";
}

function cardSlug(href) {
  return pathMatch(href, cardPattern);
}

function genreSlug(href) {
  return pathMatch(href, genrePattern);
}

function versionTagsFromSlug(slug) {
  const lower = String(slug || "").toLowerCase();
  const flags = [];
  if (lower.includes("chinese-subtitle")) {
    flags.push("中文字幕");
  }
  if (lower.includes("uncensored-leak")) {
    flags.push("无码流出");
  }
  if (lower.includes("english-subtitle")) {
    flags.push("英语字幕");
  }
  return flags;
}

function metadataOf(document) {
  const metadata = {};
  for (const node of htmlNodes(document, tagged("meta"))) {
    const key = firstNonEmpty(htmlAttr(node, "property"), htmlAttr(node, "name"));
    const value = htmlAttr(node, "content").trim();
    if (key !== "" && value !== "" && !metadata[key]) {
      metadata[key] = value;
    }
  }
  return metadata;
}

function heading(document) {
  for (const node of htmlNodes(document, tagged("h1"))) {
    const text = htmlText(node);
    if (text !== "") {
      return text;
    }
  }
  return "";
}

function poster(document) {
  for (const node of htmlNodes(document, tagged("video"))) {
    const value = htmlAttr(node, "data-poster");
    if (value !== "") {
      return value;
    }
  }
  return "";
}

function cardImage(card) {
  let fallback = null;
  for (const image of htmlNodes(card, tagged("img"))) {
    const source = htmlAttr(image, "data-src");
    if (source !== "" && !source.startsWith("data:")) {
      return image;
    }
    if (fallback === null) {
      const plain = htmlAttr(image, "src");
      if (plain !== "" && !plain.startsWith("data:")) {
        fallback = image;
      }
    }
  }
  return fallback;
}

// 卡片版本標籤：slug 版本（中文字幕／无码流出／英语字幕）＋卡片
// 覆蓋層短文字（站方自己喺卡上標嘅版本字眼，時長除外）。remark
// 同 badges 共用同一組 flags，確保兩邊顯示一致。
function cardFlags(card, slug) {
  const flags = versionTagsFromSlug(slug);
  let duration = "";
  for (const node of htmlNodes(card, (n) => (n.tag === "span" || n.tag === "a") && htmlClass(n, "absolute"))) {
    const text = htmlText(node);
    if (text === "") {
      continue;
    }
    if (/^\d{1,2}:\d{2}(?::\d{2})?$/.test(text)) {
      if (duration === "") {
        duration = text;
      }
      continue;
    }
    if (Array.from(text).length <= 12 && !flags.includes(text)) {
      flags.push(text);
    }
  }
  return { flags, duration };
}

function remarkFromFlags(flags, duration) {
  const parts = [...flags];
  if (duration !== "") {
    parts.push(duration);
  }
  return truncate(parts.join(" · "), 32);
}

function cardRemark(card, slug) {
  const { flags, duration } = cardFlags(card, slug);
  return remarkFromFlags(flags, duration);
}

function parseCards(document, categoryLabel) {
  const cards = htmlNodes(document, (node) => node.tag === "div" && htmlClass(node, "thumbnail") && htmlClass(node, "group"));
  const items = [];
  const seen = new Set();
  for (const card of cards) {
    if (items.length >= 500) {
      break;
    }
    let slug = "";
    for (const anchor of htmlNodes(card, tagged("a"))) {
      slug = cardSlug(htmlAttr(anchor, "href"));
      if (slug !== "") {
        break;
      }
    }
    if (slug === "" || seen.has(slug)) {
      continue;
    }
    const image = cardImage(card);
    let title = htmlText(htmlFirstClass(card, "my-2"));
    if (title === "" && image !== null) {
      title = htmlAttr(image, "alt").trim();
    }
    if (title === "") {
      title = slug.toUpperCase();
    }
    const cover = image === null ? "" : coverAddressFor(firstNonEmpty(htmlAttr(image, "data-src"), htmlAttr(image, "src")));
    const { flags, duration } = cardFlags(card, slug);
    const remark = remarkFromFlags(flags, duration);
    const cardTags = versionTagsFromSlug(slug);
    seen.add(slug);
    const item = {
      id: host.dramaId(slug),
      source: host.source,
      sourceId: slug,
      title: truncate(title, 512),
      name: truncate(title, 512),
      cover,
      coverUrl: cover,
      channelName: channel,
      categoryName: categoryLabel,
      remark,
      tags: cardTags,
    };
    // 版本標籤（1.0.293）：封面左上角 pill，只出中文字幕／
    // 无码流出兩個（badgesFromFlags 過濾），方便分辨同一部片嘅版本。
    const badges = badgesFromFlags(flags);
    if (badges.length > 0) {
      item.badges = badges;
    }
    items.push(item);
  }
  return items;
}

function hasMorePages(document, page, itemCount) {
  let maxPage = 0;
  let hasNextRel = false;
  for (const node of htmlNodes(document, tagged("a", "link"))) {
    const href = htmlAttr(node, "href");
    const rel = htmlAttr(node, "rel").toLowerCase().split(/\s+/);
    if (rel.includes("next") && href !== "" && href !== "#") {
      hasNextRel = true;
    }
    const match = href.match(pagePattern) || href.match(/\/page\/([0-9]{1,7})\/?(?:[?#]|$)/);
    if (match) {
      maxPage = Math.max(maxPage, parseInt(match[1], 10));
    }
  }
  if (hasNextRel || maxPage > page) {
    return true;
  }
  if (maxPage === 0 && itemCount >= 12 && page < 100) {
    return true;
  }
  return false;
}

function classifyDetailAnchor(anchor) {
  const href = htmlAttr(anchor, "href");
  const text = htmlText(anchor);
  if (text === "" || Array.from(text).length > 48) {
    return null;
  }
  const actress = pathMatch(href, actressPattern);
  if (actress !== "") {
    // 1.0.291：站方女優名係「中文名（日文名）」格式（例：广瀬ゆり
    // (広瀬ゆり)），括號部分唔要——cast 名同 tag 都只出主名，撳名
    // 搜尋先唔會用成串連括號去搜（搜尋側本身亦有 stripBracketSuffix，
    // 呢度喺源頭剝走，顯示同搜尋一齊修好）。
    // 1.0.292：另有空格分隔嘅長形（例：梦乃爱佳 夢乃あいか，冇括號）；
    // slug 本身就係主名，label 以「slug＋空格」開頭就直接用 slug。
    let label = stripBracketSuffix(text) || text;
    if (label.startsWith(actress + " ") || label.startsWith(actress + "　")) {
      label = actress;
    }
    const route = "/cn/actresses/" + pathEscape(actress);
    rememberRoute(label, route);
    rememberRoute(text, route);
    return { bucket: "actresses", label };
  }
  const special = pathMatch(href, specialPathPattern);
  if (special !== "") {
    const route = "/cn/" + pathEscape(special.toLowerCase());
    rememberRoute(text, route);
    return { bucket: "versions", label: text };
  }
  const genre = pathMatch(href, genrePattern);
  if (genre !== "") {
    rememberRoute(text, "/cn/genres/" + pathEscape(genre));
    return { bucket: "genres", label: text };
  }
  const tag = pathMatch(href, tagPattern);
  if (tag !== "") {
    rememberRoute(text, "/cn/tags/" + pathEscape(tag));
    return { bucket: "tags", label: text };
  }
  const series = pathMatch(href, seriesPattern);
  if (series !== "") {
    rememberRoute(text, "/cn/series/" + pathEscape(series));
    return { bucket: "meta", label: text };
  }
  const maker = pathMatch(href, makerPattern);
  if (maker !== "") {
    rememberRoute(text, "/cn/makers/" + pathEscape(maker));
    return { bucket: "meta", label: text };
  }
  const labelSlug = pathMatch(href, labelPattern);
  if (labelSlug !== "") {
    rememberRoute(text, "/cn/labels/" + pathEscape(labelSlug));
    return { bucket: "meta", label: text };
  }
  const director = pathMatch(href, directorPattern);
  if (director !== "") {
    rememberRoute(text, "/cn/directors/" + pathEscape(director));
    return { bucket: "meta", label: text };
  }
  return null;
}

function detailSectionAnchors(document) {
  const anchors = [];
  let afterHeading = false;
  const pending = [document];
  while (pending.length > 0) {
    const node = pending.pop();
    if (!node) {
      continue;
    }
    if (
      node.tag === "header" ||
      node.tag === "nav" ||
      node.tag === "footer" ||
      node.tag === "aside"
    ) {
      continue;
    }
    if (node.tag === "h1") {
      afterHeading = true;
    }
    if (afterHeading && node.tag === "div" && htmlClass(node, "thumbnail") && htmlClass(node, "group")) {
      break;
    }
    if (afterHeading && node.tag === "a") {
      anchors.push(node);
    }
    const children = node.children || [];
    for (let index = children.length - 1; index >= 0; index--) {
      pending.push(children[index]);
    }
  }
  return anchors;
}

function tagsOf(document, sourceId) {
  const buckets = {
    versions: versionTagsFromSlug(sourceId),
    actresses: [],
    genres: [],
    tags: [],
    meta: [],
  };

  const addItem = (item) => {
    if (!item) {
      return;
    }
    const list = buckets[item.bucket];
    if (list && !list.includes(item.label)) {
      list.push(item.label);
    }
  };

  // Primary: scan all detail metadata rows (div.text-secondary) outside nav/header/footer/cards
  const detailRows = htmlNodes(
    document,
    (node) => node.tag === "div" && htmlClass(node, "text-secondary") && !isExcludedDetailAncestor(node)
  );
  let foundInRows = 0;
  for (const row of detailRows) {
    for (const anchor of htmlNodes(row, tagged("a"))) {
      const item = classifyDetailAnchor(anchor);
      if (item) {
        addItem(item);
        foundInRows++;
      }
    }
  }

  // Also scan anchors between <h1> and related video cards for special version/tag badges
  // (e.g. 中文字幕, 无码流出, or if detail row classes change)
  const sectionAnchors = detailSectionAnchors(document);
  for (const anchor of sectionAnchors) {
    const item = classifyDetailAnchor(anchor);
    if (!item) {
      continue;
    }
    if (foundInRows === 0 || item.bucket === "versions" || item.bucket === "tags" || item.bucket === "actresses") {
      addItem(item);
    }
  }

  const combined = [];
  for (const list of [buckets.versions, buckets.actresses, buckets.genres, buckets.tags, buckets.meta]) {
    for (const item of list) {
      if (!combined.includes(item)) {
        combined.push(item);
      }
      if (combined.length >= 24) {
        return combined;
      }
    }
  }
  return combined;
}

function digit(value) {
  if (value > 35) {
    return String.fromCharCode(value + 29);
  }
  if (value < 10) {
    return String.fromCharCode(48 + value);
  }
  return String.fromCharCode(97 + value - 10);
}

function symbol(index, radix) {
  return index < radix ? digit(index) : symbol(Math.floor(index / radix), radix) + digit(index % radix);
}

function unpack(match) {
  const radix = parseInt(match[2], 10);
  const count = parseInt(match[3], 10);
  if (!(radix >= 2 && radix <= 64) || !(count >= 1 && count <= 1024)) {
    return "";
  }
  let payload = match[1].replace(/\\'/g, "'").replace(/\\\\/g, "\\");
  const words = match[4].split("|");
  for (let index = count - 1; index >= 0; index--) {
    if (index >= words.length || words[index] === "") {
      continue;
    }
    const pattern = new RegExp("\\b" + symbol(index, radix) + "\\b", "g");
    payload = payload.replace(pattern, () => words[index]);
  }
  return payload.replace(/\\\//g, "/");
}

const streamSourcePattern = /([a-z_$][a-z0-9_$]*)\s*[:=]\s*['"](https?:\/\/[^'"\s\\]+\.m3u8[^'"\s\\]*)['"]/gi;

// 播放頁把各畫質地址写成 source842='...720p...'、source='...playlist.m3u8'。
// 逐一記名收集，720p 子列表當首選、playlist 當續傳後備；只有畫質地址時
// 反推 playlist，兩者皆無才用整頁第一個 m3u8（舊行為）。
function streamSources(text) {
  const found = {};
  const pattern = new RegExp(streamSourcePattern.source, "gi");
  let match = pattern.exec(text);
  while (match) {
    const name = match[1].toLowerCase();
    const address = match[2].replace(/\\\//g, "/");
    if (name.indexOf("source") === 0 && !found[name]) {
      found[name] = address;
    }
    match = pattern.exec(text);
  }
  return found;
}

function streamOf(body) {
  const sources = {};
  const payloads = [];
  for (const match of body.matchAll(packedPattern)) {
    payloads.push(unpack(match));
  }
  payloads.push(body.replace(/\\\//g, "/"));
  for (const payload of payloads) {
    const found = streamSources(payload);
    for (const name of Object.keys(found)) {
      if (!sources[name]) {
        sources[name] = found[name];
      }
    }
    if (sources.source842 || sources.source1280 || sources.source720) {
      break;
    }
  }
  let sub = sources.source842 || sources.source1280 || sources.source1440 || "";
  let master = sources.source || sources.source720 || sources.source1080 || "";
  if (sub === "" && master === "") {
    const anywhere = body.replace(/\\\//g, "/").match(mediaPattern);
    if (anywhere) {
      sub = anywhere[0];
    }
  }
  if (master === "" && sub !== "") {
    const derived = sub.replace(/\/[0-9]+p\/video\.m3u8.*$/, "/playlist.m3u8");
    if (derived !== sub) {
      master = derived;
    }
  }
  if (sub === "" && master !== "") {
    sub = master;
  }
  if (sub !== "" && sub === master) {
    master = "";
  }
  return { sub, master };
}

function cachedStream(slug) {
  let raw = "";
  try {
    raw = host.cacheGet("missav-stream:" + slug);
  } catch (error) {
    raw = "";
  }
  if (typeof raw !== "string" || raw === "") {
    return null;
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || (!parsed.sub && !parsed.master)) {
      return null;
    }
    return parsed;
  } catch (error) {
    return null;
  }
}

function rememberStream(slug, stream, pageUrl) {
  if (!stream || (stream.sub === "" && stream.master === "")) {
    return;
  }
  try {
    host.cacheSet("missav-stream:" + slug, JSON.stringify({ sub: stream.sub, master: stream.master, pageUrl }), streamCacheTtlMs);
  } catch (error) {}
}

function pageStream(slug) {
  const bundle = fetchPageBundle(siteBaseUrl + "/cn/" + slug);
  const stream = streamOf(bundle.body);
  rememberStream(slug, stream, bundle.url);
  return { stream, pageUrl: bundle.url, body: bundle.body };
}

function playableStream(address, referer) {
  if (typeof address !== "string" || address === "") {
    return false;
  }
  try {
    const response = host.fetch({
      url: address,
      headers: { Referer: referer, "User-Agent": userAgent },
      timeoutMs: 5000,
      limit: 512 * 1024,
      followRedirects: true,
      anyStatus: true,
    });
    const body = typeof response.body === "string" ? response.body : "";
    const status = response.status || 0;
    return status >= 200 && status <= 299 && body.includes("#EXTM3U");
  } catch (error) {
    return false;
  }
}

// 播放前確認首選地址真的能出貨（分片列表很小，一發即知）；結果記 15 分鐘，
// 重播不再探測。首選掛掉才退 playlist。app 之後才取列表，故不會白取兩次。
function chooseStream(slug, stream, referer) {
  let cached = "";
  try {
    cached = host.cacheGet("missav-play:" + slug);
  } catch (error) {
    cached = "";
  }
  if (typeof cached === "string" && cached !== "" && (cached === stream.sub || cached === stream.master)) {
    return cached;
  }
  const candidates = [];
  if (stream.sub !== "") {
    candidates.push(stream.sub);
  }
  if (stream.master !== "" && stream.master !== stream.sub) {
    candidates.push(stream.master);
  }
  for (const address of candidates) {
    if (playableStream(address, referer)) {
      try {
        host.cacheSet("missav-play:" + slug, address, playCacheTtlMs);
      } catch (error) {}
      return address;
    }
  }
  return candidates.length > 0 ? candidates[0] : "";
}

function fetchDocument(address) {
  return htmlTree(fetchPage(address));
}

// ---- 帳號登入與 library（1.0.101；capabilities: account, library）----
// 登入經 app 內瀏覽器完成（manifest authUrl = /saved，登入彈窗由此
// 觸發），Cookie＋UA 經 account("setCookies") 存入 host state（跟
// supjav-cookie 先例，不存密碼）。個人頁用帶 cookie 的 fetchText
// 拉取；收藏寫入用 host.fetch（POST/DELETE 不經橋接、直接帶 Cookie）。
// 1.0.104：模組個人分類（我的影片收藏／我的片單／我的女優收藏／
// 觀看記錄）全部刪走，改由 app 追劇頁「MissAV 收藏」tab 顯示
// （影片＝libraryItems favorites 同步、女優＝libraryItems actresses
// 即時攞）。categories() 只回公開五分類。
// 注意：個人頁 markup 按 2026-11-28 瀏覽器觀察重構，未經真 HTML
// 驗證；解析用多策略容錯。

const SESSION_KEY = "missav-session";
const LIBRARY_FAVORITES_LABEL = "我的影片收藏";
const LIBRARY_ACTRESSES_LABEL = "我的女優收藏";
// 個人頁卡片 href 無 /cn/ 前綴（/saved 卡片 href = /{slug}）；
// 保留字避免將導航連結誤當影片 slug。
const personalSlugPattern = /\/(?:dm[0-9]+\/)?([a-z0-9][a-z0-9._-]{0,127})\/?$/;
const personalReservedSlugs = new Set([
  "saved", "playlists", "history", "actresses", "genres", "tags", "series",
  "makers", "labels", "directors", "search", "cn", "new", "release",
  "ranking", "chinese-subtitle", "uncensored-leak", "english-subtitle",
  "fc2", "siro", "luxu", "gana", "maan", "scute", "ara", "heyzo",
  "tokyohot", "1pondo", "caribbeancom", "caribbeancompr", "10musume",
  "pacopacomama", "gachinco", "xxxav", "marriedslash", "naughty4610",
  "naughty0930", "madou",
]);
function loadSession() {
  const empty = { v: 1, cookie: "", ua: "" };
  let raw = "";
  try {
    raw = host.loadState(SESSION_KEY);
  } catch (failure) {
    return empty;
  }
  if (!raw) return empty;
  try {
    const stored = JSON.parse(raw);
    if (!isRecord(stored) || stored.v !== 1) return empty;
    return {
      v: 1,
      cookie: typeof stored.cookie === "string" ? stored.cookie : "",
      ua: typeof stored.ua === "string" ? stored.ua : "",
    };
  } catch (failure) {
    return empty;
  }
}

function saveSession(session) {
  if (!session || !session.cookie) {
    host.saveState(SESSION_KEY, "");
    return;
  }
  host.saveState(SESSION_KEY, JSON.stringify(session));
}

function loginError(message) {
  const error = new Error(message);
  error.loginRequired = true;
  return error;
}

function hasLoginForm(document) {
  const hasPassword = htmlNodes(document, (node) => node.tag === "input" && htmlAttr(node, "type").toLowerCase() === "password").length > 0;
  if (!hasPassword) return false;
  // 登入彈窗可能常駐 DOM；已登入頁面會有登出入口或「我的帳戶」下拉
  // （2026-11-28 第二輪研究確認已登入個人頁有此下拉；「我的收藏」
  // 未登入都有，唔可以用），見到就唔當未登入。
  const loggedIn = htmlNodes(document, tagged("a", "button")).some((node) => /登出|注销|logout/i.test(htmlText(node)))
    || htmlText(document).includes("我的帳戶");
  return !loggedIn;
}

// 個人頁登入判定（1.0.102）：解析到內容就唔當未登入——登入彈窗
// markup 可能常駐已登入頁面，淨靠表單偵測會誤判。登入錯誤只喺
// 「冇內容＋偵測到登入表單」時先拋。
function assertLoggedIn(document, items) {
  if (items.length === 0 && hasLoginForm(document)) {
    throw loginError("MissAV 登入已失效，請到「我的 › 模組 › MissAV」重新登入");
  }
}

function fetchAuthed(address) {
  const session = loadSession();
  if (!session.cookie) {
    throw loginError("MissAV 需要先登入，請到「我的 › 模組 › MissAV」撳「瀏覽器驗證」登入後再試");
  }
  const body = host.fetchText({
    url: address,
    referer: siteBaseUrl + "/",
    userAgent: session.ua || userAgent,
    cookie: session.cookie,
  }).body;
  if (/Just a moment|Attention Required|Enable JavaScript and cookies|__cf_chl|cf-browser-verification|challenge-error-text/i.test(body.slice(0, 6000))) {
    throw new Error("MissAV 被 Cloudflare 攔截（Cloudflare 人机验证），請到「我的 › 模組 › MissAV」重新登入驗證");
  }
  // 登入判定唔喺度做：呼叫點解析完內容後用 assertLoggedIn 判斷
  // （有內容就唔當未登入），避免登入彈窗 markup 誤判。
  const document = htmlTree(body);
  return { body, document };
}

function personalSlug(href) {
  const slug = pathMatch(href, personalSlugPattern);
  if (slug === "" || personalReservedSlugs.has(slug.toLowerCase())) return "";
  return slug;
}

function personalItem(slug, title, cover, remark, categoryLabel, badges) {
  const item = {
    id: host.dramaId(slug),
    source: host.source,
    sourceId: slug,
    title: truncate(title || slug.toUpperCase(), 512),
    name: truncate(title || slug.toUpperCase(), 512),
    cover,
    coverUrl: cover,
    channelName: channel,
    categoryName: categoryLabel,
    remark: remark || "",
    tags: versionTagsFromSlug(slug),
  };
  const filtered = Array.isArray(badges) ? badgesFromFlags(badges) : [];
  if (filtered.length > 0) {
    item.badges = filtered;
  }
  return item;
}

// 真收藏卡封面必嚟自 surrit CDN（d.surrit.com/{slug}/cover-t.jpg，
// 第二輪研究確認）。以封面圖為錨分辨真卡片同網站選單連結：
// 冇 surrit 封面圖嘅 anchor 一律唔出卡片（1.0.103 修：舊策略 B
// 全頁掃 anchor 會將升級 VIP／今日熱門／TWAV 等選單連結誤當收藏）。
function surritCoverAddress(raw) {
  const parsed = parseAddress(resolveUrl(siteBaseUrl + "/", String(raw || "").trim()));
  if (!parsed || !/(^|\.)surrit\.com$/i.test(parsed.hostname || "")) return null;
  // 女優相（/actress/{id}-t.jpg）唔係影片封面，唔計。
  if (!/^\/[^\/]+\/cover/i.test(parsed.path || "")) return null;
  return parsed;
}

function surritCoverSlug(raw) {
  const parsed = surritCoverAddress(raw);
  if (!parsed) return "";
  const match = (parsed.path || "").match(/^\/([a-z0-9][a-z0-9._-]{0,127})\/cover/i);
  if (!match) return "";
  const slug = safeDecode(match[1]).trim();
  return slug === "" || personalReservedSlugs.has(slug.toLowerCase()) ? "" : slug;
}

function parsePersonalCards(document, categoryLabel) {
  const items = [];
  const seen = new Set();
  const push = (slug, title, cover, remark, badges) => {
    if (slug === "" || seen.has(slug)) return;
    seen.add(slug);
    items.push(personalItem(slug, title, cover, remark, categoryLabel, badges));
  };
  // 策略 A：同公開列表同一卡片家族（div.thumbnail.group）。
  const cards = htmlNodes(document, (node) => node.tag === "div" && htmlClass(node, "thumbnail") && htmlClass(node, "group"));
  for (const card of cards) {
    let slug = "";
    for (const anchor of htmlNodes(card, tagged("a"))) {
      const href = htmlAttr(anchor, "href");
      slug = cardSlug(href) || personalSlug(href);
      if (slug !== "") break;
    }
    if (slug === "") continue;
    const image = cardImage(card);
    let title = htmlText(htmlFirstClass(card, "my-2"));
    if (title === "" && image !== null) title = htmlAttr(image, "alt").trim();
    const cover = image === null ? "" : coverAddressFor(firstNonEmpty(htmlAttr(image, "data-src"), htmlAttr(image, "src")));
    const { flags, duration } = cardFlags(card, slug);
    push(slug, title, cover, remarkFromFlags(flags, duration), flags);
  }
  // 策略 B（1.0.103 改）：以 surrit 封面圖為錨，與策略 A 並行
  // （slug 去重）。由 img 祖先 anchor 攞 href→slug（冇 anchor 就用
  // 封面 URL 路徑段嘅 slug），alt／anchor 文字攞 title。冇 surrit
  // 封面圖嘅 anchor（網站選單連結等）永遠唔入。
  for (const image of htmlNodes(document, tagged("img"))) {
    const rawCover = firstNonEmpty(htmlAttr(image, "data-src"), htmlAttr(image, "src"));
    if (surritCoverAddress(rawCover) === null) continue;
    let anchor = null;
    for (let node = image.parent; node; node = node.parent) {
      if (node.tag === "a") {
        anchor = node;
        break;
      }
    }
    let slug = anchor === null ? "" : (cardSlug(htmlAttr(anchor, "href")) || personalSlug(htmlAttr(anchor, "href")));
    if (slug === "") slug = surritCoverSlug(rawCover);
    if (slug === "" || seen.has(slug)) continue;
    let title = htmlAttr(image, "alt").trim();
    if (title === "" && anchor !== null) title = htmlText(anchor);
    push(slug, title, coverAddressFor(rawCover), "", versionTagsFromSlug(slug));
  }
  return items;
}

function parseActressCards(document, categoryLabel) {
  const items = [];
  const seen = new Set();
  for (const anchor of htmlNodes(document, tagged("a"))) {
    const name = pathMatch(htmlAttr(anchor, "href"), actressPattern);
    if (name === "" || seen.has(name)) continue;
    // 1.0.278：/actresses/ranking 等導覽連結唔係女優（個人頁
    // reserved slug 清單已有 ranking，呢度之前冇用，誤當女優出卡）。
    if (personalReservedSlugs.has(name.toLowerCase())) continue;
    seen.add(name);
    // 相片同附加文字（影片數／出道年份）喺 anchor 內或向上幾層的卡片
    // 容器；向上爬到仍只包住呢一位女優連結嘅最高容器攞相片同文字，
    // 避免撈到成頁其他卡嘅數字。
    let container = anchor;
    for (let depth = 0; depth < 4 && container.parent; depth++) {
      const parent = container.parent;
      const names = new Set(
        htmlNodes(parent, tagged("a"))
          .map((a) => pathMatch(htmlAttr(a, "href"), actressPattern))
          .filter((n) => n !== ""),
      );
      if (names.size > 1) break;
      container = parent;
    }
    const image = htmlNodes(container, tagged("img"))[0] || null;
    const rawImage = image === null ? "" : firstNonEmpty(htmlAttr(image, "data-src"), htmlAttr(image, "src"));
    const cover = coverAddressFor(rawImage);
    const text = htmlText(container || anchor);
    // remark（1.0.104）：盡量帶「N 條影片 · YYYY 出道」，卡片文字
    // 有先帶、冇就空字串，唔作。條數形狀容錯：N條影片／N部影片／
    // N部／N影片／N videos；出道年先試「YYYY出道／出道YYYY」，
    // 再退回卡片內第一個 19xx/20xx 年份（舊形狀「2020年」）。
    const parts = [];
    const countMatch = text.match(/([0-9][0-9,]*)\s*條\s*影片/)
      || text.match(/([0-9][0-9,]*)\s*部\s*影片/)
      || text.match(/([0-9][0-9,]*)\s*部/)
      || text.match(/([0-9][0-9,]*)\s*影片/)
      || text.match(/([0-9][0-9,]*)\s*videos?/i);
    if (countMatch) parts.push(countMatch[1] + " 條影片");
    // 1.0.278：真女優卡必有 surrit 女優相或者影片數文字；兩樣都冇
    // 嘅 anchor（選單／導覽連結）唔出卡。
    const hasActressPhoto = /surrit\.com\/actress\/[0-9]+-t\.jpg/i.test(rawImage);
    if (!hasActressPhoto && !countMatch) continue;
    const debutMatch = text.match(/((?:19|20)\d{2})\s*年?\s*出道/)
      || text.match(/出道\s*[:：]?\s*((?:19|20)\d{2})/);
    // 1.0.278：裸年份 fallback 收窄做「YYYY年」形狀，唔再撈容器內
    // 隨意出現嘅年份（曾經撈到頁面年份出「2026 出道」）。
    const yearMatch = debutMatch || text.match(/((?:19|20)\d{2})\s*年/);
    if (yearMatch) parts.push(yearMatch[1] + " 出道");
    // 1.0.104：sourceId 直接用女優名（app 以此作搜尋關鍵字，
    // openAsSearch 撳入跳搜尋該女優）；唔再用舊「a|姓名」前綴。
    const sourceId = name;
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId,
      title: truncate(name, 512),
      name: truncate(name, 512),
      cover,
      coverUrl: cover,
      channelName: channel,
      categoryName: categoryLabel,
      remark: truncate(parts.join(" · "), 32),
      tags: [],
      openAsSearch: true,
    });
  }
  return items;
}

// ---- library 能力：站方收藏列表（讀）＋收藏寫入 ----
// 寫入接口（使用者 DevTools 截圖確認）：
// POST /api/items/{8字元code}/save → 201；DELETE 同 URL → 204。
// slug→code 對應喺詳情頁 HTML 抽取（抽取點未經真站驗證，多個
// pattern 嘗試；抽唔到拋錯令同步引擎保留本地狀態，唔估）。
// CSRF 要求未知：先試淨 cookie，419/403 再試加 X-XSRF-TOKEN
// header（值由儲存的 XSRF-TOKEN cookie 攞、URL-decode）。

function xsrfToken(cookie) {
  for (const part of String(cookie || "").split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith("XSRF-TOKEN=")) {
      return safeDecode(trimmed.slice("XSRF-TOKEN=".length));
    }
  }
  return "";
}

function extractItemCode(slug, session) {
  const address = siteBaseUrl + "/cn/" + slug;
  let body = "";
  try {
    body = host.fetchText({
      url: address,
      referer: siteBaseUrl + "/",
      userAgent: session.ua || userAgent,
      cookie: session.cookie,
    }).body;
  } catch (failure) {
    body = "";
  }
  if (body === "") {
    body = fetchPage(address);
  }
  const patterns = [
    /\/api\/items\/([a-z0-9]{8})\/save/,
    /\/api\/items\/([a-z0-9]{8})/,
    /["'](?:itemId|item_id|videoId|video_id)["']\s*:\s*["']([a-z0-9]{8})["']/,
    /data-(?:code|id|item-id|video-id)=["']([a-z0-9]{8})["']/,
    /["']code["']\s*:\s*["']([a-z0-9]{8})["']/,
  ];
  for (const pattern of patterns) {
    const match = body.match(pattern);
    if (match) return match[1];
  }
  throw new Error("MissAV 未能在詳情頁找到收藏編號，寫入已取消（本地收藏已保留）");
}

function apiSaveRequest(method, url, session, withXsrf) {
  const headers = {
    "User-Agent": session.ua || userAgent,
    Accept: "application/json",
    Cookie: session.cookie,
    Referer: siteBaseUrl + "/",
  };
  if (withXsrf) {
    headers["X-XSRF-TOKEN"] = xsrfToken(session.cookie);
    headers["X-Requested-With"] = "XMLHttpRequest";
  }
  const res = host.fetch({
    url,
    method,
    headers,
    timeoutMs: 25000,
    limit: 1024 * 1024,
    anyStatus: true,
    followRedirects: false,
  });
  return res.status || 0;
}

function libraryItems(kind, page) {
  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  if (kind === "favorites") {
    const { document } = fetchAuthed(siteBaseUrl + "/saved?page=" + pageNumber);
    const items = parsePersonalCards(document, LIBRARY_FAVORITES_LABEL);
    assertLoggedIn(document, items);
    return { items, hasMore: hasMorePages(document, pageNumber, items.length) };
  }
  // 1.0.104：女優收藏即時攞（app 追劇頁「MissAV 收藏」tab 女優格）。
  // sourceId＝女優名（搜尋關鍵字）、openAsSearch=true、cover＝
  // surrit 女優相（經 wsrv 轉換）、remark＝「N 條影片 · YYYY 出道」
  // （卡片文字有先帶）。解析到 >0 唔當未登入（assertLoggedIn）。
  if (kind === "actresses") {
    const { document } = fetchAuthed(siteBaseUrl + "/saved/actresses?page=" + pageNumber);
    const items = parseActressCards(document, LIBRARY_ACTRESSES_LABEL);
    assertLoggedIn(document, items);
    return { items, hasMore: hasMorePages(document, pageNumber, items.length) };
  }
  throw new Error("MissAV 未支援此收藏種類：" + kind);
}

function libraryWrite(kind, drama, add) {
  if (kind !== "favorites") {
    const error = new Error("MissAV 未支援此收藏種類的寫入：" + kind);
    error.notImplemented = true;
    throw error;
  }
  const slug = String((drama && drama.sourceId) || "").trim();
  if (!slugPattern.test(slug)) {
    throw new Error("MissAV 收藏寫入缺少有效的影片 ID");
  }
  const session = loadSession();
  if (!session.cookie) {
    throw loginError("MissAV 需要先登入，請到「我的 › 模組 › MissAV」撳「瀏覽器驗證」登入後再試");
  }
  const code = extractItemCode(slug, session);
  const url = siteBaseUrl + "/api/items/" + code + "/save";
  const method = add ? "POST" : "DELETE";
  let status = apiSaveRequest(method, url, session, false);
  if ((status === 419 || status === 403) && xsrfToken(session.cookie) !== "") {
    status = apiSaveRequest(method, url, session, true);
  }
  const expected = add ? 201 : 204;
  if (status !== expected) {
    throw new Error("MissAV 收藏" + (add ? "新增" : "移除") + "失敗：HTTP " + status);
  }
  return { ok: true };
}

// ---- 筛选框架：排序（sort=）＋过滤（filters=）----
// 原站列表页支持的查询参数（与站内排序菜单一致）：
// sort=published_at 最近更新 / saved 收藏数 / today_views 今日浏览数 /
// weekly_views 本周浏览数 / monthly_views 本月浏览数 / views 总浏览数；
// 發行日期是不帶參數的預設（站方選單寫 released_at，等效；1.0.30 起不再
// 另列 released_at 選項，以免 app 內出現兩個同名 chip）。
// filters=individual 单人作品 / multiple 多人作品 /
// chinese-subtitle 中文字幕。sort 值已于 2026-11-25 经使用者浏览器在
// missav01.com 实地核实（选单 href 逐项读取＋两项点开验证）；本站挡
// 数据中心 IP 无法即时刮取，故用固定声明；取值经白名单校验后才拼入
// URL，未选时 URL 与旧版逐字相同。
const sortOptions = [
  { id: "", name: "发行日期" },
  { id: "published_at", name: "最近更新" },
  { id: "saved", name: "收藏数" },
  { id: "today_views", name: "今日浏览数" },
  { id: "weekly_views", name: "本周浏览数" },
  { id: "monthly_views", name: "本月浏览数" },
  { id: "views", name: "总浏览数" },
];
// 素人系列（站方「素人」下拉選單，順序跟站內一致）：
// SIRO /cn/siro、LUXU /cn/luxu、GANA /cn/gana、
// PRESTIGE PREMIUM /cn/maan、S-CUTE /cn/scute、ARA /cn/ara。
// 核實狀態（2026-11-25，搜尋引擎近 2–15 日爬取的站內列表頁）：
// siro、luxu、gana、scute、ara 五個列表頁 URL 已由爬取結果逐個確認
// （列表載入、?page=N 分頁、?sort= / ?filters= 均見於爬取 URL）；
// maan 未見獨立列表頁爬取記錄，依據為 (1) 原模組 specialPathPattern
// 內 siro|luxu|gana|maan|scute|ara 的排列順序與下拉選單完全一致，
// (2) MAAN-xxx / 300MAAN-xxx 的 Maker 均為 PRESTIGE PREMIUM。
// maan 須在 app 內實試一次；若該頁拉取失敗或首頁零結果，
// catalogPage 會自動退回素人本身列表（見 fetchCatalogPage），不報錯。
const seriesOptions = [
  { id: "", name: "全部" },
  { id: "siro", name: "SIRO" },
  { id: "luxu", name: "LUXU" },
  { id: "gana", name: "GANA" },
  { id: "maan", name: "PRESTIGE PREMIUM" },
  { id: "scute", name: "S-CUTE" },
  { id: "ara", name: "ARA" },
];
// 無碼流出系列（站方「無碼流出」下拉選單，順序跟站內一致）：
// FC2 /cn/fc2、HEYZO /cn/heyzo、东京热 /cn/tokyohot（注意：slug 無連字符，
// 原模組 specialPathPattern 寫的 tokyo-hot 是錯的，2026-11-25 爬取
// 證實站內是 /en/tokyohot，本版一併修正）、一本道 /cn/1pondo、
// Caribbeancom /cn/caribbeancom、Caribbeancompr /cn/caribbeancompr、
// 10musume /cn/10musume、pacopacomama /cn/pacopacomama、
// Gachinco /cn/gachinco、XXX-AV /cn/xxxav、人妻斩 /cn/marriedslash、
// 顽皮 4610 /cn/naughty4610、顽皮 0930 /cn/naughty0930。
// 核實狀態（2026-11-25，搜尋引擎近 2–21 日爬取的 missav.ws 站內列表頁，
// 每個都有「Watch Uncensored <名> AV Online」標題＋真實影片列表＋
// ?page=N 分頁／?sort=／?filters= 參數見於爬取 URL）：13 個全部確認，
// 無一遺漏。選項名用站內中文介面寫法（东京热／一本道／人妻斩／顽皮），
// app 側 zh() 會轉繁體。
const uncensoredSeriesOptions = [
  { id: "", name: "全部" },
  { id: "fc2", name: "FC2" },
  { id: "heyzo", name: "HEYZO" },
  { id: "tokyohot", name: "东京热" },
  { id: "1pondo", name: "一本道" },
  { id: "caribbeancom", name: "Caribbeancom" },
  { id: "caribbeancompr", name: "Caribbeancompr" },
  { id: "10musume", name: "10musume" },
  { id: "pacopacomama", name: "pacopacomama" },
  { id: "gachinco", name: "Gachinco" },
  { id: "xxxav", name: "XXX-AV" },
  { id: "marriedslash", name: "人妻斩" },
  { id: "naughty4610", name: "顽皮 4610" },
  { id: "naughty0930", name: "顽皮 0930" },
];

// 观看日本 AV 子項（站方下拉選單，順序跟站內一致）：
// 最近更新 /cn/new、無碼流出 /cn/uncensored-leak。
// 下拉其餘 9 項未加入，原因見 NOTES.md：新作上市、VR、今日／本週／
// 本月熱門在搜尋引擎爬取中未見獨立列表頁 URL（皆為 /cn/new 嘅排序變體，
// 排序組已有對應選項）；女优一覽／女優排行／類型／發行商係目錄頁，
// 唔係影片列表。
// 核實狀態：/cn/new——2024 公開蜘蛛配置 homeContent 嘅 "new" 分類＋
// 原模組沿用至今嘅預設列表頁，兩者一致；/cn/uncensored-leak 已核實。
const japaneseAvSeriesOptions = [
  { id: "", name: "全部" },
  { id: "new", name: "最近更新" },
  { id: "uncensored-leak", name: "无码流出" },
];
// 每個分類對應的系列組（1.0.31：由素人專用推廣到按分類對應；
// 無系列組的分類回傳 null，filters() 只給有系列組的分類加系列組）。
// pickedOption 按該分類自己的選項表做白名單校驗，所以一個分類的
// 系列值不會誤用落另一個分類（例如素人的 siro 落無碼流出會被忽略）。
const seriesByCategory = {
  "素人": seriesOptions,
  "uncensored-leak": uncensoredSeriesOptions,
  "japanese-av": japaneseAvSeriesOptions,
};

function seriesOptionsFor(category) {
  return Object.prototype.hasOwnProperty.call(seriesByCategory, category) ? seriesByCategory[category] : null;
}

// 列表／詳情 item 嘅 categoryName（1.0.32：跟返所屬 tab 顯示名，唔再用「视频」）。
// 原因：app 會將 _library 入面未見於遠端 tab 名嘅 category 自動變成本地 tab，
// 「视频」令 MissAV 多出一個同網站無關嘅「视频」本地 tab（用戶 2026-11-25
// 報告）；用 tab 名就不會產生本地 tab（名字已在遠端 tab 名單內）。
// 搜尋結果唔入 _library（app 搜尋頁唔記 items），label 只係顯示用，
// 一律預設观看日本 AV。
const tabNames = {
  "chinese-subtitle": "中文字幕",
  "japanese-av": "观看日本 AV",
  "素人": "素人",
  "uncensored-leak": "无码影片",
  "asia-av": "亚洲 AV",
  "madou": "亚洲 AV",
};

function categoryLabelFor(category) {
  if (category === "") {
    return "观看日本 AV";
  }
  if (category.startsWith("actor:")) {
    return category.slice("actor:".length).trim() || "观看日本 AV";
  }
  return Object.prototype.hasOwnProperty.call(tabNames, category) ? tabNames[category] : category;
}

// 詳情頁 item 嘅 categoryName：由 tags 映射返 tab 名（tags 順序係版本標籤
// 在前，所以中文字幕／無碼流出優先）；無對應標籤時預設观看日本 AV。
const detailCategoryByTag = {
  "中文字幕": "中文字幕",
  "无码流出": "无码影片",
  "無碼流出": "无码影片",
  "素人": "素人",
  "麻豆传媒": "亚洲 AV",
  "麻豆傳媒": "亚洲 AV",
};

function detailCategoryName(tags) {
  for (const tag of tags) {
    if (Object.prototype.hasOwnProperty.call(detailCategoryByTag, tag)) {
      return detailCategoryByTag[tag];
    }
  }
  return "观看日本 AV";
}

const contentFilterOptions = [
  { id: "", name: "所有" },
  { id: "individual", name: "单人作品" },
  { id: "multiple", name: "多人作品" },
  { id: "chinese-subtitle", name: "中文字幕" },
];

function filterGroups() {
  return [
    { id: "sort", name: "排序方式", options: sortOptions.slice() },
    { id: "filter", name: "过滤", options: contentFilterOptions.slice() },
  ];
}

// 只接受已声明的选项值，其余一律当作未选
function pickedOption(filtersObj, groupId, options) {
  if (!filtersObj || typeof filtersObj !== "object") {
    return "";
  }
  const value = filtersObj[groupId];
  if (typeof value !== "string" || value === "") {
    return "";
  }
  return options.some((option) => option.id === value) ? value : "";
}

function catalogQuerySuffix(filtersObj) {
  let suffix = "";
  const sort = pickedOption(filtersObj, "sort", sortOptions);
  if (sort !== "") {
    suffix += "&sort=" + sort;
  }
  const filter = pickedOption(filtersObj, "filter", contentFilterOptions);
  if (filter !== "") {
    suffix += "&filters=" + filter;
  }
  return suffix;
}

// 番號形查詢（字母+數字）唔探 genre 路由：站方 /cn/genres/<番號> 必 404，
// 探測只會多一次無謂拉取；番號搜尋結果標題本身含番號，app 關鍵字過濾會通過。
const codeLikePattern = /^[a-zA-Z]{2,10}-?\d{2,6}$/;

function resolveCatalogAddresses(category, query) {
  if (query !== "") {
    // 1.0.357：tag 搜尋（已知 tag 路由／女優前綴／genre 探測命中）要將
    // tag 標籤寫入結果 item 嘅 tags。原因：列表頁卡片本身唔帶內容 tag
    // （item.tags 只有 slug 衍生嘅版本標籤），而 app 搜尋關鍵字過濾會
    // 檢查標題＋tags，tag 搜尋結果標題通常唔含 tag 名，唔寫入就會俾
    // 過濾掉晒變「沒有找到」（2026-12-06 用戶報告）。tag 列表頁嘅每項
    // 本身就帶該 tag，寫入係如實申報，唔係呃過濾。
    if (routeByTag.has(query)) {
      const cleanName = stripBracketSuffix(query.replace(actressTagPrefixPattern, "").trim()) || query;
      return {
        primary: siteBaseUrl + routeByTag.get(query),
        fallback: siteBaseUrl + "/cn/search/" + pathEscape(cleanName),
        tagLabel: query,
      };
    }
    if (actressTagPrefixPattern.test(query)) {
      const cleanName = stripBracketSuffix(query.replace(actressTagPrefixPattern, "").trim());
      if (cleanName !== "") {
        const route = routeByTag.get(cleanName) || ("/cn/actresses/" + pathEscape(cleanName));
        return {
          primary: siteBaseUrl + route,
          fallback: siteBaseUrl + "/cn/search/" + pathEscape(cleanName),
          tagLabel: query,
        };
      }
    }
    // 未學過嘅 tag（包括繁體形查詢，routeByTag 鍵係站方簡體原文）：
    // 先探 /cn/genres/<query>（站方繁簡 slug 都接受，已實證），有卡先算
    // tag 命中並記低路由；404／零卡就退回關鍵字搜尋，唔寫 tag。
    if (!codeLikePattern.test(query) && Array.from(query).length <= 48) {
      const genreRoute = "/cn/genres/" + pathEscape(query);
      return {
        primary: siteBaseUrl + genreRoute,
        fallback: siteBaseUrl + "/cn/search/" + pathEscape(query),
        tagLabel: query,
        stampOnlyPrimary: true,
        probeRoute: genreRoute,
      };
    }
    return {
      primary: siteBaseUrl + "/cn/search/" + pathEscape(query),
      fallback: "",
    };
  }

  if (category !== "") {
    // 1.0.294: cast actor reference "actor:<slug>" → actress page
    // listing (same route the 女优： tag prefix already uses).
    if (category.startsWith("actor:")) {
      const slug = category.slice("actor:".length).trim();
      if (slug !== "") {
        return {
          primary: siteBaseUrl + "/cn/actresses/" + pathEscape(slug),
          fallback: siteBaseUrl + "/cn/search/" + pathEscape(slug),
        };
      }
    }
    if (topRoutes.has(category)) {
      return {
        primary: siteBaseUrl + topRoutes.get(category),
        fallback: "",
      };
    }
    if (routeByTag.has(category)) {
      const cleanName = stripBracketSuffix(category.replace(actressTagPrefixPattern, "").trim()) || category;
      return {
        primary: siteBaseUrl + routeByTag.get(category),
        fallback: siteBaseUrl + "/cn/search/" + pathEscape(cleanName),
      };
    }
    if (actressTagPrefixPattern.test(category)) {
      const cleanName = stripBracketSuffix(category.replace(actressTagPrefixPattern, "").trim());
      if (cleanName !== "") {
        const route = routeByTag.get(cleanName) || ("/cn/actresses/" + pathEscape(cleanName));
        return {
          primary: siteBaseUrl + route,
          fallback: siteBaseUrl + "/cn/search/" + pathEscape(cleanName),
        };
      }
    }
    return {
      primary: siteBaseUrl + "/cn/genres/" + pathEscape(category),
      fallback: "",
    };
  }

  return {
    primary: siteBaseUrl + "/cn/new",
    fallback: "",
  };
}

function loadCatalogAddress(address, page, suffix, categoryLabel) {
  // 有筛选时按站方已核实的形式排序在前：?sort=X&filters=Y&page=N；
  // 无筛选时与旧版逐字相同：?page=N
  const url = suffix ? address + "?" + suffix.slice(1) + "&page=" + page : address + "?page=" + page;
  const document = fetchDocument(url);
  const items = parseCards(document, categoryLabel);
  const hasMore = hasMorePages(document, page, items.length);
  return { items, hasMore };
}

function fetchCatalogPage(page, category, query, filtersObj) {
  if (page < 1 || page > 1000000 || query.length > 256 || !validCategory(category)) {
    throw new Error("MissAV 目录查询参数无效");
  }
  const suffix = catalogQuerySuffix(filtersObj);
  const label = categoryLabelFor(category);
  const seriesTable = seriesOptionsFor(category);
  const series = seriesTable ? pickedOption(filtersObj, "series", seriesTable) : "";
  let primary = "";
  let fallback = "";
  let tagLabel = "";
  let stampOnlyPrimary = false;
  let probeRoute = "";
  if (series !== "") {
    // 系列（素人／無碼流出／观看日本 AV）：主地址為該系列列表頁（/cn/<series>），
    // 排序／過濾參數照舊；拉取失敗或首頁零結果時退回該分類本身列表
    //（沿用既有 fallback 機制）。
    primary = siteBaseUrl + "/cn/" + series;
    fallback = resolveCatalogAddresses(category, query).primary;
  } else {
    ({ primary, fallback, tagLabel = "", stampOnlyPrimary = false, probeRoute = "" } =
      resolveCatalogAddresses(category, query));
  }
  let result = null;
  let usedFallback = false;
  try {
    result = loadCatalogAddress(primary, page, suffix, label);
  } catch (error) {
    if (fallback === "") {
      throw error;
    }
  }
  if ((!result || (result.items.length === 0 && !result.hasMore && page === 1)) && fallback !== "") {
    result = loadCatalogAddress(fallback, page, suffix, label);
    usedFallback = true;
  }
  // 1.0.357：tag 搜尋將 tag 寫入每項 tags（見 resolveCatalogAddresses
  // 說明）。genre 探測（stampOnlyPrimary）只喺主地址真係回卡先寫並記
  // 路由；已知 tag 路由就算退回搜尋地址都照寫（用戶搜嘅係已知 tag）。
  if (query !== "" && tagLabel !== "" && result && (!stampOnlyPrimary || !usedFallback)) {
    for (const item of result.items) {
      if (!item.tags.includes(tagLabel)) {
        item.tags = [...item.tags, tagLabel];
      }
    }
    if (probeRoute !== "" && !usedFallback && result.items.length > 0) {
      rememberRoute(query, probeRoute);
    }
  }
  const { items, hasMore } = result;
  if (items.length === 0 && (hasMore || (page === 1 && query === "" && category === ""))) {
    throw new Error("MissAV 未返回应有的目录页，请重试");
  }
  return { items, hasMore };
}

// Cast （演員陣容， detail 合約可選欄 cast）: the actress anchors
// tagsOf() already classifies into its "actresses" bucket, collected
// separately here with the same row/section scan so detail() can
// expose them as cast. Detail metadata rows carry name links only.
// 1.0.445: 唔再為每個女優拉個人頁攞頭像——舊做法係逐個拉
// /cn/actresses/<slug> 搵 surrit 頭像（d.surrit.com/actress/
// {numericId}-t.jpg），上限 6 個，每次都行無頭瀏覽器橋接（成頁
// 載入＋固定等多 1.5 秒，仲要串行），1 個女優約 4–10 秒、3 個
// 約 8–20 秒以上，係詳情慢嘅主因。家下 cast 只回名＋actor
// reference，頭像由 app 側補完（cast_avatar.dart：gfriends 倉庫
// 經 jsDelivr CDN，索引本地快取 7 日 → DMM → ThePornDB，全部
// 直接 HTTP，入頁後逐個喺背後補上，唔阻詳情載入）。
// Names stay in tags as before.

// Dedupe key for cast names: bracket suffix stripped (already done in
// classifyDetailAnchor, repeated here for safety), whitespace removed,
// trailing ellipsis dropped — so「梦乃爱佳 (夢乃あいか)」/「梦乃爱佳
// 夢乃あいか」/「梦乃爱佳」all key alike where possible.
function castNameKey(name) {
  return stripBracketSuffix(String(name || ""))
    .replace(/\s+/g, "")
    .replace(/[…。]+$/, "")
    .toLowerCase();
}

function castOf(document) {
  const cast = [];
  // 1.0.292: the same actress can be listed more than once on a detail
  // page in different name forms (long form with Japanese name, plain
  // form, bracket form). Dedupe by actress slug first (same href slug
  // = same person regardless of display text), then by normalized
  // name. Keep the first entry; if the kept name is the long form and
  // a later duplicate carries the plain short name (a prefix of the
  // kept key), swap the display name to the short one.
  const bySlug = new Map();
  const byName = new Map();
  const addAnchor = (anchor) => {
    const item = classifyDetailAnchor(anchor);
    if (!item || item.bucket !== "actresses") {
      return;
    }
    const name = String(item.label || "").trim();
    if (name === "") {
      return;
    }
    const slug = pathMatch(htmlAttr(anchor, "href"), actressPattern);
    const nameKey = castNameKey(name);
    const existing =
      (slug !== "" && bySlug.get(slug)) ||
      (nameKey !== "" && byName.get(nameKey)) ||
      null;
    if (existing) {
      if (slug !== "" && !bySlug.has(slug)) {
        bySlug.set(slug, existing);
      }
      if (nameKey !== "" && !byName.has(nameKey)) {
        byName.set(nameKey, existing);
      }
      const keptKey = castNameKey(existing.name);
      if (
        nameKey !== "" &&
        nameKey.length < keptKey.length &&
        keptKey.startsWith(nameKey)
      ) {
        existing.name = name;
      }
      return;
    }
    if (cast.length >= 30) {
      return;
    }
    const member = { name, slug };
    cast.push(member);
    if (slug !== "") {
      bySlug.set(slug, member);
    }
    if (nameKey !== "") {
      byName.set(nameKey, member);
    }
  };
  const detailRows = htmlNodes(
    document,
    (node) => node.tag === "div" && htmlClass(node, "text-secondary") && !isExcludedDetailAncestor(node)
  );
  for (const row of detailRows) {
    for (const anchor of htmlNodes(row, tagged("a"))) {
      addAnchor(anchor);
    }
  }
  for (const anchor of detailSectionAnchors(document)) {
    addAnchor(anchor);
  }
  // 1.0.445: cast 只回名＋actor reference，唔再拉女優個人頁攞頭像
  // （舊做法逐個拉個人頁行橋接，係詳情慢嘅主因；頭像改由 app 側
  // gfriends 補完）。slug 繼續留做 actor reference（1.0.294）：
  // app 經 catalogPage category "actor:<slug>" 開女優作品列表。
  return cast.map((member) => {
    const entry = { name: member.name };
    if (member.slug !== "") {
      entry.actor = member.slug;
    }
    return entry;
  });
}

// Detail parse shared by detail() and extraMetadata() (1.0.86 extraction;
// behaviour identical to the old inline detail()).
function detailResult(sourceId) {
  if (!slugPattern.test(sourceId)) {
    throw new Error("MissAV 视频 ID 无效");
  }
  const bundle = fetchPageBundle(siteBaseUrl + "/cn/" + sourceId);
  const document = htmlTree(bundle.body);
  const pageUrl = bundle.url || siteBaseUrl + "/cn/" + sourceId;
  rememberStream(sourceId, streamOf(bundle.body), pageUrl);
  const metadata = metadataOf(document);
  const title = firstNonEmpty(heading(document), metadata["og:title"], metadata["twitter:title"]);
  if (title === "") {
    throw new Error("MissAV 详情缺少视频标题");
  }
  const description = firstNonEmpty(metadata["og:description"], metadata["description"]);
  const cover = coverAddressFor(firstNonEmpty(metadata["og:image"], metadata["twitter:image"], poster(document)));
  const tags = tagsOf(document, sourceId);
  const drama = {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId,
    title: truncate(title, 512),
    name: truncate(title, 512),
    desc: truncate(description, 12000),
    intro: truncate(description, 12000),
    cover,
    coverUrl: cover,
    channelName: channel,
    categoryName: detailCategoryName(tags),
    onlineDate: releaseDate(metadata["og:video:release_date"]),
    tags,
    totalEpisode: 1,
    episodeCount: 1,
  };
  const cast = castOf(document);
  if (cast.length > 0) {
    drama.cast = cast;
  }
  const badges = badgesFromFlags(tags);
  if (badges.length > 0) {
    drama.badges = badges;
  }
  const chapter = {
    id: host.chapterId(sourceId, sourceId),
    source: host.source,
    // Plain-number episode titles (user convention 2026-12-03): a
    // single-item video is episode "1". Id/URLs untouched.
    title: "1",
    currentEpisode: 1,
    videoUrl: "missav-play://" + sourceId,
    pageUrl,
    referer: pageUrl,
  };
  return { drama, chapters: [chapter] };
}

// ---- 同番號不同版本（1.0.401；manifest sameCodeVersions: true）----
// App 嘅 ⇄ 下拉經 relatedVersions(drama) 攞同一番號喺站內嘅其他版本
// （中文字幕／無碼流出／英語字幕／原版）。做法：由 drama 抽番號，
// 用番號行一次站內搜尋，篩走唔同番號嘅結果，排除當前版本，按版本
// 分組每版只留一項。番號本身係 ASCII，唔使做繁→簡轉換。
// 失敗時回 []（fail-soft，同 suggestions 一樣，唔好拖垮詳情頁）。
// 只搜第 1 頁：站方搜尋會將完全匹配番號嘅結果排喺最前，同一番號
// 嘅版本（一般 ≤4 個）應全部喺第 1 頁；第 2 頁起嘅版本暫唔跟。

// slug 尾嘅版本後綴（站方同一番號唔同版本嘅 slug 寫法）：
// ssis-959-chinese-subtitle、ssis-959-uncensored-leak、
// ssis-959-english-subtitle；剝走後剩番號本身。
const relatedVersionSuffixPattern = /-(?:chinese-subtitle|uncensored-leak|english-subtitle)$/i;

function codeOfSlug(slug) {
  let code = String(slug || "").trim().toLowerCase();
  let previous = "";
  while (code !== previous) {
    previous = code;
    code = code.replace(relatedVersionSuffixPattern, "");
  }
  return code;
}

// 比較用 key：去 dash（ssis-959 同 ssis959 當同一番號）。
function codeKey(code) {
  return String(code || "").toLowerCase().replace(/-/g, "");
}

// 標題／卡片 remark 入面嘅版本字眼（站方原文，繁簡都認），歸一返
// 簡體形（同 versionTagsFromSlug／versionBadgeLabels 一致，app 顯示
// 時跟用戶繁簡設定轉換；「無碼破解」同「無碼流出」視為同一版本）。
function versionFlagsOfText(text) {
  const value = String(text || "");
  const flags = [];
  if (/中文字幕/.test(value)) {
    flags.push("中文字幕");
  }
  if (/无码流出|無碼流出|无码破解|無碼破解/.test(value)) {
    flags.push("无码流出");
  }
  if (/英语字幕|英語字幕|英文字幕/.test(value)) {
    flags.push("英语字幕");
  }
  return flags;
}

// 一項嘅版本 flags：slug 後綴為主，標題／remark 字眼為輔（有啲卡
// slug 無版本後綴，但標題或卡片覆蓋層有寫版本）。
function versionFlagsOfItem(item) {
  const flags = [];
  const add = (flag) => {
    if (flag !== "" && !flags.includes(flag)) {
      flags.push(flag);
    }
  };
  for (const flag of versionTagsFromSlug(item.sourceId || "")) {
    add(flag);
  }
  for (const flag of versionFlagsOfText((item.title || "") + " " + (item.remark || ""))) {
    add(flag);
  }
  return flags.sort();
}

function relatedVersions(drama) {
  try {
    if (!isRecord(drama)) {
      return [];
    }
    let slug = String(drama.sourceId || "").trim();
    if (slug === "") {
      const id = String(drama.id || "").trim();
      const prefix = host.source + ":";
      if (id.startsWith(prefix)) {
        slug = id.slice(prefix.length).trim();
      }
    }
    if (slug === "" || !slugPattern.test(slug)) {
      // 最後退路：由標題抽番號（例：標題以 SSIS-959 開頭）。
      const titleMatch = String(drama.title || "").match(/(fc2-ppv-\d{6,7}|[a-z]{2,10}-?\d{2,7})/i);
      if (!titleMatch) {
        return [];
      }
      slug = titleMatch[1].toLowerCase();
    }
    const code = codeOfSlug(slug);
    if (code === "") {
      return [];
    }
    const wanted = codeKey(code);
    // 直接行 /cn/search/<番號>，唔經 fetchCatalogPage：番號形狀未必
    // 命中 codeLikePattern（例：fc2-ppv-1234567、010125-001 日期碼），
    // 經 fetchCatalogPage 會先白白探一次 /cn/genres/。
    const address = siteBaseUrl + "/cn/search/" + pathEscape(code);
    const result = loadCatalogAddress(address, 1, "", categoryLabelFor(""));
    const seenVersions = new Set();
    const versions = [];
    for (const item of result.items || []) {
      const itemSlug = String(item.sourceId || "").trim().toLowerCase();
      if (itemSlug === "" || itemSlug === slug.toLowerCase()) {
        continue; // 排除當前呢項本身
      }
      if (codeKey(codeOfSlug(itemSlug)) !== wanted) {
        continue; // 唔同番號（例：搜 ssis-959 撈到 ssis-9590）
      }
      const flags = versionFlagsOfItem(item);
      const versionKey = flags.length > 0 ? flags.join("+") : "original";
      if (seenVersions.has(versionKey)) {
        continue; // 同版本只留第一項（搜尋排序最前嗰個）
      }
      seenVersions.add(versionKey);
      // badges 用版本 flags（包括英語字幕；parseCards 嘅 badges 只出
      // 中文字幕／無碼流出兩個）；原版無 badge，以無 badge 分辨。
      if (flags.length > 0) {
        item.badges = flags.slice();
      } else {
        delete item.badges;
      }
      versions.push(item);
    }
    return versions;
  } catch (error) {
    host.log("MissAV relatedVersions 失敗：" + (error && error.message ? error.message : String(error)));
    return [];
  }
}

// ---- Extended module API (1.0.86; manifest capabilities: suggestions,
// recommendations, cover, metadata, catalogState). Everything below is
// derived from the existing list/detail machinery above; when the app
// never calls these functions, existing flows are byte-identical to
// 1.0.52. No continuousFeed: the site paginates with ?page=N and sorted
// orderings make page cursors meaningful.

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

const suggestionLimit = 10;
const suggestionCacheMs = 2 * 60 * 1000;

function suggestions(query) {
  // Fires while typing: cache-first and fail-soft with [] on any error
  // (never throw, especially not on a Cloudflare challenge page).
  // Primary source is a zero-fetch prefix match over the learned
  // routeByTag labels (actresses/genres/tags/series/makers/labels/
  // directors); search-result titles are only a fallback because a
  // search fetch walks the full DOM and search pages carry a
  // first-visit browser check.
  try {
    const keyword = String(query || "").trim();
    if (keyword === "" || keyword.length > 256) {
      return [];
    }
    const cacheKey = "suggest:" + keyword;
    try {
      const cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached !== "") {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } else if (Array.isArray(cached)) {
        return cached;
      }
    } catch (failure) {
      // No host cache (or a stale entry): fall through.
    }
    const names = [];
    const seenNames = new Set();
    const addName = (value) => {
      const name = String(value || "").trim();
      if (name === "" || name === keyword || names.length >= suggestionLimit) {
        return;
      }
      const folded = name.toLowerCase();
      if (seenNames.has(folded)) {
        return;
      }
      seenNames.add(folded);
      names.push(truncate(name, 256));
    };
    const foldedKeyword = keyword.toLowerCase();
    for (const label of routeByTag.keys()) {
      if (label.toLowerCase().startsWith(foldedKeyword)) {
        addName(label);
      }
      if (names.length >= suggestionLimit) {
        break;
      }
    }
    if (names.length < suggestionLimit) {
      const result = fetchCatalogPage(1, "", keyword, undefined);
      for (const item of result.items) {
        addName(item.title);
        if (names.length >= suggestionLimit) {
          break;
        }
      }
    }
    try {
      host.cacheSet(cacheKey, JSON.stringify(names), suggestionCacheMs);
    } catch (failure) {
      // Caching is best-effort; the live result above still stands.
    }
    return names;
  } catch (failure) {
    return [];
  }
}

function recommendationGenre(genre) {
  const value = String(genre || "").trim();
  if (!validCategory(value)) {
    throw new Error("MissAV 推荐分类无效");
  }
  // The app's explore page asks recommendations() with the fixed genre
  // "find_drama", which is not a MissAV route: it used to fall through
  // resolveCatalogAddresses to /cn/genres/find_drama (404 on first
  // open). Any genre that is neither a known top route nor a learned
  // tag route falls back to the default japanese-av list (/cn/new;
  // recommendations() applies the weekly_views sort).
  if (!topRoutes.has(value) && !routeByTag.has(value)) {
    return "japanese-av";
  }
  return value;
}

function recommendationPage(cursor) {
  if (cursor === null || cursor === undefined) {
    return 1;
  }
  if (!isRecord(cursor)) {
    throw new Error("MissAV 推荐游标无效");
  }
  const page = cursor.page;
  if (typeof page !== "number" || !Number.isInteger(page) || page < 1 || page > 1000000) {
    throw new Error("MissAV 推荐游标无效");
  }
  return page;
}

function validRecommendation(genre, cursor) {
  // Quick call (5 s app timeout): validation only, no network. genre
  // mirrors the permissive validCategory (top category id, genre slug,
  // or a learned tag label all resolve through the catalog routes);
  // cursor is the page number.
  recommendationGenre(genre);
  recommendationPage(cursor);
  return null;
}

function recommendations(genre, cursor, seen) {
  const category = recommendationGenre(genre);
  const page = recommendationPage(cursor);
  // Synthesized from the verified view sorts (MISSAV-SORT-VERIFIED.md,
  // 2026-11-25): weekly_views on the genre's own list. The variable
  // /dmNNN/ path prefix is never hardcoded — clean URLs follow
  // redirects, exactly like the catalog flows.
  const result = fetchCatalogPage(page, category, "", { sort: "weekly_views" });
  const prefix = host.source + ":";
  const exclude = new Set();
  if (Array.isArray(seen)) {
    for (const entry of seen) {
      const identifier = String(entry || "").trim();
      if (identifier === "") {
        continue;
      }
      exclude.add(identifier);
      exclude.add(identifier.startsWith(prefix) ? identifier.slice(prefix.length) : identifier);
    }
  }
  const items = result.items.filter((item) => !exclude.has(item.id) && !exclude.has(item.sourceId));
  return { items, cursor: { page: page + 1 }, hasMore: result.hasMore };
}

function coverAddress(drama, sourceID) {
  if (isRecord(drama)) {
    const existing = firstNonEmpty(drama.cover, drama.coverUrl);
    if (existing !== "") {
      if (existing.startsWith("https://wsrv.nl/")) {
        return existing;
      }
      const wrapped = coverAddressFor(existing);
      return wrapped !== "" ? wrapped : existing;
    }
  }
  const sourceId = String(sourceID || (isRecord(drama) ? drama.sourceId : "") || "").trim();
  if (!slugPattern.test(sourceId)) {
    throw new Error("MissAV 视频 ID 无效");
  }
  // Metadata-only parse: og:image/poster without the costly tagsOf()
  // DOM walk that detail() performs.
  const document = fetchDocument(siteBaseUrl + "/cn/" + sourceId);
  const metadata = metadataOf(document);
  return coverAddressFor(firstNonEmpty(metadata["og:image"], metadata["twitter:image"], poster(document)));
}

function needsExtraMetadata(drama) {
  // Quick call (5 s app timeout): no network. The app passes a
  // LibraryDrama whose synopsis field is "description" (intro/desc are
  // checked too so a Drama-shaped argument still works). Both keyed
  // fields come from detail(): og:description and the full tag list.
  if (!isRecord(drama)) {
    return false;
  }
  const synopsis = [drama.description, drama.intro, drama.desc].find((value) => typeof value === "string" && value.trim() !== "");
  const hasTags = Array.isArray(drama.tags) && drama.tags.length > 0;
  return synopsis === undefined || !hasTags;
}

function extraMetadata(drama, sourceID) {
  const sourceId = String(sourceID || (isRecord(drama) ? drama.sourceId : "") || "").trim();
  if (!slugPattern.test(sourceId)) {
    return null;
  }
  try {
    return detailResult(sourceId).drama;
  } catch (failure) {
    return null;
  }
}

const catalogStateMaxAgeMs = 30 * 24 * 60 * 60 * 1000;

function catalogState() {
  // Persists the learned label -> route mappings (routeByTag) so tag /
  // actress taps resolve directly after a restart instead of falling
  // back to /cn/search/. Static seeds stay in code and are excluded.
  // Quick call: serialize in-memory state only, no network, no secrets
  // (routes are public site paths). This is the module's first
  // persistence; it stays bounded by the in-memory cap.
  try {
    const entries = [];
    for (const [label, route] of routeByTag) {
      if (routeSeedKeys.has(label)) {
        continue;
      }
      entries.push([label, route]);
      if (entries.length >= maxCacheEntries) {
        break;
      }
    }
    return { v: 1, ts: Date.now(), entries };
  } catch (failure) {
    return {};
  }
}

function restoreCatalogState(raw) {
  // Validates shape and expiry, then merges without clobbering fresher
  // in-memory entries (anything already known wins). Corrupt state is
  // silently ignored; a stale route self-heals through the search
  // fallback in resolveCatalogAddresses. Never throws, no network.
  try {
    if (!isRecord(raw) || raw.v !== 1) {
      return;
    }
    const ts = raw.ts;
    if (typeof ts !== "number" || !isFinite(ts) || ts <= 0) {
      return;
    }
    const now = Date.now();
    if (ts > now || now - ts > catalogStateMaxAgeMs) {
      return;
    }
    if (!Array.isArray(raw.entries)) {
      return;
    }
    for (const entry of raw.entries) {
      if (!Array.isArray(entry) || entry.length !== 2) {
        continue;
      }
      const label = typeof entry[0] === "string" ? entry[0].trim() : "";
      const route = typeof entry[1] === "string" ? entry[1].trim() : "";
      if (label === "" || label.length > 96 || routeByTag.has(label)) {
        continue;
      }
      if (route.length > 256 || !route.startsWith("/cn/") || /[\s?#\\]/.test(route)) {
        continue;
      }
      if (routeByTag.size >= maxCacheEntries) {
        break;
      }
      routeByTag.set(label, route);
    }
  } catch (failure) {
    // Corrupt state must never break the catalog.
  }
}

module.exports = {
  validCategory,

  categories() {
    // 1.0.32：跟返站方頂部導航嘅五個影片分類，不再刮 /cn/genres
    //（舊版最多回傳 200 個類型 tab）。順序跟站內導航一致；
    // app 自己的「推薦」tab 由 app 另行加入，不在這裡。
    // 「全部」係 app 自己加嘅，唔關模組事。
    // 1.0.104：個人四分類刪走（改由 app 追劇頁「MissAV 收藏」tab
    // 經 libraryItems 顯示），只回公開五分類。
    return [
      { id: "chinese-subtitle", name: "中文字幕" },
      { id: "japanese-av", name: "观看日本 AV" },
      { id: "素人", name: "素人" },
      { id: "uncensored-leak", name: "无码影片" },
      { id: "asia-av", name: "亚洲 AV" },
    ];
  },

  filters(category) {
    // 有系列組的分類（素人、無碼流出、观看日本 AV）加一組「系列」在前，
    // 其餘分類維持排序＋過濾兩組。filters() 是純靜態聲明、無任何
    // 拉取或依賴，不會回傳空、不會出錯。
    // 亚洲 AV 無系列組：其下拉只有麻豆傳媒係影片列表（即係 tab 預設本身），
    // TWAV／Furuke 未核實到 URL，韓國／中國直播係直播頁唔係影片列表。
    const seriesTable = seriesOptionsFor(category);
    if (seriesTable) {
      return [
        { id: "series", name: "系列", options: seriesTable.slice() },
        ...filterGroups(),
      ];
    }
    return filterGroups();
  },

  catalogPage(page, category, filtersObj) {
    return fetchCatalogPage(page, category, "", filtersObj);
  },

  search(page, query, filtersObj) {
    // 1.0.29：接受可選第三參數 filters（app 搜尋頁篩選欄將以此傳入），
    // 以 catalogQuerySuffix 同一方式將 sort／filter 加落請求
    //（站方形式 ?sort=X&filters=Y&page=N，已核實）；不傳時
    // filtersObj 為 undefined，suffix 為空，行為同 v1.0.9／1.0.28 逐字一樣。
    // 搜尋路由（routeByTag／/cn/search/）不變；系列篩選只適用於目錄頁
    // 有系列組的分類（素人／無碼流出／观看日本 AV），搜尋不套用（category 在此恒為 ""）。
    query = query.trim();
    if (query === "" || query.length > 256) {
      throw new Error("MissAV 搜索关键词无效");
    }
    return fetchCatalogPage(page, "", query, filtersObj);
  },

  detail(sourceId) {
    return detailResult(sourceId);
  },

  resolveMedia(task) {
    const dramaPrefix = host.source + ":";
    const sourceId = task.dramaId.startsWith(dramaPrefix) ? task.dramaId.slice(dramaPrefix.length).trim() : "";
    // 影片 slug 藏在 chapter.videoUrl（missav-play://<slug>）；
    // 普通影片分集同樣帶此形式且 slug 等於 sourceId，行為不變。
    let slug = sourceId;
    const videoUrl = String((task.chapter && task.chapter.videoUrl) || "");
    if (videoUrl.startsWith("missav-play://")) {
      slug = videoUrl.slice("missav-play://".length).trim();
    }
    if (!slugPattern.test(slug) || !task.chapter.id.startsWith(host.chapterId(sourceId, ""))) {
      throw new Error("MissAV 播放分集信息无效，请刷新详情");
    }
    let stream = cachedStream(slug);
    if (!stream) {
      stream = pageStream(slug).stream;
    }
    const referer = stream.pageUrl || siteBaseUrl + "/cn/" + slug;
    const address = chooseStream(slug, stream, referer);
    if (address === "") {
      throw new Error("MissAV 页面里未解析到播放地址");
    }
    try {
      return host.prepareWebMedia({
        url: address,
        referer,
        userAgent,
      }, channel);
    } catch (error) {
      try {
        host.cacheSet("missav-stream:" + slug, "", 0);
        host.cacheSet("missav-play:" + slug, "", 0);
      } catch (cacheError) {}
      const fresh = pageStream(slug);
      const freshReferer = fresh.pageUrl || referer;
      const freshAddress = chooseStream(slug, fresh.stream, freshReferer);
      if (freshAddress === "") {
        throw error;
      }
      return host.prepareWebMedia({
        url: freshAddress,
        referer: freshReferer,
        userAgent,
      }, channel);
    }
  },

  // Extended module API (1.0.86).
  suggestions,
  validRecommendation,
  recommendations,
  coverAddress,
  needsExtraMetadata,
  extraMetadata,
  catalogState,
  restoreCatalogState,

  // 帳號登入（1.0.101）：app 瀏覽器登入後經 setCookies 回寫
  // Cookie＋UA（跟 supjav-cookie 先例，不存密碼）。
  account(command, input) {
    const data = isRecord(input) ? input : {};
    switch (command) {
      case "": {
        const session = loadSession();
        return { loggedIn: !!session.cookie };
      }
      case "setCookies": {
        const cookie = String(data.cookie || "").trim();
        if (!cookie) throw new Error("沒有收到瀏覽器登入的 Cookie");
        saveSession({ v: 1, cookie, ua: String(data.ua || "").trim() });
        return { loggedIn: true };
      }
      case "clearCookies": {
        saveSession(null);
        return { loggedIn: false };
      }
    }
    throw new Error("不支持的應用操作");
  },

  // library 能力（1.0.101）：站方收藏列表＋收藏寫入，見上方說明。
  libraryItems,
  libraryWrite,

  // 同番號不同版本（1.0.401）：App ⇄ 下拉用，見 relatedVersions 說明。
  relatedVersions,
};
