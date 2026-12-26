var BASE = "https://www.jxw888.cn";
var UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1";
var CATEGORIES = [
  { id: "1", name: "电影" },
  { id: "2", name: "连续剧" },
  { id: "3", name: "综艺" },
  { id: "4", name: "动漫" },
  { id: "46", name: "短剧" },
  { id: "35", name: "电影解说" },
  { id: "36", name: "体育" }
];

function clean(value) {
  return String(value || "")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function unesc(value) {
  return String(value || "")
    .replace(/\\u0026/g, "&")
    .replace(/\\\//g, "/")
    .replace(/\\"/g, "\"");
}

function abs(value) {
  var url = String(value || "").trim();
  if (!url) {
    return "";
  }
  if (/^https?:\/\//i.test(url)) {
    return url;
  }
  if (url.indexOf("//") === 0) {
    return "https:" + url;
  }
  return BASE + (url.charAt(0) === "/" ? url : "/" + url);
}

function fetchPage(url, referer) {
  var headers = {
    "User-Agent": UA,
    "Accept-Language": "zh-CN,zh;q=0.9"
  };
  if (referer) {
    headers.Referer = referer;
  } else {
    headers.Referer = BASE + "/";
  }
  var res = host.fetch({
    url: url,
    headers: headers,
    timeoutMs: 20000,
    limit: 4 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  if (res.status < 200 || res.status >= 300 || !res.body) {
    throw new Error("咸鱼影视站点返回 HTTP " + res.status);
  }
  return { body: String(res.body), url: res.url || url };
}

function walk(node, visit) {
  if (!node) {
    return;
  }
  visit(node);
  var children = node.children || [];
  for (var i = 0; i < children.length; i++) {
    walk(children[i], visit);
  }
}

function collect(root, predicate) {
  var items = [];
  walk(root, function (node) {
    if (node && node.tag && predicate(node)) {
      items.push(node);
    }
  });
  return items;
}

function first(root, predicate) {
  var found = null;
  walk(root, function (node) {
    if (!found && node && node.tag && predicate(node)) {
      found = node;
    }
  });
  return found;
}

function hasClass(node, name) {
  var value = node && node.attrs ? String(node.attrs.class || "") : "";
  return (" " + value + " ").indexOf(" " + name + " ") >= 0;
}

function attr(node, name) {
  return node && node.attrs ? String(node.attrs[name] || "") : "";
}

function text(node) {
  if (!node) {
    return "";
  }
  var out = node.tag ? "" : String(node.text || "");
  var children = node.children || [];
  for (var i = 0; i < children.length; i++) {
    out += text(children[i]);
  }
  return out;
}

function parseList(html) {
  var root = host.parseHtml(html);
  var cards = collect(root, function (node) {
    return node.tag === "a" && hasClass(node, "card");
  });
  var items = [];
  var seen = {};
  for (var i = 0; i < cards.length; i++) {
    var card = cards[i];
    var match = /\/detail\/(\d+)\.html/.exec(attr(card, "href"));
    if (!match || seen[match[1]]) {
      continue;
    }
    var nameNode = first(card, function (node) {
      return hasClass(node, "nm");
    });
    var title = clean(text(nameNode)) || clean(attr(card, "title"));
    if (!title) {
      continue;
    }
    var image = first(card, function (node) {
      return node.tag === "img";
    });
    var cover = image ? abs(attr(image, "src") || attr(image, "data-src")) : "";
    var remarkNode = first(card, function (node) {
      return hasClass(node, "rm");
    });
    var remark = clean(text(remarkNode));
    seen[match[1]] = true;
    items.push({
      id: host.dramaId(match[1]),
      source: host.source,
      sourceId: match[1],
      title: title,
      name: title,
      cover: cover,
      desc: remark,
      intro: remark,
      remark: remark
    });
  }
  return items;
}

function validCategory(category) {
  var value = String(category || "");
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === value) {
      return true;
    }
  }
  return value === "" || value === "home";
}

function categories() {
  return CATEGORIES.slice();
}

function catalogPage(page, category) {
  var current = page > 0 ? Math.floor(page) : 1;
  var cat = String(category || "1").replace(/[^0-9]/g, "") || "1";
  if (!validCategory(cat)) {
    throw new Error("咸鱼影视没有分类 " + category);
  }
  var url = BASE + "/list/" + cat + (current > 1 ? "-" + current : "") + ".html";
  var result = fetchPage(url);
  var items = parseList(result.body);
  return { items: items, page: current, hasMore: items.length > 0 };
}

function search(page, query) {
  var keyword = clean(query);
  var current = page > 0 ? Math.floor(page) : 1;
  if (!keyword) {
    return { items: [], page: current, hasMore: false };
  }
  var url = BASE + "/?wd=" + encodeURIComponent(keyword) + (current > 1 ? "&page=" + current : "");
  var result = fetchPage(url);
  var items = parseList(result.body);
  return { items: items, page: current, hasMore: items.length > 0 };
}

function extractJson(html) {
  var key = "\"lines\":[";
  var idx = html.indexOf(key);
  if (idx < 0) {
    return null;
  }
  var start = html.lastIndexOf("{\"id\":", idx);
  if (start < 0) {
    start = html.lastIndexOf("{", idx);
  }
  var depth = 0;
  var inString = false;
  var escaped = false;
  for (var i = start; i < html.length; i++) {
    var ch = html.charAt(i);
    if (inString) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === "\"") {
        inString = false;
      }
      continue;
    }
    if (ch === "\"") {
      inString = true;
      continue;
    }
    if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(html.slice(start, i + 1));
        } catch (error) {
          return null;
        }
      }
    }
  }
  return null;
}

function fetchDetail(vid) {
  var errors = [];
  var urls = [
    BASE + "/detail/" + vid + "-1-0.html",
    BASE + "/detail/" + vid + ".html"
  ];
  for (var i = 0; i < urls.length; i++) {
    try {
      var html = fetchPage(urls[i], BASE + "/").body;
      var data = extractJson(html);
      if (data) {
        return { data: data, pageUrl: urls[i] };
      }
    } catch (error) {
      errors.push(error.message);
    }
  }
  throw new Error("咸鱼影视详情数据解析失败" + (errors.length ? "：" + errors[0] : ""));
}

function isDirectM3u8(url) {
  return /\.m3u8(\?|$)/i.test(url);
}

function bestLineIndex(lines) {
  var best = -1;
  var bestCount = 0;
  var bestDirect = 0;
  for (var i = 0; i < lines.length; i++) {
    var episodes = lines[i] && lines[i].eps ? lines[i].eps : [];
    var direct = 0;
    for (var j = 0; j < episodes.length; j++) {
      if (episodes[j] && isDirectM3u8(unesc(episodes[j].u))) {
        direct++;
      }
    }
    if (episodes.length > bestCount || (episodes.length === bestCount && direct > bestDirect)) {
      best = i;
      bestCount = episodes.length;
      bestDirect = direct;
    }
  }
  return best;
}

function detail(sourceId) {
  var vid = String(sourceId || "").replace(/[^0-9]/g, "");
  if (!vid) {
    throw new Error("咸鱼影视缺少影片 id");
  }
  var result = fetchDetail(vid);
  var data = result.data;
  var pageUrl = result.pageUrl;
  var lines = data.lines || [];
  var lineIndex = bestLineIndex(lines);
  if (lineIndex < 0) {
    throw new Error("咸鱼影视没有可播放的线路");
  }
  var line = lines[lineIndex];
  var episodes = line.eps || [];
  var chapters = [];
  var total = 0;
  for (var i = 0; i < episodes.length; i++) {
    var episode = episodes[i] || {};
    var url = unesc(episode.u);
    if (!url) {
      continue;
    }
    total++;
    var number = chapters.length + 1;
    chapters.push({
      id: host.chapterId(vid, lineIndex + "|" + i),
      source: host.source,
      title: clean(episode.t) || ("第" + number + "集"),
      currentEpisode: number,
      pageUrl: pageUrl,
      referer: pageUrl
    });
  }
  if (!chapters.length) {
    throw new Error("咸鱼影视没有可播放的集数");
  }
  var tags = [];
  var fields = [data.year, data.area, data.class, data.director, data.actor];
  for (var f = 0; f < fields.length; f++) {
    var value = clean(fields[f]);
    if (value) {
      tags.push(value);
    }
  }
  var title = clean(data.name) || ("影片 " + vid);
  var desc = clean(data.content) || clean(data.remarks);
  return {
    drama: {
      id: host.dramaId(vid),
      source: host.source,
      sourceId: vid,
      title: title,
      name: title,
      cover: abs(data.pic),
      desc: desc,
      intro: desc,
      tags: tags,
      totalEpisode: chapters.length,
      episodeCount: chapters.length,
      remark: clean(data.remarks)
    },
    chapters: chapters
  };
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var parts = String(chapter.id || "").split(":");
  var vid = parts.length >= 2 ? parts[1].replace(/[^0-9]/g, "") : "";
  if (!vid && chapter.pageUrl) {
    var match = /\/detail\/(\d+)/.exec(String(chapter.pageUrl));
    vid = match ? match[1] : "";
  }
  if (!vid) {
    throw new Error("咸鱼影视缺少播放参数");
  }
  var key = parts.length >= 3 ? parts.slice(2).join(":") : "";
  var keyParts = key.split("|");
  var lineIndex = parseInt(keyParts[0], 10);
  var episodeIndex = parseInt(keyParts[1], 10);
  if (!isFinite(lineIndex) || lineIndex < 0) {
    lineIndex = 0;
  }
  if (!isFinite(episodeIndex) || episodeIndex < 0) {
    episodeIndex = 0;
  }
  var result = fetchDetail(vid);
  var data = result.data;
  var pageUrl = result.pageUrl;
  var lines = data.lines || [];
  var target = "";
  var current = lines[lineIndex] && lines[lineIndex].eps ? lines[lineIndex].eps[episodeIndex] : null;
  if (current) {
    target = unesc(current.u);
  }
  if (!target || !isDirectM3u8(target)) {
    var fallback = "";
    for (var li = 0; li < lines.length; li++) {
      var episodes = lines[li] && lines[li].eps ? lines[li].eps : [];
      var candidate = episodes[episodeIndex] ? unesc(episodes[episodeIndex].u) : "";
      if (!candidate) {
        continue;
      }
      if (isDirectM3u8(candidate)) {
        target = candidate;
        fallback = "";
        break;
      }
      if (!fallback) {
        fallback = candidate;
      }
    }
    if (!isDirectM3u8(target) && fallback) {
      target = fallback;
    }
  }
  if (!target) {
    throw new Error("咸鱼影视没有找到播放地址");
  }
  var url = abs(target);
  return {
    url: url,
    referer: pageUrl,
    credentials: {
      userAgent: UA,
      referer: pageUrl
    }
  };
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia
};
