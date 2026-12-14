// 女優庫 (nyku) — Hopeapp module over the user's own whos.tv snapshot DB.
//
// The 736 MB SQLite database (323,798 videos, 29,237 actresses, 1,229 tags)
// lives on the user's Oracle Micro; a small read-only JSON API there
// (nyku-api.service, port 8787) serves catalog/search/detail queries and
// this module renders them. Stream URLs are the snapshot's own m3u8 links
// on v.hersav.me (sampled live 2026-11-27).
//
// Tabs: 有碼 / 無碼 / 4K (video categories) + 女優 (actress browsing —
// an actress opens as a "drama" whose chapters are her videos).
// Detail-page tags carry actress names + tags; tapping one searches the
// API, which matches actress names and tags exactly before title hits.

const _modSettings = (typeof host.settings === "function") ? (host.settings() || {}) : {};
const API = ((typeof _modSettings.apiBase === "string" && _modSettings.apiBase.trim() !== "") ? _modSettings.apiBase.trim().replace(/\/+$/, "") : "http://152.69.197.88:8787") + "/api";
const channel = "女優庫";
const REFERER = "https://v.hersav.me/";

const CATS = [
  { id: "censored", name: "有碼", apiCat: "有码" },
  { id: "uncensored", name: "無碼", apiCat: "无码" },
  { id: "4k", name: "4K", apiCat: "4K" },
  { id: "actress", name: "女優", apiCat: "" },
];

const YEARS = ["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019", "2018", "2017", "2016", "2015"];

function str(value) {
  return value === undefined || value === null ? "" : String(value);
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function truncate(text, max) {
  const s = str(text);
  return s.length > max ? s.slice(0, max) : s;
}

function catEntry(category) {
  const id = str(category);
  for (const entry of CATS) {
    if (entry.id === id) return entry;
  }
  return CATS[0];
}

function validCategory(category) {
  const id = str(category);
  if (id === "") return true;
  for (const entry of CATS) {
    if (entry.id === id) return true;
  }
  return false;
}

function categoryName(category) {
  return catEntry(category).name;
}

function apiGet(path) {
  let response;
  try {
    response = host.fetch({
      url: API + path,
      method: "GET",
      headers: { Accept: "application/json" },
      timeoutMs: 25000,
    });
  } catch (failure) {
    throw new Error(channel + " 連線失敗：" + str(failure && failure.message));
  }
  const status = response.status || 0;
  if (status < 200 || status >= 300) {
    throw new Error(channel + " 請求失敗：HTTP " + status);
  }
  try {
    return JSON.parse(response.body || "");
  } catch (failure) {
    throw new Error(channel + " 返回的數據無法解析");
  }
}

function qs(params) {
  const parts = [];
  for (const key of Object.keys(params)) {
    const value = params[key];
    if (value === undefined || value === null || value === "") continue;
    parts.push(key + "=" + encodeURIComponent(str(value)));
  }
  return parts.length ? "?" + parts.join("&") : "";
}

function sortOf(filters) {
  const f = isRecord(filters) ? filters : {};
  return str(f.sort);
}

function videoDrama(item, catName) {
  const sourceId = "v|" + str(item.vod_id);
  const title = truncate(item.title, 512);
  const remarkBits = [];
  if (item.remarks) remarkBits.push(str(item.remarks));
  if (item.year) remarkBits.push(str(item.year));
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: title,
    name: title,
    cover: str(item.pic),
    coverUrl: str(item.pic),
    categoryName: catName || "",
    onlineDate: str(item.pubdate),
    remark: remarkBits.join(" · "),
  };
}

function actressDrama(item) {
  const sourceId = "a|" + str(item.cate_id);
  const avatar = str(item.avatar);
  const cover = avatar.indexOf("/actress/") >= 0 ? avatar : "";
  const name = truncate(item.name, 512);
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: name,
    name: name,
    cover: cover,
    coverUrl: cover,
    categoryName: "女優",
    remark: str(item.count) + " 部作品",
    totalEpisode: item.count || 0,
  };
}

function videoItems(data, catName) {
  const items = [];
  const rows = isRecord(data) && Array.isArray(data.items) ? data.items : [];
  for (const row of rows) {
    if (isRecord(row) && row.vod_id) items.push(videoDrama(row, catName));
  }
  return items;
}

function pageResult(data, items) {
  return { items: items, hasMore: !!(isRecord(data) && data.hasMore) };
}

// —— Extended API (1.0.63): suggestions / recommendations / cover /
// metadata over the same own-API endpoints. Existing flows above are
// untouched; these only run when the app calls the new functions.

function cacheGet(key) {
  try {
    return host.cacheGet(key);
  } catch (failure) {
    return null;
  }
}

function cacheSet(key, value, ttl) {
  try {
    host.cacheSet(key, value, ttl);
  } catch (failure) {}
}

function sourceIdOf(drama, id) {
  let sid = str(id);
  if (!sid && isRecord(drama)) sid = str(drama.sourceId);
  if (!sid && isRecord(drama)) {
    const full = str(drama.id);
    const prefix = host.source + ":";
    if (full.indexOf(prefix) === 0) sid = full.slice(prefix.length);
  }
  return sid;
}

// Native suggestions: actress substring search (ordered by work count)
// plus tag names containing the query from the cached top-200 tag list.
// Cache-first and fail-soft: any error returns [] and never throws.
function suggestions(query) {
  const q = str(query).trim();
  if (!q) return [];
  try {
    const memoKey = "suggest:" + q;
    const memo = cacheGet(memoKey);
    if (Array.isArray(memo)) return memo;
    const out = [];
    const seen = {};
    const push = (name) => {
      const n = str(name).trim();
      // 素人 is a pseudo-actress with ~97k "works"; it would top every list.
      if (n && n !== "素人" && !seen[n] && out.length < 10) {
        seen[n] = true;
        out.push(n);
      }
    };
    try {
      const data = apiGet("/actresses" + qs({ q: q, page: 1, size: 8, order: "count" }));
      const rows = isRecord(data) && Array.isArray(data.items) ? data.items : [];
      for (const row of rows) {
        if (isRecord(row)) push(row.name);
      }
    } catch (failure) {}
    try {
      let tags = cacheGet("suggest:tags");
      if (!Array.isArray(tags)) {
        const tdata = apiGet("/tags" + qs({ limit: 200 }));
        const rows = isRecord(tdata) && Array.isArray(tdata.tags) ? tdata.tags : [];
        tags = rows.map((t) => str(isRecord(t) ? t.name : t));
        cacheSet("suggest:tags", tags, 6 * 3600 * 1000);
      }
      for (const name of tags) {
        if (str(name).indexOf(q) >= 0) push(name);
      }
    } catch (failure) {}
    cacheSet(memoKey, out, 5 * 60 * 1000);
    return out;
  } catch (failure) {
    return [];
  }
}

function validRecommendation(genre, cursor) {
  return true;
}

// Recommendations: genre is a category id ("" = 有碼）, "actress" for the
// actress ranking, or any other string treated as a tag name. Cursor is
// the next page number. Static snapshot DB, so feed order is static too.
function recommendations(genre, cursor, seen) {
  let page = 1;
  if (typeof cursor === "number" && cursor > 0) page = Math.floor(cursor);
  else if (isRecord(cursor) && typeof cursor.page === "number" && cursor.page > 0) {
    page = Math.floor(cursor.page);
  }
  const exclude = {};
  if (Array.isArray(seen)) {
    for (const s of seen) exclude[str(s)] = true;
  } else if (isRecord(seen)) {
    for (const key of Object.keys(seen)) {
      exclude[key] = true;
      if (typeof seen[key] === "string") exclude[seen[key]] = true;
    }
  }
  const g = str(genre);
  let data;
  let items;
  if (g === "actress") {
    data = apiGet("/actresses" + qs({ page: page, order: "count" }));
    items = [];
    const rows = isRecord(data) && Array.isArray(data.items) ? data.items : [];
    for (const row of rows) {
      if (isRecord(row) && row.cate_id) items.push(actressDrama(row));
    }
  } else if (validCategory(g)) {
    const entry = catEntry(g);
    data = apiGet("/list" + qs({ cat: entry.apiCat, page: page, sort: "new" }));
    items = videoItems(data, entry.name);
  } else {
    data = apiGet("/tag" + qs({ name: g, page: page, sort: "new" }));
    items = videoItems(data, "");
  }
  const fresh = items.filter((d) => !exclude[d.id] && !exclude[d.sourceId]);
  return { items: fresh, cursor: page + 1, hasMore: !!(isRecord(data) && data.hasMore) };
}

function coverAddress(drama, id) {
  if (isRecord(drama) && str(drama.cover)) return str(drama.cover);
  const sid = sourceIdOf(drama, id);
  if (sid.indexOf("v|") === 0) {
    const data = apiGet("/detail" + qs({ vod_id: sid.slice(2) }));
    return isRecord(data) && isRecord(data.video) ? str(data.video.pic) : "";
  }
  if (sid.indexOf("a|") === 0) {
    const data = apiGet("/actress" + qs({ cate_id: sid.slice(2), page: 1, size: 1 }));
    const avatar = isRecord(data) && isRecord(data.actress) ? str(data.actress.avatar) : "";
    return avatar.indexOf("/actress/") >= 0 ? avatar : "";
  }
  throw new Error(channel + " 條目 ID 無效");
}

// Cards carry only title/pic/remarks/year/pubdate; the detail API adds
// 簡介/tags/actresses. Actress entries have no such fields in detail, so
// they never need enrichment (keying on them would refetch forever).
function needsExtraMetadata(drama) {
  if (!isRecord(drama)) return false;
  const sid = sourceIdOf(drama, "");
  if (sid.indexOf("a|") === 0) return false;
  const hasTags = Array.isArray(drama.tags) && drama.tags.length > 0;
  return !hasTags || !str(drama.description);
}

function extraMetadata(drama, id) {
  try {
    const sid = sourceIdOf(drama, id);
    if (sid.indexOf("v|") !== 0) return null;
    const data = apiGet("/detail" + qs({ vod_id: sid.slice(2) }));
    if (!isRecord(data) || !isRecord(data.video)) return null;
    const v = data.video;
    const tags = [];
    const seen = {};
    const pushTag = (name) => {
      const t = str(name).trim();
      if (t && !seen[t] && tags.length < 24) {
        seen[t] = true;
        tags.push(t);
      }
    };
    (Array.isArray(data.actresses) ? data.actresses : []).forEach(pushTag);
    (Array.isArray(data.tags) ? data.tags : []).forEach(pushTag);
    const patch = { id: host.dramaId(sid), sourceId: sid, source: host.source };
    if (tags.length > 0) patch.tags = tags;
    const content = truncate(v.content, 2000);
    if (content) {
      patch.desc = content;
      patch.intro = content;
    }
    if (str(v.category)) patch.categoryName = str(v.category);
    if (str(v.pic)) {
      patch.cover = str(v.pic);
      patch.coverUrl = str(v.pic);
    }
    if (str(v.pubdate)) patch.onlineDate = str(v.pubdate);
    if (str(v.remarks)) patch.remark = str(v.remarks);
    return patch;
  } catch (failure) {
    return null;
  }
}

module.exports = {
  validCategory,

  categories() {
    return CATS.map((entry) => ({ id: entry.id, name: entry.name }));
  },

  categoryName,

  filters(category) {
    const entry = catEntry(category);
    if (entry.id === "actress") {
      return [
        {
          id: "sort",
          name: "排序",
          options: [
            { id: "", name: "作品數" },
            { id: "name", name: "名稱" },
          ],
        },
      ];
    }
    const yearOptions = [{ id: "", name: "全部年份" }];
    for (const year of YEARS) yearOptions.push({ id: year, name: year });
    return [
      {
        id: "sort",
        name: "排序",
        options: [
          { id: "", name: "最新" },
          { id: "old", name: "最舊" },
        ],
      },
      { id: "year", name: "年份", options: yearOptions },
    ];
  },

  catalogPage(page, category, filters) {
    if (!validCategory(category)) {
      throw new Error(channel + " 沒有這個分類");
    }
    const entry = catEntry(category);
    const f = isRecord(filters) ? filters : {};
    if (entry.id === "actress") {
      const data = apiGet("/actresses" + qs({
        page: page,
        order: sortOf(f) === "name" ? "name" : "count",
      }));
      const items = [];
      const rows = isRecord(data) && Array.isArray(data.items) ? data.items : [];
      for (const row of rows) {
        if (isRecord(row) && row.cate_id) items.push(actressDrama(row));
      }
      return pageResult(data, items);
    }
    const data = apiGet("/list" + qs({
      cat: entry.apiCat,
      page: page,
      sort: sortOf(f) === "old" ? "old" : "new",
      year: str(f.year),
    }));
    return pageResult(data, videoItems(data, entry.name));
  },

  search(page, query, filters) {
    const q = str(query).trim();
    if (!q) return { items: [], hasMore: false };
    const data = apiGet("/search" + qs({
      q: q,
      page: page,
      sort: sortOf(filters) === "old" ? "old" : "new",
    }));
    return pageResult(data, videoItems(data, ""));
  },

  detail(sourceId) {
    const sid = str(sourceId);
    if (sid.indexOf("a|") === 0) {
      const cateId = sid.slice(2);
      const data = apiGet("/actress" + qs({ cate_id: cateId, page: 1, size: 100, sort: "new" }));
      if (!isRecord(data) || !isRecord(data.actress)) {
        throw new Error(channel + " 找不到這位女優");
      }
      const drama = actressDrama(data.actress);
      const rows = Array.isArray(data.items) ? data.items : [];
      const chapters = [];
      let n = 0;
      for (const row of rows) {
        if (!isRecord(row) || !row.vod_id) continue;
        n += 1;
        chapters.push({
          id: host.chapterId(sid, str(row.vod_id)),
          source: host.source,
          title: truncate(row.title, 200),
          currentEpisode: n,
          vodId: str(row.vod_id),
          vip: false,
        });
      }
      if (data.total > chapters.length) {
        drama.remark = str(data.total) + " 部作品（顯示最新 " + chapters.length + " 部）";
      }
      drama.totalEpisode = chapters.length;
      return { drama: drama, chapters: chapters };
    }
    if (sid.indexOf("v|") === 0) {
      const vodId = sid.slice(2);
      const data = apiGet("/detail" + qs({ vod_id: vodId }));
      if (!isRecord(data) || !isRecord(data.video)) {
        throw new Error(channel + " 找不到這一部影片");
      }
      const v = data.video;
      const tags = [];
      const seen = {};
      const pushTag = (name) => {
        const t = str(name).trim();
        if (t && !seen[t] && tags.length < 24) {
          seen[t] = true;
          tags.push(t);
        }
      };
      (Array.isArray(data.actresses) ? data.actresses : []).forEach(pushTag);
      (Array.isArray(data.tags) ? data.tags : []).forEach(pushTag);
      // Cast （演員陣容， detail 合約可選欄 cast）: /api/detail returns
      // actresses as an array of name strings (verified live
      // 2026-12-04). Object entries with a name field are accepted
      // defensively. No avatars in the detail payload (avatars live
      // on /api/actress), so cast carries names only. Names stay in
      // tags as before.
      const cast = [];
      const castSeen = {};
      for (const entry of (Array.isArray(data.actresses) ? data.actresses : [])) {
        const castName = (isRecord(entry) ? str(entry.name) : str(entry)).trim();
        if (!castName || castSeen[castName]) continue;
        castSeen[castName] = true;
        const member = { name: castName };
        if (isRecord(entry)) {
          const avatar = str(entry.avatar).trim();
          if (avatar.indexOf("http") === 0) member.avatar = avatar;
        }
        cast.push(member);
        if (cast.length >= 30) break;
      }
      const title = truncate(v.title, 512);
      const drama = {
        id: host.dramaId(sid),
        source: host.source,
        sourceId: sid,
        title: title,
        name: title,
        cover: str(v.pic),
        coverUrl: str(v.pic),
        desc: truncate(v.content, 2000),
        intro: truncate(v.content, 2000),
        tags: tags,
        categoryName: str(v.category),
        onlineDate: str(v.pubdate),
        remark: str(v.remarks),
        totalEpisode: 1,
      };
      if (cast.length > 0) drama.cast = cast;
      const chapters = [
        {
          id: host.chapterId(sid, "1"),
          source: host.source,
          // Display titles are plain episode numbers only (user
          // convention 2026-12-03): single-video 播放 -> "1". The
          // actress branch above keeps real work titles (they are
          // distinct videos, not episodes). Ids/URLs are untouched.
          title: "1",
          currentEpisode: 1,
          vodId: vodId,
          vip: false,
        },
      ];
      return { drama: drama, chapters: chapters };
    }
    throw new Error(channel + " 條目 ID 無效，請返回列表重新選擇");
  },

  resolveMedia(task) {
    const chapter = task && isRecord(task.chapter) ? task.chapter : {};
    let vodId = str(chapter.vodId);
    if (!vodId) {
      const parts = str(chapter.id).split(":");
      const sourceId = parts.length >= 2 ? parts[1] : "";
      const key = parts.length >= 3 ? parts.slice(2).join(":") : "";
      if (sourceId.indexOf("v|") === 0) vodId = sourceId.slice(2);
      else if (sourceId.indexOf("a|") === 0) vodId = key;
    }
    if (!vodId && task && typeof task.dramaId === "string") {
      const prefix = host.source + ":";
      const sid = task.dramaId.indexOf(prefix) === 0 ? task.dramaId.slice(prefix.length) : "";
      if (sid.indexOf("v|") === 0) vodId = sid.slice(2);
    }
    if (!vodId) {
      throw new Error(channel + " 播放資訊無效，請返回詳情重新進入");
    }
    const data = apiGet("/detail" + qs({ vod_id: vodId }));
    const m3u8 = isRecord(data) && isRecord(data.video) ? str(data.video.m3u8) : "";
    if (!m3u8) {
      throw new Error(channel + " 這一部影片沒有可用的播放地址");
    }
    return host.finishMedia({ url: m3u8, referer: REFERER });
  },

  suggestions,

  validRecommendation,

  recommendations,

  coverAddress,

  needsExtraMetadata,

  extraMetadata,
};
