// 小唐短剧 (bikamanhuaapp.com) — Hopeapp module ported 2026-12-05
// from the upstream i短剧 plugin com.idj.bundled.xiaotang (research:
// ~/workspace/your_files/shortdrama-research.md — 72-ep drama
// ep1/37/72 all m3u8 200, no VIP).
//
// The site is a Next.js app: list/detail data rides in the RSC
// payload embedded in the HTML (escaped JSON). Parsing follows the
// upstream plugin: unescape the RSC text, then regex out
// {"id":N,"title":...,"slug":...} cards and, on the detail page,
// the "links":[{"id","name","m3u8_url"}] episode array.

var SITE = "https://bikamanhuaapp.com";
var COVER_CDN = "https://cdn.kubokjcdn.com";
var UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
var channel = "小唐短剧";

var CATS = [
  { id: "latest", name: "最新" },
  { id: "rank", name: "排行榜" },
  { id: "all", name: "全部视频" },
  { id: "tag:tags-c76ae661", name: "逆袭" },
  { id: "tag:tags-8ce803a9", name: "都市" },
  { id: "tag:tags-46a45ce6", name: "打脸" },
  { id: "tag:tags-bf24eea0", name: "豪门" },
  { id: "tag:tags-1c9648e3", name: "玄幻" },
  { id: "tag:tags-af4d66bf", name: "女强" },
  { id: "tag:tags-740a8ebb", name: "穿越" },
  { id: "tag:tags-e77c3634", name: "种田" },
  { id: "tag:tags-360f0c1d", name: "追妻" },
  { id: "tag:tags-48aeb2d9", name: "重生" },
  { id: "tag:tags-b7f089a6", name: "甜宠" },
  { id: "tag:tags-b4cb006b", name: "总裁" },
  { id: "tag:tags-cc9b3f93", name: "悬疑" },
  { id: "tag:tags-748d7e3e", name: "暗恋" },
  { id: "tag:tags-72b9994b", name: "复仇" },
  { id: "tag:tags-66d07fac", name: "商战" },
  { id: "tag:tags-e0738847", name: "仙侠" },
  { id: "tag:tags-14ccf61d", name: "打工人" },
  { id: "tag:tags-7fe8b4d2", name: "马甲" },
  { id: "tag:tags-26daa547", name: "虐恋" },
  { id: "tag:tags-a5092b8b", name: "团宠" },
  { id: "tag:tags-e19b8856", name: "替嫁" },
  { id: "tag:tags-6aca17d9", name: "宅斗" },
  { id: "tag:tags-92545558", name: "灵异" },
  { id: "tag:tags-8afd08b4", name: "乡村" },
  { id: "tag:tags-3e5a7bf9", name: "武侠" }
];

function str(value) {
  return value === undefined || value === null ? "" : String(value);
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function truncate(text, max) {
  var s = str(text);
  return s.length > max ? s.slice(0, max) : s;
}

function clean(text) {
  return str(text).replace(/\s+/g, " ").trim();
}

function deq(text) {
  return str(text).replace(/\\"/g, '"');
}

function unescapeRSC(text) {
  var s = str(text);
  for (var i = 0; i < 4; i++) {
    var next = s.replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    if (next === s) break;
    s = next;
  }
  s = s.replace(/\\u([0-9a-fA-F]{4})/g, function (m, hex) {
    return String.fromCharCode(parseInt(hex, 16));
  });
  s = s.replace(/\\\//g, "/");
  return s;
}

function fmtDur(seconds) {
  var n = Math.floor(Number(seconds));
  if (!isFinite(n) || n <= 0) return "";
  var m = Math.floor(n / 60);
  var s = n % 60;
  return m + ":" + (s < 10 ? "0" : "") + s;
}

function catEntry(category) {
  var id = str(category);
  for (var i = 0; i < CATS.length; i++) {
    if (CATS[i].id === id) return CATS[i];
  }
  return CATS[0];
}

function validCategory(category) {
  var id = str(category);
  if (id === "") return true;
  for (var i = 0; i < CATS.length; i++) {
    if (CATS[i].id === id) return true;
  }
  return false;
}

function categoryName(category) {
  return catEntry(category).name;
}

function fetchText(path, what) {
  var url = str(path).indexOf("http") === 0 ? str(path) : SITE + path;
  var response;
  try {
    response = host.fetch({
      url: url,
      method: "GET",
      headers: { Referer: SITE + "/", "User-Agent": UA },
      timeoutMs: 25000
    });
  } catch (failure) {
    throw new Error(channel + " 連線失敗（" + what + "）：" + str(failure && failure.message));
  }
  var status = response.status || 0;
  if (status === 404) {
    throw new Error(channel + " 頁面不存在（" + what + "）");
  }
  if (status < 200 || status >= 300) {
    throw new Error(channel + " 請求失敗（" + what + "）：HTTP " + status);
  }
  return str(response.body);
}

function cardDrama(slug, title, cover, desc, catName) {
  return {
    id: host.dramaId(slug),
    source: host.source,
    sourceId: slug,
    title: truncate(title, 512),
    name: truncate(title, 512),
    cover: cover || "",
    coverUrl: cover || "",
    categoryName: catName || "",
    remark: "",
    description: truncate(desc || "", 512)
  };
}

function parseCards(text, catName) {
  var items = [];
  var seen = {};
  var pattern = /\{"id":(\d+),"title":"((?:\\.|[^"\\])*)","slug":"((?:\\.|[^"\\])*)"/g;
  var m;
  while ((m = pattern.exec(text)) !== null) {
    var slug = m[3];
    if (!slug || seen[slug]) continue;
    seen[slug] = true;
    var start = m.index + m[0].length;
    var end = text.indexOf('{"id":', start);
    if (end < 0 || end - start > 2500) end = start + 2500;
    var slice = text.slice(start, end);
    var coverMatch = /"cover_image":"([^"]*)"/.exec(slice);
    var excerptMatch = /"excerpt":"([^"]*)"/.exec(slice);
    var title = clean(deq(m[2]));
    if (!title) continue;
    var cover = coverMatch && coverMatch[1] ? COVER_CDN + coverMatch[1] : "";
    var desc = excerptMatch ? clean(deq(excerptMatch[1])) : "";
    items.push(cardDrama(slug, title, cover, desc, catName));
  }
  return items;
}

function parseRank(text, catName) {
  var items = [];
  var seen = {};
  var pattern = /"url":"https?:\/\/bikamanhuaapp\.com\/article\/([^"]+)","name":"((?:\\.|[^"\\])*)"/g;
  var m;
  while ((m = pattern.exec(text)) !== null && items.length < 20) {
    var slug = m[1];
    if (!slug || seen[slug]) continue;
    seen[slug] = true;
    var title = clean(deq(m[2]));
    if (!title) continue;
    items.push(cardDrama(slug, title, "", "", catName));
  }
  return items;
}

function listPath(category, page) {
  var p = Math.max(1, Number(page) || 1);
  if (category === "rank") {
    return p > 1 ? "/rankings/latest?period_type=week&history_page=" + p : "/rankings/latest";
  }
  if (category === "all") return "/channel/video?page=" + p;
  if (category && category.indexOf("tag:") === 0) {
    return "/tag/" + category.slice(4) + "?page=" + p;
  }
  return p > 1 ? "/?page=" + p : "/";
}

function parseDetail(unescaped, rawHtml, slug) {
  var at = unescaped.indexOf('"slug":"' + slug + '"');
  if (at < 0) return null;
  var chunk = unescaped.slice(at, at + 20000);
  var linksAt = chunk.indexOf('"links":[');
  var head = linksAt >= 0 ? chunk.slice(0, linksAt) : chunk.slice(0, 3000);
  var coverMatch = /"cover_image":"([^"]*)"/.exec(head);
  var excerptMatch = /"excerpt":"([^"]*)"/.exec(head);
  var links = [];
  var linksEnd = linksAt;
  if (linksAt >= 0) {
    var close = chunk.indexOf("]", linksAt);
    if (close > linksAt) {
      linksEnd = close;
      var linksText = chunk.slice(linksAt, close + 1);
      var pattern = /\{"id":"([^"]*)","name":"([^"]*)","m3u8_url":"([^"]*)"/g;
      var m;
      while ((m = pattern.exec(linksText)) !== null) {
        if (m[3]) {
          links.push({
            id: m[1],
            name: m[2],
            url: m[3].indexOf("http") === 0 ? m[3] : SITE + m[3]
          });
        }
      }
    }
  }
  var wide = chunk.slice(0, linksEnd + 3000);
  function field(name) {
    var mm = new RegExp('"' + name + '":"((?:\\\\.|[^"\\\\])*)"').exec(wide);
    return mm ? clean(deq(mm[1])) : "";
  }
  var titleMatch = /<title>([^<]*)<\/title>/.exec(rawHtml);
  var title = titleMatch ? clean(titleMatch[1].replace(/\s*-\s*小唐短剧\s*$/, "")) : "";
  return {
    title: title,
    cover: coverMatch && coverMatch[1] ? COVER_CDN + coverMatch[1] : "",
    excerpt: excerptMatch ? clean(deq(excerptMatch[1])) : "",
    actor: field("actor"),
    duration: field("duration"),
    issueDate: field("issue_date"),
    status: field("update_status"),
    catName: field("cat_name"),
    links: links
  };
}

var RANK_COVER_KEY = "xt_rank_covers_v1";

function fillRankCovers(items) {
  var cache = {};
  try {
    var raw = host.cacheGet ? host.cacheGet(RANK_COVER_KEY) : null;
    if (raw) {
      var parsedCache = JSON.parse(str(raw));
      if (isRecord(parsedCache)) cache = parsedCache;
    }
  } catch (e) {
    cache = {};
  }
  var dirty = false;
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    if (item.cover) continue;
    if (cache[item.sourceId]) {
      item.cover = cache[item.sourceId];
      item.coverUrl = cache[item.sourceId];
      continue;
    }
    try {
      var html = fetchText("/article/" + encodeURIComponent(item.sourceId), "讀取封面");
      var m = /"thumbnailUrl":"([^"]*)"/.exec(html);
      if (m && m[1]) {
        cache[item.sourceId] = m[1];
        item.cover = m[1];
        item.coverUrl = m[1];
        dirty = true;
      }
    } catch (e) {
      // Cover fill is best-effort; a missing cover never blocks listing.
    }
  }
  if (dirty && host.cacheSet) {
    try {
      host.cacheSet(RANK_COVER_KEY, JSON.stringify(cache));
    } catch (e) {}
  }
  return items;
}

function fetchDetail(slug) {
  var raw = fetchText("/article/" + encodeURIComponent(slug), "讀取詳情頁");
  var parsed = parseDetail(unescapeRSC(raw), raw, slug);
  return { raw: raw, parsed: parsed };
}

module.exports = {
  validCategory: validCategory,

  categories: function () {
    return CATS.map(function (entry) { return { id: entry.id, name: entry.name }; });
  },

  categoryName: categoryName,

  catalogPage: function (page, category) {
    if (!validCategory(category)) {
      throw new Error(channel + " 沒有這個分類");
    }
    var entry = catEntry(category);
    var p = Math.max(1, Number(page) || 1);
    var html = fetchText(listPath(entry.id, p), "讀取列表");
    var items = entry.id === "rank"
      ? fillRankCovers(parseRank(html, entry.name))
      : parseCards(unescapeRSC(html), entry.name);
    return { items: items, hasMore: items.length > 0 };
  },

  search: function (page, query) {
    var q = clean(query);
    if (!q) return { items: [], hasMore: false };
    var p = Math.max(1, Number(page) || 1);
    var html = fetchText(
      "/search?q=" + encodeURIComponent(q) + "&page=" + p,
      "搜尋"
    );
    var items = parseCards(unescapeRSC(html), "");
    return { items: items, hasMore: items.length > 0 };
  },

  detail: function (sourceId) {
    var slug = str(sourceId).split(":")[0].trim();
    if (!slug || slug.indexOf("/") >= 0 || slug.indexOf("..") >= 0) {
      throw new Error(channel + " 條目 ID 無效，請返回列表重新選擇");
    }
    var got = fetchDetail(slug);
    var parsed = got.parsed;
    if (!parsed) {
      throw new Error(channel + " 找不到這一部劇");
    }
    var cover = parsed.cover;
    var desc = parsed.excerpt;
    if (!cover || !desc) {
      var thumb = /"thumbnailUrl":"([^"]*)"/.exec(got.raw);
      if (!cover && thumb) cover = thumb[1];
      var descMatch = /"description":"((?:\\.|[^"\\])*)"/.exec(got.raw);
      if (!desc && descMatch) desc = clean(deq(descMatch[1]));
    }
    var meta = [];
    if (parsed.actor) meta.push("主演：" + parsed.actor);
    if (parsed.catName) meta.push(parsed.catName);
    if (parsed.links.length) meta.push("全" + parsed.links.length + "集");
    if (parsed.issueDate) meta.push(parsed.issueDate);
    if (parsed.status) meta.push(parsed.status);
    var dur = fmtDur(parsed.duration);
    if (dur) meta.push("單集約 " + dur);
    var descParts = [];
    if (desc) descParts.push(desc);
    if (meta.length) descParts.push(meta.join("｜"));

    var chapters = [];
    for (var i = 0; i < parsed.links.length; i++) {
      chapters.push({
        id: host.chapterId(slug, String(i + 1)),
        source: host.source,
        title: String(i + 1),
        currentEpisode: i + 1,
        slug: slug,
        episodeIndex: i + 1,
        pageUrl: SITE + "/article/" + slug,
        vip: false
      });
    }
    if (!chapters.length) {
      var single = /"contentUrl":"(https?:\/\/[^"]+\.m3u8[^"]*)"/.exec(got.raw);
      if (single) {
        chapters.push({
          id: host.chapterId(slug, "1"),
          source: host.source,
          title: "1",
          currentEpisode: 1,
          slug: slug,
          episodeIndex: 1,
          pageUrl: SITE + "/article/" + slug,
          vip: false
        });
      }
    }
    if (!chapters.length) {
      throw new Error(channel + " 這部劇暫無選集");
    }
    var cast = [];
    if (parsed.actor) {
      var names = parsed.actor.split(/[,，、\/]/);
      for (var a = 0; a < names.length; a++) {
        var nm = names[a].trim();
        if (nm) cast.push({ name: nm });
      }
    }
    var drama = {
      id: host.dramaId(slug),
      source: host.source,
      sourceId: slug,
      title: truncate(parsed.title || slug, 512),
      name: truncate(parsed.title || slug, 512),
      cover: cover,
      coverUrl: cover,
      description: truncate(descParts.join("\n"), 2000),
      categoryName: parsed.catName || "",
      totalEpisode: chapters.length
    };
    if (cast.length) drama.cast = cast;
    return { drama: drama, chapters: chapters };
  },

  resolveMedia: function (task) {
    var chapter = task && isRecord(task.chapter) ? task.chapter : {};
    var slug = str(chapter.slug);
    var n = Number(chapter.episodeIndex) || 0;
    if (!slug || !n) {
      var parts = str(chapter.id).split(":");
      if (parts.length >= 3) {
        slug = parts[1];
        n = Number(parts[2]) || 0;
      }
    }
    if (!slug || !n) {
      throw new Error(channel + " 播放資訊無效，請返回詳情重新進入");
    }
    var got = fetchDetail(slug);
    var parsed = got.parsed;
    var url = "";
    if (parsed && parsed.links.length && n >= 1 && n <= parsed.links.length) {
      url = parsed.links[n - 1].url;
    }
    if (!url && n === 1) {
      var single = /"contentUrl":"(https?:\/\/[^"]+\.m3u8[^"]*)"/.exec(got.raw);
      if (single) url = single[1];
    }
    if (!url) {
      throw new Error(channel + " 本站暫無本集播放地址");
    }
    return host.finishMedia({ url: url, referer: SITE + "/article/" + slug });
  }
};
