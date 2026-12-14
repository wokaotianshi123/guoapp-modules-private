// LIBVIO (www.libvio.lat) module for Hopeapp.
// MacCMS site (stui_default template). Playback for the artplayer sources
// (rrmj / NBY / BBA) goes through the site's smartplay-cache API:
//   play page player_aaaa -> artplayer page head consts (playPageUrl=vkey,
//   secretKeySeed=code, timestamp) -> POST webvideo_ty.php {vkey, code, t,
//   signature=MD5(String(t))} -> AES-128-CBC decrypt data.url with
//   key/iv from MD5(timestamp + "RY7e48naFXPsLJC").
// Netdisk sources (quark / baidu / ucpan / kuake / pikpak) are download
// links, not playable in-app, and are excluded from chapters.
var SITE = "https://www.libvio.lat";
var SMARTPLAY_API = "https://hd.ticktockwow.com/smartplay-cache/api/webvideo_ty.php";
var ARTPLAYER_SALT = "RY7e48naFXPsLJC";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

var CATEGORIES = [
  { id: "1", name: "电影" },
  { id: "2", name: "电视剧" },
  { id: "3", name: "纪录片" },
  { id: "4", name: "动漫" },
  { id: "5", name: "综艺" },
  { id: "6", name: "动作" },
  { id: "7", name: "喜剧" },
  { id: "8", name: "爱情" },
  { id: "9", name: "科幻" },
  { id: "10", name: "恐怖" },
  { id: "11", name: "剧情" },
  { id: "12", name: "战争" },
  { id: "13", name: "国产剧" },
  { id: "14", name: "港台剧" },
  { id: "15", name: "日韩剧" },
  { id: "16", name: "海外剧" },
  { id: "17", name: "大陆综艺" },
  { id: "18", name: "港台综艺" },
  { id: "20", name: "日韩综艺" },
  { id: "21", name: "欧美综艺" },
  { id: "24", name: "国产动漫" },
  { id: "25", name: "日韩动漫" },
  { id: "26", name: "港台动漫" },
  { id: "27", name: "欧美动漫" }
];

var NETDISK_FROMS = { quark: true, baidu: true, ucpan: true, kuake: true, pikpak: true };
var ARTPLAYER_FROMS = { rrmj: true, NBY: true, BBA: true, art: true };
var DIRECT_FROMS = {
  lzm3u8: true, ffm3u8: true, wjm3u8: true, bfzym3u8: true,
  "1080zyk": true, "360zy": true, leshi: true, dplayer: true,
  videojs: true, iframe: true, link: true, flv: true, swf: true
};

function decodeHtml(text) {
  if (!text) {
    return "";
  }
  var value = String(text);
  value = value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  value = value.replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&#43;/g, "+");
  value = value.replace(/&nbsp;/g, " ");
  return value.trim();
}

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function fetchHtml(url, referer) {
  var res = host.fetch({
    url: url,
    headers: { Referer: referer || SITE + "/", "User-Agent": USER_AGENT },
    timeoutMs: 25000,
    limit: 6 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  return String(res.body || "");
}

function fetchJson(url, referer, body, extraHeaders) {
  var headers = { "Content-Type": "application/json", Referer: referer || SITE + "/", "User-Agent": USER_AGENT };
  if (extraHeaders) {
    for (var key in extraHeaders) {
      headers[key] = extraHeaders[key];
    }
  }
  var res = host.fetch({
    method: "POST",
    url: url,
    headers: headers,
    body: body,
    timeoutMs: 25000,
    limit: 2 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  return { status: res.status, body: String(res.body || "") };
}

function extract(pattern, text, index) {
  var match = new RegExp(pattern).exec(text);
  return match ? decodeHtml(match[index || 1]) : "";
}

function validCategory(category) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === String(category)) {
      return true;
    }
  }
  return false;
}

function categoryName(category) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === String(category)) {
      return CATEGORIES[i].name;
    }
  }
  return "";
}

function categories() {
  return CATEGORIES.slice();
}

function cardFromMatch(match, category) {
  var sourceId = match[1];
  var title = decodeHtml(match[2]);
  var cover = decodeHtml(match[3] || "");
  var remark = decodeHtml(match[4] || "");
  if (!sourceId || !title) {
    return null;
  }
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: title,
    name: title,
    cover: cover,
    remark: remark,
    categoryName: categoryName(category)
  };
}

function cardsFromHtml(html, category) {
  var items = [];
  var seen = {};
  var pattern = /<a class="stui-vodlist__thumb lazyload" href="\/detail\/(\d+)\.html" title="([^"]+)"[^>]*data-original="([^"]*)"[^>]*>([\s\S]{0,600}?)<\/a>/g;
  var match;
  while ((match = pattern.exec(html)) !== null) {
    if (seen[match[1]]) {
      continue;
    }
    seen[match[1]] = true;
    // The anchor also carries a commented-out pic-text span with a stale
    // value ("更新至第07集"); strip comments so the live text is used.
    var inner = match[4].replace(/<!--[\s\S]*?-->/g, "");
    var remark = extract("<span class=\"pic-text text-right\">([^<]*)</span>", inner);
    var card = cardFromMatch([match[0], match[1], match[2], match[3], remark], category);
    if (card) {
      items.push(card);
    }
  }
  return items;
}

// Max page from pagination links. kind: "type" (/type/<id>-<N>.html),
// "show" (/show/<12 segments>.html, page is segment 8),
// "search" (/search/<14 segments>.html, page is segment 10).
function maxPageOf(html, kind) {
  var max = 1;
  var pattern;
  var segment;
  if (kind === "type") {
    pattern = /\/type\/\d+-(\d+)\.html/g;
    segment = 1;
  } else if (kind === "show") {
    pattern = /\/show\/([^"]+)\.html/g;
    segment = 8;
  } else {
    pattern = /\/search\/([^"]+)\.html/g;
    segment = 10;
  }
  var match;
  while ((match = pattern.exec(html)) !== null) {
    var page = 0;
    if (kind === "type") {
      page = parseInt(match[1], 10);
    } else {
      var parts = decodeURIComponent(match[1]).split("-");
      if (parts.length > segment) {
        page = parseInt(parts[segment], 10);
      }
    }
    if (page > max) {
      max = page;
    }
  }
  return max;
}

function filterPick(filters, id) {
  if (!filters) {
    return "";
  }
  var value = filters[id];
  if (value === undefined || value === null) {
    return "";
  }
  return String(value).trim();
}

// The site's filter panel (stui-screen) offers three live groups: subtype
// (show segment 0), area (segment 1) and year (segment 11). The "按剧情"
// (class, segment 3) group is commented out in the served HTML, so it is
// deliberately not offered. Sort is not in the panel either, but the show
// URL's segment 2 accepts MacCMS by=time/hits/score (verified live:
// hits reorders to most-viewed, score to top-rated classics).
function filters(category) {
  var groups = [
    {
      id: "sort",
      name: "排序",
      options: [
        { id: "", name: "最新" },
        { id: "hits", name: "最多播放" },
        { id: "score", name: "评分最高" }
      ]
    }
  ];
  if (!validCategory(category)) {
    return groups;
  }
  var html = "";
  try {
    html = fetchHtml(SITE + "/type/" + category + ".html");
  } catch (error) {
    return groups;
  }
  if (!html) {
    return groups;
  }
  var live = html.replace(/<!--[\s\S]*?-->/g, "");
  var panelStart = live.indexOf("stui-screen");
  if (panelStart >= 0) {
    live = live.slice(panelStart);
  }
  var groupPattern = /<span>(按[^：<]+)：<\/span>([\s\S]*?)<\/ul>/g;
  var groupMatch;
  while ((groupMatch = groupPattern.exec(live)) !== null) {
    var label = groupMatch[1];
    var body = groupMatch[2];
    var links = [];
    var linkPattern = /<a[^>]*href="\/show\/([^"]+)\.html"[^>]*>([^<]+)<\/a>/g;
    var linkMatch;
    while ((linkMatch = linkPattern.exec(body)) !== null) {
      links.push({ segments: linkMatch[1].split("-"), name: decodeHtml(linkMatch[2]) });
    }
    if (!links.length) {
      continue;
    }
    var groupId = "";
    var segmentIndex = -1;
    if (label === "按类型") {
      groupId = "subtype";
      segmentIndex = 0;
    } else if (label === "按地区") {
      groupId = "area";
      segmentIndex = 1;
    } else if (label === "按年份") {
      groupId = "year";
      segmentIndex = 11;
    } else {
      continue;
    }
    var options = [{ id: "", name: "全部" }];
    var seen = { "": true };
    for (var i = 0; i < links.length; i++) {
      var value = "";
      try {
        value = decodeURIComponent(links[i].segments[segmentIndex] || "");
      } catch (error) {
        value = links[i].segments[segmentIndex] || "";
      }
      if (!value || seen[value]) {
        continue;
      }
      seen[value] = true;
      options.push({ id: value, name: links[i].name });
    }
    if (options.length > 1) {
      groups.push({ id: groupId, name: label.replace(/^按/, ""), options: options });
    }
  }
  return groups;
}

function catalogPage(page, category, filters) {
  if (!validCategory(category)) {
    throw new Error("LIBVIO 没有分类 " + category);
  }
  var current = page > 0 ? page : 1;
  var subtype = filterPick(filters, "subtype");
  var area = filterPick(filters, "area");
  var year = filterPick(filters, "year");
  var sort = filterPick(filters, "sort");
  var html;
  var kind;
  if (!subtype && !area && !year && !sort) {
    kind = "type";
    var path = "/type/" + category + (current > 1 ? "-" + current : "") + ".html";
    html = fetchHtml(SITE + path);
  } else {
    kind = "show";
    var segments = [
      subtype || category,
      area || "",
      sort || "",
      "", "", "", "", "",
      String(current),
      "", "",
      year || ""
    ];
    var encoded = segments.map(function (segment) {
      return segment ? encodeURIComponent(segment) : "";
    });
    html = fetchHtml(SITE + "/show/" + encoded.join("-") + ".html");
  }
  var items = cardsFromHtml(html, category);
  var maxPage = maxPageOf(html, kind);
  return { items: items, hasMore: current < maxPage && items.length > 0 };
}

// Search sort: segment 2 ("by") of the MacCMS search URL. The search page
// itself has no sort UI, so the app filter bar is the only way to sort.
// Verified live 2026-11-25: "hits" reorders to most-viewed, "score" to
// top-rated; a sort value in the wrong segment returns an empty page.
function searchSort(filters) {
  var value = filterPick(filters, "sort");
  if (value === "hits" || value === "score") return value;
  return "";
}

function search(page, query, filters) {
  var keyword = String(query || "").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = page > 0 ? page : 1;
  var encoded = encodeURIComponent(keyword);
  var sort = searchSort(filters);
  var path;
  if (sort) {
    if (current > 1) {
      path = "/search/" + encoded + "---" + sort + "-------" + current + "---.html";
    } else {
      path = "/search/" + encoded + "---" + sort + "----------.html";
    }
  } else {
    if (current > 1) {
      path = "/search/" + encoded + "----------" + current + "---.html";
    } else {
      path = "/search/" + encoded + "-------------.html";
    }
  }
  var html = fetchHtml(SITE + path);
  var items = cardsFromHtml(html, "");
  var maxPage = maxPageOf(html, "search");
  return { items: items, hasMore: current < maxPage && items.length > 0 };
}

// Extract an episode number from a site playlist label: 第01集 -> 1,
// EP02 -> 2, "3" -> 3. Bare resolution numbers (1080P etc.) are not
// episode numbers. Returns null when nothing extractable (same helper
// as the kkys module's plain-number titles, user convention 2026-12-03).
function episodeNumberOf(label) {
  var text = String(label || "").trim();
  if (!text) {
    return null;
  }
  var match = /第\s*(\d+)\s*[集話话期回]/.exec(text);
  if (match) {
    return parseInt(match[1], 10);
  }
  match = /(?:EP|E)\s*(\d+)/i.exec(text);
  if (match) {
    return parseInt(match[1], 10);
  }
  if (/^\d+$/.test(text)) {
    return parseInt(text, 10);
  }
  match = /(\d+)/.exec(text);
  if (match) {
    var value = parseInt(match[1], 10);
    if ([480, 720, 1080, 1440, 2160].indexOf(value) < 0) {
      return value;
    }
  }
  return null;
}

// Parse the detail page's playlist blocks: [{ name, links: [{sid, nid, label}] }].
// Blocks whose header mentions download / netdisk are kept in the list but
// flagged, so callers can skip them.
function playlistBlocks(html) {
  var blocks = [];
  var pattern = /<h3[^>]*>([^<]+)<\/h3>([\s\S]{0,200}?)(<ul class="stui-content__playlist[\s\S]*?<\/ul>)/g;
  var match;
  while ((match = pattern.exec(html)) !== null) {
    var name = stripTags(match[1]);
    var listHtml = match[3];
    var links = [];
    var linkPattern = /<a href="\/play\/(\d+)-(\d+)-(\d+)\.html">([^<]+)<\/a>/g;
    var linkMatch;
    while ((linkMatch = linkPattern.exec(listHtml)) !== null) {
      links.push({
        detailId: linkMatch[1],
        sid: linkMatch[2],
        nid: linkMatch[3],
        label: decodeHtml(linkMatch[4])
      });
    }
    if (links.length) {
      blocks.push({
        name: name,
        netdisk: /下载|网盘/.test(name),
        links: links
      });
    }
  }
  return blocks;
}

function detail(sourceId) {
  var html = fetchHtml(SITE + "/detail/" + sourceId + ".html");
  if (!html || html.indexOf("stui-content__thumb") < 0) {
    throw new Error("LIBVIO 没有找到这一部影片");
  }
  var title = extract("<h1 class=\"title\">([^<]+)</h1>", html) || sourceId;
  var cover = extract("<div class=\"stui-content__thumb\">[\\s\\S]{0,600}?data-original=\"([^\"]+)\"", html) ||
    extract("data-original=\"([^\"]+)\"", html);
  var desc = extract("<span class=\"detail-content\"[^>]*>([\\s\\S]*?)</span>", html) ||
    extract("<span class=\"detail-sketch\">([\\s\\S]*?)</span>", html);
  desc = stripTags(desc);
  var typeText = "";
  var areaText = "";
  var yearText = "";
  var showText = "";
  var actorsText = "";
  var directorText = "";
  var totalText = "";
  var dataPattern = /<p class="data">([\s\S]*?)<\/p>/g;
  var dataMatch;
  while ((dataMatch = dataPattern.exec(html)) !== null) {
    // One <p class="data"> holds several fields joined by " / ", e.g.
    // "类型：剧情,犯罪 / 地区：日本 / 年份：2026 / 上映：2026-10-07",
    // so split on the separator first; a greedy per-field match would
    // swallow the following fields.
    var line = stripTags(dataMatch[1]);
    var fields = line.split(/\s*\/\s*/);
    for (var f = 0; f < fields.length; f++) {
      var field = fields[f];
      var typeFound = field.match(/^类型：(.+)/);
      if (typeFound) {
        typeText = typeFound[1].trim();
      }
      var areaFound = field.match(/^地区：(.+)/);
      if (areaFound) {
        areaText = areaFound[1].trim();
      }
      var yearFound = field.match(/^年份：(\d{4})/);
      if (yearFound) {
        yearText = yearFound[1];
      }
      var showFound = field.match(/^上映：(\d{4}-\d{2}-\d{2})/);
      if (showFound) {
        showText = showFound[1];
      }
      var actorsFound = field.match(/^主演：(.+)/);
      if (actorsFound) {
        actorsText = actorsFound[1].trim();
      }
      var directorFound = field.match(/^导演：(.+)/);
      if (directorFound) {
        directorText = directorFound[1].trim();
      }
      var totalFound = field.match(/^总集数：(\d+)/);
      if (totalFound) {
        totalText = totalFound[1];
      }
    }
  }
  var tags = [];
  if (typeText) {
    var parts = typeText.split(/[,，、]/);
    for (var i = 0; i < parts.length; i++) {
      var tag = parts[i].trim();
      if (tag && tags.indexOf(tag) < 0) {
        tags.push(tag);
      }
    }
  }
  var intro = desc;
  var castLines = [];
  if (actorsText) {
    castLines.push("主演：" + actorsText);
  }
  if (directorText) {
    castLines.push("导演：" + directorText);
  }
  if (castLines.length && intro) {
    intro = castLines.join("\n") + "\n\n" + intro;
  } else if (castLines.length) {
    intro = castLines.join("\n");
  }
  var drama = {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: title,
    name: title,
    intro: intro,
    cover: cover,
    tags: tags,
    categoryName: typeText ? typeText.split(/[,，、]/)[0].trim() : "",
    onlineDate: showText || yearText,
    totalEpisode: parseInt(totalText, 10) || 0
  };
  // 主演陣容（detail 合約可選欄 cast）：詳情頁「主演」列純文字名單
  // （站方以逗號分隔，無頭像／角色），拆名入 cast。
  var cast = [];
  if (actorsText) {
    var actorNames = actorsText.split(/[,，、\/]+/);
    for (var a = 0; a < actorNames.length && cast.length < 30; a++) {
      var actorName = actorNames[a].trim();
      if (actorName) {
        cast.push({ name: actorName });
      }
    }
  }
  if (cast.length > 0) {
    drama.cast = cast;
  }
  // Chapters: the longest playable (non-netdisk) playlist block, following
  // the hanxiaoquan pattern. Different sources list the same episodes, so
  // showing every source would duplicate each episode.
  var blocks = playlistBlocks(html);
  var best = null;
  for (var b = 0; b < blocks.length; b++) {
    if (blocks[b].netdisk) {
      continue;
    }
    if (!best || blocks[b].links.length > best.links.length) {
      best = blocks[b];
    }
  }
  if (!best) {
    throw new Error("LIBVIO 这一部影片暂无可播放的线路");
  }
  var chapters = [];
  var ordered = best.links.slice().sort(function (a, b) {
    return parseInt(a.nid, 10) - parseInt(b.nid, 10);
  });
  for (var c = 0; c < ordered.length; c++) {
    var link = ordered[c];
    var number = parseInt(link.nid, 10) || (c + 1);
    // Display titles are plain episode numbers only (user convention
    // 2026-12-03): "HD7 第01集" -> "1"; a single-item title （正片 / HD
    // movie) -> "1". No extractable number in a multi-episode list
    // falls back to the trimmed site text. Ids/URLs and the nid-based
    // currentEpisode are untouched.
    var rawLabel = String(link.label || "").trim();
    var extracted = episodeNumberOf(rawLabel);
    var episodeTitle;
    if (ordered.length === 1) {
      episodeTitle = "1";
    } else if (extracted !== null) {
      episodeTitle = String(extracted);
    } else if (rawLabel) {
      episodeTitle = rawLabel;
    } else {
      episodeTitle = String(number);
    }
    chapters.push({
      id: host.chapterId(sourceId, link.sid + "-" + link.nid),
      source: host.source,
      title: episodeTitle,
      currentEpisode: number,
      pageUrl: SITE + "/play/" + link.detailId + "-" + link.sid + "-" + link.nid + ".html",
      referer: SITE + "/",
      vip: false
    });
  }
  if (!drama.totalEpisode && chapters.length) {
    drama.totalEpisode = chapters.length;
  }
  return { drama: drama, chapters: chapters };
}

function chapterKey(chapter) {
  var id = chapter && chapter.id ? String(chapter.id) : "";
  var pos = id.lastIndexOf(":");
  return pos >= 0 ? id.slice(pos + 1) : id;
}

// Extract the player_aaaa JSON object from a play page (brace matching,
// string aware: values contain braces inside quoted strings).
function extractPlayerJson(html) {
  var start = html.indexOf("var player_aaaa=");
  if (start < 0) {
    return null;
  }
  var i = html.indexOf("{", start);
  if (i < 0) {
    return null;
  }
  var depth = 0;
  var inString = false;
  var escaped = false;
  for (var j = i; j < html.length; j++) {
    var ch = html[j];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === "\"") {
        inString = false;
      }
    } else {
      if (ch === "\"") {
        inString = true;
      } else if (ch === "{") {
        depth++;
      } else if (ch === "}") {
        depth--;
        if (depth === 0) {
          try {
            return JSON.parse(html.slice(i, j + 1));
          } catch (error) {
            return null;
          }
        }
      }
    }
  }
  return null;
}

function constValue(html, name) {
  var match = new RegExp("const " + name + "\\s*=\\s*\"([^\"]*)\"").exec(html);
  return match ? match[1] : "";
}

// execB from the artplayer page: AES-128-CBC, key/iv are the UTF-8 bytes
// of MD5(timestamp + salt) hex chars 16-31 / 0-15. The host AES helper
// does raw CBC (no padding removal), so PKCS7 is stripped here.
function execBDecrypt(cipherText, timestamp) {
  var md5hex = host.hexEncode(host.md5(host.utf8Encode(String(timestamp) + ARTPLAYER_SALT)));
  var key = host.utf8Encode(md5hex.substring(16));
  var iv = host.utf8Encode(md5hex.substring(0, 16));
  var raw = host.aesCbcDecrypt(key, iv, host.base64Decode(cipherText));
  var text = host.utf8Decode(raw);
  if (!text) {
    return "";
  }
  var pad = text.charCodeAt(text.length - 1);
  if (pad >= 1 && pad <= 16 && text.length > pad) {
    text = text.slice(0, text.length - pad);
  }
  return text;
}

function decodeDirectUrl(url, encrypt) {
  if (!url) {
    return "";
  }
  if (encrypt === 1) {
    try {
      return unescape(url);
    } catch (error) {
      return url;
    }
  }
  if (encrypt === 2) {
    try {
      return host.utf8Decode(host.base64Decode(url));
    } catch (error) {
      return url;
    }
  }
  if (encrypt === 3) {
    try {
      var ascii = host.utf8Decode(host.hexDecode(url));
      if (/^https?:\/\//.test(ascii)) {
        return ascii;
      }
      try {
        var nested = host.utf8Decode(host.base64Decode(ascii));
        if (/^https?:\/\//.test(nested)) {
          return nested;
        }
      } catch (error) {
        // fall through to the hex-decoded text
      }
      return ascii;
    } catch (error) {
      return url;
    }
  }
  return url;
}

// Probe a resolved stream URL before handing it to the player.
// Returns "ok" (playable), "dead" (403/404/HTML error page) or "unknown"
// (probe itself failed; caller should fail open). Some CDNs behind the
// smartplay API (douyinvod / toutiaovod) reject the libvio Referer with
// 403 but serve fine without one, and the API load-balances between
// CDNs per call, so the same title can work once and 403 the next time.
function probeStream(url, referer) {
  var headers = { "User-Agent": USER_AGENT, Range: "bytes=0-2047" };
  if (referer) {
    headers.Referer = referer;
  }
  var res;
  try {
    res = host.fetch({
      url: url,
      headers: headers,
      timeoutMs: 15000,
      limit: 65536,
      acceptStatus: [400, 403, 404, 410, 416, 429, 500, 502, 503]
    });
  } catch (error) {
    return "unknown";
  }
  if (!res || typeof res.status !== "number") {
    return "unknown";
  }
  if (res.status === 403 || res.status === 404 || res.status === 410) {
    return "dead";
  }
  if (res.status !== 200 && res.status !== 206) {
    return "unknown";
  }
  var body = String(res.body || "");
  var head = body.replace(/^\s+/, "").slice(0, 512);
  if (head.charAt(0) === "<") {
    return "dead";
  }
  if (/\.m3u8($|\?)/i.test(url) && body.indexOf("#EXTM3U") < 0) {
    return "dead";
  }
  return "ok";
}

// Verify a media object ({url, referer, variants?}) with probeStream.
// Tries the site Referer first, then no Referer; promotes a playable
// variant when the main URL is dead. Throws when every URL is dead so
// resolveMedia falls back to the next source line. Fails open (returns
// the media unchanged) when probes are inconclusive.
function verifyMedia(media) {
  var candidates = [{ url: media.url, referer: media.referer }];
  var variants = media.variants || [];
  for (var i = 0; i < variants.length; i++) {
    candidates.push({ url: variants[i].url, referer: variants[i].referer });
  }
  var sawDead = false;
  for (var c = 0; c < candidates.length; c++) {
    var cand = candidates[c];
    var first = probeStream(cand.url, cand.referer);
    if (first === "ok") {
      var out = { url: cand.url, referer: cand.referer };
      if (media.label) {
        out.label = media.label;
      }
      if (variants.length) {
        out.variants = variants;
      }
      return out;
    }
    if (first === "unknown") {
      return media;
    }
    sawDead = true;
    if (cand.referer) {
      var second = probeStream(cand.url, "");
      if (second === "ok") {
        var out2 = { url: cand.url, referer: "" };
        if (media.label) {
          out2.label = media.label;
        }
        if (variants.length) {
          out2.variants = variants;
        }
        return out2;
      }
      if (second === "unknown") {
        return media;
      }
    }
  }
  if (sawDead) {
    throw new Error("LIBVIO 该线路无法播放");
  }
  return media;
}

// Resolve one play page URL to a media object. Throws on failure so the
// caller can try the next source.
function resolvePlayUrl(playUrl) {
  var html = fetchHtml(playUrl);
  var player = extractPlayerJson(html);
  if (!player || !player.url) {
    throw new Error("LIBVIO 播放页没有返回播放地址");
  }
  var from = String(player.from || "");
  var encrypt = parseInt(player.encrypt, 10);
  if (isNaN(encrypt)) {
    encrypt = 3;
  }
  if (NETDISK_FROMS[from]) {
    throw new Error("LIBVIO 该线路为网盘下载，无法在应用内播放");
  }
  if (DIRECT_FROMS[from]) {
    var direct = decodeDirectUrl(String(player.url), encrypt);
    if (!/^https?:\/\//.test(direct)) {
      throw new Error("LIBVIO 直连线路没有返回有效地址");
    }
    return verifyMedia({ url: direct, referer: SITE + "/" });
  }
  if (!ARTPLAYER_FROMS[from] && encrypt !== 3) {
    throw new Error("LIBVIO 未知播放线路 " + from);
  }
  // Artplayer flow: the artplayer page renders the smartplay credentials
  // (vkey / code / timestamp) for this exact hex URL.
  var artUrl = SITE + "/static/player/artplayer/?url=" + encodeURIComponent(String(player.url));
  var artHtml = fetchHtml(artUrl, playUrl);
  var vkey = constValue(artHtml, "playPageUrl");
  var code = constValue(artHtml, "secretKeySeed");
  var timestamp = constValue(artHtml, "timestamp");
  if (!vkey || !timestamp) {
    throw new Error("LIBVIO 播放源未返回播放密钥");
  }
  var t = Math.floor(Date.now() / 1000);
  var signature = host.hexEncode(host.md5(host.utf8Encode(String(t))));
  var params = JSON.stringify({ vkey: vkey, code: code, t: t, signature: signature });
  var apiRes = fetchJson(SMARTPLAY_API, artUrl, params, { Origin: SITE });
  var data;
  try {
    data = JSON.parse(apiRes.body);
  } catch (error) {
    throw new Error("LIBVIO 播放接口返回了异常内容");
  }
  if (!data || data.code !== 200 || !data.url) {
    throw new Error("LIBVIO 播放接口：" + (data && data.msg ? data.msg : "未返回播放地址"));
  }
  var decrypted = "";
  try {
    decrypted = execBDecrypt(String(data.url), timestamp);
  } catch (error) {
    decrypted = "";
  }
  if (!/^https?:\/\//.test(decrypted)) {
    if (/^https?:\/\//.test(String(data.url))) {
      decrypted = String(data.url);
    } else {
      throw new Error("LIBVIO 播放地址解密失败");
    }
  }
  if (decrypted.indexOf("119.91.61.181") >= 0) {
    throw new Error("LIBVIO 该线路需 DP 播放器，暂不支持");
  }
  var label = "";
  var mainUrl = decrypted;
  if (decrypted.indexOf("/T/") >= 0) {
    var tParts = decrypted.split("/T/");
    mainUrl = tParts[0];
    // The second part is a subtitle URL; jsMedia has no subtitle field,
    // so it is dropped here.
  }
  var variants = null;
  if (mainUrl.indexOf("/fallbackurl/") >= 0) {
    var parts = mainUrl.split("/fallbackurl/");
    mainUrl = parts[0];
    variants = [];
    for (var i = 0; i < parts.length; i++) {
      if (!/^https?:\/\//.test(parts[i])) {
        continue;
      }
      variants.push({ url: parts[i], label: i === 0 ? "HD" : "HD" + (i + 1), referer: SITE + "/" });
    }
    if (!variants.length) {
      variants = null;
    }
  }
  var result = { url: mainUrl, referer: SITE + "/" };
  if (label) {
    result.label = label;
  }
  if (variants) {
    result.variants = variants;
  }
  return verifyMedia(result);
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var playUrl = chapter.pageUrl || "";
  var key = chapterKey(chapter);
  if (!playUrl && key) {
    // chapter.id is "libvio:<sourceId>:<sid>-<nid>".
    var idParts = String(chapter.id || "").split(":");
    if (idParts.length >= 3) {
      playUrl = SITE + "/play/" + idParts[1] + "-" + key + ".html";
    }
  }
  if (!playUrl) {
    throw new Error("LIBVIO 这一集缺少播放页地址");
  }
  var lastError = null;
  try {
    return resolvePlayUrl(playUrl);
  } catch (error) {
    lastError = error;
  }
  // Fallback: same episode on the other sources. The detail page lists
  // every source's link for this episode number; try them in page order.
  var playMatch = /\/play\/(\d+)-(\d+)-(\d+)\.html/.exec(playUrl);
  if (!playMatch) {
    throw lastError;
  }
  var detailId = playMatch[1];
  var targetNid = playMatch[3];
  var detailHtml = "";
  try {
    detailHtml = fetchHtml(SITE + "/detail/" + detailId + ".html");
  } catch (error) {
    throw lastError;
  }
  var blocks = playlistBlocks(detailHtml);
  for (var b = 0; b < blocks.length; b++) {
    if (blocks[b].netdisk) {
      continue;
    }
    for (var i = 0; i < blocks[b].links.length; i++) {
      var link = blocks[b].links[i];
      if (link.nid !== targetNid || link.sid === playMatch[2]) {
        continue;
      }
      try {
        return resolvePlayUrl(SITE + "/play/" + link.detailId + "-" + link.sid + "-" + link.nid + ".html");
      } catch (error) {
        lastError = error;
      }
    }
  }
  throw lastError;
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  filters: filters,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia
};

// —— Extended API (1.0.82): suggestions / recommendations / cover /
// metadata. Everything above is untouched; these only run when the
// app calls the new functions. catalogState is pointless here
// (stateless scraping, nothing user-specific to persist) and the
// catalog stays paged, so neither capability is declared.
//
// Suggestions note: the MacCMS native typeahead
// (/index.php/ajax/suggest?mid=1&wd=…) was re-probed on 2026-11-28
// and returned Cloudflare 522 on every attempt (www and bare
// domain), and the homepage ships no suggest JS at all (plain POST
// search form), so suggestions are derived from page-1 search
// titles instead: cache-first (5-minute per-query memo), short
// fetch timeout, and fail-soft [] on any error — never throws.

function extStr(value) {
  return value === undefined || value === null ? "" : String(value);
}

function extIsRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

// The app host cache stores strings only (cacheSet keeps
// value.String()), so cached values are JSON strings, parsed back
// on read. Both wrappers swallow host errors.
function extCacheGet(key) {
  try {
    return host.cacheGet(key);
  } catch (error) {
    return null;
  }
}

function extCacheSet(key, value, ttl) {
  try {
    host.cacheSet(key, value, ttl);
  } catch (error) {}
}

function extSourceIdOf(drama, id) {
  var sid = extStr(id);
  if (!sid && extIsRecord(drama)) {
    sid = extStr(drama.sourceId);
  }
  if (!sid && extIsRecord(drama)) {
    var full = extStr(drama.id);
    var prefix = host.source + ":";
    if (full.indexOf(prefix) === 0) {
      sid = full.slice(prefix.length);
    }
  }
  return sid;
}

function suggestions(query) {
  var q = extStr(query).trim();
  if (!q) {
    return [];
  }
  try {
    var memoKey = "suggest:" + q;
    var memo = extCacheGet(memoKey);
    if (typeof memo === "string" && memo) {
      try {
        var parsed = JSON.parse(memo);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch (error) {}
    }
    var out = [];
    var seen = {};
    try {
      var res = host.fetch({
        url: SITE + "/search/" + encodeURIComponent(q) + "-------------.html",
        headers: { Referer: SITE + "/", "User-Agent": USER_AGENT },
        timeoutMs: 10000,
        limit: 6 * 1024 * 1024,
        acceptStatus: [400, 403, 404, 500, 522, 524]
      });
      var items = cardsFromHtml(String(res.body || ""), "");
      for (var i = 0; i < items.length && out.length < 10; i++) {
        var title = extStr(items[i] && items[i].title).trim();
        if (title && title !== q && !seen[title]) {
          seen[title] = true;
          out.push(title);
        }
      }
    } catch (error) {}
    extCacheSet(memoKey, JSON.stringify(out), 5 * 60 * 1000);
    return out;
  } catch (error) {
    return [];
  }
}

// Quick call (5 s app timeout): no network, never throws. Any genre
// is accepted; recommendations() maps unknown genres to 电影.
function validRecommendation(genre, cursor) {
  return true;
}

function recommendationCategory(genre) {
  var g = extStr(genre).trim();
  if (validCategory(g)) {
    return g;
  }
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].name === g) {
      return CATEGORIES[i].id;
    }
  }
  return "1";
}

// Genre is a category id (or name); cursor is the next page number.
// Backed by catalogPage with sort=hits (most-viewed first).
function recommendations(genre, cursor, seen) {
  var page = 1;
  if (typeof cursor === "number" && cursor > 0) {
    page = Math.floor(cursor);
  } else if (extIsRecord(cursor) && typeof cursor.page === "number" && cursor.page > 0) {
    page = Math.floor(cursor.page);
  }
  var exclude = {};
  if (Array.isArray(seen)) {
    for (var i = 0; i < seen.length; i++) {
      exclude[extStr(seen[i])] = true;
    }
  } else if (extIsRecord(seen)) {
    for (var key in seen) {
      if (Object.prototype.hasOwnProperty.call(seen, key)) {
        exclude[key] = true;
        if (typeof seen[key] === "string") {
          exclude[seen[key]] = true;
        }
      }
    }
  }
  var result = catalogPage(page, recommendationCategory(genre), { sort: "hits" });
  var items = [];
  var rows = result && Array.isArray(result.items) ? result.items : [];
  for (var j = 0; j < rows.length; j++) {
    if (!exclude[rows[j].id] && !exclude[rows[j].sourceId]) {
      items.push(rows[j]);
    }
  }
  return { items: items, cursor: page + 1, hasMore: !!(result && result.hasMore) };
}

function coverAddress(drama, id) {
  if (extIsRecord(drama) && extStr(drama.cover)) {
    return extStr(drama.cover);
  }
  var sid = extSourceIdOf(drama, id);
  if (!/^\d+$/.test(sid)) {
    throw new Error("LIBVIO 條目 ID 無效");
  }
  var html = fetchHtml(SITE + "/detail/" + sid + ".html");
  var cover = extract("<div class=\"stui-content__thumb\">[\\s\\S]{0,600}?data-original=\"([^\"]+)\"", html) ||
    extract("data-original=\"([^\"]+)\"", html);
  return cover || "";
}

// Quick call (5 s app timeout): no network. The app passes a
// LibraryDrama, whose synopsis field is `description` (detail()
// fills it from `intro` via NativeNormalize) — key on that, plus
// tags, the two fields list cards lack and detail() provides.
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
    if (!/^\d+$/.test(sid)) {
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

module.exports.suggestions = suggestions;
module.exports.validRecommendation = validRecommendation;
module.exports.recommendations = recommendations;
module.exports.coverAddress = coverAddress;
module.exports.needsExtraMetadata = needsExtraMetadata;
module.exports.extraMetadata = extraMetadata;
