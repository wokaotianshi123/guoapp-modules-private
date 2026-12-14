// 短劇合集 module for Hopeapp.
// Aggregates the short-drama category of four MacCMS provide/vod
// libraries （影視天堂 / 量子片庫 / 非凡片庫 / 如意片庫）: merged
// latest feed, per-library browsing, and cross-library search.
// Playback lines come from vod_play_from / vod_play_url; only lines
// whose episode URLs are direct.m3u8 links are used. Ported from
// the iDuanju duanjuhe plugin, rewritten to the Hopeapp contract.
var USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

var SOURCES = [
{ key: "dt", name: "影視天堂", api: "https://caiji.dyttzyapi.com/api.php/provide/vod/", tid: "36"},
{ key: "lz", name: "量子片庫", api: "https://cj.lziapi.com/api.php/provide/vod/", tid: "46"},
{ key: "ffzy", name: "非凡片庫", api: "https://api.ffzyapi.com/api.php/provide/vod/", tid: "36"},
{ key: "rycj", name: "如意片庫", api: "https://cj.rycjapi.com/api.php/provide/vod/", tid: "46"}
];

var CATEGORIES = [{ id: "all", name: "最新短劇"}].concat(SOURCES.map(function (s) {
return { id: s.key, name: s.name};
}));

function str(value) {
return value === undefined || value === null? "": String(value);
}

function pageOf(page) {
var n = Number(page);
return Number.isFinite(n) && n > 0? Math.floor(n): 1;
}

function decodeHtml(text) {
if (!text) {
return "";
}
var value = String(text);
value = value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
value = value.replace(/&quot;/g, "\"").replace(/&#0?39;/g, "'").replace(/&apos;/g, "'");
value = value.replace(/&nbsp;/g, " ");
value = value.replace(/&#(\d+);/g, function (m, n) {
return String.fromCharCode(Number(n));
});
return value.trim();
}

function stripTags(text) {
return decodeHtml(String(text || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, " "))
.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

function srcOf(key) {
for (var i = 0; i < SOURCES.length; i++) {
if (SOURCES[i].key === key) {
return SOURCES[i];
}
}
return null;
}

function originOf(url) {
var match = /^(https?:\/\/[^\/]+)/i.exec(str(url));
return match? match[1]: "";
}

function apiGet(source, params) {
var query = [];
for (var key in params) {
var value = params[key];
if (value!== undefined && value!== null && value!== "") {
query.push(encodeURIComponent(key) + "=" + encodeURIComponent(String(value)));
}
}
var res = host.fetch({
url: source.api + "?" + query.join("&"),
headers: {
"User-Agent": USER_AGENT,
Accept: "application/json, text/plain, */*",
"Accept-Language": "zh-CN,zh;q=0.9,en;q=0.6",
Referer: originOf(source.api) + "/"
},
timeoutMs: 25000,
limit: 6 * 1024 * 1024,
acceptStatus: [400, 403, 404, 500]
});
if (res.status && res.status!== 200) {
throw new Error("短劇合集 " + source.name + " 請求失敗（HTTP " + res.status + "）");
}
var data = null;
try {
data = JSON.parse(String(res.body || ""));
} catch (error) {}
if (!data || typeof data!== "object") {
throw new Error("短劇合集 " + source.name + " 返回無法解析");
}
return data;
}

function picOf(value) {
var url = str(value).trim();
if (!url) {
return "";
}
if (url.indexOf("//") === 0) {
url = "https:" + url;
}
if (!/^https?:\/\//i.test(url)) {
return "";
}
return url.replace(/^http:\/\//i, "https://");
}

function cardOf(source, row) {
var sid = source.key + ":" + str(row.vod_id);
var title = decodeHtml(str(row.vod_name));
var cover = picOf(row.vod_pic);
var remark = decodeHtml(str(row.vod_remarks));
return {
id: host.dramaId(sid),
source: host.source,
sourceId: sid,
title: title,
name: title,
desc: stripTags(row.vod_content || row.vod_blurb || ""),
intro: stripTags(row.vod_content || row.vod_blurb || ""),
cover: cover,
coverUrl: cover,
remark: remark,
badge: source.name,
categoryName: source.name,
onlineDate: str(row.vod_time).slice(0, 10),
totalEpisode: 0,
episodeCount: 0,
_time: str(row.vod_time)
};
}

function listFrom(source, params) {
var data = apiGet(source, params);
var rows = Array.isArray(data.list)? data.list: [];
var items = [];
rows.forEach(function (row) {
if (row && row.vod_id) {
items.push(cardOf(source, row));
}
});
var pagecount = Number(data.pagecount) || 0;
var page = Number(data.page) || pageOf(params.pg);
return { items: items, hasMore: pagecount > page};
}

function stripInternal(items) {
items.forEach(function (item) {
delete item._time;
});
return items;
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
return { id: c.id, name: c.name};
});
}

function catalogPage(page, category, filters) {
var cat = String(category || "all");
if (!validCategory(cat) || cat === "") {
cat = "all";
}
var current = pageOf(page);
if (cat!== "all") {
var source = srcOf(cat);
var single = listFrom(source, { ac: "detail", t: source.tid, pg: current});
return { items: stripInternal(single.items), hasMore: single.hasMore};
}
var merged = [];
var anyMore = false;
var failures = 0;
SOURCES.forEach(function (source) {
try {
var part = listFrom(source, { ac: "detail", t: source.tid, pg: current});
merged = merged.concat(part.items);
if (part.hasMore) {
anyMore = true;
}
} catch (error) {
failures++;
}
});
if (!merged.length && failures === SOURCES.length) {
throw new Error("短劇合集 四個片庫暫時都打不開");
}
merged.sort(function (a, b) {
return str(b._time).localeCompare(str(a._time));
});
return { items: stripInternal(merged), hasMore: anyMore};
}

function normTitle(value) {
return str(value).replace(/[\s·・:：!！?？\-—_「」\[\]()（）<>《》,，.。、"'~]/g, "").toLowerCase();
}

function relevant(title, keyword) {
var t = normTitle(title);
var k = normTitle(keyword);
if (!k) {
return true;
}
if (t.indexOf(k) >= 0) {
return true;
}
if (k.length >= 2) {
for (var i = 0; i + 2 <= k.length; i++) {
if (t.indexOf(k.substr(i, 2)) >= 0) {
return true;
}
}
}
return false;
}

function search(page, query, filters) {
var keyword = String(query || "").trim();
if (!keyword) {
return { items: [], hasMore: false};
}
var current = pageOf(page);
var merged = [];
var anyMore = false;
SOURCES.forEach(function (source) {
try {
var part = listFrom(source, { ac: "detail", wd: keyword, pg: current});
part.items.forEach(function (item) {
if (relevant(item.title, keyword)) {
merged.push(item);
}
});
if (part.hasMore) {
anyMore = true;
}
} catch (error) {}
});
merged.sort(function (a, b) {
return str(b._time).localeCompare(str(a._time));
});
return { items: stripInternal(merged), hasMore: anyMore};
}

function parsePlayLines(row) {
var froms = str(row.vod_play_from).split("$$$");
var urls = str(row.vod_play_url).split("$$$");
var lines = [];
for (var i = 0; i < urls.length; i++) {
var episodes = [];
str(urls[i]).split("#").forEach(function (part) {
var trimmed = part.trim();
if (!trimmed) {
return;
}
var dollar = trimmed.indexOf("$");
var name = dollar >= 0? trimmed.slice(0, dollar): "";
var url = dollar >= 0? trimmed.slice(dollar + 1): trimmed;
url = url.trim();
if (!/^https?:\/\//i.test(url)) {
return;
}
episodes.push({ name: name.trim(), url: url});
});
if (episodes.length) {
lines.push({ from: str(froms[i] || ""), episodes: episodes});
}
}
return lines;
}

function episodeNumber(name, fallback) {
var match = /(\d+)/.exec(str(name));
return match? Number(match[1]): fallback;
}

function detail(sourceId) {
var sid = String(sourceId || "").trim();
var sep = sid.indexOf(":");
var key = sep > 0? sid.slice(0, sep): "";
var vodId = sep > 0? sid.slice(sep + 1): "";
var source = srcOf(key);
if (!source ||!/^\d+$/.test(vodId)) {
throw new Error("短劇合集 條目 ID 無效");
}
var data = apiGet(source, { ac: "detail", ids: vodId});
var rows = Array.isArray(data.list)? data.list: [];
var row = rows[0];
if (!row) {
throw new Error("短劇合集 這一部在片庫裡找不到了");
}
var lines = parsePlayLines(row);
var best = null;
lines.forEach(function (line) {
var playable = line.episodes.filter(function (ep) {
return /\.m3u8(\?|$)/i.test(ep.url);
});
if (playable.length && (!best || playable.length > best.episodes.length)) {
best = { from: line.from, episodes: playable};
}
});
if (!best) {
throw new Error("短劇合集 這一部暫無可播放的線路");
}
var title = decodeHtml(str(row.vod_name));
var cover = picOf(row.vod_pic);
var intro = stripTags(row.vod_content || row.vod_blurb || "");
var tags = str(row.vod_class).split(/[,，、\s]+/).filter(function (t) {
return t;
}).slice(0, 24);
var drama = {
id: host.dramaId(sid),
source: host.source,
sourceId: sid,
title: title,
name: title,
desc: intro,
intro: intro,
cover: cover,
coverUrl: cover,
tags: tags,
categoryName: source.name,
onlineDate: str(row.vod_time).slice(0, 10),
totalEpisode: best.episodes.length,
episodeCount: best.episodes.length
};
var chapters = best.episodes.map(function (ep, index) {
var number = episodeNumber(ep.name, index + 1);
return {
id: host.chapterId(sid, String(index)),
source: host.source,
title: String(number),
currentEpisode: number,
pageUrl: ep.url,
referer: originOf(source.api) + "/"
};
});
chapters.sort(function (a, b) {
return a.currentEpisode - b.currentEpisode;
});
return { drama: drama, chapters: chapters};
}

function resolveMedia(task) {
var chapter = (task && task.chapter) || {};
var streamUrl = str(chapter.pageUrl);
if (!/^https?:\/\//i.test(streamUrl)) {
var dramaId = String((task && task.dramaId) || "");
var prefix = host.source + ":";
var sid = dramaId.indexOf(prefix) === 0? dramaId.slice(prefix.length).trim(): "";
var cid = String(chapter.id || (task && task.chapterId) || "");
var pos = cid.lastIndexOf(":");
var index = Number(pos >= 0? cid.slice(pos + 1): cid);
if (sid && Number.isFinite(index)) {
var full = detail(sid);
var found = null;
full.chapters.forEach(function (ch) {
var chPos = ch.id.lastIndexOf(":");
if (Number(chPos >= 0? ch.id.slice(chPos + 1): "") === index) {
found = ch;
}
});
if (found) {
streamUrl = found.pageUrl;
}
}
}
if (!/^https?:\/\//i.test(streamUrl)) {
throw new Error("短劇合集 播放信息無效，請刷新詳情");
}
return host.prepareWebMedia({ url: streamUrl, referer: str(chapter.referer), label: "原画 · HLS"}, "短劇合集");
}

module.exports = {
validCategory: validCategory,
categories: categories,
catalogPage: catalogPage,
search: search,
detail: detail,
resolveMedia: resolveMedia
};
