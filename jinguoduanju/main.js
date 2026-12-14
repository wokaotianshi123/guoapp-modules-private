const siteBaseUrl = "https://jinguoduanju.app";
const userAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const homeCategory = "home";
const heatCategory = "heat";
const pageSize = 24;
const channel = "禁果短剧";
const tokenKey = "access-token";
const deviceKey = "device-id";
const baseKey = "api-base";
const listingTtlMs = 10 * 60 * 1000;
const numericIdPattern = /^[1-9][0-9]{0,17}$/;

function truncate(text, limit) {
  const trimmed = text.trim();
  const characters = Array.from(trimmed);
  return characters.length <= limit ? trimmed : characters.slice(0, limit).join("") + "...";
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function present(value) {
  return value !== undefined && value !== null;
}

function byteLength(text) {
  return host.utf8Encode(text).length;
}

function firstNonEmpty(...values) {
  for (const value of values) {
    if (typeof value === "string" && value.trim() !== "") {
      return value.trim();
    }
  }
  return "";
}

function mapString(row, ...keys) {
  if (!isRecord(row)) {
    return "";
  }
  for (const key of keys) {
    const value = row[key];
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed !== "") {
        return trimmed;
      }
    } else if (typeof value === "boolean" || typeof value === "number") {
      return String(value);
    }
  }
  return "";
}

function nativeText(value) {
  if (typeof value === "string") {
    return value.trim();
  }
  if (typeof value === "number") {
    return String(value);
  }
  if (Array.isArray(value)) {
    for (const entry of value) {
      const text = nativeText(entry);
      if (text !== "") {
        return text;
      }
    }
  } else if (isRecord(value)) {
    for (const key of ["url", "src", "cover", "image", "pic"]) {
      const text = nativeText(value[key]);
      if (text !== "") {
        return text;
      }
    }
  }
  return "";
}

function webInteger(value, maximum) {
  const text = nativeText(value);
  const number = /^[+-]?\d+$/.test(text) ? parseInt(text, 10) : 0;
  return { value: number, valid: /^[+-]?\d+$/.test(text) && number >= 0 && number <= maximum };
}

function pad2(value) {
  return value < 10 ? "0" + value : String(value);
}

function normalizeDate(text) {
  const matches = String(text).trim().match(/\d{4}-\d{1,2}-\d{1,2}/g) || [];
  for (const match of matches) {
    const [year, month, day] = match.split("-").map((part) => parseInt(part, 10));
    if (year >= 2000 && year <= 2100 && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return year + "-" + pad2(month) + "-" + pad2(day);
    }
  }
  return "";
}

function validDate(date) {
  const [year, month, day] = date.split("-").map((part) => parseInt(part, 10));
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

function releaseDate(value) {
  value = String(value || "").trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) {
    const stamp = Date.parse(value.replace(/(\.\d{3})\d+/, "$1"));
    if (!isNaN(stamp)) {
      const date = new Date(stamp + 8 * 3600 * 1000);
      value = date.getUTCFullYear() + "-" + pad2(date.getUTCMonth() + 1) + "-" + pad2(date.getUTCDate());
    }
  }
  const date = normalizeDate(value);
  return date !== "" && validDate(date) ? date : "";
}

function parseAddress(raw) {
  try {
    return host.parseUrl(raw);
  } catch (error) {
    return null;
  }
}

function httpAddress(raw) {
  const parsed = parseAddress(String(raw).trim());
  return parsed !== null && (parsed.scheme === "http" || parsed.scheme === "https") && parsed.hostname !== "" && !parsed.userInfo;
}

function htmlUnescape(text) {
  const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };
  return text.replace(/&(#[xX][0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g, (entity, body) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
    }
    return Object.prototype.hasOwnProperty.call(named, body) ? named[body] : entity;
  });
}

function resolveUrl(base, ref) {
  ref = htmlUnescape(String(ref || "")).trim();
  if (ref === "") {
    return "";
  }
  ref = ref.replace(/\\\//g, "/");
  if (ref.startsWith("//")) {
    return "https:" + ref;
  }
  const parsed = parseAddress(ref);
  if (!parsed) {
    return ref;
  }
  let resolved = parsed.href;
  if (parsed.scheme === "") {
    try {
      resolved = host.resolveUrl(base, ref);
    } catch (error) {
      return ref;
    }
  }
  return resolved.replace(/^http:/, "https:");
}

function goUnquote(text) {
  if (text.includes("\n")) {
    return null;
  }
  const simple = { a: 7, b: 8, f: 12, n: 10, r: 13, t: 9, v: 11, "\\": 92, '"': 34 };
  const bytes = [];
  const pushText = (value) => {
    for (const byte of host.utf8Encode(value)) {
      bytes.push(byte);
    }
  };
  for (let index = 0; index < text.length; index++) {
    const character = text[index];
    if (character === '"') {
      return null;
    }
    if (character !== "\\") {
      pushText(character);
      continue;
    }
    const escape = text[++index];
    if (escape === undefined) {
      return null;
    }
    if (Object.prototype.hasOwnProperty.call(simple, escape)) {
      bytes.push(simple[escape]);
    } else if (escape === "x") {
      const hex = text.slice(index + 1, index + 3);
      if (!/^[0-9a-fA-F]{2}$/.test(hex)) {
        return null;
      }
      bytes.push(parseInt(hex, 16));
      index += 2;
    } else if (escape === "u" || escape === "U") {
      const size = escape === "u" ? 4 : 8;
      const hex = text.slice(index + 1, index + 1 + size);
      const code = /^[0-9a-fA-F]+$/.test(hex) && hex.length === size ? parseInt(hex, 16) : -1;
      if (code < 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) {
        return null;
      }
      pushText(String.fromCodePoint(code));
      index += size;
    } else if (escape >= "0" && escape <= "7") {
      const octal = text.slice(index, index + 3);
      if (!/^[0-7]{3}$/.test(octal) || parseInt(octal, 8) > 255) {
        return null;
      }
      bytes.push(parseInt(octal, 8));
      index += 2;
    } else {
      return null;
    }
  }
  return host.utf8Decode(bytes);
}

function normalizeMediaUrl(pageUrl, raw) {
  raw = htmlUnescape(String(raw || "")).trim().replace(/^[ \t\r\n"']+|[ \t\r\n"']+$/g, "");
  if (raw === "") {
    return "";
  }
  const unquoted = goUnquote(raw.replace(/"/g, '\\"'));
  if (unquoted !== null) {
    raw = unquoted;
  }
  raw = raw.replace(/\\\//g, "/");
  const resolved = resolveUrl(pageUrl, raw);
  const lower = resolved.toLowerCase();
  return lower.includes(".m3u8") || lower.includes(".mp4") ? resolved : "";
}

function coverUrlOf(value, pageUrl) {
  if (Array.isArray(value)) {
    for (const entry of value) {
      const found = coverUrlOf(entry, pageUrl);
      if (found !== "") {
        return found;
      }
    }
  } else if (isRecord(value)) {
    for (const key of ["url", "contentUrl", "thumbnailUrl"]) {
      const found = coverUrlOf(value[key], pageUrl);
      if (found !== "") {
        return found;
      }
    }
  } else if (typeof value === "string" && value.trim() !== "") {
    let resolved;
    try {
      resolved = host.resolveUrl(pageUrl, value.trim());
    } catch (error) {
      return "";
    }
    if (httpAddress(resolved)) {
      return resolved;
    }
  }
  return "";
}

function pathEscape(text) {
  const kept = { "%24": "$", "%26": "&", "%2B": "+", "%2C": ",", "%3A": ":", "%3B": ";", "%3D": "=", "%40": "@" };
  return encodeURIComponent(text)
    .replace(/[!'()*]/g, (character) => "%" + character.charCodeAt(0).toString(16).toUpperCase())
    .replace(/%(?:24|26|2B|2C|3A|3B|3D|40)/g, (escaped) => kept[escaped]);
}

function queryEscape(text) {
  return encodeURIComponent(text)
    .replace(/[!'()*]/g, (character) => "%" + character.charCodeAt(0).toString(16).toUpperCase())
    .replace(/%20/g, "+");
}

function encodeQuery(params) {
  return Object.keys(params)
    .sort()
    .map((key) => queryEscape(key) + "=" + queryEscape(String(params[key])))
    .join("&");
}

function splitCategory(category) {
  const separator = category.indexOf(":");
  return separator < 0 ? null : { kind: category.slice(0, separator), id: category.slice(separator + 1) };
}

function validCategory(category) {
  if (category === "" || category === homeCategory || category === heatCategory) {
    return true;
  }
  const parts = splitCategory(category);
  return parts !== null && (parts.kind === "nav" || parts.kind === "tag") && numericIdPattern.test(parts.id);
}

function active(row, key) {
  const value = isRecord(row) ? row[key] : undefined;
  return !present(value) || value === true;
}

function failure(text, flags) {
  return Object.assign(new Error(text), flags);
}

function authExpired() {
  return failure("禁果短剧访问授权已失效，请重试", { authExpired: true });
}

function newDeviceId() {
  const bytes = host.randomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = host.hexEncode(bytes);
  return hex.slice(0, 8) + "-" + hex.slice(8, 12) + "-" + hex.slice(12, 16) + "-" + hex.slice(16, 20) + "-" + hex.slice(20);
}

function apiOrigin(base) {
  const parsed = parseAddress(base);
  return parsed && parsed.scheme !== "" && parsed.host !== "" ? parsed.scheme + "://" + parsed.host : "";
}

function pinnedBase() {
  return host.cacheGet(baseKey) || "";
}

function siteUrl() {
  const pinned = pinnedBase();
  return pinned !== "" ? apiOrigin(pinned) || siteBaseUrl : siteBaseUrl;
}

function candidates() {
  const bases = [];
  for (const base of [pinnedBase(), siteBaseUrl + "/api/v1", "https://jgdj.app/api/v1", "https://play.jinguoduanju.app/api/v1"]) {
    if (base !== "" && !bases.includes(base)) {
      bases.push(base);
    }
  }
  return bases;
}

function errorMessage(body) {
  let row;
  try {
    row = JSON.parse(body);
  } catch (error) {
    return "";
  }
  const message = mapString(row, "message", "msg", "tip");
  if (message === "" || Array.from(message).length > 180 || /[\r\n]/.test(message)) {
    return "";
  }
  return message;
}

function requestBase(base, method, route, query, body, token, retryAuth, limit) {
  let address = base.replace(/\/+$/, "") + route;
  if (query && Object.keys(query).length > 0) {
    address += "?" + encodeQuery(query);
  }
  const origin = apiOrigin(base);
  const headers = {
    "User-Agent": userAgent,
    Accept: "application/json, text/plain, */*",
    "Accept-Language": "zh-CN,zh;q=0.9",
    Referer: origin + "/",
    Origin: origin,
  };
  if (body !== "") {
    headers["Content-Type"] = "application/json";
  }
  if (token !== "") {
    headers.Authorization = "Bearer " + token;
  }
  let response;
  try {
    response = host.fetch({ method, url: address, headers, body, limit, timeoutMs: 15000 });
  } catch (error) {
    const status = error.status || 0;
    if (retryAuth && token !== "" && status === 401 && !error.blocked) {
      throw authExpired();
    }
    if (status === 0) {
      throw error;
    }
    const message = errorMessage(error.body || "");
    throw failure(message !== "" && !error.blocked ? "禁果短剧接口返回失败：" + message : error.message, { statusError: true });
  }
  try {
    return JSON.parse(host.preserveIntegers(response.body));
  } catch (error) {
    throw new Error("禁果短剧返回的数据格式无效");
  }
}

function request(method, route, query, body, token, retryAuth, limit) {
  let lastError = null;
  for (const base of candidates()) {
    try {
      const decoded = requestBase(base, method, route, query, body, token, retryAuth, limit);
      host.cacheSet(baseKey, base, 0);
      return decoded;
    } catch (error) {
      if (error.authExpired || error.statusError) {
        throw error;
      }
      lastError = error;
    }
  }
  throw lastError || new Error("禁果短剧线路暂不可用，请稍后重试");
}

function validToken(token) {
  return token !== "" && byteLength(token) <= 8192 && !/[\u0000-\u0020\u007f-\uffff]/.test(token);
}

function accessToken() {
  const cached = host.cacheGet(tokenKey);
  if (cached !== null) {
    return cached;
  }
  return host.exclusive(() => {
    const current = host.cacheGet(tokenKey);
    if (current !== null) {
      return current;
    }
    let deviceId = host.cacheGet(deviceKey);
    if (deviceId === null) {
      deviceId = newDeviceId();
      host.cacheSet(deviceKey, deviceId, 0);
    }
    const body = JSON.stringify({ attributionToken: "", channelCode: "", deviceId: "h5:" + deviceId });
    const token = mapString(request("POST", "/auth/device", null, body, "", false, 64 << 10), "token");
    if (!validToken(token)) {
      throw new Error("禁果短剧未返回有效的访问授权");
    }
    host.cacheSet(tokenKey, token, 0);
    return token;
  });
}

function apiGet(route, query, limit) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const token = accessToken();
    try {
      return request("GET", route, query, "", token, attempt === 0, limit);
    } catch (error) {
      if (attempt === 0 && error.authExpired) {
        if (host.cacheGet(tokenKey) === token) {
          host.cacheSet(tokenKey, null, 0);
        }
        continue;
      }
      throw error;
    }
  }
  throw authExpired();
}

function firstPresent(row, ...keys) {
  for (const key of keys) {
    const value = row[key];
    if (present(value) && nativeText(value) !== "") {
      return value;
    }
  }
  return null;
}

function dramaFromRow(row, site, sourceId) {
  row = isRecord(row) ? row : {};
  const id = mapString(row, "id");
  const title = mapString(row, "title").trim();
  if (!numericIdPattern.test(id) || title === "") {
    throw new Error("禁果短剧剧集资料不完整");
  }
  if (sourceId !== "" && sourceId !== id) {
    throw new Error("禁果短剧详情与请求剧集不符");
  }
  const episodes = webInteger(row.episodeCount, 100000).value;
  const tags = [];
  if (Array.isArray(row.tags)) {
    for (const value of row.tags) {
      const tag = nativeText(value).trim();
      if (tag === "" || Array.from(tag).length > 24 || tags.includes(tag) || tags.length >= 32) {
        continue;
      }
      tags.push(tag);
    }
  }
  const description = truncate(firstNonEmpty(mapString(row, "description"), mapString(row, "subtitle")), 12000);
  const cover = coverUrlOf(firstPresent(row, "coverUrl", "cover"), site + "/");
  const drama = {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: truncate(title, 512),
    name: truncate(title, 512),
    desc: description,
    intro: description,
    cover,
    coverUrl: cover,
    episodeCount: episodes,
    totalEpisode: episodes,
    categoryName: tags.length > 0 ? tags[0] : "短剧",
    channelName: channel,
    tags,
    onlineDate: releaseDate(mapString(row, "publishedAt")),
  };
  const heat = webInteger(row.heat, 1000000000);
  if (heat.valid && heat.value > 0) {
    drama.heat = String(heat.value);
  }
  const filmType = mapString(row, "filmType").toUpperCase();
  if (filmType === "FREE") {
    drama.vip = false;
  } else if (filmType !== "") {
    drama.vip = true;
  }
  return drama;
}

function dramaRows(value) {
  if (Array.isArray(value)) {
    if (value.length > 20000) {
      throw new Error("禁果短剧目录格式无效");
    }
    return value;
  }
  if (isRecord(value)) {
    for (const key of ["dramas", "list", "items", "records"]) {
      if (Array.isArray(value[key])) {
        if (value[key].length > 20000) {
          throw new Error("禁果短剧目录格式无效");
        }
        return value[key];
      }
    }
  }
  throw new Error("禁果短剧目录格式无效");
}

// Filter framework: the app asks filters(category) for the groups below and
// passes the user's picks back as catalogPage's third argument, an object
// mapping group id -> chosen option id ("" or missing = default). Filter
// groups mirror the site's own /filter-config groups (ids are "fg" plus the
// config group id; option ids are the site's tag ids). Picks are folded into
// the /dramas query: tag picks join the tags parameter (verified live: the
// site ORs tag ids from the same config group and ANDs across groups, then
// ANDs with navigationId/displayArea), and a sort pick overrides the sort
// parameter. Older app versions call catalogPage with two arguments;
// behaviour is then unchanged.
const sortFilterOptions = [
  { id: "", name: "默认" },
  { id: "latest", name: "最新" },
  { id: "heat", name: "热度" },
];
const filterGroupsKey = "filter-groups";

function normalizedFilters(filters) {
  const normalized = { tags: [], sort: "" };
  if (!isRecord(filters)) {
    return normalized;
  }
  for (const key of Object.keys(filters)) {
    const value = typeof filters[key] === "string" ? filters[key].trim() : "";
    if (key === "sort") {
      if (value === "latest" || value === "heat") {
        normalized.sort = value;
      }
    } else if (key.startsWith("fg") && numericIdPattern.test(value) && !normalized.tags.includes(value)) {
      normalized.tags.push(value);
    }
  }
  normalized.tags.sort();
  return normalized;
}

function filterGroups(category) {
  if (category !== undefined && category !== null && !validCategory(category)) {
    return [];
  }
  const sortGroup = { id: "sort", name: "排序", options: sortFilterOptions.map((option) => ({ id: option.id, name: option.name })) };
  const cached = host.cacheGet(filterGroupsKey);
  if (cached !== null && cached !== "") {
    try {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (error) {
      // Rebuild below.
    }
  }
  let groups;
  try {
    const config = apiGet("/filter-config", null, 1 << 20);
    if (!Array.isArray(config) || config.length > 80) {
      throw new Error("禁果短剧分类数据格式无效");
    }
    groups = [];
    for (const group of config) {
      if (!active(group, "active") || !active(group, "frontendVisible")) {
        continue;
      }
      const groupId = mapString(group, "id");
      const groupName = mapString(group, "name").trim();
      if (!numericIdPattern.test(groupId) || groupName === "") {
        continue;
      }
      const tags = isRecord(group) && Array.isArray(group.tags) ? group.tags : [];
      if (tags.length > 300) {
        continue;
      }
      const options = [{ id: "", name: "全部" }];
      for (const tag of tags) {
        if (!active(tag, "active") || !active(tag, "frontendVisible")) {
          continue;
        }
        const id = mapString(tag, "id");
        const name = mapString(tag, "name").trim();
        if (numericIdPattern.test(id) && name !== "" && !options.some((option) => option.id === id)) {
          options.push({ id, name });
        }
      }
      if (options.length > 1) {
        groups.push({ id: "fg" + groupId, name: groupName, options });
      }
    }
  } catch (error) {
    return [sortGroup];
  }
  groups.push(sortGroup);
  try {
    host.cacheSet(filterGroupsKey, JSON.stringify(groups), listingTtlMs);
  } catch (error) {
    // Caching is best-effort only.
  }
  return groups;
}

function catalogQuery(category, query, filters) {
  query = query.trim();
  if (!validCategory(category) || byteLength(query) > 256) {
    throw new Error("禁果短剧目录查询参数无效");
  }
  const values = { sort: "latest" };
  if (query !== "") {
    values.q = query;
    return values;
  }
  if (category === homeCategory) {
    values.displayArea = "HOME_FEED";
  } else if (category === heatCategory) {
    values.sort = "heat";
  } else {
    const parts = splitCategory(category);
    if (parts && parts.kind === "nav") {
      values.navigationId = parts.id;
    } else if (parts && parts.kind === "tag") {
      values.tags = parts.id;
    }
  }
  const picked = normalizedFilters(filters);
  if (picked.tags.length > 0) {
    const ids = values.tags ? [values.tags] : [];
    for (const id of picked.tags) {
      if (!ids.includes(id)) {
        ids.push(id);
      }
    }
    values.tags = ids.join(",");
  }
  if (picked.sort !== "") {
    values.sort = picked.sort;
  }
  return values;
}

function fetchDramas(category, query, filters) {
  const values = catalogQuery(category, query, filters);
  const rows = dramaRows(apiGet("/dramas", values, 8 << 20));
  const site = siteUrl();
  const items = [];
  const seen = new Set();
  for (const value of rows) {
    let drama;
    try {
      drama = dramaFromRow(value, site, "");
    } catch (error) {
      continue;
    }
    if (seen.has(drama.id)) {
      continue;
    }
    seen.add(drama.id);
    items.push(drama);
  }
  return items;
}

// Extended module API (suggestions / recommendations / cover / metadata,
// plus the continuousFeed manifest flag). The site returns the whole list
// in one /dramas call and this module slices locally, so every extended
// function below reuses the same cached listings: no extra endpoint exists
// for suggestions or recommendations. catalogState is deliberately not
// implemented (the only state is a short-lived device token in host.cache).

const suggestionLimit = 10;
const suggestionTtlMs = 2 * 60 * 1000;

function catalogContextSafe() {
  try {
    if (typeof host.catalogContext === "function") {
      const context = host.catalogContext();
      return isRecord(context) ? context : null;
    }
  } catch (error) {}
  return null;
}

function isKnownSafe(id) {
  try {
    if (typeof host.isKnown === "function") {
      return host.isKnown(id) === true;
    }
  } catch (error) {}
  return false;
}

// Cache-first full listing (same cache key as fetchCatalogPage, so the
// extended functions share the catalog/search cache). Unlike page 1 of
// fetchCatalogPage this does not force a refetch: suggestions fire while
// typing and must stay cheap.
function listingItems(category, query, filters) {
  const key = "listing:" + category + "\u0000" + query.trim() + "\u0000" + JSON.stringify(normalizedFilters(filters));
  const cached = host.cacheGet(key);
  if (cached !== null) {
    try {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (error) {}
  }
  const items = fetchDramas(category, query, filters);
  try {
    host.cacheSet(key, JSON.stringify(items), listingTtlMs);
  } catch (error) {
    host.cacheSet(key, null, 0);
  }
  return items;
}

function keywordOf(query) {
  if (typeof query === "string") {
    return query.trim();
  }
  if (isRecord(query)) {
    for (const key of ["keyword", "text", "query", "q", "name"]) {
      const value = query[key];
      if (typeof value === "string" && value.trim() !== "") {
        return value.trim();
      }
    }
  }
  return "";
}

function suggestions(query) {
  try {
    const keyword = keywordOf(query);
    if (keyword === "" || byteLength(keyword) > 256) {
      return [];
    }
    const cacheKey = "suggest:" + keyword;
    const cached = host.cacheGet(cacheKey);
    if (cached !== null) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed.filter((entry) => typeof entry === "string");
        }
      } catch (error) {}
    }
    const items = listingItems("", keyword, undefined);
    const names = [];
    const seen = new Set();
    for (const item of items) {
      const title = typeof item.title === "string" ? item.title.trim() : "";
      if (title === "" || title === keyword || seen.has(title)) {
        continue;
      }
      seen.add(title);
      names.push(title);
      if (names.length >= suggestionLimit) {
        break;
      }
    }
    try {
      host.cacheSet(cacheKey, JSON.stringify(names), suggestionTtlMs);
    } catch (error) {}
    return names;
  } catch (error) {
    return [];
  }
}

function recommendationCategory(genre) {
  // The app's recommend feed always passes genre "find_drama" and calls
  // validRecommendation first (ignoring its return, but a throw kills
  // the source). Unknown genres (incl. non-strings) fall back to the
  // home rail instead of throwing; known categories pass through
  // unchanged. null/empty keep the original home fallback.
  if (typeof genre !== "string") {
    return homeCategory;
  }
  const value = genre.trim();
  return value !== "" && validCategory(value) ? value : homeCategory;
}

function recommendationOffset(cursor) {
  if (cursor === null || cursor === undefined) {
    return 0;
  }
  if (!isRecord(cursor)) {
    throw new Error("禁果短剧推荐位置无效");
  }
  const offset = cursor.offset;
  if (offset === undefined || offset === null) {
    return 0;
  }
  if (typeof offset !== "number" || !Number.isInteger(offset) || offset < 0 || offset > 1000000) {
    throw new Error("禁果短剧推荐位置无效");
  }
  return offset;
}

function validRecommendation(genre, cursor) {
  recommendationCategory(genre);
  recommendationOffset(cursor);
  return null;
}

function seenSourceIds(seen) {
  const ids = new Set();
  const add = (raw) => {
    if (typeof raw !== "string") {
      return;
    }
    const text = raw.trim();
    if (text === "") {
      return;
    }
    ids.add(text);
    const prefix = host.source + ":";
    if (text.startsWith(prefix)) {
      ids.add(text.slice(prefix.length));
    }
  };
  if (Array.isArray(seen)) {
    for (const raw of seen) {
      add(raw);
    }
  } else if (isRecord(seen)) {
    for (const key of Object.keys(seen)) {
      if (seen[key]) {
        add(key);
      }
    }
  }
  return ids;
}

function recommendations(genre, cursor, seen) {
  const category = recommendationCategory(genre);
  const offset = recommendationOffset(cursor);
  const items = listingItems(category, "", undefined);
  const seenIds = seenSourceIds(seen);
  const picked = [];
  let index = offset;
  while (index < items.length && picked.length < pageSize) {
    const item = items[index];
    index++;
    if (seenIds.has(item.id) || seenIds.has(item.sourceId)) {
      continue;
    }
    picked.push(item);
  }
  let hasMore = false;
  for (let rest = index; rest < items.length; rest++) {
    if (!seenIds.has(items[rest].id) && !seenIds.has(items[rest].sourceId)) {
      hasMore = true;
      break;
    }
  }
  return { items: picked, cursor: { offset: index }, hasMore };
}

// Detail drama without chapter construction (cover / metadata only). The
// episode count still refreshes from the episodes array length, matching
// detail()'s rule, but without chaptersOf's strict per-episode validation.
function fetchDetailDrama(sourceId) {
  const decoded = apiGet("/dramas/" + pathEscape(sourceId), null, 4 << 20);
  const object = isRecord(decoded) ? decoded : null;
  let row = object !== null && isRecord(object.drama) ? object.drama : object;
  const description = mapString(object, "description");
  if (description !== "" && mapString(row, "description") === "") {
    row.description = description;
  }
  const drama = dramaFromRow(row, siteUrl(), sourceId);
  if (object !== null && Array.isArray(object.episodes) && object.episodes.length > 0) {
    const listed = webInteger(drama.episodeCount, 100000);
    if (!listed.valid || object.episodes.length > listed.value) {
      drama.episodeCount = object.episodes.length;
      drama.totalEpisode = object.episodes.length;
    }
  }
  return drama;
}

function dramaSourceIdOf(drama, id) {
  if (typeof id === "string" && id.trim() !== "") {
    return id.trim();
  }
  if (isRecord(drama) && typeof drama.sourceId === "string") {
    return drama.sourceId.trim();
  }
  return "";
}

function coverAddress(drama, id) {
  if (isRecord(drama) && typeof drama.cover === "string" && drama.cover.trim() !== "") {
    return drama.cover.trim();
  }
  const sourceId = dramaSourceIdOf(drama, id);
  if (!numericIdPattern.test(sourceId)) {
    throw new Error("禁果短剧剧集 ID 无效");
  }
  return fetchDetailDrama(sourceId).cover;
}

// The app passes a LibraryDrama: the synopsis field is `description`
// (there is no `intro`). Detail only adds a top-level description (plus
// the episode count) over listing rows, and onlineDate is never sent by
// the site, so missing description is the only honest trigger.
function needsExtraMetadata(drama) {
  if (!isRecord(drama)) {
    return false;
  }
  const description = typeof drama.description === "string" ? drama.description.trim() : "";
  return description === "";
}

function extraMetadata(drama, id) {
  const sourceId = dramaSourceIdOf(drama, id);
  if (!numericIdPattern.test(sourceId)) {
    return null;
  }
  try {
    return fetchDetailDrama(sourceId);
  } catch (error) {
    return null;
  }
}

function fetchCatalogPage(page, category, query, filters) {
  const key = "listing:" + category + "\u0000" + query.trim() + "\u0000" + JSON.stringify(normalizedFilters(filters));
  const cached = host.cacheGet(key);
  let items = cached === null ? null : JSON.parse(cached);
  if (page === 1 || items === null) {
    items = fetchDramas(category, query, filters);
    try {
      host.cacheSet(key, JSON.stringify(items), listingTtlMs);
    } catch (error) {
      host.cacheSet(key, null, 0);
    }
  }
  if (page < 1 || page > 1000000) {
    throw new Error("禁果短剧目录页码无效");
  }
  // Continuous feed: when the app asks for more and tells us which dramas
  // it already has, skip known entries so a list that shifted between
  // calls does not repeat items. Without continuous context (older app
  // versions) and for search, slicing stays exactly the original
  // fixed-size pages. Page 1 (refresh) always uses the original slice.
  if (query.trim() === "" && page > 1) {
    const context = catalogContextSafe();
    if (context !== null && context.more === true) {
      const picked = [];
      let index = (page - 1) * pageSize;
      while (index < items.length && picked.length < pageSize) {
        const item = items[index];
        index++;
        if (isKnownSafe(item.id)) {
          continue;
        }
        picked.push(item);
      }
      let hasMore = false;
      for (let rest = index; rest < items.length; rest++) {
        if (!isKnownSafe(items[rest].id)) {
          hasMore = true;
          break;
        }
      }
      return { items: picked, hasMore };
    }
  }
  const start = (page - 1) * pageSize;
  if (start >= items.length) {
    return { items: [], hasMore: false };
  }
  const end = Math.min(start + pageSize, items.length);
  return { items: items.slice(start, end), hasMore: end < items.length };
}

function chaptersOf(site, sourceId, rows) {
  if (rows.length > 10000) {
    throw new Error("禁果短剧分集目录格式无效");
  }
  const chapters = [];
  const seenIds = new Set();
  const seenNumbers = new Set();
  for (const value of rows) {
    const row = isRecord(value) ? value : {};
    const id = mapString(row, "id");
    const number = webInteger(row.number, 100000);
    if (!numericIdPattern.test(id) || !number.valid || number.value < 1 || seenIds.has(id) || seenNumbers.has(number.value)) {
      throw new Error("禁果短剧分集编号无效或重复，请刷新详情");
    }
    seenIds.add(id);
    seenNumbers.add(number.value);
    const chapter = {
      id: host.chapterId(sourceId, id),
      source: host.source,
      title: String(number.value),
      currentEpisode: number.value,
      videoUrl: "jinguoduanju-play://" + id,
      referer: site + "/",
    };
    if (row.locked === true) {
      chapter.vip = true;
    }
    chapters.push(chapter);
  }
  return chapters;
}

module.exports = {
  validCategory,

  categories() {
    const navigation = apiGet("/top-navigation", null, 1 << 20);
    let filters = null;
    let filterFailed = false;
    try {
      filters = apiGet("/filter-config", null, 1 << 20);
    } catch (error) {
      filterFailed = true;
    }
    if (!Array.isArray(navigation) || navigation.length > 200) {
      throw new Error("禁果短剧分类数据格式无效");
    }
    const categories = [
      { id: homeCategory, name: "推荐" },
      { id: heatCategory, name: "热度" },
    ];
    const seenIds = new Set([homeCategory, heatCategory]);
    const seenNames = new Set(["推荐", "热度", "全部"]);
    const add = (id, name) => {
      name = name.trim();
      if (categories.length >= 64 || !validCategory(id) || name === "" || Array.from(name).length > 24 || seenIds.has(id) || seenNames.has(name)) {
        return;
      }
      seenIds.add(id);
      seenNames.add(name);
      categories.push({ id, name });
    };
    for (const row of navigation) {
      if (!active(row, "active") || !active(row, "valid") || mapString(row, "targetType").toUpperCase() === "SYSTEM") {
        continue;
      }
      const id = mapString(row, "id");
      if (numericIdPattern.test(id)) {
        add("nav:" + id, mapString(row, "frontendName"));
      }
    }
    if (!filterFailed) {
      const groups = Array.isArray(filters) ? filters : [];
      if (groups.length > 80) {
        throw new Error("禁果短剧分类数据格式无效");
      }
      for (const group of groups) {
        if (!active(group, "active") || !active(group, "frontendVisible")) {
          continue;
        }
        const tags = isRecord(group) && Array.isArray(group.tags) ? group.tags : [];
        if (tags.length > 300) {
          throw new Error("禁果短剧分类条目过多");
        }
        for (const tag of tags) {
          if (!active(tag, "active") || !active(tag, "frontendVisible")) {
            continue;
          }
          const id = mapString(tag, "id");
          if (numericIdPattern.test(id)) {
            add("tag:" + id, mapString(tag, "name"));
          }
        }
      }
    }
    return categories;
  },

  filters(category) {
    return filterGroups(category);
  },

  catalogPage(page, category, filters) {
    return fetchCatalogPage(page, category, "", filters);
  },

  search(page, query) {
    return fetchCatalogPage(page, "", query);
  },

  detail(sourceId) {
    if (!numericIdPattern.test(sourceId)) {
      throw new Error("禁果短剧剧集 ID 无效");
    }
    const decoded = apiGet("/dramas/" + pathEscape(sourceId), null, 4 << 20);
    const object = isRecord(decoded) ? decoded : null;
    let row = object !== null && isRecord(object.drama) ? object.drama : object;
    const description = mapString(object, "description");
    if (description !== "" && mapString(row, "description") === "") {
      row.description = description;
    }
    const site = siteUrl();
    const drama = dramaFromRow(row, site, sourceId);
    if (!Array.isArray(object.episodes)) {
      throw new Error("禁果短剧分集目录格式无效");
    }
    const chapters = chaptersOf(site, sourceId, object.episodes);
    const count = chapters.length;
    if (count > 0) {
      const listed = webInteger(drama.episodeCount, 100000);
      if (!listed.valid || count > listed.value) {
        drama.episodeCount = count;
        drama.totalEpisode = count;
      }
    }
    return { drama, chapters };
  },

  resolveMedia(task) {
    const dramaPrefix = host.source + ":";
    const sourceId = task.dramaId.startsWith(dramaPrefix) ? task.dramaId.slice(dramaPrefix.length).trim() : "";
    const prefix = host.chapterId(sourceId, "");
    if (!numericIdPattern.test(sourceId) || !task.chapter.id.startsWith(prefix)) {
      throw new Error("禁果短剧播放分集信息无效，请刷新详情");
    }
    const episodeId = task.chapter.id.slice(prefix.length);
    if (!numericIdPattern.test(episodeId)) {
      throw new Error("禁果短剧播放分集 ID 无效");
    }
    const row = apiGet("/episodes/" + pathEscape(episodeId) + "/play", null, 256 << 10);
    const id = mapString(row, "episodeId");
    if (id !== "" && id !== episodeId) {
      throw new Error("禁果短剧返回的播放地址与请求分集不符");
    }
    if (isRecord(row) && isRecord(row.allowance) && row.allowance.allowed === false) {
      throw new Error("禁果短剧该集需要会员或解锁后才能播放");
    }
    const referer = siteUrl() + "/";
    const address = normalizeMediaUrl(referer, mapString(row, "videoUrl"));
    if (!httpAddress(address)) {
      throw new Error("禁果短剧未提供该集播放地址，请确认是否需要会员或解锁");
    }
    return host.prepareWebMedia({ url: address, referer }, channel);
  },

  suggestions,

  validRecommendation,

  recommendations,

  coverAddress,

  needsExtraMetadata,

  extraMetadata,
};
