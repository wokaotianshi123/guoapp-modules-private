// 鳳凰短劇 (fenghuangdjpop.buzz) module for Hopeapp.
// MacCMS HTML site: /lucky7/ home, /{duanju|manju|juji}/ category
// pages, /detail/{id}/ detail, /play/{id}/{sid}/{nid}/ play pages with
// a plaintext player_aaaa JSON. Most episodes carry a direct m3u8 in
// player_aaaa.url; huangguo-source episodes carry "id|ep" instead and
// resolve through the site's own /index.php/ajax/hgplay endpoint (the
// same call its dplayer.html makes). Ported from the iDuanju fenghuang
// plugin, rewritten to the Hopeapp contract.
var SITE = "https://s2etf0.fenghuangdjpop.buzz";
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

var CATEGORIES = [
  { id: "1", name: "AI成人短劇", path: "duanju" },
  { id: "2", name: "AI成人漫劇", path: "manju" },
  { id: "203", name: "AI劇集", path: "juji" }
];

function str(value) {
  return value === undefined || value === null ? "" : String(value);
}

function pageOf(page) {
  var n = Number(page);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function decodeHtml(text) {
  if (!text) {
    return "";
  }
  var value = String(text);
  value = value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  value = value.replace(/&quot;/g, "\"").replace(/&#0?39;/g, "'").replace(/&apos;/g, "'");
  value = value.replace(/&nbsp;/g, " ").replace(/&#8211;/g, "-").replace(/&#8217;/g, "'");
  value = value.replace(/&hellip;/g, "…");
  return value.trim();
}

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function absUrl(value) {
  var url = str(value).trim();
  if (!url || /^data:/i.test(url)) {
    return "";
  }
  if (url.indexOf("//") === 0) {
    return "https:" + url;
  }
  if (/^https?:\/\//i.test(url)) {
    return url;
  }
  if (url.charAt(0) === "/") {
    return SITE + url;
  }
  return SITE + "/" + url;
}

// Covers are lazy-loaded: src holds a 1px data: placeholder and the
// real URL sits in data-hgsrc (or data-src). Prefer those attributes.
function imgSrcOf(tag) {
  var text = String(tag || "");
  var match = /data-hgsrc="([^"]+)"/i.exec(text)
    || /data-src="([^"]+)"/i.exec(text)
    || /src="([^"]+)"/i.exec(text);
  return match ? absUrl(decodeHtml(match[1])) : "";
}

function fetchHtml(url, referer) {
  var lastStatus = 0;
  for (var attempt = 0; attempt < 2; attempt++) {
    var res = host.fetch({
      url: url,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        Referer: referer || SITE + "/lucky7/"
      },
      timeoutMs: 25000,
      limit: 6 * 1024 * 1024,
      acceptStatus: [400, 403, 404, 410, 500]
    });
    lastStatus = Number(res.status || 0);
    var body = String(res.body || "");
    if (body && lastStatus < 500) {
      return { status: lastStatus, body: body };
    }
  }
  return { status: lastStatus, body: "" };
}

function parseList(html) {
  var items = [];
  var seen = {};
  function push(id, title, cover, remark) {
    if (!id || seen[id]) {
      return;
    }
    seen[id] = 1;
    title = stripTags(title || "") || ("編號 " + id);
    items.push({
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: title,
      name: title,
      desc: "",
      intro: "",
      cover: cover || "",
      coverUrl: cover || "",
      remark: remark || "",
      badge: remark || "",
      totalEpisode: 0,
      episodeCount: 0
    });
  }
  var source = String(html || "");
  var match;
  var re1 = /<li class="mb15">([\s\S]*?)<\/li>/g;
  while ((match = re1.exec(source)) !== null) {
    var block = match[1];
    var idMatch = /href="\/index\.php\/vod\/detail\/id\/(\d+)\.html"/i.exec(block);
    if (!idMatch) {
      continue;
    }
    var title = "";
    var titleMatch = /title="([^"]*)"/i.exec(block);
    if (titleMatch) {
      title = titleMatch[1];
    }
    if (!title) {
      var h2 = /<h2[^>]*>([\s\S]*?)<\/h2>/i.exec(block);
      if (h2) {
        title = h2[1];
      }
    }
    var img = /<img[^>]*>/i.exec(block);
    var remark = /<span class="ico-left[^"]*">([^<]*)<\/span>/i.exec(block);
    push(idMatch[1], title, img ? imgSrcOf(img[0]) : "", remark ? stripTags(remark[1]) : "");
  }
  var re2 = /<a class="fhc-pt" href="\/index\.php\/vod\/detail\/id\/(\d+)\.html">(<img[^>]*>)[\s\S]{0,800}?<b>([^<]*)<\/b>/g;
  while ((match = re2.exec(source)) !== null) {
    var alt = /alt="([^"]*)"/i.exec(match[2]);
    push(match[1], alt ? alt[1] : "", imgSrcOf(match[2]), stripTags(match[3]));
  }
  return items;
}

function catPath(category) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === String(category)) {
      return CATEGORIES[i].path;
    }
  }
  return "duanju";
}

function validCategory(category) {
  if (category === "" || category === undefined || category === null) {
    return true;
  }
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === String(category)) {
      return true;
    }
  }
  return false;
}

function categories() {
  return CATEGORIES.map(function (c) {
    return { id: c.id, name: c.name };
  });
}

function catalogPage(page, category, filters) {
  var cat = String(category || "1");
  if (!validCategory(cat) || cat === "") {
    cat = "1";
  }
  var current = pageOf(page);
  var path = catPath(cat);
  var url = current > 1 ? SITE + "/" + path + "/" + current + "/" : SITE + "/" + path + "/";
  var res = fetchHtml(url);
  if (res.status >= 400) {
    throw new Error("鳳凰短劇 這個分類暫時打不開（HTTP " + res.status + "）");
  }
  var items = parseList(res.body);
  if (!items.length && current === 1) {
    throw new Error("鳳凰短劇 這個分類暫時沒有內容");
  }
  var hasMore = items.length > 0 && res.body.indexOf("/page/" + (current + 1) + ".html") >= 0;
  return { items: items, hasMore: hasMore };
}

function search(page, query, filters) {
  var keyword = String(query || "").replace(/[?#&\/]+/g, " ").trim();
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  var current = pageOf(page);
  var encoded = encodeURIComponent(keyword);
  var url = current > 1
    ? SITE + "/index.php/vod/search/page/" + current + "/wd/" + encoded + ".html"
    : SITE + "/index.php/vod/search.html?wd=" + encoded;
  var res = fetchHtml(url);
  if (res.status >= 400) {
    return { items: [], hasMore: false };
  }
  var items = parseList(res.body);
  var hasMore = items.length > 0 && res.body.indexOf("/search/page/" + (current + 1) + "/wd/") >= 0;
  return { items: items, hasMore: hasMore };
}

function episodesOf(html, id) {
  var source = String(html || "");
  var re = new RegExp("/index\\.php\\/vod\\/play\\/id\\/" + id + "\\/sid\\/(\\d+)\\/nid\\/(\\d+)\\.html\"[^>]*>([\\s\\S]{0,40}?)<\\/a>", "gi");
  var bySid = {};
  var order = [];
  var match;
  while ((match = re.exec(source)) !== null) {
    var sid = match[1];
    var nid = match[2];
    var label = stripTags(match[3]);
    var numMatch = /第\s*(\d+)/.exec(label);
    var number = numMatch ? Number(numMatch[1]) : Number(nid);
    if (!bySid[sid]) {
      bySid[sid] = [];
      order.push(sid);
    }
    var exists = bySid[sid].some(function (ep) {
      return ep.nid === nid;
    });
    if (!exists) {
      bySid[sid].push({ nid: nid, number: number });
    }
  }
  return order.map(function (sid) {
    var eps = bySid[sid].slice().sort(function (a, b) {
      return Number(a.nid) - Number(b.nid);
    });
    return { sid: sid, episodes: eps };
  });
}

function detail(sourceId) {
  var id = String(sourceId || "").replace(/[^0-9]/g, "");
  if (!id) {
    throw new Error("鳳凰短劇 條目 ID 無效");
  }
  var res = fetchHtml(SITE + "/detail/" + id + "/");
  if (res.status === 404 || res.status === 410) {
    throw new Error("鳳凰短劇 這一部在站點上找不到了");
  }
  if (res.status >= 400 || !res.body) {
    throw new Error("鳳凰短劇 詳情暫時打不開（HTTP " + res.status + "）");
  }
  var html = res.body;
  var h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  var title = stripTags(h1 ? h1[1] : "") || ("編號 " + id);
  var cover = "";
  var coverTag = /<a class="detail-pic[^"]*"[^>]*>[\s\S]{0,400}?(<img[^>]*>)/i.exec(html);
  if (coverTag) {
    cover = imgSrcOf(coverTag[1]);
  }
  if (!cover) {
    var coverMatch = /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']*)["']/i.exec(html);
    if (coverMatch) {
      cover = absUrl(decodeHtml(coverMatch[1]));
    }
  }
  var lines = episodesOf(html, id);
  var best = null;
  lines.forEach(function (line) {
    if (!best || line.episodes.length > best.episodes.length) {
      best = line;
    }
  });
  if (!best || !best.episodes.length) {
    best = { sid: "1", episodes: [{ nid: "1", number: 1 }] };
  }
  var drama = {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: title,
    name: title,
    desc: "共 " + best.episodes.length + " 集",
    intro: "共 " + best.episodes.length + " 集",
    cover: cover,
    coverUrl: cover,
    tags: [],
    categoryName: "",
    onlineDate: "",
    totalEpisode: best.episodes.length,
    episodeCount: best.episodes.length
  };
  var chapters = best.episodes.map(function (ep) {
    return {
      id: host.chapterId(id, best.sid + "-" + ep.nid),
      source: host.source,
      title: String(ep.number),
      currentEpisode: ep.number,
      pageUrl: SITE + "/play/" + id + "/" + best.sid + "/" + ep.nid + "/",
      referer: SITE + "/"
    };
  });
  return { drama: drama, chapters: chapters };
}

function playerData(html) {
  var match = /player_aaaa\s*=\s*(\{[\s\S]*?\})\s*(?:<\/script>|;)/i.exec(String(html || ""));
  if (!match) {
    return null;
  }
  try {
    return JSON.parse(match[1]);
  } catch (error) {
    var urlMatch = /"url"\s*:\s*"([^"]*)"/i.exec(match[1]);
    return urlMatch ? { url: urlMatch[1].replace(/\\\//g, "/"), encrypt: 0 } : null;
  }
}

function decodePlayerUrl(data) {
  var url = str(data && data.url).replace(/\\\//g, "/");
  var encrypt = str(data && data.encrypt);
  try {
    if (encrypt === "1") {
      url = decodeURIComponent(url);
    } else if (encrypt === "2") {
      url = decodeURIComponent(host.utf8Decode(host.base64Decode(url)));
    }
  } catch (error) {}
  return url;
}

function resolveHgUrl(token, referer) {
  var res = host.fetch({
    url: SITE + "/index.php/ajax/hgplay?u=" + encodeURIComponent(token),
    headers: { "User-Agent": USER_AGENT, Referer: referer || SITE + "/" },
    timeoutMs: 25000,
    limit: 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  try {
    var data = JSON.parse(String(res.body || ""));
    if (data && Number(data.code) === 1 && data.url) {
      return String(data.url).replace(/\\\//g, "/");
    }
  } catch (error) {}
  return "";
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var playUrl = str(chapter.pageUrl);
  if (!playUrl) {
    var dramaId = String((task && task.dramaId) || "");
    var prefix = host.source + ":";
    var sid = dramaId.indexOf(prefix) === 0 ? dramaId.slice(prefix.length).trim() : "";
    var cid = String(chapter.id || (task && task.chapterId) || "");
    var pos = cid.lastIndexOf(":");
    var key = pos >= 0 ? cid.slice(pos + 1) : cid;
    var parts = key.split("-");
    if (sid && parts.length >= 2) {
      playUrl = SITE + "/play/" + sid + "/" + parts[0] + "/" + parts[1] + "/";
    }
  }
  if (!playUrl) {
    throw new Error("鳳凰短劇 播放信息無效，請刷新詳情");
  }
  var res = fetchHtml(playUrl, SITE + "/");
  var data = playerData(res.body);
  var streamUrl = decodePlayerUrl(data);
  if (/^\d+\|\d+$/.test(streamUrl)) {
    streamUrl = resolveHgUrl(streamUrl, playUrl);
  }
  if (!/^https?:\/\//i.test(streamUrl)) {
    throw new Error("鳳凰短劇 這一集暫時取不到片源");
  }
  return host.prepareWebMedia({ url: streamUrl, referer: playUrl, label: "原画 · HLS" }, "鳳凰短劇");
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia
};
