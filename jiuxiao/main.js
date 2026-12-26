var API = "https://jiuxiaozw.com/api";
var SITE = "https://jiuxiaozw.com";
var UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36";
var PAGE_SIZE = 20;
var CATEGORIES = [
  { id: "views", name: "热门总榜", params: { orderBy: "views", order: "desc" } },
  { id: "daily", name: "今日热读", params: { orderBy: "daily_views", order: "desc" } },
  { id: "updated", name: "最近更新", params: { orderBy: "updatedAt", order: "desc" } },
  { id: "created", name: "最新上架", params: { orderBy: "createdAt", order: "desc" } },
  { id: "finished", name: "完结精选", params: { status: "完结", orderBy: "views", order: "desc" } }
];
var GENRES = ["玄幻", "仙侠", "都市", "历史", "科幻", "奇幻", "武侠", "游戏", "军事", "体育", "悬疑", "轻小说", "文学", "诸天无限", "言情", "现实", "未分类"];
var CATEGORY_MAP = {};

for (var gi = 0; gi < GENRES.length; gi++) {
  CATEGORIES.push({
    id: "cat:" + GENRES[gi],
    name: GENRES[gi],
    params: { category: GENRES[gi], orderBy: "views", order: "desc" }
  });
}
CATEGORIES.push({
  id: "fin:仙侠",
  name: "完结仙侠",
  params: { status: "完结", category: "仙侠", orderBy: "views", order: "desc" }
});
CATEGORIES.push({
  id: "fin:玄幻",
  name: "完结玄幻",
  params: { status: "完结", category: "玄幻", orderBy: "views", order: "desc" }
});
for (var ci = 0; ci < CATEGORIES.length; ci++) {
  CATEGORY_MAP[CATEGORIES[ci].id] = CATEGORIES[ci];
}

var BAN = [
  "jiuxiaozw",
  "九霄中文网",
  "程序抓取",
  "转载版本",
  "无弹窗",
  "谷歌搜索",
  "必应搜索",
  "百度搜索",
  "文中插入",
  "插入内容",
  "插入文字",
  "本章中的提示",
  "本章出现的提示",
  "站内正文",
  "站内阅读",
  "本书最新章节",
  "如需继续阅读",
  "如需阅读",
  "欢迎访问",
  "请大家收藏",
  "收藏下本书",
  "阅读不受弹窗",
  "查看完整章节",
  "查看完整内容",
  "本章有缺漏",
  "有缺漏",
  "乱码",
  "阅读完整",
  "完整章节",
  "必应",
  "谷歌",
  "点 com",
  "点com",
  "http",
  "www."
];

function textOf(value) {
  return value === undefined || value === null ? "" : String(value);
}

function plain(value) {
  return textOf(value).replace(/\s+/g, " ").trim();
}

function pageNumber(value) {
  var number = Math.floor(Number(value));
  return isFinite(number) && number >= 1 ? number : 1;
}

function apiGet(path, params) {
  var parts = [];
  var source = params || {};
  for (var key in source) {
    var value = source[key];
    if (value === undefined || value === null || value === "") {
      continue;
    }
    parts.push(encodeURIComponent(key) + "=" + encodeURIComponent(String(value)));
  }
  var url = API + path + (parts.length ? "?" + parts.join("&") : "");
  var res = host.fetch({
    url: url,
    headers: {
      "User-Agent": UA,
      "Accept": "application/json, text/plain, */*",
      "Accept-Language": "zh-CN,zh;q=0.9"
    },
    timeoutMs: 20000,
    limit: 4 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  if (!res || res.body === undefined || res.body === null) {
    throw new Error("九霄接口无响应");
  }
  if (res.status === 404) {
    throw new Error("九霄没有这个内容");
  }
  if (res.status < 200 || res.status >= 300) {
    throw new Error("九霄接口异常（HTTP " + res.status + "）");
  }
  try {
    return JSON.parse(String(res.body));
  } catch (error) {
    throw new Error("九霄接口返回格式异常");
  }
}

function bookTags(book) {
  var tags = [];
  var category = plain(book && book.category);
  var status = plain(book && book.status);
  if (category) {
    tags.push(category);
  }
  if (status) {
    tags.push(status);
  }
  return tags;
}

function bookDrama(book) {
  var id = textOf(book.id || book._id);
  var title = plain(book.title) || id;
  var desc = plain(book.description);
  var cover = textOf(book.cover_image);
  var author = plain(book.author);
  var status = plain(book.status);
  return {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: title,
    name: title,
    cover: cover,
    coverUrl: cover,
    desc: desc,
    intro: desc,
    tags: bookTags(book),
    categoryName: plain(book.category),
    channelName: author,
    author: author,
    remark: status,
    releaseStatus: status
  };
}

function bookList(params, page) {
  var query = {};
  var source = params || {};
  for (var key in source) {
    query[key] = source[key];
  }
  query.page = page;
  query.limit = PAGE_SIZE;
  var data = apiGet("/books", query);
  var rows = Array.isArray(data) ? data : ((data && data.rows) || []);
  var items = [];
  for (var i = 0; i < rows.length; i++) {
    if (rows[i] && textOf(rows[i].id || rows[i]._id)) {
      items.push(bookDrama(rows[i]));
    }
  }
  return { items: items, page: page, hasMore: rows.length >= PAGE_SIZE };
}

function validCategory(category) {
  var id = textOf(category);
  if (!id) {
    return true;
  }
  return !!CATEGORY_MAP[id];
}

function categories() {
  var out = [];
  for (var i = 0; i < CATEGORIES.length; i++) {
    out.push({ id: CATEGORIES[i].id, name: CATEGORIES[i].name });
  }
  return out;
}

function filters() {
  return [];
}

function catalogPage(page, category) {
  var id = textOf(category);
  if (!validCategory(id)) {
    throw new Error("九霄中文网没有分类 " + category);
  }
  var entry = CATEGORY_MAP[id] || CATEGORIES[0];
  return bookList(entry.params, pageNumber(page));
}

function search(page, query) {
  var keyword = plain(query);
  var current = pageNumber(page);
  if (!keyword) {
    return { items: [], page: current, hasMore: false };
  }
  return bookList({ q: keyword }, current);
}

function suggestions(query) {
  var keyword = plain(query);
  if (!keyword || keyword.length > 128) {
    return [];
  }
  try {
    var result = bookList({ q: keyword }, 1);
    var titles = [];
    for (var i = 0; i < result.items.length && titles.length < 8; i++) {
      var title = result.items[i].title;
      if (title && titles.indexOf(title) < 0) {
        titles.push(title);
      }
    }
    return titles;
  } catch (error) {
    return [];
  }
}

function chaptersOf(bookId) {
  var chapters = [];
  var seen = {};
  var offset = 0;
  for (var guard = 0; guard < 10; guard++) {
    var data = apiGet("/books/" + encodeURIComponent(bookId) + "/catalog", {
      offset: offset,
      limit: 2000
    });
    var rows = data && Array.isArray(data.rows) ? data.rows : [];
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var chapterId = textOf(row && row.id);
      if (!chapterId || seen[chapterId]) {
        continue;
      }
      seen[chapterId] = true;
      chapters.push({
        id: host.chapterId(bookId, chapterId),
        source: host.source,
        title: plain(row.title) || ("第" + (chapters.length + 1) + "章"),
        currentEpisode: chapters.length + 1,
        pageUrl: SITE + "/book/" + encodeURIComponent(bookId) + "/" + encodeURIComponent(chapterId),
        referer: SITE + "/book/" + encodeURIComponent(bookId),
        vip: false
      });
    }
    var total = Number(data && data.total) || chapters.length;
    offset += rows.length;
    if (!rows.length || offset >= total) {
      break;
    }
  }
  return chapters;
}

function detail(sourceId) {
  var id = plain(sourceId);
  if (!id) {
    throw new Error("九霄中文网缺少书籍 id");
  }
  var book = apiGet("/books/" + encodeURIComponent(id));
  if (!book || !(book.title || book.id || book._id)) {
    throw new Error("九霄中文网没有找到这一本书");
  }
  var chapters = chaptersOf(id);
  if (!chapters.length) {
    throw new Error("九霄中文网目录为空");
  }
  var drama = bookDrama(book);
  drama.sourceId = id;
  drama.id = host.dramaId(id);
  drama.totalEpisode = chapters.length;
  drama.episodeCount = chapters.length;
  if (book.description) {
    drama.desc = plain(book.description);
    drama.intro = drama.desc;
  }
  return { drama: drama, chapters: chapters };
}

function hasBan(sentence) {
  for (var i = 0; i < BAN.length; i++) {
    if (sentence.indexOf(BAN[i]) >= 0) {
      return true;
    }
  }
  return false;
}

function splitKeep(value, separators) {
  var out = [];
  var buffer = "";
  for (var i = 0; i < value.length; i++) {
    var ch = value.charAt(i);
    buffer += ch;
    if (separators.indexOf(ch) >= 0) {
      out.push(buffer);
      buffer = "";
    }
  }
  if (buffer) {
    out.push(buffer);
  }
  return out;
}

function cleanContent(raw) {
  var text = textOf(raw).replace(/[（(]\s*20\d{2}[.\-/]\d{1,2}[.\-/]\d{1,2}[^）)]*[）)]/g, "");
  var output = [];
  var rawLines = text.split(/\r?\n/);
  for (var li = 0; li < rawLines.length; li++) {
    var line = rawLines[li].replace(/[\s\u3000\u00a0]+/g, " ").trim();
    if (!line || /^[*\-—_=·•~\s]+$/.test(line)) {
      continue;
    }
    var kept = [];
    var sentences = splitKeep(line, "。！？；;!?");
    for (var si = 0; si < sentences.length; si++) {
      var sentence = sentences[si];
      if (!sentence) {
        continue;
      }
      if (!hasBan(sentence)) {
        kept.push(sentence);
        continue;
      }
      var fragments = splitKeep(sentence, "，,、");
      for (var fi = 0; fi < fragments.length; fi++) {
        var fragment = fragments[fi];
        if (fragment && !hasBan(fragment)) {
          kept.push(fragment);
        }
      }
    }
    var cleaned = kept.join("").replace(/^[\s，,、；;：:]+/, "").replace(/[\s，,、]+$/, "").trim();
    if (cleaned && !hasBan(cleaned)) {
      output.push(cleaned);
    }
  }
  return output;
}

function chapterParts(task) {
  var chapter = (task && task.chapter) || {};
  var id = textOf(chapter.id);
  var parts = id.split(":");
  var chapterId = parts.length ? parts[parts.length - 1] : "";
  var bookId = "";
  if (parts.length >= 3) {
    bookId = parts[parts.length - 2];
  }
  if (!bookId) {
    var dramaId = textOf(task && task.dramaId);
    var prefix = host.source + ":";
    if (dramaId.indexOf(prefix) === 0) {
      bookId = dramaId.slice(prefix.length);
    }
  }
  return { bookId: bookId, chapterId: chapterId };
}

function neighbors(bookId, chapterId, hint) {
  var result = {};
  if (!bookId || !chapterId) {
    return result;
  }
  var index = Math.floor(Number(hint));
  var rows = [];
  var found = -1;
  if (isFinite(index) && index >= 1) {
    try {
      var data = apiGet("/books/" + encodeURIComponent(bookId) + "/catalog", {
        offset: index - 1,
        limit: 3
      });
      rows = data && Array.isArray(data.rows) ? data.rows : [];
      for (var i = 0; i < rows.length; i++) {
        if (rows[i] && textOf(rows[i].id) === chapterId) {
          found = i;
          break;
        }
      }
    } catch (error) {
      rows = [];
    }
  }
  if (found < 0) {
    try {
      var full = apiGet("/books/" + encodeURIComponent(bookId) + "/catalog", {
        offset: 0,
        limit: 2000
      });
      rows = full && Array.isArray(full.rows) ? full.rows : [];
      for (var fi = 0; fi < rows.length; fi++) {
        if (rows[fi] && textOf(rows[fi].id) === chapterId) {
          found = fi;
          break;
        }
      }
    } catch (error) {
      rows = [];
    }
  }
  if (found < 0) {
    return result;
  }
  if (found > 0 && rows[found - 1] && rowId(rows[found - 1])) {
    result.prevId = host.chapterId(bookId, rowId(rows[found - 1]));
  }
  if (found + 1 < rows.length && rows[found + 1] && rowId(rows[found + 1])) {
    result.nextId = host.chapterId(bookId, rowId(rows[found + 1]));
  }
  return result;
}

function rowId(row) {
  return textOf(row && row.id);
}

function novelText(task) {
  var info = chapterParts(task);
  if (!info.chapterId) {
    throw new Error("九霄中文网缺少章节 id");
  }
  var data = apiGet("/chapters/" + encodeURIComponent(info.chapterId));
  var paragraphs = cleanContent(data && data.content);
  if (!paragraphs.length) {
    throw new Error("这一章没有返回正文");
  }
  var chapter = (task && task.chapter) || {};
  var result = {
    title: plain(data && data.title) || plain(chapter.title),
    paragraphs: paragraphs
  };
  var next = neighbors(info.bookId, info.chapterId, Number(task && task.index) || 0);
  if (next.nextId) {
    result.nextId = next.nextId;
  }
  if (next.prevId) {
    result.prevId = next.prevId;
  }
  return result;
}

function resolveMedia() {
  throw new Error("小说模块不支援播放，请用小说阅读器");
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  filters: filters,
  catalogPage: catalogPage,
  search: search,
  suggestions: suggestions,
  detail: detail,
  novelText: novelText,
  resolveMedia: resolveMedia
};
