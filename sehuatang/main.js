"use strict";

var BASE = "https://www.sehuatang.org";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var CHANNEL = "98堂";
var CF_CHALLENGE_MSG = "CF_CHALLENGE：98堂需要人机验证（Cloudflare），请在 App 内用浏览器完成验证后重试";

var CATEGORIES = [
  { id: "109", name: "中文字幕" },
  { id: "41", name: "国产自拍" },
  { id: "42", name: "日韩无码" },
  { id: "43", name: "日韩有码" },
  { id: "44", name: "欧美风情" },
  { id: "45", name: "卡通动漫" },
  { id: "46", name: "剧情三级" }
];

var CAT_MAP = {};
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CAT_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
}

function str(v) {
  return v === null || v === undefined ? "" : String(v);
}

function decodeHtml(text) {
  return str(text)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#0?39;|&#x0*27;/gi, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function stripTags(text) {
  return decodeHtml(str(text).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function pageOf(page) {
  var n = Number(page);
  return isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function isCfChallenge(status, body) {
  var b = str(body).slice(0, 8192).toLowerCase();
  if (status === 403 || status === 503) {
    if (!b || b.indexOf("just a moment") >= 0 || b.indexOf("cf-chl") >= 0 || b.indexOf("cf-turnstile") >= 0 || b.indexOf("cloudflare") >= 0) {
      return true;
    }
  }
  return b.indexOf("just a moment") >= 0 ||
    b.indexOf("attention required") >= 0 ||
    b.indexOf("cf-chl") >= 0 ||
    b.indexOf("cf-turnstile") >= 0 ||
    b.indexOf("challenge-platform") >= 0;
}

function extractSafeId(body) {
  var m = /var\s+safeid\s*=\s*['"]([A-Za-z0-9_-]{6,64})['"]/.exec(str(body));
  return m ? m[1] : "";
}

var memAuth = null;

function hasAuthCookie(cookieStr) {
  return /(?:^|;\s*)[a-zA-Z0-9_]*auth=[^;\s]+/i.test(str(cookieStr));
}

function getSavedAuth() {
  if (memAuth && typeof memAuth === "object") return memAuth;
  try {
    if (typeof host.loadState === "function") {
      var raw = str(host.loadState("auth")).trim();
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          memAuth = {
            cookie: str(parsed.cookie).trim(),
            userAgent: str(parsed.userAgent).trim()
          };
          return memAuth;
        }
      }
    }
  } catch (e) {}
  return { cookie: "", userAgent: "" };
}

function saveAuth(cookie, userAgent) {
  var next = {
    cookie: str(cookie).trim(),
    userAgent: str(userAgent).trim()
  };
  memAuth = next;
  try {
    if (typeof host.saveState === "function") {
      host.saveState("auth", next.cookie ? JSON.stringify(next) : "");
    }
  } catch (e) {}
  return next;
}

function mergeCookieHeader(baseCookie, safeVal) {
  var parts = [];
  var hasSafe = false;
  if (baseCookie) {
    baseCookie.split(";").forEach(function (seg) {
      var s = seg.trim();
      if (!s) return;
      if (s.indexOf("_safe=") === 0) {
        hasSafe = true;
        parts.push(safeVal ? ("_safe=" + safeVal) : s);
      } else {
        parts.push(s);
      }
    });
  }
  if (safeVal && !hasSafe) parts.push("_safe=" + safeVal);
  return parts.join("; ");
}

function getSafeCookie() {
  try {
    return str(host.cacheGet("sht_safe_cookie"));
  } catch (e) {
    return "";
  }
}

function setSafeCookie(val) {
  try {
    if (val) host.cacheSet("sht_safe_cookie", val, 12 * 3600 * 1000);
  } catch (e) {}
}

function fetchRaw(path, referer, extraHeaders, skipAuth) {
  var url = /^https?:\/\//i.test(path) ? path : (BASE + path);
  var safe = getSafeCookie();
  var auth = skipAuth ? { cookie: "", userAgent: "" } : getSavedAuth();
  var reqUA = auth.userAgent || UA;
  function doReq(cookieVal) {
    var headers = {
      "User-Agent": reqUA,
      "Referer": referer || (BASE + "/"),
      "Accept": "text/html,application/xhtml+xml,application/json,*/*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9,zh-TW;q=0.8"
    };
    var mergedCookie = mergeCookieHeader(auth.cookie, cookieVal);
    if (mergedCookie) headers["Cookie"] = mergedCookie;
    if (extraHeaders) {
      for (var k in extraHeaders) {
        if (Object.prototype.hasOwnProperty.call(extraHeaders, k)) headers[k] = extraHeaders[k];
      }
    }
    var resp = host.fetch({
      url: url,
      headers: headers,
      followRedirects: true,
      anyStatus: true,
      timeoutMs: 20000,
      limit: 6 * 1024 * 1024
    });
    var body = resp && resp.body;
    if (typeof body !== "string") body = host.utf8Decode(body);
    return { status: (resp && resp.status) || 0, body: str(body), url: (resp && resp.url) || url };
  }

  var res = doReq(safe);
  if (isCfChallenge(res.status, res.body)) {
    throw new Error(CF_CHALLENGE_MSG);
  }
  var newSafe = extractSafeId(res.body);
  if (newSafe) {
    setSafeCookie(newSafe);
    res = doReq(newSafe);
    if (isCfChallenge(res.status, res.body)) {
      throw new Error(CF_CHALLENGE_MSG);
    }
    if (extractSafeId(res.body)) {
      throw new Error("98堂安全验证未通过，请稍后重试");
    }
  }
  if (res.status < 200 || res.status >= 300 || !res.body) {
    throw new Error("98堂请求失败（HTTP " + res.status + "）");
  }
  return res;
}

function badgesFromTitle(title, catName) {
  var t = str(title) + " " + str(catName);
  var out = [];
  var rules = [
    [/LTX模型破解|\bLTX\b/i, "LTX"],
    [/中文字幕/, "中文字幕"],
    [/无码|無碼/, "无码"],
    [/有码|有碼/, "有码"],
    [/高清|HD/i, "高清"],
    [/破解/, "破解"],
    [/国产|自拍/, "国产"]
  ];
  for (var i = 0; i < rules.length && out.length < 4; i++) {
    if (rules[i][0].test(t) && out.indexOf(rules[i][1]) < 0) out.push(rules[i][1]);
  }
  return out;
}

function tagsFromTitle(title, catName) {
  var tags = [];
  if (catName) tags.push(catName);
  var bRe = /\[([^\[\]]{2,16})\]/g;
  var bm;
  while ((bm = bRe.exec(str(title))) !== null && tags.length < 8) {
    var tag = stripTags(bm[1]);
    if (tag && tags.indexOf(tag) < 0) tags.push(tag);
  }
  var codeM = /\b([A-Z]{2,8}-\d{2,6})\b/.exec(str(title));
  if (codeM && tags.indexOf(codeM[1]) < 0) tags.push(codeM[1]);
  return tags;
}

function absUrl(u) {
  var clean = decodeHtml(u);
  if (!clean) return "";
  if (clean.indexOf("//") === 0) return "https:" + clean;
  if (/^https?:\/\//i.test(clean)) return clean;
  return BASE + (clean.charAt(0) === "/" ? clean : "/" + clean);
}

function extractCardCover(htmlChunk) {
  var re = /<img[^>]+(?:data-src|data-original|file|src)=["']([^"']+)["']/gi;
  var m;
  while ((m = re.exec(str(htmlChunk))) !== null) {
    var src = str(m[1]).trim();
    if (!src || /static\/image\/|common\/none\.gif/i.test(src)) continue;
    return absUrl(src);
  }
  return "";
}

function isDurationOnly(text) {
  return /^\d{1,2}:\d{2}(?::\d{2})?$/.test(str(text).trim());
}

function parseWaterfallCards(html, catName) {
  var items = [];
  var seen = {};
  var wfIdx = str(html).indexOf('id="waterfall"');
  var section = wfIdx >= 0 ? str(html).slice(wfIdx) : str(html);
  var blocks = section.split(/<li\b[^>]*>/i);
  for (var i = 1; i < blocks.length; i++) {
    var chunk = blocks[i].slice(0, 2500);
    var endLi = chunk.indexOf("</li>");
    if (endLi > 0) chunk = chunk.slice(0, endLi);

    var idM = /href="[^"]*?thread-(\d+)-\d+-\d+\.html"/i.exec(chunk);
    if (!idM) continue;
    var tid = idM[1];
    if (seen[tid]) continue;
    seen[tid] = true;

    var cover = extractCardCover(chunk);

    var titleM = /<h3[^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i.exec(chunk) ||
      /title="([^"]+)"/i.exec(chunk) ||
      /alt="([^"]+)"/i.exec(chunk);
    var title = titleM ? stripTags(titleM[1]) : "";
    if (!title) continue;

    var durM = /class="v-time[^"]*"[^>]*>([^<]+)</i.exec(chunk);
    var duration = durM ? stripTags(durM[1]) : "";

    var dateM = /<span[^>]+title="(\d{4}-\d{2}-\d{2})"/i.exec(chunk);
    var onlineDate = dateM ? dateM[1] : "";

    var tags = tagsFromTitle(title, catName);
    var badges = badgesFromTitle(title, catName);
    var item = {
      id: host.dramaId(tid),
      source: host.source,
      sourceId: tid,
      title: title,
      name: title,
      desc: "",
      intro: "",
      cover: cover,
      coverUrl: cover,
      categoryName: catName || "",
      remark: duration,
      onlineDate: onlineDate,
      tags: tags,
      totalEpisode: 1,
      episodeCount: 1
    };
    if (badges.length > 0) item.badges = badges;
    items.push(item);
  }
  if (items.length > 0) return items;

  // 後備：Discuz 標準列表模式 (<tbody id="normalthread_...">)
  var tbodyBlocks = str(html).split(/<tbody[^>]+id="normalthread_\d+"[^>]*>/i);
  for (var j = 1; j < tbodyBlocks.length; j++) {
    var row = tbodyBlocks[j].slice(0, 3000);
    var endTb = row.indexOf("</tbody>");
    if (endTb > 0) row = row.slice(0, endTb);

    var rIdM = /href="[^"]*?(?:thread-(\d+)-\d+-\d+\.html|mod=viewthread[^"]*?[?&](?:amp;)?tid=(\d+))"/i.exec(row);
    if (!rIdM) continue;
    var rTid = rIdM[1] || rIdM[2];
    if (!rTid || seen[rTid]) continue;

    var rTitleM = /class="s\s+xst"[^>]*>([\s\S]*?)<\/a>/i.exec(row) ||
      /<a[^>]+href="[^"]*?(?:thread-\d+-\d+-\d+\.html|mod=viewthread[^"]*?tid=\d+)[^"]*"[^>]*>([\s\S]*?)<\/a>/i.exec(row);
    var rTitle = rTitleM ? stripTags(rTitleM[1]) : "";
    if (!rTitle || rTitle.length < 2) continue;
    seen[rTid] = true;

    var rCover = extractCardCover(row);
    var rDateM = /<span[^>]+title="(\d{4}-\d{2}-\d{2})"/i.exec(row);
    var rOnlineDate = rDateM ? rDateM[1] : "";
    var rTags = tagsFromTitle(rTitle, catName);
    var rBadges = badgesFromTitle(rTitle, catName);
    var rItem = {
      id: host.dramaId(rTid),
      source: host.source,
      sourceId: rTid,
      title: rTitle,
      name: rTitle,
      desc: "",
      intro: "",
      cover: rCover,
      coverUrl: rCover,
      categoryName: catName || "",
      remark: "",
      onlineDate: rOnlineDate,
      tags: rTags,
      totalEpisode: 1,
      episodeCount: 1
    };
    if (rBadges.length > 0) rItem.badges = rBadges;
    items.push(rItem);
  }
  if (items.length > 0) return items;

  // 通用後備：從 threadlist / ct 區域提取所有帖子連結
  var tlIdx = str(html).indexOf('id="threadlist"');
  if (tlIdx < 0) tlIdx = str(html).indexOf('id="ct"');
  var area = tlIdx >= 0 ? str(html).slice(tlIdx) : str(html);
  var linkRe = /<a[^>]+href="([^"]*?(?:thread-(\d+)-\d+-\d+\.html|mod=viewthread[^"]*?[?&](?:amp;)?tid=(\d+))[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
  var lm;
  while ((lm = linkRe.exec(area)) !== null) {
    var lTid = lm[2] || lm[3];
    if (!lTid || seen[lTid]) continue;
    var lHref = lm[1];
    if (/goto=lastpost|page=[2-9]/i.test(lHref)) continue;
    var ltM = /title="([^"]{3,})"/i.exec(lm[0]);
    var innerTxt = stripTags(lm[4]);
    var lTitle = (ltM && !isDurationOnly(stripTags(ltM[1]))) ? stripTags(ltM[1]) : innerTxt;
    if (!lTitle || lTitle.length < 3 || isDurationOnly(lTitle) || /^(?:\d+|下一页|上一页|返回|查看|回复|New|Hot|置顶)$/i.test(lTitle)) continue;
    seen[lTid] = true;

    var ctxStart = Math.max(0, lm.index - 600);
    var ctxEnd = Math.min(area.length, lm.index + lm[0].length + 600);
    var ctxHtml = area.slice(ctxStart, ctxEnd);

    var lCover = extractCardCover(lm[0]) || extractCardCover(ctxHtml);
    var lDurM = /class="v-time[^"]*"[^>]*>([^<]+)</i.exec(ctxHtml);
    var lDur = lDurM ? stripTags(lDurM[1]) : "";
    var lDateM = /<span[^>]+title="(\d{4}-\d{2}-\d{2})"/i.exec(ctxHtml);
    var lDate = lDateM ? lDateM[1] : "";

    var lTags = tagsFromTitle(lTitle, catName);
    var lBadges = badgesFromTitle(lTitle, catName);
    var lItem = {
      id: host.dramaId(lTid),
      source: host.source,
      sourceId: lTid,
      title: lTitle,
      name: lTitle,
      desc: "",
      intro: "",
      cover: lCover,
      coverUrl: lCover,
      categoryName: catName || "",
      remark: lDur,
      onlineDate: lDate,
      tags: lTags,
      totalEpisode: 1,
      episodeCount: 1
    };
    if (lBadges.length > 0) lItem.badges = lBadges;
    items.push(lItem);
  }
  return items;
}

function parseSearchCards(html) {
  var items = [];
  var seen = {};
  var re = /<a[^>]+href="[^"]*?(?:thread-(\d+)-\d+-\d+\.html|mod=viewthread[^"]*?[?&](?:amp;)?tid=(\d+))"[^>]*>([\s\S]*?)<\/a>/gi;
  var m;
  while ((m = re.exec(str(html))) !== null) {
    var tid = m[1] || m[2];
    if (!tid || seen[tid]) continue;
    var title = stripTags(m[3]);
    if (!title || title.length < 4 || isDurationOnly(title) || /^(?:下一页|上一页|返回|查看|回复)/.test(title)) continue;
    seen[tid] = true;
    var item = {
      id: host.dramaId(tid),
      source: host.source,
      sourceId: tid,
      title: title,
      name: title,
      desc: "",
      intro: "",
      cover: "",
      coverUrl: "",
      categoryName: "搜索",
      remark: "",
      tags: tagsFromTitle(title, ""),
      totalEpisode: 1,
      episodeCount: 1
    };
    var badges = badgesFromTitle(title, "");
    if (badges.length > 0) item.badges = badges;
    items.push(item);
  }
  return items;
}

function hasNextPage(html, current) {
  var totalM = /共\s*(\d+)\s*页/.exec(str(html));
  if (totalM) {
    return current < parseInt(totalM[1], 10);
  }
  return str(html).indexOf('class="nxt"') >= 0;
}

function validCategory(category) {
  var c = str(category).trim();
  if (!c || c === "all" || c === "latest" || c === "全部") return true;
  if (CAT_MAP[c]) return true;
  return c.indexOf("tag:") === 0 && c.length > 4;
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function catalogPage(page, category) {
  var current = pageOf(page);
  var catKey = str(category).trim();
  if (catKey.indexOf("tag:") === 0) {
    return search(current, catKey.slice(4).trim());
  }
  if (!catKey || catKey === "all" || catKey === "latest" || catKey === "全部") {
    catKey = "109";
  }
  var cat = CAT_MAP[catKey];
  if (!cat) throw new Error("98堂没有该分类: " + catKey);

  var path = "/forum-" + cat.id + "-" + current + ".html";
  var cacheKey = "cat:" + cat.id + ":" + current;
  var html = "";
  try { html = str(host.cacheGet(cacheKey)); } catch (e) {}
  if (!html) {
    html = fetchRaw(path, BASE + "/forum.php?gid=40").body;
    try { host.cacheSet(cacheKey, html, 120 * 1000); } catch (e) {}
  }
  var items = parseWaterfallCards(html, cat.name);
  if (items.length === 0 && getSavedAuth().cookie) {
    try {
      var guestHtml = fetchRaw(path, BASE + "/forum.php?gid=40", null, true).body;
      var guestItems = parseWaterfallCards(guestHtml, cat.name);
      if (guestItems.length > 0) {
        html = guestHtml;
        items = guestItems;
        try { host.cacheSet(cacheKey, html, 120 * 1000); } catch (e) {}
      }
    } catch (e) {}
  }
  if (items.length === 0) {
    var msgM = /id="messagetext"[^>]*>([\s\S]*?)<\/div>/i.exec(html);
    var msgTxt = msgM ? stripTags(msgM[1]).slice(0, 80) : "";
    var titleM = /<title>([\s\S]*?)<\/title>/i.exec(html);
    var titleTxt = titleM ? stripTags(titleM[1]).slice(0, 60) : "";
    var bodyTxt = stripTags(html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")).slice(0, 100);
    throw new Error("98堂未解析到影片（" + (msgTxt || titleTxt || bodyTxt || ("len=" + html.length)) + "）");
  }
  return {
    items: items,
    hasMore: items.length > 0 && hasNextPage(html, current)
  };
}

function search(page, query) {
  var current = pageOf(page);
  var q = stripTags(query);
  if (!q) return { items: [], hasMore: false };

  // 先嘗試站內搜尋；只有確實解析出結果時才直接返回，否則備援掃描版塊標題（支援點選 Tag）
  try {
    var sPath = "/search.php?mod=forum&srchtxt=" + encodeURIComponent(q) + "&searchsubmit=yes&page=" + current;
    var res = fetchRaw(sPath, BASE + "/forum.php");
    if (res.body.indexOf("抱歉，本站点禁止游客搜索") < 0 && res.body.indexOf("searchid") >= 0) {
      var sItems = parseSearchCards(res.body);
      if (sItems.length > 0) {
        return { items: sItems, hasMore: hasNextPage(res.body, current) };
      }
    }
  } catch (e) {
    if (str(e && e.message).indexOf("CF_CHALLENGE") >= 0) throw e;
  }

  if (current > 20) return { items: [], hasMore: false };
  var qLower = q.toLowerCase();
  var matched = [], seen = {};
  var anyHasMore = false;
  var scanIds = ["109", "41", "42", "43", "44", "45", "46"];
  for (var i = 0; i < scanIds.length; i++) {
    try {
      var listRes = catalogPage(current, scanIds[i]);
      if (listRes && listRes.hasMore) anyHasMore = true;
      (listRes.items || []).forEach(function (it) {
        var hay = (str(it.title) + " " + str(it.categoryName) + " " + (it.tags || []).join(" ")).toLowerCase();
        if (!seen[it.sourceId] && hay.indexOf(qLower) >= 0) {
          seen[it.sourceId] = true;
          matched.push(it);
        }
      });
    } catch (e) {}
  }
  return { items: matched, hasMore: anyHasMore && current < 20 };
}

function normalizeTid(sourceId) {
  var s = str(sourceId).trim();
  var pre = host.source + ":";
  if (s.indexOf(pre) === 0) s = s.slice(pre.length).trim();
  var tm = /thread-(\d+)-/.exec(s);
  if (tm) s = tm[1];
  return s;
}

function detail(sourceId) {
  var tid = normalizeTid(sourceId);
  if (!/^\d+$/.test(tid)) throw new Error("98堂帖子 ID 无效");

  var cacheKey = "detail:" + tid;
  try {
    var cached = host.cacheGet(cacheKey);
    if (cached && cached.drama && Array.isArray(cached.chapters) && cached.chapters.length > 0) {
      return cached;
    }
  } catch (e) {}

  var detailPath = "/thread-" + tid + "-1-1.html";
  var pageUrl = BASE + detailPath;
  var html = fetchRaw(detailPath, BASE + "/forum-109-1.html").body;

  var subjM = /id="thread_subject"[^>]*>([\s\S]*?)<\/span>/i.exec(html) ||
    /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  var title = subjM ? stripTags(subjM[1]) : "";
  if (!title) {
    var tm = /<title>([\s\S]*?)<\/title>/i.exec(html);
    title = tm ? stripTags(tm[1]).split(" - ")[0].trim() : "";
  }
  if (!title) throw new Error("98堂找不到该帖子标题");

  var catM = /forum-(\d+)-\d+\.html"[^>]*>([^<]+)<\/a>\s*<em>&rsaquo;<\/em>/i.exec(html);
  var catName = catM ? stripTags(catM[2]) : "";

  var dateM = /发表于\s*(\d{4}-\d{2}-\d{2})/.exec(html);
  var onlineDate = dateM ? dateM[1] : "";

  var postIdx = html.indexOf('id="postmessage_');
  var postHtml = postIdx >= 0 ? html.slice(postIdx, postIdx + 24000) : html;
  var pid = "", vid = "", directUrl = "";

  var vM = /id=["']v-loading["']([^>]*)>/i.exec(postHtml) || /<[^>]*data-vid=["'][^"']+["'][^>]*>/i.exec(postHtml);
  if (vM) {
    var attrs = vM[1] !== undefined ? vM[1] : vM[0];
    var pm = /data-pid=["']([^"']+)["']/i.exec(attrs);
    var vm = /data-vid=["']([^"']+)["']/i.exec(attrs);
    if (pm) pid = pm[1];
    if (vm) vid = vm[1];
  }
  if (!pid) {
    var postIdM = /id="postmessage_(\d+)"/i.exec(postHtml) || /id="pid(\d+)"/i.exec(html);
    if (postIdM) pid = postIdM[1];
  }

  if (!vid) {
    var m3u8M = /https?:\/\/[^\s"'<>\\]+\.(?:m3u8|mp4)(?:\?[^\s"'<>\\]*)?/i.exec(postHtml.replace(/\\\//g, "/"));
    if (m3u8M) directUrl = decodeHtml(m3u8M[0]);
  }
  if (!vid && !directUrl) {
    var srcM = /<(?:video|source)[^>]+src=["']([^"']+)["']/i.exec(postHtml);
    if (srcM) directUrl = absUrl(srcM[1]);
  }
  if (!vid && !directUrl) {
    var ifrRe = /<iframe[^>]+src=["']([^"']+)["']/gi, im;
    while ((im = ifrRe.exec(postHtml)) !== null) {
      var u = absUrl(im[1]);
      if (u && !/cdn-cgi|challenge-platform|google|doubleclick/i.test(u)) {
        directUrl = u;
        break;
      }
    }
  }
  if ((!pid || !vid) && !directUrl) {
    throw new Error("98堂该帖子暂未包含可播放视频（或需登录查看）");
  }

  var coverM = /<meta\s+property="og:image"\s+content="([^"]+)"/i.exec(html);
  var cover = coverM ? absUrl(coverM[1]) : "";
  var tags = tagsFromTitle(title, catName);
  var badges = badgesFromTitle(title, catName);

  var drama = {
    id: host.dramaId(tid),
    source: host.source,
    sourceId: tid,
    title: title,
    name: title,
    desc: title,
    intro: title,
    cover: cover,
    coverUrl: cover,
    channelName: CHANNEL,
    categoryName: catName,
    onlineDate: onlineDate,
    tags: tags,
    totalEpisode: 1,
    episodeCount: 1
  };
  if (badges.length > 0) drama.badges = badges;

  var playRef = directUrl ? directUrl : (
    "sht://play?tid=" + encodeURIComponent(tid) +
    "&pid=" + encodeURIComponent(pid) +
    "&vid=" + encodeURIComponent(vid)
  );
  var chapters = [{
    id: host.chapterId(tid, "1"),
    source: host.source,
    title: "正片",
    name: "正片",
    currentEpisode: 1,
    videoUrl: playRef,
    pageUrl: pageUrl,
    referer: pageUrl
  }];

  var out = { drama: drama, chapters: chapters };
  try { host.cacheSet(cacheKey, out, 5 * 60 * 1000); } catch (e) {}
  return out;
}

function resolveMedia(task) {
  var ch = (task && task.chapter) || {};
  var ref = str(ch.videoUrl || ch.video_url).trim();
  var pageUrl = str(ch.pageUrl || (BASE + "/"));
  if (!ref) throw new Error("98堂播放参数无效，请刷新详情页");

  if (/^https?:\/\//i.test(ref)) {
    var finalMediaUrl = ref;
    if (!/\.(?:m3u8|mp4)(?:\?|$)/i.test(ref)) {
      try {
        var ifrHtml = fetchRaw(ref, pageUrl).body.replace(/\\\//g, "/");
        var mm = /https?:\/\/[^\s"'<>\\]+\.(?:m3u8|mp4)(?:\?[^\s"'<>\\]*)?/i.exec(ifrHtml);
        if (mm) finalMediaUrl = decodeHtml(mm[0]);
      } catch (e) {}
    }
    return host.prepareWebMedia({ url: finalMediaUrl, referer: pageUrl, userAgent: UA }, CHANNEL);
  }

  var tidM = /[?&]tid=([^&]+)/.exec(ref);
  var pidM = /[?&]pid=([^&]+)/.exec(ref);
  var vidM = /[?&]vid=([^&]+)/.exec(ref);
  if (!tidM || !pidM || !vidM) {
    throw new Error("98堂视频参数缺失");
  }
  var tid = decodeURIComponent(tidM[1]);
  var pid = decodeURIComponent(pidM[1]);
  var vid = decodeURIComponent(vidM[1]);

  var cacheKey = "play:" + tid + ":" + pid + ":" + vid;
  var playUrl = "";
  try { playUrl = str(host.cacheGet(cacheKey)); } catch (e) {}

  if (!playUrl) {
    var apiPath = "/play.php?tid=" + encodeURIComponent(tid) +
      "&pid=" + encodeURIComponent(pid) +
      "&vid=" + encodeURIComponent(vid) +
      "&rand=" + Math.random();
    var res = fetchRaw(apiPath, pageUrl, {
      "Accept": "application/json, text/javascript, */*; q=0.01",
      "X-Requested-With": "XMLHttpRequest"
    });
    var rawBody = str(res.body).replace(/^\uFEFF/, "").trim();
    var body = rawBody.replace(/^\/\*\*\/\s*/, "").trim();
    var jsonpM = /^[a-zA-Z0-9_$.]+\(([\s\S]*)\);?$/.exec(body);
    if (jsonpM) body = jsonpM[1].trim();
    var data = null;
    try {
      data = JSON.parse(body);
    } catch (e1) {
      var firstB = body.indexOf("{");
      var lastB = body.lastIndexOf("}");
      if (firstB >= 0 && lastB > firstB) {
        try {
          data = JSON.parse(body.slice(firstB, lastB + 1));
        } catch (e2) {}
      }
    }
    if (data) {
      playUrl = str((data.data && data.data.flvurl) || data.flvurl || (data.data && data.data.url) || data.url).trim();
      if (!playUrl) {
        var msg = stripTags(data && data.msg) || "98堂暂未获取到播放地址";
        if (/登录|登入|游客|遊客|login/i.test(msg)) {
          var loginErr = new Error(msg);
          loginErr.loginRequired = true;
          throw loginErr;
        }
        throw new Error(msg);
      }
    } else {
      var directM = /https?:\/\/[^\s"'<>\\]+\.(?:m3u8|mp4)(?:\?[^\s"'<>\\]*)?/i.exec(rawBody.replace(/\\\//g, "/"));
      if (directM) {
        playUrl = decodeHtml(directM[0]);
      } else {
        var preview = stripTags(rawBody).slice(0, 80);
        throw new Error("98堂播放接口返回格式异常（HTTP " + res.status + (preview ? "：" + preview : "") + "）");
      }
    }
    if (!/^https?:\/\//i.test(playUrl)) {
      throw new Error("98堂播放地址无效");
    }
    try { host.cacheSet(cacheKey, playUrl, 15 * 60 * 1000); } catch (e) {}
  }

  var authAfter = getSavedAuth();
  var mediaOpts = {
    url: playUrl,
    referer: pageUrl,
    userAgent: authAfter.userAgent || UA
  };
  return host.prepareWebMedia(mediaOpts, CHANNEL);
}

function suggestions(query) {
  try {
    var q = stripTags(query);
    if (!q || q.length > 64) return [];
    var key = "suggest:" + q;
    var cached = host.cacheGet(key);
    if (Array.isArray(cached)) return cached;
    var res = search(1, q);
    var out = [];
    ((res && res.items) || []).forEach(function (it) {
      var t = str(it && it.title).trim();
      if (t && t !== q && out.indexOf(t) < 0 && out.length < 8) out.push(t);
    });
    try { host.cacheSet(key, out, 5 * 60 * 1000); } catch (e) {}
    return out;
  } catch (e) {
    return [];
  }
}

function validRecommendation(genre, cursor) {
  return true;
}

function recommendations(genre, cursor, seen) {
  var page = cursor && typeof cursor.page === "number" && cursor.page > 0 ? Math.floor(cursor.page) : 1;
  var cat = validCategory(genre) && str(genre) ? str(genre) : "109";
  var res = catalogPage(page, cat);
  var seenSet = {};
  if (Array.isArray(seen)) seen.forEach(function (id) { seenSet[str(id)] = true; });
  var items = ((res && res.items) || []).filter(function (it) { return it && !seenSet[str(it.id)]; });
  var hasMore = !!(res && res.hasMore);
  return { items: items, cursor: hasMore ? { page: page + 1 } : null, hasMore: hasMore };
}

function isRecord(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function coverAddress(drama, sourceID) {
  if (isRecord(drama)) {
    var existing = str(drama.cover || drama.coverUrl).trim();
    if (existing) return existing;
  }
  return "";
}

function needsExtraMetadata(drama) {
  if (!isRecord(drama)) return false;
  var desc = str(drama.description || drama.intro || drama.desc).trim();
  var hasTags = Array.isArray(drama.tags) && drama.tags.length > 0;
  return !desc || !hasTags;
}

function extraMetadata(drama, sourceID) {
  var tid = normalizeTid(sourceID || (isRecord(drama) ? drama.sourceId || drama.id : ""));
  if (!/^\d+$/.test(tid)) return null;
  try { return detail(tid).drama; } catch (e) { return null; }
}


function account(command, payload) {
  var cmd = str(command).trim();
  var body = isRecord(payload) ? payload : {};
  if (cmd === "setCookies") {
    var saved = saveAuth(body.cookie, body.userAgent);
    return {
      loggedIn: hasAuthCookie(saved.cookie),
      saved: Boolean(saved.cookie)
    };
  }
  if (cmd === "clearCookies" || cmd === "logout") {
    saveAuth("", "");
    return { loggedIn: false };
  }
  var cur = getSavedAuth();
  return {
    loggedIn: hasAuthCookie(cur.cookie)
  };
}

module.exports = {
  account: account,
  validCategory: validCategory,
  categories: categories,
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
