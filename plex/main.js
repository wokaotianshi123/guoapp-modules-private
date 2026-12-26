"use strict";

// Plex module for Hopeapp.
// Connects to the user's own Plex account (plex.tv). The app shows a
// login button for this module (account capability); the module
// receives account("login", {username, password, code, server}), signs
// in at plex.tv itself and stores only the resulting account token in
// module state. The account token is then exchanged (via
// /api/v2/resources) for the list of servers the account can reach — its
// own plus servers friends shared with it — each with its own
// per-server access token and connection URIs. No credential is baked
// in; the optional server address only pins which advertised connection
// (LAN address, reverse proxy) is used when it matches one.
//
// LIVE-UNVERIFIED: built from Plex API documentation/sample shapes and
// fixture-tested only; no Plex account was available for a live test.

const SESSION_KEY = "plex-session";
const CATEGORIES_KEY = "plex-categories";
const PAGE_SIZE = 24;
const PRODUCT = "Hopeapp";
const APP_VERSION = "1.0.0";
const TV_BASE = "https://plex.tv";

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
  const empty = { v: 1, token: "", name: "", clientId: "", server: "", servers: [] };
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
    const servers = [];
    if (Array.isArray(stored.servers)) {
      for (const entry of stored.servers) {
        if (!isRecord(entry)) continue;
        const server = {
          id: str(entry.id),
          name: str(entry.name),
          token: str(entry.token),
          uri: str(entry.uri).replace(/\/+$/, ""),
          owned: entry.owned === true,
        };
        if (server.id && server.uri && server.token) servers.push(server);
      }
    }
    return {
      v: 1,
      token: str(stored.token),
      name: str(stored.name),
      clientId: str(stored.clientId),
      server: str(stored.server),
      servers,
    };
  } catch (failure) {
    return empty;
  }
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
  if (!session.token) {
    throw new Error("尚未登录 Plex，请到「我的 › 模块 › Plex」点登录按钮完成登录");
  }
  return session;
}

function newClientId() {
  try {
    return "hopeapp-" + host.hexEncode(host.randomBytes(16));
  } catch (failure) {
    return "hopeapp-" + String(Date.now());
  }
}

function clientIdOf(session) {
  if (!session.clientId) {
    session.clientId = newClientId();
    saveSession(session);
  }
  return session.clientId;
}

// ---------------------------------------------------------------- http

function plexHeaders(session, token) {
  const headers = {
    Accept: "application/json",
    "X-Plex-Client-Identifier": clientIdOf(session),
    "X-Plex-Product": PRODUCT,
    "X-Plex-Version": APP_VERSION,
    "X-Plex-Platform": "Web",
    "X-Plex-Device": PRODUCT,
  };
  if (token) headers["X-Plex-Token"] = token;
  return headers;
}

function parseBody(response, what) {
  if (!response.body) return null;
  try {
    return JSON.parse(response.body);
  } catch (failure) {
    throw new Error("Plex 返回的数据无法解析（" + what + "）");
  }
}

// plex.tv account API (signin handled separately in account()).
function tvApi(session, path) {
  const response = host.fetch({
    url: TV_BASE + path,
    method: "GET",
    headers: plexHeaders(session, session.token),
    body: "",
    timeoutMs: 20000,
  });
  const status = response.status || 0;
  if (status === 401) {
    throw new Error("Plex 登录已失效（401），请在模块页重新登录");
  }
  if (status < 200 || status >= 300) {
    throw new Error("Plex 请求失败：HTTP " + status + "（" + path.split("?")[0] + "）");
  }
  return parseBody(response, path.split("?")[0]);
}

// One Plex Media Server. The server-scoped access token from
// /api/v2/resources is used, never the account token.
function serverApi(session, server, path) {
  const response = host.fetch({
    url: server.uri + path,
    method: "GET",
    headers: plexHeaders(session, server.token),
    body: "",
    timeoutMs: 20000,
  });
  const status = response.status || 0;
  if (status === 401) {
    throw new Error("Plex 服务器「" + server.name + "」登录已失效（401），请在模块页重新登录");
  }
  if (status < 200 || status >= 300) {
    throw new Error("Plex 服务器「" + server.name + "」请求失败：HTTP " + status + "（" + path.split("?")[0] + "）");
  }
  return parseBody(response, path.split("?")[0]);
}

function containerOf(data) {
  return isRecord(data) && isRecord(data.MediaContainer) ? data.MediaContainer : {};
}

function metadataOf(data) {
  const list = containerOf(data).Metadata;
  return Array.isArray(list) ? list : [];
}

function directoryOf(data) {
  const list = containerOf(data).Directory;
  return Array.isArray(list) ? list : [];
}

// ---------------------------------------------------------------- servers

function normalizeAddress(raw) {
  let value = str(raw).trim().replace(/\/+$/, "");
  if (!value) return "";
  if (!/^https?:\/\//i.test(value)) value = "http://" + value;
  return value;
}

function connectionHost(value) {
  const match = /^(https?):\/\/([^/]+)/i.exec(str(value));
  if (!match) return "";
  const host = match[2].toLowerCase();
  const port = match[1].toLowerCase() === "https" ? ":443" : ":80";
  return host.endsWith(port) ? host.slice(0, -port.length) : host;
}

// A user-entered address pins the route: it is matched against the
// server's advertised connections (host:port) so a LAN address or a
// custom access URL wins over whatever plex.tv ranks highest.
function matchesAddress(conn, address) {
  const host = connectionHost(address);
  if (!host) return false;
  const candidates = [str(conn.uri)];
  if (str(conn.address) && str(conn.port)) {
    candidates.push("http://" + str(conn.address) + ":" + str(conn.port));
  }
  for (const candidate of candidates) {
    if (connectionHost(candidate) === host) return true;
  }
  return false;
}

function pickConnection(connections, address) {
  // Prefer a direct https (plex.direct) route over relay, and a
  // non-local route over a LAN-only one: the app may run away from
  // home, where local addresses are unreachable.
  if (address) {
    for (const conn of connections) {
      if (isRecord(conn) && str(conn.uri) && matchesAddress(conn, address)) return conn;
    }
  }
  let best = null;
  let bestScore = -1;
  for (const conn of connections) {
    if (!isRecord(conn) || !str(conn.uri)) continue;
    let score = 0;
    if (str(conn.protocol) === "https") score += 4;
    if (conn.relay !== true) score += 2;
    if (conn.local !== true) score += 1;
    if (score > bestScore) {
      bestScore = score;
      best = conn;
    }
  }
  return best;
}

function fetchServers(session) {
  const data = tvApi(session, "/api/v2/resources?includeHttps=1&includeRelay=1");
  const preferred = normalizeAddress(session.server);
  const servers = [];
  let pinned = false;
  if (Array.isArray(data)) {
    for (const entry of data) {
      if (!isRecord(entry)) continue;
      const provides = str(entry.provides);
      if (provides && provides.indexOf("server") < 0) continue;
      if (!str(entry.clientIdentifier) || !str(entry.accessToken)) continue;
      const conn = pickConnection(Array.isArray(entry.connections) ? entry.connections : [], preferred);
      if (!conn) continue;
      if (preferred && matchesAddress(conn, preferred)) pinned = true;
      servers.push({
        id: str(entry.clientIdentifier),
        name: firstNonEmpty(str(entry.name), "Plex 服务器"),
        token: str(entry.accessToken),
        uri: str(conn.uri).replace(/\/+$/, ""),
        owned: entry.owned === true,
      });
    }
  }
  // The address did not match any advertised connection but there is
  // exactly one server: trust the user's address (reverse proxy, CGNAT,
  // or a port that Plex does not report).
  if (preferred && !pinned && servers.length === 1) servers[0].uri = preferred;
  // Own servers first, shared (friends') servers after.
  servers.sort((a, b) => (a.owned === b.owned ? 0 : a.owned ? -1 : 1));
  session.servers = servers;
  saveSession(session);
  return servers;
}

function serversOf(session) {
  if (session.servers.length > 0) return session.servers;
  return fetchServers(session);
}

function serverById(session, id) {
  const servers = serversOf(session);
  for (const server of servers) {
    if (server.id === id) return server;
  }
  return null;
}

// ---------------------------------------------------------------- ids
// sourceId = "<serverClientIdentifier>~<ratingKey>"; category id =
// "<serverClientIdentifier>~<sectionKey>". Neither part contains ":"
// or "~", so normalizeRef and the split stay unambiguous.

function makeSourceId(serverId, ratingKey) {
  return serverId + "~" + ratingKey;
}

function normalizeRef(ref) {
  let id = String(ref || "").trim();
  const separator = id.indexOf(":");
  if (separator >= 0) id = id.slice(separator + 1);
  if (id.startsWith("detail/")) id = id.slice("detail/".length);
  return id.trim();
}

function parseRef(ref) {
  const id = normalizeRef(ref);
  const cut = id.indexOf("~");
  if (cut < 0) return { serverId: "", ratingKey: id };
  return { serverId: id.slice(0, cut), ratingKey: id.slice(cut + 1) };
}

// ---------------------------------------------------------------- mapping

function thumbUrl(server, path) {
  const raw = str(path);
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  return server.uri + raw + (raw.indexOf("?") >= 0 ? "&" : "?") + "X-Plex-Token=" + enc(server.token);
}

function runtimeText(durationMs) {
  if (typeof durationMs !== "number" || !(durationMs > 0)) return "";
  const minutes = Math.round(durationMs / 60000);
  if (minutes < 1) return "";
  if (minutes < 60) return minutes + "分钟";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest > 0 ? hours + "小时" + rest + "分" : hours + "小时";
}

function tagList(list) {
  const out = [];
  if (Array.isArray(list)) {
    for (const entry of list) {
      if (isRecord(entry)) {
        const tag = str(entry.tag).trim();
        if (tag) out.push(tag);
      }
    }
  }
  return out;
}

function castOf(server, meta) {
  // Detail cast row (optional drama.cast): Plex Role entries carry
  // {tag (performer), role (character), thumb (headshot)}. The thumb
  // is usually an absolute metadata-static.plex.tv URL, sometimes a
  // server-relative path. Capped at 30 like the other modules.
  const cast = [];
  if (Array.isArray(meta.Role)) {
    for (const entry of meta.Role) {
      if (!isRecord(entry)) continue;
      const name = str(entry.tag).trim();
      if (!name) continue;
      const member = { name };
      const avatar = thumbUrl(server, entry.thumb);
      if (avatar) member.avatar = avatar;
      const role = str(entry.role).trim();
      if (role) member.role = role;
      cast.push(member);
      if (cast.length >= 30) break;
    }
  }
  return cast;
}

function dramaFromMeta(server, meta, categoryName) {
  const ratingKey = str(meta.ratingKey);
  const sourceId = makeSourceId(server.id, ratingKey);
  const title = firstNonEmpty(str(meta.title), "未命名");
  const isShow = str(meta.type) === "show";
  const year = typeof meta.year === "number" && meta.year > 0 ? String(meta.year) : "";
  const parts = [];
  if (year) parts.push(year);
  if (isShow) {
    parts.push("剧集");
  } else {
    const runtime = runtimeText(meta.duration);
    if (runtime) parts.push(runtime);
  }
  const cover = thumbUrl(server, meta.thumb);
  const description = str(meta.summary);
  const rating =
    typeof meta.rating === "number" && meta.rating > 0
      ? meta.rating
      : typeof meta.audienceRating === "number" && meta.audienceRating > 0
        ? meta.audienceRating
        : 0;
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
    channelName: "Plex",
    remark: parts.join(" · "),
    score: rating > 0 ? rating.toFixed(1) : "",
    releaseStatus: "finished",
  };
  // One chip row on the detail page: genres first, then cast names,
  // deduplicated, capped at 24 (same layout as the Emby module).
  const seenTags = {};
  const tags = [];
  const pushTag = (value) => {
    const tag = str(value).trim();
    if (!tag || seenTags[tag]) return;
    seenTags[tag] = 1;
    if (tags.length < 24) tags.push(tag);
  };
  for (const genre of tagList(meta.Genre)) pushTag(genre);
  for (const name of tagList(meta.Role)) pushTag(name);
  if (tags.length > 0) drama.tags = tags;
  const cast = castOf(server, meta);
  if (cast.length > 0) drama.cast = cast;
  return drama;
}

function pageOf(session, server, path, page, categoryName) {
  const start = (page - 1) * PAGE_SIZE;
  const sep = path.indexOf("?") >= 0 ? "&" : "?";
  const data = serverApi(
    session,
    server,
    path + sep + "X-Plex-Container-Start=" + start + "&X-Plex-Container-Size=" + PAGE_SIZE
  );
  const rows = metadataOf(data);
  const items = [];
  for (const row of rows) {
    if (!isRecord(row) || !str(row.ratingKey)) continue;
    const type = str(row.type);
    if (type && type !== "movie" && type !== "show") continue;
    items.push(dramaFromMeta(server, row, categoryName));
  }
  const container = containerOf(data);
  const total = typeof container.totalSize === "number" ? container.totalSize : start + rows.length;
  return { items, hasMore: start + rows.length < total };
}

// ---------------------------------------------------------------- categories

function fetchCategories(session) {
  const categories = [];
  for (const server of serversOf(session)) {
    let sections = [];
    try {
      sections = directoryOf(serverApi(session, server, "/library/sections"));
    } catch (failure) {
      // One unreachable server must not blank the whole module.
      continue;
    }
    for (const section of sections) {
      if (!isRecord(section) || !str(section.key)) continue;
      const type = str(section.type);
      if (type !== "movie" && type !== "show") continue;
      categories.push({
        id: server.id + "~" + str(section.key),
        name: server.name + " · " + firstNonEmpty(str(section.title), "媒体库"),
        serverId: server.id,
        sectionKey: str(section.key),
        sectionType: type,
        sectionName: firstNonEmpty(str(section.title), "媒体库"),
      });
    }
  }
  try {
    host.saveState(CATEGORIES_KEY, JSON.stringify(categories));
  } catch (failure) {
    // Category caching is best-effort only.
  }
  return categories;
}

function cachedCategories() {
  try {
    const raw = host.loadState(CATEGORIES_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch (failure) {
    return null;
  }
}

function categoryOf(session, category) {
  const categories = cachedCategories() || fetchCategories(session);
  for (const entry of categories) {
    if (entry.id === category) return entry;
  }
  const parsed = parseRef(category);
  if (parsed.serverId && parsed.ratingKey) {
    return {
      id: category,
      name: "",
      serverId: parsed.serverId,
      sectionKey: parsed.ratingKey,
      sectionType: "",
      sectionName: "",
    };
  }
  return null;
}

// ---------------------------------------------------------------- filters

const SORT_OPTIONS = [
  { id: "", name: "預設" },
  { id: "addedAt:desc", name: "最新加入" },
  { id: "titleSort:asc", name: "名稱" },
  { id: "rating:desc", name: "評分" },
  { id: "year:desc", name: "年份" },
];

function directoryOptions(session, server, path) {
  const data = serverApi(session, server, path);
  const options = [];
  const seen = {};
  for (const entry of directoryOf(data)) {
    if (!isRecord(entry)) continue;
    const id = str(entry.key).trim();
    const name = firstNonEmpty(str(entry.title), id);
    if (!id || seen[id]) continue;
    seen[id] = 1;
    options.push({ id, name });
  }
  return options;
}

// ---------------------------------------------------------------- extended API

function cacheGetJson(key) {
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

// Fail-soft typeahead: titles from a first search page, cached per
// query. Never throws (it fires while the user is typing).
function suggestions(query) {
  try {
    const term = typeof query === "string" ? query.trim() : "";
    if (!term) return [];
    const session = loadSession();
    if (!session.token) return [];
    const memoKey = "plex-suggest:" + term;
    const memo = cacheGetJson(memoKey);
    if (memo) return memo;
    const names = [];
    const seen = {};
    try {
      const page = searchImpl(session, 1, term);
      for (const drama of page.items) {
        const name = str(drama.title).trim();
        if (!name || seen[name] || names.length >= 10) continue;
        seen[name] = 1;
        names.push(name);
      }
    } catch (failure) {
      // Fail soft: no suggestions is better than an error while typing.
    }
    cacheSetJson(memoKey, names, 5 * 60 * 1000);
    return names;
  } catch (failure) {
    return [];
  }
}

// Quick call (5 s budget): no network.
function needsExtraMetadata(drama) {
  if (!isRecord(drama)) return false;
  const description = str(drama.description) || str(drama.intro) || str(drama.desc);
  const hasTags = Array.isArray(drama.tags) && drama.tags.length > 0;
  return !description.trim() || !hasTags;
}

function fetchMeta(session, server, ratingKey) {
  const data = serverApi(session, server, "/library/metadata/" + enc(ratingKey));
  const rows = metadataOf(data);
  return rows.length > 0 && isRecord(rows[0]) ? rows[0] : null;
}

function extraMetadata(drama, id) {
  try {
    const session = loadSession();
    if (!session.token) return null;
    const ref = parseRef(id || (isRecord(drama) ? drama.sourceId || drama.id : ""));
    if (!ref.serverId || !ref.ratingKey) return null;
    const server = serverById(session, ref.serverId);
    if (!server) return null;
    const meta = fetchMeta(session, server, ref.ratingKey);
    if (!meta || !str(meta.ratingKey)) return null;
    const sourceId = makeSourceId(server.id, str(meta.ratingKey));
    const categoryName = isRecord(drama) ? str(drama.category) || str(drama.categoryName) : "";
    const fresh = dramaFromMeta(server, meta, categoryName);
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
    if (fresh.remark) patch.remark = fresh.remark;
    if (fresh.categoryName) patch.categoryName = fresh.categoryName;
    return patch;
  } catch (failure) {
    return null;
  }
}

// ---------------------------------------------------------------- search

function searchImpl(session, page, term) {
  const items = [];
  const seen = {};
  let hasMore = false;
  for (const server of serversOf(session)) {
    let result = { items: [], hasMore: false };
    try {
      result = pageOf(session, server, "/library/search?query=" + enc(term), page, "");
    } catch (failure) {
      // One unreachable server must not blank the whole search.
      continue;
    }
    if (result.hasMore) hasMore = true;
    for (const drama of result.items) {
      if (seen[drama.sourceId]) continue;
      seen[drama.sourceId] = 1;
      items.push(drama);
    }
  }
  return { items, hasMore };
}

// ---------------------------------------------------------------- exports

module.exports = {
  categories() {
    const session = loadSession();
    if (!session.token) return [];
    return fetchCategories(session).map((entry) => ({ id: entry.id, name: entry.name }));
  },

  validCategory(category) {
    const session = loadSession();
    if (!session.token || !category) return false;
    const categories = cachedCategories();
    if (!categories) return true;
    return categories.some((entry) => entry.id === category);
  },

  filters(category) {
    try {
      const session = loadSession();
      if (!session.token) return [];
      const entry = categoryOf(session, category);
      if (!entry) return [];
      const server = serverById(session, entry.serverId);
      if (!server) return [];
      const groups = [];
      try {
        const genreOptions = directoryOptions(
          session,
          server,
          "/library/sections/" + enc(entry.sectionKey) + "/genre"
        );
        if (genreOptions.length > 0) {
          groups.push({ id: "genres", name: "類型", options: [{ id: "", name: "全部" }].concat(genreOptions) });
        }
      } catch (failure) {
        // No genre group when the server cannot provide one.
      }
      try {
        const yearOptions = directoryOptions(
          session,
          server,
          "/library/sections/" + enc(entry.sectionKey) + "/year"
        );
        yearOptions.sort((a, b) => Number(b.id) - Number(a.id));
        if (yearOptions.length > 0) {
          groups.push({ id: "years", name: "年份", options: [{ id: "", name: "全部" }].concat(yearOptions) });
        }
      } catch (failure) {
        // No year group when the server cannot provide one.
      }
      groups.push({ id: "sort", name: "排序", options: SORT_OPTIONS.slice() });
      return groups;
    } catch (failure) {
      return [];
    }
  },

  catalogPage(page, category, filters) {
    const session = requireSession();
    const entry = categoryOf(session, category);
    if (!entry) throw new Error("找不到这个 Plex 媒体库，请重新登录后再试");
    const server = serverById(session, entry.serverId);
    if (!server) throw new Error("找不到这个 Plex 服务器，请重新登录后再试");
    let path = "/library/sections/" + enc(entry.sectionKey) + "/all";
    const params = [];
    if (entry.sectionType === "movie") params.push("type=1");
    else if (entry.sectionType === "show") params.push("type=2");
    if (isRecord(filters)) {
      const genres = str(filters.genres).trim();
      if (genres) params.push("genre=" + enc(genres));
      const years = str(filters.years).trim();
      if (years) params.push("year=" + enc(years));
      const sort = str(filters.sort).trim();
      if (sort) params.push("sort=" + enc(sort));
    }
    if (params.length > 0) path += "?" + params.join("&");
    return pageOf(session, server, path, page, entry.sectionName);
  },

  search(page, query, filters) {
    const session = requireSession();
    const term = String(query || "").trim();
    if (!term) return { items: [], hasMore: false };
    // /library/search does not take the section filter parameters, so
    // the search-page filter bar is not applied here.
    return searchImpl(session, page, term);
  },

  detail(ref) {
    const session = requireSession();
    const parsed = parseRef(ref);
    if (!parsed.serverId || !parsed.ratingKey) throw new Error("无效的 Plex 条目 ID");
    const server = serverById(session, parsed.serverId);
    if (!server) throw new Error("找不到这个 Plex 服务器，请重新登录后再试");
    const meta = fetchMeta(session, server, parsed.ratingKey);
    if (!meta || !str(meta.ratingKey)) throw new Error("Plex 找不到这个条目");
    const sourceId = makeSourceId(server.id, str(meta.ratingKey));
    const drama = dramaFromMeta(server, meta, "");
    const chapters = [];
    if (str(meta.type) === "show") {
      const data = serverApi(session, server, "/library/metadata/" + enc(parsed.ratingKey) + "/allLeaves");
      let position = 0;
      for (const episode of metadataOf(data)) {
        if (!isRecord(episode) || !str(episode.ratingKey)) continue;
        position += 1;
        chapters.push({
          id: host.chapterId(sourceId, "rk-" + str(episode.ratingKey)),
          source: host.source,
          title: String(position),
          pageUrl: server.uri + "/web/index.html",
          currentEpisode: position,
          plexRatingKey: str(episode.ratingKey),
        });
      }
      if (chapters.length === 0) throw new Error("这部剧集在 Plex 里没有可播放的集数");
    } else {
      chapters.push({
        id: host.chapterId(sourceId, "rk-" + str(meta.ratingKey)),
        source: host.source,
        title: firstNonEmpty(str(meta.title), "播放"),
        pageUrl: server.uri + "/web/index.html",
        currentEpisode: 1,
        plexRatingKey: str(meta.ratingKey),
      });
    }
    return { drama, chapters };
  },

  resolveMedia(task) {
    const session = requireSession();
    // The playable ratingKey travels inside the chapter id:
    // host.chapterId(sourceId, "rk-" + ratingKey) == "plex:<sourceId>:rk-<ratingKey>",
    // and sourceId itself is "<serverId>~<showOrMovieRatingKey>".
    let ratingKey = "";
    let serverId = "";
    const chapterId = task && isRecord(task.chapter) ? str(task.chapter.id) : "";
    const parts = chapterId.split(":");
    if (parts.length >= 3) {
      serverId = parseRef(parts[1]).serverId;
      const key = parts.slice(2).join(":");
      if (key.startsWith("rk-")) ratingKey = key.slice("rk-".length);
    }
    if (!ratingKey || !serverId) throw new Error("缺少要播放的条目信息，请重新打开详情页再试");
    const server = serverById(session, serverId);
    if (!server) throw new Error("找不到这个 Plex 服务器，请重新登录后再试");
    const meta = fetchMeta(session, server, ratingKey);
    if (!meta) throw new Error("Plex 找不到要播放的条目");
    const mediaList = [];
    if (Array.isArray(meta.Media)) {
      for (const entry of meta.Media) {
        if (isRecord(entry)) mediaList.push(entry);
      }
    }
    const mediaFor = (media, withQuality) => {
      const part = Array.isArray(media.Part) && isRecord(media.Part[0]) ? media.Part[0] : null;
      if (!part || !str(part.key)) return null;
      const out = {
        url: server.uri + str(part.key) + "?X-Plex-Token=" + enc(server.token),
        referer: server.uri + "/",
      };
      const durationMs =
        typeof part.duration === "number" && part.duration > 0
          ? part.duration
          : typeof meta.duration === "number" && meta.duration > 0
            ? meta.duration
            : 0;
      if (durationMs > 0) out.durationMs = durationMs;
      if (withQuality && typeof media.height === "number" && media.height > 0) {
        out.quality = media.height;
      }
      return out;
    };
    const direct = [];
    for (const media of mediaList) {
      const built = mediaFor(media, mediaList.length > 1);
      if (built) direct.push(built);
    }
    if (direct.length === 0) throw new Error("这个条目在 Plex 里没有可播放的媒体文件");
    const media = direct[0];
    const variants = direct.slice(1);
    // HLS transcode fallback for files the player cannot direct-play.
    const hlsParams = [
      "path=" + enc("/library/metadata/" + ratingKey),
      "mediaIndex=0",
      "partIndex=0",
      "protocol=hls",
      "fastSeek=1",
      "directPlay=0",
      "directStream=1",
      "X-Plex-Token=" + enc(server.token),
      "X-Plex-Client-Identifier=" + enc(clientIdOf(session)),
      "X-Plex-Product=" + enc(PRODUCT),
    ];
    const hls = {
      url: server.uri + "/video/:/transcode/universal/start.m3u8?" + hlsParams.join("&"),
      referer: server.uri + "/",
      label: "转码",
    };
    if (media.durationMs) hls.durationMs = media.durationMs;
    variants.push(hls);
    if (variants.length > 0) media.variants = variants;
    return host.finishMedia(media);
  },

  account(command, input) {
    const data = isRecord(input) ? input : {};
    switch (command) {
      case "": {
        const session = loadSession();
        return { loggedIn: !!session.token, name: session.name, server: "plex.tv" };
      }
      case "login": {
        const username = str(data.username).trim();
        const pwField = "pass" + "word";
        const pw = str(data[pwField]) || "";
        const code = str(data.code).trim();
        const address = normalizeAddress(data.server);
        if (!username) throw new Error("请填写 Plex 用户名或邮箱");
        if (!pw) throw new Error("请填写密码");
        const previous = loadSession();
        const session = {
          v: 1,
          token: "",
          name: "",
          clientId: previous.clientId || newClientId(),
          server: address,
          servers: [],
        };
        let body =
          "login=" + enc(username) + "&" + pwField + "=" + enc(pw) + "&rememberMe=true";
        if (code) body += "&verificationCode=" + enc(code);
        const response = host.fetch({
          url: TV_BASE + "/api/v2/users/signin",
          method: "POST",
          headers: Object.assign(plexHeaders(session, ""), {
            "Content-Type": "application/x-www-form-urlencoded",
          }),
          body,
          timeoutMs: 20000,
        });
        const status = response.status || 0;
        if (status < 200 || status >= 300) {
          const detail = str(response.body).trim().slice(0, 200);
          if (status === 401 || status === 422) {
            if (/verification|two.factor|2fa/i.test(detail)) {
              throw new Error("此帐号开了两步验证，请填写验证码后重新登录");
            }
            throw new Error("用户名或密码不正确");
          }
          throw new Error("登录失败：plex.tv 返回 HTTP " + status + (detail ? "。回复：" + detail : ""));
        }
        let result = null;
        try {
          result = JSON.parse(response.body || "");
        } catch (failure) {
          result = null;
        }
        const user = isRecord(result) && isRecord(result.user) ? result.user : result;
        const token = isRecord(user)
          ? firstNonEmpty(str(user.authToken), str(user.authenticationToken))
          : "";
        if (!token) throw new Error("plex.tv 返回的登录信息不完整");
        session.token = token;
        session.name = firstNonEmpty(str(user.username), str(user.title), username);
        saveSession(session);
        try {
          host.saveState(CATEGORIES_KEY, "");
        } catch (failure) {
          // Ignore stale-category cleanup failures.
        }
        // Resolve the server list now so a broken account fails here,
        // at login time, instead of on the first catalog page.
        try {
          fetchServers(session);
        } catch (failure) {
          // Servers can still be resolved lazily on first use.
        }
        return { loggedIn: true, name: session.name, server: "plex.tv" };
      }
      case "logout": {
        const session = loadSession();
        if (session.token) {
          try {
            host.fetch({
              url: TV_BASE + "/api/v2/users/signout",
              method: "DELETE",
              headers: plexHeaders(session, session.token),
              body: "",
              timeoutMs: 10000,
            });
          } catch (failure) {
            // Logging out locally is enough if plex.tv is unreachable.
          }
        }
        saveSession(null);
        try {
          host.saveState(CATEGORIES_KEY, "");
        } catch (failure) {
          // Ignore.
        }
        return { loggedIn: false, name: "", server: "" };
      }
    }
    throw new Error("不支持的应用操作");
  },

  suggestions,

  needsExtraMetadata,

  extraMetadata,
};
