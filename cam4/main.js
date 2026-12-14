// CAM4 (cam4.com) live module for Hopeapp.
// Ported from the iDuanju hp-cam4 plugin logic (itself converted
// from Hentai-Park cam4.js), rewritten to the Hopeapp contract.
// Public rooms only, no login:
//   - Catalog: POST https://www.cam4.com/graph (GraphQL
//     getTrendingCamsData) with BroadcastsInput {cursor, filters,
//     gender, orderBy}. Categories are the site's four public-room
//     genders (female / male / transgender / couple, as linked from
//     the home page). orderBy values verified live: "trending"
//     (default), "mostViewers", "recent" — unknown values fall back
//     to trending server-side, so only these three are offered.
//     filters[] takes site filter slugs (language / region / "new"
//     etc. from the /<gender>/<slug> links); every slug offered in
//     filters() was live-verified to narrow the result set.
//   - Items keep the plugin's rule: username ^[A-Za-z0-9_]{1,80}$,
//     preview.poster present, showType === "PUBLIC_SHOW" only.
//   - Search: GraphQL search.live(term, size) — partial username
//     matches across genders (verified live; the SearchInput gender
//     does not scope live results, so no input is sent).
//   - Detail / playback: GET /rest/v1.0/profile/<username>/streamInfo
//     returns cdnURL / edgeURL (live HLS .m3u8) for a public room;
//     204 / empty / no URL means the room is offline. Detail also
//     looks the room up via broadcasts(users:[username]) for its
//     poster / viewers / tags. Snapshot covers also resolve without
//     the signed ?s= token at snapshots.xcdnpro.com/thumbnails/<u>.
// No key material: the HLS URL is per-room page data read at play
// time from the public streamInfo endpoint.

const SITE = "https://www.cam4.com";
const GRAPH_URL = SITE + "/graph";
const SNAPSHOT_BASE = "https://snapshots.xcdnpro.com/thumbnails/";
const USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const CHANNEL = "CAM4";
const PAGE_SIZE = 20;
const ID_PATTERN = /^[A-Za-z0-9_]{1,80}$/;
const HLS_PATTERN = /^https:\/\/[^\s#]+\.m3u8(?:\?[^\s#]*)?$/;
const COVER_PATTERN = /^https:\/\/[^\s#]+$/;

const BROADCASTS_QUERY = "query getTrendingCamsData($input: BroadcastsInput) { broadcasts(input: $input) {total items {id username showType viewers gender preview {src poster} tags {name slug}}} }";
const SEARCH_QUERY = "query SearchLive($term: String!) { search { live(term:$term, size:60) { items { username showType gender country profileImageURL preview {src poster} tags {name slug} } } } }";

// The site's four public-room categories (home-page gender links).
const CATEGORIES = [
  { id: "female", name: "女性" },
  { id: "male", name: "男性" },
  { id: "transgender", name: "跨性別" },
  { id: "couple", name: "情侶" }
];

// Site filter slugs offered as the "tag" filter group. All were
// live-verified on 2026-12-03 to return a narrowed broadcasts
// total for gender=female. Deliberately excluded: "teen"
// (ambiguous label), "private-show" (this module is public rooms
// only), "hd" (server treats it as a no-op) and the gender-specific
// body-type slugs (they return nothing outside their gender).
const TAG_FILTERS = [
  { id: "new", name: "新人" },
  { id: "english", name: "英語" },
  { id: "spanish", name: "西班牙語" },
  { id: "french", name: "法語" },
  { id: "german", name: "德語" },
  { id: "italian", name: "意大利語" },
  { id: "portuguese", name: "葡萄牙語" },
  { id: "united-states", name: "美國" },
  { id: "united-kingdom", name: "英國" },
  { id: "germany", name: "德國" },
  { id: "france", name: "法國" },
  { id: "spain", name: "西班牙" },
  { id: "italy", name: "意大利" },
  { id: "brazil", name: "巴西" },
  { id: "asian", name: "亞洲" },
  { id: "black", name: "黑人" },
  { id: "white", name: "白人" },
  { id: "hispanic", name: "拉丁裔" },
  { id: "mobile", name: "手機直播" },
  { id: "livetouch", name: "LiveTouch" }
];
const TAG_IDS = TAG_FILTERS.map(function (entry) { return entry.id; });
const SORT_VALUES = ["mostViewers", "recent"];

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
  const tagOptions = [{ id: "", name: "全部" }];
  for (let i = 0; i < TAG_FILTERS.length; i++) {
    tagOptions.push({ id: TAG_FILTERS[i].id, name: TAG_FILTERS[i].name });
  }
  return [
    {
      id: "sort",
      name: "排序",
      options: [
        { id: "", name: "熱門" },
        { id: "mostViewers", name: "最多觀看" },
        { id: "recent", name: "最新上線" }
      ]
    },
    { id: "tag", name: "標籤", options: tagOptions }
  ];
}

function filterPick(filterValues, id, allowed) {
  if (!isRecord(filterValues)) {
    return "";
  }
  const text = str(filterValues[id]).trim();
  if (allowed && allowed.indexOf(text) < 0) {
    return "";
  }
  return text;
}

function checkChallenge(body) {
  const head = str(body).slice(0, 16384);
  if (head.indexOf("Just a moment") >= 0 ||
      head.indexOf("challenges.cloudflare.com") >= 0 ||
      head.indexOf("_cf_chl_opt") >= 0) {
    throw new Error("CAM4 CF_CHALLENGE：站點要求 Cloudflare 人機驗證，請完成人機驗證後重試");
  }
}

function graphRequest(query, variables) {
  const res = host.fetch({
    method: "POST",
    url: GRAPH_URL,
    headers: {
      "User-Agent": USER_AGENT,
      "Content-Type": "application/json",
      Referer: SITE + "/",
      Origin: SITE
    },
    body: JSON.stringify({ query: query, variables: variables }),
    timeoutMs: 30000,
    limit: 4 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  const body = str(res.body);
  checkChallenge(body);
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("CAM4 請求失敗（HTTP " + res.status + "）");
  }
  let data;
  try {
    data = JSON.parse(body);
  } catch (error) {
    throw new Error("CAM4 返回了無效的數據");
  }
  if (!isRecord(data) || !isRecord(data.data)) {
    throw new Error("CAM4 返回了無效的數據");
  }
  return data.data;
}

function fetchStreamInfo(username) {
  const res = host.fetch({
    url: SITE + "/rest/v1.0/profile/" + encodeURIComponent(username) + "/streamInfo",
    headers: { "User-Agent": USER_AGENT, Referer: SITE + "/" + username },
    timeoutMs: 30000,
    limit: 1024 * 1024,
    acceptStatus: [204, 400, 403, 404, 500]
  });
  const body = str(res.body).trim();
  checkChallenge(body);
  // 204 / empty body is how the site answers for an offline room.
  if (res.status === 204 || body === "") {
    return null;
  }
  if (res.status === 404) {
    return null;
  }
  if (res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("CAM4 請求失敗（HTTP " + res.status + "）");
  }
  let data;
  try {
    data = JSON.parse(body);
  } catch (error) {
    throw new Error("CAM4 返回了無效的數據");
  }
  return isRecord(data) ? data : null;
}

function streamUrlOf(info) {
  if (!isRecord(info)) {
    return "";
  }
  const url = str(info.cdnURL).trim() || str(info.edgeURL).trim();
  return HLS_PATTERN.test(url) ? url : "";
}

function snapshotCover(username) {
  return SNAPSHOT_BASE + encodeURIComponent(username);
}

function tagNames(tags) {
  const names = [];
  if (!Array.isArray(tags)) {
    return names;
  }
  for (let i = 0; i < tags.length && names.length < 24; i++) {
    const name = isRecord(tags[i]) ? str(tags[i].name).trim() : "";
    if (name && names.indexOf(name) < 0) {
      names.push(name);
    }
  }
  return names;
}

function roomDrama(row, fallbackCategory) {
  const username = str(isRecord(row) ? row.username : "").trim();
  const preview = isRecord(row) && isRecord(row.preview) ? row.preview : {};
  const poster = str(preview.poster).trim();
  const cover = COVER_PATTERN.test(poster) ? poster : snapshotCover(username);
  const gender = str(isRecord(row) ? row.gender : "").trim();
  const catId = categoryDef(gender) ? gender : str(fallbackCategory);
  const catName = categoryName(catId);
  const viewers = Number(isRecord(row) ? row.viewers : 0);
  const viewerText = isFinite(viewers) && viewers > 0 ? Math.floor(viewers) + " 人觀看" : "";
  const desc = "直播中" + (catName ? " · " + catName : "") + (viewerText ? " · " + viewerText : "");
  return {
    id: host.dramaId(username),
    source: host.source,
    sourceId: username,
    title: username,
    name: username,
    desc: desc,
    intro: desc,
    cover: cover,
    coverUrl: cover,
    channelName: CHANNEL,
    categoryName: catName,
    remark: viewerText || "直播中",
    badge: "直播",
    tags: tagNames(isRecord(row) ? row.tags : null),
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
    const username = str(row.username).trim();
    if (!ID_PATTERN.test(username) || seen[username]) {
      continue;
    }
    if (str(row.showType) !== "PUBLIC_SHOW") {
      continue;
    }
    const preview = isRecord(row.preview) ? row.preview : {};
    if (!str(preview.poster).trim() && !str(row.profileImageURL).trim()) {
      continue;
    }
    seen[username] = true;
    const drama = roomDrama(row, fallbackCategory);
    if (!COVER_PATTERN.test(str(preview.poster).trim()) && COVER_PATTERN.test(str(row.profileImageURL).trim())) {
      drama.cover = str(row.profileImageURL).trim();
      drama.coverUrl = drama.cover;
    }
    items.push(drama);
  }
  return items;
}

function catalogPage(page, category, filterValues) {
  if (!validCategory(category)) {
    throw new Error("CAM4 沒有這個分類");
  }
  const gender = categoryDef(str(category)) ? str(category) : "female";
  const current = pageOf(page);
  const sort = filterPick(filterValues, "sort", SORT_VALUES);
  const tag = filterPick(filterValues, "tag", TAG_IDS);
  const input = {
    cursor: { first: PAGE_SIZE, offset: (current - 1) * PAGE_SIZE },
    filters: tag ? [tag] : [],
    gender: gender,
    orderBy: sort || "trending"
  };
  const data = graphRequest(BROADCASTS_QUERY, { input: input });
  const broadcasts = isRecord(data.broadcasts) ? data.broadcasts : null;
  if (!broadcasts || !Array.isArray(broadcasts.items)) {
    throw new Error("CAM4 返回了無效的數據");
  }
  const total = Number(broadcasts.total);
  const items = publicRooms(broadcasts.items, gender);
  if (items.length === 0) {
    return { items: [], hasMore: false, warning: "CAM4 這個分類當前沒有公開直播間" };
  }
  return {
    items: items,
    hasMore: isFinite(total) ? current * PAGE_SIZE < total : broadcasts.items.length >= PAGE_SIZE
  };
}

function search(page, query, filterValues) {
  const keyword = str(query).trim();
  if (!keyword || pageOf(page) > 1) {
    return { items: [], hasMore: false };
  }
  const data = graphRequest(SEARCH_QUERY, { term: keyword });
  const live = isRecord(data.search) && isRecord(data.search.live) ? data.search.live : null;
  if (!live || !Array.isArray(live.items)) {
    throw new Error("CAM4 返回了無效的數據");
  }
  return { items: publicRooms(live.items, ""), hasMore: false };
}

function suggestions(query) {
  try {
    const keyword = str(query).trim();
    if (!keyword || keyword.length > 80) {
      return [];
    }
    const cacheKey = "cam4:suggest:" + keyword.toLowerCase();
    try {
      const cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    const data = graphRequest(SEARCH_QUERY, { term: keyword });
    const live = isRecord(data.search) && isRecord(data.search.live) ? data.search.live : null;
    const out = [];
    if (live && Array.isArray(live.items)) {
      for (let i = 0; i < live.items.length && out.length < 8; i++) {
        const row = live.items[i];
        const username = isRecord(row) ? str(row.username).trim() : "";
        if (ID_PATTERN.test(username) && str(row.showType) === "PUBLIC_SHOW" && out.indexOf(username) < 0) {
          out.push(username);
        }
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

function lookupRoom(username) {
  try {
    const data = graphRequest(BROADCASTS_QUERY, {
      input: {
        cursor: { first: 3, offset: 0 },
        filters: [],
        orderBy: "trending",
        users: [username]
      }
    });
    const broadcasts = isRecord(data.broadcasts) ? data.broadcasts : null;
    if (!broadcasts || !Array.isArray(broadcasts.items)) {
      return null;
    }
    for (let i = 0; i < broadcasts.items.length; i++) {
      const row = broadcasts.items[i];
      if (isRecord(row) && str(row.username).trim().toLowerCase() === username.toLowerCase()) {
        return row;
      }
    }
    return null;
  } catch (error) {
    return null;
  }
}

function validId(value) {
  const id = str(value).trim();
  if (!ID_PATTERN.test(id)) {
    throw new Error("CAM4 直播間不存在");
  }
  return id;
}

function detail(sourceId) {
  const id = validId(sourceId);
  const info = fetchStreamInfo(id);
  if (!streamUrlOf(info)) {
    throw new Error("CAM4 該直播間已下線，返回列表刷新看看");
  }
  const row = lookupRoom(id);
  let drama;
  if (row) {
    drama = roomDrama(row, "");
  } else {
    drama = {
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: id,
      name: id,
      desc: "直播中",
      intro: "直播中",
      cover: snapshotCover(id),
      coverUrl: snapshotCover(id),
      channelName: CHANNEL,
      categoryName: "",
      remark: "直播中",
      badge: "直播",
      tags: [],
      totalEpisode: 1,
      episodeCount: 1
    };
  }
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
    throw new Error("CAM4 播放資訊無效，請返回詳情重新進入");
  }
  // Fresh fetch: the HLS URL is per-broadcast, so always resolve
  // against the room's current streamInfo, never a cached one.
  const url = streamUrlOf(fetchStreamInfo(id));
  if (!url) {
    throw new Error("CAM4 該直播間已下線，換個房間看看");
  }
  return host.prepareWebMedia({ url: url, referer: SITE + "/" }, CHANNEL);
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
    throw new Error("CAM4 條目 ID 無效");
  }
  return snapshotCover(sid);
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
  coverAddress: coverAddress
};
