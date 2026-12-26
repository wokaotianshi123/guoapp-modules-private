var BASE = "https://www.dbku.tv";
var UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1";
var CATEGORIES = [
  { id: "1", name: "电影" },
  { id: "2", name: "连续剧" },
  { id: "3", name: "综艺" },
  { id: "4", name: "动漫" },
  { id: "13", name: "陆剧" },
  { id: "14", name: "台泰剧" },
  { id: "15", name: "日韩剧" },
  { id: "21", name: "短剧" }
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

function fetchPage(path) {
  var url = path.indexOf("http") === 0 ? path : BASE + path;
  var res = host.fetch({
    url: url,
    headers: { "User-Agent": UA, "Referer": BASE + "/" },
    timeoutMs: 20000,
    limit: 4 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  if (res.status !== 200 || !res.body) {
    throw new Error("独播库站点返回 HTTP " + res.status);
  }
  return String(res.body);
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
  var anchors = collect(root, function (node) {
    return node.tag === "a" && /\/voddetail\/\d+\.html/.test(attr(node, "href"));
  });
  var items = [];
  var seen = {};
  for (var i = 0; i < anchors.length; i++) {
    var anchor = anchors[i];
    var match = /\/voddetail\/(\d+)\.html/.exec(attr(anchor, "href"));
    if (!match || seen[match[1]]) {
      continue;
    }
    var titleNode = first(anchor, function (node) {
      return hasClass(node, "title");
    });
    var title = clean(attr(anchor, "title") || text(titleNode) || text(anchor));
    if (!title) {
      continue;
    }
    var cover = attr(anchor, "data-original") || attr(anchor, "data-src");
    if (!cover) {
      var image = first(anchor, function (node) {
        return node.tag === "img";
      });
      cover = image ? (attr(image, "data-original") || attr(image, "data-src") || attr(image, "src")) : "";
    }
    cover = abs(cover);
    if (/\/static\/img\/loading\.png$/i.test(cover)) {
      cover = "";
    }
    var tipNode = first(anchor, function (node) {
      return hasClass(node, "pic-text");
    });
    var remark = clean(text(tipNode));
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
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === category) {
      return true;
    }
  }
  return category === "" || category === "home";
}

function categories() {
  return CATEGORIES.slice();
}

function catalogPage(page, category) {
  var current = page > 0 ? Math.floor(page) : 1;
  var cat = String(category || "2").replace(/[^0-9]/g, "") || "2";
  if (!validCategory(cat)) {
    throw new Error("独播库没有分类 " + category);
  }
  var html = fetchPage("/vodshow/" + cat + "--------" + current + "---.html");
  var items = parseList(html);
  return { items: items, page: current, hasMore: items.length > 0 };
}

function search(page, query) {
  var keyword = clean(query);
  if (!keyword) {
    return { items: [], page: 1, hasMore: false };
  }
  var current = page > 0 ? Math.floor(page) : 1;
  var html = fetchPage("/vodsearch/-------------.html?wd=" + encodeURIComponent(keyword));
  var items = parseList(html);
  return { items: items, page: current, hasMore: items.length > 0 };
}

function chapterKey(chapter) {
  var id = chapter && chapter.id ? String(chapter.id) : "";
  var parts = id.split(":");
  return parts.length >= 3 ? parts.slice(2).join(":") : id;
}

function detail(sourceId) {
  var vid = String(sourceId || "").trim();
  if (!/^\d+$/.test(vid)) {
    throw new Error("独播库缺少影片 id");
  }
  var html = fetchPage("/voddetail/" + vid + ".html");
  var root = host.parseHtml(html);
  var titleNode = first(root, function (node) {
    return node.tag === "h1" && hasClass(node, "title");
  }) || first(root, function (node) {
    return node.tag === "h1";
  });
  var title = clean(text(titleNode)) || ("影片 " + vid);
  var coverNode = first(root, function (node) {
    return hasClass(node, "myui-content__thumb");
  });
  var image = coverNode ? first(coverNode, function (node) {
    return node.tag === "img";
  }) : null;
  var cover = image ? abs(attr(image, "data-original") || attr(image, "data-src") || attr(image, "src")) : "";
  if (/\/static\/img\/loading\.png$/i.test(cover)) {
    cover = "";
  }
  var descNode = first(root, function (node) {
    return node.tag === "span" && hasClass(node, "sketch");
  }) || first(root, function (node) {
    return hasClass(node, "myui-content__desc") || hasClass(node, "desc");
  });
  var desc = clean(text(descNode));
  if (!desc) {
    var meta = first(root, function (node) {
      return node.tag === "meta" && String(attr(node, "name") || "").toLowerCase() === "description";
    });
    desc = clean(attr(meta, "content"));
  }

  var anchors = collect(root, function (node) {
    return node.tag === "a" && /\/vodplay\/\d+-\d+-\d+\.html/.test(attr(node, "href"));
  });
  var lines = [];
  var byLine = {};
  for (var i = 0; i < anchors.length; i++) {
    var href = attr(anchors[i], "href");
    var match = /\/vodplay\/(\d+)-(\d+)-(\d+)\.html/.exec(href);
    if (!match || match[1] !== vid) {
      continue;
    }
    var line = match[2];
    var episode = match[3];
    if (!byLine[line]) {
      byLine[line] = [];
      lines.push(line);
    }
    var key = line + "-" + episode;
    var exists = false;
    for (var j = 0; j < byLine[line].length; j++) {
      if (byLine[line][j].key === key) {
        exists = true;
        break;
      }
    }
    if (!exists) {
      byLine[line].push({
        key: key,
        href: abs(href),
        title: clean(text(anchors[i])) || ("第" + episode + "集"),
        episode: parseInt(episode, 10) || 0
      });
    }
  }
  var selected = lines.length ? byLine[lines[0]] : [];
  var chapters = [];
  for (var k = 0; k < selected.length; k++) {
    var entry = selected[k];
    chapters.push({
      id: host.chapterId(vid, entry.key),
      source: host.source,
      title: entry.title,
      currentEpisode: entry.episode || (k + 1),
      pageUrl: entry.href,
      referer: BASE + "/"
    });
  }
  return {
    drama: {
      id: host.dramaId(vid),
      source: host.source,
      sourceId: vid,
      title: title,
      name: title,
      cover: cover,
      desc: desc,
      intro: desc,
      totalEpisode: chapters.length,
      episodeCount: chapters.length
    },
    chapters: chapters
  };
}

function decodePlayUrl(encoded) {
  var bytes = host.base64Decode(encoded);
  var text = host.utf8Decode(bytes);
  try {
    text = decodeURIComponent(text);
  } catch (error) {
    text = String(text);
  }
  text = text.replace(/^(https?):\/{1,2}/i, "$1://");
  return /^https?:\/\//i.test(text) ? text : "";
}

function resolveMedia(task) {
  var chapter = (task && task.chapter) || {};
  var pageUrl = String(chapter.pageUrl || "").trim();
  if (!pageUrl) {
    var key = chapterKey(chapter);
    var parts = key.split("-");
    var vid = "";
    var idParts = String(chapter.id || "").split(":");
    if (idParts.length >= 2) {
      vid = idParts[1];
    }
    if (!vid || parts.length < 2) {
      throw new Error("独播库缺少这一集的播放参数");
    }
    pageUrl = BASE + "/vodplay/" + vid + "-" + parts[0] + "-" + parts[1] + ".html";
  }
  var html = fetchPage(pageUrl);
  var match = /"url"\s*:\s*"([A-Za-z0-9+/=]{20,})"/.exec(html);
  var playUrl = "";
  if (match) {
    try {
      playUrl = decodePlayUrl(match[1]);
    } catch (error) {
      playUrl = "";
    }
  }
  if (!playUrl) {
    var fallback = /https?:\/\/[^"'\s<>]+\.m3u8[^"'\s<>]*/i.exec(html);
    if (fallback) {
      playUrl = clean(fallback[0]);
    }
  }
  if (!playUrl) {
    throw new Error("独播库未找到播放数据");
  }
  return {
    url: playUrl,
    referer: BASE + "/",
    credentials: { userAgent: UA, referer: BASE + "/" }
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
