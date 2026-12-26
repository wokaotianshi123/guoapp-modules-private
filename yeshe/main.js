'use strict';

// 夜社短剧（yestyle 模板）采集模块
// 站点整页被 base64 包了一层（document.write 还原），所以每次抓回来先 unwrap 再解析。
//
// 路径约定：
//   列表   /filter/{tid}.html       分页 /filter/{tid}/page/{n}.html
//   搜索   /vod/search/wd/{词}.html  分页 /vod/search/page/{n}/wd/{词}.html
//   详情   /detail/{id}.html
//   播放   /play/{id}/{sid}/{nid}.html  → 页面内 var player_aaaa = {...}
//
// 片源：player_aaaa.url 直接就是 https://vods*.wztswx5izri7ulks1e.com/.../play.m3u8，
// 分片是绝对路径、清单不带密钥，实测不带 Referer 也能 200，直接播。

var BASE = 'https://xn--3fhusmytbx-cw5pa9362nhc9a.huazhouren.net';
var UA = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

var CATS = [
  { id: 'latest', name: '最新更新' },
  { id: '13', name: 'AI短剧' },
  { id: '36', name: '擦边短剧' },
  { id: '11', name: '国产视频' },
  { id: '12', name: '日本AV' },
  { id: '14', name: '欧美无码' },
  { id: '35', name: '韩国BJ' },
  { id: '2', name: '全部' }
];

function str(v) {
  return v === null || v === undefined ? '' : String(v);
}

function clip(v, n) {
  var s = str(v).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
  return s.length > n ? s.slice(0, n) : s;
}

function decodeEntities(s) {
  return str(s)
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function stripTags(s) {
  return decodeEntities(str(s).replace(/<[^>]*>/g, ''));
}

function absolute(u) {
  var s = str(u);
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  if (s.indexOf('//') === 0) return 'https:' + s;
  if (s.charAt(0) === '/') return BASE + s;
  return '';
}

// ── base64 → UTF-8 字符串（宿主不一定有 atob/TextDecoder）────────────
function base64Decode(s) {
  var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  var input = str(s).replace(/[^A-Za-z0-9+/=]/g, '');
  var out = '', i = 0;
  while (i < input.length) {
    var c1 = chars.indexOf(input.charAt(i++));
    var c2 = chars.indexOf(input.charAt(i++));
    var c3 = chars.indexOf(input.charAt(i++));
    var c4 = chars.indexOf(input.charAt(i++));
    if (c1 < 0 || c2 < 0) break;
    out += String.fromCharCode((c1 << 2) | (c2 >> 4));
    if (c3 >= 0) out += String.fromCharCode(((c2 & 15) << 4) | (c3 >> 2));
    if (c4 >= 0) out += String.fromCharCode(((c3 & 3) << 6) | c4);
  }
  return out;
}

function utf8Decode(bin) {
  var out = '', i = 0, n = bin.length;
  while (i < n) {
    var c = bin.charCodeAt(i++);
    if (c < 0x80) {
      out += String.fromCharCode(c);
    } else if (c < 0xE0) {
      var c2 = bin.charCodeAt(i++) & 0x3F;
      out += String.fromCharCode(((c & 0x1F) << 6) | c2);
    } else if (c < 0xF0) {
      var d2 = bin.charCodeAt(i++) & 0x3F;
      var d3 = bin.charCodeAt(i++) & 0x3F;
      out += String.fromCharCode(((c & 0x0F) << 12) | (d2 << 6) | d3);
    } else {
      var e2 = bin.charCodeAt(i++) & 0x3F;
      var e3 = bin.charCodeAt(i++) & 0x3F;
      var e4 = bin.charCodeAt(i++) & 0x3F;
      var cp = ((c & 0x07) << 18) | (e2 << 12) | (e3 << 6) | e4;
      cp -= 0x10000;
      out += String.fromCharCode(0xD800 + (cp >> 10), 0xDC00 + (cp & 0x3FF));
    }
  }
  return out;
}

// 站点把整页塞进 var a="<base64>"，再 document.write 还原；
// 现在改为 atob("<base64 gzip>") + pako.inflate 写入
function unwrap(html) {
  var s = str(html);
  var m = /var\s+a\s*=\s*"([A-Za-z0-9+\/=]{200,})"/.exec(s);
  if (m) {
    var dec = utf8Decode(base64Decode(m[1]));
    if (dec && dec.length >= 100 && dec.indexOf('<') >= 0) {
      dec = dec
        .replace(/\\\//g, '/')
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, '\\')
        .replace(/^"|"$/g, '');
      dec = dec.replace(/\\u([0-9a-fA-F]{4})/g, function (all, h) {
        return String.fromCharCode(parseInt(h, 16));
      });
      return dec;
    }
  }
  var gz = /atob\("([A-Za-z0-9+\/=]{200,})"\)/.exec(s);
  if (gz && typeof host.gunzip === 'function' && typeof host.base64Decode === 'function') {
    try {
      var packed = host.base64Decode(gz[1]);
      var plain = host.utf8Decode(host.gunzip(packed));
      if (plain && plain.length >= 100 && plain.indexOf('<') >= 0) return plain;
    } catch (e) { /* 解压失败则返回原文 */ }
  }
  return s;
}

function fetchRaw(url, retry) {
  var tries = retry || 3;
  for (var i = 0; i < tries; i++) {
    try {
      var r = host.fetchText({
        url: url,
        referer: BASE + '/',
        userAgent: UA,
        anyStatus: true
      });
      var body = r && r.body ? String(r.body) : '';
      if (body && body.length > 200) return body;
    } catch (e) { /* 重试 */ }
  }
  return '';
}

function fetchPage(url, retry) {
  var raw = fetchRaw(url, retry);
  if (!raw) return '';
  var html = unwrap(raw);
  return html && html.length > 200 ? html : raw;
}

// ── 列表解析：<a href="/play/{id}/{sid}/{nid}.html" ... class="module-poster-item">…</a>
function parseCards(html) {
  var out = [];
  var seen = {};
  var re = /<a\s+([^>]*href="\/play\/(\d+)\/\d+\/\d+\.html"[^>]*)>([\s\S]*?)<\/a>/g;
  var m;
  while ((m = re.exec(html)) !== null) {
    var attrs = m[1] || '';
    var id = m[2];
    var body = m[3] || '';
    if (attrs.indexOf('module-poster-item') < 0 && body.indexOf('module-item-cover') < 0) continue;
    if (seen[id]) continue;
    seen[id] = 1;

    var title = '';
    var tm = /title="([^"]*)"/.exec(attrs);
    if (tm) title = decodeEntities(tm[1]);
    if (!title) {
      var tt = /class="module-poster-item-title"[^>]*>([\s\S]*?)</.exec(body);
      if (tt) title = stripTags(tt[1]);
    }

    var cover = '';
    var cm = /(?:data-original|data-src|src)="(https?:\/\/[^"]+)"/.exec(body);
    if (cm) cover = cm[1];

    var type = '';
    var tym = /<div class="type"[^>]*>([\s\S]*?)<\/div>/.exec(body);
    if (tym) type = clip(stripTags(tym[1]), 20);

    var time = '';
    var tim = /<div class="time"[^>]*>([\s\S]*?)<\/div>/.exec(body);
    if (tim) time = clip(stripTags(tim[1]), 20);

    var upd = '';
    var um = /<span>[\s\S]{0,120}?time-line"[\s\S]{0,40}?<\/i>([\s\S]{0,20}?)<\/span>/.exec(body);
    if (um) upd = clip(stripTags(um[1]), 20);

    var remark = type && time ? (type + ' · ' + time) : (time || type);

    out.push({ id: id, title: clip(title, 200), cover: cover, remark: remark, updateAt: upd, typeName: type });
  }
  return out;
}

function maxPage(html, pattern) {
  var re = new RegExp(pattern, 'g');
  var max = 0, m;
  while ((m = re.exec(html)) !== null) {
    var n = parseInt(m[1], 10);
    if (n > max) max = n;
  }
  return max;
}

function dramaIdOf(sid) {
  var s = str(sid);
  return (typeof host !== 'undefined' && host && typeof host.dramaId === 'function')
    ? host.dramaId(s)
    : ('yeshe:' + s);
}

function chapterIdOf(sid, key) {
  var s = str(sid);
  var k = str(key);
  return (typeof host !== 'undefined' && host && typeof host.chapterId === 'function')
    ? host.chapterId(s, k)
    : ('yeshe:' + s + ':' + k);
}

function sourceKey() {
  return (typeof host !== 'undefined' && host && typeof host.source === 'string' && host.source)
    ? host.source
    : 'yeshe';
}

function toDrama(item) {
  var desc = item.updateAt ? ('更新：' + item.updateAt) : '';
  return {
    id: dramaIdOf(item.id),
    source: sourceKey(),
    sourceId: item.id,
    title: item.title,
    name: item.title,
    desc: desc,
    intro: '',
    cover: item.cover,
    coverUrl: item.cover,
    remark: item.remark || '',
    score: '',
    views: '',
    year: '',
    categoryName: item.typeName || '',
    tags: item.typeName ? [item.typeName] : [],
    totalEpisode: 1,
    episodeCount: 1
  };
}

// ── 列表页 ───────────────────────────────────────────────────────────
function listPage(page, tid) {
  var p = parseInt(page, 10) || 1;
  var url = p <= 1
    ? BASE + '/filter/' + tid + '.html'
    : BASE + '/filter/' + tid + '/page/' + p + '.html';
  var html = fetchPage(url);
  if (!html) return { items: [], hasMore: false };
  var cards = parseCards(html);
  var items = [];
  for (var i = 0; i < cards.length; i++) items.push(toDrama(cards[i]));
  var last = maxPage(html, '/filter/' + tid + '/page/(\\d+)\\.html');
  return { items: items, hasMore: last > p };
}

module.exports.categories = function () {
  var list = [];
  for (var i = 0; i < CATS.length; i++) list.push({ id: CATS[i].id, name: CATS[i].name });
  return list;
};

module.exports.validCategory = function (category) {
  var c = str(category);
  if (!c || c === 'latest') return true;
  for (var i = 0; i < CATS.length; i++) if (CATS[i].id === c) return true;
  return false;
};

module.exports.catalogPage = function (page, category) {
  var c = str(category);
  if (!c || c === 'latest') return listPage(page, '2'); // 全部 = 默认按时间
  return listPage(page, c);
};

// ── 搜索 ─────────────────────────────────────────────────────────────
module.exports.search = function (page, query) {
  var p = parseInt(page, 10) || 1;
  var q = str(query).replace(/^\s+|\s+$/g, '');
  if (!q) return { items: [], hasMore: false };
  var enc = encodeURIComponent(q);
  var url = p <= 1
    ? BASE + '/vod/search/wd/' + enc + '.html'
    : BASE + '/vod/search/page/' + p + '/wd/' + enc + '.html';
  var html = fetchPage(url, 2);
  if (!html) return { items: [], hasMore: false };
  var cards = parseCards(html);
  if (!cards.length) return { items: [], hasMore: false };
  var items = [];
  for (var i = 0; i < cards.length; i++) items.push(toDrama(cards[i]));
  var last = maxPage(html, '/vod/search/page/(\\d+)/wd/');
  return { items: items, hasMore: last > p };
};

// ── 详情 ─────────────────────────────────────────────────────────────
function playEpisodes(id) {
  var html = fetchPage(BASE + '/play/' + id + '/1/1.html', 2);
  var list = [];
  if (!html) return list;
  var re = new RegExp('href="/play/' + id + '/(\\d+)/(\\d+)\\.html"', 'g');
  var seen = {};
  var m;
  while ((m = re.exec(html)) !== null) {
    var sid = parseInt(m[1], 10) || 1;
    var nid = parseInt(m[2], 10) || 1;
    var key = sid + '-' + nid;
    if (seen[key]) continue;
    seen[key] = 1;
    list.push({ sid: sid, nid: nid });
  }
  // 只留 sid 最小的那条线路
  var minSid = 999;
  for (var i = 0; i < list.length; i++) if (list[i].sid < minSid) minSid = list[i].sid;
  if (minSid === 999) minSid = 1;
  list = list.filter(function (x) { return x.sid === minSid; });
  list.sort(function (a, b) { return a.nid - b.nid; });

  // 播放页写了「章节目录（共N集）」但链接没渲染全时，按 N 补齐
  var totalM = /共\s*(\d+)\s*集/.exec(html);
  var total = totalM ? parseInt(totalM[1], 10) : 0;
  if (total > list.length && total <= 500) {
    list = [];
    for (var k = 1; k <= total; k++) list.push({ sid: minSid, nid: k });
  }
  return list;
}

function detail(sourceId) {
  var rawSid = str(sourceId).trim();
  var pre = sourceKey() + ':';
  if (rawSid.indexOf(pre) === 0) rawSid = rawSid.slice(pre.length);
  var id = rawSid.replace(/[^\d]/g, '');
  if (!id) throw new Error('缺少影片编号');

  var html = fetchPage(BASE + '/detail/' + id + '.html');
  if (!html) throw new Error('详情页加载失败');

  var drama = {
    id: dramaIdOf(id), source: sourceKey(), sourceId: id, title: '', name: '', desc: '', intro: '',
    cover: '', coverUrl: '', remark: '', score: '', views: '', year: '', categoryName: '', tags: [],
    totalEpisode: 1, episodeCount: 1
  };

  var hm = /<div class="dinfo">\s*<h1>([\s\S]*?)<\/h1>/.exec(html);
  if (!hm) hm = /<h1>([\s\S]*?)<\/h1>([\s\S]*?)<\/div>/.exec(html);
  if (hm) drama.title = clip(stripTags(hm[1]).replace(/[《》]/g, ''), 200);
  if (!drama.title) {
    var tm = /<title>([\s\S]*?)<\/title>/.exec(html);
    if (tm) drama.title = clip(stripTags(tm[1]).split(/《|》| - /)[1] || stripTags(tm[1]), 200);
  }
  drama.name = drama.title;

  var cm = /<div class="module-image-info">[\s\S]{0,400}?<img[^>]+(?:data-original|src)="(https?:\/\/[^"]+)"/.exec(html);
  if (!cm) cm = /<img[^>]+(?:data-original|src)="(https?:\/\/[^"]*\/cover[^"]*)"/.exec(html);
  if (cm) {
    drama.cover = absolute(cm[1]);
    drama.coverUrl = drama.cover;
  }

  var catm = /<span>分类：<\/span>\s*<a[^>]*>([\s\S]*?)<\/a>/.exec(html);
  if (catm) {
    drama.categoryName = clip(stripTags(catm[1]), 30);
    if (drama.categoryName) drama.tags = [drama.categoryName];
  }

  var blurb = /<div class="blurb"[^>]*>([\s\S]*?)<\/div>/.exec(html);
  if (blurb) {
    drama.desc = clip(stripTags(blurb[1]), 400);
    drama.intro = drama.desc;
  }

  var stat = /<div class="module-player-info-items">([\s\S]*?)<\/div>\s*<a/.exec(html);
  var statHtml = stat ? stat[1] : '';
  if (statHtml) {
    var times = [];
    var sre = /<div class="items"[^>]*>([\s\S]*?)<\/div>/g, sm;
    while ((sm = sre.exec(statHtml)) !== null) {
      var t = clip(stripTags(sm[1]), 24);
      if (t) times.push(t);
    }
    if (times.length) drama.remark = times[0];
    if (times.length > 1) drama.views = times[1];
  }

  var eps = playEpisodes(id);
  var chapters = [];
  for (var i = 0; i < eps.length; i++) {
    var nid = eps[i].nid;
    var chTitle = eps.length > 1 ? ('第 ' + nid + ' 集') : '正片';
    chapters.push({
      id: chapterIdOf(id, eps[i].sid + '-' + nid),
      source: sourceKey(),
      title: chTitle,
      name: chTitle,
      currentEpisode: nid,
      videoUrl: BASE + '/play/' + id + '/' + eps[i].sid + '/' + nid + '.html',
      referer: BASE + '/'
    });
  }
  if (!chapters.length) {
    chapters.push({
      id: chapterIdOf(id, '1-1'),
      source: sourceKey(),
      title: '正片',
      name: '正片',
      currentEpisode: 1,
      videoUrl: BASE + '/play/' + id + '/1/1.html',
      referer: BASE + '/'
    });
  }

  drama.totalEpisode = chapters.length;
  drama.episodeCount = chapters.length;
  return { drama: drama, chapters: chapters };
}
module.exports.detail = detail;

// ── 播放解析 ─────────────────────────────────────────────────────────
function playerData(html) {
  var m = /player_aaaa\s*=\s*(\{[\s\S]*?\})\s*<\/script>/.exec(html);
  if (!m) return null;
  try {
    return JSON.parse(m[1]);
  } catch (e) {
    return null;
  }
}

function unescapeJs(s) {
  var out = str(s);
  out = out.replace(/\\u([0-9a-fA-F]{4})/g, function (all, h) {
    return String.fromCharCode(parseInt(h, 16));
  });
  try { out = decodeURIComponent(out); } catch (e) { /* 原样 */ }
  return out;
}

module.exports.resolveMedia = function (task) {
  var ch = (task && task.chapter) || {};
  var addr = absolute(ch.videoUrl);
  if (!addr) throw new Error('缺少播放地址');

  function buildMedia(mediaUrl) {
    var isHls = /\.m3u8(?:[?#]|$)/i.test(mediaUrl);
    var payload = {
      url: mediaUrl,
      referer: BASE + '/',
      kind: isHls ? 'hls' : 'mp4',
      headers: { 'Referer': BASE + '/', 'User-Agent': UA },
      credentials: { userAgent: UA, referer: BASE + '/' },
      variants: [{ url: mediaUrl, referer: BASE + '/', kind: isHls ? 'hls' : 'mp4', quality: 720 }]
    };
    if (typeof host !== 'undefined' && host && typeof host.prepareWebMedia === 'function') {
      return host.prepareWebMedia(payload, '夜社短剧');
    }
    return payload;
  }

  if (/\.(m3u8|mp4)(\?|$)/i.test(addr)) {
    return buildMedia(addr);
  }

  var html = fetchPage(addr, 2);
  if (!html) throw new Error('播放页加载失败');
  var data = playerData(html);
  if (!data) throw new Error('播放页未找到播放数据');

  var raw = str(data.url);
  var encrypt = parseInt(data.encrypt, 10) || 0;
  if (encrypt === 2 && raw) raw = unescapeJs(utf8Decode(base64Decode(raw)));
  else if (encrypt === 1 && raw) raw = unescapeJs(raw);

  if (!raw) {
    if (parseInt(data.points, 10) > 0 || parseInt(data.trysee, 10) > 0) {
      throw new Error('该集需要付费或登录，服务端未下发播放地址');
    }
    throw new Error('播放地址为空，可能已下架');
  }

  if (!/^https?:\/\//i.test(raw)) {
    if (raw.charAt(0) === '/') raw = BASE + raw;
    else throw new Error('播放地址无效');
  }

  return buildMedia(raw);
};

// ── Hopeapp 擴展能力 ─────────────────────────────────────────────────
module.exports.suggestions = function (query) {
  try {
    var q = str(query).replace(/^\s+|\s+$/g, '');
    if (!q || q.length > 60) return [];
    var cacheKey = 'yeshe.suggest.' + q;
    try {
      if (typeof host !== 'undefined' && host && typeof host.cacheGet === 'function') {
        var cached = host.cacheGet(cacheKey);
        if (cached) {
          var parsed = JSON.parse(String(cached));
          if (Array.isArray(parsed)) return parsed;
        }
      }
    } catch (e) {}
    var res = module.exports.search(1, q);
    var items = (res && res.items) || [];
    var out = [];
    for (var i = 0; i < items.length && out.length < 8; i++) {
      var t = str(items[i] && items[i].title).trim();
      if (t && t !== q && out.indexOf(t) < 0) out.push(t);
    }
    try {
      if (typeof host !== 'undefined' && host && typeof host.cacheSet === 'function') {
        host.cacheSet(cacheKey, JSON.stringify(out), 2 * 60 * 1000);
      }
    } catch (e) {}
    return out;
  } catch (e) {
    return [];
  }
};

module.exports.validRecommendation = function () {
  return true;
};

module.exports.recommendations = function (genre, cursor, seen) {
  var page = (typeof cursor === 'number' && cursor > 0) ? Math.floor(cursor) : 1;
  var exclude = {};
  if (Array.isArray(seen)) {
    for (var i = 0; i < seen.length; i++) exclude[str(seen[i])] = true;
  }
  var cat = module.exports.validCategory(genre) ? str(genre) : 'latest';
  var res = module.exports.catalogPage(page, cat);
  var raw = (res && res.items) || [];
  var items = [];
  for (var j = 0; j < raw.length; j++) {
    var it = raw[j];
    if (!exclude[it.id] && !exclude[it.sourceId]) items.push(it);
  }
  return { items: items, cursor: page + 1, hasMore: !!(res && res.hasMore) };
};

module.exports.coverAddress = function (drama, sourceId) {
  if (drama && (drama.cover || drama.coverUrl)) {
    return drama.cover || drama.coverUrl;
  }
  var sid = str(sourceId || (drama && drama.sourceId)).trim();
  if (!sid) return '';
  return detail(sid).drama.cover;
};

module.exports.needsExtraMetadata = function (drama) {
  if (!drama) return false;
  return !drama.intro;
};

module.exports.extraMetadata = function (drama, sourceId) {
  try {
    var sid = str(sourceId || (drama && drama.sourceId)).trim();
    if (!sid) return null;
    return detail(sid).drama;
  } catch (e) {
    return null;
  }
};
