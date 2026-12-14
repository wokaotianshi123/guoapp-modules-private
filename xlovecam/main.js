// XloveCam (xlovecam.com) live module for Hopeapp.
// Ported from the iDuanju hp-xlovecam plugin logic (itself converted
// from Hentai-Park xlovecam.js), rewritten to the Hopeapp contract.
// Public rooms only, no login:
//   - Pages embed a <script id="app-data"> JSON blob. GET /en/ gives
//     Config.csrfProtectionToken plus the online-list snapshot time;
//     the room list itself comes from POST
//     /performerAction/onlineList/?x-req=<n>&x-off-s=<from> with a
//     form body {config:{filter, nickname, favorite, recent, vip,
//     sort:{id}}, offset:{from, length:25}, origin:"btn-more",
//     stat:0, data:{from, time, off}, csrfProtectionToken}.
//   - Categories are the site's "Categories" filter group (id 10):
//     girls/ladies/matures/couples/lesbians/fetish/trans/gays, plus
//     "all" (no group-10 filter). Extra filter groups map to the
//     site's Ethnic Group (109), Language (7) and Body Type (112);
//     sorts are the site's nine sort ids (default 35 "Cam Rank").
//     Every category/filter/sort offered was live-verified on
//     2026-12-03 to return rooms via this endpoint.
//   - Pagination must chain the server cursor (nextQuery
//     {from, time, off}): chunk sizes vary (25 for plain lists, 100
//     for some filtered lists) and arithmetic offsets duplicate
//     rooms, so catalogPage(page) replays chunks 1..page and
//     returns the last one (capped at 40 chunks).
//   - Search is the same POST with config.nickname set (substring
//     match, all matches in one response). Suggestions reuse it.
//   - Items keep the plugin's rule: nickname ^[A-Za-z0-9_-]{2,80}$,
//     profileImg and hlsPlaylist present, showType === 1 (public).
//   - Detail / playback: GET /en/model/<nickname>/ app-data
//     chat.performerInfo.performer (+ liveStreamInfo) carries the
//     current HLS playlist; offline or non-public rooms have no
//     usable playlist. Recommendations come from the model page's
//     "same profile" carousel (carouselPerformerDataList).
// No key material: the HLS URL is per-room page data read at play
// time from the public model page.

const SITE = "https://www.xlovecam.com";
const HOME_URL = SITE + "/en/";
const LIST_URL = SITE + "/performerAction/onlineList/";
const USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const CHANNEL = "XloveCam";
const CHUNK_LENGTH = 25;
const MAX_CHAIN = 40;
const REC_PAGE_SIZE = 20;
const ID_PATTERN = /^[A-Za-z0-9_-]{2,80}$/;
const HLS_PATTERN = /^https:\/\/[^\s#]+\.m3u8(?:\?[^\s#]*)?$/;
const COVER_PATTERN = /^https:\/\/[^\s#]+$/;
const APP_DATA_PATTERN = /<script[^>]+id=["']app-data["'][^>]*>([\s\S]*?)<\/script>/i;

// The site's main categories ("Categories" filter group id 10, as
// linked from /en/models/<slug>/ pages) plus "all".
const CATEGORIES = [
  { id: "all", name: "全部", itemId: 0 },
  { id: "girls", name: "年輕女性", itemId: 1 },
  { id: "ladies", name: "女士", itemId: 13 },
  { id: "matures", name: "成熟女性", itemId: 6 },
  { id: "couples", name: "情侶", itemId: 2 },
  { id: "lesbians", name: "女同性戀", itemId: 3 },
  { id: "fetish", name: "戀物女性", itemId: 4 },
  { id: "trans", name: "跨性別", itemId: 5 },
  { id: "gays", name: "男性", itemId: 7 }
];

// The site's nine sorts (online.sort.data); "" keeps the site
// default 35 (Cam Rank).
const SORTS = [
  { id: "", name: "熱門推薦", sortId: 35 },
  { id: "22", name: "最受喜愛", sortId: 22 },
  { id: "5", name: "最佳評分", sortId: 5 },
  { id: "19", name: "新主播", sortId: 19 },
  { id: "20", name: "最新上線", sortId: 20 },
  { id: "13", name: "字母排序", sortId: 13 },
  { id: "6", name: "最多投票", sortId: 6 },
  { id: "11", name: "價格", sortId: 11 },
  { id: "29", name: "粉絲數", sortId: 29 }
];

// Extra site filter groups offered alongside the category.
// groupId is the site's filter-group id; item ids are the site's.
const FILTER_GROUPS = [
  {
    id: "ethnic", name: "族裔", groupId: 109,
    options: [
      { id: "1", name: "阿拉伯" },
      { id: "2", name: "亞洲" },
      { id: "3", name: "黑人" },
      { id: "4", name: "白人" },
      { id: "5", name: "拉丁" }
    ]
  },
  {
    id: "language", name: "語言", groupId: 7,
    options: [
      { id: "1", name: "英語" },
      { id: "2", name: "葡萄牙語" },
      { id: "3", name: "意大利語" },
      { id: "4", name: "西班牙語" },
      { id: "5", name: "荷蘭語" },
      { id: "6", name: "法語" },
      { id: "7", name: "德語" }
    ]
  },
  {
    id: "body", name: "身材", groupId: 112,
    options: [
      { id: "5", name: "纖瘦" },
      { id: "1", name: "健美" },
      { id: "2", name: "標準" },
      { id: "3", name: "豐滿" },
      { id: "4", name: "圓潤" }
    ]
  }
];

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function str(value) {
  return value === undefined || value === null ? "" : String(value);
}

function pageOf(page) {
  const n = Number(page);
  return isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function categoryDef(category) {
  const value = str(category);
  for (let i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === value) {
      return CATEGORIES[i];
    }
  }
  return null;
}

function categoryName(category) {
  const def = categoryDef(category);
  return def ? def.name : "";
}

function categoryByItemId(itemId) {
  const n = Number(itemId);
  for (let i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].itemId === n && n > 0) {
      return CATEGORIES[i];
    }
  }
  return null;
}

function validCategory(category) {
  const value = str(category);
  return value === "" || categoryDef(value) !== null;
}

function categories() {
  return CATEGORIES.map(function (entry) {
    return { id: entry.id, name: entry.name };
  });
}

function filters(category) {
  if (category !== "" && category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  const groups = [{
    id: "sort",
    name: "排序",
    options: SORTS.map(function (entry) {
      return { id: entry.id, name: entry.name };
    })
  }];
  for (let i = 0; i < FILTER_GROUPS.length; i++) {
    const def = FILTER_GROUPS[i];
    const options = [{ id: "", name: "全部" }];
    for (let j = 0; j < def.options.length; j++) {
      options.push({ id: def.options[j].id, name: def.options[j].name });
    }
    groups.push({ id: def.id, name: def.name, options: options });
  }
  return groups;
}

function sortIdOf(filterValues) {
  if (!isRecord(filterValues)) {
    return 35;
  }
  const text = str(filterValues.sort).trim();
  for (let i = 0; i < SORTS.length; i++) {
    if (SORTS[i].id === text) {
      return SORTS[i].sortId;
    }
  }
  return 35;
}

function filterSelOf(category, filterValues) {
  const sel = {};
  const def = categoryDef(str(category));
  if (def && def.itemId > 0) {
    sel["10"] = [def.itemId];
  }
  if (isRecord(filterValues)) {
    for (let i = 0; i < FILTER_GROUPS.length; i++) {
      const group = FILTER_GROUPS[i];
      const text = str(filterValues[group.id]).trim();
      for (let j = 0; j < group.options.length; j++) {
        if (group.options[j].id === text) {
          sel[String(group.groupId)] = [Number(text)];
        }
      }
    }
  }
  return sel;
}

function checkChallenge(body) {
  const head = str(body).slice(0, 16384);
  if (head.indexOf("Just a moment") >= 0 ||
      head.indexOf("challenges.cloudflare.com") >= 0 ||
      head.indexOf("_cf_chl_opt") >= 0) {
    throw new Error("XloveCam CF_CHALLENGE：站點要求 Cloudflare 人機驗證，請完成人機驗證後重試");
  }
}

function fetchText(url, referer) {
  const res = host.fetch({
    url: url,
    headers: { "User-Agent": USER_AGENT, Referer: referer },
    timeoutMs: 30000,
    limit: 4 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  const body = str(res.body);
  checkChallenge(body);
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("XloveCam 請求失敗（HTTP " + res.status + "）");
  }
  return body;
}

function parseAppData(html) {
  const match = APP_DATA_PATTERN.exec(str(html));
  if (!match) {
    throw new Error("XloveCam 返回了無效的數據");
  }
  let data;
  try {
    data = JSON.parse(match[1]);
  } catch (error) {
    throw new Error("XloveCam 返回了無效的數據");
  }
  if (!isRecord(data)) {
    throw new Error("XloveCam 返回了無效的數據");
  }
  return data;
}

function fetchSession() {
  const data = parseAppData(fetchText(HOME_URL, HOME_URL));
  const config = isRecord(data.Config) ? data.Config : {};
  const token = str(config.csrfProtectionToken).trim();
  const online = isRecord(data.online) ? data.online : {};
  const list = isRecord(online.performerList) ? online.performerList : {};
  const next = isRecord(list.nextQuery) ? list.nextQuery : {};
  const time = Number(next.time);
  if (!token || !isFinite(time) || time <= 0) {
    throw new Error("XloveCam 返回了無效的數據");
  }
  return { token: token, time: Math.floor(time) };
}

function addPair(pairs, path, value) {
  if (value !== null && typeof value === "object") {
    const keys = Object.keys(value);
    for (let i = 0; i < keys.length; i++) {
      addPair(pairs, path ? path + "[" + keys[i] + "]" : keys[i], value[keys[i]]);
    }
  } else if (value !== undefined && value !== null) {
    pairs.push(encodeURIComponent(path) + "=" + encodeURIComponent(String(value)));
  }
}

function formBody(input) {
  const pairs = [];
  const keys = Object.keys(input);
  for (let i = 0; i < keys.length; i++) {
    addPair(pairs, keys[i], input[keys[i]]);
  }
  return pairs.join("&");
}

function postOnlineList(session, page, cursor, sortId, filterSel, nickname) {
  const from = cursor && isFinite(Number(cursor.from)) ? Math.floor(Number(cursor.from)) : 0;
  const time = cursor && isFinite(Number(cursor.time)) ? Math.floor(Number(cursor.time)) : session.time;
  const input = {
    config: {
      filter: filterSel,
      nickname: nickname,
      favorite: 0,
      recent: 0,
      vip: 0,
      sort: { id: sortId }
    },
    offset: { from: from, length: CHUNK_LENGTH },
    origin: "btn-more",
    stat: 0,
    data: { from: from, time: time, off: cursor ? cursor.off : null },
    csrfProtectionToken: session.token
  };
  const res = host.fetch({
    method: "POST",
    url: LIST_URL + "?x-req=" + page + "&x-off-s=" + from,
    headers: {
      "User-Agent": USER_AGENT,
      "Content-Type": "application/x-www-form-urlencoded",
      "X-Requested-With": "XMLHttpRequest",
      Referer: HOME_URL
    },
    body: formBody(input),
    timeoutMs: 30000,
    limit: 4 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  const body = str(res.body);
  checkChallenge(body);
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("XloveCam 請求失敗（HTTP " + res.status + "）");
  }
  let data;
  try {
    data = JSON.parse(body);
  } catch (error) {
    throw new Error("XloveCam 返回了無效的數據");
  }
  const content = isRecord(data) && isRecord(data.content) ? data.content : null;
  if (!content || !Array.isArray(content.performerList)) {
    throw new Error("XloveCam 返回了無效的數據");
  }
  return content;
}

function nextCursor(content) {
  const next = isRecord(content) && isRecord(content.nextQuery) ? content.nextQuery : null;
  if (!next) {
    return null;
  }
  const from = Number(next.from);
  const time = Number(next.time);
  if (!isFinite(from) || from <= 0 || from > 100000 || !isFinite(time) || time <= 0) {
    return null;
  }
  return { from: Math.floor(from), time: Math.floor(time), off: next.off === undefined ? null : next.off };
}

function ratingText(row) {
  const rating = Number(isRecord(row) ? row.rating : 0);
  return isFinite(rating) && rating > 0 ? "★ " + rating.toFixed(2) : "";
}

function roomDrama(row, fallbackCategory) {
  const nickname = str(isRecord(row) ? row.nickname : "").trim();
  const cover = str(isRecord(row) ? row.profileImg : "").trim();
  const catName = categoryName(fallbackCategory);
  const rating = ratingText(row);
  const desc = "直播中" + (catName && fallbackCategory !== "all" ? " · " + catName : "") + (rating ? " · " + rating : "");
  return {
    id: host.dramaId(nickname),
    source: host.source,
    sourceId: nickname,
    title: nickname,
    name: nickname,
    desc: desc,
    intro: desc,
    cover: cover,
    coverUrl: cover,
    channelName: CHANNEL,
    categoryName: fallbackCategory === "all" ? "" : catName,
    remark: rating || "直播中",
    badge: "直播",
    tags: [],
    totalEpisode: 1,
    episodeCount: 1
  };
}

function publicRooms(rows, fallbackCategory) {
  const items = [];
  const seen = {};
  if (!Array.isArray(rows)) {
    return items;
  }
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!isRecord(row)) {
      continue;
    }
    const nickname = str(row.nickname).trim();
    if (!ID_PATTERN.test(nickname) || seen[nickname]) {
      continue;
    }
    if (Number(row.showType) !== 1) {
      continue;
    }
    if (!COVER_PATTERN.test(str(row.profileImg).trim())) {
      continue;
    }
    if (!str(row.hlsPlaylist).trim()) {
      continue;
    }
    seen[nickname] = true;
    items.push(roomDrama(row, fallbackCategory));
  }
  return items;
}

function catalogPage(page, category, filterValues) {
  if (!validCategory(category)) {
    throw new Error("XloveCam 沒有這個分類");
  }
  const catId = categoryDef(str(category)) ? str(category) : "all";
  const current = pageOf(page);
  if (current > MAX_CHAIN) {
    return { items: [], hasMore: false };
  }
  const session = fetchSession();
  const sortId = sortIdOf(filterValues);
  const filterSel = filterSelOf(catId, filterValues);
  let cursor = { from: 0, time: session.time, off: null };
  let content = null;
  for (let i = 1; i <= current; i++) {
    content = postOnlineList(session, i, cursor, sortId, filterSel, "");
    if (i < current) {
      const next = content.moreItemAvailable === true ? nextCursor(content) : null;
      if (!next) {
        return { items: [], hasMore: false };
      }
      cursor = next;
    }
  }
  const items = publicRooms(content.performerList, catId);
  if (items.length === 0) {
    return { items: [], hasMore: false, warning: "XloveCam 這個分類當前沒有公開直播間" };
  }
  return {
    items: items,
    hasMore: content.moreItemAvailable === true && nextCursor(content) !== null
  };
}

function searchRooms(keyword) {
  const session = fetchSession();
  const content = postOnlineList(session, 1, { from: 0, time: session.time, off: null }, 35, {}, keyword);
  return publicRooms(content.performerList, "all");
}

function search(page, query, filterValues) {
  const keyword = str(query).trim();
  if (!keyword || pageOf(page) > 1) {
    return { items: [], hasMore: false };
  }
  return { items: searchRooms(keyword), hasMore: false };
}

function suggestions(query) {
  try {
    const keyword = str(query).trim();
    if (!keyword || keyword.length > 80) {
      return [];
    }
    const cacheKey = "xlovecam:suggest:" + keyword.toLowerCase();
    try {
      const cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    const rooms = searchRooms(keyword);
    const out = [];
    for (let i = 0; i < rooms.length && out.length < 8; i++) {
      if (out.indexOf(rooms[i].sourceId) < 0) {
        out.push(rooms[i].sourceId);
      }
    }
    try {
      host.cacheSet(cacheKey, JSON.stringify(out), 2 * 60 * 1000);
    } catch (error) {}
    return out;
  } catch (error) {
    return [];
  }
}

function recommendations(genre, cursor, seen) {
  let offset = parseInt(cursor, 10);
  if (isNaN(offset) || offset < 0) {
    offset = 0;
  }
  const exclude = {};
  if (Array.isArray(seen)) {
    for (let i = 0; i < seen.length; i++) {
      exclude[str(seen[i])] = true;
    }
  } else if (isRecord(seen)) {
    const keys = Object.keys(seen);
    for (let i = 0; i < keys.length; i++) {
      exclude[keys[i]] = true;
    }
  }
  const session = fetchSession();
  const content = postOnlineList(session, 1, { from: 0, time: session.time, off: null }, 35, {}, "");
  const combined = publicRooms(content.performerList, "all");
  const windowItems = combined.slice(offset, offset + REC_PAGE_SIZE);
  const items = windowItems.filter(function (drama) {
    return !exclude[drama.id] && !exclude[drama.sourceId];
  });
  const nextOffset = offset + windowItems.length;
  return { items: items, cursor: nextOffset, hasMore: nextOffset < combined.length };
}

function fetchModelData(nickname) {
  const url = SITE + "/en/model/" + encodeURIComponent(nickname.toLowerCase()) + "/";
  return parseAppData(fetchText(url, HOME_URL));
}

function performerOf(data, nickname) {
  const chat = isRecord(data.chat) ? data.chat : {};
  const info = isRecord(chat.performerInfo) ? chat.performerInfo : {};
  let p = isRecord(info.performer) ? info.performer : null;
  if (!p) {
    const bio = isRecord(data.bioPageData) ? data.bioPageData : {};
    p = isRecord(bio.performer) ? bio.performer : null;
  }
  if (!p || str(p.nickname).trim().toLowerCase() !== nickname.toLowerCase()) {
    return null;
  }
  const stream = isRecord(p.liveStreamInfo) ? p.liveStreamInfo : (isRecord(p.streamInfo) ? p.streamInfo : {});
  const showType = stream.showType !== undefined && stream.showType !== null ? stream.showType : p.showType;
  const online = p.online !== undefined && p.online !== null ? p.online : p.isOnline;
  return {
    nickname: str(p.nickname).trim(),
    profileImg: str(p.profileImg).trim() || str(stream.profileImg).trim(),
    hlsPlaylist: str(stream.hlsPlaylist).trim() || str(p.hlsPlaylistFree).trim(),
    rating: stream.rating,
    showType: showType,
    online: online,
    info: isRecord(p.info) ? p.info : {}
  };
}

function isLivePublic(x) {
  return !!x && Number(x.showType) === 1 && (x.online === 1 || x.online === true || Number(x.online) === 1);
}

function validId(value) {
  const id = str(value).trim();
  if (!ID_PATTERN.test(id)) {
    throw new Error("XloveCam 直播間不存在");
  }
  return id;
}

function detail(sourceId) {
  const id = validId(sourceId);
  const data = fetchModelData(id);
  const x = performerOf(data, id);
  if (!isLivePublic(x) || !HLS_PATTERN.test(x.hlsPlaylist)) {
    throw new Error("XloveCam 該直播間已下線，返回列表刷新看看");
  }
  const cover = COVER_PATTERN.test(x.profileImg) ? x.profileImg : "";
  const catDef = categoryByItemId(x.info.categoryId);
  const catName = catDef ? catDef.name : "";
  const rating = ratingText(x);
  const fans = Number(x.info.fanCount);
  const fanText = isFinite(fans) && fans > 0 ? Math.floor(fans) + " 粉絲" : "";
  const desc = "直播中" + (catName ? " · " + catName : "") + (rating ? " · " + rating : "") + (fanText ? " · " + fanText : "");
  const drama = {
    id: host.dramaId(x.nickname),
    source: host.source,
    sourceId: x.nickname,
    title: x.nickname,
    name: x.nickname,
    desc: desc,
    intro: desc,
    cover: cover,
    coverUrl: cover,
    channelName: CHANNEL,
    categoryName: catName,
    remark: rating || "直播中",
    badge: "直播",
    tags: catName ? [catName] : [],
    totalEpisode: 1,
    episodeCount: 1
  };
  return {
    drama: drama,
    chapters: [
      {
        id: host.chapterId(drama.sourceId, "live"),
        source: host.source,
        title: "直播",
        currentEpisode: 1
      }
    ]
  };
}

function sourceIdOfTask(task) {
  const dramaId = str(isRecord(task) ? task.dramaId : "");
  const prefix = host.source + ":";
  if (dramaId.indexOf(prefix) === 0) {
    const sid = dramaId.slice(prefix.length).trim();
    if (ID_PATTERN.test(sid)) {
      return sid;
    }
  }
  return "";
}

function resolveMedia(task) {
  const id = sourceIdOfTask(task);
  if (!id) {
    throw new Error("XloveCam 播放資訊無效，請返回詳情重新進入");
  }
  // Fresh fetch: the HLS URL is per-broadcast, so always resolve
  // against the room's current model page, never a cached one.
  const x = performerOf(fetchModelData(id), id);
  if (!isLivePublic(x) || !HLS_PATTERN.test(x.hlsPlaylist)) {
    throw new Error("XloveCam 該直播間已下線，換個房間看看");
  }
  return host.prepareWebMedia({ url: x.hlsPlaylist, referer: HOME_URL }, CHANNEL);
}

function extStr(value) {
  return value === undefined || value === null ? "" : str(value);
}

function extSourceIdOf(drama, id) {
  let sid = extStr(id).trim();
  if (!sid && isRecord(drama)) {
    sid = extStr(drama.sourceId).trim();
  }
  if (!sid && isRecord(drama)) {
    const full = extStr(drama.id);
    const prefix = host.source + ":";
    if (full.indexOf(prefix) === 0) {
      sid = full.slice(prefix.length).trim();
    }
  }
  return sid;
}

function coverAddress(drama, id) {
  if (isRecord(drama)) {
    const existing = extStr(drama.cover) || extStr(drama.coverUrl);
    if (existing) {
      return existing;
    }
  }
  const sid = extSourceIdOf(drama, id);
  if (!ID_PATTERN.test(sid)) {
    throw new Error("XloveCam 條目 ID 無效");
  }
  const x = performerOf(fetchModelData(sid), sid);
  if (!x || !COVER_PATTERN.test(x.profileImg)) {
    throw new Error("XloveCam 封面暫不可用");
  }
  return x.profileImg;
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  filters: filters,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia,
  suggestions: suggestions,
  recommendations: recommendations,
  coverAddress: coverAddress
};
