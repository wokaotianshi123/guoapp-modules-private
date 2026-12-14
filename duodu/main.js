// 多读短剧 (duodutek 接口) — Hopeapp module ported 2026-12-05 from the
// upstream i短剧 plugin com.idj.bundled.duodu (research:
// ~/workspace/your_files/shortdrama-research.md — 80-ep drama ep1/mid/
// last all m3u8 206, no paywall; payFlag checked live 2026-12-05:
// 0 paid episodes across sampled dramas).
//
// API: https://read.api.duodutek.com
//   list:     /novel-api/app/pageModel/getResourceById?Q&resourceId={cat}&pageNum=&pageSize=
//   chapters: /novel-api/basedata/book/getChapterList?Q&bookId={id}
//             -> [{chapterIndex, chapterName, payFlag,
//                  shortPlayList[0].chapterShortPlayVoList[0].shortPlayUrl}]
// The site has no search; search() returns empty.
//
// Note: this API rejects curl/python TLS fingerprints (empty reply);
// the app's own HTTP stack is unaffected.

var API = "https://read.api.duodutek.com";
var Q = "productId=2a8c14d1-72e7-498b-af23-381028eb47c0&vestId=2be070e0-c824-4d0e-a67a-8f688890cadb&channel=oppo19&osType=android&version=20&token=202509271001001446030204698626";
var UA = "Mozilla/5.0 (Windows NT 6.1; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/50.0.2661.87 Safari/537.36";
var channel = "多读短剧";
var PAGE_SIZE = 20;

var CATS = [
  { id: "1287", name: "甜宠" },
  { id: "1288", name: "逆袭" },
  { id: "1289", name: "热血" },
  { id: "1290", name: "现代" },
  { id: "1291", name: "古代" }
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

function https(url) {
  return str(url).replace(/^http:\/\//i, "https://");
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

function apiGet(path, what) {
  var response;
  try {
    response = host.fetch({
      url: API + path,
      method: "GET",
      headers: { "User-Agent": UA, Accept: "application/json, text/plain, */*" },
      timeoutMs: 20000
    });
  } catch (failure) {
    throw new Error(channel + " 連線失敗（" + what + "）：" + str(failure && failure.message));
  }
  var status = response.status || 0;
  if (status < 200 || status >= 300) {
    throw new Error(channel + " 請求失敗（" + what + "）：HTTP " + status);
  }
  var body = str(response.body);
  var json = null;
  try {
    json = JSON.parse(host.preserveIntegers ? host.preserveIntegers(body) : body);
  } catch (e) {
    json = null;
  }
  if (!isRecord(json)) {
    throw new Error(channel + " 返回的數據讀不出來（" + what + "）");
  }
  if (str(json.code) !== "0") {
    throw new Error(channel + "：" + truncate(str(json.msg) || "接口返回異常", 40));
  }
  return json.data;
}

function cardDrama(row, catName) {
  if (!isRecord(row)) return null;
  var sourceId = str(row.id);
  var title = str(row.name);
  if (!sourceId || !title) return null;
  var cover = https(row.icon);
  var heat = Number(row.heat) || 0;
  var count = Number(row.chapterCount) || 0;
  var score = Number(row.score) || 0;
  var remark = "";
  if (heat) remark += heat + "万播放";
  if (count) remark += (remark ? " · " : "") + count + "集";
  if (score) remark += (remark ? " · " : "") + score + "分";
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: truncate(title, 512),
    name: truncate(title, 512),
    cover: cover,
    coverUrl: cover,
    categoryName: catName || "",
    remark: remark,
    description: truncate(str(row.introduction), 512)
  };
}

function chapterList(bookId) {
  var data = apiGet(
    "/novel-api/basedata/book/getChapterList?" + Q + "&bookId=" + encodeURIComponent(bookId),
    "讀取分集"
  );
  return Array.isArray(data) ? data : [];
}

function epUrl(chapter) {
  if (!isRecord(chapter)) return "";
  var list = chapter.shortPlayList;
  if (!Array.isArray(list) || !list.length) return "";
  var vo = list[0] && list[0].chapterShortPlayVoList;
  if (!Array.isArray(vo) || !vo.length) return "";
  return https(vo[0] && vo[0].shortPlayUrl);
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
    var data = apiGet(
      "/novel-api/app/pageModel/getResourceById?" + Q +
        "&resourceId=" + encodeURIComponent(entry.id) +
        "&pageNum=" + p + "&pageSize=" + PAGE_SIZE,
      "讀取列表"
    );
    var rows = isRecord(data) && Array.isArray(data.datalist) ? data.datalist : [];
    var items = [];
    var seen = {};
    for (var i = 0; i < rows.length; i++) {
      var drama = cardDrama(rows[i], entry.name);
      if (drama && !seen[drama.sourceId]) {
        seen[drama.sourceId] = true;
        items.push(drama);
      }
    }
    return { items: items, hasMore: items.length > 0 };
  },

  search: function () {
    // The duodutek API exposes no search endpoint (upstream plugin
    // declares no search capability either).
    return { items: [], hasMore: false };
  },

  detail: function (sourceId) {
    var sid = str(sourceId).replace(/[^0-9]/g, "");
    if (!sid) {
      throw new Error(channel + " 條目 ID 無效，請返回列表重新選擇");
    }
    var chaptersRaw = chapterList(sid);
    if (!chaptersRaw.length) {
      throw new Error(channel + " 這部劇暫時沒有可播放的分集");
    }
    var first = chaptersRaw[0] || {};
    var title = str(first.bookName);
    var cover = https(first.iconUrl);
    var intro = str(first.introduction);
    var chapters = [];
    var seen = {};
    for (var i = 0; i < chaptersRaw.length; i++) {
      var raw = chaptersRaw[i];
      var n = Number(raw && raw.chapterIndex) || 0;
      if (!n || seen[n]) continue;
      if (raw.payFlag) continue;
      if (!epUrl(raw)) continue;
      seen[n] = true;
      chapters.push({
        id: host.chapterId(sid, String(n)),
        source: host.source,
        title: String(n),
        currentEpisode: n,
        bookId: sid,
        episodeIndex: n,
        vip: false
      });
    }
    if (!chapters.length) {
      throw new Error(channel + " 這部劇暫時沒有可播放的分集");
    }
    chapters.sort(function (a, b) { return a.currentEpisode - b.currentEpisode; });
    var drama = {
      id: host.dramaId(sid),
      source: host.source,
      sourceId: sid,
      title: truncate(title || sid, 512),
      name: truncate(title || sid, 512),
      cover: cover,
      coverUrl: cover,
      description: truncate(intro, 2000),
      categoryName: "",
      totalEpisode: chapters.length
    };
    return { drama: drama, chapters: chapters };
  },

  resolveMedia: function (task) {
    var chapter = task && isRecord(task.chapter) ? task.chapter : {};
    var bookId = str(chapter.bookId);
    var epIndex = Number(chapter.episodeIndex) || 0;
    if (!bookId || !epIndex) {
      var parts = str(chapter.id).split(":");
      if (parts.length >= 3) {
        bookId = parts[1];
        epIndex = Number(parts[2]) || 0;
      }
    }
    if (!bookId || !epIndex) {
      throw new Error(channel + " 播放資訊無效，請返回詳情重新進入");
    }
    var chaptersRaw = chapterList(bookId);
    for (var i = 0; i < chaptersRaw.length; i++) {
      var raw = chaptersRaw[i];
      if (Number(raw && raw.chapterIndex) === epIndex) {
        if (raw.payFlag) {
          throw new Error(channel + " 這一集站點要付費才能看");
        }
        var url = epUrl(raw);
        if (!url) break;
        return host.finishMedia({ url: url, referer: API + "/" });
      }
    }
    throw new Error(channel + " 這一集暫時沒有片源");
  }
};
