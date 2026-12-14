const siteBaseUrl = "https://huangju.net";
const apiBaseUrl = "https://api.huangju.net";
const userAgent = "Mozilla/5.0 (Linux; Android 11; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.91 Mobile Safari/537.36";
const newestCategory = "@new";
const channel = "剧果";
const tokenKey = "guest-token";
const deviceKey = "guest-device";
const signedCookieNames = ["CloudFront-Policy", "CloudFront-Signature", "CloudFront-Key-Pair-Id"];
const signedCookiePattern = /(?:^|[,;\t\n\f\r ])CloudFront-(Policy|Signature|Key-Pair-Id)[\t\n\f\r ]*=[\t\n\f\r ]*([^;,\t\n\f\r "']+)/g;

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

function integer(value, maximum) {
  const text = nativeText(value);
  if (!/^[+-]?\d+$/.test(text)) {
    return null;
  }
  const number = parseInt(text, 10);
  return number >= 0 && number <= maximum ? number : null;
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

function coverAddress(value, pageUrl) {
  if (Array.isArray(value)) {
    for (const entry of value) {
      const found = coverAddress(entry, pageUrl);
      if (found !== "") {
        return found;
      }
    }
  } else if (isRecord(value)) {
    for (const key of ["url", "contentUrl", "thumbnailUrl"]) {
      const found = coverAddress(value[key], pageUrl);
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

function origin(parsed) {
  const scheme = parsed.scheme.toLowerCase();
  let address = parsed.host.toLowerCase();
  if ((scheme === "https" && parsed.port === "443") || (scheme === "http" && parsed.port === "80")) {
    address = address.slice(0, address.length - parsed.port.length - 1);
  }
  return scheme + "://" + address;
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

function validId(value) {
  return (
    value !== "" &&
    byteLength(value) <= 450 &&
    value.trim() === value &&
    value !== "." &&
    value !== ".." &&
    !/[/\\:?#%|"<>]/.test(value) &&
    !/[\u0000-\u001f\u007f-\u009f]/.test(value)
  );
}

function validCategory(category) {
  if (category === "") {
    return true;
  }
  if (byteLength(category) > 128 || /[|/\\\x00\r\n]/.test(category)) {
    return false;
  }
  return category === newestCategory || (validId(category) && !category.startsWith("@"));
}

function guestExpired() {
  const error = new Error("剧果访客授权已失效，请重试");
  error.guestExpired = true;
  return error;
}

function newDeviceId() {
  const bytes = host.randomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = host.hexEncode(bytes);
  return hex.slice(0, 8) + "-" + hex.slice(8, 12) + "-" + hex.slice(12, 16) + "-" + hex.slice(16, 20) + "-" + hex.slice(20);
}

function request(method, route, query, body, token, retryAuth, limit) {
  let address = apiBaseUrl + route;
  if (query && Object.keys(query).length > 0) {
    address += "?" + encodeQuery(query);
  }
  const headers = {
    "User-Agent": userAgent,
    Accept: "application/json, text/plain, */*",
    "Accept-Language": "zh-CN,zh;q=0.9",
    Referer: siteBaseUrl + "/",
    Origin: siteBaseUrl,
  };
  if (body !== "") {
    headers["Content-Type"] = "application/json";
  }
  if (token !== "") {
    headers.Authorization = "Bearer " + token;
  }
  const input = { method, url: address, headers, body, limit, timeoutMs: 15000 };
  if (retryAuth && token !== "") {
    input.acceptStatus = [401, 403];
  }
  const response = host.fetch(input);
  if (response.status === 401 || response.status === 403) {
    throw guestExpired();
  }
  let value;
  try {
    value = JSON.parse(host.preserveIntegers(response.body));
  } catch (error) {
    throw new Error("剧果返回的数据格式无效");
  }
  return { value, headers: response.headers || {} };
}

function validToken(token) {
  return typeof token === "string" && token !== "" && byteLength(token) <= 8192 && !/[\u0000-\u0020\u007f-\uffff]/.test(token);
}

function guestToken() {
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
    const response = request("POST", "/auth/guest", null, JSON.stringify({ deviceId }), "", false, 64 << 10);
    const row = isRecord(response.value) ? response.value : {};
    let token = typeof row.token === "string" ? row.token : "";
    if (token === "" && isRecord(row.data) && typeof row.data.token === "string") {
      token = row.data.token;
    }
    if (!validToken(token)) {
      throw new Error("剧果未返回有效的访客授权");
    }
    host.cacheSet(tokenKey, token, 0);
    return token;
  });
}

function apiGet(route, query, limit) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const token = guestToken();
    try {
      return request("GET", route, query, "", token, attempt === 0, limit);
    } catch (error) {
      if (attempt === 0 && error.guestExpired) {
        if (host.cacheGet(tokenKey) === token) {
          host.cacheSet(tokenKey, null, 0);
        }
        continue;
      }
      throw error;
    }
  }
  throw guestExpired();
}

function payload(value) {
  if (isRecord(value) && present(value.data) && !present(value.id) && !present(value.items) && !present(value.url)) {
    return value.data;
  }
  return value;
}

function categoryNames(row) {
  const names = [];
  const add = (value) => {
    let name = "";
    if (isRecord(value)) {
      name = typeof value.name === "string" ? value.name : "";
    } else if (typeof value === "string") {
      name = value;
    }
    name = name.trim();
    if (name !== "" && Array.from(name).length <= 48 && !names.includes(name) && names.length < 24) {
      names.push(name);
    }
  };
  add(row.category);
  if (Array.isArray(row.categories)) {
    row.categories.forEach(add);
  }
  return names;
}

function dramaFromRow(row, sourceId) {
  row = isRecord(row) ? row : {};
  const id = mapString(row, "id");
  const slug = mapString(row, "slug");
  const title = typeof row.title === "string" ? row.title : "";
  if (!validId(id) || title.trim() === "") {
    throw new Error("剧果返回的剧集信息不完整");
  }
  if (sourceId === "") {
    if (!validId(slug)) {
      throw new Error("剧果返回的剧集地址无效");
    }
    sourceId = slug + "-" + id;
  }
  if (!validId(sourceId) || !sourceId.endsWith("-" + id)) {
    throw new Error("剧果详情与请求剧集不符");
  }
  let episodes = 0;
  if (present(row.totalEpisodes)) {
    episodes = integer(row.totalEpisodes, 100000);
    if (episodes === null) {
      throw new Error("剧果集数格式无效");
    }
  }
  const categories = categoryNames(row);
  const tags = categories.slice();
  const region = mapString(row, "region");
  if (region !== "") {
    tags.push(truncate(region, 48));
  }
  const year = integer(row.year, 9999);
  if (year !== null && year >= 1000) {
    tags.push(year + "年");
  }
  let status = mapString(row, "status");
  if (status === "completed") {
    status = "finished";
  }
  if (status !== "finished" && status !== "ongoing") {
    status = "";
  }
  const description = typeof row.description === "string" ? row.description : "";
  const cover = coverAddress(row.coverUrl, siteBaseUrl + "/");
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId,
    title: truncate(title, 256),
    name: truncate(title, 256),
    desc: truncate(description, 12000),
    intro: truncate(description, 12000),
    cover,
    coverUrl: cover,
    totalEpisode: episodes,
    episodeCount: episodes,
    category: categories.length > 0 ? categories[0] : "短剧",
    channelName: channel,
    tags,
    releaseStatus: status,
    score: mapString(row, "score"),
  };
}

function fetchCatalogPage(page, category, query, filterSort) {
  if (page < 1 || page > 1000000 || byteLength(query) > 1024 || !validCategory(category)) {
    throw new Error("剧果目录查询参数无效");
  }
  const values = { page: String(page) };
  if (query !== "") {
    values.q = query;
  } else {
    if (category !== "" && category !== newestCategory) {
      values.category = category;
    }
    // Filter framework: an explicit sort pick overrides the per-category
    // default below; with no pick the request is byte-for-byte the old one.
    if (filterSort === "hot" || filterSort === "new") {
      values.sort = filterSort;
    } else if (category === newestCategory) {
      values.sort = "new";
    } else if (category === "") {
      values.sort = "hot";
    }
  }
  const response = apiGet("/dramas", values, 4 << 20);
  const row = payload(response.value);
  const rows = isRecord(row) ? row.items : undefined;
  if (!Array.isArray(rows) || rows.length > 500) {
    throw new Error("剧果目录数据格式无效");
  }
  let pageSize = 20;
  if (present(row.pageSize)) {
    pageSize = integer(row.pageSize, 500);
    if (pageSize === null || pageSize < 1) {
      throw new Error("剧果分页数据格式无效");
    }
  }
  if (present(row.page) && integer(row.page, 1000000) !== page) {
    throw new Error("剧果返回的页码与请求不符");
  }
  if (rows.length > pageSize) {
    throw new Error("剧果分页数据格式无效");
  }
  let hasMore = rows.length >= pageSize;
  if (present(row.total)) {
    const total = integer(row.total, 100000000);
    if (total === null || total < rows.length) {
      throw new Error("剧果分页总数无效");
    }
    hasMore = page < Math.floor((total + pageSize - 1) / pageSize);
  }
  if (hasMore && rows.length === 0) {
    throw new Error("剧果未返回应有的目录页，请重试");
  }
  const items = [];
  const seen = new Set();
  for (const entry of rows) {
    const drama = dramaFromRow(entry, "");
    if (seen.has(drama.id)) {
      throw new Error("剧果目录包含重复剧集，请重试");
    }
    seen.add(drama.id);
    items.push(drama);
  }
  return { items, hasMore };
}

function parseExpiration(value) {
  const text = nativeText(value);
  if (/^[+-]?\d+$/.test(text)) {
    const stamp = Number(text);
    if (stamp > 0 && stamp <= 253402300799000) {
      return stamp > 100000000000 ? stamp : stamp * 1000;
    }
  }
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(text)) {
    const parsed = Date.parse(text.replace(/(\.\d{3})\d+/, "$1"));
    return isNaN(parsed) ? null : parsed;
  }
  return null;
}

const months = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

function cookieExpires(value) {
  const match = value.match(/^[A-Z][a-z]{2}, (\d{2})[ -]([A-Z][a-z]{2})[ -](\d{4}) (\d{2}):(\d{2}):(\d{2}) [A-Z]+$/);
  if (!match || !Object.prototype.hasOwnProperty.call(months, match[2])) {
    return null;
  }
  return Date.UTC(parseInt(match[3], 10), months[match[2]], parseInt(match[1], 10), parseInt(match[4], 10), parseInt(match[5], 10), parseInt(match[6], 10));
}

function cookieValue(raw) {
  if (raw.length > 1 && raw[0] === '"' && raw[raw.length - 1] === '"') {
    raw = raw.slice(1, -1);
  }
  return /^[\u0020\u0021\u0023-\u002b\u002d-\u003a\u003c-\u005b\u005d-\u007e]*$/.test(raw) ? raw : null;
}

function parseSetCookie(line) {
  const parts = line.trim().split(";");
  if (parts.length === 1 && parts[0] === "") {
    return null;
  }
  const first = parts[0].trim();
  const separator = first.indexOf("=");
  if (separator < 0) {
    return null;
  }
  const name = first.slice(0, separator).trim();
  const value = cookieValue(first.slice(separator + 1));
  if (name === "" || value === null) {
    return null;
  }
  const cookie = { name, value, expires: null, maxAge: 0 };
  for (let index = 1; index < parts.length; index++) {
    const part = parts[index].trim();
    if (part === "") {
      continue;
    }
    const cut = part.indexOf("=");
    const attribute = (cut < 0 ? part : part.slice(0, cut)).toLowerCase();
    const raw = cookieValue(cut < 0 ? "" : part.slice(cut + 1));
    if (raw === null) {
      continue;
    }
    if (attribute === "max-age") {
      if (!/^[+-]?\d+$/.test(raw) || (raw !== "0" && raw[0] === "0")) {
        continue;
      }
      const seconds = parseInt(raw, 10);
      cookie.maxAge = seconds <= 0 ? -1 : seconds;
    } else if (attribute === "expires") {
      cookie.expires = cookieExpires(raw);
    }
  }
  return cookie;
}

function mediaCredentials(headers, address, expiration) {
  const lines = Array.isArray(headers["Set-Cookie"]) ? headers["Set-Cookie"] : [];
  const cookies = {};
  let expires = parseExpiration(expiration);
  const remember = (value) => {
    if (value !== null && (expires === null || value < expires)) {
      expires = value;
    }
  };
  for (const line of lines) {
    const cookie = parseSetCookie(line);
    if (cookie && signedCookieNames.includes(cookie.name)) {
      cookies[cookie.name] = cookie.value;
      remember(cookie.expires);
      if (cookie.maxAge !== 0) {
        remember(Date.now() + Math.min(cookie.maxAge, 86400 * 365) * 1000);
      }
    }
  }
  for (const line of lines) {
    let count = 0;
    for (const match of line.matchAll(signedCookiePattern)) {
      if (++count > 12) {
        break;
      }
      cookies["CloudFront-" + match[1]] = match[2];
    }
  }
  const values = [];
  for (const name of signedCookieNames) {
    const value = cookies[name] || "";
    if (value === "" || byteLength(value) > 8192 || /[,;"\\]/.test(value) || /[\u0000-\u0020\u007f-\uffff]/.test(value)) {
      throw new Error("剧果未返回完整的媒体凭证，请重试");
    }
    values.push(name + "=" + value);
  }
  if (expires !== null && Date.now() >= expires) {
    throw new Error("剧果返回的媒体凭证已过期，请重试；反复出现时请检查设备时间");
  }
  const parsed = parseAddress(address);
  if (!parsed || !httpAddress(address)) {
    throw new Error("剧果播放地址无效");
  }
  return {
    cookie: values.join("; "),
    origin: origin(parsed),
    referer: siteBaseUrl + "/",
    userAgent,
    expiresMs: expires === null ? 0 : expires,
  };
}

// Extended module API (1.0.67): suggestions / recommendations / cover /
// metadata. Everything rides the existing apiGet guest-token flow; the
// only new fetch is the site's SSR /search page for hot words (host
// huangju.net is already declared). Existing exports are untouched.

const suggestionCacheMs = 2 * 60 * 1000;
const hotWordsCacheMs = 10 * 60 * 1000;
const hotWordsKey = "suggest-hot-words";

function suggestionKeyword(query) {
  if (typeof query !== "string") {
    return "";
  }
  const keyword = query.trim();
  return byteLength(keyword) <= 256 ? keyword : "";
}

function fetchSiteText(path) {
  const response = host.fetch({
    method: "GET",
    url: siteBaseUrl + path,
    headers: {
      "User-Agent": userAgent,
      Accept: "text/html,application/xhtml+xml,*/*",
      "Accept-Language": "zh-CN,zh;q=0.9",
      Referer: siteBaseUrl + "/",
    },
    body: "",
    limit: 2 << 20,
    timeoutMs: 10000,
  });
  if (response.status !== 200 || typeof response.body !== "string") {
    throw new Error("剧果页面请求失败");
  }
  return response.body;
}

// The site has no suggest API. Its /search page is SSR and carries a
// 热门搜索 chip list as plain /search?q= anchors; scrape those once and
// cache ~10 min. Any scrape failure just yields no hot words.
function hotWords() {
  const cached = host.cacheGet(hotWordsKey);
  if (typeof cached === "string" && cached !== "") {
    try {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (error) {}
  }
  const html = fetchSiteText("/search");
  const words = [];
  const marker = html.indexOf("热门搜索");
  const scope = marker >= 0 ? html.slice(marker, marker + 30000) : "";
  const pattern = /href="\/search\?q=([^"&]+)"/g;
  let match;
  while ((match = pattern.exec(scope)) !== null && words.length < 30) {
    let word = "";
    try {
      word = decodeURIComponent(match[1].replace(/\+/g, " ")).trim();
    } catch (error) {
      continue;
    }
    if (word !== "" && Array.from(word).length <= 48 && !words.includes(word)) {
      words.push(word);
    }
  }
  if (words.length > 0) {
    host.cacheSet(hotWordsKey, JSON.stringify(words), hotWordsCacheMs);
  }
  return words;
}

// Cache-first and fail-soft: hot-word substring hits first, then titles
// from /dramas?q= page 1. Never throws; [] on any error.
function suggestions(query) {
  const keyword = suggestionKeyword(query);
  if (keyword === "") {
    return [];
  }
  const cacheKey = "suggest:" + keyword;
  try {
    const cached = host.cacheGet(cacheKey);
    if (typeof cached === "string" && cached !== "") {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (error) {}
  const names = [];
  const seen = new Set();
  let fetched = false;
  const add = (value) => {
    const name = typeof value === "string" ? value.trim() : "";
    if (name === "" || name === keyword || seen.has(name) || Array.from(name).length > 64) {
      return;
    }
    seen.add(name);
    names.push(name);
  };
  try {
    for (const word of hotWords()) {
      if (word.includes(keyword)) {
        add(word);
      }
      if (names.length >= 10) {
        break;
      }
    }
    fetched = true;
  } catch (error) {}
  if (names.length < 10) {
    try {
      const page = fetchCatalogPage(1, "", keyword, "");
      for (const item of page.items) {
        add(item.title);
        if (names.length >= 10) {
          break;
        }
      }
      fetched = true;
    } catch (error) {}
  }
  if (fetched) {
    try {
      host.cacheSet(cacheKey, JSON.stringify(names), suggestionCacheMs);
    } catch (error) {}
  }
  return names;
}

// Genre is a category slug (or "" for home, "@new" for latest); cursor
// is {genre, page}. Validation is pure local work (5 s quick call).
// The app's recommend feed always passes "find_drama", which is not a
// real category slug (validCategory is syntactic only, so it used to
// pass through as category=find_drama and return an empty rail).
// Normalize unknown genres to "" (home) instead of throwing / fetching
// a bogus category: a throw from validRecommendation kills the source,
// and an empty rail is just as broken. Known genres ("" / "@new" /
// real slugs passing validCategory) are unchanged.
function recommendationGenre(genre) {
  if (typeof genre !== "string" || genre === "find_drama" || !validCategory(genre)) {
    return "";
  }
  return genre;
}

function recommendationPage(genre, cursor) {
  const normalizedGenre = recommendationGenre(genre);
  let page = 1;
  if (cursor !== null && cursor !== undefined) {
    if (!isRecord(cursor)) {
      throw new Error("剧果推荐位置无效");
    }
    if (present(cursor.page)) {
      page = integer(cursor.page, 1000000);
      if (page === null || page < 1) {
        throw new Error("剧果推荐位置无效");
      }
    }
    if (present(cursor.genre) && cursor.genre !== normalizedGenre) {
      throw new Error("剧果推荐位置与分类不符");
    }
  }
  return page;
}

function validRecommendation(genre, cursor) {
  recommendationPage(genre, cursor);
  return null;
}

// No recommend/related API exists; the hot-sorted catalog is the feed
// (home already defaults to sort=hot, "@new" to sort=new; real
// categories get an explicit sort=hot). seen is filtered locally.
function recommendations(genre, cursor, seen) {
  const normalizedGenre = recommendationGenre(genre);
  const page = recommendationPage(genre, cursor);
  const sort = normalizedGenre !== "" && normalizedGenre !== newestCategory ? "hot" : "";
  const result = fetchCatalogPage(page, normalizedGenre, "", sort);
  const excluded = new Set();
  if (Array.isArray(seen)) {
    const prefix = host.source + ":";
    for (const raw of seen) {
      if (typeof raw === "string" && raw !== "") {
        excluded.add(raw);
        if (raw.startsWith(prefix)) {
          excluded.add(raw.slice(prefix.length));
        }
      }
    }
  }
  const items = result.items.filter((item) => !excluded.has(item.id) && !excluded.has(item.sourceId));
  return { items, cursor: { genre: normalizedGenre, page: page + 1 }, hasMore: result.hasMore };
}

function detailRowFor(sourceId) {
  return payload(apiGet("/dramas/" + pathEscape(sourceId), null, 8 << 20).value);
}

function sourceIdOf(drama, id) {
  if (typeof id === "string" && id !== "") {
    return id;
  }
  return isRecord(drama) && typeof drama.sourceId === "string" ? drama.sourceId : "";
}

// Exported as coverAddress; named differently because coverAddress(...)
// above is the internal URL-resolving helper.
function coverAddressFor(drama, id) {
  if (isRecord(drama) && typeof drama.cover === "string" && drama.cover.trim() !== "" && httpAddress(drama.cover.trim())) {
    return drama.cover.trim();
  }
  const sourceId = sourceIdOf(drama, id);
  if (!validId(sourceId)) {
    throw new Error("剧果剧集地址无效");
  }
  const cover = coverAddress(detailRowFor(sourceId).coverUrl, siteBaseUrl + "/");
  if (cover === "") {
    throw new Error("剧果未返回封面");
  }
  return cover;
}

// The app passes a LibraryDrama: synopsis lives in `description`, and
// catalog-sourced entries have neither description nor tags (live
// catalog rows carry no description/category/region/year). Detail rows
// always carry description + category (mapped into tags), so keying on
// both being empty stops after one patch. No network (5 s quick call).
function needsExtraMetadata(drama) {
  if (!isRecord(drama)) {
    return false;
  }
  const description = typeof drama.description === "string" ? drama.description.trim() : "";
  const tags = Array.isArray(drama.tags) ? drama.tags.filter((tag) => typeof tag === "string" && tag.trim() !== "") : [];
  return description === "" && tags.length === 0;
}

// Patch is the detail row through the existing dramaFromRow (fills
// description/category/tags/score/cover) plus onlineDate from
// publishedAt, which dramaFromRow does not map. Fail-soft: null.
function extraMetadata(drama, id) {
  const sourceId = sourceIdOf(drama, id);
  if (!validId(sourceId)) {
    return null;
  }
  try {
    const row = detailRowFor(sourceId);
    const patch = dramaFromRow(row, sourceId);
    const publishedAt = typeof row.publishedAt === "string" ? row.publishedAt.trim() : "";
    if (publishedAt !== "") {
      patch.onlineDate = publishedAt;
    }
    return patch;
  } catch (error) {
    return null;
  }
}

module.exports = {
  validCategory,

  categories() {
    const rows = payload(apiGet("/categories", null, 256 << 10).value);
    if (!Array.isArray(rows) || rows.length > 1000) {
      throw new Error("剧果分类数据格式无效");
    }
    const categories = [{ id: newestCategory, name: "最新" }];
    const seen = new Set([newestCategory]);
    for (const entry of rows) {
      const id = mapString(entry, "slug");
      const name = mapString(entry, "name");
      if (id === "hot") {
        continue;
      }
      if (!validCategory(id) || id === "" || name === "" || Array.from(name).length > 48 || seen.has(id)) {
        throw new Error("剧果分类数据包含无效或重复条目");
      }
      seen.add(id);
      categories.push({ id, name });
    }
    return categories;
  },

  catalogPage(page, category, filters) {
    const sort = isRecord(filters) && (filters.sort === "hot" || filters.sort === "new") ? filters.sort : "";
    return fetchCatalogPage(page, category, "", sort);
  },

  // The dramas API only honours sort=hot / sort=new (any other value falls
  // back to the default order), and it has no other filter dimension, so the
  // sort group is the only group offered. "" keeps the legacy per-category
  // default: newest category -> new, home -> hot, other categories -> the
  // API default order.
  filters(category) {
    if (!validCategory(category)) {
      return [];
    }
    return [
      {
        id: "sort",
        name: "排序",
        options: [
          { id: "", name: "默认" },
          { id: "hot", name: "热门" },
          { id: "new", name: "最新" },
        ],
      },
    ];
  },

  search(page, query) {
    return fetchCatalogPage(page, "", query);
  },

  detail(sourceId) {
    if (!validId(sourceId)) {
      throw new Error("剧果剧集地址无效");
    }
    const row = payload(apiGet("/dramas/" + pathEscape(sourceId), null, 8 << 20).value);
    const drama = dramaFromRow(row, sourceId);
    const rows = row.episodes;
    if (!Array.isArray(rows) || rows.length > 10000) {
      throw new Error("剧果分集目录格式无效");
    }
    const chapters = [];
    const seenIds = new Set();
    const seenNumbers = new Set();
    rows.forEach((entry, index) => {
      const episode = isRecord(entry) ? entry : {};
      if (episode.playable === false) {
        return;
      }
      const id = mapString(episode, "id");
      if (!validId(id) || seenIds.has(id)) {
        throw new Error("剧果分集目录包含无效或重复分集");
      }
      let number = index + 1;
      if (present(episode.epNo)) {
        number = integer(episode.epNo, 100000);
        if (number === null) {
          throw new Error("剧果分集编号无效");
        }
        if (number === 0) {
          number = index + 1;
        }
      }
      if (seenNumbers.has(number)) {
        throw new Error("剧果分集编号重复，请刷新目录");
      }
      seenIds.add(id);
      seenNumbers.add(number);
      chapters.push({
        id: host.chapterId(sourceId, id),
        source: host.source,
        title: String(number),
        currentEpisode: number,
        videoUrl: "huangju-play://" + pathEscape(id),
        referer: siteBaseUrl + "/",
      });
    });
    chapters.sort((left, right) => left.currentEpisode - right.currentEpisode);
    return { drama, chapters };
  },

  resolveMedia(task) {
    const dramaPrefix = host.source + ":";
    const sourceId = task.dramaId.startsWith(dramaPrefix) ? task.dramaId.slice(dramaPrefix.length).trim() : "";
    const prefix = host.chapterId(sourceId, "");
    if (!validId(sourceId) || !task.chapter.id.startsWith(prefix)) {
      throw new Error("剧果播放分集信息无效，请刷新详情");
    }
    const id = task.chapter.id.slice(prefix.length);
    if (!validId(id)) {
      throw new Error("剧果分集地址无效");
    }
    const response = apiGet("/play/" + pathEscape(id), null, 64 << 10);
    const row = payload(response.value);
    const address = isRecord(row) && typeof row.url === "string" ? row.url : "";
    const credentials = mediaCredentials(response.headers, address, isRecord(row) ? row.expiresAt : undefined);
    const media = { url: address, referer: credentials.referer, credentials };
    if (parseAddress(address).path.toLowerCase().endsWith(".m3u8")) {
      let playlist;
      try {
        playlist = host.fetchPlaylist({ url: address, referer: media.referer, credentials });
      } catch (error) {
        throw new Error("获取剧果播放列表失败：" + error.message);
      }
      media.playlist = playlist.playlist;
      media.url = playlist.url;
      media.durationMs = playlist.durationMs;
    }
    return media;
  },

  suggestions,

  validRecommendation,

  recommendations,

  coverAddress: coverAddressFor,

  needsExtraMetadata,

  extraMetadata,
};
