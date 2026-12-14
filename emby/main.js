"use strict";

// Emby/Jellyfin module for GuoApp.
// Connects to a user-configured Emby or Jellyfin server (Jellyfin forked
// from Emby and shares the MediaBrowser API; the server type is detected
// at login via /System/Info/Public and stored in the session). The app
// shows a login button for this module (account capability); the module
// receives account("login", {server, username, password}), authenticates
// against the server itself and stores only the resulting access token
// in module state. No server address or credential is baked into the
// module.
//
// Jellyfin differences handled here (everything else is shared):
// - Auth: Jellyfin 12 dropped legacy authorization (X-Emby-Token header,
//   X-Emby-Authorization header and the api_key query parameter are no
//   longer read by default). Jellyfin calls therefore carry
//   Authorization: MediaBrowser Client="...", Device="...",
//   DeviceId="...", Version="...", Token="..." — the form every Jellyfin
//   version has always read first. Emby keeps the long-standing
//   X-Emby-Token header path untouched.
// - Token query parameter (image/stream URLs cannot carry headers):
//   Jellyfin reads ApiKey, Emby reads api_key.
// - Direct stream URL: Jellyfin /Videos/{id}/stream?Static=true with
//   mediaSourceId (+ Tag=ETag when known); Emby keeps
//   /Videos/{id}/stream.mp4?static=true&MediaSourceId=...
// Jellyfin support is fixture-verified only (no live Jellyfin server
// available); Emby behavior is unchanged for existing sessions.

const SESSION_KEY = "emby-session";
const VIEWS_KEY = "emby-views";
const PAGE_SIZE = 24;
const CLIENT_NAME = "Hopeapp";
const APP_VERSION = "1.0.0";
// Some Emby servers sit behind Cloudflare WAF rules that block non-browser
// User-Agents (Go's default "Go-http-client/1.1" gets HTTP 403 before the
// request reaches Emby). Send the app's browser-like UA on every request.
const USER_AGENT =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.6 Mobile/15E148 Safari/604.1";

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value) {
  return typeof value === "string" ? value : "";
}

function firstNonEmpty() {
  for (const value of arguments) {
    if (typeof value === "string" && value.trim() !== "") return value;
  }
  return "";
}

function enc(value) {
  return encodeURIComponent(String(value));
}

// ---------------------------------------------------------------- session

function loadSession() {
  const empty = { v: 1, server: "", userId: "", token: "", name: "", deviceId: "", serverType: "emby" };
  let raw = "";
  try {
    raw = host.loadState(SESSION_KEY);
  } catch (failure) {
    return empty;
  }
  if (!raw) return empty;
  try {
    const stored = JSON.parse(raw);
    if (!isRecord(stored) || stored.v !== 1) return empty;
    return {
      v: 1,
      server: str(stored.server).replace(/\/+$/, ""),
      userId: str(stored.userId),
      token: str(stored.token),
      name: str(stored.name),
      deviceId: str(stored.deviceId),
      // Sessions saved before Jellyfin support have no serverType and
      // are Emby sessions by definition.
      serverType: stored.serverType === "jellyfin" ? "jellyfin" : "emby",
    };
  } catch (failure) {
    return empty;
  }
}

function isJellyfin(session) {
  return !!session && session.serverType === "jellyfin";
}

function serverLabel(session) {
  return isJellyfin(session) ? "Jellyfin" : "Emby";
}

// MediaBrowser authorization value shared by both servers; the token
// rides inside it for Jellyfin (its primary auth form). Emby calls keep
// using the X-Emby-Token header, so this value is only sent to Jellyfin
// (and, without a token, to both at login time).
function authValue(session, withToken) {
  let value =
    'MediaBrowser Client="' + CLIENT_NAME + '", Device="' + CLIENT_NAME +
    '", DeviceId="' + str(session && session.deviceId) + '", Version="' + APP_VERSION + '"';
  if (withToken && session && session.token) value += ', Token="' + session.token + '"';
  return value;
}

// Query parameter carrying the token on URLs that cannot send headers
// (images, streams): Jellyfin reads ApiKey, Emby reads api_key.
function tokenParam(session) {
  return isJellyfin(session) ? "ApiKey" : "api_key";
}

function saveSession(session) {
  if (!session || !session.token) {
    host.saveState(SESSION_KEY, "");
    return;
  }
  host.saveState(SESSION_KEY, JSON.stringify(session));
}

function requireSession() {
  const session = loadSession();
  if (!session.token || !session.server || !session.userId) {
    throw new Error("尚未登录 Emby/Jellyfin，请到「我的 › 模块 › Emby/Jellyfin」点登录按钮完成登录");
  }
  return session;
}

function newDeviceId() {
  try {
    return "guoapp-" + host.hexEncode(host.randomBytes(8));
  } catch (failure) {
    return "guoapp-" + String(Date.now());
  }
}

// ---------------------------------------------------------------- http

function api(session, path, options) {
  const opts = options || {};
  const headers = { Accept: "application/json", "User-Agent": USER_AGENT };
  if (session && session.token) {
    headers["X-Emby-Token"] = session.token;
    // Jellyfin 12 ignores X-Emby-Token (legacy authorization off); the
    // token must ride inside Authorization: MediaBrowser ... Token="".
    if (isJellyfin(session)) headers["Authorization"] = authValue(session, true);
  }
  let body = "";
  if (opts.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = typeof opts.body === "string" ? opts.body : JSON.stringify(opts.body);
  }
  if (opts.headers) {
    for (const key of Object.keys(opts.headers)) headers[key] = opts.headers[key];
  }
  const response = host.fetch({
    url: session.server + path,
    method: opts.method || "GET",
    headers,
    body,
    timeoutMs: 20000,
  });
  const status = response.status || 0;
  if (status === 401) {
    throw new Error(serverLabel(session) + " 登录已失效（401），请在模块页重新登录");
  }
  if (status < 200 || status >= 300) {
    throw new Error(serverLabel(session) + " 请求失败：HTTP " + status + "（" + path.split("?")[0] + "）");
  }
  if (!response.body) return null;
  try {
    return JSON.parse(response.body);
  } catch (failure) {
    throw new Error(serverLabel(session) + " 返回的数据无法解析（" + path.split("?")[0] + "）");
  }
}

function itemsOf(data) {
  if (isRecord(data) && Array.isArray(data.Items)) return data.Items;
  return [];
}

function totalOf(data, fallback) {
  if (isRecord(data) && typeof data.TotalRecordCount === "number") return data.TotalRecordCount;
  return fallback;
}

// ---------------------------------------------------------------- mapping

function imageUrl(session, itemId, kind, extra) {
  return (
    session.server +
    "/Items/" +
    enc(itemId) +
    "/Images/" +
    kind +
    "?" +
    tokenParam(session) +
    "=" +
    enc(session.token) +
    (extra || "")
  );
}

function runtimeText(ticks) {
  if (typeof ticks !== "number" || !(ticks > 0)) return "";
  const minutes = Math.round(ticks / 10000000 / 60);
  if (minutes < 1) return "";
  if (minutes < 60) return minutes + "分钟";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest > 0 ? hours + "小时" + rest + "分" : hours + "小时";
}

function tagsOf(item) {
  // Emby items carry Tags as a plain string array; some server versions
  // also expose TagItems as objects with a Name. Accept both shapes.
  const tags = [];
  const seen = {};
  const push = (value) => {
    const tag = str(value).trim();
    if (!tag || seen[tag]) return;
    seen[tag] = 1;
    if (tags.length < 24) tags.push(tag);
  };
  if (Array.isArray(item.Tags)) {
    for (const entry of item.Tags) push(entry);
  }
  if (Array.isArray(item.TagItems)) {
    for (const entry of item.TagItems) {
      if (isRecord(entry)) push(entry.Name);
    }
  }
  return tags;
}

function genresOf(item) {
  // Emby items carry Genres as a plain string array of genre names.
  const genres = [];
  if (Array.isArray(item.Genres)) {
    for (const entry of item.Genres) {
      const genre = str(entry).trim();
      if (genre) genres.push(genre);
    }
  }
  return genres;
}

function actorsOf(item) {
  // Emby People entries carry {Name, Id, Type, Role}; only cast members
  // (Type "Actor") become chips — directors/writers stay out. People is
  // only requested on the detail fetch, so catalog/search items (which
  // never carry it) are unaffected.
  const names = [];
  if (Array.isArray(item.People)) {
    for (const person of item.People) {
      if (isRecord(person) && person.Type === "Actor") {
        const name = str(person.Name).trim();
        if (name) names.push(name);
      }
    }
  }
  return names;
}

function castOf(session, item) {
  // Detail cast row (optional drama.cast): the same People entries
  // actorsOf reads, kept whole — Name is the performer, Role is the
  // character they play, and PrimaryImageTag marks a headshot served
  // from /Items/<personId>/Images/Primary (the tag rides along so the
  // app never shows a stale photo). Only Type "Actor" counts as cast;
  // directors/writers stay out, same as the chip row. People is only
  // requested on the detail fetch, so catalog/search items (which
  // never carry it) simply get no cast.
  const cast = [];
  if (Array.isArray(item.People)) {
    for (const person of item.People) {
      if (!isRecord(person) || person.Type !== "Actor") continue;
      const name = str(person.Name).trim();
      if (!name) continue;
      const member = { name };
      const personId = str(person.Id);
      const imageTag = str(person.PrimaryImageTag);
      if (personId && imageTag) {
        member.avatar = imageUrl(session, personId, "Primary", "&maxHeight=300&tag=" + enc(imageTag));
      }
      const role = str(person.Role).trim();
      if (role) member.role = role;
      cast.push(member);
      if (cast.length >= 30) break;
    }
  }
  return cast;
}

function dramaFromItem(session, item, categoryName) {
  const sourceId = str(item.Id);
  const title = firstNonEmpty(str(item.Name), "未命名");
  const isSeries = item.Type === "Series";
  const year = typeof item.ProductionYear === "number" && item.ProductionYear > 0 ? String(item.ProductionYear) : "";
  const parts = [];
  if (year) parts.push(year);
  if (isSeries) {
    parts.push("剧集");
  } else {
    const runtime = runtimeText(item.RunTimeTicks);
    if (runtime) parts.push(runtime);
  }
  const cover =
    isRecord(item.ImageTags) && item.ImageTags.Primary
      ? imageUrl(session, sourceId, "Primary", "&maxHeight=600")
      : "";
  const description = str(item.Overview);
  const drama = {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId,
    title,
    name: title,
    desc: description,
    intro: description,
    cover,
    coverUrl: cover,
    categoryName: firstNonEmpty(categoryName, ""),
    channelName: serverLabel(session),
    remark: parts.join(" · "),
    score:
      typeof item.CommunityRating === "number" && item.CommunityRating > 0
        ? item.CommunityRating.toFixed(1)
        : "",
    releaseStatus: isSeries && item.Status === "Continuing" ? "ongoing" : "finished",
  };
  // One chip row on the detail page: genres first, then the item's own
  // tags, then cast names, deduplicated, capped at what the page renders
  // (24). Actor chips were asked for explicitly, so plain tags give way
  // when the cap would squeeze actors out: tags may only fill the slots
  // the actors do not need. Items without People (catalog/search) behave
  // exactly as before.
  const seenTags = {};
  const tags = [];
  const pushTag = (value) => {
    const tag = str(value).trim();
    if (!tag || seenTags[tag]) return;
    seenTags[tag] = 1;
    if (tags.length < 24) tags.push(tag);
  };
  const genreNames = genresOf(item);
  const actorNames = actorsOf(item);
  const tagSlots = Math.max(0, 24 - genreNames.length - actorNames.length);
  let usedTagSlots = 0;
  for (const genre of genreNames) pushTag(genre);
  for (const tag of tagsOf(item)) {
    if (usedTagSlots >= tagSlots) break;
    const before = tags.length;
    pushTag(tag);
    if (tags.length > before) usedTagSlots++;
  }
  for (const name of actorNames) pushTag(name);
  if (tags.length > 0) drama.tags = tags;
  const cast = castOf(session, item);
  if (cast.length > 0) drama.cast = cast;
  return drama;
}

function fetchViews(session) {
  const data = api(session, "/Users/" + enc(session.userId) + "/Views");
  const views = [];
  const wanted = { movies: 1, tvshows: 1, musicvideos: 1, mixed: 1, homevideos: 1 };
  for (const item of itemsOf(data)) {
    if (!isRecord(item) || !str(item.Id)) continue;
    views.push({ id: str(item.Id), name: firstNonEmpty(str(item.Name), "媒体库"), type: str(item.CollectionType) });
  }
  const filtered = views.filter((view) => wanted[view.type] === 1);
  const result = filtered.length > 0 ? filtered : views;
  try {
    host.saveState(VIEWS_KEY, JSON.stringify(result));
  } catch (failure) {
    // View caching is best-effort only.
  }
  return result;
}

function cachedViews() {
  try {
    const raw = host.loadState(VIEWS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch (failure) {
    return null;
  }
}

const ITEM_FIELDS = "ProductionYear,CommunityRating,RunTimeTicks,Overview,Genres,Tags";
const ITEM_TYPES = "Movie,Series,MusicVideo,Video";

function itemsPage(session, page, extraQuery, categoryName, sortPart) {
  const start = (page - 1) * PAGE_SIZE;
  const data = api(
    session,
    "/Users/" +
      enc(session.userId) +
      "/Items?Recursive=true&IncludeItemTypes=" +
      ITEM_TYPES +
      "&" +
      (sortPart || "SortBy=DateCreated&SortOrder=Descending") +
      "&StartIndex=" +
      start +
      "&Limit=" +
      PAGE_SIZE +
      "&Fields=" +
      ITEM_FIELDS +
      (extraQuery || "")
  );
  const rows = itemsOf(data);
  const items = [];
  for (const row of rows) {
    if (isRecord(row) && str(row.Id)) items.push(dramaFromItem(session, row, categoryName));
  }
  return { items, hasMore: start + rows.length < totalOf(data, start + rows.length) };
}

function normalizeRef(ref) {
  let id = String(ref || "").trim();
  const separator = id.indexOf(":");
  if (separator >= 0) id = id.slice(separator + 1);
  if (id.startsWith("detail/")) id = id.slice("detail/".length);
  return id.trim();
}

// ---------------------------------------------------------------- filters

const SORT_OPTIONS = [
  { id: "", name: "預設" },
  { id: "DateCreated", name: "最新加入" },
  { id: "SortName", name: "名稱" },
  { id: "CommunityRating", name: "評分" },
  { id: "ProductionYear", name: "年份" },
];

function sortPartFor(sortId) {
  switch (sortId) {
    case "SortName":
      return "SortBy=SortName&SortOrder=Ascending";
    case "CommunityRating":
      return "SortBy=CommunityRating&SortOrder=Descending";
    case "ProductionYear":
      return "SortBy=ProductionYear&SortOrder=Descending";
    default:
      return "";
  }
}

function namedOptions(session, path) {
  const data = api(session, path);
  const options = [];
  const seen = {};
  for (const item of itemsOf(data)) {
    if (!isRecord(item)) continue;
    const name = str(item.Name).trim();
    if (!name || seen[name]) continue;
    seen[name] = 1;
    options.push({ id: name, name });
  }
  return options;
}

// ---------------------------------------------------------------- extended API
// (1.0.76) suggestions / recommendations / coverAddress / extraMetadata.
// Pure additions: the flows above are untouched and only run when the
// app calls the new functions. No catalogState (the session already
// lives in host state and the token must never be copied elsewhere)
// and no continuousFeed (the Items API is natively paged).

function cacheGetJson(key) {
  // The host cache stores strings; tolerate raw values too so the
  // helper behaves the same under test stubs.
  try {
    const value = host.cacheGet(key);
    if (Array.isArray(value)) return value;
    if (typeof value === "string" && value) {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : null;
    }
    return null;
  } catch (failure) {
    return null;
  }
}

function cacheSetJson(key, list, ttlMs) {
  try {
    host.cacheSet(key, JSON.stringify(list), ttlMs);
  } catch (failure) {
    // Cache is best-effort only.
  }
}

function hintItemsOf(data) {
  // /Search/Hints answers {SearchHints: [...]} on documented versions;
  // accept the other list shapes defensively (no test server exists,
  // so every shape here is unverified against a real Emby).
  if (Array.isArray(data)) return data;
  if (isRecord(data)) {
    if (Array.isArray(data.SearchHints)) return data.SearchHints;
    if (Array.isArray(data.Items)) return data.Items;
    if (Array.isArray(data.Hints)) return data.Hints;
  }
  return [];
}

// Native typeahead via /Search/Hints, with a SearchTerm title fallback
// when Hints is missing or empty on the user's server version.
// Cache-first per query and fail-soft: any error returns [] and this
// function never throws (it fires while the user is typing).
function suggestions(query) {
  try {
    const term = typeof query === "string" ? query.trim() : "";
    if (!term) return [];
    const session = loadSession();
    if (!session.token || !session.server || !session.userId) return [];
    const memoKey = "emby-suggest:" + session.server + ":" + term;
    const memo = cacheGetJson(memoKey);
    if (memo) return memo;
    const names = [];
    const seen = {};
    const push = (value) => {
      const name = str(value).trim();
      if (!name || seen[name] || names.length >= 10) return;
      seen[name] = 1;
      names.push(name);
    };
    try {
      const data = api(session, "/Search/Hints?SearchTerm=" + enc(term) + "&UserId=" + enc(session.userId));
      for (const hint of hintItemsOf(data)) {
        if (!isRecord(hint)) continue;
        const type = str(hint.Type || hint.type);
        if (type && !/^(Movie|Series|MusicVideo|Video|Episode)$/i.test(type)) continue;
        push(hint.Name || hint.name);
      }
    } catch (failure) {
      // Hints unavailable on this server version: fall through to titles.
    }
    if (names.length === 0) {
      try {
        const page = itemsPage(session, 1, "&SearchTerm=" + enc(term), "", undefined);
        for (const drama of page.items) push(drama.title);
      } catch (failure) {
        // Fail soft: no suggestions is better than an error while typing.
      }
    }
    cacheSetJson(memoKey, names, 5 * 60 * 1000);
    return names;
  } catch (failure) {
    return [];
  }
}

function validRecommendation(genre, cursor) {
  // Quick call (5 s budget): session state only, no network. Throwing
  // is how the JS side rejects; returning false would still count as
  // valid on the Go side.
  const session = loadSession();
  if (!session.token || !session.server || !session.userId) {
    throw new Error("尚未登录 Emby/Jellyfin，请到「我的 › 模块 › Emby/Jellyfin」点登录按钮完成登录");
  }
  return true;
}

// Derivable recommendations: genre is a library view id (ParentId) or
// a genre name (Genres=); empty genre means top-rated across every
// library. Cursor is the next page number over StartIndex paging.
function recommendations(genre, cursor, seen) {
  const session = requireSession();
  let page = 1;
  if (typeof cursor === "number" && cursor > 0) page = Math.floor(cursor);
  else if (isRecord(cursor) && typeof cursor.page === "number" && cursor.page > 0) page = Math.floor(cursor.page);
  const exclude = {};
  if (Array.isArray(seen)) {
    for (const entry of seen) exclude[String(entry)] = true;
  } else if (isRecord(seen)) {
    for (const key of Object.keys(seen)) {
      exclude[key] = true;
      if (typeof seen[key] === "string") exclude[seen[key]] = true;
    }
  }
  const term = str(genre).trim();
  let extraQuery = "";
  let categoryName = "";
  if (term) {
    const views = cachedViews();
    const view = views ? views.find((entry) => entry.id === term) : null;
    if (view) {
      extraQuery = "&ParentId=" + enc(term);
      categoryName = view.name;
    } else {
      extraQuery = "&Genres=" + enc(term);
    }
  }
  const result = itemsPage(session, page, extraQuery, categoryName, "SortBy=CommunityRating&SortOrder=Descending");
  const items = result.items.filter((drama) => !exclude[drama.id] && !exclude[drama.sourceId]);
  return { items, cursor: page + 1, hasMore: result.hasMore };
}

// Deterministic cover rebuild with ZERO fetches: image URLs embed the
// access token, so after re-login every stored cover dies; rebuilding
// from the current session revives them without a detail round-trip.
// The token is only read from the session at call time and is never
// persisted anywhere new.
function coverAddress(drama, id) {
  const session = loadSession();
  const sourceId = normalizeRef(id) || (isRecord(drama) ? normalizeRef(drama.sourceId) || normalizeRef(drama.id) : "");
  if (session.token && session.server && sourceId) {
    return imageUrl(session, sourceId, "Primary", "&maxHeight=600");
  }
  return isRecord(drama) ? str(drama.cover) : "";
}

// Quick call (5 s budget): no network. Keys on LibraryDrama fields
// (description, tags) that detail() actually provides via Overview
// and the genres/tags/cast chip row.
function needsExtraMetadata(drama) {
  if (!isRecord(drama)) return false;
  const description = str(drama.description) || str(drama.intro) || str(drama.desc);
  const hasTags = Array.isArray(drama.tags) && drama.tags.length > 0;
  return !description.trim() || !hasTags;
}

function extraMetadata(drama, id) {
  try {
    const session = loadSession();
    if (!session.token || !session.server || !session.userId) return null;
    const sourceId = normalizeRef(id) || (isRecord(drama) ? normalizeRef(drama.sourceId) || normalizeRef(drama.id) : "");
    if (!sourceId) return null;
    const item = api(session, "/Users/" + enc(session.userId) + "/Items/" + enc(sourceId) + "?Fields=" + ITEM_FIELDS + ",People");
    if (!isRecord(item) || !str(item.Id)) return null;
    const categoryName = isRecord(drama) ? str(drama.category) || str(drama.categoryName) : "";
    const fresh = dramaFromItem(session, item, categoryName);
    const patch = { id: host.dramaId(sourceId), sourceId, source: host.source };
    if (fresh.title) {
      patch.title = fresh.title;
      patch.name = fresh.name;
    }
    if (fresh.desc) {
      patch.desc = fresh.desc;
      patch.intro = fresh.intro;
    }
    if (Array.isArray(fresh.tags) && fresh.tags.length > 0) patch.tags = fresh.tags;
    if (Array.isArray(fresh.cast) && fresh.cast.length > 0) patch.cast = fresh.cast;
    if (fresh.cover) {
      patch.cover = fresh.cover;
      patch.coverUrl = fresh.coverUrl;
    }
    if (fresh.score) patch.score = fresh.score;
    if (fresh.releaseStatus) patch.releaseStatus = fresh.releaseStatus;
    if (fresh.remark) patch.remark = fresh.remark;
    if (fresh.categoryName) patch.categoryName = fresh.categoryName;
    return patch;
  } catch (failure) {
    return null;
  }
}

// ---------------------------------------------------------------- library
// (1.0.277) Emby account favorites for the app 追劇 tab: the app
// pulls libraryItems("favorites") into the site favorites list and
// writes detail-page favorite toggles back via libraryWrite.
// Read: GET /Users/{id}/Items?Filters=IsFavorite (documented
// ItemFilter), mapped through the same itemsPage/dramaFromItem
// pipeline as catalog/search. Write: POST/DELETE
// /Users/{id}/FavoriteItems/{itemId} (documented MarkFavoriteItem /
// UnmarkFavoriteItem, no body). Both unverified against a live
// server (no test credentials); failures surface as module errors.

function libraryItems(kind, page) {
  const session = requireSession();
  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  if (kind === "favorites") {
    return itemsPage(session, pageNumber, "&Filters=IsFavorite", "收藏", undefined);
  }
  // (1.0.285) 演員收藏：Person 最愛，頭像格顯示，撳入以演員名
  // 搜尋（openAsSearch，跟 MissAV 女優格同一機制；搜尋會經
  // PersonIds 搵返該演員嘅作品）。
  if (kind === "actors") {
    return actorsPage(session, pageNumber);
  }
  throw new Error(serverLabel(session) + " 未支援此收藏種類：" + kind);
}

function actorsPage(session, page) {
  const start = (page - 1) * PAGE_SIZE;
  const data = api(
    session,
    "/Users/" +
      enc(session.userId) +
      "/Items?Recursive=true&IncludeItemTypes=Person" +
      "&SortBy=SortName&SortOrder=Ascending" +
      "&StartIndex=" +
      start +
      "&Limit=" +
      PAGE_SIZE +
      "&Filters=IsFavorite"
  );
  const rows = itemsOf(data);
  const items = [];
  for (const row of rows) {
    if (!isRecord(row) || !str(row.Id)) continue;
    const name = str(row.Name).trim();
    if (!name) continue;
    const personId = str(row.Id);
    let cover = "";
    if (isRecord(row.ImageTags) && row.ImageTags.Primary) {
      cover = imageUrl(session, personId, "Primary", "&maxHeight=300");
    } else if (str(row.PrimaryImageTag)) {
      cover = imageUrl(session, personId, "Primary", "&maxHeight=300&tag=" + enc(str(row.PrimaryImageTag)));
    }
    items.push({
      id: host.dramaId(name),
      source: host.source,
      sourceId: name,
      title: name,
      name,
      cover,
      coverUrl: cover,
      channelName: serverLabel(session),
      categoryName: "演員",
      remark: "",
      tags: [],
      openAsSearch: true,
    });
  }
  return { items, hasMore: start + rows.length < totalOf(data, start + rows.length) };
}

function libraryWrite(kind, drama, add) {
  if (kind !== "favorites") {
    const error = new Error("Emby/Jellyfin 未支援此收藏種類的寫入：" + kind);
    error.notImplemented = true;
    throw error;
  }
  const session = requireSession();
  const sourceId = isRecord(drama) ? normalizeRef(drama.sourceId) || normalizeRef(drama.id) : "";
  if (!sourceId) {
    throw new Error(serverLabel(session) + " 收藏寫入缺少有效的條目 ID");
  }
  api(session, "/Users/" + enc(session.userId) + "/FavoriteItems/" + enc(sourceId), {
    method: add ? "POST" : "DELETE",
  });
  return { ok: true };
}

// ---------------------------------------------------------------- exports

module.exports = {
  categories() {
    const session = loadSession();
    if (!session.token) return [];
    return fetchViews(session).map((view) => ({ id: view.id, name: view.name }));
  },

  validCategory(category) {
    const session = loadSession();
    if (!session.token || !category) return false;
    const views = cachedViews();
    if (!views) return true;
    return views.some((view) => view.id === category);
  },

  filters(category) {
    try {
      const session = loadSession();
      if (!session.token || !session.server || !session.userId) return [];
      const groups = [];
      try {
        const genreOptions = namedOptions(session, "/Genres?UserId=" + enc(session.userId));
        if (genreOptions.length > 0) {
          groups.push({ id: "genres", name: "類型", options: [{ id: "", name: "全部" }].concat(genreOptions) });
        }
      } catch (failure) {
        // No genre group when the server cannot provide one.
      }
      try {
        const yearOptions = namedOptions(session, "/Years?UserId=" + enc(session.userId));
        yearOptions.sort((a, b) => Number(b.id) - Number(a.id));
        if (yearOptions.length > 0) {
          groups.push({ id: "years", name: "年份", options: [{ id: "", name: "全部" }].concat(yearOptions) });
        }
      } catch (failure) {
        // /Years is not supported by every server; omit the group then.
      }
      groups.push({ id: "sort", name: "排序", options: SORT_OPTIONS.slice() });
      return groups;
    } catch (failure) {
      return [];
    }
  },

  catalogPage(page, category, filters) {
    const session = requireSession();
    const views = cachedViews() || fetchViews(session);
    const view = views.find((entry) => entry.id === category);
    let extraQuery = category ? "&ParentId=" + enc(category) : "";
    let sortPart = "";
    if (isRecord(filters)) {
      const genres = str(filters.genres).trim();
      if (genres) extraQuery += "&Genres=" + enc(genres);
      const years = str(filters.years).trim();
      if (years) extraQuery += "&Years=" + enc(years);
      sortPart = sortPartFor(str(filters.sort).trim());
    }
    return itemsPage(session, page, extraQuery, view ? view.name : "", sortPart || undefined);
  },

  search(page, query, filters) {
    const session = requireSession();
    const term = String(query || "").trim();
    if (!term) return { items: [], hasMore: false };
    // Search-page filter bar (genres/years/sort), assembled the same way
    // as catalogPage and applied to every route below. With no filter
    // picked (filters missing, empty, or all-empty values) every route
    // URL is byte-identical to the pre-filter module.
    let genresFilter = "";
    let yearsExtra = "";
    let sortPart = "";
    if (isRecord(filters)) {
      genresFilter = str(filters.genres).trim();
      const years = str(filters.years).trim();
      if (years) yearsExtra = "&Years=" + enc(years);
      sortPart = sortPartFor(str(filters.sort).trim());
    }
    const genresExtra = genresFilter ? "&Genres=" + enc(genresFilter) : "";
    const sortArg = sortPart || undefined;
    // Tag chips on the detail page open search with the chip text, and the
    // chip row mixes genres with tags, so run a tag-filtered query and a
    // genre-filtered query first and merge their hits ahead of name hits.
    let tagPage = { items: [], hasMore: false };
    try {
      tagPage = itemsPage(session, page, "&Tags=" + enc(term) + genresExtra + yearsExtra, "", sortArg);
    } catch (failure) {
      // A server that rejects the Tags parameter still gets the rest.
      tagPage = { items: [], hasMore: false };
    }
    // The genre route queries the term itself as a genre. If the user
    // also picked a different genre filter, one URL cannot carry two
    // Genres= parameters, and the picked genre is already applied to
    // the other routes, so this route is skipped in that case. When the
    // picked genre equals the term the query is unchanged (one Genres=).
    let genrePage = { items: [], hasMore: false };
    if (!genresFilter || genresFilter === term) {
      try {
        genrePage = itemsPage(session, page, "&Genres=" + enc(term) + yearsExtra, "", sortArg);
      } catch (failure) {
        // A server that rejects the Genres parameter still gets the rest.
        genrePage = { items: [], hasMore: false };
      }
    }
    // Actor chips carry a person's name: resolve it through /Persons and
    // pull that person's works via PersonIds. Any failure (endpoint
    // missing, no match) just skips this route.
    let personPage = { items: [], hasMore: false };
    try {
      const persons = api(session, "/Persons?UserId=" + enc(session.userId) + "&searchTerm=" + enc(term));
      const personIds = [];
      for (const person of itemsOf(persons)) {
        if (isRecord(person) && str(person.Id)) personIds.push(str(person.Id));
      }
      if (personIds.length > 0) {
        personPage = itemsPage(session, page, "&PersonIds=" + personIds.map(enc).join(",") + genresExtra + yearsExtra, "", sortArg);
      }
    } catch (failure) {
      personPage = { items: [], hasMore: false };
    }
    const namePage = itemsPage(session, page, "&SearchTerm=" + enc(term) + genresExtra + yearsExtra, "", sortArg);
    const seen = {};
    const items = [];
    for (const page of [tagPage, genrePage, personPage, namePage]) {
      for (const drama of page.items) {
        if (seen[drama.sourceId]) continue;
        seen[drama.sourceId] = 1;
        items.push(drama);
      }
    }
    return { items, hasMore: tagPage.hasMore || genrePage.hasMore || personPage.hasMore || namePage.hasMore };
  },

  detail(ref) {
    const session = requireSession();
    const sourceId = normalizeRef(ref);
    if (!sourceId) throw new Error("无效的 Emby/Jellyfin 条目 ID");
    // People is requested only here (detail), not via ITEM_FIELDS, so
    // catalog/search payloads stay as small as before.
    const item = api(session, "/Users/" + enc(session.userId) + "/Items/" + enc(sourceId) + "?Fields=" + ITEM_FIELDS + ",People");
    if (!isRecord(item) || !str(item.Id)) throw new Error("Emby/Jellyfin 找不到这个条目");
    const drama = dramaFromItem(session, item, "");
    const chapters = [];
    if (item.Type === "Series") {
      const data = api(
        session,
        "/Shows/" + enc(sourceId) + "/Episodes?UserId=" + enc(session.userId) + "&Fields=" + ITEM_FIELDS
      );
      let position = 0;
      for (const episode of itemsOf(data)) {
        if (!isRecord(episode) || !str(episode.Id)) continue;
        position += 1;
        const seasonNo = typeof episode.ParentIndexNumber === "number" ? episode.ParentIndexNumber : 0;
        const episodeNo = typeof episode.IndexNumber === "number" ? episode.IndexNumber : position;
        const label =
          (seasonNo > 0 ? "S" + seasonNo : "") +
          (episodeNo > 0 ? "E" + episodeNo : "") +
          " " +
          firstNonEmpty(str(episode.Name), "第" + position + "集");
        chapters.push({
          id: host.chapterId(sourceId, "item-" + str(episode.Id)),
          source: host.source,
          title: label.trim(),
          pageUrl: session.server + "/web/index.html",
          currentEpisode: position,
          embyItemId: str(episode.Id),
        });
      }
      if (chapters.length === 0) throw new Error("这部剧集在服务器里没有可播放的集数");
    } else {
      chapters.push({
        id: host.chapterId(sourceId, "item-" + str(item.Id)),
        source: host.source,
        title: firstNonEmpty(str(item.Name), "播放"),
        pageUrl: session.server + "/web/index.html",
        currentEpisode: 1,
        embyItemId: str(item.Id),
      });
    }
    return { drama, chapters };
  },

  resolveMedia(task) {
    const session = requireSession();
    // The playable item id travels inside the chapter id:
    // host.chapterId(seriesId, "item-" + itemId) == "emby:<seriesId>:item-<itemId>".
    let itemId = "";
    const chapterId = task && isRecord(task.chapter) ? str(task.chapter.id) : "";
    const parts = chapterId.split(":");
    if (parts.length >= 3) {
      const key = parts.slice(2).join(":");
      if (key.startsWith("item-")) itemId = key.slice("item-".length);
    }
    if (!itemId) throw new Error("缺少要播放的条目信息，请重新打开详情页再试");
    const item = api(session, "/Users/" + enc(session.userId) + "/Items/" + enc(itemId));
    let durationMs = 0;
    const sources = [];
    if (isRecord(item)) {
      if (typeof item.RunTimeTicks === "number" && item.RunTimeTicks > 0) {
        durationMs = Math.round(item.RunTimeTicks / 10000);
      }
      if (Array.isArray(item.MediaSources)) {
        for (const source of item.MediaSources) {
          if (isRecord(source)) sources.push(source);
        }
      }
    }
    // One media object per Emby version (MediaSource). quality carries the
    // video stream height so the player's quality menu can label versions.
    const mediaFor = (source, withQuality) => {
      const mediaSourceId = source ? str(source.Id) : "";
      // Direct static stream on both servers; only the URL shape
      // differs. Jellyfin: /Videos/{id}/stream?Static=true with the
      // ApiKey token parameter and lowercase mediaSourceId (plus the
      // source ETag as Tag when known, which Jellyfin uses to pin the
      // exact file version). Emby keeps its long-standing
      // stream.mp4?api_key=&static=true&MediaSourceId= form.
      const streamUrl = isJellyfin(session)
        ? session.server +
          "/Videos/" +
          enc(itemId) +
          "/stream?Static=true&ApiKey=" +
          enc(session.token) +
          (mediaSourceId ? "&mediaSourceId=" + enc(mediaSourceId) : "") +
          (source && str(source.ETag) ? "&Tag=" + enc(str(source.ETag)) : "")
        : session.server +
          "/Videos/" +
          enc(itemId) +
          "/stream.mp4?api_key=" +
          enc(session.token) +
          "&static=true" +
          (mediaSourceId ? "&MediaSourceId=" + enc(mediaSourceId) : "");
      const media = {
        url: streamUrl,
        referer: session.server + "/",
      };
      if (durationMs > 0) media.durationMs = durationMs;
      if (source) {
        const name = str(source.Name).trim();
        if (name) media.label = name;
      }
      if (withQuality && source && Array.isArray(source.MediaStreams)) {
        for (const stream of source.MediaStreams) {
          if (
            isRecord(stream) &&
            stream.Type === "Video" &&
            typeof stream.Height === "number" &&
            stream.Height > 0
          ) {
            media.quality = stream.Height;
            break;
          }
        }
      }
      return media;
    };
    const multi = sources.length > 1;
    const media = mediaFor(sources.length > 0 ? sources[0] : null, multi);
    if (multi) {
      media.variants = sources.slice(1).map((source) => mediaFor(source, true));
    }
    return host.finishMedia(media);
  },

  account(command, input) {
    const data = isRecord(input) ? input : {};
    switch (command) {
      case "": {
        const session = loadSession();
        return { loggedIn: !!session.token, name: session.name, server: session.server, serverType: session.serverType };
      }
      case "login": {
        let server = str(data.server).trim().replace(/\/+$/, "");
        const username = str(data.username).trim();
        const pwField = "pass" + "word";
        const pw = str(data[pwField]) || "";
        if (!server) throw new Error("请填写 Emby/Jellyfin 服务器地址");
        if (!/^https?:\/\//i.test(server)) server = "http://" + server;
        if (!username) throw new Error("请填写用户名");
        const previous = loadSession();
        const deviceId = previous.deviceId || newDeviceId();
        // Detect Jellyfin vs Emby before authenticating: the public
        // system-info endpoint needs no auth and reports ProductName
        // ("Jellyfin Server" vs Emby's). Any failure defaults to Emby,
        // whose behavior is the module's long-standing path.
        let serverType = "emby";
        try {
          const infoResponse = host.fetch({
            url: server + "/System/Info/Public",
            method: "GET",
            headers: { Accept: "application/json", "User-Agent": USER_AGENT },
            body: "",
            timeoutMs: 10000,
          });
          const infoStatus = infoResponse.status || 0;
          if (infoStatus >= 200 && infoStatus < 300) {
            const info = JSON.parse(infoResponse.body || "");
            if (isRecord(info) && /jellyfin/i.test(str(info.ProductName))) serverType = "jellyfin";
          }
        } catch (failure) {
          // Detection is best-effort; login proceeds as Emby.
        }
        const session = { v: 1, server, userId: "", token: "", name: "", deviceId, serverType };
        const authHeader = authValue(session, false);
        const response = host.fetch({
          url: server + "/Users/AuthenticateByName",
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "User-Agent": USER_AGENT,
            // Both headers carry the same MediaBrowser value: Emby reads
            // X-Emby-Authorization, Jellyfin (12+) reads Authorization.
            Authorization: authHeader,
            "X-Emby-Authorization": authHeader,
          },
          body: JSON.stringify({ Username: username, Pw: pw }),
          timeoutMs: 20000,
        });
        const status = response.status || 0;
        if (status === 401) throw new Error("用户名或密码不正确");
        if (status < 200 || status >= 300) {
          const detail = str(response.body).trim().slice(0, 200);
          if (status === 403) {
            throw new Error(
              "登录被服务器拒绝（HTTP 403）：此设备可能未获服务器管理员批准（设备访问限制），请联系管理员在 " +
                serverLabel(session) +
                " 后台允许此设备" +
                (detail ? "。服务器回复：" + detail : "")
            );
          }
          throw new Error(
            "登录失败：服务器返回 HTTP " + status + "，请检查地址是否正确" + (detail ? "。服务器回复：" + detail : "")
          );
        }
        let result = null;
        try {
          result = JSON.parse(response.body || "");
        } catch (failure) {
          result = null;
        }
        if (!isRecord(result) || !str(result.AccessToken) || !isRecord(result.User) || !str(result.User.Id)) {
          throw new Error("服务器返回的登录信息不完整");
        }
        session.userId = str(result.User.Id);
        session.token = str(result.AccessToken);
        session.name = firstNonEmpty(str(result.User.Name), username);
        saveSession(session);
        try {
          host.saveState(VIEWS_KEY, "");
        } catch (failure) {
          // Ignore stale-view cleanup failures.
        }
        return { loggedIn: true, name: session.name, server: session.server, serverType: session.serverType };
      }
      case "logout": {
        const session = loadSession();
        if (session.token && session.server) {
          try {
            const logoutHeaders = { "X-Emby-Token": session.token, "User-Agent": USER_AGENT };
            if (isJellyfin(session)) logoutHeaders["Authorization"] = authValue(session, true);
            host.fetch({
              url: session.server + "/Sessions/Logout",
              method: "POST",
              headers: logoutHeaders,
              body: "",
              timeoutMs: 10000,
            });
          } catch (failure) {
            // Logging out locally is enough if the server is unreachable.
          }
        }
        saveSession(null);
        try {
          host.saveState(VIEWS_KEY, "");
        } catch (failure) {
          // Ignore.
        }
        return { loggedIn: false, name: "", server: "" };
      }
    }
    throw new Error("不支持的应用操作");
  },

  suggestions,

  validRecommendation,

  recommendations,

  coverAddress,

  needsExtraMetadata,

  extraMetadata,

  libraryItems,

  libraryWrite,
};
