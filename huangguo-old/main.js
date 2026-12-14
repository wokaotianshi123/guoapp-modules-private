const frontend = "https://d2pypzndaqisk.cloudfront.net";
const frontendHost = "d2pypzndaqisk.cloudfront.net";
const defaultAPIBase = "https://dr6skssi3nxbk.cloudfront.net";
const apiHosts = [defaultAPIBase, "https://d18ka9rqpfd3lo.cloudfront.net", "https://d37n0wjehmw08f.cloudfront.net"];
const defaultCDN = "https://sjljsla.lkkwip.cn";
const userAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.6 Mobile/15E148 Safari/604.1";
const baseXUserAgent = "BuildID=com.abc.Butterfly;SysType=ios;DevID=00000000000000000000000000000;Ver=1.0.0;DevType=iPhone;DeviceBrand=APPLE;DeviceModel=iPhone;SystemName=iOS;SystemVersion=18.7;Terminal=1;IsH5=1;Sid=00000000000000000000000000000000";
const sessionFile = "huangguo-session.json";
const pageSize = 30;
const requestAttempts = 2;
const failureWindowMs = 60000;
const protocolMaxAgeMs = 86400000;
const zeroTime = "0001-01-01T00:00:00Z";
const invalidPlaylistMessage = "站源未返回有效的播放列表，链接可能已失效";
const goSpaces = /^[\t\n\v\f\r \u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]+|[\t\n\v\f\r \u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]+$/g;
const episodePattern = /(?:第[\t\n\f\r ]*0*(\d+)[\t\n\f\r ]*(?:集|话|期)|(?:更新至|共|全)[\t\n\f\r ]*0*(\d+)[\t\n\f\r ]*(?:集|话|期)|(?:episode|ep)[\t\n\f\r ]*#?[\t\n\f\r ]*0*(\d+))/i;
const finishedRemark = /(?:全[\t\n\f\r ]*\d+[\t\n\f\r ]*集|\d+[\t\n\f\r ]*集全|已完结|大结局)/;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function goTrim(value) {
  return String(value).replace(goSpaces, "");
}

function stringField(value) {
  return typeof value === "string" ? value : "";
}

function firstNonEmpty() {
  for (let index = 0; index < arguments.length; index++) {
    const text = typeof arguments[index] === "string" ? goTrim(arguments[index]) : "";
    if (text !== "") return text;
  }
  return "";
}

function byteLength(value) {
  return host.utf8Encode(value).length;
}

function truncate(value, limit) {
  const text = goTrim(value);
  const characters = Array.from(text);
  return characters.length <= limit ? text : characters.slice(0, limit).join("") + "...";
}

function mapString(record) {
  for (let index = 1; index < arguments.length; index++) {
    const key = arguments[index];
    if (!Object.prototype.hasOwnProperty.call(record, key)) continue;
    const value = record[key];
    if (typeof value === "string") {
      if (goTrim(value) !== "") return goTrim(value);
    } else if (typeof value === "boolean" || typeof value === "number") {
      return String(value);
    }
  }
  return "";
}

function mapStringSlice(record, key) {
  const result = [];
  const add = (raw) => {
    const text = goTrim(raw);
    if (text !== "" && result.indexOf(text) < 0) result.push(text);
  };
  const value = record[key];
  if (typeof value === "string") {
    for (const part of value.split(/[,/，、]/)) add(part);
  } else if (Array.isArray(value)) {
    for (const item of value) {
      if (isRecord(item)) {
        const name = mapString(item, "name", "title", "label", "tag");
        if (name !== "") add(name);
      } else {
        add(item === null ? "<nil>" : String(item));
      }
    }
  }
  return result.length ? result : null;
}

function escapeComponent(value) {
  return encodeURIComponent(String(value)).replace(/[!'()*]/g, (character) => "%" + character.charCodeAt(0).toString(16).toUpperCase());
}

function pathEscape(value) {
  return escapeComponent(value).replace(/%(24|26|2B|3A|3D|40)/g, (sequence, code) => String.fromCharCode(parseInt(code, 16)));
}

function queryEscape(value) {
  return escapeComponent(value).replace(/%20/g, "+");
}

function tryParseUrl(raw) {
  try { return host.parseUrl(raw); } catch (error) { return null; }
}

function queryValue(rawQuery, name) {
  for (const part of rawQuery.split("&")) {
    if (part === "" || part.indexOf(";") >= 0) continue;
    const separator = part.indexOf("=");
    const rawKey = separator < 0 ? part : part.slice(0, separator);
    const rawValue = separator < 0 ? "" : part.slice(separator + 1);
    try {
      if (decodeURIComponent(rawKey.replace(/\+/g, " ")) !== name) continue;
      return decodeURIComponent(rawValue.replace(/\+/g, " "));
    } catch (error) {
      continue;
    }
  }
  return "";
}

function htmlUnescape(value) {
  const named = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'" };
  return value.replace(/&(?:#([0-9]+)|#[xX]([0-9a-fA-F]+)|(amp|lt|gt|quot|apos));?/g, (match, decimal, hex, name) => {
    if (name) return named[name];
    const code = decimal ? parseInt(decimal, 10) : parseInt(hex, 16);
    return code > 0 && code <= 0x10ffff && (code < 0xd800 || code > 0xdfff) ? String.fromCodePoint(code) : "\ufffd";
  });
}

function resolveProviderURL(base, ref) {
  let text = goTrim(htmlUnescape(ref));
  if (text === "") return "";
  text = text.split("\\/").join("/");
  if (text.startsWith("//")) return "https:" + text;
  const parsed = tryParseUrl(text);
  if (!parsed) return text;
  if (parsed.scheme) return parsed.scheme === "http" ? "https" + parsed.href.slice(4) : parsed.href;
  let resolved;
  try { resolved = host.resolveUrl(base, text); } catch (error) { return text; }
  return resolved.startsWith("http:") ? "https" + resolved.slice(4) : resolved;
}

function isHTTPMediaURL(raw) {
  const parsed = tryParseUrl(goTrim(raw));
  return !!parsed && (parsed.scheme === "http" || parsed.scheme === "https") && parsed.hostname !== "" && !parsed.userInfo;
}

function timeMs(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d+))?(Z|([+-])(\d{2}):(\d{2}))$/.exec(text);
  if (!match) return NaN;
  const date = new Date(0);
  date.setUTCFullYear(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  date.setUTCHours(Number(match[4]), Number(match[5]), Number(match[6]), match[7] ? Math.floor(Number("0." + match[7]) * 1000) : 0);
  const offset = match[8] === "Z" ? 0 : (match[9] === "-" ? -1 : 1) * (Number(match[10]) * 60 + Number(match[11])) * 60000;
  return date.getTime() - offset;
}

function jsonKind(value) {
  if (Array.isArray(value)) return "array";
  if (typeof value === "boolean") return "bool";
  return typeof value;
}

function codeText(value) {
  return value === undefined ? "" : JSON.stringify(value).replace(/^"+|"+$/g, "");
}

function apiError(code, message) {
  const error = new Error("黄果 API 错误 " + code + ": " + message);
  error.apiCode = code;
  return error;
}

function concatBytes() {
  let length = 0;
  for (let index = 0; index < arguments.length; index++) length += arguments[index].length;
  const result = new Uint8Array(length);
  let offset = 0;
  for (let index = 0; index < arguments.length; index++) {
    result.set(arguments[index], offset);
    offset += arguments[index].length;
  }
  return result;
}

function pkcs7Pad(value) {
  const padding = 16 - value.length % 16;
  const result = new Uint8Array(value.length + padding);
  result.set(value);
  result.fill(padding, value.length);
  return result;
}

function pkcs7Unpad(value) {
  if (value.length === 0 || value.length % 16 !== 0) throw new Error("invalid pkcs7 length");
  const padding = value[value.length - 1];
  if (padding === 0 || padding > 16 || padding > value.length) throw new Error("invalid pkcs7 padding");
  for (let index = value.length - padding; index < value.length; index++) {
    if (value[index] !== padding) throw new Error("invalid pkcs7 padding bytes");
  }
  return value.slice(0, value.length - padding);
}

function encryptParam(params, access) {
  const plain = pkcs7Pad(host.utf8Encode(JSON.stringify(params)));
  return host.base64Encode(host.aesCbcEncrypt(host.utf8Encode(access.paramKey), host.utf8Encode(access.paramIV), plain));
}

function decryptResponse(value, interfaceKey) {
  const packed = host.base64Decode(goTrim(value).replace(/[\r\n]/g, ""));
  if (packed.length < 12) throw new Error("encrypted payload too short");
  const combined = concatBytes(host.utf8Encode(interfaceKey), packed.slice(0, 12));
  const half = combined.length >> 1;
  const salt = host.sha256(combined).slice(8, 24);
  const first = host.sha256(concatBytes(salt, combined.slice(0, half)));
  const second = host.sha256(concatBytes(combined.slice(half), salt));
  const key = concatBytes(first.slice(0, 8), second.slice(8, 24), first.slice(24));
  const vector = concatBytes(second.slice(0, 4), first.slice(12, 20), second.slice(28));
  const sealed = packed.slice(12);
  if (sealed.length % 16 !== 0) throw new Error("ciphertext is not block aligned");
  return pkcs7Unpad(sealed.length ? host.aesCbcDecrypt(key, vector, sealed) : sealed);
}

function hashEnabled(value) {
  if (value === undefined || value === null) return false;
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const normalized = goTrim(value.toLowerCase());
    return normalized !== "" && normalized !== "false" && normalized !== "0" && normalized !== "null";
  }
  return true;
}

function validToken(token) {
  return byteLength(token) <= 4096 && !/[\r\n\t ]/.test(token);
}

function validProtocol(protocol) {
  return byteLength(protocol.interfaceKey) > 0 && byteLength(protocol.interfaceKey) <= 512 && byteLength(protocol.paramKey) === 16 && byteLength(protocol.paramIV) === 16;
}

function parseProtocol(script) {
  const value = (name) => {
    const match = new RegExp("[\"']" + name + "[\"'][\\t\\n\\f\\r ]*[:,][\\t\\n\\f\\r ]*[\"']([^\"'\\\\\\r\\n]+)[\"']").exec(script);
    return match ? match[1] : "";
  };
  const protocol = { interfaceKey: value("interfaceKey"), paramKey: value("parameterKey"), paramIV: value("parameterIv") };
  if (!validProtocol(protocol)) throw new Error("黄果官网协议已变化，无法识别当前接口参数");
  return protocol;
}

function emptySession() {
  return { version: 1, scope: defaultAPIBase, deviceId: "", token: "", protocol: { interfaceKey: "", paramKey: "", paramIV: "" }, updatedAt: zeroTime };
}

function optionalString(value) {
  return value === undefined || value === null || typeof value === "string";
}

function loadSession() {
  let raw = "";
  try { raw = host.loadState(sessionFile); } catch (error) { return emptySession(); }
  if (!raw || byteLength(raw) > 16384) return emptySession();
  let state;
  try { state = JSON.parse(raw); } catch (error) { return emptySession(); }
  if (!isRecord(state)) return emptySession();
  const protocol = state.protocol === undefined || state.protocol === null ? {} : state.protocol;
  if (!isRecord(protocol) || !optionalString(protocol.interfaceKey) || !optionalString(protocol.paramKey) || !optionalString(protocol.paramIV)) return emptySession();
  if (!optionalString(state.scope) || !optionalString(state.deviceId) || !optionalString(state.token) || !optionalString(state.updatedAt)) return emptySession();
  if (typeof state.updatedAt === "string" && isNaN(timeMs(state.updatedAt))) return emptySession();
  const token = state.token || "";
  if (state.version !== 1 || state.scope !== defaultAPIBase || !/^[A-Fa-f0-9]{16}[0-9]{13}$/.test(state.deviceId || "") || !validToken(token)) return emptySession();
  return {
    version: 1, scope: defaultAPIBase, deviceId: state.deviceId, token,
    protocol: { interfaceKey: protocol.interfaceKey || "", paramKey: protocol.paramKey || "", paramIV: protocol.paramIV || "" },
    updatedAt: state.updatedAt || zeroTime,
  };
}

function saveSession(state) {
  try { host.saveState(sessionFile, JSON.stringify(state)); } catch (error) { host.log("黄果访客会话未能保存，本次会话仍可使用"); }
}

function sessionState() {
  const cached = host.cacheGet("state");
  return cached !== null ? JSON.parse(cached) : loadSession();
}

const protocolFetchRetryMs = 600000;

// 官网首页偶尔回登入失败页（没有接口脚本）或边缘节点缓存到坏页：
// 重试 3 次（后两次带 noCache 绕过缓存），再逐个检查同站脚本是否含协议参数。
const frontendAttempts = 3;
const frontendRetryDelayMs = 1000;

function scriptSources(page) {
  const pattern = /<script\b[^>]*\bsrc=["']([^"']+)["']/gi;
  const sources = [];
  let match;
  while ((match = pattern.exec(page)) !== null) {
    if (sources.indexOf(match[1]) < 0) sources.push(match[1]);
  }
  return sources;
}

function sameHostScriptURL(source) {
  const assetURL = resolveProviderURL(frontend + "/", source);
  const asset = tryParseUrl(assetURL);
  if (!asset || asset.hostname !== frontendHost) return "";
  return assetURL;
}

function frontendScript() {
  for (let attempt = 1; attempt <= frontendAttempts; attempt++) {
    let page = "";
    try {
      const request = { url: frontend + "/", referer: frontend + "/" };
      if (attempt > 1) request.noCache = true;
      page = host.fetchText(request).body;
    } catch (error) {
      if (attempt === frontendAttempts) throw error;
      host.sleep(frontendRetryDelayMs);
      continue;
    }
    const sources = scriptSources(page);
    for (const source of sources) {
      if (source.indexOf("/main-") < 0 || !source.endsWith(".js")) continue;
      const assetURL = sameHostScriptURL(source);
      if (assetURL === "") continue;
      try { return host.fetchText({ url: assetURL, referer: frontend + "/" }).body; } catch (error) { /* 掉到下面逐个扫描 */ }
    }
    // 后备：逐个检查同站脚本是否含协议参数（bundle 改名时仍能找到）。
    for (const source of sources) {
      if (!source.endsWith(".js")) continue;
      const assetURL = sameHostScriptURL(source);
      if (assetURL === "") continue;
      let body = "";
      try { body = host.fetchText({ url: assetURL, referer: frontend + "/" }).body; } catch (error) { continue; }
      try { parseProtocol(body); } catch (error) { continue; }
      return body;
    }
    if (attempt < frontendAttempts) host.sleep(frontendRetryDelayMs);
  }
  throw new Error("黄果官网未提供可识别的接口脚本");
}

function bootstrap(state) {
  let protocol = state.protocol;
  if (!validProtocol(protocol) || Date.now() - timeMs(state.updatedAt) > protocolMaxAgeMs) {
    // 10 分钟内抓取失败过又有旧协议可用时，直接沿用旧协议，唔再重抓。
    const fetchBlocked = validProtocol(protocol) && host.cacheGet("protocolFetchFailed") !== null;
    let script;
    if (!fetchBlocked) {
      try { script = frontendScript(); } catch (error) {
        // 官网协议抓取失败时沿用上次保存的协议（站方密钥极少变动，
        // 上次还是 2026-11-27），总比直接报错好。
        if (validProtocol(protocol)) {
          host.log("黄果官网协议获取失败，沿用上次保存的协议继续");
          host.cacheSet("protocolFetchFailed", "1", protocolFetchRetryMs);
        } else {
          throw new Error("获取黄果官网协议失败: " + error.message);
        }
      }
    }
    if (script !== undefined) {
      protocol = parseProtocol(script);
      state.protocol = protocol;
      state.updatedAt = new Date().toISOString();
    }
  }
  const access = { interfaceKey: protocol.interfaceKey, paramKey: protocol.paramKey, paramIV: protocol.paramIV, token: "", deviceId: "", anonymous: true };
  if (!validProtocol(access)) throw new Error("黄果 API 协议配置无效，请更新应用后重试");
  if (state.deviceId === "") state.deviceId = host.hexEncode(host.randomBytes(8)).toUpperCase() + String(Date.now());
  access.deviceId = state.deviceId;
  access.token = state.token;
  if (access.token === "") {
    let payload;
    try {
      payload = legacyRequest("POST", "/api/app/mine/login/h5", { devID: access.deviceId, isAppStore: false, sysType: "ios" }, access);
    } catch (error) {
      throw new Error("黄果访客登录失败: " + error.message);
    }
    let login = null;
    try { login = JSON.parse(payload); } catch (error) { login = null; }
    const token = isRecord(login) && typeof login.token === "string" ? login.token : "";
    if (token === "" || !validToken(token)) throw new Error("黄果访客登录未返回有效令牌");
    access.token = token;
    state.token = token;
  }
  saveSession(state);
  return access;
}

function credentials() {
  const cached = host.cacheGet("access");
  if (cached !== null) return JSON.parse(cached);
  return host.exclusive(() => {
    const current = host.cacheGet("access");
    if (current !== null) return JSON.parse(current);
    const failure = host.cacheGet("accessError");
    if (failure !== null) throw new Error(failure);
    const state = sessionState();
    try {
      const access = bootstrap(state);
      host.cacheSet("state", JSON.stringify(state), 0);
      host.cacheSet("access", JSON.stringify(access), 0);
      return access;
    } catch (error) {
      host.cacheSet("state", JSON.stringify(state), 0);
      host.cacheSet("accessError", error.message, failureWindowMs);
      throw error;
    }
  });
}

function invalidateToken(access) {
  host.exclusive(() => {
    const current = host.cacheGet("access");
    if (!access.anonymous || current === null || JSON.parse(current).token !== access.token) return;
    const state = sessionState();
    state.token = "";
    host.cacheSet("state", JSON.stringify(state), 0);
    host.cacheSet("access", null, 0);
    host.cacheSet("accessError", null, 0);
  });
}

function xUserAgent(access) {
  if (access.deviceId === "") return baseXUserAgent;
  return baseXUserAgent.replace("DevID=00000000000000000000000000000", "DevID=" + access.deviceId);
}

function probeAPIHost(base) {
  const response = host.fetch({ method: "GET", url: base + "/api/app/ping/check", headers: { "User-Agent": userAgent }, limit: 65536, timeoutMs: 4000, followRedirects: true, anyStatus: true });
  let healthy = false;
  try {
    const payload = JSON.parse(response.body);
    healthy = isRecord(payload) && payload.code === 200;
  } catch (error) {
    healthy = false;
  }
  if (response.status !== 200 || !healthy) throw new Error(host.parseUrl(base).hostname + " API 健康检查失败 (HTTP " + response.status + ")");
}

function discoverAPIHosts() {
  const script = frontendScript();
  const pattern = /https:\/\/[a-z0-9]+\.cloudfront\.net/g;
  const found = [];
  let match;
  while ((match = pattern.exec(script)) !== null) {
    if (match[0] !== frontend && found.indexOf(match[0]) < 0) {
      found.push(match[0]);
      if (found.length === 8) break;
    }
  }
  const listed = found.filter((address) => apiHosts.indexOf(address) >= 0);
  if (listed.length === 0) throw new Error("官网前端未提供可识别的 API 地址，请稍后重试或更新应用");
  return listed;
}

function apiEndpoint() {
  const saved = host.cacheGet("apiBase");
  if (saved !== null) return saved;
  const tried = {};
  let lastError = null;
  let candidates = apiHosts;
  for (let pass = 0; pass < 2; pass++) {
    if (pass === 1) {
      try { candidates = discoverAPIHosts(); } catch (error) { lastError = error; break; }
    }
    for (const candidate of candidates) {
      if (tried[candidate] || host.cacheGet("apiFailure:" + candidate) !== null) continue;
      tried[candidate] = true;
      try { probeAPIHost(candidate); } catch (error) { lastError = error; continue; }
      host.cacheSet("apiBase", candidate, 0);
      return candidate;
    }
  }
  throw new Error("黄果原 API 的候选域名均不可用: " + (lastError ? lastError.message : "%!w(<nil>)"));
}

function resetAPIEndpoint(failed) {
  host.cacheSet("apiFailure:" + failed, "1", failureWindowMs);
  if (host.cacheGet("apiBase") === failed) host.cacheSet("apiBase", null, 0);
}

function readEnvelope(body, access) {
  let envelope;
  try { envelope = JSON.parse(body); } catch (error) { return { retry: error }; }
  if (envelope === null) envelope = {};
  if (!isRecord(envelope)) return { retry: new Error("json: cannot unmarshal " + jsonKind(envelope) + " into Go value of type apiEnvelope") };
  if (!optionalString(envelope.msg)) return { retry: new Error("json: cannot unmarshal " + jsonKind(envelope.msg) + " into Go struct field apiEnvelope.msg of type string") };
  const code = codeText(envelope.code);
  if (code !== "" && code !== "null" && code !== "200" && code !== "0") {
    let message = firstNonEmpty(envelope.msg, "请检查访问配置或刷新登录凭证");
    if (access.token !== "") message = message.split(access.token).join("[已隐藏]");
    throw apiError(truncate(code, 20), truncate(message, 160));
  }
  const present = Object.prototype.hasOwnProperty.call(envelope, "data");
  let payload = present ? JSON.stringify(envelope.data) : "";
  if (hashEnabled(envelope.hash) && present) {
    const data = envelope.data;
    if (data !== null && typeof data !== "string") return { retry: new Error("json: cannot unmarshal " + jsonKind(data) + " into Go value of type string") };
    try { payload = host.utf8Decode(decryptResponse(data === null ? "" : data, access.interfaceKey)); } catch (error) { return { retry: error }; }
  }
  if (payload === "" || payload === "null") throw new Error("黄果 API 未返回数据，请检查登录凭证或接口是否变更");
  return { payload };
}

function legacyRequest(method, apiPath, params, access) {
  let lastError = null;
  for (let attempt = 1; attempt <= requestAttempts; attempt++) {
    if (attempt > 1) host.sleep(attempt * 1000);
    let path = apiPath;
    let body = "";
    if (params !== null) {
      const encrypted = encryptParam(params, access);
      if (method === "GET") path += (path.indexOf("?") >= 0 ? "&" : "?") + "data=" + queryEscape(encrypted);
      else body = JSON.stringify({ data: encrypted });
    }
    const base = apiEndpoint();
    const headers = { Accept: "application/json", temp: "test", "X-User-Agent": xUserAgent(access), Origin: frontend, Referer: frontend + "/", "User-Agent": userAgent };
    if (access.token !== "") headers.Authorization = access.token;
    if (body !== "") headers["Content-Type"] = "application/json";
    let response;
    try {
      response = host.fetch({ method, url: base + path, headers, body, limit: 20 * 1024 * 1024, timeoutMs: 12000, followRedirects: true });
    } catch (error) {
      lastError = error;
      const status = Number(error && error.status) || 0;
      if (error && error.oversized) throw new Error("API 响应过大");
      if (status === 0) {
        if (error && error.backoff) throw error;
        resetAPIEndpoint(base);
      } else if (status >= 500) {
        resetAPIEndpoint(base);
      } else if (status >= 400) {
        throw error;
      }
      continue;
    }
    const outcome = readEnvelope(response.body, access);
    if (outcome.retry) {
      lastError = outcome.retry;
      continue;
    }
    return outcome.payload;
  }
  throw lastError;
}

function fetchAPI(apiPath, params) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const access = credentials();
    let payload;
    try {
      payload = legacyRequest("GET", apiPath, params, access);
    } catch (error) {
      if (attempt === 0 && access.anonymous && error && error.apiCode === "5005") {
        invalidateToken(access);
        continue;
      }
      throw error;
    }
    return JSON.parse(payload);
  }
  throw new Error("黄果访客登录已失效，请稍后重试");
}

function validCategory(category) {
  return typeof category === "string" && goTrim(category) === category;
}

function validNativeCategory(category) {
  if (category === "") return true;
  if (byteLength(category) > 128 || /[|/\\\u0000\r\n]/.test(category)) return false;
  return validCategory(category);
}

function coverPathFromAny(value) {
  if (typeof value === "string") {
    const text = goTrim(value);
    if (text === "") return "";
    if (text.startsWith("//")) return "https:" + text;
    if (text.startsWith("/api/ui/image")) {
      const parsed = tryParseUrl(text);
      if (parsed) {
        const raw = goTrim(queryValue(parsed.query, "url"));
        if (raw !== "") return raw;
      }
    }
    const parsed = tryParseUrl(text);
    if (parsed && parsed.scheme) return parsed.href;
    return text.replace(/^\/+/, "");
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = coverPathFromAny(item);
      if (found !== "") return found;
    }
    return "";
  }
  if (isRecord(value)) {
    for (const key of ["url", "src", "path", "cover", "coverUrl", "cover_url", "image", "pic", "poster"]) {
      const found = coverPathFromAny(value[key]);
      if (found !== "") return found;
    }
  }
  return "";
}

function legacyCoverURL(value) {
  let address = goTrim(coverPathFromAny(value));
  if (address === "") return "";
  if (address.startsWith("//")) address = "https:" + address;
  const parsed = tryParseUrl(address);
  if (!parsed || parsed.userInfo) return "";
  if (parsed.scheme) return (parsed.scheme === "http" || parsed.scheme === "https") && parsed.hostname !== "" ? address : "";
  if (address.indexOf("..") >= 0 || address.indexOf("://") >= 0) return "";
  address = address.replace(/^\/+/, "");
  if (address.startsWith("upload/") || address.startsWith("upload_01/")) return "https://pic.zdmhyg.cn/" + address;
  return "https://zzzznnn.lkkwip.cn/" + address;
}

function firstCover(record, keys) {
  for (const key of keys) {
    const address = legacyCoverURL(record[key]);
    if (address !== "") return address;
  }
  return "";
}

function releaseStatusFromRemark(remark) {
  if (remark.indexOf("未完结") >= 0 || remark.indexOf("更新至") >= 0 || remark.indexOf("连载") >= 0) return "ongoing";
  if (finishedRemark.test(remark) || remark.indexOf("完结") >= 0) return "finished";
  return "unknown";
}

function episodeIndex(text, fallback) {
  const match = episodePattern.exec(text);
  if (match) {
    for (let index = 1; index < match.length; index++) {
      if (match[index] && Number(match[index]) > 0) return Number(match[index]);
    }
  }
  return fallback;
}

function episodeNumber(chapter, fallback) {
  const value = chapter.currentEpisode;
  if (typeof value === "number" && Number.isInteger(value) && value > 0) return value;
  if (typeof value === "string") return episodeIndex(value, fallback);
  return episodeIndex(stringField(chapter.title), fallback);
}

function episodeString(chapter, fallback) {
  const value = chapter.currentEpisode;
  if (typeof value === "string" && goTrim(value) !== "") return goTrim(value);
  if (typeof value === "number" && value > 0) return String(Math.trunc(value));
  return String(fallback);
}

function episodeTitle(chapter, rawTitle, fallback, total) {
  const fromChapter = episodeNumber(chapter, 0);
  if (fromChapter > 0) return String(fromChapter);
  const text = goTrim(stringField(rawTitle));
  const fromText = episodeIndex(text, 0);
  if (fromText > 0) return String(fromText);
  if (/^\d+$/.test(text)) return String(Number(text));
  if (total <= 1) return "1";
  return text !== "" ? text : String(fallback);
}

function uniqueChapters(chapters) {
  const seen = {};
  const result = [];
  chapters.forEach((chapter, index) => {
    const key = stringField(chapter.id) || stringField(chapter.videoUrl) || "idx_" + index;
    if (seen[key]) return;
    seen[key] = true;
    result.push(chapter);
  });
  return result;
}

function sortChapters(chapters) {
  return chapters.map((chapter, position) => ({ chapter, position, number: episodeNumber(chapter, position + 1) })).sort((left, right) => {
    if (left.number !== right.number) return left.number - right.number;
    if (left.chapter.id !== right.chapter.id) return left.chapter.id < right.chapter.id ? -1 : 1;
    return left.position - right.position;
  }).map((entry) => entry.chapter);
}

function parseTabs(raw) {
  const list = Array.isArray(raw) ? raw : isRecord(raw) && Array.isArray(raw.list) ? raw.list : [];
  return list.filter(isRecord).map((tab) => ({ id: stringField(tab.id), name: stringField(tab.name) }));
}

function tagList(record) {
  const names = mapStringSlice(record, "tagNames");
  if (names) return names;
  const tags = (mapStringSlice(record, "tags") || []).filter((tag) => !/^[0-9a-f]{24}$/i.test(tag));
  return tags.length ? tags : null;
}

function categories() {
  const tabs = parseTabs(fetchAPI("/api/app/playlet-tab/all", null));
  const result = tabs.filter((tab) => validNativeCategory(tab.id) && tab.id !== "" && tab.name !== "");
  return result.length ? result : null;
}

function catalogDrama(item, tab) {
  const drama = Object.assign({}, item);
  drama.sourceId = item.id;
  drama.source = host.source;
  drama.id = host.dramaId(item.id);
  drama.channelName = tab.name;
  drama.tags = tagList(item);
  drama.categoryName = firstNonEmpty(item.categoryName, item.category_name, item.category, tab.name);
  const cover = firstCover(item, ["coverUrl", "cover_url", "cover", "imageUrl", "image_url", "image", "img", "pic", "picture", "poster", "thumb", "thumbnail"]);
  if (cover !== "") {
    drama.cover = cover;
    drama.coverUrl = cover;
  }
  return drama;
}

// Filter framework: the tab endpoint takes tabSortType, whose labels come
// from the site's own frontend bundle (verified 2026-11-25):
// 0 最新上架, 1 热门推荐, 2 最多评论, 3 最多购买, 4 最多浏览,
// 5 最多收藏, 6 最多喜欢. The legacy behaviour hard-codes "1", so the ""
// option (and any invalid value) keeps sending "1" and nothing changes for
// old app versions. Each tab's API record declares the sorts it supports in
// its tabSortType array; when present, only those are offered.
const tabSortLabels = { "0": "最新上架", "1": "热门推荐", "2": "最多评论", "3": "最多购买", "4": "最多浏览", "5": "最多收藏", "6": "最多喜欢" };

function filters(category) {
  let supported = ["0", "1", "2", "3", "4", "5", "6"];
  try {
    const raw = fetchAPI("/api/app/playlet-tab/all", null);
    const list = Array.isArray(raw) ? raw : isRecord(raw) && Array.isArray(raw.list) ? raw.list : [];
    if (category !== "") {
      for (const tab of list) {
        if (!isRecord(tab) || stringField(tab.id) !== category || !Array.isArray(tab.tabSortType)) continue;
        const declared = tab.tabSortType.map((value) => String(value)).filter((value) => /^[0-6]$/.test(value));
        if (declared.length) supported = declared;
        break;
      }
    }
  } catch (error) {
    // Fall back to the full sort list; catalogPage validates again anyway.
  }
  const options = [{ id: "", name: "默认（热门推荐）" }];
  for (const value of supported) {
    if (value === "1") continue;
    options.push({ id: value, name: tabSortLabels[value] });
  }
  return [{ id: "sort", name: "排序", options }];
}

function catalogPage(page, category, filters) {
  const tabs = parseTabs(fetchAPI("/api/app/playlet-tab/all", null));
  if (tabs.length === 0) throw new Error("黄果旧 API 未返回可用分类");
  const seen = {};
  const items = [];
  const failures = [];
  let hasMore = false;
  for (const tab of tabs) {
    if (tab.id === "" || category !== "" && category !== tab.id) continue;
    let result;
    try {
      const sortType = isRecord(filters) && /^[0-6]$/.test(String(filters.sort)) ? String(filters.sort) : "1";
      result = fetchAPI("/api/app/playlet/home/tab/" + pathEscape(tab.id), { pageNumber: String(page), pageSize: String(pageSize), tabSortType: sortType });
    } catch (error) {
      failures.push(tab.name + ": " + error.message);
      hasMore = true;
      continue;
    }
    const list = isRecord(result) && Array.isArray(result.list) ? result.list : [];
    hasMore = hasMore || list.length >= pageSize;
    for (const item of list) {
      if (!isRecord(item) || typeof item.id !== "string" || item.id === "" || seen[item.id]) continue;
      seen[item.id] = true;
      items.push(catalogDrama(item, tab));
    }
  }
  if (category !== "" && !tabs.some((tab) => tab.id === category)) throw new Error("此分类已调整，请刷新分类列表");
  return { items: items.length ? items : null, hasMore, warning: failures.join("\n") };
}

function detailDrama(fields, sourceID) {
  const drama = {
    id: host.dramaId(sourceID), source: host.source, sourceId: sourceID,
    title: stringField(fields.title), name: stringField(fields.name),
    desc: mapString(fields, "desc", "description", "summary"), intro: mapString(fields, "intro"),
    categoryName: mapString(fields, "categoryName", "category_name", "typeName", "type_name", "sortName", "sort_name", "category"),
    heat: mapString(fields, "heat"), views: mapString(fields, "views", "play_count"),
    onlineDate: mapString(fields, "onlineDate", "online_date", "issue_date"),
    tags: tagList(fields),
    releaseStatus: mapString(fields, "releaseStatus", "release_status") || releaseStatusFromRemark(mapString(fields, "remark")),
  };
  for (const key of ["cover", "coverUrl", "cover_url", "image", "imageUrl", "image_url", "img", "pic", "picture", "poster", "thumb", "thumbnail",
    "totalEpisode", "total_episode", "episodeCount", "episode_count", "chapterCount", "chapter_count", "total", "episodes"]) {
    if (fields[key] !== undefined) drama[key] = fields[key];
  }
  if (typeof fields.vip === "boolean") drama.vip = fields.vip;
  const cover = firstCover(drama, ["coverUrl", "cover_url", "cover", "imageUrl", "image_url", "image", "img", "pic", "poster"]);
  if (cover !== "") {
    drama.cover = cover;
    drama.coverUrl = cover;
  }
  // 主演陣容（detail 合約可選欄 cast）：詳情接口 actors 陣列，
  // name=演員名、avatar=頭像（相對路徑，同封面解析）。站方以
  // 「原创」/「-」作無演員資料嘅佔位，跳過；接口無角色欄。
  const cast = [];
  if (Array.isArray(fields.actors)) {
    for (const actor of fields.actors) {
      if (!isRecord(actor)) continue;
      const name = mapString(actor, "name");
      if (name === "" || name === "-" || name === "原创" || name === "原創") continue;
      const member = { name };
      const avatar = legacyCoverURL(actor.avatar);
      if (avatar !== "") member.avatar = avatar;
      cast.push(member);
      if (cast.length >= 30) break;
    }
  }
  if (cast.length > 0) drama.cast = cast;
  return drama;
}

function detail(sourceID) {
  const raw = fetchAPI("/api/app/playlet/detail/" + pathEscape(sourceID), null);
  const fields = isRecord(raw) ? raw : {};
  let chapters = Array.isArray(fields.chapters) ? fields.chapters.filter(isRecord) : [];
  if (chapters.length === 0) {
    const listed = fetchAPI("/api/app/playlet-chapter/list/" + pathEscape(sourceID), null);
    if (!Array.isArray(listed)) throw new Error("json: cannot unmarshal " + jsonKind(listed) + " into Go value of type []core.Chapter");
    chapters = listed.filter(isRecord);
  }
  const unique = uniqueChapters(chapters);
  chapters = unique.map((chapter, index) => {
    const value = Object.assign({}, chapter);
    value.source = host.source;
    value.id = host.chapterId(sourceID, firstNonEmpty(chapter.id, String(index + 1)));
    value.referer = frontend + "/";
    if (episodeNumber(value, 0) <= 0) value.currentEpisode = index + 1;
    value.title = episodeTitle(value, chapter.title, index + 1, unique.length);
    return value;
  });
  chapters = sortChapters(chapters);
  const id = mapString(fields, "id");
  if (id !== "" && id !== sourceID && id !== host.dramaId(sourceID)) throw new Error("黄果旧版详情与请求剧集不符");
  return { drama: detailDrama(fields, sourceID), chapters: chapters.length ? chapters : null };
}

function playlistExpired(error, address) {
  if (!error || error.message !== invalidPlaylistMessage) return false;
  let envelope;
  try {
    const response = host.fetch({ method: "GET", url: address, headers: { Referer: frontend + "/", "User-Agent": userAgent }, limit: 65536, timeoutMs: 12000, followRedirects: true, anyStatus: true });
    envelope = JSON.parse(response.body);
  } catch (failure) {
    return false;
  }
  if (envelope === null) envelope = {};
  return isRecord(envelope) && optionalString(envelope.msg) && codeText(envelope.code) === "5005";
}

function resolveMedia(task) {
  const chapter = isRecord(task) && isRecord(task.chapter) ? task.chapter : {};
  const videoURL = stringField(chapter.videoUrl);
  if (videoURL === "") throw new Error("此分集没有可用的播放地址");
  for (let attempt = 0; attempt < 2; attempt++) {
    const access = credentials();
    const base = apiEndpoint();
    let address = videoURL;
    if (!isHTTPMediaURL(address)) {
      address = base + "/api/app/vid/h5/m3u8/" + pathEscape(address.replace(/^\/+|\/+$/g, "")) + "?c=" + queryEscape(defaultCDN) + "&token=" + queryEscape(access.token);
    }
    let result;
    try {
      result = host.fetchPlaylist({ url: address, referer: frontend + "/" });
    } catch (error) {
      if (attempt === 0 && access.anonymous && playlistExpired(error, address)) {
        invalidateToken(access);
        continue;
      }
      throw error;
    }
    return { url: result.url, playlist: result.playlist, referer: frontend + "/", durationMs: result.durationMs };
  }
  throw new Error("黄果旧 API 的播放会话已失效，请稍后重试");
}

function coverAddress(drama, sourceID) {
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(sourceID)) throw new Error("无效的黄果剧集 ID");
  const raw = fetchAPI("/api/app/playlet/detail/" + pathEscape(sourceID), null);
  const fields = isRecord(raw) ? raw : {};
  const id = stringField(fields.id);
  if (id !== "" && id !== sourceID && id !== stringField(drama && drama.id)) throw new Error("黄果详情与请求剧集不符");
  const address = firstCover(fields, ["cover", "coverUrl", "cover_url", "image", "imageUrl", "image_url", "img", "pic", "picture", "poster", "thumb", "thumbnail"]);
  if (address !== "") return address;
  throw new Error("详情暂未返回海报地址");
}

// Extended module API (manifest capabilities: search, suggestions,
// recommendations, cover, metadata). Every endpoint below was verified
// live through this module's encrypted transport on 2026-11-28:
// - search: GET /api/app/playlet/keyword/search {keyword, pageNumber,
//   pageSize} -> {list, count, hasNext, specialList}; rows are shaped
//   exactly like catalog rows (specialList was null in every sample and
//   is ignored).
// - suggestions: GET /api/app/playlet-search-keyword/search {keyWord}
//   -> array of keyword strings. The parameter is keyWord (camelCase
//   W); a wrong name silently returns the hot-keyword list instead.
//   A no-match query echoes the query itself, which is filtered out.
// - recommendations: GET /api/app/playlet-recommend/home/suggestion
//   {pageSize} -> {seed, nextCursor, hasNext, list}; the next page
//   takes {seed, cursor: nextCursor, pageSize}. Pages within one seed
//   are disjoint and end with hasNext=false, nextCursor="".
// catalogState is deliberately not implemented: the visitor session
// already lives in host state and the catalog is paged tabs with
// nothing else to persist. The encrypted transport, guest bootstrap
// and protocol-key scraping above are untouched.

function tabsById() {
  const tabs = parseTabs(fetchAPI("/api/app/playlet-tab/all", null));
  const byId = {};
  for (const tab of tabs) byId[tab.id] = tab;
  return byId;
}

function dramaFromSearchRow(item, tabs) {
  const tab = tabs[item.tabId] || { id: "", name: "" };
  return catalogDrama(item, tab);
}

function search(page, query, filters) {
  // The filters argument (the catalog sort picks) is accepted for the
  // app's filtered-search call but not applied: no sort parameter for
  // this endpoint has been verified, and inventing one risks a 4001.
  const keyword = typeof query === "string" ? goTrim(query) : "";
  if (keyword === "") return { items: null, hasMore: false, warning: "" };
  const pageNumber = Number.isInteger(page) && page >= 1 ? page : 1;
  const result = fetchAPI("/api/app/playlet/keyword/search", { keyword, pageNumber: String(pageNumber), pageSize: String(pageSize) });
  const list = isRecord(result) && Array.isArray(result.list) ? result.list : [];
  let tabs = {};
  try { tabs = tabsById(); } catch (error) { tabs = {}; }
  const seen = {};
  const items = [];
  for (const item of list) {
    if (!isRecord(item) || typeof item.id !== "string" || item.id === "" || seen[item.id]) continue;
    seen[item.id] = true;
    items.push(dramaFromSearchRow(item, tabs));
  }
  const hasMore = isRecord(result) && typeof result.hasNext === "boolean" ? result.hasNext : list.length >= pageSize;
  return { items: items.length ? items : null, hasMore, warning: "" };
}

const suggestionLimit = 10;
const suggestionCacheMs = 120000;

function suggestions(query) {
  // Fires while typing: cache-first and fail soft with [] on any error
  // so the search box never surfaces a failure.
  try {
    const keyword = typeof query === "string" ? goTrim(query) : "";
    if (keyword === "" || byteLength(keyword) > 256) return [];
    const cacheKey = "suggest:" + keyword;
    try {
      const cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached !== "") {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) return parsed;
      } else if (Array.isArray(cached)) {
        return cached;
      }
    } catch (failure) {
      // No host cache (or a stale entry): fall through to the live call.
    }
    const raw = fetchAPI("/api/app/playlet-search-keyword/search", { keyWord: keyword });
    const names = [];
    const seenNames = {};
    if (Array.isArray(raw)) {
      for (const entry of raw) {
        if (names.length >= suggestionLimit) break;
        if (typeof entry !== "string") continue;
        const name = goTrim(entry);
        if (name === "" || name === keyword || seenNames[name]) continue;
        seenNames[name] = true;
        names.push(truncate(name, 256));
      }
    }
    try { host.cacheSet(cacheKey, JSON.stringify(names), suggestionCacheMs); } catch (failure) {}
    return names;
  } catch (failure) {
    return [];
  }
}

function recommendationGenre(genre) {
  // The app's recommend feed always passes "find_drama"; "" is accepted
  // as the same single home feed. There are no per-genre feeds.
  if (genre === null || genre === undefined) return "";
  if (typeof genre !== "string") throw new Error("黄果旧版推荐分类无效");
  const value = goTrim(genre);
  if (value !== "" && value !== "find_drama") throw new Error("黄果旧版推荐分类无效");
  return value;
}

function recommendationCursor(cursor) {
  if (cursor === null || cursor === undefined) return null;
  if (!isRecord(cursor)) throw new Error("黄果旧版推荐位置无效");
  const seed = cursor.seed === undefined || cursor.seed === null ? "" : cursor.seed;
  const next = cursor.cursor === undefined || cursor.cursor === null ? "" : cursor.cursor;
  if (typeof seed !== "string" || typeof next !== "string" || byteLength(seed) > 4096 || byteLength(next) > 4096) throw new Error("黄果旧版推荐位置无效");
  if (seed === "" && next === "") return null;
  if (seed === "" || next === "") throw new Error("黄果旧版推荐位置无效");
  return { seed, cursor: next };
}

function validRecommendation(genre, cursor) {
  // Quick call (5 s app timeout): validation only, no network.
  recommendationGenre(genre);
  recommendationCursor(cursor);
  return null;
}

function recommendations(genre, cursor, seen) {
  recommendationGenre(genre);
  let position = recommendationCursor(cursor);
  const prefix = host.source + ":";
  const exclude = {};
  if (Array.isArray(seen)) {
    for (const entry of seen) {
      if (typeof entry !== "string") continue;
      const identifier = goTrim(entry);
      if (identifier === "") continue;
      exclude[identifier] = true;
      exclude[identifier.startsWith(prefix) ? identifier.slice(prefix.length) : identifier] = true;
    }
  }
  let tabs = {};
  try { tabs = tabsById(); } catch (error) { tabs = {}; }
  const items = [];
  const picked = {};
  let hasMore = false;
  let nextPosition = null;
  // Bounded walk: if a whole page is already seen, fetch the next
  // cursor page instead of returning an empty page with hasMore=true
  // (which the app surfaces as an error).
  for (let attempt = 0; attempt < 3; attempt++) {
    const params = { pageSize: "30" };
    if (position) {
      params.seed = position.seed;
      params.cursor = position.cursor;
    }
    const result = fetchAPI("/api/app/playlet-recommend/home/suggestion", params);
    if (!isRecord(result) || !Array.isArray(result.list)) throw new Error("黄果旧版推荐数据格式无效");
    for (const item of result.list) {
      if (!isRecord(item) || typeof item.id !== "string" || item.id === "" || picked[item.id]) continue;
      const drama = dramaFromSearchRow(item, tabs);
      if (exclude[drama.id] || exclude[drama.sourceId]) continue;
      picked[item.id] = true;
      items.push(drama);
    }
    hasMore = result.hasNext === true;
    const seed = typeof result.seed === "string" ? result.seed : "";
    const next = typeof result.nextCursor === "string" ? result.nextCursor : "";
    nextPosition = hasMore && seed !== "" && next !== "" ? { seed, cursor: next } : null;
    if (items.length > 0 || !hasMore || !nextPosition) break;
    position = nextPosition;
  }
  if (!nextPosition) hasMore = false;
  return { items, cursor: nextPosition, hasMore };
}

// Catalog rows carry the synopsis only as `summary`, which the app's
// Drama struct does not read, so catalog-sourced library entries have
// an empty description; the detail call maps summary -> desc (see
// detailDrama). That is the one field extraMetadata genuinely fills:
// onlineDate/heat/views are empty in both catalog and detail rows, so
// keying on them would refetch forever. Quick call: no network inside.
function needsExtraMetadata(drama) {
  if (!isRecord(drama)) return false;
  return !(typeof drama.description === "string" && goTrim(drama.description) !== "");
}

function extraMetadata(drama, sourceID) {
  try {
    const rawId = firstNonEmpty(typeof sourceID === "string" ? sourceID : "", isRecord(drama) && typeof drama.sourceId === "string" ? drama.sourceId : "");
    if (!/^[a-zA-Z0-9_-]{1,100}$/.test(rawId)) return null;
    const raw = fetchAPI("/api/app/playlet/detail/" + pathEscape(rawId), null);
    const fields = isRecord(raw) ? raw : {};
    const id = stringField(fields.id);
    if (id !== "" && id !== rawId && id !== stringField(drama && drama.id)) return null;
    return detailDrama(fields, rawId);
  } catch (error) {
    return null;
  }
}

module.exports = { validCategory, categories, filters, catalogPage, search, suggestions, validRecommendation, recommendations, detail, resolveMedia, coverAddress, needsExtraMetadata, extraMetadata };
