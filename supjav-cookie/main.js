"use strict";

// SupJAV (supjav.com) module for Hopeapp.
// supjav.com sits behind Cloudflare: the app shows a browser-verification
// button for this module (id "supjav-cookie" + account capability), the
// user passes the challenge in the in-app WebView, and the app writes the
// cookies + UA back through account("setCookies", {cookie, ua}). Browse
// requests to supjav.com then carry that Cookie header and UA.
//
// Playback (ST / Streamtape, verified 2026-11-27):
//   video page -> extract the ST "?l=" token (see collectTokens; the
//   exact spot the tokens live in the raw HTML is UNVERIFIED, so several
//   strategies are tried and each candidate is run through the chain
//   until one yields a stream)
//   -> GET lk1.supremejav.com/supjav.php?l=<token>&bg=undefined
//      (Referer = video page; the page builds "?c=" + OLID in JS)
//   -> GET lk1.supremejav.com/supjav.php?c=<OLID> (Referer = ?l= URL,
//      follows the 302 to streamtape.com/e/<id>/<file>.mp4)
//   -> robotlink split-string assembly -> streamtape get_video URL.
// The Streamtape token is IP-bound; the module runs on the user's
// device, so the fetch IP and the playback IP are the same.
// VOE is WASM-obfuscated and deliberately not attempted. EVS is tried
// only as a last resort (JWPlayer file: in its ?c= page, if present).

const SITE = "https://supjav.com";
const SESSION_KEY = "supjav-session";
const FALLBACK_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const SERVERS = ["EVS", "FST", "VAS", "ST", "VOE", "LUC"];

const CATEGORIES = [
  { id: "home", name: "首頁" },
  { id: "popular", name: "熱門" },
  { id: "censored-jav", name: "有碼" },
  { id: "uncensored-jav", name: "無碼" },
  { id: "amateur", name: "素人" },
  { id: "chinese-subtitles", name: "中文字幕" },
  { id: "reducing-mosaic", name: "無碼破解" },
  { id: "english-subtitles", name: "英文字幕" },
];

const CATEGORY_PATHS = {
  home: "/zh",
  popular: "/zh/popular",
  "censored-jav": "/zh/category/censored-jav",
  "uncensored-jav": "/zh/category/uncensored-jav",
  amateur: "/zh/category/amateur",
  "chinese-subtitles": "/zh/category/chinese-subtitles",
  "reducing-mosaic": "/zh/category/reducing-mosaic",
  "english-subtitles": "/zh/category/english-subtitles",
};

// Display name per category id. Item categoryName must always carry the
// Chinese display name, never the raw English id (the app would build
// duplicate English local tabs next to the module's own tabs).
const CATEGORY_NAMES = {};
for (const cat of CATEGORIES) CATEGORY_NAMES[cat.id] = cat.name;

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value) {
  return typeof value === "string" ? value : "";
}

function firstNonEmpty() {
  for (const value of arguments) {
    if (typeof value === "string" && value.trim() !== "") return value;
  }
  return "";
}

function enc(value) {
  return encodeURIComponent(String(value));
}

function decodeHtml(text) {
  if (!text) return "";
  let value = String(text);
  value = value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  value = value.replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&#43;/g, "+");
  value = value.replace(/&nbsp;/g, " ");
  return value.trim();
}

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ---------------------------------------------------------------- session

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
    return { v: 1, cookie: str(stored.cookie), ua: str(stored.ua) };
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

// ---------------------------------------------------------------- http

function fetchPage(url, options) {
  const opts = options || {};
  const session = loadSession();
  const headers = {
    "User-Agent": session.ua || FALLBACK_UA,
    Accept: "text/html,application/xhtml+xml",
  };
  if (opts.referer) headers.Referer = opts.referer;
  if (opts.withCookie && session.cookie) headers.Cookie = session.cookie;
  let res;
  try {
    res = host.fetch({
      url: url,
      method: opts.method || "GET",
      headers: headers,
      timeoutMs: 25000,
      limit: 6 * 1024 * 1024,
      anyStatus: true,
      followRedirects: !!opts.followRedirects,
    });
  } catch (failure) {
    const message = firstNonEmpty(str(failure && failure.message), "網絡錯誤");
    // Keep the Cloudflare phrase in the message so the app's self-heal
    // guide offers the in-app verification button for CF blocks.
    const cf = /403|503|challenge|cloudflare|just a moment|blocked/i.test(message);
    throw new Error("SupJAV 連線失敗：" + message + (cf ? "（Cloudflare 人机验证）" : ""));
  }
  return {
    status: res.status || 0,
    body: typeof res.body === "string" ? res.body : "",
    blocked: !!res.blocked,
  };
}

// supjav.com answers with a Cloudflare challenge when the stored cookie
// is missing or stale; turn that into an instruction the user can act on.
function assertSitePage(page, what) {
  const body = page.body || "";
  const challenged =
    page.blocked ||
    page.status === 403 ||
    page.status === 503 ||
    /Just a moment|Attention Required|Enable JavaScript and cookies|__cf_chl|cf-browser-verification|challenge-error-text/i.test(body.slice(0, 6000));
  if (challenged) {
    const session = loadSession();
    if (!session.cookie) {
      throw new Error("SupJAV 需要先過 Cloudflare 驗證（Cloudflare 人机验证），請到「我的 › 模組 › SupJAV」撳「瀏覽器驗證」完成驗證後再試");
    }
    throw new Error("SupJAV 驗證已失效（Cloudflare 人机验证），請到「我的 › 模組 › SupJAV」重新做「瀏覽器驗證」");
  }
  if (page.status < 200 || page.status >= 300) {
    throw new Error("SupJAV " + what + "失敗：HTTP " + page.status);
  }
  if (!body) {
    throw new Error("SupJAV " + what + "失敗：回應內容為空");
  }
}

function fetchSite(url, what) {
  const page = fetchPage(url, { referer: SITE + "/zh/", withCookie: true });
  assertSitePage(page, what);
  return page.body;
}

// ---------------------------------------------------------------- listing

function cardFromWindow(id, windowText, categoryName) {
  let cover = "";
  let title = "";
  let img = /<img[^>]*src="([^"]+)"[^>]*alt="([^"]*)"/.exec(windowText);
  if (img) {
    cover = img[1];
    title = img[2];
  } else {
    img = /<img[^>]*alt="([^"]*)"[^>]*src="([^"]+)"/.exec(windowText);
    if (img) {
      title = img[1];
      cover = img[2];
    }
  }
  // Lazy-loaded covers: off-screen <img> carry a 1x1 data: placeholder
  // in src with the real URL in a data-* attribute (verified via Edge
  // 2026-11-27). Prefer the real URL.
  if (!cover || cover.indexOf("data:") === 0) {
    const lazy = /data-(?:src|original|lazy-src|lazy)="([^"]+)"/.exec(windowText);
    if (lazy) cover = lazy[1];
  }
  if (!title) {
    const heading = /<h3[^>]*>[\s\S]*?<a[^>]*>([^<]+)<\/a>/.exec(windowText);
    if (heading) title = heading[1];
  }
  title = decodeHtml(title);
  if (!title) return null;
  const dateMatch = /(\d{4}\/\d{2}\/\d{2})/.exec(windowText);
  const viewsMatch = /([\d,]+)\s*Views/i.exec(windowText);
  return {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: title,
    name: title,
    cover: decodeHtml(cover || ""),
    coverUrl: decodeHtml(cover || ""),
    categoryName: categoryName || "",
    onlineDate: dateMatch ? dateMatch[1] : "",
    remark: viewsMatch ? viewsMatch[1] + " 次觀看" : "",
  };
}

function cardsFromHtml(html, categoryName) {
  const items = [];
  const seen = {};
  const pattern = /href="(?:https:\/\/supjav\.com)?\/zh\/(\d+)\.html"/g;
  let match;
  while ((match = pattern.exec(html)) !== null) {
    const id = match[1];
    if (seen[id]) continue;
    const windowText = html.slice(match.index, match.index + 1400);
    const card = cardFromWindow(id, windowText, categoryName);
    if (!card) continue;
    seen[id] = 1;
    items.push(card);
  }
  return items;
}

function maxPageOf(html) {
  let max = 1;
  const pattern = /\/page\/(\d+)/g;
  let match;
  while ((match = pattern.exec(html)) !== null) {
    const page = parseInt(match[1], 10);
    if (page > max) max = page;
  }
  return max;
}

function hasMoreOf(html, page, items) {
  if (items.length === 0) return false;
  const max = maxPageOf(html);
  if (max > page) return true;
  // No pagination links found (e.g. the homepage): fall back to a full
  // page of items suggesting another page exists. UNVERIFIED against
  // the live site (the VM is Cloudflare-blocked).
  return max === 1 && items.length >= 20;
}

function categoryUrl(category, page) {
  const base = CATEGORY_PATHS[category];
  if (page <= 1) return SITE + base;
  return SITE + base + "/page/" + page;
}

// ---------------------------------------------------------------- detail

function normalizeId(ref) {
  const text = String(ref || "").trim();
  const withExt = /(\d+)\.html/.exec(text);
  if (withExt) return withExt[1];
  const digits = text.match(/\d+/g);
  return digits && digits.length ? digits[digits.length - 1] : "";
}

function detailCover(html) {
  const og = /property="og:image"\s+content="([^"]+)"/.exec(html) ||
    /content="([^"]+)"\s+property="og:image"/.exec(html);
  if (og && og[1].indexOf("img.supjav.com") >= 0) return decodeHtml(og[1]);
  const images = html.match(/https:\/\/img\.supjav\.com\/images\/[^"'\s]+\.jpg/g) || [];
  for (const image of images) {
    if (image.indexOf("!") < 0) return image;
  }
  if (images.length > 0) return images[0].replace(/![^/]*$/, "");
  return og ? decodeHtml(og[1]) : "";
}

// Meta links (category / maker / cast / tag) as chip text. Only links
// after the <h1> are considered so the site navigation (which repeats
// the top-level categories on every page) does not pollute the chips.
function detailTags(html) {
  const tags = [];
  const seen = {};
  const push = (value) => {
    const tag = decodeHtml(value);
    if (!tag || seen[tag]) return;
    seen[tag] = 1;
    if (tags.length < 24) tags.push(tag);
  };
  const h1Index = html.search(/<h1[\s>]/);
  const body = h1Index >= 0 ? html.slice(h1Index) : html;
  const collect = (pattern) => {
    let match;
    while ((match = pattern.exec(body)) !== null) push(match[2]);
  };
  collect(/href="(?:https:\/\/supjav\.com)?\/zh\/category\/(?!maker\/|cast\/)([a-z0-9-]+)"[^>]*>([^<]+)</g);
  collect(/href="(?:https:\/\/supjav\.com)?\/zh\/category\/maker\/([a-z0-9-]+)"[^>]*>([^<]+)</g);
  collect(/href="(?:https:\/\/supjav\.com)?\/zh\/category\/cast\/([a-z0-9-]+)"[^>]*>([^<]+)</g);
  collect(/href="(?:https:\/\/supjav\.com)?\/zh\/tag\/([a-z0-9-]+)"[^>]*>([^<]+)</g);
  return tags;
}

// Cast （演員陣容， detail 合約可選欄 cast）: the /zh/category/cast/
// links that detailTags() already collects as chips, kept separate
// here so detail() can expose them as cast. Same after-<h1> scoping
// as detailTags so navigation links never leak in. Names only —
// the detail page carries no actress photos.
function detailCast(html) {
  const cast = [];
  const seen = {};
  const h1Index = html.search(/<h1[\s>]/);
  const body = h1Index >= 0 ? html.slice(h1Index) : html;
  const pattern = /href="(?:https:\/\/supjav\.com)?\/zh\/category\/cast\/([a-z0-9-]+)"[^>]*>([^<]+)</g;
  let match;
  while ((match = pattern.exec(body)) !== null) {
    const name = decodeHtml(match[2]);
    if (!name || seen[name]) continue;
    seen[name] = 1;
    cast.push({ name: name });
    if (cast.length >= 30) break;
  }
  return cast;
}

function cdNumbers(html) {
  const nums = [];
  const seen = {};
  const pattern = /<a[^>]*href="#"[^>]*>([^<]+)<\/a>/g;
  let match;
  while ((match = pattern.exec(html)) !== null) {
    const text = decodeHtml(match[1]);
    const found = /CD\s*(\d+)/i.exec(text) || /Part\s*(\d+)/i.exec(text);
    if (!found) continue;
    const n = parseInt(found[1], 10);
    if (n > 0 && !seen[n]) {
      seen[n] = 1;
      nums.push(n);
    }
  }
  nums.sort((a, b) => a - b);
  return nums;
}

// ---------------------------------------------------------------- tokens

function unescapeQuotes(html) {
  return String(html || "").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'");
}

// Collect candidate "?l=" tokens from the raw detail HTML. The server
// anchors themselves carry href="javascript:;" and the token only
// materialises into the iframe after a click, so where the tokens live
// in the raw HTML is UNVERIFIED. Strategies, in order:
//   A. literal supjav.php?l=<hex> occurrences;
//   B. key/value pairs keyed by a server name (JS objects, data attrs);
//   C. tokens in the neighbourhood of a server-name anchor (>ST<);
//   D. long hex strings inside <script> blocks that mention a server.
// resolveMedia tries the candidates in order (ST-associated first) and
// runs each through the embed chain until one yields a stream, so a
// mis-associated candidate only costs one failed attempt.
function collectTokens(html) {
  const text = unescapeQuotes(html);
  const byServer = {};
  const all = [];
  const seenAll = {};
  const pushAll = (token) => {
    if (token && !seenAll[token]) {
      seenAll[token] = 1;
      all.push(token);
    }
  };
  const pushServer = (server, token) => {
    if (!byServer[server]) byServer[server] = [];
    if (byServer[server].indexOf(token) < 0) byServer[server].push(token);
    pushAll(token);
  };
  let match;
  const reA = /supjav\.php\?l=([0-9a-f]{32,})/g;
  while ((match = reA.exec(text)) !== null) pushAll(match[1]);
  for (const server of SERVERS) {
    const reB = new RegExp("[\"']?" + server + "[\"']?\\s*[:=]\\s*[\"']([0-9a-f]{32,})[\"']", "g");
    while ((match = reB.exec(text)) !== null) pushServer(server, match[1]);
    const reB2 = new RegExp("data-(?:server|name)=[\"']" + server + "[\"'][^>]{0,300}?([0-9a-f]{32,})", "g");
    while ((match = reB2.exec(text)) !== null) pushServer(server, match[1]);
  }
  // C0: data attributes / ?l= inside the server's own anchor tag.
  for (const server of SERVERS) {
    const reTag = new RegExp("<a\\b[^>]*>\\s*" + server + "\\s*<\\/a>", "g");
    while ((match = reTag.exec(text)) !== null) {
      const tag = match[0];
      let found;
      const reAttr = /data-[\w-]*=["']([0-9a-f]{32,})["']/g;
      while ((found = reAttr.exec(tag)) !== null) pushServer(server, found[1]);
      const reL = /supjav\.php\?l=([0-9a-f]{32,})/g;
      while ((found = reL.exec(tag)) !== null) pushServer(server, found[1]);
      const reOnclick = /onclick=["'][^"']*?([0-9a-f]{64,})[^"']*?["']/g;
      while ((found = reOnclick.exec(tag)) !== null) pushServer(server, found[1]);
    }
  }
  // C: tokens in the neighbourhood of a server-name anchor (>ST<).
  for (const server of SERVERS) {
    const reC = new RegExp(">" + server + "<", "g");
    while ((match = reC.exec(text)) !== null) {
      const win = text.slice(Math.max(0, match.index - 800), match.index + 800);
      let found;
      const reW1 = /supjav\.php\?l=([0-9a-f]{32,})/g;
      while ((found = reW1.exec(win)) !== null) pushServer(server, found[1]);
      const reW2 = /data-[\w-]*=["']([0-9a-f]{32,})["']/g;
      while ((found = reW2.exec(win)) !== null) pushServer(server, found[1]);
      const reW3 = /["']([0-9a-f]{64,})["']/g;
      while ((found = reW3.exec(win)) !== null) pushServer(server, found[1]);
    }
  }
  const scripts = text.match(/<script[\s\S]*?<\/script>/g) || [];
  for (const block of scripts) {
    for (const server of SERVERS) {
      if (!new RegExp("\\b" + server + "\\b").test(block)) continue;
      const reD = /["']([0-9a-f]{64,})["']/g;
      let found;
      while ((found = reD.exec(block)) !== null) pushServer(server, found[1]);
    }
  }
  // E (fallback): real ?l= tokens are exactly 128 lowercase hex
  // (verified via Edge 2026-11-27). Collect every standalone 128-hex
  // run in the page as a low-priority candidate.
  const runs = text.match(/[0-9a-f]+/g) || [];
  for (const run of runs) {
    if (run.length === 128) pushAll(run);
  }
  return { byServer: byServer, all: all };
}

// Tokens near a label (used for CD parts: a CD chapter prefers tokens
// found near its "CD n" label; whether tokens differ per CD is
// UNVERIFIED).
function tokensNearLabel(html, labelPattern) {
  const text = unescapeQuotes(html);
  const out = [];
  const seen = {};
  const pattern = new RegExp(labelPattern, "g");
  let match;
  while ((match = pattern.exec(text)) !== null) {
    const win = text.slice(Math.max(0, match.index - 800), match.index + 800);
    let found;
    const reW = /supjav\.php\?l=([0-9a-f]{32,})|["']([0-9a-f]{64,})["']/g;
    while ((found = reW.exec(win)) !== null) {
      const token = found[1] || found[2];
      if (token && !seen[token]) {
        seen[token] = 1;
        out.push(token);
      }
    }
  }
  return out;
}

function orderedCandidates(html, cdN) {
  const found = collectTokens(html);
  const ordered = [];
  const seen = {};
  const push = (token) => {
    if (token && !seen[token]) {
      seen[token] = 1;
      ordered.push(token);
    }
  };
  if (cdN > 1) tokensNearLabel(html, "CD\\s*" + cdN + "\\b").forEach(push);
  (found.byServer.ST || []).forEach(push);
  found.all.forEach(push);
  return {
    candidates: ordered,
    evs: (found.byServer.EVS || []).concat(found.byServer.FST || []),
  };
}

// The ?l= page builds the inner iframe as src="?c='+OLID+'". Extract
// the OLID value generically: concatenation variable first, then a
// literal ?c=<hex>, then a variable literally named OLID, then the
// longest quoted hex string on the (small) page.
// REAL PAGE (verified 2026-11-27 via Edge + curl): the page REVERSES
// the OLID before use — OLID = OLID.split('').reverse().join('') — so
// variable-based extractions must be reversed when the page contains
// a reverse() call. A literal ?c=<hex> already in the HTML (rendered
// DOM) is final and must NOT be reversed.
function extractOlid(html) {
  const maybeReverse = (value) =>
    value && /reverse\s*\(\s*\)/.test(html)
      ? value.split("").reverse().join("")
      : value;
  let match = /\?c=["']\s*\+\s*([A-Za-z_$][\w$]*)/.exec(html);
  if (match) {
    const varPattern = new RegExp(
      "(?:var\\s+|let\\s+|const\\s+)?" + escapeRegExp(match[1]) + "\\s*=\\s*[\"']([0-9a-f]{32,})[\"']"
    );
    const varMatch = varPattern.exec(html);
    if (varMatch) return maybeReverse(varMatch[1]);
  }
  match = /\?c=([0-9a-f]{32,})/.exec(html);
  if (match) return match[1];
  match = /OLID\s*=\s*["']([0-9a-f]{32,})["']/.exec(html);
  if (match) return maybeReverse(match[1]);
  const quoted = html.match(/["'][0-9a-f]{64,}["']/g);
  if (quoted && quoted.length > 0) {
    quoted.sort((a, b) => b.length - a.length);
    return maybeReverse(quoted[0].slice(1, -1));
  }
  return "";
}

function normalizeStreamUrl(url) {
  let value = String(url || "").trim();
  if (value.indexOf("//") === 0) value = "https:" + value;
  else if (value.indexOf("/streamtape.com/") === 0) value = "https://" + value.slice(1);
  else if (value.indexOf("/") === 0) value = "https://streamtape.com" + value;
  return /^https:\/\/streamtape\.com\/get_video\?/.test(value) ? value : "";
}

// Streamtape embed pages assemble the stream URL in JS:
//   getElementById('robotlink').innerHTML =
//     '//streamt' + ('xcdape.com/get_video?...').substring(2).substring(1)
// Parse that shape generically (either quote style, any substring /
// substr chain), then fall back to the #robotlink element text and to
// a literal get_video URL anywhere on the page.
function assembleStreamtape(html) {
  const pattern = /getElementById\(\s*['"](?:robotlink|ideoolink)['"]\s*\)\.innerHTML\s*=\s*(['"])((?:(?!\1)[\s\S])*?)\1\s*\+\s*\(\s*(['"])((?:(?!\3)[\s\S])*?)\3\s*\)((?:\s*\.(?:substring|substr)\(\s*\d+\s*\))+)/;
  const match = pattern.exec(html);
  if (match) {
    let tail = match[4];
    const chain = match[5].match(/(?:substring|substr)\(\s*(\d+)\s*\)/g) || [];
    for (const step of chain) {
      const n = parseInt(/\d+/.exec(step)[0], 10);
      tail = tail.substring(n);
    }
    const assembled = normalizeStreamUrl(match[2] + tail);
    if (assembled) return assembled;
  }
  const div = /id=["']robotlink["'][^>]*>([^<]+)</.exec(html);
  if (div) {
    const fromDiv = normalizeStreamUrl(div[1].trim());
    if (fromDiv) return fromDiv;
  }
  const literal = /https:\/\/streamtape\.com\/get_video\?[^\s"']+/.exec(html);
  if (literal) return normalizeStreamUrl(literal[0]);
  return "";
}

// EVS last resort: its ?c= page is a JWPlayer served by lk1 itself.
// Only a plainly visible file:/sources stream counts; anything deeper
// is not attempted.
function extractJwFile(html) {
  let match = /["']?file["']?\s*:\s*["'](https?:\/\/[^"']+\.(?:m3u8|mp4)[^"']*)["']/.exec(html);
  if (match) return match[1];
  match = /(https?:\/\/[^\s"']+\.m3u8[^\s"']*)/.exec(html);
  if (match) return match[1];
  return "";
}

// Run one candidate token through the lk1 chain. Returns the final
// player page body plus the ?c= URL, or throws with the failing step.
// lk1 fetches use POST on purpose: the app routes GET fetches for
// bridge-registered hosts (lk1 is in this module's manifest hosts)
// through the WebView bridge, which returns the RENDERED page — and
// the ?l= page's JS wipes its body to "404" when loaded top-level,
// destroying the OLID. POST bypasses bridge routing (GET-only) and
// returns raw HTML; lk1's PHP reads $_GET regardless of method
// (verified 2026-11-27).
function fetchPlayerPage(token, pageUrl) {
  const lUrl = "https://lk1.supremejav.com/supjav.php?l=" + token + "&bg=undefined";
  const lPage = fetchPage(lUrl, { referer: pageUrl, method: "POST" });
  if (lPage.status !== 200 || !lPage.body) {
    throw new Error("嵌入頁回應異常（HTTP " + lPage.status + "）");
  }
  const olid = extractOlid(lPage.body);
  if (!olid) throw new Error("嵌入頁搵唔到第二層令牌");
  const cUrl = "https://lk1.supremejav.com/supjav.php?c=" + olid;
  const cPage = fetchPage(cUrl, { referer: lUrl, followRedirects: true, method: "POST" });
  if (cPage.status !== 200 || !cPage.body) {
    throw new Error("播放器頁回應異常（HTTP " + cPage.status + "）");
  }
  return { body: cPage.body, cUrl: cUrl };
}

function resolveViaSt(token, pageUrl) {
  const player = fetchPlayerPage(token, pageUrl);
  const streamUrl = assembleStreamtape(player.body);
  if (!streamUrl) throw new Error("播放器頁搵唔到串流地址");
  const idMatch = /[?&]id=([^&]+)/.exec(streamUrl);
  const embedUrl = idMatch ? "https://streamtape.com/e/" + idMatch[1] : "https://streamtape.com/";
  return { url: streamUrl, referer: embedUrl, label: "ST" };
}

function resolveViaEvs(token, pageUrl) {
  const player = fetchPlayerPage(token, pageUrl);
  const streamUrl = extractJwFile(player.body);
  if (!streamUrl) throw new Error("EVS 播放器頁搵唔到串流地址");
  return { url: streamUrl, referer: player.cUrl, label: "EVS" };
}

// ---------------------------------------------------------------- extended API
//
// Extended module API (manifest capabilities: suggestions,
// recommendations, cover, metadata). Everything below reuses the
// existing fetch/parse helpers; the catalog/search/detail/playback
// flows above are untouched. catalogState is deliberately not
// implemented: the CF cookie + UA already live in host state
// ("supjav-session", written by account("setCookies")) and in the
// app's sourceAccount store, so copying them into catalogState would
// create a second source of truth and risk resurrecting stale
// cookies. continuousFeed is not implemented either: the site uses
// numbered /page/N pagination.

const SUGGESTION_LIMIT = 10;
const SUGGESTION_CACHE_MS = 2 * 60 * 1000;

function extCacheGet(key) {
  try {
    return host.cacheGet(key);
  } catch (failure) {
    return null;
  }
}

function extCacheSet(key, value, ttl) {
  try {
    host.cacheSet(key, value, ttl);
  } catch (failure) {}
}

function suggestions(query) {
  // Fires while typing: session check first (no stored CF cookie ->
  // [] with zero fetches), cache-first, page 1 only, and fail soft
  // with [] on any error. In particular the re-verify error from
  // assertSitePage must never surface while typing.
  try {
    const keyword = String(query || "").trim();
    if (keyword === "" || keyword.length > 256) {
      return [];
    }
    const session = loadSession();
    if (!session.cookie) {
      return [];
    }
    const cacheKey = "suggest:" + keyword;
    const cached = extCacheGet(cacheKey);
    if (Array.isArray(cached)) {
      return cached.slice();
    }
    if (typeof cached === "string" && cached !== "") {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch (failure) {}
    }
    const html = fetchSite(SITE + "/zh/?s=" + enc(keyword), "搜尋");
    const items = cardsFromHtml(html, "");
    const names = [];
    const seenNames = {};
    for (const item of items) {
      if (names.length >= SUGGESTION_LIMIT) break;
      const title = str(item && item.title).trim();
      if (title === "" || title === keyword || seenNames[title]) continue;
      seenNames[title] = 1;
      names.push(title.length > 256 ? title.slice(0, 256) : title);
    }
    extCacheSet(cacheKey, JSON.stringify(names), SUGGESTION_CACHE_MS);
    return names;
  } catch (failure) {
    return [];
  }
}

function recommendationCategory(genre) {
  const value = String(genre || "").trim();
  if (value === "") return "popular";
  // The app's recommend feed always passes "find_drama"; unknown
  // values fall back to the default "popular" rail instead of
  // throwing (a throw from validRecommendation kills the source).
  if (!CATEGORY_PATHS[value]) {
    return "popular";
  }
  return value;
}

function recommendationPageOf(cursor) {
  let page = 1;
  if (typeof cursor === "number" && isFinite(cursor)) {
    page = Math.floor(cursor);
  } else if (typeof cursor === "string" && /^[0-9]+$/.test(cursor.trim())) {
    page = parseInt(cursor.trim(), 10);
  } else if (isRecord(cursor) && typeof cursor.page === "number" && isFinite(cursor.page)) {
    page = Math.floor(cursor.page);
  }
  return page >= 1 && page <= 1000000 ? page : 1;
}

function validRecommendation(genre, cursor) {
  // Quick call (5 s app timeout): validation only, no network. The
  // cursor is the page number recommendations() returned last time;
  // its shape is normalised there, so it is not validated here.
  recommendationCategory(genre);
  return null;
}

function recommendations(genre, cursor, seen) {
  const key = recommendationCategory(genre);
  const page = recommendationPageOf(cursor);
  // Deliberate user action (not typing): fetch through fetchSite like
  // catalogPage does, so a missing/stale CF cookie surfaces the normal
  // verification error instead of silently returning an empty page.
  // Built on the popular/category pages only, never on search (the
  // search page 2+ URL shape is unverified).
  const html = fetchSite(categoryUrl(key, page), "讀取分類頁");
  const items = cardsFromHtml(html, CATEGORY_NAMES[key] || "");
  let hasMore = hasMoreOf(html, page, items);
  if (key === "home" && page === 1) hasMore = items.length > 0;
  const exclude = {};
  const addSeen = (value) => {
    const identifier = String(value || "").trim();
    if (identifier === "") return;
    exclude[identifier] = 1;
    const prefix = host.source + ":";
    if (identifier.indexOf(prefix) === 0) {
      exclude[identifier.slice(prefix.length)] = 1;
    }
  };
  if (Array.isArray(seen)) {
    for (const entry of seen) addSeen(entry);
  } else if (isRecord(seen)) {
    for (const k of Object.keys(seen)) addSeen(k);
  }
  const fresh = [];
  const picked = {};
  for (const item of items) {
    if (exclude[item.id] || exclude[item.sourceId] || picked[item.sourceId]) continue;
    picked[item.sourceId] = 1;
    fresh.push(item);
  }
  return { items: fresh, cursor: hasMore ? page + 1 : null, hasMore: hasMore };
}

function dramaSourceId(drama, sourceID) {
  let sid = normalizeId(sourceID);
  if (!sid && isRecord(drama)) sid = str(drama.sourceId).trim();
  if (!sid && isRecord(drama)) sid = normalizeId(drama.id);
  return /^\d+$/.test(sid) ? sid : "";
}

function coverAddress(drama, sourceID) {
  if (isRecord(drama)) {
    const existing = str(drama.cover).trim() || str(drama.coverUrl).trim();
    if (existing !== "") return existing;
  }
  const sourceId = dramaSourceId(drama, sourceID);
  if (!sourceId) {
    throw new Error("SupJAV 條目 ID 無效");
  }
  const html = fetchSite(SITE + "/zh/" + sourceId + ".html", "讀取詳情頁");
  return detailCover(html);
}

function needsExtraMetadata(drama) {
  // Quick call (5 s app timeout): no network. The app passes a
  // LibraryDrama (synopsis field "description", episode count field
  // "episodes"). detail() adds only tags + CD count (totalEpisode)
  // and has NO synopsis and NO onlineDate, so keying on
  // description/onlineDate would refetch forever.
  if (!isRecord(drama)) return false;
  const hasTags = Array.isArray(drama.tags) && drama.tags.length > 0;
  let episodes = 0;
  for (const value of [drama.episodes, drama.totalEpisode, drama.episodeCount]) {
    const n = typeof value === "number" ? value : parseInt(str(value), 10);
    if (isFinite(n) && n > episodes) episodes = n;
  }
  return !hasTags || episodes <= 0;
}

function extraMetadata(drama, sourceID) {
  const sourceId = dramaSourceId(drama, sourceID);
  if (!sourceId) return null;
  try {
    const html = fetchSite(SITE + "/zh/" + sourceId + ".html", "讀取詳情頁");
    // Patch carries only fields detail() genuinely provides. The
    // detail drama has no onlineDate/description, so those keys are
    // omitted entirely (MergeNativeDrama keeps the card's values for
    // absent patch fields).
    const patch = { id: host.dramaId(sourceId), source: host.source, sourceId: sourceId };
    const tags = detailTags(html);
    if (tags.length > 0) patch.tags = tags;
    const cds = cdNumbers(html);
    patch.totalEpisode = cds.length > 1 ? cds.length : 1;
    return patch;
  } catch (failure) {
    return null;
  }
}

// ---------------------------------------------------------------- exports

module.exports = {
  categories() {
    return CATEGORIES.slice();
  },

  validCategory(category) {
    return !!CATEGORY_PATHS[String(category)];
  },

  catalogPage(page, category) {
    const key = String(category);
    if (!CATEGORY_PATHS[key]) {
      throw new Error("SupJAV 沒有分類 " + category);
    }
    const current = page > 0 ? page : 1;
    const html = fetchSite(categoryUrl(key, current), "讀取分類頁");
    const items = cardsFromHtml(html, CATEGORY_NAMES[key] || "");
    let hasMore = hasMoreOf(html, current, items);
    if (key === "home" && current === 1) hasMore = items.length > 0;
    return { items: items, hasMore: hasMore };
  },

  search(page, query) {
    const keyword = String(query || "").trim();
    if (!keyword) return { items: [], hasMore: false };
    const current = page > 0 ? page : 1;
    // WordPress-style search. Page 2+ uses /zh/page/<n>/?s=... —
    // UNVERIFIED against the live site; parsed defensively either way.
    const url = current <= 1
      ? SITE + "/zh/?s=" + enc(keyword)
      : SITE + "/zh/page/" + current + "/?s=" + enc(keyword);
    const html = fetchSite(url, "搜尋");
    const items = cardsFromHtml(html, "");
    return { items: items, hasMore: hasMoreOf(html, current, items) };
  },

  detail(ref) {
    const sourceId = normalizeId(ref);
    if (!sourceId) throw new Error("SupJAV 條目 ID 無效");
    const url = SITE + "/zh/" + sourceId + ".html";
    const html = fetchSite(url, "讀取詳情頁");
    const titleMatch = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);
    const title = titleMatch ? stripTags(titleMatch[1]) : "";
    if (!title) throw new Error("SupJAV 沒有找到這一部影片");
    const viewsMatch = /([\d,]+)\s*Views/i.exec(html);
    const cds = cdNumbers(html);
    const chapters = [];
    if (cds.length > 1) {
      for (const n of cds) {
        chapters.push({
          id: host.chapterId(sourceId, "cd-" + n),
          source: host.source,
          // Display titles are plain episode numbers only (user
          // convention 2026-12-03): CD 2 -> "2". Ids/URLs untouched.
          title: String(n),
          currentEpisode: n,
          pageUrl: url,
          referer: SITE + "/zh/",
          vip: false,
        });
      }
    } else {
      chapters.push({
        id: host.chapterId(sourceId, "1"),
        source: host.source,
        // Single-video title is the plain number "1" (see CD branch).
        title: "1",
        currentEpisode: 1,
        pageUrl: url,
        referer: SITE + "/zh/",
        vip: false,
      });
    }
    const drama = {
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: detailCover(html),
      coverUrl: detailCover(html),
      tags: detailTags(html),
      categoryName: "",
      remark: viewsMatch ? viewsMatch[1] + " 次觀看" : "",
      totalEpisode: chapters.length,
    };
    const cast = detailCast(html);
    if (cast.length > 0) drama.cast = cast;
    return { drama: drama, chapters: chapters };
  },

  resolveMedia(task) {
    const chapter = task && isRecord(task.chapter) ? task.chapter : {};
    const chapterId = str(chapter.id);
    const parts = chapterId.split(":");
    const sourceId = parts.length >= 2 ? parts[1] : "";
    const chapterKey = parts.length >= 3 ? parts.slice(2).join(":") : "1";
    let pageUrl = str(chapter.pageUrl);
    if (!pageUrl && sourceId) pageUrl = SITE + "/zh/" + sourceId + ".html";
    if (!pageUrl) throw new Error("SupJAV 這一部影片缺少播放頁地址");
    const html = fetchSite(pageUrl, "讀取播放頁");
    const cdMatch = /^cd-(\d+)$/.exec(chapterKey);
    const cdN = cdMatch ? parseInt(cdMatch[1], 10) : 1;
    const found = orderedCandidates(html, cdN);
    if (found.candidates.length === 0) {
      throw new Error("SupJAV 搵唔到播放令牌（網站可能改咗版）");
    }
    let lastError = "";
    for (const token of found.candidates.slice(0, 8)) {
      try {
        return host.finishMedia(resolveViaSt(token, pageUrl));
      } catch (failure) {
        lastError = str(failure && failure.message);
      }
    }
    for (const token of found.evs.slice(0, 2)) {
      try {
        return host.finishMedia(resolveViaEvs(token, pageUrl));
      } catch (failure) {
        lastError = str(failure && failure.message);
      }
    }
    throw new Error("SupJAV 取流失敗：" + firstNonEmpty(lastError, "搵唔到可用播放源"));
  },

  account(command, input) {
    const data = isRecord(input) ? input : {};
    switch (command) {
      case "": {
        const session = loadSession();
        return { loggedIn: !!session.cookie };
      }
      case "setCookies": {
        const cookie = str(data.cookie).trim();
        if (!cookie) throw new Error("沒有收到瀏覽器驗證的 Cookie");
        saveSession({ v: 1, cookie: cookie, ua: str(data.ua).trim() });
        return { loggedIn: true };
      }
      case "clearCookies": {
        saveSession(null);
        return { loggedIn: false };
      }
    }
    throw new Error("不支持的應用操作");
  },

  suggestions,
  validRecommendation,
  recommendations,
  coverAddress,
  needsExtraMetadata,
  extraMetadata,
};
