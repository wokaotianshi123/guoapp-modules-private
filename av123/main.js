// 123AV (123av.com) module for Hopeapp.
// Public HTML pages under /cn/ (no login needed): listing cards on
// /cn/hot, /cn/new, /cn/recent, /cn/censored, /cn/uncensored,
// /cn/uncensored-leaked and /cn/genres/<slug>; search on /cn/search.
// Playback: the watch page declares its episodes in an Alpine
// x-data attribute — player(JSON.parse('[{number,name,url}]')) —
// where each url is an embed page on sadie-shop.site; the site's own
// /stream?id=<token> endpoint (the same call the embed player makes)
// returns the HLS master URL. Stream hosts rotate across throwaway
// .site domains, so the media URL is returned through
// host.prepareWebMedia (media URLs are not gated by the manifest
// host list; only host.fetch is). No key material here — the embed
// token is per-video page data, read at play time.
// Recommendations come from the site's rec2 service with its public
// request signature (Java hash of key+timestamp+UA); the key is read
// from the home page's recSections config at runtime.
// If Cloudflare ever fronts a request, fetchHtml throws CF_CHALLENGE
// so the app's browserFetch self-heal can offer in-app verification.
var SITE = "https://123av.com";
var EMBED_ORIGIN = "https://sadie-shop.site";
var REC_ORIGIN = "https://rec2.123av.com";
var COVER_CDN = "https://icdn.123av.me";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var REC_UA = "Mozilla/5.0";
var ID_PATTERN = /^[a-z0-9][a-z0-9_-]{1,120}$/;
var GENRE_PATTERN = /^[a-z0-9-]{1,100}$/;

// Titles advertising minors / non-consensual / hidden-camera content
// are never surfaced in listings (same guard as the eporner module).
// Detail-by-id is user-driven and stays unfiltered.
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
    throw new Error("123AV CF_CHALLENGE：站點要求 Cloudflare 人机验证，請完成人机验证後重試");
  }
}

function fetchHtml(url, referer) {
  var res = host.fetch({
    url: url,
    headers: { Referer: referer || SITE + "/cn", "User-Agent": USER_AGENT },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String(res.body || "");
  checkChallenge(body);
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("123AV 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function fetchJson(url, referer, userAgent) {
  var res = host.fetch({
    url: url,
    headers: { Referer: referer || SITE + "/cn", "User-Agent": userAgent || USER_AGENT },
    timeoutMs: 25000,
    limit: 2 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String(res.body || "");
  checkChallenge(body);
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("123AV 請求失敗（HTTP " + res.status + "）");
  }
  try {
    return JSON.parse(body);
  } catch (error) {
    throw new Error("123AV 返回了無效的數據");
  }
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

// Main feeds first, then the site's most populated genres (slugs and
// labels as shown on /cn/genres). Any other genre slug still works
// through validCategory/catalogPage; only the listed ones get tabs.
var FEEDS = [
  { id: "hot", name: "熱門" },
  { id: "new", name: "最新上市" },
  { id: "recent", name: "最近添加" },
  { id: "censored", name: "有碼" },
  { id: "uncensored", name: "無碼" },
  { id: "uncensored-leaked", name: "無碼泄露" }
];

var GENRES = [
  { id: "solowork", name: "Solowork" },
  { id: "creampie", name: "中出" },
  { id: "big-tits", name: "大胸部" },
  { id: "married-womanhousewife", name: "已婚女性/家庭主婦" },
  { id: "amateur", name: "業餘" },
  { id: "high-vision", name: "高畫質" },
  { id: "e22f5b4c15", name: "口交" },
  { id: "beautiful-girl", name: "美少女" },
  { id: "beautiful-breasts", name: "美乳" },
  { id: "slender", name: "苗條" },
  { id: "gonzo", name: "Gonzo" },
  { id: "slut", name: "蕩婦" },
  { id: "threesome-foursome", name: "3P/4P" },
  { id: "squirting", name: "潮吹" },
  { id: "digimo", name: "數碼" },
  { id: "cuckold-cuckolded-ntr", name: "NTR" },
  { id: "exclusive", name: "獨家" },
  { id: "over-4-hours", name: "4小時以上" },
  { id: "paizuri", name: "乳交" },
  { id: "cowgirl", name: "騎乘位" },
  { id: "facial", name: "顏射" },
  { id: "drama", name: "劇情" },
  { id: "older-sister", name: "姐姐" },
  { id: "handjob", name: "手淫" },
  { id: "big-ass", name: "大屁股" },
  { id: "planning", name: "企劃" },
  { id: "masturbation", name: "自慰" },
  { id: "mousozoku", name: "妄想族" },
  { id: "nampa", name: "搭訕" },
  { id: "cunnilingus", name: "舔陰" },
  { id: "documentary", name: "紀錄" },
  { id: "incest", name: "亂倫" },
  { id: "7889ef8307", name: "角色扮演" },
  { id: "humiliation", name: "屈辱" },
  { id: "sex-toys", name: "玩具" },
  { id: "bareback", name: "無套" },
  { id: "deep-throat", name: "深喉" },
  { id: "beautiful-buttocks", name: "美臀" },
  { id: "ol", name: "OL" },
  { id: "uniform", name: "制服" },
  { id: "gal", name: "辣妹" },
  { id: "orgy", name: "亂交" },
  { id: "shame", name: "羞恥" },
  { id: "other-fetishes", name: "其他戀物" },
  { id: "kisskiss", name: "接吻" },
  { id: "anal", name: "肛交" },
  { id: "debut-work", name: "出道作" },
  { id: "butt-fetish", name: "臀戀" }
];

function feedDef(category) {
  for (var i = 0; i < FEEDS.length; i++) {
    if (FEEDS[i].id === String(category)) {
      return FEEDS[i];
    }
  }
  return null;
}

function genreDef(category) {
  for (var i = 0; i < GENRES.length; i++) {
    if (GENRES[i].id === String(category)) {
      return GENRES[i];
    }
  }
  return null;
}

function validCategory(category) {
  var value = String(category === undefined || category === null ? "" : category);
  if (feedDef(value) || genreDef(value)) {
    return true;
  }
  return GENRE_PATTERN.test(value);
}

function categories() {
  return FEEDS.concat(GENRES).map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function categoryName(category) {
  var def = feedDef(category) || genreDef(category);
  return def ? def.name : "";
}

// Listing filter form (live-verified on /cn/hot and genre pages):
// type / year / actress / sort. Search adds "relevant" and drops
// "longest"; the union is offered and each route omits the values
// it does not support.
var SORT_VALUES = ["relevant", "release_date", "recent", "hot", "today", "week", "month", "views", "follows", "longest"];
var TYPE_VALUES = ["censored", "uncensored", "uncensored-leaked"];
var ACTRESS_VALUES = ["single", "multi"];

function yearOptions() {
  var options = [{ id: "", name: "全部" }];
  for (var year = 2026; year >= 2000; year--) {
    options.push({ id: String(year), name: String(year) });
  }
  return options;
}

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
        { id: "relevant", name: "最相關" },
        { id: "release_date", name: "發布日期" },
        { id: "recent", name: "最近添加" },
        { id: "hot", name: "熱門" },
        { id: "today", name: "今日觀看" },
        { id: "week", name: "每週觀看" },
        { id: "month", name: "每月觀看" },
        { id: "views", name: "最受歡迎" },
        { id: "follows", name: "最多關注" },
        { id: "longest", name: "最長" }
      ]
    },
    {
      id: "type",
      name: "類型",
      options: [
        { id: "", name: "全部" },
        { id: "censored", name: "有碼" },
        { id: "uncensored", name: "無碼" },
        { id: "uncensored-leaked", name: "無碼泄露" }
      ]
    },
    { id: "year", name: "年份", options: yearOptions() },
    {
      id: "actress",
      name: "女演員",
      options: [
        { id: "", name: "全部" },
        { id: "single", name: "單人" },
        { id: "multi", name: "多人" }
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
  if (allowed && allowed.indexOf(text) < 0) {
    return "";
  }
  return text;
}

function filterYear(filters) {
  var text = filterPick(filters, "year", null);
  if (!/^\d{4}$/.test(text)) {
    return "";
  }
  var year = parseInt(text, 10);
  return year >= 2000 && year <= 2026 ? text : "";
}

function listingQuery(page, filters, isSearch) {
  var parts = [];
  var sort = filterPick(filters, "sort", SORT_VALUES);
  if (isSearch) {
    if (sort === "longest") {
      sort = "";
    }
    parts.push("sort=" + encodeURIComponent(sort || "relevant"));
  } else if (sort && sort !== "relevant") {
    parts.push("sort=" + encodeURIComponent(sort));
  }
  var type = filterPick(filters, "type", TYPE_VALUES);
  if (type) {
    parts.push("type=" + encodeURIComponent(type));
  }
  var year = filterYear(filters);
  if (year) {
    parts.push("year=" + encodeURIComponent(year));
  }
  var actress = filterPick(filters, "actress", ACTRESS_VALUES);
  if (actress) {
    parts.push("actress=" + encodeURIComponent(actress));
  }
  if (page > 1) {
    parts.push("page=" + page);
  }
  return parts.length ? "?" + parts.join("&") : "";
}

function coverUrlFor(sourceId) {
  var id = String(sourceId || "").toLowerCase();
  var prefix = "";
  try {
    prefix = String(host.hexEncode(host.md5(id)) || "").slice(0, 2);
  } catch (error) {}
  if (!/^[0-9a-f]{2}$/.test(prefix)) {
    return "";
  }
  return COVER_CDN + "/img2/s360/" + prefix + "/" + id + "/cover.jpg";
}

function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var chunks = String(html || "").split("class=\"card\"");
  for (var i = 1; i < chunks.length; i++) {
    var chunk = chunks[i].slice(0, 6000);
    var titleMatch = /card__title"><a[^>]*href="\/cn\/v\/([a-z0-9][a-z0-9_-]{1,120})"[^>]*>([^<]+)<\/a>/.exec(chunk);
    if (!titleMatch) {
      continue;
    }
    var sourceId = titleMatch[1].toLowerCase();
    var title = decodeHtml(titleMatch[2]);
    if (seen[sourceId] || !title || !safeTitle(title)) {
      continue;
    }
    seen[sourceId] = true;
    var coverMatch = /<img class="card__img" src="([^"]+)"/.exec(chunk);
    var cover = coverMatch ? decodeHtml(coverMatch[1]) : coverUrlFor(sourceId);
    var durMatch = /card__dur">([^<]+)</.exec(chunk);
    var viewsMatch = /card__views"[^>]*>([\s\S]{0,600}?)<\/span>/.exec(chunk);
    var views = viewsMatch ? stripTags(viewsMatch[1]) : "";
    items.push({
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId: sourceId,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: durMatch ? decodeHtml(durMatch[1]) : "",
      views: views,
      tags: [],
      categoryName: categoryName(category)
    });
  }
  return items;
}

function maxPageOf(html) {
  var max = 1;
  var pattern = /[?&]page=(\d+)/g;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    var value = parseInt(match[1], 10);
    if (value > max) {
      max = value;
    }
  }
  return max;
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("123AV 没有分类 " + category);
  }
  var current = pageOf(page);
  var path = feedDef(category) ? "/cn/" + category : "/cn/genres/" + category;
  var html = fetchHtml(SITE + path + listingQuery(current, filters, false));
  var items = cardsFromHtml(html, category);
  return { items: items, hasMore: items.length > 0 && current < maxPageOf(html) };
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var url = SITE + "/cn/search?keyword=" + encodeURIComponent(keyword) +
    listingQuery(current, filters, true).replace("?", "&");
  var html = fetchHtml(url);
  var items = cardsFromHtml(html, "");
  return { items: items, hasMore: items.length > 0 && current < maxPageOf(html) };
}

// The watch page declares episodes as a JS string literal inside an
// Alpine x-data attribute: player(JSON.parse('[{...}]'), ...). The
// literal uses \uXXXX / \/ escapes; unescape it (never eval remote
// code) and JSON.parse the result.
function unescapeLiteral(value) {
  return String(value).replace(/\\(u[0-9a-f]{4}|x[0-9a-f]{2}|[\\/'"nrt])/gi, function (whole, esc) {
    var first = esc.charAt(0).toLowerCase();
    if (first === "u" || first === "x") {
      return String.fromCharCode(parseInt(esc.slice(1), 16));
    }
    if (esc === "n") {
      return "\n";
    }
    if (esc === "r") {
      return "\r";
    }
    if (esc === "t") {
      return "\t";
    }
    return esc;
  });
}

function episodesOf(html) {
  var match = /player\(JSON\.parse\('((?:\\.|[^'\\])*)'\)/.exec(String(html || ""));
  if (!match) {
    return [];
  }
  var data;
  try {
    data = JSON.parse(unescapeLiteral(match[1]));
  } catch (error) {
    return [];
  }
  if (!Array.isArray(data) || data.length > 100) {
    return [];
  }
  var episodes = [];
  data.forEach(function (entry, index) {
    var url = String((entry && entry.url) || "");
    if (!/^https:\/\/sadie-shop\.site\/e\/[A-Za-z0-9_]+(?:\?[^\s#]*)?$/.test(url)) {
      return;
    }
    var number = Number(entry && entry.number);
    episodes.push({
      number: Number.isFinite(number) && number > 0 ? Math.floor(number) : index + 1,
      url: url
    });
  });
  return episodes;
}

function infoRows(html) {
  var rows = [];
  var pattern = /<div class="watch__info-row">\s*<dt>([^<]+)<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>/g;
  var match;
  while ((match = pattern.exec(String(html || ""))) !== null) {
    rows.push({ name: decodeHtml(match[1]), html: match[2], text: stripTags(match[2]) });
  }
  return rows;
}

function detail(sourceId) {
  var id = String(sourceId || "").trim().toLowerCase();
  if (!ID_PATTERN.test(id)) {
    throw new Error("123AV 影片編號無效");
  }
  var pageUrl = SITE + "/cn/v/" + id;
  var html = fetchHtml(pageUrl);
  var titleMatch = /<h1[^>]*>([^<]+)<\/h1>/.exec(html);
  var title = titleMatch ? decodeHtml(titleMatch[1]) : "";
  if (!title) {
    throw new Error("123AV 没有找到这一部影片");
  }
  var episodes = episodesOf(html);
  if (!episodes.length) {
    throw new Error("123AV 这一部影片暂无可播放的线路");
  }
  var cover = "";
  var posterMatch = /[?&]poster=([^&"]+)/.exec(episodes[0].url);
  if (posterMatch) {
    try {
      cover = decodeURIComponent(posterMatch[1]);
    } catch (error) {}
  }
  if (!/^https:\/\//.test(cover)) {
    cover = coverUrlFor(id);
  }
  var rows = infoRows(html);
  var lines = [];
  var tags = [];
  var seenTag = {};
  var onlineDate = "";
  // Cast （演員陣容， detail 合約可選欄 cast）: the 演员 info row holds
  // one /cn/actresses/ chip link per actress. Scoped to that row only
  // — actress links elsewhere on the page (recommendations) are not
  // this video's cast. Names stay in tags as before.
  var cast = [];
  var castSeen = {};
  var addCast = function (rawName) {
    var castName = decodeHtml(rawName);
    if (!castName || castName === "未知" || castSeen[castName] || cast.length >= 30) {
      return;
    }
    castSeen[castName] = true;
    cast.push({ name: castName });
  };
  rows.forEach(function (row) {
    if (row.name === "发布日期") {
      onlineDate = (/^\d{4}-\d{2}-\d{2}/.exec(row.text) || [""])[0];
    }
    if (row.text) {
      lines.push(row.name + "：" + row.text);
    }
    var linkPattern = /<a[^>]*href="\/cn\/(?:genres|actresses|makers|series|tags)\/[a-z0-9_%+-]+"[^>]*>([^<]+)<\/a>/gi;
    var linkMatch;
    while ((linkMatch = linkPattern.exec(row.html)) !== null) {
      var tag = decodeHtml(linkMatch[1]);
      if (tag && !seenTag[tag] && tags.length < 24) {
        seenTag[tag] = true;
        tags.push(tag);
      }
    }
    if (/演[员員]|女[优優]/.test(row.name)) {
      var castPattern = /<a[^>]*href="\/cn\/actresses\/[a-z0-9_%+-]+"[^>]*>([^<]+)<\/a>/gi;
      var castMatch;
      var castFound = 0;
      while ((castMatch = castPattern.exec(row.html)) !== null) {
        addCast(castMatch[1]);
        castFound++;
      }
      if (castFound === 0 && row.text) {
        row.text.split(/[,，、\/]/).forEach(addCast);
      }
    }
  });
  var descMatch = /watch__desc-text">([\s\S]*?)<\/div>/.exec(html);
  var desc = descMatch ? stripTags(descMatch[1]) : "";
  var intro = lines.join("\n");
  if (desc) {
    intro = intro ? intro + "\n\n" + desc : desc;
  }
  var drama = {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: title,
    name: title,
    desc: intro,
    intro: intro,
    cover: cover,
    coverUrl: cover,
    tags: tags,
    categoryName: "",
    onlineDate: onlineDate,
    totalEpisode: episodes.length,
    episodeCount: episodes.length
  };
  if (cast.length > 0) {
    drama.cast = cast;
  }
  var chapters = episodes.map(function (episode) {
    return {
      id: host.chapterId(id, String(episode.number)),
      source: host.source,
      title: String(episode.number),
      currentEpisode: episode.number,
      pageUrl: episode.url,
      referer: pageUrl
    };
  });
  return { drama: drama, chapters: chapters };
}

function tokenOfEmbedUrl(url) {
  var match = /^https:\/\/sadie-shop\.site\/e\/([A-Za-z0-9_]+)(?:[?#]|$)/.exec(String(url || ""));
  return match ? match[1] : "";
}

function sourceIdOfTask(task) {
  var dramaId = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  if (dramaId.indexOf(prefix) === 0) {
    var sid = dramaId.slice(prefix.length).trim().toLowerCase();
    if (ID_PATTERN.test(sid)) {
      return sid;
    }
  }
  return "";
}

function episodeNumberOfTask(task) {
  var chapter = (task && task.chapter) || {};
  var current = Number(chapter.currentEpisode);
  if (Number.isFinite(current) && current > 0) {
    return Math.floor(current);
  }
  var parts = String(chapter.id || "").split(":");
  var last = Number(parts[parts.length - 1]);
  return Number.isFinite(last) && last > 0 ? Math.floor(last) : 1;
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var token = tokenOfEmbedUrl(chapter.pageUrl);
  if (!token) {
    var sourceId = sourceIdOfTask(task);
    if (!sourceId) {
      throw new Error("123AV 播放信息無效，請刷新詳情");
    }
    var episodes = episodesOf(fetchHtml(SITE + "/cn/v/" + sourceId));
    var wanted = episodeNumberOfTask(task);
    var picked = null;
    episodes.forEach(function (episode) {
      if (!picked && episode.number === wanted) {
        picked = episode;
      }
    });
    if (!picked && episodes.length) {
      picked = episodes[0];
    }
    if (!picked) {
      throw new Error("123AV 播放线路暂不可用");
    }
    token = tokenOfEmbedUrl(picked.url);
  }
  if (!token) {
    throw new Error("123AV 播放线路暂不可用");
  }
  var embedUrl = EMBED_ORIGIN + "/e/" + token;
  var data = fetchJson(EMBED_ORIGIN + "/stream?id=" + encodeURIComponent(token), embedUrl, REC_UA);
  var streamUrl = data && data.media && typeof data.media.stream === "string" ? data.media.stream : "";
  if (!/^https:\/\/[^\s#]+\.m3u8(?:\?[^\s#]*)?$/.test(streamUrl)) {
    throw new Error("123AV 未返回可用的 HLS 播放源");
  }
  var media = host.prepareWebMedia({ url: streamUrl, referer: embedUrl, quality: 720, label: "原画 · HLS" }, "123AV");
  var result = {
    url: media.url,
    referer: media.referer || embedUrl,
    quality: media.quality || 720,
    label: media.label || "原画 · HLS"
  };
  if (media.playlist) {
    result.playlist = media.playlist;
  }
  if (media.duration) {
    result.duration = media.duration;
  }
  result.variants = [{ url: result.url, referer: result.referer, quality: result.quality, label: result.label }];
  return result;
}

// —— Extended API: suggestions / recommendations / cover / metadata.
// The site has no autocomplete endpoint; suggestions are work codes
// from the top search hits (cached per query, fails soft with [] —
// it fires while typing and must never throw). Recommendations use
// the rec2 home-recommended feed with recomm_id as the cursor.

var SUGGEST_CACHE_MS = 2 * 60 * 1000;
var REC_CACHE_MS = 30 * 60 * 1000;

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "av123:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var html = fetchHtml(SITE + "/cn/search?keyword=" + encodeURIComponent(keyword) + "&sort=relevant");
    var needle = keyword.toLowerCase().replace(/[\s-]+/g, "");
    var out = [];
    var seen = {};
    cardsFromHtml(html, "").forEach(function (item) {
      var code = item.sourceId.toUpperCase();
      var flat = item.sourceId.replace(/-/g, "");
      if (flat.indexOf(needle) >= 0 && !seen[code] && out.length < 8) {
        seen[code] = true;
        out.push(code);
      }
    });
    try {
      host.cacheSet(cacheKey, JSON.stringify(out), SUGGEST_CACHE_MS);
    } catch (error) {}
    return out;
  } catch (error) {
    return [];
  }
}

function recSignature(key, timestamp) {
  var text = key + timestamp + REC_UA;
  var hash = 0;
  for (var i = 0; i < text.length; i++) {
    hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
  }
  return (hash >>> 0).toString(16);
}

function recUuid() {
  var bytes = host.randomBytes(16);
  var hex = String(host.hexEncode(bytes) || "");
  if (!/^[0-9a-f]{32}$/i.test(hex)) {
    throw new Error("123AV 推薦暫不可用");
  }
  hex = hex.toLowerCase();
  return hex.slice(0, 8) + "-" + hex.slice(8, 12) + "-4" + hex.slice(13, 16) +
    "-a" + hex.slice(17, 20) + "-" + hex.slice(20, 32);
}

function recConfig() {
  try {
    var cached = host.cacheGet("av123:rec-config");
    if (typeof cached === "string" && cached) {
      var parsed = JSON.parse(cached);
      if (parsed && parsed.key && parsed.user) {
        return parsed;
      }
    }
  } catch (error) {}
  var html = fetchHtml(SITE + "/cn");
  var nodeMatch = /recSections\(\{([\s\S]{0,600}?)\}\)/.exec(html);
  var config = nodeMatch ? nodeMatch[1] : "";
  var keyMatch = /\bkey:\s*'([a-f0-9-]{36})'/.exec(config);
  if (!keyMatch || config.indexOf("base: 'https://rec2.123av.com'") < 0) {
    throw new Error("123AV 推薦設定暫不可用");
  }
  var result = { key: keyMatch[1], user: recUuid() };
  try {
    host.cacheSet("av123:rec-config", JSON.stringify(result), REC_CACHE_MS);
  } catch (error) {}
  return result;
}

function recPost(key, path, payload) {
  var timestamp = String(Math.floor(Date.now() / 1000));
  var url = REC_ORIGIN + path + "?timestamp=" + timestamp + "&signature=" + recSignature(key, timestamp);
  var res = host.fetch({
    method: "POST",
    url: url,
    headers: { "User-Agent": REC_UA, "Content-Type": "application/json", Referer: SITE + "/cn" },
    body: JSON.stringify(payload),
    timeoutMs: 25000,
    limit: 2 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String(res.body || "");
  checkChallenge(body);
  if (res.status && (res.status < 200 || res.status >= 300)) {
    return null;
  }
  try {
    return JSON.parse(body);
  } catch (error) {
    return null;
  }
}

function formatDuration(value) {
  if (!/^\d+$/.test(String(value))) {
    return String(value || "");
  }
  var n = Number(value);
  var hours = Math.floor(n / 3600);
  var minutes = Math.floor(n / 60) % 60;
  var seconds = n % 60;
  function pad(v) {
    return (v < 10 ? "0" : "") + v;
  }
  return hours + ":" + pad(minutes) + ":" + pad(seconds);
}

function validRecommendation(genre, cursor) {
  return true;
}

function recommendations(genre, cursor, seen) {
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
  var config = recConfig();
  var cursorText = typeof cursor === "string" && /^[a-f0-9]{16,128}$/.test(cursor) ? cursor : "";
  var data;
  if (cursorText) {
    data = recPost(config.key, "/next/items/" + encodeURIComponent(cursorText), { count: 12 });
  } else {
    data = recPost(config.key, "/users/" + encodeURIComponent(config.user) + "/items", {
      count: 12,
      scenario: "home-recommended",
      included_properties: ["code", "title_cn", "duration"]
    });
  }
  if (!data || !Array.isArray(data.recomms)) {
    throw new Error("123AV 推薦列表暫不可用");
  }
  var items = [];
  var seenIds = {};
  data.recomms.forEach(function (entry) {
    var code = String((entry && entry.code) || "").toLowerCase();
    if (!ID_PATTERN.test(code) || seenIds[code]) {
      return;
    }
    seenIds[code] = true;
    var title = String((entry && entry.code) || "") + (entry && entry.title_cn ? " — " + entry.title_cn : "");
    title = decodeHtml(title);
    if (!title || !safeTitle(title)) {
      return;
    }
    var cover = coverUrlFor(code);
    var item = {
      id: host.dramaId(code),
      source: host.source,
      sourceId: code,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      remark: formatDuration(entry && entry.duration),
      views: "",
      tags: [],
      categoryName: ""
    };
    if (!exclude[item.id] && !exclude[item.sourceId]) {
      items.push(item);
    }
  });
  var nextCursor = typeof data.recomm_id === "string" && /^[a-f0-9]{16,128}$/.test(data.recomm_id) ? data.recomm_id : "";
  return { items: items, cursor: nextCursor, hasMore: items.length > 0 && !!nextCursor };
}

function extStr(value) {
  return value === undefined || value === null ? "" : String(value);
}

function extIsRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function extSourceIdOf(drama, id) {
  var sid = extStr(id).trim().toLowerCase();
  if (!sid && extIsRecord(drama)) {
    sid = extStr(drama.sourceId).trim().toLowerCase();
  }
  if (!sid && extIsRecord(drama)) {
    var full = extStr(drama.id);
    var prefix = host.source + ":";
    if (full.indexOf(prefix) === 0) {
      sid = full.slice(prefix.length).trim().toLowerCase();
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
  if (!ID_PATTERN.test(sid)) {
    throw new Error("123AV 條目 ID 無效");
  }
  return coverUrlFor(sid);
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
    if (!ID_PATTERN.test(sid)) {
      return null;
    }
    var d = detail(sid).drama;
    var patch = { id: host.dramaId(sid), sourceId: sid, source: host.source };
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
  suggestions: suggestions,
  validRecommendation: validRecommendation,
  recommendations: recommendations,
  coverAddress: coverAddress,
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata
};
