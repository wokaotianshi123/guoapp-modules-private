const baseUrl = "https://nn.123xiangshang.com:35620";
const tagPrefix = "tag:";
const categoryDefs = [
  { id: "1", name: "电影" },
  { id: "2", name: "剧集" },
  { id: "3", name: "综艺" },
  { id: "4", name: "动漫" },
  { id: "5", name: "短剧" },
  { id: "11", name: "直播" },
  { id: "10", name: "热舞" },
  { id: "7", name: "传媒" },
  { id: "8", name: "吃瓜" },
  { id: "6", name: "福利" },
  { id: "9", name: "午夜" },
  { id: "12", name: "AI短剧" },
  { id: "13", name: "滴滴" },
  { id: "14", name: "嗒嗒" },
];
const pageSize = 12;
const detailTtlMs = 5 * 60 * 1000;
const maxBodyBytes = 4 * 1024 * 1024;
const requestTimeoutMs = 15000;
const probeTimeoutMs = 4000;
const probeHeaders = { "User-Agent": "Mozilla/5.0" };

const lineNames = {
  bfzy: "暴风资源",
  tkzy: "天空资源",
  lzzy: "量子资源",
  kkzy: "豪华资源",
  ffzy: "菲菲资源",
  jszy: "极速资源",
  jyzy: "金鹰资源",
  snzy: "索尼资源",
  xj: "香蕉资源",
  newxc: "牛牛资源",
  juzi: "橘子资源",
  shizi: "狮子资源",
  xm3u8: "小米资源",
  "91gc": "午夜资源",
  thzy: "传媒资源",
  meiju: "热舞资源",
  djzy: "牛牛短剧",
  paopao: "AI短剧",
  madou: "牛牛吃瓜",
  nnzy10: "牛牛吃瓜",
  nnzy9: "黄果短剧",
  leidian: "滴滴资源",
  dle: "牛牛视频",
  zbjx: "牛牛直播",
};

const parserDefs = {
  xj: { base: "http://82.156.24.206:12345", path: "/jx/xj22.php?id=" },
  "91gc": { base: "http://91.110.167.179:6100", path: "/jx/wy.php?id=" },
  thzy: { base: "http://91.110.167.179:856", path: "/jx/thz.php?id=" },
  meiju: { base: "http://82.156.24.206:12345", path: "/jx/jxm.php?url=" },
  djzy: { base: "http://82.156.24.206:12345", path: "/jx/dj.php?url=" },
  paopao: { base: "http://116.211.150.40:856", path: "/duanju/dj.php?id=" },
  nnzy9: { base: "http://116.211.150.40:856", path: "/duanju/dj.php?id=" },
  madou: { base: "http://116.211.150.40:5231", path: "/cg/jx.php?id=" },
  nnzy10: { base: "http://116.211.150.40:5231", path: "/cg/jx.php?id=" },
  leidian: { base: "http://91.110.167.178:199", path: "/mg/jx.php?id=" },
  dle: { base: "http://91.110.167.179:856", path: "/jx/dlejx.php?id=" },
  zbjx: { base: "http://192.144.141.22", path: "/jx/migu.php?id=" },
};

const coverRules = [
  {
    marker: "www.91gc.com",
    origin: "https://mg00gx.xmyuen.com",
    mode: "aes_base64",
    key: "gFzviOY0zOxVq1cu",
    iv: "ZmA0Osl677UdSrl0",
  },
  {
    marker: "www.dle.com",
    origin: "https://fwtnvtxbqkcr.asigoo.com",
    mode: "xor_100",
    key: "2020-zq3-888",
  },
  {
    marker: "www.hgai.com",
    origin: "https://pic.hfdqcn.cn",
    mode: "aes_raw",
    key: "f5d965df75336270",
    iv: "97b60394abc2fbe1",
  },
  {
    marker: "www.hsck.com",
    origin: "https://23.225.11.173:8443",
    mode: "rewrite_only",
  },
  {
    marker: "www.mgsp.com",
    origin: "https://biii.winitss.cn",
    mode: "aes_filename_md5",
  },
  {
    marker: "www.newwy.com",
    origin: "https://js.byznzb.com",
    mode: "aes_ecb_base64",
    key: "976f97d638360cde",
  },
  {
    marker: "www.ppcg.com",
    origin: "https://pic.ollkqg.cn",
    mode: "aes_raw",
    key: "f5d965df75336270",
    iv: "97b60394abc2fbe1",
  },
  {
    marker: "www.xjimg.com",
    origin: "https://p15.xjqxw.com",
    mode: "rewrite_only",
  },
];

function cleanText(value) {
  if (typeof value === "number") {
    return String(value);
  }
  if (typeof value !== "string") {
    return "";
  }
  return value.replace(/\s+/g, " ").trim();
}

function encodeValue(value) {
  return encodeURIComponent(String(value));
}

function buildQuery(params) {
  return params.map((pair) => encodeValue(pair[0]) + "=" + encodeValue(pair[1])).join("&");
}

function pkcs7Plain(plain) {
  if (plain.length === 0 || plain.length % 16 !== 0) {
    return null;
  }
  const pad = plain[plain.length - 1];
  if (pad < 1 || pad > 16) {
    return null;
  }
  for (let index = plain.length - pad; index < plain.length; index++) {
    if (plain[index] !== pad) {
      return null;
    }
  }
  return plain.subarray(0, plain.length - pad);
}

function decodeEcb(keyText, ciphertext) {
  if (ciphertext.length < 16 || ciphertext.length % 16 !== 0) {
    throw new Error("牛牛视频接口数据长度无效");
  }
  const key = host.utf8Encode(keyText);
  const zeroIv = new Uint8Array(16);
  const chained = host.aesCbcDecrypt(key, zeroIv, ciphertext);
  const plain = new Uint8Array(ciphertext.length);
  for (let index = 0; index < ciphertext.length; index++) {
    const previous = index >= 16 ? ciphertext[index - 16] : 0;
    plain[index] = chained[index] ^ previous;
  }
  const unpadded = pkcs7Plain(plain);
  if (unpadded === null) {
    throw new Error("牛牛视频接口数据解码失败");
  }
  return host.utf8Decode(unpadded);
}

function decodeBody(relative, body) {
  const text = body.trim();
  if (text === "") {
    throw new Error("牛牛视频接口返回空数据");
  }
  if (text[0] === "{" || text[0] === "[") {
    return text;
  }
  const keyText = relative.slice(0, 16).padEnd(16, "0");
  let ciphertext;
  try {
    ciphertext = host.base64Decode(text);
  } catch (error) {
    throw new Error("牛牛视频接口返回了无法识别的内容");
  }
  return decodeEcb(keyText, ciphertext);
}

function apiGet(path, params) {
  const query = params && params.length > 0 ? buildQuery(params) : "";
  const relative = "/" + path + (query === "" ? "" : "?" + query);
  let response = null;
  let lastError = null;
  for (let attempt = 0; attempt < 2 && response === null; attempt++) {
    try {
      response = host.fetch({
        method: "GET",
        url: baseUrl + relative,
        headers: { "User-Agent": "okhttp/4.9.3" },
        timeoutMs: requestTimeoutMs,
        limit: maxBodyBytes,
        anyStatus: true,
        followRedirects: true,
      });
    } catch (error) {
      lastError = error;
    }
  }
  if (response === null) {
    throw new Error("牛牛视频请求失败，请检查网络后重试");
  }
  const text = decodeBody(relative, typeof response.body === "string" ? response.body : "");
  let payload;
  try {
    payload = JSON.parse(host.preserveIntegers(text));
  } catch (error) {
    throw new Error("牛牛视频接口返回内容无法解析");
  }
  if (!payload || typeof payload !== "object") {
    throw new Error("牛牛视频接口返回内容无效");
  }
  const status = Number(payload.status);
  if (status !== 0) {
    const message = cleanText(payload.msg) || "请求未完成";
    throw new Error("牛牛视频接口返回：" + message);
  }
  return payload.data;
}

function parsePositiveInt(value, fallback) {
  const text = String(value === undefined || value === null ? "" : value).trim();
  if (/^\d+$/.test(text)) {
    const number = parseInt(text, 10);
    if (number >= 1) {
      return number;
    }
  }
  return fallback;
}

function tagsOf(value) {
  const result = [];
  for (const part of cleanText(value).split(/[,\/，、]/)) {
    const tag = part.trim();
    if (tag !== "" && !result.includes(tag) && result.length < 16) {
      result.push(tag);
    }
  }
  return result;
}

function scoreOf(row) {
  const score = cleanText(row.vod_score || row.vod_douban_score);
  if (score === "") {
    return "";
  }
  return score;
}

function categoryNameOf(id) {
  for (const entry of categoryDefs) {
    if (entry.id === String(id)) {
      return entry.name;
    }
  }
  return "";
}

function categoryIdOf(name) {
  for (const entry of categoryDefs) {
    if (entry.name === name) {
      return entry.id;
    }
  }
  return "";
}

function categoryTagOf(typeId) {
  const name = categoryNameOf(typeId);
  return name === "" ? "" : tagPrefix + name;
}

function typeIdOf(category) {
  const text = String(category === undefined || category === null ? "" : category).trim();
  if (text.startsWith(tagPrefix)) {
    return categoryIdOf(text.slice(tagPrefix.length).trim());
  }
  return categoryNameOf(text) === "" ? "" : text;
}

function dramaOf(row, categoryName) {
  const id = String(row.vod_id === undefined || row.vod_id === null ? "" : row.vod_id).trim();
  if (!/^\d+$/.test(id)) {
    return null;
  }
  const name = cleanText(row.vod_name);
  if (name === "") {
    return null;
  }
  const intro = cleanText(row.vod_blurb || row.vod_content);
  const drama = {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: name,
    name: name,
    intro: intro,
    desc: intro,
    cover: cleanText(row.vod_pic),
    badge: cleanText(row.vod_remarks),
    tags: tagsOf(row.vod_class),
  };
  let total = parsePositiveInt(row.vod_total, 0);
  if (total === 0) {
    const remark = cleanText(row.vod_remarks);
    const match = remark.match(/(\d+)\s*[集期]/);
    if (match) {
      total = parsePositiveInt(match[1], 0);
    }
  }
  if (total > 0) {
    drama.totalEpisode = total;
  }
  const score = scoreOf(row);
  if (score !== "") {
    drama.score = score;
  }
  let category = cleanText(categoryName);
  if (category === "") {
    category = categoryNameOf(row.type_id);
  }
  if (category !== "") {
    drama.category = category;
    drama.categoryName = category;
  }
  if (cleanText(row.vod_pubdate) !== "") {
    drama.onlineDate = cleanText(row.vod_pubdate);
  }
  return drama;
}

function pageOf(page) {
  const number = parsePositiveInt(page, 0);
  if (number < 1) {
    throw new Error("牛牛视频页码无效");
  }
  return number;
}

function listPage(pageNumber, category, keyword) {
  const params = [["page", pageNumber]];
  if (keyword !== "") {
    params.push(["wd", keyword]);
  }
  if (category !== "") {
    params.push(["type_id", category]);
  }

  const rows = apiGet("list", params);
  if (!Array.isArray(rows)) {
    throw new Error("牛牛视频列表数据格式无效");
  }
  const items = [];
  const browsing = category === "" ? "" : categoryNameOf(category);
  for (const row of rows) {
    const drama = dramaOf(row, browsing);
    if (drama !== null) {
      items.push(drama);
    }
  }
  return { items: items, hasMore: rows.length >= pageSize };
}

function validCategory(category) {
  const text = String(category === undefined || category === null ? "" : category).trim();
  if (text === "") {
    return true;
  }
  if (text.startsWith(tagPrefix)) {
    return categoryIdOf(text.slice(tagPrefix.length).trim()) !== "";
  }
  return categoryNameOf(text) !== "";
}

function detailData(sourceId) {
  const cacheKey = "detail:" + sourceId;
  const cached = host.cacheGet(cacheKey);
  if (cached !== null) {
    try {
      const parsed = JSON.parse(cached);
      if (parsed && typeof parsed === "object") {
        return parsed;
      }
    } catch (error) {
      // 缓存损坏时重新请求
    }
  }
  const data = apiGet("detail", [["vod_id", sourceId]]);
  if (!data || typeof data !== "object") {
    throw new Error("牛牛视频详情数据格式无效");
  }
  host.cacheSet(cacheKey, JSON.stringify(data), detailTtlMs);
  return data;
}

function parseHeaderText(text) {
  const result = {};
  for (const raw of String(text === undefined || text === null ? "" : text).split(/\r?\n/)) {
    const cut = raw.indexOf(":");
    if (cut > 0) {
      const key = raw.slice(0, cut).trim().toLowerCase();
      const value = raw.slice(cut + 1).trim();
      if (key !== "" && value !== "") {
        result[key] = value;
      }
    }
  }
  return result;
}

function looksPlayable(url) {
  const text = String(url === undefined || url === null ? "" : url).trim().toLowerCase();
  if (!/^https?:\/\//.test(text)) {
    return false;
  }
  return text.indexOf(".m3u8") >= 0 || text.indexOf(".mp4") >= 0 || text.indexOf(".flv") >= 0;
}

function pickPlayUrl(node, depth) {
  const level = depth || 0;
  if (level > 6) {
    return "";
  }
  if (typeof node === "string") {
    return looksPlayable(node) ? node.trim() : "";
  }
  if (Array.isArray(node)) {
    for (const row of node) {
      const found = pickPlayUrl(row, level + 1);
      if (found !== "") {
        return found;
      }
    }
    return "";
  }
  if (!node || typeof node !== "object") {
    return "";
  }
  const streams = node.streams;
  if (streams && typeof streams === "object") {
    for (const key of ["main", "hevc", "preview"]) {
      const found = pickPlayUrl(streams[key], level + 1);
      if (found !== "") {
        return found;
      }
    }
  }
  for (const key of ["url", "play_url", "playUrl"]) {
    const found = pickPlayUrl(node[key], level + 1);
    if (found !== "") {
      return found;
    }
  }
  for (const key of Object.keys(node)) {
    const value = node[key];
    if (value && typeof value === "object") {
      const found = pickPlayUrl(value, level + 1);
      if (found !== "") {
        return found;
      }
    }
  }
  return "";
}

function requestText(usePost, url, body, headers) {
  let last = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = host.fetch({
        method: usePost ? "POST" : "GET",
        url: url,
        headers: headers || {},
        body: usePost ? body : undefined,
        timeoutMs: requestTimeoutMs,
        limit: maxBodyBytes,
        anyStatus: true,
        followRedirects: true,
      });
      const text = (typeof response.body === "string" ? response.body : "").trim();
      if (text !== "") {
        return text;
      }
    } catch (error) {
      last = error;
    }
  }
  if (last !== null) {
    throw last;
  }
  return "";
}

function probeHostOf(url) {
  try {
    const parsed = host.parseUrl(url);
    const hostname = cleanText(parsed.hostname).toLowerCase();
    if (hostname === "" || /^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
      return "";
    }
    return hostname;
  } catch (error) {
    return "";
  }
}

function registerProbeHosts(media) {
  const registered = [];
  if (typeof host.setDynamicHosts !== "function") {
    return registered;
  }
  const hosts = [];
  for (const entry of media) {
    const hostname = probeHostOf(entry && entry.url);
    if (hostname !== "" && !hosts.includes(hostname) && hosts.length < 8) {
      hosts.push(hostname);
    }
  }
  if (hosts.length === 0) {
    return registered;
  }
  try {
    const updated = host.setDynamicHosts(hosts);
    if (Array.isArray(updated)) {
      for (const item of updated) {
        registered.push(String(item).toLowerCase());
      }
    }
  } catch (error) {
    // 动态域名注册失败时跳过健康探测，保持原有线路顺序
  }
  return registered;
}

function requestStatus(url, headers) {
  try {
    const response = host.fetch({
      method: "GET",
      url: url,
      headers: headers || probeHeaders,
      timeoutMs: probeTimeoutMs,
      limit: 512 * 1024,
      anyStatus: true,
      followRedirects: true,
    });
    const status = Number(response && response.status);
    return status >= 200 && status < 400 ? status : 0;
  } catch (error) {
    return 0;
  }
}

function directLineAvailable(entry, registered) {
  if (!entry || !entry.url) {
    return true;
  }
  const hostname = probeHostOf(entry.url);
  if (registered.length === 0 || !registered.includes(hostname)) {
    // 域名无法探测时保留该线路，不当作失效
    return true;
  }
  const headers = entry.credentials && entry.credentials.userAgent
    ? { "User-Agent": entry.credentials.userAgent }
    : probeHeaders;
  const status = requestStatus(entry.url, headers);
  return status >= 200 && status < 400;
}

function decodeMadou(def, token, target, payload) {
  const dir = def.path.split("?")[0].replace(/\/[^\/]*$/, "");
  const jx2Url = def.base + dir + "/jx2.php";
  let jx2Text = "";
  try {
    const plan = JSON.stringify({
      nndata: payload.data,
      nnid: token,
      nndz: host.base64Encode(target),
    });
    const raw = requestText(
      true,
      jx2Url,
      host.base64Encode(plan),
      { "User-Agent": "Mozilla/5.0", "Content-Type": "text/plain; charset=utf-8" }
    );
    jx2Text = raw;
  } catch (error) {
    return "";
  }
  if (jx2Text === "" || (jx2Text[0] !== "{" && jx2Text[0] !== "[")) {
    return "";
  }
  let out;
  try {
    out = JSON.parse(host.preserveIntegers(jx2Text));
  } catch (error) {
    return "";
  }
  if (!out || typeof out !== "object") {
    return "";
  }
  const code = cleanText(out.code);
  if (code !== "" && code !== "200") {
    return "";
  }
  const play = cleanText(out.url);
  if (looksPlayable(play)) {
    return play;
  }
  return pickPlayUrl(out, 0);
}

function fetchSecondPlayUrl(def, token, payload) {
  const target = cleanText(payload.url);
  if (!/^https?:\/\//i.test(target)) {
    return "";
  }
  const headers = parseHeaderText(payload.headers || payload.header || "");
  const body = typeof payload.body === "string" ? payload.body : "";
  const useGet = cleanText(payload.get) === "1" || body.trim() === "";
  let raw = "";
  try {
    raw = requestText(!useGet, target, useGet ? "" : body, headers);
  } catch (error) {
    return "";
  }
  if (raw === "" || (raw[0] !== "{" && raw[0] !== "[")) {
    return "";
  }
  let obj;
  try {
    obj = JSON.parse(host.preserveIntegers(raw));
  } catch (error) {
    return "";
  }
  if (!obj || typeof obj !== "object") {
    return "";
  }
  const urlField = cleanText(obj.url);
  if (!looksPlayable(urlField) && typeof obj.data === "string" && obj.errcode !== undefined) {
    return decodeMadou(def, token, target, obj);
  }
  return pickPlayUrl(obj, 0);
}

function parseTokenLine(playerId, token) {
  const def = parserDefs[playerId];
  if (!def) {
    throw new Error("牛牛视频暂不支持该播放线路");
  }
  const relative = def.path + token;
  let firstText = "";
  try {
    firstText = requestText(false, def.base + relative, "", { "User-Agent": "Mozilla/5.0" });
  } catch (error) {
    throw new Error("牛牛视频解析线路请求失败");
  }
  const raw = firstText.trim();
  if (raw === "") {
    throw new Error("牛牛视频解析线路返回空数据");
  }
  let text = raw;
  if (raw[0] !== "{" && raw[0] !== "[") {
    const keyText = relative.slice(0, 16).padEnd(16, "0");
    let ciphertext;
    try {
      ciphertext = host.base64Decode(raw);
    } catch (error) {
      throw new Error("牛牛视频解析线路返回了无法识别的内容");
    }
    text = decodeEcb(keyText, ciphertext);
  }
  let payload;
  try {
    payload = JSON.parse(host.preserveIntegers(text));
  } catch (error) {
    throw new Error("牛牛视频解析线路返回内容无法解析");
  }
  if (!payload || typeof payload !== "object") {
    throw new Error("牛牛视频解析线路返回内容无效");
  }
  const code = cleanText(payload.code);
  if (code !== "200") {
    throw new Error("牛牛视频解析线路返回：" + (cleanText(payload.msg) || "解析未完成"));
  }
  const payloadType = cleanText(payload.type).toLowerCase();
  const keyMp4 = payloadType === "keymp4";
  let address = cleanText(payload.url);
  let headers = parseHeaderText(payload.headers || payload.header || "");
  if (!keyMp4 && !looksPlayable(address) && /^https?:\/\//i.test(address)) {
    const second = fetchSecondPlayUrl(def, token, payload);
    if (second !== "") {
      address = second;
      headers = {};
    } else {
      throw new Error("牛牛视频解析线路未返回可播放地址");
    }
  }
  if (!/^https?:\/\//i.test(address)) {
    throw new Error("牛牛视频解析线路未返回有效播放地址");
  }
  const result = {
    url: address,
    referer: headers.referer || "",
    userAgent: headers["user-agent"] || "",
  };
  if (keyMp4) {
    const keyText = cleanText(payload.key);
    if (!/^(?:[0-9a-fA-F]{32}|[0-9a-fA-F]{48}|[0-9a-fA-F]{64})$/.test(keyText)) {
      throw new Error("牛牛视频短剧密钥无效");
    }
    result.cencKey = host.base64Encode(host.hexDecode(keyText));
  }
  return result;
}

function allLines(data) {
  const lines = [];
  for (const source of Array.isArray(data.sources) ? data.sources : []) {
    if (!source || typeof source !== "object") {
      continue;
    }
    const episodes = [];
    for (const episode of Array.isArray(source.episodes) ? source.episodes : []) {
      if (episode && typeof episode === "object" && typeof episode.url === "string" && episode.url.trim() !== "") {
        episodes.push(episode);
      }
    }
    if (episodes.length === 0) {
      continue;
    }
    const playerId = cleanText(source.player_id);
    lines.push({
      playerId: playerId,
      name: lineNames[playerId] || playerId,
      direct: /^https?:\/\//i.test(episodes[0].url.trim()),
      supported: /^https?:\/\//i.test(episodes[0].url.trim()) || parserDefs[playerId] !== undefined,
      episodes: episodes,
    });
  }
  return lines;
}

function playableLines(data) {
  const lines = allLines(data);
  const direct = lines.filter((line) => line.direct);
  if (direct.length > 0) {
    return direct;
  }
  return lines.filter((line) => line.supported);
}

function preferHealthyMedia(media) {
  const registered = registerProbeHosts(media);
  for (let index = 0; index < media.length && index < 8; index++) {
    const entry = media[index];
    if (directLineAvailable(entry, registered)) {
      if (index === 0) {
        return media;
      }
      const ordered = [entry].concat(media.filter((item, position) => position !== index));
      return ordered;
    }
  }
  return media;
}

function chooseLine(lines) {
  let chosen = lines[0];
  for (const line of lines) {
    if (line.episodes.length > chosen.episodes.length) {
      chosen = line;
    }
  }
  return chosen;
}

function chapterTitle(episode, index) {
  const title = cleanText(episode && episode.name);
  return title === "" ? "第" + index + "集" : title;
}

function hexText(text) {
  return host.hexEncode(host.utf8Encode(text));
}

function coverRuleOf(address) {
  let parsed;
  try {
    parsed = host.parseUrl(address);
  } catch (error) {
    return null;
  }
  const hostname = cleanText(parsed.hostname).toLowerCase();
  for (const rule of coverRules) {
    if (hostname === rule.marker.toLowerCase()) {
      return rule;
    }
    try {
      if (hostname === host.parseUrl(rule.origin).hostname.toLowerCase()) {
        return rule;
      }
    } catch (error) {
      // 忽略无效规则地址
    }
  }
  return null;
}

function coverAddress(drama, sourceId) {
  const address = cleanText(drama && drama.cover);
  if (!/^https?:\/\//i.test(address)) {
    return address;
  }
  const rule = coverRuleOf(address);
  if (rule === null) {
    return address;
  }
  let parsed;
  try {
    parsed = host.parseUrl(address);
  } catch (error) {
    return address;
  }
  if (rule.origin && parsed.hostname.toLowerCase() !== host.parseUrl(rule.origin).hostname.toLowerCase()) {
    return rule.origin + (parsed.path || "") + (parsed.query ? "?" + parsed.query : "");
  }
  return address;
}

function coverDecrypt(address) {
  const text = cleanText(address);
  if (!/^https?:\/\//i.test(text)) {
    return null;
  }
  const rule = coverRuleOf(text);
  if (rule === null) {
    return null;
  }
  if (rule.mode === "aes_raw") {
    if (!rule.key || !rule.iv) {
      return null;
    }
    return { type: "aes-cbc", key: hexText(rule.key), iv: hexText(rule.iv), padding: "pkcs7" };
  }
  if (rule.mode === "xor_100") {
    if (!rule.key) {
      return null;
    }
    return { type: "xor", key: hexText(rule.key), limit: 100 };
  }
  if (rule.mode === "aes_filename_md5") {
    let parsed;
    try {
      parsed = host.parseUrl(text);
    } catch (error) {
      return null;
    }
    let filename = (parsed.path || "").slice((parsed.path || "").lastIndexOf("/") + 1);
    const dot = filename.lastIndexOf(".");
    if (dot >= 0) {
      filename = filename.slice(0, dot);
    }
    if (filename === "") {
      return null;
    }
    const digest = host.hexEncode(host.md5(host.utf8Encode(filename)));
    return { type: "aes-cbc", key: digest, iv: digest, padding: "pkcs7" };
  }
  return null;
}

module.exports = {
  validCategory,

  categories() {
    return categoryDefs.map((entry) => ({
      id: tagPrefix + entry.name,
      name: entry.name,
    }));
  },

  catalogPage(page, category) {
    const pageNumber = pageOf(page);
    const raw = category === undefined || category === null ? "" : String(category);
    if (!validCategory(raw)) {
      throw new Error("牛牛视频没有分类 " + raw);
    }
    return listPage(pageNumber, raw === "" ? "" : typeIdOf(raw), "");
  },

  search(page, query, category) {
    const pageNumber = pageOf(page);
    const keyword = cleanText(query);
    if (keyword === "") {
      return { items: [], hasMore: false };
    }
    const raw = category === undefined || category === null ? "" : String(category);
    if (!validCategory(raw)) {
      throw new Error("牛牛视频没有搜索分类 " + raw);
    }
    return listPage(pageNumber, raw === "" ? "" : typeIdOf(raw), keyword);
  },

  detail(sourceId) {
    const id = String(sourceId === undefined || sourceId === null ? "" : sourceId).trim();
    if (!/^\d+$/.test(id)) {
      throw new Error("牛牛视频视频 ID 无效");
    }
    const data = detailData(id);
    const drama = dramaOf(data, categoryNameOf(data.type_id));
    if (drama === null) {
      throw new Error("牛牛视频视频资料不完整");
    }
    const lines = playableLines(data);
    if (lines.length === 0) {
      throw new Error("牛牛视频该视频暂无可播放线路");
    }
    const chosen = chooseLine(lines);
    const chapters = [];
    for (let index = 0; index < chosen.episodes.length; index++) {
      const episode = chosen.episodes[index];
      const title = chapterTitle(episode, index + 1);
      const match = title.match(/第\s*(\d+)\s*集/);
      const number = match ? parseInt(match[1], 10) : index + 1;
      chapters.push({
        id: host.chapterId(id, String(index + 1)),
        source: host.source,
        title: title,
        currentEpisode: number,
      });
    }
    drama.totalEpisode = chapters.length;
    return { drama: drama, chapters: chapters };
  },

  resolveMedia(task) {
    const dramaId = cleanText(task && task.dramaId);
    const separator = dramaId.indexOf(":");
    const sourceId = separator < 0 ? "" : dramaId.slice(separator + 1).trim();
    const chapter = task && task.chapter ? task.chapter : null;
    const prefix = host.chapterId(sourceId, "");
    if (
      separator < 0 ||
      dramaId.slice(0, separator).trim().toLowerCase() !== host.source ||
      !/^\d+$/.test(sourceId) ||
      !chapter ||
      typeof chapter.id !== "string" ||
      !chapter.id.startsWith(prefix)
    ) {
      throw new Error("牛牛视频播放信息无效，请刷新详情");
    }
    const key = chapter.id.slice(prefix.length);
    const index = parsePositiveInt(key, 0);
    if (index < 1) {
      throw new Error("牛牛视频播放分集无效");
    }
    const data = detailData(sourceId);
    const lines = playableLines(data);
    const media = [];
    const seen = [];
    let lastError = null;
    for (const line of lines) {
      const episode = line.episodes[index - 1];
      if (!episode) {
        continue;
      }
      let entry = null;
      if (line.direct) {
        entry = { url: episode.url.trim(), referer: "", credentials: null };
      } else {
        try {
          const parsed = parseTokenLine(line.playerId, episode.url.trim());
          const credentials = {};
          if (parsed.referer !== "") {
            credentials.referer = parsed.referer;
          }
          if (parsed.userAgent !== "") {
            credentials.userAgent = parsed.userAgent;
          }
          entry = { url: parsed.url, referer: parsed.referer, credentials: Object.keys(credentials).length > 0 ? credentials : null };
          if (parsed.cencKey) {
            entry.cencKey = parsed.cencKey;
          }
        } catch (error) {
          lastError = error;
        }
      }
      if (entry === null || !/^https?:\/\//i.test(entry.url) || seen.includes(entry.url)) {
        continue;
      }
      seen.push(entry.url);
      const item = { url: entry.url, referer: entry.referer };
      if (entry.credentials !== null) {
        item.credentials = entry.credentials;
      }
      if (entry.cencKey) {
        item.cencKey = entry.cencKey;
      }
      media.push(item);
    }
    if (media.length === 0) {
      if (lastError !== null && lastError.message) {
        throw new Error(lastError.message);
      }
      throw new Error("牛牛视频该集暂无可播放线路，请刷新详情");
    }
    const ordered = preferHealthyMedia(media);
    return Object.assign({}, ordered[0], { variants: ordered });
  },

  coverAddress: coverAddress,

  coverDecrypt: coverDecrypt,
};
