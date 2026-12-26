// 爱看机器人（ikanbot）站源模块
// 从 guoappxp 的 ikanbot.go 移植：搜索式聚合站，线路接口需 current_id + e_token 签名。
// 运行环境是 goja：所有导出函数同步，访问网络只能走 host.*，域名需在 manifest.hosts。

const BASE = "https://www.ikanbot.com";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const PAGE_SIZE = 36;
const MAX_LINES = 40;
const LINE_TTL_MS = 10 * 60 * 1000;

const CATEGORIES = [
  { id: "movie-热门", name: "热门电影" },
  { id: "tv-热门", name: "热门剧集" },
  { id: "tv-国产剧", name: "国产剧" },
  { id: "tv-日剧", name: "日剧" },
  { id: "tv-韩剧", name: "韩剧" },
  { id: "tv-美剧", name: "美剧" },
  { id: "tv-英剧", name: "英剧" },
  { id: "tv-港剧", name: "港剧" },
  { id: "tv-日本动画", name: "日本动画" },
  { id: "tv-综艺", name: "综艺" },
  { id: "tv-纪录片", name: "纪录片" },
];

// ---------------- 通用工具 ----------------

function trim(value) {
  return String(value == null ? "" : value).replace(/\s+/g, " ").trim();
}

function nodeText(node) {
  if (!node) return "";
  var out = node.text || "";
  var children = node.children || [];
  for (var i = 0; i < children.length; i++) out += nodeText(children[i]);
  return out;
}

function attr(node, name) {
  if (!node || !node.attrs) return "";
  return node.attrs[name] || "";
}

function hasClass(node, name) {
  var value = attr(node, "class");
  if (!value) return false;
  var parts = value.split(/\s+/);
  for (var i = 0; i < parts.length; i++) {
    if (parts[i] === name) return true;
  }
  return false;
}

function findAll(root, test) {
  var found = [];
  if (!root) return found;
  var stack = [root];
  while (stack.length > 0) {
    var node = stack.pop();
    if (node.tag && test(node)) found.push(node);
    var children = node.children || [];
    for (var i = children.length - 1; i >= 0; i--) stack.push(children[i]);
  }
  return found;
}

function first(root, test) {
  var all = findAll(root, test);
  return all.length > 0 ? all[0] : null;
}

function byClass(node, name) {
  return first(node, function (item) { return hasClass(item, name); });
}

// 去标签、解实体、压缩空白（对应 ikanbotClean）
function clean(text) {
  var value = String(text == null ? "" : text).replace(/<[^>]+>/g, "");
  value = value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, function (all, code) { return String.fromCharCode(Number(code) || 0); });
  return trim(value.replace(/\u3000/g, " "));
}

function fixUrl(raw) {
  var value = trim(raw);
  if (!value) return "";
  if (value.indexOf("//") === 0) value = "https:" + value;
  if (value.indexOf("http") !== 0) return "";
  return value.replace(/^(https?:\/\/)img9\.doubanio\.com\//i, "$1img3.doubanio.com/");
}

function numericId(value) {
  var text = trim(value);
  return /^\d{1,12}$/.test(text) && Number(text) > 0;
}

function categoryName(id) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === id) return CATEGORIES[i].name;
  }
  return "";
}

function validCategory(category) {
  var value = category == null ? "" : String(category).trim();
  if (value === "") return true;
  if (value.length > 32 || /[|/\\\x00\r\n]/.test(value)) return false;
  return categoryName(value) !== "";
}

function kindOf(category) {
  return String(category || "").indexOf("movie-") === 0 ? "电影" : "剧集";
}

// Cloudflare 托管质询规避（2026-11 实测）：
// 站点对「详情页 /play/{id} + 同源 Referer」返回 "Just a moment..." 质询页，
// 导致拿不到 current_id / e_token，线路接口随即 -401、无法播放。
// 规律：无 Referer / 外部 Referer 放行；同源 Referer 被挑战。浏览器 UA 是前提（已是 UA）。
var SAFE_REFERER = "https://www.google.com/";

function getPage(url, referer) {
  var full = String(url).indexOf("http") === 0 ? url : BASE + url;
  // 详情页禁用同源 Referer（这是触发 CF 质询的根因），其它页按原样
  var ref = /\/play\//.test(full) ? SAFE_REFERER : (referer || BASE + "/");
  var response = host.fetchText({ url: full, referer: ref, userAgent: UA });
  return { body: response.body, url: response.url || full, root: host.parseHtml(response.body) };
}

// ---------------- 列表 / 搜索解析 ----------------

function parseCards(root, category) {
  var items = [];
  var seen = {};
  var cards = findAll(root, function (node) { return hasClass(node, "item"); });
  for (var i = 0; i < cards.length; i++) {
    var card = cards[i];
    var matched = /^\/play\/(\d+)/.exec(attr(card, "href"));
    if (!matched || !numericId(matched[1])) continue;
    var id = matched[1];
    if (seen[id]) continue;

    var image = first(card, function (node) { return node.tag === "img"; });
    var title = image ? clean(attr(image, "alt")) : "";
    if (!title) {
      var paragraph = first(card, function (node) { return node.tag === "p"; });
      title = paragraph ? clean(nodeText(paragraph)) : "";
    }
    if (!title) continue;
    seen[id] = true;
    items.push({
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: title,
      name: title,
      cover: image ? fixUrl(attr(image, "data-src") || attr(image, "src")) : "",
      categoryName: kindOf(category),
      channelName: "爱看机器人",
    });
    if (items.length > 500) break;
  }
  return items;
}

function parseSearchCards(root) {
  var items = [];
  var seen = {};
  var blocks = findAll(root, function (node) { return hasClass(node, "media"); });
  for (var i = 0; i < blocks.length; i++) {
    var block = blocks[i];
    var link = first(block, function (node) {
      return node.tag === "a" && /^\/play\/(\d+)/.test(attr(node, "href")) &&
        hasClass(node, "title-text");
    });
    if (!link) continue;
    var matched = /^\/play\/(\d+)/.exec(attr(link, "href"));
    if (!matched || !numericId(matched[1])) continue;
    var id = matched[1];
    if (seen[id]) continue;
    var title = clean(nodeText(link));
    var image = first(block, function (node) { return node.tag === "img"; });
    if (!title && image) title = clean(attr(image, "alt"));
    if (!title) continue;
    seen[id] = true;
    var label = byClass(block, "label");
    var small = byClass(block, "small");
    items.push({
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: title,
      name: title,
      cover: image ? fixUrl(attr(image, "data-src") || attr(image, "src")) : "",
      categoryName: "剧集",
      remark: label ? clean(nodeText(label)).slice(0, 64) : "",
      desc: small ? clean(nodeText(small)).slice(0, 512) : "",
      channelName: "爱看机器人",
    });
    if (items.length > 100) break;
  }
  return items;
}

function pageCount(body, page, count) {
  var maxPage = page;
  var pattern = /-p-(\d+)\.html/g;
  var matched;
  while ((matched = pattern.exec(body)) !== null) {
    var value = Number(matched[1]);
    if (value > maxPage && value < 100000) maxPage = value;
  }
  if (maxPage > page) return maxPage;
  return count >= PAGE_SIZE ? page + 1 : page;
}

// ---------------- 线路接口 ----------------

// 复刻页面 get_tks：取影片 ID 末 4 位，每位数字 n 得步长 n%3+1，
// 从令牌当前位置截 8 字符并推进 k+8 位。算错接口返回 -401。
function signToken(currentId, token) {
  var cid = String(currentId || "");
  var eToken = String(token || "");
  if (cid.length < 4 || eToken.length < 16) return "";
  var tail = cid.slice(cid.length - 4);
  var rest = eToken;
  var out = "";
  for (var i = 0; i < tail.length; i++) {
    var digit = Number(tail.charAt(i));
    if (!isFinite(digit)) return "";
    var start = digit % 3 + 1;
    if (start + 8 > rest.length) return "";
    out += rest.slice(start, start + 8);
    rest = rest.slice(start + 8);
  }
  return out;
}

function splitEpisodes(raw) {
  var pairs = [];
  var parts = String(raw || "").split("#");
  for (var i = 0; i < parts.length; i++) {
    var piece = trim(parts[i]);
    if (!piece) continue;
    var at = piece.indexOf("$");
    if (at < 0) continue;
    var name = trim(piece.slice(0, at));
    var address = trim(piece.slice(at + 1));
    // 少数线路在地址后再挂一个 "$线路名"，带着会 500
    var extra = address.indexOf("$");
    if (extra >= 0) address = trim(address.slice(0, extra));
    if (address) pairs.push({ name: name, url: address });
  }
  return pairs;
}

function fixMediaUrl(raw) {
  var value = trim(raw);
  if (!value) return "";
  if (value.indexOf("//") === 0) value = "https:" + value;
  if (!/^https?:\/\//i.test(value)) return "";
  var parsed = host.parseUrl(value);
  if (!parsed.hostname || parsed.userInfo) return "";
  if (!/\.(m3u8|mp4|ts)(\?|$|#)/i.test(value) && value.indexOf(".m3u8") < 0) return "";
  return value.replace(/\\\//g, "/");
}

function lineQuality(flag) {
  var matched = /(2160|1440|1080|720|480)/.exec(String(flag || "").toLowerCase());
  if (!matched) return 0;
  var value = Number(matched[1]);
  return value >= 480 && value <= 2160 ? value : 0;
}

// 从线路接口 JSON 整理出按分集数降序的线路列表
function parseLines(payload) {
  var lines = [];
  var seen = {};
  var list = payload && payload.data && payload.data.list ? payload.data.list : [];
  for (var i = 0; i < list.length; i++) {
    var entries;
    try {
      entries = JSON.parse(host.preserveIntegers(list[i].resData || "[]"));
    } catch (error) {
      continue;
    }
    if (!entries || !entries.length) continue;
    for (var j = 0; j < entries.length; j++) {
      var entry = entries[j];
      var episodes = [];
      var orders = {};
      var signature = "";
      var pairs = splitEpisodes(entry.url);
      for (var k = 0; k < pairs.length; k++) {
        var address = fixMediaUrl(pairs[k].url);
        if (!address) continue;
        var name = clean(pairs[k].name);
        var order = k + 1;
        var numbered = /(\d+)/.exec(name);
        if (numbered) {
          var parsed = Number(numbered[1]);
          if (parsed > 0 && parsed <= 100000) order = parsed;
        }
        if (orders[order]) continue;
        orders[order] = true;
        episodes.push({ name: name, url: address, order: order });
        signature += address + "\n";
      }
      if (episodes.length === 0 || seen[signature]) continue;
      seen[signature] = true;
      lines.push({ flag: trim(entry.flag), episodes: episodes });
    }
  }
  lines.sort(function (a, b) { return b.episodes.length - a.episodes.length; });
  if (lines.length > MAX_LINES) lines = lines.slice(0, MAX_LINES);
  return lines;
}

function fetchLines(sourceId, meta) {
  var currentId = meta && meta.currentId ? meta.currentId : sourceId;
  var token = meta && meta.token ? meta.token : "";
  var mType = meta && meta.mType ? meta.mType : "1";

  if (!token) {
    var page = getPage("/play/" + sourceId);
    var parsed = parsePlayPage(page.body, sourceId);
    currentId = parsed.currentId;
    token = parsed.token;
    mType = parsed.mType;
  }
  var signed = signToken(currentId, token);
  if (!signed) throw new Error("爱看机器人播放令牌无效，请刷新详情");
  if (!mType) mType = "1";

  var address = BASE + "/api/getResN?videoId=" + encodeURIComponent(currentId) +
    "&mtype=" + encodeURIComponent(mType) + "&token=" + encodeURIComponent(signed);
  var response = host.fetch({
    url: address,
    headers: {
      "User-Agent": UA,
      "Referer": BASE + "/play/" + sourceId,
      "Accept": "application/json, text/plain, */*",
    },
    limit: 4 << 20,
  });
  var payload;
  try {
    payload = JSON.parse(host.preserveIntegers(response.body));
  } catch (error) {
    throw new Error("爱看机器人线路返回无法解析");
  }
  if (payload.state !== 1) {
    throw new Error("爱看机器人线路获取失败：" + (trim(payload.message) || "unauthorized"));
  }
  var lines = parseLines(payload);
  if (lines.length === 0) throw new Error("爱看机器人暂无可播放线路");
  return lines;
}

// 带 10 分钟缓存的线路入口；实例间变量不共享，必须走 host.cacheSet
function cachedLines(sourceId, meta) {
  var key = "ikanbot-lines-" + sourceId;
  var cached = host.cacheGet(key);
  if (cached) {
    try {
      var lines = JSON.parse(cached);
      if (lines && lines.length) return lines;
    } catch (error) {
      host.cacheSet(key, null, 0);
    }
  }
  var fresh = fetchLines(sourceId, meta);
  host.cacheSet(key, JSON.stringify(fresh), LINE_TTL_MS);
  return fresh;
}

function lineEpisode(line, order) {
  for (var i = 0; i < line.episodes.length; i++) {
    if (line.episodes[i].order === order) return line.episodes[i];
  }
  if (line.episodes.length === 1 && order === 1) return line.episodes[0];
  return null;
}

// ---------------- 详情 / 必需导出 ----------------

function parsePlayPage(body, sourceId) {
  var root = host.parseHtml(body);
  var titleNode = first(root, function (node) { return node.tag === "h1" && attr(node, "id") === "video_title"; });
  var title = titleNode ? clean(nodeText(titleNode)) : "";
  if (!title) throw new Error("爱看机器人详情缺少视频名称");

  var cover = "";
  var coverNode = first(root, function (node) {
    return node.tag === "img" && hasClass(node, "cover") && attr(node, "data-src");
  });
  if (coverNode) cover = fixUrl(attr(coverNode, "data-src"));
  if (!cover) {
    var anyImage = first(root, function (node) { return node.tag === "img" && attr(node, "data-src"); });
    if (anyImage) cover = fixUrl(attr(anyImage, "data-src"));
  }

  function hidden(id) {
    var node = first(root, function (item) {
      return item.tag === "input" && attr(item, "id") === id;
    });
    return node ? trim(attr(node, "value")) : "";
  }
  var currentId = hidden("current_id") || sourceId;
  var token = hidden("e_token");
  var mType = hidden("mtype") || "1";
  if (!currentId || !token) throw new Error("爱看机器人缺少播放令牌，请刷新页面重试");

  var metas = findAll(root, function (node) { return hasClass(node, "meta") && node.tag === "h3"; });
  var texts = [];
  for (var i = 0; i < metas.length; i++) {
    var value = clean(nodeText(metas[i]));
    if (value) texts.push(value);
  }

  return {
    title: title,
    cover: cover,
    desc: texts.join(" · "),
    currentId: currentId,
    token: token,
    mType: mType,
    texts: texts,
  };
}

function categories(force) {
  return CATEGORIES;
}

// Filter framework: the /hot section is keyed by a tag in the URL itself
// (/hot/index-movie-<tag>.html). TV tags are already separate categories in
// this module, so only movie categories get an extra "tag" group whose
// options are the site's own movie tags (scraped live, fixed list as
// fallback). Picking a tag just swaps the tag segment of the list URL; with
// no pick the request is exactly the old one.
var MOVIE_TAGS = ["热门", "最新", "华语", "欧美", "韩国", "日本", "动作", "喜剧", "爱情", "科幻", "悬疑", "恐怖", "文艺", "经典", "豆瓣高分", "豆瓣top250", "冷门佳片"];

function movieTags() {
  try {
    var cached = host.cacheGet("movieTags");
    if (cached) {
      var parsed = JSON.parse(cached);
      if (parsed && parsed.length >= 3) return parsed;
    }
  } catch (error) {}
  var tags = [];
  var seen = {};
  try {
    var result = getPage("/hot/index-movie-" + encodeURIComponent("热门") + ".html");
    var pattern = /href="\/hot\/index-movie-([^"/]+)\.html"/g;
    var match;
    while ((match = pattern.exec(result.body)) !== null) {
      var tag = match[1];
      try { tag = decodeURIComponent(tag); } catch (error) {}
      tag = trim(tag);
      if (!tag || tag.indexOf("-p-") >= 0 || seen[tag]) continue;
      seen[tag] = true;
      tags.push(tag);
    }
  } catch (error) {}
  if (tags.length < 3) tags = MOVIE_TAGS.slice();
  try { host.cacheSet("movieTags", JSON.stringify(tags), 60 * 60 * 1000); } catch (error) {}
  return tags;
}

function filters(category) {
  var cat = category == null ? "" : String(category).trim();
  if (cat.indexOf("movie-") !== 0) return [];
  var tags;
  try {
    tags = movieTags();
  } catch (error) {
    tags = MOVIE_TAGS.slice();
  }
  var options = [{ id: "", name: "默认" }];
  for (var i = 0; i < tags.length; i++) {
    options.push({ id: tags[i], name: tags[i] });
  }
  return [{ id: "tag", name: "分类", options: options }];
}

function catalogPage(page, category, filters) {
  var current = page > 0 ? page : 1;
  var cat = category == null ? "" : String(category).trim();
  if (!validCategory(cat)) throw new Error("爱看机器人内容分类无效");
  if (cat === "") cat = CATEGORIES[0].id;

  var effective = cat;
  if (filters && typeof filters === "object" && cat.indexOf("movie-") === 0) {
    var wanted = trim(filters.tag || "");
    if (wanted && movieTags().indexOf(wanted) >= 0) effective = "movie-" + wanted;
  }

  var path = current > 1 ? "/hot/index-" + effective + "-p-" + current + ".html" : "/hot/index-" + effective + ".html";
  var result = getPage(path);
  var items = parseCards(result.root, effective);
  if (items.length === 0) return { items: [], hasMore: false };
  return { items: items, hasMore: current < pageCount(result.body, current, items.length) };
}

function search(page, query) {
  var keyword = trim(query);
  if (!keyword || keyword.length > 256) return { items: [], hasMore: false };
  if (page > 1) return { items: [], hasMore: false };
  var result = getPage("/search?q=" + encodeURIComponent(keyword));
  return { items: parseSearchCards(result.root), hasMore: false };
}

function episodeTitle(episode, order, total) {
  var name = trim(episode.name || "");
  var numbered = /(\d+)/.exec(name);
  if (numbered) {
    var parsed = Number(numbered[1]);
    if (parsed > 0 && parsed <= 100000) return String(parsed);
  }
  if (total <= 1) return "1";
  return name !== "" ? name : String(order);
}

function detail(sourceId) {
  var id = trim(sourceId);
  if (!numericId(id)) throw new Error("爱看机器人视频 ID 无效");
  var result = getPage("/play/" + id);
  var pageMeta = parsePlayPage(result.body, id);
  var lines = cachedLines(id, pageMeta);
  var primary = lines[0];

  var chapters = [];
  var seenOrder = {};
  for (var i = 0; i < primary.episodes.length; i++) {
    var episode = primary.episodes[i];
    var order = episode.order > 0 ? episode.order : i + 1;
    if (seenOrder[order]) continue;
    seenOrder[order] = true;
    var title = episodeTitle(episode, order, primary.episodes.length);
    chapters.push({
      id: host.chapterId(id, String(order)),
      source: host.source,
      title: title.slice(0, 128),
      currentEpisode: order,
      videoUrl: episode.url,
      pageUrl: BASE + "/play/" + id,
      referer: BASE + "/",
    });
  }
  chapters.sort(function (a, b) {
    return (Number(a.currentEpisode) || 0) - (Number(b.currentEpisode) || 0);
  });
  if (chapters.length === 0) throw new Error("爱看机器人暂无可播放分集");

  var tags = [];
  var year = "";
  var texts = pageMeta.texts || [];
  for (var j = 0; j < texts.length; j++) {
    if (!year && /^(19|20)\d{2}$/.test(texts[j])) year = texts[j];
    if (texts[j].indexOf("/") >= 0) tags.push(texts[j].slice(0, 64));
  }

  var drama = {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: pageMeta.title,
    name: pageMeta.title,
    desc: pageMeta.desc.slice(0, 12000),
    intro: pageMeta.desc.slice(0, 12000),
    cover: pageMeta.cover,
    onlineDate: year,
    tags: tags,
    totalEpisode: chapters.length,
    channelName: "爱看机器人",
  };
  // 主演陣容（detail 合約可選欄 cast）：站方無標籤，h3.meta 最後一項
  // 是「導演/演員1，演員2，...」純文字（無頭像／角色）；取「/」之後
  // 以逗號拆名。無「/」或拆唔出名就唔設 cast。
  var cast = [];
  var creditText = texts.length ? texts[texts.length - 1] : "";
  var slash = creditText.indexOf("/");
  if (slash >= 0) {
    var creditNames = creditText.slice(slash + 1).split(/[,，、]+/);
    for (var c = 0; c < creditNames.length && cast.length < 30; c++) {
      var creditName = trim(creditNames[c]);
      if (creditName) cast.push({ name: creditName });
    }
  }
  if (cast.length > 0) drama.cast = cast;

  return {
    drama: drama,
    chapters: chapters,
  };
}

function preferPlayable(options, referer) {
  var limit = options.length;
  for (var i = 0; i < limit; i++) {
    try {
      var result = host.fetchPlaylist({ url: options[i].url, referer: referer });
      if (result && String(result.playlist || "").indexOf("#EXTM3U") >= 0) {
        if (i > 0) {
          var picked = options.splice(i, 1)[0];
          options.unshift(picked);
        }
        return options;
      }
    } catch (error) {}
  }
  return options;
}

function resolveMedia(task) {
  var dramaId = String(task.dramaId || "");
  var split = dramaId.indexOf(":");
  var sourceId = split > 0 ? dramaId.slice(split + 1) : dramaId;
  if (!numericId(sourceId)) throw new Error("爱看机器人播放分集信息无效，请刷新详情");

  var chapter = task.chapter || {};
  var chapterId = String(chapter.id || "");
  var prefix = host.source + ":" + sourceId + ":";
  if (chapterId.indexOf(prefix) !== 0) throw new Error("爱看机器人播放分集信息无效，请刷新详情");
  var payload = chapterId.slice(prefix.length);
  var referer = trim(chapter.referer) || BASE + "/";

  var options = [];
  var seen = {};
  var order = Number(payload);
  if (order > 0 && order <= 100000 && isFinite(order)) {
    var lines = cachedLines(sourceId, null);
    for (var i = 0; i < lines.length; i++) {
      var episode = lineEpisode(lines[i], order);
      if (!episode || seen[episode.url]) continue;
      seen[episode.url] = true;
      options.push({
        url: episode.url,
        referer: referer,
        quality: lineQuality(lines[i].flag),
      });
    }
  }

  // 兜底：旧格式分集 ID 直接存地址，或线路接口临时失败时用详情地址
  if (options.length === 0) {
    var direct = fixMediaUrl(payload) || fixMediaUrl(chapter.videoUrl);
    if (direct) options.push({ url: direct, referer: referer });
  }
  if (options.length === 0) throw new Error("爱看机器人该集没有可用线路，请刷新详情");
  preferPlayable(options, referer);

  // 注意：根对象必须新建，不能直接用 options[0] 再把 options 挂回它的 variants，
  // 否则 media.variants[0] === media 形成循环引用，宿主序列化时报错。
  var primary = options[0];
  var media = { url: primary.url, referer: primary.referer };
  media.variants = options.slice();
  return media;
}

// ---------------- 扩展 API（1.0.81）----------------
// suggestions / recommendations / coverAddress / extraMetadata。
// 所有新抓取都走既有 getPage（/play/ 页自动换 Google Referer 绕 CF 托管
// 质询），不新增裸 fetch。quick call（validRecommendation /
// needsExtraMetadata）绝不碰网络。既有函数行为不变，以下纯新增。

var SUGGEST_TTL_MS = 10 * 60 * 1000;
var SUGGEST_LIMIT = 10;

function extCacheGet(key) {
  try {
    var raw = host.cacheGet(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

function extCacheSet(key, value, ttl) {
  try {
    host.cacheSet(key, JSON.stringify(value), ttl);
  } catch (error) {}
}

function extSourceId(drama, id) {
  var sid = trim(id);
  if (!sid && drama && typeof drama === "object") sid = trim(drama.sourceId);
  if (!sid && drama && typeof drama === "object") {
    var full = trim(drama.id);
    var prefix = host.source + ":";
    if (full.indexOf(prefix) === 0) sid = full.slice(prefix.length);
  }
  return sid;
}

function extIsArray(value) {
  return Object.prototype.toString.call(value) === "[object Array]";
}

// 站方无自动补全、无热词 UI：suggestions 只能取 /search?q= 第一页标题，
// 单次抓取约 0.9s，属贵操作。按查询词缓存 10 分钟、少于 2 字不抓、
// 任何失败都回 []（打字时绝不抛错、绝不冒 CF/重验错误）。
function suggestions(query) {
  try {
    if (typeof query !== "string") return [];
    var keyword = trim(query);
    if (!keyword || keyword.length < 2 || keyword.length > 256) return [];
    var key = "ikanbot-suggest-" + keyword;
    var memo = extCacheGet(key);
    if (extIsArray(memo)) return memo;
    var result = getPage("/search?q=" + encodeURIComponent(keyword));
    var cards = parseSearchCards(result.root);
    var out = [];
    var seenTitles = {};
    for (var i = 0; i < cards.length && out.length < SUGGEST_LIMIT; i++) {
      var title = trim(cards[i].title);
      if (!title || title === keyword || seenTitles[title]) continue;
      seenTitles[title] = true;
      out.push(title);
    }
    extCacheSet(key, out, SUGGEST_TTL_MS);
    return out;
  } catch (error) {
    return [];
  }
}

// 推荐 genre："" / "find_drama"（app 推荐流固定 token）/ 未知值一律回落
// CATEGORIES[0]（默认 rail）；既有分类原样用；movie-<站方电影标签> 走
// catalogPage 的 tag 筛选路径。validRecommendation 只查静态表，不碰网络，
// 且绝不因 genre 抛错（app 先调它、忽略返回值，但抛错会杀掉整条推荐源）。
function recGenreCategory(genre) {
  var value = genre == null ? "" : String(genre).trim();
  if (value === "") return CATEGORIES[0].id;
  if (validCategory(value)) return value;
  if (value.indexOf("movie-") === 0 && MOVIE_TAGS.indexOf(value.slice(6)) >= 0) return value;
  return CATEGORIES[0].id;
}

function validRecommendation(genre, cursor) {
  recGenreCategory(genre);
  return true;
}

function recommendations(genre, cursor, seen) {
  var category = recGenreCategory(genre);

  var page = 1;
  if (typeof cursor === "number" && cursor > 0 && isFinite(cursor)) {
    page = Math.floor(cursor);
  } else if (cursor && typeof cursor === "object" && typeof cursor.page === "number" && cursor.page > 0) {
    page = Math.floor(cursor.page);
  }

  var exclude = {};
  if (extIsArray(seen)) {
    for (var i = 0; i < seen.length; i++) exclude[String(seen[i])] = true;
  } else if (seen && typeof seen === "object") {
    for (var k in seen) {
      if (Object.prototype.hasOwnProperty.call(seen, k)) {
        exclude[k] = true;
        if (typeof seen[k] === "string") exclude[seen[k]] = true;
      }
    }
  }

  // 整页都被 seen 滤光时顺手多翻至多 2 页，避免 app 因「无新推荐」报错。
  var items = [];
  var hasMore = false;
  var current = page;
  for (var attempt = 0; attempt < 3; attempt++) {
    var result = validCategory(category)
      ? catalogPage(current, category)
      : catalogPage(current, "movie-热门", { tag: category.slice(6) });
    hasMore = !!result.hasMore;
    for (var j = 0; j < result.items.length; j++) {
      var item = result.items[j];
      if (exclude[item.id] || exclude[item.sourceId]) continue;
      items.push(item);
    }
    if (items.length > 0 || !hasMore) break;
    current++;
  }
  return { items: items, cursor: current + 1, hasMore: hasMore };
}

// 封面：已有封面直接回（零抓取）；否则抓 /play/<id>（经 getPage 的 CF
// Referer 规避）取 parsePlayPage 的 cover，省掉 detail() 的线路接口与签名。
function coverAddress(drama, id) {
  if (drama && typeof drama === "object" && trim(drama.cover)) return trim(drama.cover);
  var sid = extSourceId(drama, id);
  if (!numericId(sid)) throw new Error("爱看机器人视频 ID 无效");
  var result = getPage("/play/" + sid);
  var pageMeta = parsePlayPage(result.body, sid);
  return pageMeta.cover || "";
}

// app 传入的是 LibraryDrama：简介字段是 description（不是 intro），
// 标签是 tags。只按 detail() 真能提供的字段判定：description + tags。
function needsExtraMetadata(drama) {
  if (!drama || typeof drama !== "object") return false;
  var desc = trim(drama.description) || trim(drama.desc) || trim(drama.intro);
  var hasTags = extIsArray(drama.tags) && drama.tags.length > 0;
  return !desc || !hasTags;
}

// 精简补丁：只抓 /play/<id> 解析 desc/tags/year/cover，不碰线路接口
// （totalEpisode 要线路数据，故意不补）。失败回 null，不抛错。
function extraMetadata(drama, id) {
  try {
    var sid = extSourceId(drama, id);
    if (!numericId(sid)) return null;
    var result = getPage("/play/" + sid);
    var pageMeta = parsePlayPage(result.body, sid);
    var patch = { id: host.dramaId(sid), sourceId: sid, source: host.source };
    var desc = trim(pageMeta.desc).slice(0, 12000);
    if (desc) {
      patch.desc = desc;
      patch.intro = desc;
    }
    var tags = [];
    var year = "";
    var texts = pageMeta.texts || [];
    for (var i = 0; i < texts.length; i++) {
      if (!year && /^(19|20)\d{2}$/.test(texts[i])) year = texts[i];
      if (texts[i].indexOf("/") >= 0 && tags.length < 24) tags.push(texts[i].slice(0, 64));
    }
    if (tags.length > 0) patch.tags = tags;
    if (year) patch.onlineDate = year;
    if (pageMeta.cover) {
      patch.cover = pageMeta.cover;
      patch.coverUrl = pageMeta.cover;
    }
    if (pageMeta.title) {
      patch.title = pageMeta.title;
      patch.name = pageMeta.title;
    }
    return patch;
  } catch (error) {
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
  coverAddress: coverAddress,
  needsExtraMetadata: needsExtraMetadata,
  extraMetadata: extraMetadata,
};
