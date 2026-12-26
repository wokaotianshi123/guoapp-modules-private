(function () {
  var DEFAULT_BASE = "https://www.ptwxz.net";
  var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  var CATEGORIES = [
    { id: "all", name: "最新更新" },
    { id: "full", name: "全本完结" },
    { id: "1", name: "穿越·玄幻" },
    { id: "2", name: "仙侠·修真" },
    { id: "3", name: "都市·异能" },
    { id: "4", name: "军事·架空" },
    { id: "5", name: "网游·竞技" },
    { id: "6", name: "科幻·灵异" },
    { id: "7", name: "侦探·推理" },
    { id: "8", name: "女生·言情" },
    { id: "9", name: "其他·综合" }
  ];
  var CATEGORY_NAMES = {
    all: "最新更新",
    full: "全本完结",
    "1": "穿越·玄幻",
    "2": "仙侠·修真",
    "3": "都市·异能",
    "4": "军事·架空",
    "5": "网游·竞技",
    "6": "科幻·灵异",
    "7": "侦探·推理",
    "8": "女生·言情",
    "9": "其他·综合"
  };
  var NOISE_LINE = /^(?:飘天文学|飄天文學|www\.ptwxz\.net|m\.ptwxz\.net|手机阅读|手機閱讀|上一章|下一章|返回目录|返回目錄|加入书签|加入書籤|章节错误|章節錯誤|推荐本书|推薦本書|请记住本站|請記住本站|最新网址|最新網址|👉|当前浏览器转码失败|閱讀模式|阅读模式|原网页)/i;

  function str(v) {
    return v === undefined || v === null ? "" : String(v);
  }

  function cleanText(v) {
    return str(v).replace(/[\s\u00a0]+/g, " ").trim();
  }

  function decodeHtml(v) {
    return str(v)
      .replace(/&#x([0-9a-f]+);/gi, function (_, code) {
        return String.fromCharCode(parseInt(code, 16));
      })
      .replace(/&#(\d+);/g, function (_, code) {
        return String.fromCharCode(parseInt(code, 10));
      })
      .replace(/&nbsp;/gi, " ")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&amp;/gi, "&");
  }

  function stripTags(v) {
    return cleanText(decodeHtml(str(v).replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<[^>]*>/g, " ")));
  }

  function siteBase() {
    try {
      var settings = host.settings ? host.settings() : null;
      if (settings && settings.baseUrl) return str(settings.baseUrl).replace(/\/+$/, "");
    } catch (e) {}
    return DEFAULT_BASE;
  }

  function absUrl(path) {
    var raw = str(path).trim();
    if (/^https?:\/\//i.test(raw)) return raw;
    return siteBase() + (raw.charAt(0) === "/" ? raw : "/" + raw);
  }

  function pageOf(page) {
    var n = parseInt(page, 10);
    return n > 0 ? n : 1;
  }

  function assertNotChallenge(html) {
    var head = str(html).slice(0, 4096);
    if (/Sorry, you have been blocked|Error 1020|Why have I been blocked/i.test(head)) {
      throw new Error("当前网络被飘天文学拒绝访问（Cloudflare 1020），请更换网络或代理后重试");
    }
    if (/Just a moment|challenges\.cloudflare\.com|cf-browser-verification|cf_chl_opt|访问验证/i.test(head)) {
      throw new Error("飘天文学要求人机验证，请在站源「人机验证」中打开站点完成验证后重试");
    }
  }

  function fetchHtmlOnce(url, referer) {
    var response = host.fetch({
      method: "GET",
      url: url,
      headers: {
        "User-Agent": UA,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9",
        "Referer": referer || siteBase() + "/"
      },
      timeoutMs: 25000,
      followRedirects: true,
      acceptStatus: [200, 301, 302, 403, 404, 410, 500]
    });
    var status = response ? parseInt(response.status, 10) : 0;
    var html = response && response.body ? str(response.body) : "";
    assertNotChallenge(html);
    if (status >= 400 && !html) {
      throw new Error("飘天文学请求失败（HTTP " + status + "）");
    }
    if (status === 403 || status === 503) {
      throw new Error("飘天文学拒绝了请求（HTTP " + status + "）");
    }
    if (!html) throw new Error("飘天文学返回了空页面");
    return html;
  }

  function mirrorCandidates(url) {
    var m = /^(https?:\/\/)([^./]+)(\.[^/]+)([\s\S]*)$/i.exec(url);
    if (!m) return [];
    var suffix = m[3];
    if (!/ptwxz\.net$/i.test(suffix)) return [];
    var current = m[2].toLowerCase();
    var hosts = ["www", "m", "sg", "tw", "hk"];
    var out = [];
    for (var i = 0; i < hosts.length; i++) {
      if (hosts[i] === current) continue;
      out.push(m[1] + hosts[i] + suffix + m[4]);
    }
    return out;
  }

  function requestHtml(url, referer) {
    var candidates = [url].concat(mirrorCandidates(url));
    var lastError = null;
    for (var i = 0; i < candidates.length && i < 5; i++) {
      try {
        return fetchHtmlOnce(candidates[i], referer);
      } catch (e) {
        lastError = e;
        if (!/人机验证|HTTP 403|HTTP 503|1020/.test(str(e && e.message))) throw e;
      }
    }
    throw lastError || new Error("飘天文学请求失败");
  }

  function bookIdOf(sourceId) {
    var raw = str(sourceId).trim();
    var byUrl = /\/(\d{6,20})(?:\/|$|index\.html)/.exec(raw);
    if (byUrl) return byUrl[1];
    var byColon = /(?:^|:)(\d{6,20})$/.exec(raw);
    if (byColon) return byColon[1];
    if (/^\d{6,20}$/.test(raw)) return raw;
    return "";
  }

  function coverOf(bookId) {
    var dir = String(Math.floor(parseInt(bookId, 10) / 1000));
    return absUrl("/files/article/image/" + dir + "/" + bookId + "/" + bookId + "s.jpg");
  }

  function bookItem(bookId, fields) {
    var extra = fields || {};
    var item = {
      id: host.dramaId(bookId),
      source: host.source,
      sourceId: bookId,
      title: extra.title || ("书籍 " + bookId),
      name: extra.title || ("书籍 " + bookId),
      cover: extra.cover || coverOf(bookId),
      coverUrl: extra.cover || coverOf(bookId),
      kind: "novel"
    };
    if (extra.author) item.channelName = extra.author;
    if (extra.category) item.categoryName = extra.category;
    if (extra.status) item.releaseStatus = extra.status;
    if (extra.remark) item.remark = extra.remark;
    if (extra.desc) {
      item.desc = extra.desc;
      item.intro = extra.desc;
    }
    if (extra.totalEpisode) {
      item.totalEpisode = extra.totalEpisode;
      item.episodeCount = extra.totalEpisode;
    }
    return item;
  }

  function parseRows(html) {
    var items = [];
    var seen = {};
    var rowRe = /<ul\b[^>]*>([\s\S]*?)<\/ul>/gi;
    var row;
    while ((row = rowRe.exec(html)) !== null) {
      var block = row[1];
      if (block.indexOf('class="li2"') < 0) continue;
      var link = /<li\b[^>]*class=["']li2["'][^>]*>[\s\S]*?<a\b[^>]*href=["']\/(\d{6,20})\/["'][^>]*>([\s\S]*?)<\/a>/i.exec(block);
      if (!link) continue;
      var bookId = link[1];
      if (seen[bookId]) continue;
      seen[bookId] = true;
      var author = /<li\b[^>]*class=["']li5["'][^>]*>([\s\S]*?)<\/li>/i.exec(block);
      var status = /<li\b[^>]*class=["']li6["'][^>]*>([\s\S]*?)<\/li>/i.exec(block);
      var category = /<li\b[^>]*class=["']li1["'][^>]*>([\s\S]*?)<\/li>/i.exec(block);
      var update = /<li\b[^>]*class=["']li4["'][^>]*>([\s\S]*?)<\/li>/i.exec(block);
      var latest = /<li\b[^>]*class=["']li3["'][^>]*>[\s\S]*?<a\b[^>]*>([\s\S]*?)<\/a>/i.exec(block);
      var remarkParts = [];
      if (author) remarkParts.push("作者 " + stripTags(author[1]));
      if (status) remarkParts.push(stripTags(status[1]));
      if (latest) remarkParts.push("最新 " + stripTags(latest[1]));
      if (update) remarkParts.push(stripTags(update[1]));
      items.push(bookItem(bookId, {
        title: stripTags(link[2]),
        cover: coverOf(bookId),
        author: author ? stripTags(author[1]) : "",
        category: category ? stripTags(category[1]) : "",
        status: status ? stripTags(status[1]) : "",
        remark: remarkParts.join(" · "),
        desc: remarkParts.join(" · ")
      }));
    }
    return items;
  }

  function hasNextPage(html, page) {
    var next = "_" + (page + 1) + ".html";
    var re = new RegExp('href=["\'][^"\']*' + next.replace(/\./g, "\\.") + '["\']', "i");
    return re.test(html);
  }

  function listPath(page, category) {
    var c = str(category).trim() || "all";
    if (c === "all") return "/piaotianallbook_" + page + ".html";
    if (c === "full") return "/piaotianfull_" + page + ".html";
    if (!/^\d+$/.test(c)) throw new Error("飘天文学没有分类 " + c);
    return "/piaotiansort_" + c + "_" + page + ".html";
  }

  function categories() {
    return CATEGORIES;
  }

  function validCategory(category) {
    var c = str(category).trim();
    if (!c) return true;
    return !!CATEGORY_NAMES[c];
  }

  function catalogPage(page, category) {
    var p = pageOf(page);
    var html = requestHtml(absUrl(listPath(p, category)));
    var items = parseRows(html);
    if (!items.length) throw new Error("飘天文学列表页未能解析（可能被站点风控拦截或页面改版），请稍后重试");
    return { items: items, hasMore: items.length > 0 && hasNextPage(html, p) };
  }

  function rankingPath(boardId, page) {
    var board = str(boardId).replace(/[^a-z]/gi, "") || "allvisit";
    return "/piaotiantop_" + board + "_" + page + ".html";
  }

  function rankingPage(boardId, page) {
    var p = pageOf(page);
    var html = requestHtml(absUrl(rankingPath(boardId, p)));
    var items = parseRows(html);
    if (!items.length) throw new Error("飘天文学榜单页未能解析（可能被站点风控拦截或页面改版），请稍后重试");
    return { items: items, hasMore: items.length > 0 && hasNextPage(html, p) };
  }

  function parseSearchPage(html) {
    var items = parseRows(html);
    if (items.length) return items;
    var seen = {};
    var re = /<a\b[^>]*href=["']\/(\d{6,20})\/["'][^>]*>([\s\S]*?)<\/a>/gi;
    var m;
    while ((m = re.exec(html)) !== null) {
      var bookId = m[1];
      var title = stripTags(m[2]);
      if (!title || seen[bookId]) continue;
      seen[bookId] = true;
      items.push(bookItem(bookId, { title: title, cover: coverOf(bookId) }));
    }
    return items;
  }

  function search(page, query) {
    var keyword = cleanText(query);
    if (!keyword) return { items: [], hasMore: false };
    var p = pageOf(page);
    var body = "searchtype=articlename&searchkey=" + encodeURIComponent(keyword) + "&page=" + p;
    var response = host.fetch({
      method: "POST",
      url: absUrl("/modules/article/search.php"),
      headers: {
        "User-Agent": UA,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9",
        "Content-Type": "application/x-www-form-urlencoded",
        "Referer": siteBase() + "/"
      },
      body: body,
      timeoutMs: 25000,
      followRedirects: true,
      acceptStatus: [200, 301, 302, 403, 404, 500]
    });
    var status = response ? parseInt(response.status, 10) : 0;
    var html = response && response.body ? str(response.body) : "";
    if (status === 403 || status === 503) {
      throw new Error("飘天文学搜索被拦截（HTTP " + status + "），请稍后重试");
    }
    assertNotChallenge(html);
    var items = parseSearchPage(html);
    return { items: items, hasMore: items.length > 0 && hasNextPage(html, p) };
  }

  function metaDescription(html) {
    var m = /<meta\b[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["']/i.exec(html);
    return m ? decodeHtml(m[1]) : "";
  }

  function parseBookPage(html, bookId) {
    var titleMatch = /<div\b[^>]*class=["'][^"']*\btitle\b[^"']*["'][^>]*>\s*<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html) || /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
    var title = titleMatch ? stripTags(titleMatch[1]) : "";
    var authorMatch = /作者<\/div>\s*<div\b[^>]*class=["']xsxq_2["'][^>]*>[\s\S]*?<a\b[^>]*>([\s\S]*?)<\/a>/i.exec(html) || /作者<\/div>\s*<div\b[^>]*class=["']xsxq_2["'][^>]*>([\s\S]*?)<\/div>/i.exec(html);
    var statusMatch = /进程<\/div>\s*<div\b[^>]*class=["']xsxq_2["'][^>]*>([\s\S]*?)<\/div>/i.exec(html) || /状态<\/div>\s*<div\b[^>]*class=["']xsxq_2["'][^>]*>([\s\S]*?)<\/div>/i.exec(html);
    var categoryMatch = /类别<\/div>\s*<div\b[^>]*class=["']xsxq_2["'][^>]*>([\s\S]*?)<\/div>/i.exec(html);
    var updateMatch = /更新<\/div>\s*<div\b[^>]*class=["']xsxq_4["'][^>]*>([\s\S]*?)<\/div>/i.exec(html);
    var sizeMatch = /字数<\/div>\s*<div\b[^>]*class=["']xsxq_4["'][^>]*>([\s\S]*?)<\/div>/i.exec(html);
    var coverMatch = /<img\b[^>]*src=["']([^"']*\/\d{6,20}\/\d{6,20}s\.jpg)["']/i.exec(html) || /<img\b[^>]*data-imgurl=["']([^"']*\/\d{6,20}\/\d{6,20}s\.jpg)["']/i.exec(html);

    var meta = metaDescription(html);
    var intro = "";
    var introMatch = /飘天文学!([\s\S]*)$/.exec(meta);
    if (introMatch) intro = cleanText(introMatch[1]);
    if (!intro) {
      var descBlock = /<div\b[^>]*id=["']intro["'][^>]*>([\s\S]*?)<\/div>/i.exec(html);
      if (descBlock) intro = stripTags(descBlock[1]);
    }

    var author = authorMatch ? stripTags(authorMatch[1]) : "";
    var status = statusMatch ? stripTags(statusMatch[1]) : "";
    var category = categoryMatch ? stripTags(categoryMatch[1]) : "";
    var remarkParts = [];
    if (author) remarkParts.push("作者 " + author);
    if (status) remarkParts.push(status);
    if (sizeMatch) remarkParts.push("字数 " + stripTags(sizeMatch[1]));
    if (updateMatch) remarkParts.push("更新 " + stripTags(updateMatch[1]));

    return bookItem(bookId, {
      title: title,
      cover: coverMatch ? absUrl(coverMatch[1]) : coverOf(bookId),
      author: author,
      category: category,
      status: status,
      remark: remarkParts.join(" · "),
      desc: intro
    });
  }

  function parseToc(html, bookId) {
    var chapters = [];
    var seen = {};
    var body = html;
    var orderMark = /<dt\b[^>]*>(?:(?!<\/dt>)[\s\S])*?顺序章节/i.exec(html);
    if (orderMark) body = html.slice(orderMark.index);
    var re = new RegExp('<dd\\b[^>]*>\\s*<a\\b[^>]*href=["\']\\/' + bookId + '\\/(\\d{1,8})\\.html["\'][^>]*>([\\s\\S]*?)<\\/a>', "gi");
    var m;
    while ((m = re.exec(body)) !== null) {
      var chapterId = m[1];
      if (seen[chapterId]) continue;
      var title = cleanText(stripTags(m[2]).replace(/\s*\d{4}-\d{2}-\d{2}[\s\S]*$/, ""));
      if (!title) continue;
      seen[chapterId] = true;
      chapters.push({
        id: host.chapterId(bookId, chapterId),
        source: host.source,
        title: title,
        currentEpisode: chapters.length + 1,
        pageUrl: absUrl("/" + bookId + "/" + chapterId + ".html")
      });
    }
    return chapters;
  }

  function detail(sourceId) {
    var bookId = bookIdOf(sourceId);
    if (!bookId) throw new Error("飘天文学书籍标识无效：" + sourceId);
    var html = requestHtml(absUrl("/" + bookId + "/"));
    var drama = parseBookPage(html, bookId);
    var toc = requestHtml(absUrl("/" + bookId + "/index.html"), absUrl("/" + bookId + "/"));
    var chapters = parseToc(toc, bookId);
    drama.totalEpisode = chapters.length;
    drama.episodeCount = chapters.length;
    return { drama: drama, chapters: chapters };
  }

  function chapterParagraphs(html) {
    var body = html;
    var startMatch = /<div\b[^>]*id=["']aaa["'][^>]*>/i.exec(html);
    if (startMatch) body = html.slice(startMatch.index + startMatch[0].length);
    var out = [];
    var re = /<p\b[^>]*>([\s\S]*?)<\/p>/gi;
    var m;
    while ((m = re.exec(body)) !== null) {
      var text = cleanText(stripTags(m[1]));
      if (!text) continue;
      if (NOISE_LINE.test(text)) continue;
      if (text.length <= 2 && /^\d+$/.test(text)) continue;
      out.push(text);
    }
    return out;
  }

  function novelText(task) {
    var chapter = (task && task.chapter) || {};
    var pageUrl = str(chapter.pageUrl).trim();
    var bookId = "";
    var chapterId = "";
    var mUrl = /\/(\d{6,20})\/(\d{1,8})\.html/i.exec(pageUrl);
    if (mUrl) {
      bookId = mUrl[1];
      chapterId = mUrl[2];
    }
    if (!bookId) {
      var parts = str(chapter.id).split(":");
      if (parts.length >= 3) {
        bookId = bookIdOf(parts[parts.length - 2]);
        chapterId = parts[parts.length - 1];
      }
    }
    if (!bookId || !/^\d+$/.test(chapterId)) throw new Error("飘天文学章节地址无效");

    var url = absUrl("/" + bookId + "/" + chapterId + ".html");
    var html = requestHtml(url);
    var paragraphs = chapterParagraphs(html);
    if (!paragraphs.length) throw new Error("飘天文学该章节未解析到正文内容");

    var title = cleanText(chapter.title);
    var h1 = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
    if (h1) {
      var heading = cleanText(stripTags(h1[1]));
      heading = cleanText(heading.replace(/\s*\d{4}-\d{2}-\d{2}[\s\S]*$/, ""));
      var chapterMark = /(第[0-9〇零一二三四五六七八九十百千万两]+[章节回][\s\S]*)$/.exec(heading);
      if (chapterMark) heading = chapterMark[1];
      if (heading) title = heading;
    }

    var out = { title: title, paragraphs: paragraphs };
    var prev = new RegExp('<a\\b[^>]*href=["\']\\/' + bookId + '\\/(\\d{1,8})\\.html["\'][^>]*>[^<]*上一章', "i").exec(html);
    var next = new RegExp('<a\\b[^>]*href=["\'][^"\']*\\/' + bookId + '\\/(\\d{1,8})\\.html["\'][^>]*>[^<]*下一章', "i").exec(html);
    if (prev) out.prevId = host.chapterId(bookId, prev[1]);
    if (next) out.nextId = host.chapterId(bookId, next[1]);
    return out;
  }

  function coverAddress(drama, sourceId) {
    if (drama && (drama.cover || drama.coverUrl)) return drama.cover || drama.coverUrl;
    var bookId = bookIdOf(sourceId || (drama && drama.sourceId));
    return bookId ? coverOf(bookId) : "";
  }

  function resolveMedia() {
    throw new Error("小说模块不支持媒体播放，请使用小说阅读器");
  }

  module.exports = {
    validCategory: validCategory,
    categories: categories,
    catalogPage: catalogPage,
    search: search,
    rankingPage: rankingPage,
    detail: detail,
    novelText: novelText,
    coverAddress: coverAddress,
    resolveMedia: resolveMedia
  };
})();

