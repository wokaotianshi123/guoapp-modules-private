// 91Porn (91porn.com) module for Hopeapp.
// Ported from the iDuanju 91Porn plugin logic (logic reference only,
// rewritten to the Hopeapp contract). Public HTML pages: category
// lists on /v.php?category=<id>&viewtype=basic&page=N, search on
// /search_result.php?search_id=<kw>&search_type=search_videos.
// Detail pages live at /view_video.php?viewkey=<key>&c=<token> — the
// c token from the listing link is preserved in the sourceId
// ("<viewkey>.<c>") because the site challenges detail requests
// without a c parameter (verified live 2026-12-03: no c -> 403
// "Just a moment", any c value -> 200). Listing pages also carry
// decoy cards whose c is "a" + the real token and whose thumbnail
// id mismatches the card's playvthumb id; those are filtered out.
// Playback: request the detail page with videoServer=A and decode
// the strencode2() <source> (Server A MP4 on btc620.com) — proven
// real on both guest and logged-in pages (2026-12-06: the logged-in
// page's vbF0 strencode2 URL probed 206/ftyp/13.4MB from a bare
// client, no cookies). Logged-in pages additionally carry a /vlk.php
// behavioral gate (vbG/vbGT vars, fake()/apply(r) source swap); the
// ticket POST is only a fallback here, used after every declared
// strencode2/<source> candidate fails verification, because a
// fake-fingerprint POST can return a decoy URL that passes a shallow
// probe and shadows the real source. If a VLK page yields no verified
// URL at all, resolveMedia throws CF_CHALLENGE so the app's WebView
// self-heal can load the page in a real browser. The placeholder
// 358999.mp4 and kwai.net ad MP4s are filtered.
// Videos from the last ~7 days are login-only on the site; guests
// get a clear login error, and users can log in via the module's
// browser auth (account setCookies, password never stored). Auth
// saveMode is manual and does NOT declare bridge: this is an
// account-login module, so fetches go direct with the saved
// CLIPSHARE cookie + stored UA (MissAV precedent). Bridge
// registration on login-save would reroute every GET through a
// headless WebView navigation that drops the module's Cookie
// header; the CF self-heal (browserFetch + verifyUrl) still
// registers the bridge when a challenge actually occurs.
// If Cloudflare fronts a request, fetchHtml throws CF_CHALLENGE so
// the app's browserFetch self-heal can offer in-app verification.
// A locked detail page despite a live-valid saved session is
// retried once with a freshly minted c token (listing c tokens
// are per-session) and the plain detail URL (no videoServer
// param, the form a real browser uses) before any error is
// surfaced (2026-12-06: session probe true but detail locked).
var SITE = "https://91porn.com";
var USER_AGENT = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
var SESSION_KEY = "porn91-session";
var VIEWKEY_PATTERN = /^[0-9a-f]{6,32}$/;
var CTOKEN_PATTERN = /^[A-Za-z0-9_-]{1,80}$/;

// Titles advertising minors / non-consensual / hidden-camera content
// are never surfaced in listings (same guard as the av123/eporner
// modules). Detail-by-id is user-driven and stays unfiltered.
var BLOCKED = [
  "underage", "under age", "minor ", "minors", "preteen", "pre-teen", "child", "kid ", "kids", "loli", "shota",
  "schoolgirl", "school girl", "jailbait", "rape", "raped", "forced", "non-consensual", "nonconsensual", "non consent",
  "drugged", "unconscious", "sleeping", "passed out", "hidden cam", "hidden camera", "spy cam", "upskirt",
  "未成年", "幼女", "萝莉", "蘿莉", "中学生", "中學生", "小学生", "小學生", "强奸", "強姦", "强暴", "迷奸", "迷姦", "偷拍", "下药", "下藥"
];

function safeTitle(title) {
  var text = " " + String(title || "").toLowerCase() + " ";
  for (var i = 0; i < BLOCKED.length; i++) {
    if (text.indexOf(BLOCKED[i]) >= 0) {
      return false;
    }
  }
  return true;
}

function decodeHtml(text) {
  if (!text) {
    return "";
  }
  var value = String(text);
  value = value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  value = value.replace(/&quot;/g, "\"").replace(/&#0?39;/g, "'").replace(/&#x27;/gi, "'");
  value = value.replace(/&nbsp;/g, " ").replace(/\\\//g, "/");
  return value.trim();
}

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function checkChallenge(body) {
  var head = String(body || "").slice(0, 16384);
  if (head.indexOf("Just a moment") >= 0 ||
      head.indexOf("challenges.cloudflare.com") >= 0 ||
      head.indexOf("_cf_chl_opt") >= 0) {
    throw new Error("91Porn CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
}

function loadSession() {
  var empty = { v: 1, cookie: "", ua: "" };
  var raw = "";
  try {
    raw = host.loadState(SESSION_KEY);
  } catch (error) {
    return empty;
  }
  if (!raw) {
    return empty;
  }
  try {
    var stored = JSON.parse(raw);
    if (!stored || typeof stored !== "object" || stored.v !== 1) {
      return empty;
    }
    return {
      v: 1,
      cookie: typeof stored.cookie === "string" ? stored.cookie : "",
      ua: typeof stored.ua === "string" ? stored.ua : ""
    };
  } catch (error) {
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
  var error = new Error(message);
  error.loginRequired = true;
  return error;
}

function requestHeaders(referer, extra) {
  var session = loadSession();
  var headers = {
    Referer: referer || SITE + "/",
    "User-Agent": session.ua || USER_AGENT,
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.7"
  };
  if (session.cookie) {
    headers.Cookie = session.cookie;
  }
  if (extra) {
    Object.keys(extra).forEach(function (key) {
      headers[key] = extra[key];
    });
  }
  return headers;
}

function fetchHtml(url, referer) {
  var res = host.fetch({
    url: url,
    headers: requestHeaders(referer),
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String(res.body || "");
  checkChallenge(body);
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("91Porn 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// Site categories (v.php?category=). "top-last" maps to the site's
// "top&m=-1" (last month); the Hopeapp category id itself stays in
// the [0-9A-Za-z-_:.] scope charset.
var CATEGORIES = [
  { id: "top", name: "本月最熱", site: "top" },
  { id: "hot", name: "當前最熱", site: "hot" },
  { id: "rf", name: "最近加精", site: "rf" },
  { id: "tf", name: "本月收藏", site: "tf" },
  { id: "md", name: "本月討論", site: "md" },
  { id: "top-last", name: "上月最熱", site: "top&m=-1" },
  { id: "ori", name: "91原創", site: "ori" },
  { id: "long", name: "10分鐘以上", site: "long" },
  { id: "longer", name: "20分鐘以上", site: "longer" },
  { id: "hd", name: "高清", site: "hd" },
  { id: "mf", name: "收藏最多", site: "mf" }
];

function categoryDef(category) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === String(category)) {
      return CATEGORIES[i];
    }
  }
  return null;
}

function validCategory(category) {
  return categoryDef(category) !== null;
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

// Search supports sort (viewnum/duration/favorite/comment) and a
// minimum-duration filter; the category endpoint ignores both
// (verified live), so catalogPage leaves them out.
var SORT_VALUES = ["viewnum", "duration", "favorite", "comment"];
var DURATION_VALUES = ["5", "10", "20"];

function filters(category) {
  if (category !== "" && category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  return [
    {
      id: "sort",
      name: "排序",
      options: [
        { id: "", name: "預設" },
        { id: "viewnum", name: "熱度" },
        { id: "duration", name: "時長" },
        { id: "favorite", name: "收藏" },
        { id: "comment", name: "評論" }
      ]
    },
    {
      id: "duration",
      name: "時長",
      options: [
        { id: "", name: "全部" },
        { id: "5", name: "5分鐘以上" },
        { id: "10", name: "10分鐘以上" },
        { id: "20", name: "20分鐘以上" }
      ]
    }
  ];
}

function filterPick(filters, id, allowed) {
  if (!filters || typeof filters !== "object") {
    return "";
  }
  var value = filters[id];
  if (value === undefined || value === null) {
    return "";
  }
  var text = String(value).trim();
  return allowed.indexOf(text) >= 0 ? text : "";
}

// sourceId = "<viewkey>.<c token>" (c omitted when unknown).
function sourceIdOf(viewkey, cToken) {
  return cToken ? viewkey + "." + cToken : viewkey;
}

function parseSourceId(sourceId) {
  var text = String(sourceId || "").trim().toLowerCase();
  var dot = text.indexOf(".");
  var viewkey = dot >= 0 ? text.slice(0, dot) : text;
  var cToken = dot >= 0 ? text.slice(dot + 1) : "";
  // c tokens are case-sensitive; re-read the original casing.
  var raw = String(sourceId || "").trim();
  var rawDot = raw.indexOf(".");
  if (rawDot >= 0) {
    cToken = raw.slice(rawDot + 1);
  }
  if (!VIEWKEY_PATTERN.test(viewkey)) {
    return null;
  }
  if (cToken && !CTOKEN_PATTERN.test(cToken)) {
    cToken = "";
  }
  return { viewkey: viewkey, c: cToken };
}

function detailUrlOf(parsed, withServerA) {
  var url = SITE + "/view_video.php?viewkey=" + encodeURIComponent(parsed.viewkey);
  if (parsed.c) {
    url += "&c=" + encodeURIComponent(parsed.c);
  }
  if (withServerA) {
    url += "&videoServer=A";
  }
  return url;
}

function absoluteUrl(value) {
  var url = decodeHtml(value);
  if (!url || /^(?:data|javascript|about):/i.test(url)) {
    return "";
  }
  if (url.indexOf("//") === 0) {
    url = "https:" + url;
  }
  if (/^http:\/\//i.test(url)) {
    url = "https://" + url.slice(7);
  }
  if (url.indexOf("/") === 0) {
    url = SITE + url;
  }
  return url;
}

function imageUrl(value) {
  var url = absoluteUrl(value);
  if (!url || /(?:loading|spacer|blank|transparent)\.(?:gif|png|svg)(?:\?|$)/i.test(url)) {
    return "";
  }
  return url;
}

// Listing pages mix real cards with decoys: decoy detail links carry
// c = "a" + <real token>, and their /thumb/<id>.jpg does not match
// the card's playvthumb_<id>. Real cards (24 per page) pass both
// checks. The token-pair rule is computed per page so it survives
// token rotation; the thumbnail rule only applies when both ids
// are present.
function decoyTokens(html) {
  var tokens = {};
  var pattern = /[?&]c=([^&"]+)/g;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    tokens[match[1]] = true;
  }
  var decoys = {};
  Object.keys(tokens).forEach(function (token) {
    if (token.charAt(0) === "a" && tokens[token.slice(1)]) {
      decoys[token] = true;
    }
  });
  return decoys;
}

function cardsFromHtml(html, categoryName) {
  var decoys = decoyTokens(html);
  var items = [];
  var seen = {};
  var chunks = String(html || "").split(/<article class="vitem|<div class="well well-sm">/);
  for (var i = 1; i < chunks.length; i++) {
    var chunk = chunks[i].slice(0, 6000);
    var linkMatch = /href="([^"]*view_video(?:_hd)?\.php\?[^"]*viewkey=([0-9a-f]{6,32})[^"]*)"/i.exec(chunk);
    if (!linkMatch) {
      continue;
    }
    var href = linkMatch[1].replace(/&amp;/g, "&");
    var viewkey = linkMatch[2].toLowerCase();
    var cMatch = /[?&]c=([^&"]+)/.exec(href);
    var cToken = cMatch ? cMatch[1] : "";
    if (cToken && decoys[cToken]) {
      continue;
    }
    if (/[?&]c=acvqqa(?:&|$)/i.test(href)) {
      continue;
    }
    var thumbMatch = /playvthumb_(\d+)/.exec(chunk);
    var imgMatch = /<img class="img-responsive"[^>]*src="([^"]+)"/.exec(chunk) ||
      /<img[^>]*src="([^"]*\/thumb\/\d+\.jpg[^"]*)"/.exec(chunk);
    var cover = imgMatch ? imageUrl(imgMatch[1]) : "";
    var imgIdMatch = /\/thumb\/(\d+)\.jpg/.exec(cover);
    if (thumbMatch && imgIdMatch && thumbMatch[1] !== imgIdMatch[1]) {
      continue;
    }
    var titleMatch = /<bdi>([^<]+)<\/bdi>/.exec(chunk) ||
      /class="video-title[^"]*"[^>]*>([\s\S]*?)<\/span>/.exec(chunk) ||
      /class="[^"]*title-truncate[^"]*"[^>]*>([\s\S]*?)<\/span>/.exec(chunk);
    var title = titleMatch ? stripTags(titleMatch[1]) : "";
    if (!title || seen[viewkey] || !safeTitle(title)) {
      continue;
    }
    seen[viewkey] = true;
    var durMatch = /class="duration">([^<]+)</.exec(chunk);
    var viewsMatch = /Views:<\/span>\s*([0-9,]+)/.exec(chunk);
    var tags = [];
    if (chunk.indexOf("hd-text-icon") >= 0) {
      tags.push("HD");
    }
    var sourceId = sourceIdOf(viewkey, CTOKEN_PATTERN.test(cToken) ? cToken : "");
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: durMatch ? decodeHtml(durMatch[1]) : "",
      views: viewsMatch ? viewsMatch[1] : "",
      tags: tags,
      categoryName: categoryName || ""
    });
  }
  return items;
}

function hasNextPage(html, page) {
  var next = page + 1;
  var pattern = new RegExp("[?&]page=" + next + "(?:[&#\"']|$)");
  return pattern.test(String(html || "").replace(/&amp;/g, "&"));
}

function catalogPage(page, category, filters) {
  var def = categoryDef(category);
  if (!def) {
    throw new Error("91Porn 没有分类 " + category);
  }
  var current = pageOf(page);
  var siteCategory = def.site.split("&").map(function (part) {
    return part.split("=").map(function (segment) {
      return encodeURIComponent(segment);
    }).join("=");
  }).join("&");
  var url = SITE + "/v.php?category=" + siteCategory + "&viewtype=basic&page=" + current;
  var html = fetchHtml(url, SITE + "/");
  var items = cardsFromHtml(html, def.name);
  return { items: items, hasMore: items.length > 0 && hasNextPage(html, current) };
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var url = SITE + "/search_result.php?search_id=" + encodeURIComponent(keyword) +
    "&search_type=search_videos&page=" + current;
  var sort = filterPick(filters, "sort", SORT_VALUES);
  if (sort) {
    url += "&sort=" + encodeURIComponent(sort);
  }
  var duration = filterPick(filters, "duration", DURATION_VALUES);
  if (duration) {
    url += "&min_duration=" + encodeURIComponent(duration);
  }
  var html = fetchHtml(url, SITE + "/");
  var items = cardsFromHtml(html, "");
  return { items: items, hasMore: items.length > 0 && hasNextPage(html, current) };
}

function detailTitleOf(html, viewkey) {
  var match = /id="videodetails"[^>]*>[\s\S]{0,800}?<h4[^>]*>([\s\S]*?)<\/h4>/.exec(html);
  var title = match ? stripTags(match[1]) : "";
  if (!title) {
    var og = /property="og:title"[^>]*content="([^"]+)"/.exec(html) ||
      /name="twitter:title"[^>]*content="([^"]+)"/.exec(html);
    title = og ? decodeHtml(og[1]) : "";
  }
  if (!title || title === "91porn") {
    title = viewkey;
  }
  return title;
}

function detailPosterOf(html) {
  var match = /<video[^>]*id="player_one"[^>]*poster="([^"]+)"/.exec(html) ||
    /poster="([^"]+)"/.exec(html) ||
    /property="og:image"[^>]*content="([^"]+)"/.exec(html) ||
    /name="twitter:image"[^>]*content="([^"]+)"/.exec(html);
  return match ? imageUrl(match[1]) : "";
}

function detailIntroOf(html) {
  var lines = [];
  var infoPattern = /<span class="info">\s*([^<:]+):\s*<span class="video-info-span">([^<]+)<\/span>/g;
  var match;
  while ((match = infoPattern.exec(html)) !== null) {
    var name = decodeHtml(match[1]);
    var value = decodeHtml(match[2]);
    if (name && value) {
      lines.push(name + "：" + value);
    }
  }
  var addedMatch = /添加时间:\s*<\/span>\s*<span[^>]*>(\d{4}-\d{2}-\d{2})<\/span>/.exec(html);
  var descMatch = /<div id=v_desc[^>]*>([\s\S]*?)<\/div>/.exec(html) ||
    /<div id="v_desc"[^>]*>([\s\S]*?)<\/div>/.exec(html);
  var desc = descMatch ? stripTags(descMatch[1]) : "";
  var intro = lines.join("\n");
  if (desc) {
    intro = intro ? intro + "\n\n" + desc : desc;
  }
  return { intro: intro, onlineDate: addedMatch ? addedMatch[1] : "" };
}

function detail(sourceId) {
  var parsed = parseSourceId(sourceId);
  if (!parsed) {
    throw new Error("91Porn 影片編號無效");
  }
  var pageUrl = detailUrlOf(parsed, false);
  var html = fetchHtml(pageUrl, SITE + "/");
  var title = detailTitleOf(html, parsed.viewkey);
  var cover = detailPosterOf(html);
  var info = detailIntroOf(html);
  var tags = [];
  if (html.indexOf("hd.png") >= 0 || html.indexOf("hd-text-icon") >= 0) {
    tags.push("HD");
  }
  var fullSourceId = sourceIdOf(parsed.viewkey, parsed.c);
  var drama = {
    id: host.dramaId(fullSourceId),
    source: host.source,
    sourceId: fullSourceId,
    title: title,
    name: title,
    desc: info.intro,
    intro: info.intro,
    cover: cover,
    coverUrl: cover,
    tags: tags,
    categoryName: "",
    onlineDate: info.onlineDate,
    totalEpisode: 1,
    episodeCount: 1
  };
  var chapters = [{
    id: host.chapterId(fullSourceId, "1"),
    source: host.source,
    title: "1",
    currentEpisode: 1,
    pageUrl: pageUrl,
    referer: SITE + "/"
  }];
  return { drama: drama, chapters: chapters };
}

// Explicit guest-lock text in both site languages (the served
// language depends on the request's Accept-Language / the WebView's
// language when the page comes through the bridge).
function explicitLoginLock(body) {
  var page = String(body || "");
  return page.indexOf("最新视频仅限登录用户观看") >= 0 ||
    page.indexOf("最新視頻僅限登錄用戶觀看") >= 0 ||
    page.indexOf("New videos are for logged-in") >= 0 ||
    page.indexOf("Guests can watch videos older than") >= 0;
}

// Daily free-view limit / VIP wall text. Kept separate so the error
// can say "daily limit" instead of sending the user to re-login.
function dailyLimitLocked(body) {
  var page = String(body || "");
  // Real wording seen 2026-12-06 (account <7 days old, 10 latest
  // videos/day): 「註冊未滿 7 天的賬號每天最多觀看 10 個最新視頻，
  // 您今天已達上限。7 天前的視頻不受限制。」— none of the older
  // keywords matched it, so the page fell through to the generic
  // no-source error. Keep both scripts covered.
  return page.indexOf("每天只可观看") >= 0 ||
    page.indexOf("每天只可觀看") >= 0 ||
    page.indexOf("每天最多觀看") >= 0 ||
    page.indexOf("每天最多观看") >= 0 ||
    page.indexOf("今天已经观看了") >= 0 ||
    page.indexOf("今天已經觀看了") >= 0 ||
    page.indexOf("今天已達上限") >= 0 ||
    page.indexOf("今天已达上限") >= 0 ||
    page.indexOf("每日观看次数") >= 0 ||
    page.indexOf("每日觀看次數") >= 0 ||
    page.indexOf("reached your daily limit") >= 0;
}

function loginLocked(body) {
  var page = String(body || "");
  if (explicitLoginLock(page) || dailyLimitLocked(page)) {
    return true;
  }
  // Structural fallback: a playable detail page always carries a
  // <video>/<source> element, a strencode2() source, VLK markers
  // (vbG/vbGT vars incl. comma-declared forms, or /vlk.php), or a
  // direct .mp4/.m3u8 URL. The lock page has none of those — only a
  // JS querySelector mentioning #player_one — but does carry the
  // login prompt. (The old check keyed on "login_register_header",
  // which is the title <h4> class present on every detail page, and
  // on the bare "player_one" substring, which the lock page's
  // check-in script also contains; it never fired.) A page whose
  // nav already shows logout.php is a logged-in page, so the
  // structural path must not call it a guest lock.
  var hasPlayer = /<video[\s>]/i.test(page) ||
    /<source[\s>]/i.test(page) ||
    page.indexOf("strencode2") >= 0 ||
    hasVlkMarkers(page) ||
    page.indexOf(".mp4") >= 0 ||
    page.indexOf(".m3u8") >= 0;
  return !hasPlayer && page.indexOf("login.php") >= 0 && page.indexOf("logout.php") < 0;
}

// Live-check whether a cookie+UA pair is a logged-in session: the
// logged-in homepage carries a logout.php link, the guest homepage
// only login.php (verified live 2026-12-06). Returns true/false, or
// null when the check itself could not run (network error / CF
// challenge) so callers can fall back to the old behaviour instead
// of blocking a save on a flaky network.
function probeSessionLoggedIn(cookie, ua) {
  try {
    var res = host.fetch({
      url: SITE + "/index.php",
      headers: {
        Referer: SITE + "/",
        "User-Agent": ua || USER_AGENT,
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.7",
        Cookie: cookie
      },
      timeoutMs: 15000,
      limit: 1024 * 1024,
      acceptStatus: [400, 403, 404, 500]
    });
    var body = String(res.body || "");
    checkChallenge(body);
    if (res.status && (res.status < 200 || res.status >= 300)) {
      return null;
    }
    if (body.indexOf("logout.php") >= 0) {
      return true;
    }
    if (body.indexOf("login.php") >= 0) {
      return false;
    }
    return null;
  } catch (error) {
    return null;
  }
}

// Mint a fresh c token for the CURRENT session by fetching a
// listing page through the same path (same cookie/UA) that will
// fetch the detail page. Listing c tokens are minted per session
// (verified live 2026-12-06: two guest sessions get different
// tokens), so a c captured under an older session (a listing
// fetched before login, or a cached catalog) may not match the
// saved login session the detail fetch presents. Returns ""
// when no token could be minted.
function freshCToken() {
  try {
    var html = fetchHtml(SITE + "/v.php?category=top&viewtype=basic&page=1", SITE + "/");
    var decoys = decoyTokens(html);
    // Only take c from actual video links, never from a stray c=
    // elsewhere on the page (ads, nav, scripts).
    var linkPattern = /href="([^"]*view_video(?:_hd)?\.php\?[^"]*viewkey=[0-9a-f]{6,32}[^"]*)"/gi;
    var match;
    while ((match = linkPattern.exec(html)) !== null) {
      var href = match[1].replace(/&amp;/g, "&");
      var cMatch = /[?&]c=([^&"]+)/.exec(href);
      if (!cMatch) {
        continue;
      }
      var token = cMatch[1];
      if (CTOKEN_PATTERN.test(token) && !decoys[token] && token.toLowerCase() !== "acvqqa") {
        return token;
      }
    }
  } catch (error) {}
  return "";
}

// A locked detail page despite a provably-valid saved session
// (probe true) means the lock is not about the session cookie
// itself: the detail URL form is suspect. The plain detail URL
// (no videoServer param) is the form a real browser uses, and a
// freshly minted c keeps the token consistent with the session
// presenting it. Retry both before handing over to verification.
// Returns {html, pageUrl} on recovery, null otherwise.
function recoverLockedDetail(parsed) {
  var session = loadSession();
  if (!session.cookie) {
    return null;
  }
  if (probeSessionLoggedIn(session.cookie, session.ua) !== true) {
    return null;
  }
  var freshC = freshCToken() || parsed.c;
  var listReferer = SITE + "/v.php?category=top&viewtype=basic&page=1";
  var candidates = [
    { c: freshC, serverA: false },
    { c: freshC, serverA: true },
    { c: "", serverA: false }
  ];
  var tried = {};
  for (var i = 0; i < candidates.length; i++) {
    var cand = candidates[i];
    if (cand.serverA && cand.c === parsed.c) {
      continue; // identical to the fetch that just came back locked
    }
    var url = detailUrlOf({ viewkey: parsed.viewkey, c: cand.c }, cand.serverA);
    if (tried[url]) {
      continue;
    }
    tried[url] = true;
    try {
      var html = fetchHtml(url, listReferer);
      if (!loginLocked(html)) {
        return { html: html, pageUrl: url };
      }
    } catch (error) {
      if (error && String(error.message || "").indexOf("CF_CHALLENGE") >= 0) {
        throw error;
      }
    }
  }
  return null;
}

function loginLockedError(lastHtml) {
  var page = String(lastHtml || "");
  if (dailyLimitLocked(page)) {
    return new Error("91Porn 已達每日免費觀看上限或此片僅限 VIP 觀看");
  }
  // Distinguish "never saved a login" from "saved login rejected"
  // (expired session, or the user logged in in the WebView but the
  // captured cookie no longer works). saveMode is manual: logging
  // in inside the WebView is not enough, the user must also tap
  // 「保存验证结果」 so the cookie reaches this module.
  var session = loadSession();
  if (session.cookie) {
    // A saved cookie exists but the detail page still came back
    // locked. Live-check the session before blaming it: if the
    // session is actually valid, the lock page came from somewhere
    // else (e.g. fetches rerouted through the WebView bridge, which
    // drops this module's Cookie header), and re-logging in cannot
    // fix that — hand over to the app's verification self-heal
    // instead of a dead-end login error. The (reason,auth=N) tag
    // records which lock shape was seen (explicit lock text vs
    // structural no-player) and whether the locked page itself
    // carried a logged-in nav, so a screenshot pinpoints the path.
    if (probeSessionLoggedIn(session.cookie, session.ua) === true) {
      var reason = explicitLoginLock(page) ? "explicit" : "no_player";
      var pageLoggedIn = page.indexOf("logout.php") >= 0 ? "1" : "0";
      return new Error("91Porn CF_CHALLENGE：登入狀態有效但站點仍回鎖定頁（" + reason + ",auth=" + pageLoggedIn + "），請完成人机验证後重試");
    }
    return loginError("91Porn 保存的登入狀態已失效，請到「我的 › 模組 › 91Porn」重新登入，登入後撳「保存验证结果」保存，再返嚟播放");
  }
  return loginError("91Porn 近期影片需登入，請到「我的 › 模組 › 91Porn」撳「瀏覽器驗證」登入，登入後記得撳「保存验证结果」保存，再返嚟播放");
}

function cleanVideoUrl(value) {
  var url = String(value || "").trim()
    .replace(/\\\//g, "/")
    .replace(/\\u0026/gi, "&")
    .replace(/&amp;/g, "&");
  if (!url) {
    return "";
  }
  var source = /<source\b[^>]*\bsrc\s*=\s*(["'])(.*?)\1/i.exec(url);
  if (source) {
    url = source[2];
  }
  if (url.indexOf("//") === 0) {
    url = "https:" + url;
  }
  if (/^http:\/\//i.test(url)) {
    url = "https://" + url.slice(7);
  }
  return /^https:\/\//i.test(url) ? url : "";
}

// Tiered extraction. "declared" = sources the page itself declares
// for the player: every strencode2("...") payload (any variable name
// — guest pages use document.write(strencode2(...)), logged-in pages
// assign var vbF0=strencode2(...)), plus <video>/<source> tags.
// "direct" = stray .mp4/.m3u8 URLs regex-scanned from the text,
// which can include decoys (e.g. a fake() fallback URL sitting in a
// script body), so they rank below the /vlk.php ticket fallback.
function extractVideoUrls(body) {
  var declared = [];
  var direct = [];
  var seen = {};
  function add(list, value) {
    var url = cleanVideoUrl(value);
    if (!url || seen[url]) {
      return;
    }
    seen[url] = true;
    list.push(url);
  }
  // strencode2 is the form seen live (guest document.write and
  // logged-in vbF0 assignments); bare strencode() has not been
  // observed on the site as of 2026-12-06 but is accepted
  // defensively (external fix round 3) — the payload decoding is
  // identical.
  var encodedPattern = /strencode2?\s*\(\s*(["'])([\s\S]*?)\1\s*\)/gi;
  var match;
  while ((match = encodedPattern.exec(String(body || ""))) !== null) {
    var decoded = match[2];
    try {
      decoded = decodeURIComponent(decoded);
    } catch (error) {}
    add(declared, decoded);
  }
  var visible = String(body || "").replace(/<!--[\s\S]*?-->/g, "");
  // Scan every <video src> and <source src>, not just the first:
  // pages rendered through the WebView bridge can carry the real
  // source on a JS-built element (e.g. player_one_html5_api) that
  // a single id="player_one" lookup misses. Ad/placeholder URLs
  // are filtered later by usableVideoUrls, and every declared
  // candidate still has to pass the probe in pickVideo.
  var videoSrcPattern = /<video\b[^>]*\bsrc\s*=\s*(["'])(.*?)\1/gi;
  while ((match = videoSrcPattern.exec(visible)) !== null) {
    add(declared, match[2]);
  }
  var sourceSrcPattern = /<source\b[^>]*\bsrc\s*=\s*(["'])(.*?)\1/gi;
  while ((match = sourceSrcPattern.exec(visible)) !== null) {
    add(declared, match[2]);
  }
  var directPattern = /https?:\/\/[^"'<>\\\s]+\.(?:mp4|m3u8)(?:\?[^"'<>\\\s]*)?/gi;
  var directText = visible.replace(/\\\//g, "/");
  while ((match = directPattern.exec(directText)) !== null) {
    add(direct, match[0]);
  }
  return { declared: declared, direct: direct };
}

function usableVideoUrls(urls) {
  var placeholder = /^https:\/\/ccm\.91p52\.com\/358999\.mp4(?:[?#]|$)/i;
  var ad = /^https:\/\/[^/]*kwai\.net\//i;
  return urls.filter(function (url) {
    return !placeholder.test(url) && !ad.test(url);
  });
}

function preferredVideo(urls) {
  var usable = usableVideoUrls(urls);
  var trusted = /^https:\/\/(?:[^/]+\.)?(?:btc620\.com|91p52\.com|killcovid2021\.com|rsc\.cdn77\.org)\//i;
  for (var i = 0; i < usable.length; i++) {
    if (trusted.test(usable[i])) {
      return usable[i];
    }
  }
  return usable[0] || urls[0] || "";
}

// True for the site's own host (91porn.com and subdomains). The
// saved login session cookie is only ever sent there — CDN media
// URLs are bearer tokens that need no cookie (verified
// 2026-12-06), so the cookie must not leak to CDN hosts.
function isMainSiteUrl(url) {
  return /^https?:\/\/(?:[^/]+\.)?91porn\.com(?:\/|$)/i.test(String(url || ""));
}

// Signed CDN URLs are bearer tokens (verified 2026-12-06: a URL
// minted in a desktop logged-in session served 206/ftyp to a bare
// client with a mobile UA and no cookies), but the CDN drops
// connections whose User-Agent is not browser-shaped. Probe with
// the module's mobile UA — the same UA the media credentials carry
// — not the saved WebView session UA, whose shape is unknown.
// Only a 200/206 with a video content type or an MP4 ftyp box
// counts as playable, and when the total size is known it must be
// plausibly a video (>= 256KB), which rejects tiny decoy clips.
function verifyVideoUrl(url, referer) {
  try {
    var probeHeaders = requestHeaders(referer, { Range: "bytes=0-2047", "User-Agent": USER_AGENT });
    if (!isMainSiteUrl(url)) {
      // Bearer-token CDN URLs need no session cookie; never send the
      // login cookie to a CDN host.
      delete probeHeaders.Cookie;
    }
    var res = host.fetch({
      url: url,
      headers: probeHeaders,
      timeoutMs: 12000,
      limit: 65536,
      acceptStatus: [400, 403, 404, 500]
    });
    if (res.status && res.status !== 200 && res.status !== 206) {
      return false;
    }
    // A server that ignores the Range header answers 200 with the
    // whole file, which host.fetch reports as oversized instead of
    // returning the first bytes. That still proves a real media
    // file is being served (placeholder/ad URLs are already
    // screened out by usableVideoUrls before probing).
    if (res.oversized && !/\.m3u8(?:[?#]|$)/i.test(url)) {
      return true;
    }
    var body = String(res.body || "");
    if (/\.m3u8(?:[?#]|$)/i.test(url)) {
      return body.replace(/^\uFEFF/, "").indexOf("#EXTM3U") === 0;
    }
    var headers = res.headers || {};
    var type = "";
    var total = 0;
    Object.keys(headers).forEach(function (name) {
      var lower = name.toLowerCase();
      var value = headers[name];
      var text = String(Array.isArray(value) ? value[0] : value || "");
      if (lower === "content-type") {
        type = text;
      } else if (lower === "content-range") {
        var rangeMatch = /\/(\d+)\s*$/.exec(text);
        if (rangeMatch) {
          total = Number(rangeMatch[1]);
        }
      } else if (lower === "content-length" && res.status === 200) {
        total = Number(text) || 0;
      }
    });
    if (total > 0 && total < 256 * 1024) {
      return false;
    }
    if (body.slice(0, 64).indexOf("ftyp") >= 0) {
      return true;
    }
    return /video|octet-stream/i.test(type);
  } catch (error) {
    // Same oversized case as above, but host.fetch threw instead of
    // returning a truncated body: a non-playlist URL whose full
    // file exceeds the probe limit is a real media file.
    var msg = String((error && error.message) || error || "");
    if (msg.indexOf("数据过大") >= 0 || msg.indexOf("oversized") >= 0) {
      return !/\.m3u8(?:[?#]|$)/i.test(url);
    }
    return false;
  }
}

// Logged-in pages carry the /vlk.php behavioral gate (vbG/vbGT vars
// + a fetch to /vlk.php). Guest pages only carry the /vstat.php
// check-in script (vbV/vbT), which must not match here.
function hasVlkMarkers(body) {
  var page = String(body || "");
  return /\bvbG\s*=/.test(page) || /\bvbGT\s*=/.test(page) || page.indexOf("/vlk.php") >= 0;
}

// Candidate tiers, probed in trust order: declared strencode2/
// <source> URLs first (proven real), then the /vlk.php ticket URL
// (only POSTed when every declared candidate failed, so a decoy
// ticket can never shadow a verified declared source), then stray
// direct URLs. Returns the first candidate that verifies playable,
// or "" when nothing verifies.
function pickVideo(html, pageUrl) {
  var extracted = extractVideoUrls(html);
  var seen = {};
  function probeAll(urls) {
    for (var i = 0; i < urls.length; i++) {
      if (seen[urls[i]]) {
        continue;
      }
      seen[urls[i]] = true;
      if (verifyVideoUrl(urls[i], pageUrl)) {
        return urls[i];
      }
    }
    return "";
  }
  var video = probeAll(usableVideoUrls(extracted.declared));
  if (video) {
    return video;
  }
  var ticket = ticketVideo(html, pageUrl);
  if (ticket) {
    video = probeAll(usableVideoUrls([ticket]));
    if (video) {
      return video;
    }
  }
  // On VLK pages, stray script URLs are exactly where the gate's
  // fake() decoy lives, so the direct tier is disabled there; the
  // caller turns "" into a CF_CHALLENGE WebView hand-off instead.
  if (hasVlkMarkers(html)) {
    return "";
  }
  return probeAll(usableVideoUrls(extracted.direct));
}

function mediaCredentials(video, referer) {
  var session = loadSession();
  // CDN tokens are bearer tokens and the CDN drops non-browser UAs;
  // the saved WebView session UA's shape is unknown, so the proxy
  // pulls with the module's proven mobile UA (same as the probe).
  var credentials = {
    userAgent: USER_AGENT,
    referer: referer,
    // Verified 2026-12-06: the btc620 CDN drops the connection
    // (empty reply) when the request carries a Sec-Fetch-Mode
    // header, which the app stream proxy adds by default. The
    // module probe (host.fetch) sends no Sec-Fetch headers and
    // passes, so playback failed while probing succeeded.
    // OmitFetchMetadata makes the proxy strip them.
    omitFetchMetadata: true,
    // Browser-faithful Origin: the page origin, not the CDN's.
    origin: SITE
  };
  // Only main-site media URLs get the login cookie; CDN URLs are
  // bearer tokens (verified 2026-12-06) and must not receive it.
  if (session.cookie && isMainSiteUrl(video)) {
    credentials.cookie = session.cookie;
  }
  var expiryMatch = /[?&]e=(\d{10})(?:&|$)/.exec(video);
  if (expiryMatch) {
    var expiresMs = Number(expiryMatch[1]) * 1000;
    var now = Date.now();
    if (expiresMs > now && expiresMs < now + 7 * 24 * 3600 * 1000) {
      credentials.expiresMs = expiresMs;
    }
  }
  return credentials;
}

function ticketVideo(body, referer) {
  try {
    var page = String(body || "");
    // vbG may be defined standalone (var vbG="...") or in a comma
    // list (var vbV=..., vbG="...", vbGT="..."); \bvbG\s*= matches
    // both and cannot match vbGV (followed by V, not =).
    var token = /\bvbG\s*=\s*(["'])([^"']+)\1/i.exec(page);
    var fingerprint = /\bvbGT\s*=\s*(["'])([^"']+)\1/i.exec(page);
    if (!token || !fingerprint) {
      return "";
    }
    var payload = {
      g: token[2],
      t: fingerprint[2],
      ev: "touchstart",
      op: 4500,
      mc: 4,
      tc: 1,
      sc: 1,
      kc: 0,
      wd: 0,
      gl: "Apple GPU",
      sg: 0,
      nc: 0,
      pl: 0,
      lg: 2,
      ow: 390,
      oh: 844,
      sw: 390,
      sh: 844,
      tz: -480
    };
    var res = host.fetch({
      method: "POST",
      url: SITE + "/vlk.php",
      headers: requestHeaders(referer, {
        "Content-Type": "text/plain;charset=UTF-8",
        Accept: "application/json,text/plain,*/*",
        Origin: SITE
      }),
      body: JSON.stringify(payload),
      timeoutMs: 15000,
      limit: 1024 * 1024,
      acceptStatus: [400, 403, 404, 500]
    });
    var text = String(res.body || "");
    checkChallenge(text);
    if (res.status && (res.status < 200 || res.status >= 300)) {
      return "";
    }
    var data = JSON.parse(text);
    return data ? cleanVideoUrl(data.u) : "";
  } catch (error) {
    if (error && String(error.message || "").indexOf("CF_CHALLENGE") >= 0) {
      throw error;
    }
    return "";
  }
}

function switchToServerA() {
  try {
    var res = host.fetch({
      method: "POST",
      url: SITE + "/speed.php",
      headers: requestHeaders(SITE + "/speed.php", {
        "Content-Type": "application/x-www-form-urlencoded"
      }),
      body: "video_server=A&action=post&submit=" + encodeURIComponent("提交"),
      timeoutMs: 15000,
      limit: 1024 * 1024,
      acceptStatus: [400, 403, 404, 500]
    });
    if (res.status && (res.status < 200 || res.status >= 300)) {
      return false;
    }
    var finalUrl = String(res.url || "");
    return finalUrl.indexOf("/login.php") < 0;
  } catch (error) {
    return false;
  }
}

function parsedOfTask(task) {
  var chapter = (task && task.chapter) || {};
  var pageUrl = String(chapter.pageUrl || "");
  var vkMatch = /[?&]viewkey=([0-9a-f]{6,32})/i.exec(pageUrl);
  if (vkMatch) {
    var cMatch = /[?&]c=([^&"]+)/.exec(pageUrl);
    var cToken = "";
    if (cMatch) {
      try {
        cToken = decodeURIComponent(cMatch[1]);
      } catch (error) {
        cToken = cMatch[1];
      }
    }
    return { viewkey: vkMatch[1].toLowerCase(), c: CTOKEN_PATTERN.test(cToken) ? cToken : "" };
  }
  var dramaId = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  if (dramaId.indexOf(prefix) === 0) {
    var parsed = parseSourceId(dramaId.slice(prefix.length));
    if (parsed) {
      return parsed;
    }
  }
  var chapterId = String(chapter.id || "");
  var parts = chapterId.split(":");
  for (var i = 0; i < parts.length; i++) {
    var candidate = parseSourceId(parts[i]);
    if (candidate) {
      return candidate;
    }
  }
  return null;
}

// Diagnostic fingerprint of a detail page that yielded no playable
// URL: page length + login/player markers + title/alert text, so a
// screenshot of the error identifies the page form (merged from
// external fix round 3).
function pageHint(body) {
  var page = String(body || "");
  var titleM = /<title[^>]*>([\s\S]{0,120}?)<\/title>/i.exec(page);
  var alertM = /class="[^"]*alert[^"]*"[^>]*>([\s\S]{0,240}?)<\/div>/i.exec(page) ||
    /id="player_one"[^>]*>([\s\S]{0,240}?)<\/(?:div|video)>/i.exec(page);
  var tInfo = titleM ? stripTags(titleM[1]).slice(0, 32) : "";
  var aInfo = alertM ? stripTags(alertM[1]).slice(0, 60) : "";
  var flags = "len=" + page.length +
    ",out=" + (page.indexOf("logout.php") >= 0 ? "1" : "0") +
    ",in=" + (page.indexOf("login.php") >= 0 ? "1" : "0") +
    ",vid=" + (/<video[\s>]/i.test(page) ? "1" : "0") +
    ",str=" + (/strencode/i.test(page) ? "1" : "0") +
    ",vlk=" + (hasVlkMarkers(page) ? "1" : "0");
  return [flags, tInfo, aInfo].filter(function (s) { return !!s; }).join(" | ");
}

// The first detail fetch (videoServer=A + the catalog's c token)
// can come back as a stripped logged-in shell — logged-in nav
// (logout.php) but no player/strencode2/.mp4 — which is not a
// guest lock, so loginLocked() stays false and the locked-page
// recovery never runs (1.0.370 regression, verified 2026-12-06:
// the error changed from CF_CHALLENGE to a dead-end "no playable
// URL" once the structural lock started requiring logout.php to
// be absent). Retry the other URL forms (plain, fresh c, bare
// viewkey) with a listing referer before giving up. Returns
// {video, html, pageUrl} or null; state.vlkSeen is set when a
// retry page carried VLK markers but nothing verified (caller
// hands over to WebView self-heal), and state.lastHtml tracks the
// last non-locked page seen for diagnostics. Acceptance mirrors
// the main flow: probed pickVideo first, unverified extraction
// only on non-VLK pages (VLK declared sources can be the gate's
// decoy, so they never bypass the CF_CHALLENGE hand-off).
function retryDetailForms(parsed, triedUrl, state) {
  var listReferer = SITE + "/v.php?category=top&viewtype=basic&page=1";
  var freshC = freshCToken() || parsed.c;
  var candidates = [
    { c: parsed.c, serverA: false },
    { c: freshC, serverA: false },
    { c: freshC, serverA: true },
    { c: "", serverA: false }
  ];
  var tried = {};
  tried[triedUrl] = true;
  for (var i = 0; i < candidates.length; i++) {
    var cand = candidates[i];
    var url = detailUrlOf({ viewkey: parsed.viewkey, c: cand.c }, cand.serverA);
    if (tried[url]) {
      continue;
    }
    tried[url] = true;
    try {
      var page = fetchHtml(url, listReferer);
      if (dailyLimitLocked(page)) {
        // Account quota: no URL form will help, surface it now.
        throw loginLockedError(page);
      }
      if (loginLocked(page)) {
        continue;
      }
      state.lastHtml = page;
      var found = pickVideo(page, url);
      if (!found) {
        if (hasVlkMarkers(page)) {
          state.vlkSeen = true;
          continue;
        }
        var ex = extractVideoUrls(page);
        found = preferredVideo(ex.declared.concat(ex.direct));
      }
      if (found) {
        return { video: found, html: page, pageUrl: url };
      }
    } catch (error) {
      if (error && String(error.message || "").indexOf("CF_CHALLENGE") >= 0) {
        throw error;
      }
    }
  }
  return null;
}

function resolveMedia(task) {
  var parsed = parsedOfTask(task);
  if (!parsed) {
    throw new Error("91Porn 播放信息無效，請刷新詳情");
  }
  var pageUrl = detailUrlOf(parsed, true);
  var html = fetchHtml(pageUrl, SITE + "/");
  if (loginLocked(html)) {
    // Daily-limit lock is an account quota, not a URL/session
    // problem: retrying other URL forms or handing over to
    // verification cannot help, so surface it immediately.
    if (dailyLimitLocked(html)) {
      throw loginLockedError(html);
    }
    // Valid saved session but still locked: the URL form (stale c
    // token and/or the videoServer param) is suspect, not the
    // login. Retry with a freshly minted c and the plain detail
    // URL before giving up to the login/verification errors.
    var recovered = recoverLockedDetail(parsed);
    if (!recovered) {
      throw loginLockedError(html);
    }
    html = recovered.html;
    pageUrl = recovered.pageUrl;
  }
  var video = pickVideo(html, pageUrl);
  if (!video) {
    // Nothing verified. On a VLK (logged-in) page that means the
    // behavioral gate likely served decoys to this non-browser
    // fetch; hand over to the app's WebView self-heal, which loads
    // the page in a real browser where the gate can pass. Guest
    // pages keep the old unverified fallback.
    if (hasVlkMarkers(html)) {
      throw new Error("91Porn CF_CHALLENGE：站點要求行為驗證，請完成人机验证後重試");
    }
    var extracted = extractVideoUrls(html);
    video = preferredVideo(extracted.declared.concat(extracted.direct));
  }
  if (video && !/^https:\/\/(?:[^/]+\.)?btc620\.com\//i.test(video)) {
    if (switchToServerA()) {
      var retryHtml = fetchHtml(pageUrl, SITE + "/");
      if (!loginLocked(retryHtml)) {
        var retryVideo = pickVideo(retryHtml, pageUrl);
        if (retryVideo) {
          video = retryVideo;
          html = retryHtml;
        }
      }
    }
  }
  if (!video) {
    // No playable URL from the first fetch and it was not a lock
    // page either (stripped logged-in shell): retry the other URL
    // forms before giving up (see retryDetailForms).
    var retryState = { vlkSeen: false, lastHtml: html };
    var retried = retryDetailForms(parsed, pageUrl, retryState);
    if (retried) {
      video = retried.video;
      html = retried.html;
      pageUrl = retried.pageUrl;
    } else {
      var hint = pageHint(retryState.lastHtml);
      if (retryState.vlkSeen) {
        throw new Error("91Porn CF_CHALLENGE：站點要求行為驗證（" + hint + "），請完成人机验证後重試");
      }
      var savedSession = loadSession();
      if (savedSession.cookie && probeSessionLoggedIn(savedSession.cookie, savedSession.ua) === true) {
        // Logged in, yet every URL form served a page with no
        // playable source to this non-browser fetch; the WebView
        // self-heal loads the real page in a browser instead of
        // dead-ending here.
        throw new Error("91Porn CF_CHALLENGE：登入狀態有效但站點回無片源頁（" + hint + "），請完成人机验证後重試");
      }
      throw new Error("91Porn 詳情頁沒有找到可播放的影片地址（" + hint + "）");
    }
  }
  var referer = detailUrlOf(parsed, false);
  var label = /\.m3u8(?:[?#]|$)/i.test(video) ? "HLS" : "MP4";
  var media = {
    url: video,
    referer: referer,
    quality: 0,
    label: label,
    credentials: mediaCredentials(video, referer)
  };
  media.variants = [{ url: video, referer: referer, quality: 0, label: label, credentials: media.credentials }];
  return media;
}

// —— Account (browser login; cookies via setCookies, password never
// stored). Recent (< ~7 days) videos need a logged-in session.

function account(command, input) {
  var data = input && typeof input === "object" ? input : {};
  switch (command) {
    case "": {
      var session = loadSession();
      return { loggedIn: !!session.cookie };
    }
    case "setCookies": {
      var cookie = String(data.cookie || "").trim();
      if (!cookie) {
        throw new Error("沒有收到瀏覽器登入的 Cookie");
      }
      var ua = String(data.ua || "").trim();
      // Validate before saving: a capture taken before the login
      // actually completed (or after a failed login) carries only
      // guest cookies, and blindly saving it would overwrite a
      // previously working session with a useless one. Only a
      // definitively-guest probe blocks the save; an inconclusive
      // probe (network/CF) keeps the old behaviour.
      if (probeSessionLoggedIn(cookie, ua) === false) {
        throw new Error("未偵測到登入狀態：請先喺瀏覽器頁完成登入（見到用戶名同「退出」），再撳「保存验证结果」");
      }
      saveSession({ v: 1, cookie: cookie, ua: ua });
      return { loggedIn: true };
    }
    case "clearCookies": {
      saveSession(null);
      return { loggedIn: false };
    }
  }
  throw new Error("不支持的應用操作");
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// The site has no autocomplete endpoint; suggestions are the hot
// search terms shown on the search page, filtered by the query
// (cached per query, fails soft with [] — it fires while typing
// and must never throw). Recommendations use the 本月最熱 feed,
// optionally narrowed to one category.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "porn91:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var html = fetchHtml(
      SITE + "/search_result.php?search_id=" + encodeURIComponent(keyword) + "&search_type=search_videos&page=1",
      SITE + "/"
    );
    var needle = keyword.toLowerCase();
    var out = [];
    var seen = {};
    var pattern = /<a href="search_result\.php\?search_id=([^"&]+)"[^>]*>([\s\S]{0,80}?)<\/a>/g;
    var match;
    while ((match = pattern.exec(html)) !== null) {
      var term = stripTags(match[2]);
      if (!term) {
        try {
          term = decodeURIComponent(match[1]);
        } catch (error) {
          term = match[1];
        }
      }
      var lower = term.toLowerCase();
      if (term && term.length <= 40 && lower.indexOf(needle) >= 0 && !seen[lower] && out.length < 8) {
        seen[lower] = true;
        out.push(term);
      }
    }
    try {
      host.cacheSet(cacheKey, JSON.stringify(out), SUGGEST_CACHE_MS);
    } catch (error) {}
    return out;
  } catch (error) {
    return [];
  }
}

function validRecommendation(genre, cursor) {
  return true;
}

function recommendationPage(cursor) {
  if (typeof cursor === "number" && cursor > 0) {
    return Math.floor(cursor);
  }
  if (cursor && typeof cursor === "object" && typeof cursor.page === "number" && cursor.page > 0) {
    return Math.floor(cursor.page);
  }
  if (typeof cursor === "string" && /^\d+$/.test(cursor)) {
    return Math.max(1, parseInt(cursor, 10));
  }
  return 1;
}

function recommendations(genre, cursor, seen) {
  var page = recommendationPage(cursor);
  var exclude = {};
  if (Array.isArray(seen)) {
    seen.forEach(function (entry) {
      exclude[String(entry)] = true;
    });
  } else if (seen && typeof seen === "object") {
    Object.keys(seen).forEach(function (key) {
      exclude[key] = true;
    });
  }
  var def = categoryDef(String(genre === undefined || genre === null ? "" : genre).trim());
  var result = catalogPage(page, def ? def.id : "top", null);
  var items = result.items.filter(function (item) {
    return !exclude[item.id] && !exclude[item.sourceId];
  });
  return { items: items, cursor: page + 1, hasMore: result.hasMore };
}

function extStr(value) {
  return value === undefined || value === null ? "" : String(value);
}

function extIsRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function extSourceIdOf(drama, id) {
  var sid = extStr(id).trim();
  if (!sid && extIsRecord(drama)) {
    sid = extStr(drama.sourceId).trim();
  }
  if (!sid && extIsRecord(drama)) {
    var full = extStr(drama.id);
    var prefix = host.source + ":";
    if (full.indexOf(prefix) === 0) {
      sid = full.slice(prefix.length).trim();
    }
  }
  return sid;
}

function coverAddress(drama, id) {
  if (extIsRecord(drama)) {
    var existing = extStr(drama.cover) || extStr(drama.coverUrl);
    if (existing) {
      return existing;
    }
  }
  var sid = extSourceIdOf(drama, id);
  var parsed = parseSourceId(sid);
  if (!parsed) {
    throw new Error("91Porn 條目 ID 無效");
  }
  var html = fetchHtml(detailUrlOf(parsed, false), SITE + "/");
  return detailPosterOf(html);
}

function needsExtraMetadata(drama) {
  if (!extIsRecord(drama)) {
    return false;
  }
  var hasTags = Array.isArray(drama.tags) && drama.tags.length > 0;
  var desc = extStr(drama.description) || extStr(drama.intro) || extStr(drama.desc);
  return !hasTags || !desc;
}

function extraMetadata(drama, id) {
  try {
    var sid = extSourceIdOf(drama, id);
    if (!parseSourceId(sid)) {
      return null;
    }
    var d = detail(sid).drama;
    var patch = { id: host.dramaId(d.sourceId), sourceId: d.sourceId, source: host.source };
    if (d.title) {
      patch.title = d.title;
      patch.name = d.title;
    }
    if (d.intro) {
      patch.desc = d.intro;
      patch.intro = d.intro;
    }
    if (d.cover) {
      patch.cover = d.cover;
      patch.coverUrl = d.cover;
    }
    if (Array.isArray(d.tags) && d.tags.length > 0) {
      patch.tags = d.tags.slice(0, 24);
    }
    if (d.categoryName) {
      patch.categoryName = d.categoryName;
    }
    if (d.onlineDate) {
      patch.onlineDate = d.onlineDate;
    }
    if (d.totalEpisode) {
      patch.totalEpisode = d.totalEpisode;
    }
    return patch;
  } catch (error) {
    return null;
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
  account: account,
  suggestions: suggestions,
  validRecommendation: validRecommendation,
  recommendations: recommendations,
  coverAddress: coverAddress,
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata
};
