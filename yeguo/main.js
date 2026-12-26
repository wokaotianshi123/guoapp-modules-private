const baseUrl = "https://attract.zqpjyyqv.cc";
const transitUrl = "https://ygdj39.com"; // 2026-12-22 线路后缀轮换 qzbidsdw.cc→hiulzpzk.cc（同 1.8.6 修直连），gtlazhgs.cc 后备；1.8.8 修直连版 api2+coverDecrypt 不变
const backupSites = ["https://779aa4.hiulzpzk.cc", "https://65aa50.hiulzpzk.cc", "https://15d782.hiulzpzk.cc", "https://71f7e2.hiulzpzk.cc", "https://7a7de9.hiulzpzk.cc", "https://654c68.hiulzpzk.cc", "https://779aa4.qzbidsdw.cc", "https://65aa50.qzbidsdw.cc", "https://15d782.qzbidsdw.cc", "https://71f7e2.qzbidsdw.cc", "https://7a7de9.qzbidsdw.cc", "https://654c68.qzbidsdw.cc", "https://123.gtlazhgs.cc", "https://6917.gtlazhgs.cc", "https://779aa4.jihhwozu.cc", "https://65aa50.jihhwozu.cc", "https://15d782.jihhwozu.cc", "https://71f7e2.qhemhxzm.cc", "https://7a7de9.qhemhxzm.cc", "https://654c68.qhemhxzm.cc", "https://3bcf30.jledfrav.cc", "https://7c8e72.jledfrav.cc", "https://752d9a.jledfrav.cc", "https://c0c6b0.sazilvyz.cc", "https://51aaac.sazilvyz.cc", "https://11719f.sazilvyz.cc", "https://5be356.jledfrav.cc", "https://ce71bb.jledfrav.cc", "https://d168be.jledfrav.cc", "https://63cf6f.sazilvyz.cc", "https://df0a7e.sazilvyz.cc", "https://faa09b.sazilvyz.cc", "https://0fb40b.zdqswtdh.cc", "https://16e374.zdqswtdh.cc", "https://be6a09.zdqswtdh.cc", "https://a68b0e.zdqswtdh.cc", "https://e6f62c.gfuheazt.cc", "https://ac46fe.gfuheazt.cc", "https://7dedb4.gfuheazt.cc", "https://db8553.gfuheazt.cc", "https://3b38e7.gfuheazt.cc", "https://462fad.gfuheazt.cc", "https://fa8a89.gfuheazt.cc", "https://e68330.gfuheazt.cc", "https://bcb125.gfuheazt.cc", "https://cee18a.gfuheazt.cc", "https://63b8a6.gfuheazt.cc", "https://0fec10.gfuheazt.cc", "https://62cbce.tgmzhrezy.cc", "https://089644.tgmzhrezy.cc", "https://81c901.tgmzhrezy.cc", "https://cb0fcc.zqpjyyqv.cc", "https://62a110.zqpjyyqv.cc", "https://00af22.zqpjyyqv.cc", "https://1d449b.gfbyhxcr.cc", "https://caa9b8.gfbyhxcr.cc", "https://409ed6.gfbyhxcr.cc", "https://attract.qktdibqh.cc"];
const aliases = ["yeguo", "hiulzpzk.cc", "fdeizvfw.cc", "cghhqca.cc", "qzbidsdw.cc", "gtlazhgs.cc", "ygdj39.com", "www.ygdj39.com", "ygdj38.com", "www.ygdj38.com", "jihhwozu.cc", "qhemhxzm.cc", "ygdj37.com", "www.ygdj37.com", "ygdj36.com", "www.ygdj36.com", "jledfrav.cc", "sazilvyz.cc", "zdqswtdh.cc", "ygdj7.com", "www.ygdj7.com", "ygdj15.com", "www.ygdj15.com", "ygdj35.com", "www.ygdj35.com", "ygdj34.com", "www.ygdj34.com", "attract.zqpjyyqv.cc", "db8553.gfuheazt.cc", "3b38e7.gfuheazt.cc", "462fad.gfuheazt.cc", "fa8a89.gfuheazt.cc", "e68330.gfuheazt.cc", "bcb125.gfuheazt.cc", "cee18a.gfuheazt.cc", "63b8a6.gfuheazt.cc", "0fec10.gfuheazt.cc", "attract.qktdibqh.cc", "7cd39b.qktdibqh.cc", "attract.qpvqrlnn.cc", "yeguodj.com", "www.yeguodj.com"];
// 站点 2026-12-09 前又换域：*.qktdibqh.cc / *.jsohgido.cc / *.qpvqrlnn.cc 全部 301 到 *.zqpjyyqv.cc，
// 永久域中转页（ygdj15.com）新发线路落在 zqpjyyqv.cc / gfbyhxcr.cc / wgrzieey.cc。
// 2026-12-10 新增中转页 ygdj34.com，新发线路多出 tgmzhrezy.cc 后缀。
// 2026-12-11 ygdj34.com 新发正式线路换到 gfuheazt.cc 后缀（lineAry 三条），tgmzhrezy.cc 退到 backupLine。
// 2026-12-11 22:08 ygdj34.com 又换发三条：db8553/3b38e7/462fad.gfuheazt.cc；16:05 的 fa8a89/e68330/bcb125 仍活，六条一并置于 backupSites 前部。
// 2026-12-12 正式线路换到 zdqswtdh.cc 后缀（lineAry 主机名每次刷新都不同），backupLine 为 gfuheazt.cc 新主机。
// 同日修复广告链投毒：永久域首页「最新地址（国内能看）」链到 91porn 入口页，旧逻辑把「最新地址」
// 后面的链接无过滤当最高优先级中转页，再从垃圾页里捞外链逐个探活，冷启动卡死。1.7.0 起所有
// 中转候选一律过 looksTransit 过滤；中转页无 lineAry 类数组时，只从带野果/ygdj 标记的页面捞线路。
// 2026-12-15 正式线路换到 jledfrav.cc、备用 sazilvyz.cc（各三条），写进内置表省冷启动发现。
// 2026-12-15 晚 ygdj35 最新35线路：后缀不变，主机换新 3bcf30/7c8e72/752d9a.jledfrav.cc + c0c6b0/51aaac/11719f.sazilvyz.cc，置 backupSites 前部，旧主机保留其后。
// 白名单必须带新后缀，否则重定向后的请求被宿主拦下，线路发现只能退到已失效的死域。
const activeSuffixes = [".hiulzpzk.cc", ".fdeizvfw.cc", ".cghhqca.cc", ".qzbidsdw.cc", ".gtlazhgs.cc", ".jihhwozu.cc", ".qhemhxzm.cc", ".jledfrav.cc", ".sazilvyz.cc", ".zdqswtdh.cc", ".gfuheazt.cc", ".tgmzhrezy.cc", ".zqpjyyqv.cc", ".gfbyhxcr.cc", ".rqhfyrhu.cc", ".wgrzieey.cc", ".qktdibqh.cc", ".jsohgido.cc", ".ukbitjmg.cc", ".wgssxzmb.cc", ".buxefaex.cc", ".fzchosdi.cc", ".lwblvxvy.cc", ".vgbyziuz.cc", ".ucqmdens.cc", ".inwjhpwd.cc", ".ocdjlxow.cc", ".shuifeng.cc", ".ovnsxqqi.cc", ".qpvqrlnn.cc"];
const userAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.6 Mobile/15E148 Safari/604.1";
const filterFields = ["theme", "setting", "background", "time"];
const accessTtlMs = 6 * 60 * 60 * 1000;
// 1.8.1 取消自动优选最快线路（HEAD 测速排序/心跳探活/定时同步拜访永久域全删）：
// 单线路复用（凭据 6 小时内直接用，不探活），请求失败才自动切换其他线路。
// 详情缓存 15 分钟：详情接口服务器慢（6-8 秒），同剧重复打开秒开；过期自动重拉。
const detailCacheMs = 15 * 60 * 1000;
const channel = "野果";
const decodeFailure = "野果接口响应校验或解码失败";

const numericIdPattern = /^[1-9][0-9]{0,17}$/;
const moduleImportPattern = /import\s*\{([^{};]+)\}\s*from\s*["'`]([^"'`]+)["'`]/g;
const scriptBaseCallPattern = /baseURL:([a-zA-Z_$][a-zA-Z0-9_$]*)\([a-zA-Z_$]?[a-zA-Z0-9_$]*\)/g;
const publicFieldPattern = /\b(version|mode|padding|key|iv|sign_key)\s*:\s*(?:[a-zA-Z_$][a-zA-Z0-9_$]*\(\s*)?["'`]([^"'`\\\r\n]{1,512})["'`]/g;
const transitBase64Pattern = /Base64\.decode\(["']([A-Za-z0-9+/=]{128,})["']\)/g;
const transitSuffixPattern = /\+\s*["']\.([a-z0-9-]+(?:\.[a-z0-9-]+)+)["']/gi;
const transitWordsPattern = /\bwords\s*=\s*["']([^"']+)["']\s*\.split\(["'],["']\)/;
const transitLiteralPattern = /https?:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+\/?/g;
const transitHostLabel = /^[a-z0-9][a-z0-9-]{0,62}$/;

function truncate(text, limit) {
  const trimmed = text.trim();
  const characters = Array.from(trimmed);
  return characters.length <= limit ? trimmed : characters.slice(0, limit).join("") + "...";
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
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
  const valid = /^[+-]?\d+$/.test(text);
  const number = valid ? parseInt(text, 10) : 0;
  return { value: number, valid: valid && number >= 0 && number <= maximum };
}

function firstPresent(values, ...keys) {
  for (const key of keys) {
    const value = values[key];
    if (value !== undefined && value !== null && nativeText(value) !== "") {
      return value;
    }
  }
  return null;
}

function flagOf(value) {
  if (typeof value === "boolean") {
    return { value, known: true };
  }
  const text = nativeText(value);
  if (text === "0" || text === "false") {
    return { value: false, known: true };
  }
  if (text === "1" || text === "true") {
    return { value: true, known: true };
  }
  return { value: false, known: false };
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

function cleanText(text) {
  text = text.replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ");
  return htmlUnescape(text).replace(/[\t\n\f\r ]+/g, " ").trim();
}

function normalizeViews(text) {
  text = text.trim();
  if (text === "") {
    return "";
  }
  if (text.includes("次播放")) {
    return text;
  }
  if (/[w万]/.test(text.toLowerCase())) {
    return text + "次播放";
  }
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(text)) {
    return text;
  }
  const number = Number(text);
  return number <= 0 ? "" : String(number) + "次播放";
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

function origin(parsed) {
  const scheme = parsed.scheme.toLowerCase();
  let address = parsed.host.toLowerCase();
  if ((scheme === "https" && parsed.port === "443") || (scheme === "http" && parsed.port === "80")) {
    address = address.slice(0, address.length - parsed.port.length - 1);
  }
  return scheme + "://" + address;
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

function quoteMeta(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function allMatches(pattern, text, limit) {
  const found = [];
  pattern.lastIndex = 0;
  let match;
  while (found.length < limit && (match = pattern.exec(text)) !== null) {
    found.push(match);
    if (match[0] === "") {
      pattern.lastIndex++;
    }
  }
  return found;
}

function joinedError(message, cause) {
  return new Error(cause ? message + "\n" + cause.message : message);
}

function htmlNodes(root, match) {
  const found = [];
  const pending = [root];
  while (pending.length > 0) {
    const node = pending.pop();
    if (match(node)) {
      found.push(node);
    }
    const children = node.children || [];
    for (let index = children.length - 1; index >= 0; index--) {
      pending.push(children[index]);
    }
  }
  return found;
}

function htmlAttr(node, name) {
  return node && node.attrs && typeof node.attrs[name] === "string" ? node.attrs[name] : "";
}

function validCategory(category) {
  const separator = category.indexOf(":");
  if (separator < 0 || !numericIdPattern.test(category.slice(separator + 1))) {
    return false;
  }
  return filterFields.includes(category.slice(0, separator));
}

function knownHost(hostname) {
  hostname = hostname.toLowerCase();
  return aliases.includes(hostname) || activeSuffixes.some((suffix) => hostname.endsWith(suffix));
}

function validSite(raw) {
  const address = parseAddress(String(raw).trim());
  if (!address || !httpAddress(raw) || address.userInfo || address.query !== "" || address.fragment !== "" || address.host === "") {
    return "";
  }
  if (!knownHost(address.hostname) || address.path.replace(/\/+$/, "") !== "") {
    return "";
  }
  return address.scheme + "://" + address.host;
}

function activeSite(raw) {
  const address = parseAddress(raw);
  if (!address) {
    return false;
  }
  const hostname = address.hostname.toLowerCase();
  return aliases.includes(hostname) || activeSuffixes.some((suffix) => hostname.endsWith(suffix));
}

// 中转页刚公布、还没写进 activeSuffixes 的新后缀候选：只放行线路形态，
// 后面仍要过接口配置提取 + contentOptions 验签，通不过不会被当成线路用。
function candidateSite(raw) {
  const text = String(raw || "").trim();
  const address = parseAddress(text);
  if (!address || !httpAddress(text) || address.userInfo || address.query !== "" || address.fragment !== "" || address.host === "") {
    return "";
  }
  if (address.path.replace(/\/+$/, "") !== "") {
    return "";
  }
  const hostname = address.hostname.toLowerCase();
  const labels = hostname.split(".");
  const allowedTlds = ["cc", "com", "net", "cn", "top", "vip", "xyz", "icu", "online", "site", "club", "tv", "io", "org", "me", "ai", "lol", "live", "store", "app", "pro", "fun", "best", "world", "life", "ink", "run", "link", "today"];
  const skipHosts = ["localhost", "google.com", "gstatic.com", "googletagmanager.com", "googleapis.com", "jsdelivr.net", "unpkg.com", "telegram.org", "t.me", "twitter.com", "x.com", "facebook.com", "qq.com", "weixin.qq.com", "apple.com", "microsoft.com", "schema.org"];
  if (labels.length < 2 || hostname.length > 80 || !allowedTlds.includes(labels[labels.length - 1])) {
    return "";
  }
  if (!labels.every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) {
    return "";
  }
  if (hostname === "yeguodj.com" || hostname.endsWith(".yeguodj.com") || /^ygdj[0-9]*\.com$/.test(hostname)) {
    return "";
  }
  if (skipHosts.some((value) => hostname === value || hostname.endsWith("." + value))) {
    return "";
  }
  return address.scheme + "://" + address.host;
}

function transitDecodedText(body) {
  const parts = [body];
  for (const match of allMatches(transitBase64Pattern, body, 4)) {
    try {
      parts.push(host.utf8Decode(host.base64Decode(match[1])));
    } catch (error) {
      continue;
    }
  }
  return parts.join("\n");
}

function transitSeedWords(text) {
  const words = [];
  const add = (word) => {
    word = word.trim().toLowerCase();
    if (transitHostLabel.test(word) && !words.includes(word) && words.length < 4) {
      words.push(word);
    }
  };
  const all = [];
  const match = text.match(transitWordsPattern);
  if (match) {
    if (match[1].length > 20000) {
      return ["analyze"];
    }
    for (const word of match[1].split(",")) {
      const cleaned = word.trim().toLowerCase();
      if (transitHostLabel.test(cleaned)) {
        all.push(cleaned);
      }
    }
  }
  for (const preferred of ["analyze", "ability", "abandon"]) {
    if (all.length === 0 || all.includes(preferred)) {
      add(preferred);
    }
  }
  for (const word of all) {
    add(word);
  }
  return words.length === 0 ? ["analyze"] : words;
}

function transitSites(body) {
  const text = transitDecodedText(body);
  const sites = [];
  const add = (site, allowUnknown) => {
    site = allowUnknown ? candidateSite(site) : validSite(site);
    if (site !== "" && site !== transitUrl && !sites.includes(site)) {
      sites.push(site);
    }
  };
  // 线路数组是中转页正式公布的名单，新后缀也收；页面里的普通外链不收，避免广告误判。
  try {
    for (const site of probeLines(text, true)) {
      add(site, true);
    }
  } catch (error) {}
  for (const match of allMatches(transitLiteralPattern, text, 32)) {
    const parsed = parseAddress(match[0]);
    if (parsed && activeSuffixes.some((suffix) => parsed.hostname.toLowerCase().endsWith(suffix))) {
      add(match[0]);
    }
  }
  const words = transitSeedWords(text);
  for (const match of allMatches(transitSuffixPattern, text, 8)) {
    const suffix = match[1].toLowerCase().replace(/^\.+|\.+$/g, "");
    if (suffix === "") {
      continue;
    }
    for (const word of words) {
      add("https://" + word + "." + suffix, true);
    }
  }
  // 中转页以后若改线路数组名，严格提取会漏；最后再从正文 URL/裸域名补候选。
  // 排在正式线路数组后面，且仍要过接口验签，广告/App 域名通不过不会被采用。
  if (sites.length > 0) return sites;
  let genericAdded = 0;
  const genericPatterns = [
    /https?:\\?\/\\?\/[a-z0-9][a-z0-9.-]{2,80}\.[a-z]{2,24}/gi,
    /\b[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+){2,}\b/gi
  ];
  for (const pattern of genericPatterns) {
    for (const match of allMatches(pattern, text, 48)) {
      const before = sites.length;
      const raw = match[0].replace(/\\\//g, "/");
      add(/^https?:\/\//i.test(raw) ? raw : "https://" + raw, true);
      if (sites.length > before) {
        genericAdded++;
        if (genericAdded >= 6) return sites;
      }
    }
  }
  return sites;
}

function discoverTransitSites() {
  const pages = [];
  const addPage = (site) => {
    const value = String(site || "").replace(/\/+$/, "");
    if (value && !pages.includes(value)) pages.push(value);
  };
  addPage(transitUrl);
  try {
    for (const site of probeTransitRead()) addPage(site);
  } catch (error) {}
  try {
    for (const site of probeTransitSeeds) addPage(site);
  } catch (error) {}
  const sites = [];
  let fetched = 0;
  for (const page of pages) {
    if (fetched >= 5 || sites.length >= 6) break;
    try {
      const found = transitSites(host.fetchText({ url: page + "/", referer: page + "/", noCache: true }).body);
      fetched++;
      for (const site of found) {
        if (!sites.includes(site)) sites.push(site);
      }
    } catch (error) {
      fetched++;
    }
  }
  return sites;
}

function validApiBase(base) {
  const address = parseAddress(base);
  if (!address || !httpAddress(base) || address.userInfo || address.query !== "" || address.fragment !== "") {
    return { base: "", error: new Error("野果页面未提供有效的接口入口") };
  }
  return { base: base.replace(/\/+$/, ""), error: null };
}

function scriptText(node) {
  const first = (node.children || [])[0];
  return first ? first.text || "" : null;
}

function documentApiBase(document) {
  let base = "";
  for (const node of htmlNodes(document, (node) => node.tag === "script" && htmlAttr(node, "id") === "__NUXT_DATA__")) {
    const text = scriptText(node);
    if (text === null) {
      continue;
    }
    let table;
    try {
      table = JSON.parse(text);
    } catch (error) {
      continue;
    }
    if (!Array.isArray(table) || table.length > 100000) {
      continue;
    }
    for (const entry of table) {
      if (!isRecord(entry) || !Object.prototype.hasOwnProperty.call(entry, "apiBaseURL")) {
        continue;
      }
      const reference = entry.apiBaseURL;
      if (Number.isInteger(reference) && reference >= 0 && reference < table.length && typeof table[reference] === "string") {
        base = table[reference];
      }
      if (base !== "") {
        break;
      }
    }
  }
  return validApiBase(base);
}

function scriptApiBase(script, siteOrigin) {
  for (const call of allMatches(scriptBaseCallPattern, script, 16)) {
    const definition = "(?:^|[^a-zA-Z0-9_$.])" + quoteMeta(call[1]) + "=";
    const literal = script.match(new RegExp(definition + "\\(\\)=>[\"'`](https?://[^\"'`\\s]{1,512})[\"'`]"));
    if (literal) {
      const checked = validApiBase(literal[1]);
      if (checked.error === null) {
        return checked.base;
      }
    }
    if (siteOrigin === "") {
      continue;
    }
    const sameOrigin = script.match(new RegExp(definition + "\\([^()]{0,40}\\)=>\\{[\\s\\S]{0,400}?origin:([a-zA-Z_$][a-zA-Z0-9_$]*)[\\s\\S]{0,400}?`\\$\\{([a-zA-Z_$][a-zA-Z0-9_$]*)\\}/api\\.php`"));
    if (sameOrigin && sameOrigin[1] === sameOrigin[2]) {
      const checked = validApiBase(siteOrigin + "/api.php");
      if (checked.error === null) {
        return checked.base;
      }
    }
  }
  return "";
}

function scriptUrl(base, reference) {
  const page = parseAddress(base);
  if (!page) {
    return "";
  }
  let resolved;
  try {
    resolved = host.resolveUrl(base, reference);
  } catch (error) {
    return "";
  }
  const address = parseAddress(resolved);
  if (!address || address.userInfo || origin(address) !== origin(page) || !address.path.startsWith("/_nuxt/") || !address.path.endsWith(".js")) {
    return "";
  }
  const cut = resolved.indexOf("#");
  return cut < 0 ? resolved : resolved.slice(0, cut);
}

function publicBytes(value) {
  if (!value.includes("_")) {
    return host.utf8Encode(value);
  }
  const decoded = [];
  for (const part of value.split("_")) {
    if (!/^\d+$/.test(part) || parseInt(part, 10) > 255) {
      return null;
    }
    decoded.push(parseInt(part, 10));
  }
  return new Uint8Array(decoded);
}

function publicConfiguration(script) {
  const fields = {};
  for (const match of allMatches(publicFieldPattern, script, 32)) {
    fields[match[1]] = match[2];
  }
  if (fields.version !== "v0" || fields.mode !== "CBC" || fields.padding !== "Pkcs7") {
    return null;
  }
  const key = publicBytes(fields.key || "");
  const iv = publicBytes(fields.iv || "");
  const signKey = publicBytes(fields.sign_key || "");
  if (key === null || iv === null || signKey === null || ![16, 24, 32].includes(key.length) || iv.length !== 16 || signKey.length === 0 || signKey.length > 128) {
    return null;
  }
  return { key: host.hexEncode(key), iv: host.hexEncode(iv), signKey: host.hexEncode(signKey) };
}

function fetchDocument(site, timeoutMs) {
  const response = timeoutMs
    ? host.fetch({ method: "GET", url: site + "/", headers: { "User-Agent": userAgent, Referer: site + "/" }, limit: 4 << 20, timeoutMs, direct: true, followRedirects: true })
    : host.fetchText({ url: site + "/", referer: site + "/" });
  const body = response.body || "";
  if (body.length > 4 << 20) {
    throw new Error("站源页面过大");
  }
  return { document: host.parseHtml(body), pageUrl: response.url || site + "/" };
}

function discoverConfigurationAt(site, timeoutMs) {
  const { document, pageUrl } = fetchDocument(site, timeoutMs);
  const documentBase = documentApiBase(document);
  let apiBase = documentBase.base;
  const page = parseAddress(pageUrl);
  const siteOrigin = page ? origin(page) : "";
  let entry = "";
  for (const script of htmlNodes(document, (node) => node.tag === "script" && htmlAttr(node, "type") === "module")) {
    entry = scriptUrl(pageUrl, htmlAttr(script, "src"));
    if (entry !== "") {
      break;
    }
  }
  if (entry === "") {
    throw new Error("野果页面未提供接口配置脚本");
  }
  const entryBody = host.fetchText({ url: entry, referer: pageUrl }).body;
  if (apiBase === "") {
    apiBase = scriptApiBase(entryBody, siteOrigin);
  }
  const imports = allMatches(moduleImportPattern, entryBody, 64)
    .map((match, index) => ({ match, index }))
    .sort((left, right) => (left.match[1].includes(",") ? 1 : 0) - (right.match[1].includes(",") ? 1 : 0) || left.index - right.index)
    .map((entry) => entry.match);
  const seen = new Set();
  let lastError = null;
  let access = null;
  for (const imported of imports) {
    if (access !== null && apiBase !== "") {
      break;
    }
    if (imported[1].length > 2400) {
      continue;
    }
    const address = scriptUrl(entry, imported[2]);
    if (address === "" || seen.has(address)) {
      continue;
    }
    if (seen.size >= 20) {
      break;
    }
    seen.add(address);
    let body;
    try {
      body = host.fetchText({ url: address, referer: pageUrl }).body;
    } catch (error) {
      lastError = error;
      if (error.backoff) {
        throw error;
      }
      continue;
    }
    if (apiBase === "") {
      apiBase = scriptApiBase(body, siteOrigin);
    }
    if (access === null) {
      access = publicConfiguration(body);
    }
  }
  if (access === null) {
    throw joinedError("野果接口配置已变化，暂时无法解码，请稍后重试", lastError);
  }
  if (apiBase === "") {
    throw documentBase.error;
  }
  access.base = apiBase;
  access.site = site;
  access.identifier = host.hexEncode(host.randomBytes(16));
  return access;
}

function discoverConfiguration(excludeSites) {
  const excluded = Array.isArray(excludeSites) ? excludeSites : [];
  const seen = {};
  let lastError = null;
  const attempt = (site, allowUnknown) => {
    site = allowUnknown ? candidateSite(site) : validSite(site);
    if (site === "" || (!allowUnknown && !activeSite(site)) || seen[site] || excluded.includes(site)) {
      return null;
    }
    seen[site] = true;
    try {
      const access = discoverConfigurationAt(site);
      // 兜底路径和主探针一样验签：新后缀候选通不过分类接口就不采用，继续下一条。
      if (!probeVerify(access)) {
        lastError = new Error("野果候选线路接口验证失败");
        return null;
      }
      return access;
    } catch (error) {
      lastError = error;
      return null;
    }
  };
  let access = attempt(baseUrl, false);
  if (access) return access;
  // 中转页刚公布的线路优先于内置旧备用线，新后缀不用排在旧线后面等。
  for (const site of discoverTransitSites()) {
    access = attempt(site, true);
    if (access) return access;
  }
  for (const site of backupSites) {
    access = attempt(site, false);
    if (access) return access;
  }
  throw joinedError("野果线路暂不可用，请稍后重试", lastError);
}

// ===== 探针：线路 / 网址变动自动更新 =====
// 只负责「找当前最新可用线路」：官方永久地址 → 中转跳转页 → 发布页下发的线路数组 → 逐个验活。
// 解码、解析、分集、播放的原有逻辑一行不动。
const probeHome = "https://yeguodj.com";
const probeHomeMirror = "https://www.yeguodj.com";
const probeTransitSeeds = ["https://ygdj39.com", "https://ygdj38.com", "https://ygdj37.com", "https://ygdj36.com", "https://ygdj35.com", "https://ygdj34.com", "https://ygdj33.com", "https://ygdj15.com", "https://ygdj32.com", "https://ygdj7.com"];
const probePoolKey = "line-pool-v107";
const probeBeatKey = "line-beat-v107";
const probeTransitKey = "line-transit-v107";
const probeSyncKey = "line-sync-v108";
const probeReportKey = "line-report-v108";
const probeBadKey = "line-bad-v108";
const probeHomeTimeoutMs = 5000;
const probeTimeoutMs = 8000;
const probeBudgetMs = 26000;
const probeMaxSites = 10;
const probeSkipHosts = ["localhost", "google.com", "gstatic.com", "googletagmanager.com", "googleapis.com", "jsdelivr.net", "unpkg.com", "telegram.org", "t.me", "twitter.com", "x.com", "facebook.com", "qq.com", "weixin.qq.com", "apple.com", "microsoft.com"];
const probeLineKeyPattern = /\b(lineAry|backupLine|lineList|lineArr|siteList|domainList|domains)\b\s*=\s*\[([\s\S]{0,4000}?)\]/gi;
const probeUrlPattern = /https?:\\?\/\\?\/[a-z0-9][a-z0-9.\-]{2,60}\.[a-z]{2,10}/gi;

function probeUnescape(text) {
  return String(text || "")
    .replace(/\\u002[fF]/g, "/")
    .replace(/\\u003[aA]/g, ":")
    .replace(/\\u002[eE]/g, ".")
    .replace(/\\\//g, "/")
    .replace(/&amp;/g, "&");
}

function probeNormalize(raw) {
  let text = probeUnescape(raw).trim().replace(/[)\]]"'<>,;\s]+$/, "").replace(/\/+$/, "");
  if (text === "") {
    return "";
  }
  if (text.startsWith("//")) {
    text = "https:" + text;
  }
  if (!/^https?:\/\//i.test(text)) {
    // 中转页把线路写成无协议的裸域名：补成 https:// 后照常过下面的校验。
    // 只认至少三段的子域形态；相对路径、邮箱、二级域名、正文一律不收。
    if (text.split(".").length < 3 || !/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,24}$/i.test(text)) {
      return "";
    }
    text = "https://" + text;
  }
  const address = parseAddress(text);
  if (!address || !httpAddress(text) || address.userInfo || address.query !== "" || address.fragment !== "" || address.host === "") {
    return "";
  }
  if (address.path.replace(/\/+$/, "") !== "") {
    return "";
  }
  const hostname = address.hostname.toLowerCase();
  if (hostname.length < 4 || hostname.length > 80 || hostname.indexOf(".") < 0 || hostname.startsWith(".") || hostname.includes("..") || !/^[a-z0-9.-]+$/.test(hostname)) {
    return "";
  }
  if (probeSkipHosts.some((value) => hostname === value || hostname.endsWith("." + value))) {
    return "";
  }
  // 永久域名只用来查线路，不拿它当播放/接口线路（它在国内本身就要翻墙）
  if (hostname === "yeguodj.com" || hostname.endsWith(".yeguodj.com")) {
    return "";
  }
  return "https://" + address.host.toLowerCase();
}

function probePoolRead() {
  const raw = host.cacheGet(probePoolKey);
  if (raw === null) {
    return [];
  }
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.filter((row) => isRecord(row) && typeof row.site === "string").slice(0, 16) : [];
  } catch (error) {
    return [];
  }
}

function probePoolWrite(site) {
  if (site === "") {
    return;
  }
  const list = probePoolRead().filter((row) => row.site !== site);
  list.unshift({ site, at: Date.now() });
  host.cacheSet(probePoolKey, JSON.stringify(list.slice(0, 16)), 18 * 24 * 60 * 60 * 1000);
}

function probeTransitRead() {
  const raw = host.cacheGet(probeTransitKey);
  if (raw === null) {
    return [];
  }
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.filter((value) => typeof value === "string").slice(0, 8) : [];
  } catch (error) {
    return [];
  }
}

function probeTransitWrite(site) {
  if (site === "") {
    return;
  }
  const list = probeTransitRead().filter((value) => value !== site);
  list.unshift(site);
  host.cacheSet(probeTransitKey, JSON.stringify(list.slice(0, 8)), 30 * 24 * 60 * 60 * 1000);
}

function probeBadRead() {
  const raw = host.cacheGet(probeBadKey);
  if (raw === null) {
    return {};
  }
  try {
    const value = JSON.parse(raw);
    return isRecord(value) ? value : {};
  } catch (error) {
    return {};
  }
}

function probeBadMark(site) {
  const address = parseAddress(String(site || ""));
  if (!address || address.host === "") {
    return;
  }
  const table = probeBadRead();
  table[address.host] = Date.now();
  host.cacheSet(probeBadKey, JSON.stringify(table), 60 * 60 * 1000);
}

function probeBadCheck(site) {
  const address = parseAddress(String(site || ""));
  if (!address || address.host === "") {
    return false;
  }
  const at = Number(probeBadRead()[address.host]);
  return isFinite(at) && at > 0 && Date.now() - at < 10 * 60 * 1000;
}

// 自动清理缓存（1.8.0 起，参照 MissAV 2.5.2）：升级首次 + 每 5 小时首次调用清一次，
// 分类/列表/搜索/排行/详情/封面入口懒触发，不发网络请求。
// 清：旧版本单例键残留、过期/坏的分类与线路报告、失效线路记录（坏线表过期条目、
//     线路池里 >18 天/无效/重复条目、中转表无效/重复条目）、过期心跳/同步戳、
//     过期或坏掉的线路凭据。列表/详情按条目存无法枚举，读时清理（见 fetchCatalogPage/detail）。
// 留：新鲜线路凭据（6 小时内）、线路池/中转表里学到的新后缀线路、新鲜分类/列表/详情缓存、
//     10 分钟内的坏线记录（防重复探死线）。
const autoCleanKey = "autoclean180";
const autoCleanMs = 5 * 60 * 60 * 1000;
let autoCleanDone = false;
let autoCleanRunning = false;
function cacheWipe(key) {
  try { host.cacheSet(key, null, 0); } catch (error) {}
}
function autoCleanCache() {
  if (autoCleanRunning) return;
  autoCleanRunning = true;
  try {
    const now = Date.now();
    let stamp = null;
    try { stamp = JSON.parse(host.cacheGet(autoCleanKey) || "null"); } catch (error) {}
    if (isRecord(stamp) && stamp.v === "1.8.3" && isFinite(stamp.t) && now - stamp.t < autoCleanMs) {
      autoCleanDone = true;
      return;
    }
    // 旧版本单例键残留（当前键 access-v106 / cats-v178 / line-*-v107/v108 不动）
    const oldKeys = [];
    for (let v = 100; v <= 105; v++) oldKeys.push("access-v" + v);
    for (let v = 150; v <= 177; v++) oldKeys.push("cats-v" + v);
    for (let v = 100; v <= 106; v++) oldKeys.push("line-pool-v" + v, "line-beat-v" + v, "line-transit-v" + v);
    for (let v = 100; v <= 107; v++) oldKeys.push("line-sync-v" + v, "line-report-v" + v, "line-bad-v" + v);
    for (const key of oldKeys) cacheWipe(key);
    // 分类缓存：过期（18 分钟）/坏掉清掉，新鲜保留
    try {
      const rawCats = host.cacheGet("cats-v178");
      if (rawCats !== null) {
        const parsedCats = JSON.parse(rawCats);
        if (!parsedCats || !Array.isArray(parsedCats.cats) || parsedCats.cats.length === 0 ||
            !(now - Number(parsedCats.at || 0) < 18 * 60 * 1000)) cacheWipe("cats-v178");
      }
    } catch (error) { cacheWipe("cats-v178"); }
    // 线路凭据：坏掉/无线路/超过 6 小时清掉（含心跳），新鲜保留不折腾冷启动
    try {
      const rawAccess = host.cacheGet("access-v106");
      if (rawAccess !== null) {
        const access = JSON.parse(rawAccess);
        if (!isRecord(access) || typeof access.base !== "string" || access.base === "" ||
            !isFinite(access.at) || !(access.at > 0) || now - access.at >= accessTtlMs) {
          cacheWipe("access-v106");
          cacheWipe(probeBeatKey);
        }
      }
    } catch (error) { cacheWipe("access-v106"); cacheWipe(probeBeatKey); }
    // 线路池：删 >18 天/无效/重复，学到的新后缀线路保留
    try {
      const pool = probePoolRead();
      const seenPool = new Set();
      const keptPool = [];
      for (const row of pool) {
        const site = probeNormalize(row.site);
        if (site === "" || seenPool.has(site) || !isFinite(row.at) || now - row.at > 18 * 24 * 60 * 60 * 1000) continue;
        seenPool.add(site);
        keptPool.push({ site, at: row.at });
      }
      if (keptPool.length !== pool.length) {
        if (keptPool.length > 0) host.cacheSet(probePoolKey, JSON.stringify(keptPool.slice(0, 16)), 18 * 24 * 60 * 60 * 1000);
        else cacheWipe(probePoolKey);
      }
    } catch (error) {}
    // 中转表：删无效/重复，学到的中转页保留
    try {
      const transits = probeTransitRead();
      const seenTransit = new Set();
      const keptTransits = [];
      for (const value of transits) {
        const site = probeNormalize(value);
        if (site === "" || seenTransit.has(site)) continue;
        seenTransit.add(site);
        keptTransits.push(site);
      }
      if (keptTransits.length !== transits.length) {
        if (keptTransits.length > 0) host.cacheSet(probeTransitKey, JSON.stringify(keptTransits.slice(0, 8)), 30 * 24 * 60 * 60 * 1000);
        else cacheWipe(probeTransitKey);
      }
    } catch (error) {}
    // 坏线表：只留 10 分钟内的（probeBadCheck 窗口），过期失效记录清掉
    try {
      const table = probeBadRead();
      const keptBad = {};
      let badChanged = false;
      for (const hostName of Object.keys(table)) {
        const at = Number(table[hostName]);
        if (isFinite(at) && at > 0 && now - at < 10 * 60 * 1000) keptBad[hostName] = at;
        else badChanged = true;
      }
      if (badChanged) {
        if (Object.keys(keptBad).length > 0) host.cacheSet(probeBadKey, JSON.stringify(keptBad), 60 * 60 * 1000);
        else cacheWipe(probeBadKey);
      }
    } catch (error) {}
    // 线路报告：过期（1 小时）/坏掉清掉
    try {
      const rawReport = host.cacheGet(probeReportKey);
      if (rawReport !== null) {
        const report = JSON.parse(rawReport);
        if (!isRecord(report) || !Array.isArray(report.transits) ||
            !isFinite(report.at) || now - report.at >= 60 * 60 * 1000) cacheWipe(probeReportKey);
      }
    } catch (error) { cacheWipe(probeReportKey); }
    // 1.8.1 起无心跳/同步探针，旧心跳/同步戳一律清掉
    cacheWipe(probeBeatKey);
    cacheWipe(probeSyncKey);
    host.cacheSet(autoCleanKey, JSON.stringify({ v: "1.8.3", t: now }), 30 * 24 * 60 * 60 * 1000);
    autoCleanDone = true;
  } catch (error) {
  } finally {
    autoCleanRunning = false;
  }
}
function maybeAutoClean() { if (!autoCleanDone) autoCleanCache(); }

function probeFetchPage(url, timeoutMs) {
  const address = parseAddress(url);
  const referer = address ? address.scheme + "://" + address.host + "/" : url;
  const response = host.fetch({
    method: "GET",
    url,
    headers: { "User-Agent": userAgent, Referer: referer },
    limit: 4 << 20,
    timeoutMs: timeoutMs || probeTimeoutMs,
    direct: true,
    followRedirects: true,
  });
  return { body: response.body || "", url: response.url || url, status: response.status };
}

function probeLines(text, strictOnly) {
  const lines = [];
  const add = (raw) => {
    const site = probeNormalize(raw);
    if (site !== "" && !lines.includes(site)) {
      lines.push(site);
    }
  };
  for (const match of allMatches(probeLineKeyPattern, text, 8)) {
    for (const item of allMatches(/["']([^"'\r\n]{3,220})["']/g, match[2], 24)) {
      add(item[1]);
    }
  }
  if (lines.length === 0 && strictOnly !== true) {
    for (const match of allMatches(probeUrlPattern, text, 48)) {
      add(match[0]);
    }
  }
  if (lines.length === 0 && strictOnly !== true) {
    // 中转页常把三条线路直接写成无协议的裸域名（如 2189fb.mwfygywc.cc），
    // 带协议 URL 一个都没有时才认；交给 probeNormalize 补协议并照常过全部校验。
    for (const match of allMatches(/\b[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+){2,}\b/gi, text, 24)) {
      add(match[0]);
    }
  }
  return lines;
}

function probeHomeTransits() {
  const found = [];
  const add = (value) => {
    const site = probeNormalize(value);
    if (site === "" || site === probeHome || found.includes(site)) return;
    // 「最新地址」链接同样过过滤，防广告链投毒（见 probePermanentReport 注释）。
    const address = parseAddress(site);
    const host = address ? address.hostname.toLowerCase() : "";
    const looksTransit = /(^|\.)ygdj[0-9]*\./.test(host) || host.indexOf("yeguo") >= 0 ||
      activeSuffixes.some((suffix) => host.endsWith(suffix));
    if (!looksTransit) return;
    found.push(site);
  };
  for (const entry of [probeHome + "/", probeHomeMirror + "/", probeHome + "/home-road/"]) {
    let page;
    try {
      page = probeFetchPage(entry, probeHomeTimeoutMs);
    } catch (error) {
      continue;
    }
    const text = transitDecodedText(probeUnescape(page.body));
    for (const match of allMatches(/最新地址[\s\S]{0,160}?href=["']([^"']{6,200})["']/gi, text, 6)) {
      add(match[1]);
    }
    for (const match of allMatches(/最新地址[\s\S]{0,240}?(https?:\/\/[a-z0-9.-]+\.[a-z]{2,24})/gi, text, 6)) {
      add(match[1]);
    }
    for (const match of allMatches(probeUrlPattern, text, 40)) {
      add(match[0]);
    }
    if (found.length > 0) {
      break;
    }
  }
  return found.slice(0, 8);
}

function probeLinesFromTransits(list, maxTry) {
  const lines = [];
  const add = (site) => {
    const value = probeNormalize(site);
    if (value !== "" && !lines.includes(value)) {
      lines.push(value);
    }
  };
  const seen = [];
  const limit = maxTry || 3;
  for (const transit of list) {
    if (seen.length >= limit) {
      break;
    }
    const site = probeNormalize(transit);
    if (site === "" || seen.includes(site) || probeBadCheck(site)) {
      continue;
    }
    seen.push(site);
    let found;
    try {
      const text = transitDecodedText(probeUnescape(probeFetchPage(site + "/", probeTimeoutMs).body));
      found = probeLines(text, true);
      if (found.length === 0 && /野果|ygdj/i.test(text)) {
        // 真发布页没写 lineAry 类数组时才退回通用提取；无野果标记的页面（广告/外链站）
        // 一个域名都不捞，免得把垃圾外链当线路逐个探活卡死冷启动。
        found = probeLines(text);
      }
    } catch (error) {
      probeBadMark(site);
      continue;
    }
    if (found.length === 0) {
      probeBadMark(site);
      continue;
    }
    probeTransitWrite(site);
    for (const line of found) {
      add(line);
    }
    if (lines.length >= 8) {
      break;
    }
  }
  return lines;
}

function probeDirectLines() {
  return probeLinesFromTransits(probeHomeTransits().concat(probeTransitRead(), probeTransitSeeds), 6);
}

// 每次联网都先拜访一遍永久域名：读它当前公布的「最新地址」，顺带把发布页上的线路数组取回来。
// 永久域名打不开不算故障——直接退回上一轮记录 / 历史线路池，业务照跑。
function probePermanentReport() {
  const report = { at: Date.now(), home: "", transits: [], lines: [] };
  const addTransit = (raw, rank) => {
    const site = probeNormalize(raw);
    if (site === "" || report.transits.includes(site) || probeBadCheck(site)) {
      return;
    }
    // 所有候选一律只认「发布页/跳转页」形态：永久域首页「最新地址」后面可能塞广告链
    // （2026-12-12 实测链到 91porn 入口页），不滤就会把垃圾站当最高优先级中转页。
    const address = parseAddress(site);
    const host = address ? address.hostname.toLowerCase() : "";
    const looksTransit = /(^|\.)ygdj[0-9]*\./.test(host) || host.indexOf("yeguo") >= 0 || activeSuffixes.some((suffix) => host.endsWith(suffix));
    if (!looksTransit) {
      return;
    }
    if (rank === 0) {
      report.transits.unshift(site);
    } else {
      report.transits.push(site);
    }
  };
  for (const entry of [probeHome + "/", probeHomeMirror + "/", probeHome + "/home-road/"]) {
    let page;
    try {
      page = probeFetchPage(entry, probeHomeTimeoutMs);
    } catch (error) {
      continue;
    }
    if (!page || !page.body) {
      continue;
    }
    report.home = entry;
    const text = transitDecodedText(probeUnescape(page.body));
    for (const match of allMatches(/最新地址[\s\S]{0,160}?href=["']([^"']{6,200})["']/gi, text, 6)) {
      addTransit(match[1], 0);
    }
    for (const match of allMatches(/最新地址[\s\S]{0,240}?(https?:\/\/[a-z0-9.-]+\.[a-z]{2,24})/gi, text, 6)) {
      addTransit(match[1], 0);
    }
    for (const match of allMatches(/href=["']([^"']{6,200})["']/gi, text, 90)) {
      addTransit(match[1], 2);
    }
    for (const line of probeLines(text, true)) {
      if (!report.lines.includes(line)) {
        report.lines.push(line);
      }
    }
    if (report.transits.length > 0 || report.lines.length > 0) {
      break;
    }
  }
  report.transits = report.transits.slice(0, 6);
  for (const transit of probeTransitRead()) {
    if (!report.transits.includes(transit) && !probeBadCheck(transit)) {
      report.transits.push(transit);
    }
  }
  host.cacheSet(probeReportKey, JSON.stringify(report), 60 * 60 * 1000);
  return report;
}

function probeVerify(access) {
  try {
    callWith(access, "/api/home/contentOptions", {});
    return true;
  } catch (error) {
    return !!(error && error.business);
  }
}

function probeStore(access) {
  access.at = Date.now();
  host.cacheSet("access-v106", JSON.stringify(access), accessTtlMs);
  probePoolWrite(probeNormalize(access.site));
}

// 单线路切换：候选按固定顺序逐个试（学到的线路池 → 内置新后缀 → 永久域/中转发现的新线
// → 其余内置备用），不测速不排序，验签通过第一条即落地；失败记坏线 10 分钟冷却排尾跳过。
function probeWalk(seedLines, excludeSites) {
  const deadline = Date.now() + probeBudgetMs;
  const tried = [];
  const excluded = (Array.isArray(excludeSites) ? excludeSites : [])
    .map((site) => probeNormalize(site)).filter((site) => site !== "");
  let lastError = null;
  const attempt = (site) => {
    const value = probeNormalize(site);
    if (value === "" || tried.includes(value) || excluded.includes(value) ||
        tried.length >= probeMaxSites || Date.now() > deadline) {
      return null;
    }
    if (probeBadCheck(value)) {
      return null;
    }
    tried.push(value);
    try {
      const access = discoverConfigurationAt(value, probeTimeoutMs);
      if (!probeVerify(access)) {
        probeBadMark(value);
        lastError = new Error("野果候选线路接口验证失败");
        return null;
      }
      probeStore(access);
      return access;
    } catch (error) {
      probeBadMark(value);
      lastError = error;
      return null;
    }
  };
  const stages = [
    () => (Array.isArray(seedLines) ? seedLines.slice(0, 6) : []),
    () => probePoolRead().map((row) => row.site),
    () => backupSites.slice(0, 6),
    // 前面全失败才拜访永久域/中转页找新后缀线路（自动找线/新后缀学习保留）
    () => probeDirectLines(),
    () => backupSites.slice(6),
  ];
  for (const stage of stages) {
    let sites;
    try {
      sites = stage();
    } catch (error) {
      continue;
    }
    for (const site of sites) {
      const access = attempt(site);
      if (access !== null) {
        return access;
      }
      if (Date.now() > deadline || tried.length >= probeMaxSites) {
        break;
      }
    }
    if (Date.now() > deadline || tried.length >= probeMaxSites) {
      break;
    }
  }
  throw joinedError("野果线路暂不可用，请稍后重试", lastError);
}

function probeBaseRoot(base) {
  const address = parseAddress(String(base || ""));
  return address ? address.scheme + "://" + address.host : "";
}

function cachedAccess() {
  const cached = host.cacheGet("access-v106");
  if (cached === null) {
    return null;
  }
  try {
    const access = JSON.parse(cached);
    if (isRecord(access) && typeof access.base === "string" && access.base !== "" &&
        isFinite(access.at) && access.at > 0 && Date.now() - access.at < accessTtlMs) {
      return access;
    }
  } catch (error) {}
  host.cacheSet("access-v106", null, 0);
  return null;
}

function configuration() {
  // 单线路复用：有新鲜凭据直接用，不探活、不拜访永久域；没有才找线。
  const access = cachedAccess();
  if (access !== null) {
    return access;
  }
  return host.exclusive(() => cachedAccess() || probeWalk());
}

function siteUrl() {
  const cached = host.cacheGet("access-v106");
  const access = cached === null ? null : JSON.parse(cached);
  return access !== null && access.site !== "" ? access.site : baseUrl;
}

function decodeObject(text) {
  let value;
  try {
    value = JSON.parse(host.preserveIntegers(text));
  } catch (error) {
    return null;
  }
  return isRecord(value) ? value : null;
}

function responseSignature(envelope, signKey) {
  const pieces = [];
  for (const name of Object.keys(envelope).sort()) {
    const value = envelope[name];
    if (name === "sign" || name === "_ver" || value === null) {
      continue;
    }
    let field;
    if (typeof value === "string") {
      field = value;
    } else if (typeof value === "number" || typeof value === "boolean") {
      field = String(value);
    } else {
      return null;
    }
    if (name === "data") {
      field = field.replace(/ /g, "+");
    }
    pieces.push(name + "=" + field);
  }
  const text = host.utf8Encode(pieces.join("&"));
  const salted = new Uint8Array(text.length + signKey.length);
  salted.set(text, 0);
  salted.set(signKey, text.length);
  return host.hexEncode(host.md5(host.hexEncode(host.sha256(salted))));
}

function unpad(data) {
  const pad = data.length > 0 ? data[data.length - 1] : 0;
  if (data.length === 0 || data.length % 16 !== 0 || pad === 0 || pad > 16) {
    return null;
  }
  for (let index = data.length - pad; index < data.length; index++) {
    if (data[index] !== pad) {
      return null;
    }
  }
  return data.subarray(0, data.length - pad);
}

function decodeResponse(body, access) {
  const envelope = decodeObject(body);
  if (envelope === null) {
    return null;
  }
  const signature = mapString(envelope, "sign");
  if (signature !== "" && responseSignature(envelope, host.hexDecode(access.signKey)) !== signature.toLowerCase()) {
    return null;
  }
  if (typeof envelope.data !== "string") {
    return envelope;
  }
  let sealed;
  try {
    sealed = host.base64Decode(envelope.data.trim().replace(/ /g, "+"));
  } catch (error) {
    return null;
  }
  if (sealed.length === 0 || sealed.length % 16 !== 0) {
    return null;
  }
  let raw;
  try {
    raw = host.aesCbcDecrypt(host.hexDecode(access.key), host.hexDecode(access.iv), sealed);
  } catch (error) {
    return null;
  }
  // 2026-12 起服务端不再补 PKCS7：明文直接以 "}" 收尾，块尾是零字节。
  // 先按原样解析；失败才退回旧的去填充路径，两版都能解。
  let decoded = decodeObject(host.utf8Decode(raw));
  if (decoded === null) {
    const plain = unpad(raw);
    decoded = plain === null ? null : decodeObject(host.utf8Decode(plain));
  }
  return decoded;
}

function call(route, parameters) {
  // 单线路复用；失败（非业务错误）才自动切换其他线路，最多换 2 次。
  const failedSites = [];
  let lastError = null;
  let access = configuration();
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return callWith(access, route, parameters);
    } catch (error) {
      if (error && error.business) {
        throw error;
      }
      lastError = error;
      const failedSite = probeNormalize(access.site) || probeBaseRoot(access.base);
      if (failedSite !== "") {
        failedSites.push(failedSite);
        probeBadMark(failedSite);
      }
      host.cacheSet("access-v106", null, 0);
      if (attempt >= 2) {
        break;
      }
      access = host.exclusive(() => probeWalk(null, failedSites));
    }
  }
  throw lastError || new Error(decodeFailure);
}

function callWith(access, route, parameters) {
  const values = { bundleId: "com.pwa.mater", version: "1.3.2", oauth_type: "web", language: "zh", via: "pwa", oauth_id: access.identifier, trace_id: access.identifier, token: "" };
  Object.assign(values, parameters);
  const method = route === "/api/home/contentOptions" ? "GET" : "POST";
  const address = access.base + route;
  const site = firstNonEmpty(access.site, baseUrl);
  const headers = { "User-Agent": userAgent, Accept: "application/json, text/plain, */*", Origin: site, Referer: site + "/" };
  const request = { method, url: address, headers, limit: 8 << 20, timeoutMs: 30000, direct: true, followRedirects: true };
  if (method === "GET") {
    request.url = address + "?" + encodeQuery(values);
  } else {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    request.body = encodeQuery(values);
  }
  const response = host.fetch(request);
  const payload = decodeResponse(response.body, access);
  if (payload === null) {
    if (host.cacheGet("access-v106") === JSON.stringify(access)) {
      host.cacheSet("access-v106", null, 0);
    }
    throw new Error(decodeFailure);
  }
  const status = mapString(payload, "status");
  if (status !== "1") {
    const failure = status === "-1"
      ? new Error("野果当前内容需要站源授权")
      : new Error("野果请求未完成：" + (truncate(cleanText(mapString(payload, "msg")), 180) || "请稍后重试"));
    failure.business = true;
    throw failure;
  }
  if (!isRecord(payload.data)) {
    const failure = new Error("野果返回的数据格式无效");
    failure.business = true;
    throw failure;
  }
  return payload.data;
}

function dramaFromRow(row, site) {
  const id = mapString(row, "video_id", "id");
  const title = mapString(row, "title");
  if (!numericIdPattern.test(id) || title === "") {
    throw new Error("野果剧集资料不完整");
  }
  let episodes = 0;
  for (const key of ["episode_count", "episodes", "total_serial"]) {
    const count = webInteger(row[key], 100000);
    if (count.valid) {
      episodes = Math.max(episodes, count.value);
    }
  }
  const serialize = mapString(row, "serialize_status");
  const tags = [];
  if (Array.isArray(row.tags)) {
    for (const value of row.tags) {
      if (typeof value === "string" && tags.length < 32) {
        const tag = value.trim();
        if (tag !== "" && Array.from(tag).length <= 48 && !tags.includes(tag)) {
          tags.push(tag);
        }
      }
    }
  }
  const cover = coverAddress(row.cover, site + "/");
  const description = truncate(mapString(row, "description"), 12000);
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
    categoryName: "短剧",
    channelName: channel,
    views: normalizeViews(mapString(row, "play_count", "play_count_text")),
    onlineDate: releaseDate(mapString(row, "published_at", "created_at")),
  };
  if (tags.length > 0) {
    drama.tags = tags;
  }
  if (serialize === "1") {
    drama.releaseStatus = "ongoing";
  } else if (serialize === "2") {
    drama.releaseStatus = "finished";
  }
  const vip = flagOf(row.is_vip);
  if (vip.known) {
    drama.vip = vip.value;
  }
  return drama;
}

function fetchCatalogPage(page, category, query) {
  maybeAutoClean();
  if (page < 1 || page > 1000000 || byteLength(query) > 1024 || (category !== "" && !validCategory(category))) {
    throw new Error("野果目录查询参数无效");
  }
  const listCacheKey = query === "" && page === 1 ? "list-v176-" + (category || "home") : "";
  if (listCacheKey !== "") {
    try {
      const cachedList = host.cacheGet(listCacheKey);
      if (cachedList !== null) {
        const parsedList = JSON.parse(cachedList);
        if (parsedList && Array.isArray(parsedList.items) && parsedList.items.length > 0 &&
            Date.now() - Number(parsedList.at || 0) < 3 * 60 * 1000) {
          return { items: parsedList.items, hasMore: parsedList.hasMore === true, total: parsedList.total };
        }
        cacheWipe(listCacheKey); // 过期/坏列表缓存读时清掉
      }
    } catch (cacheError) { cacheWipe(listCacheKey); }
  }
  let route = "/api/theater/exploreList";
  const values = { page: String(page), limit: "20" };
  if (query !== "") {
    route = "/api/search/result";
    values.keyword = query;
    values.tab = "video";
  } else if (category !== "") {
    const separator = category.indexOf(":");
    values[category.slice(0, separator)] = category.slice(separator + 1);
  }
  const data = call(route, values);
  const rows = data.list;
  if (!Array.isArray(rows) || rows.length > 500) {
    throw new Error("野果目录格式无效");
  }
  const actualPage = webInteger(firstPresent(data, "page", "page_num", "pageNum", "current_page", "currentPage"), 1000000);
  if (actualPage.valid && actualPage.value !== page) {
    throw new Error("野果分页信息无效，请重试");
  }
  const limitValue = webInteger(firstPresent(data, "limit", "page_size", "pageSize", "per_page", "perPage"), 500);
  let limit = limitValue.value;
  if (!limitValue.valid || limit < 1 || limit < rows.length) {
    limit = rows.length;
  }
  const total = webInteger(firstPresent(data, "total", "total_count", "totalCount"), 100000000);
  const totalValid = total.valid && total.value >= rows.length;
  let hasMore = limit > 0 && rows.length >= limit;
  if (totalValid && limit > 0) {
    hasMore = page < Math.ceil(total.value / limit);
  }
  if (data.has_more !== undefined && data.has_more !== null) {
    const more = flagOf(data.has_more);
    if (!more.known) {
      throw new Error("野果分页信息无效，请重试");
    }
    hasMore = more.value;
  }
  if (hasMore && rows.length === 0) {
    throw new Error("野果未返回应有的目录页，请重试");
  }
  const site = siteUrl();
  const items = [];
  const seen = new Set();
  for (const row of rows) {
    const drama = dramaFromRow(isRecord(row) ? row : {}, site);
    if (seen.has(drama.id)) {
      throw new Error("野果目录包含重复剧集");
    }
    seen.add(drama.id);
    items.push(drama);
  }
  const result = { items, hasMore };
  // 目录接口自己带 total，这就是「全部」分类从第一页到最后一页的作品数。
  // 分类页 / 搜索页是它的子集，不带 —— 否则切到分类会把站源总量换成子集的数量。
  if (category === "" && query === "" && totalValid) {
    result.total = total.value;
  }
  if (listCacheKey !== "" && items.length > 0) {
    try {
      host.cacheSet(listCacheKey, JSON.stringify({ items: items, hasMore: hasMore, total: result.total, at: Date.now() }), 3 * 60 * 1000);
    } catch (cacheError) {}
  }
  return result;
}

function episodePage(site, id, episode) {
  let address = site + "/drama/video/" + id + "/";
  if (episode > 1) {
    address += "ep-" + episode + "/";
  }
  return address;
}

function mediaQuality(resolution) {
  const parts = resolution.toLowerCase().split("x");
  if (parts.length !== 2) {
    return 0;
  }
  const width = webInteger(parts[0], 16384);
  const height = webInteger(parts[1], 16384);
  if (!width.valid || !height.valid || width.value < 1 || height.value < 1) {
    return 0;
  }
  return Math.min(width.value, height.value);
}

// 2.0.7 契约：api2 + capabilities 声明 coverDecrypt，宿主调用 JS 导出的 coverDecrypt(address) 取规则后自行解密。
const coverDecryptRule = {
  type: "aes-cbc",
  key: "66356439363564663735333336323730",
  iv: "39376236303339346162633266626531",
  padding: "pkcs7"
};
const plaintextCoverMarkers = [
  "/static/images/social-covers/",
  "/static/images/og/",
  "/static/images/backgrounds/",
  "/images/brand/"
];

function coverDecrypt(address) {
  const text = typeof address === "string" ? address.trim() : "";
  if (text === "") return null;
  const normalized = text.startsWith("//") ? "https:" + text : text;
  if (!/^https?:\/\//i.test(normalized)) return null;
  const lower = normalized.toLowerCase();
  for (let i = 0; i < plaintextCoverMarkers.length; i++) {
    if (lower.indexOf(plaintextCoverMarkers[i]) !== -1) return null;
  }
  return {
    type: coverDecryptRule.type,
    key: coverDecryptRule.key,
    iv: coverDecryptRule.iv,
    padding: coverDecryptRule.padding
  };
}


module.exports = {
  validCategory,
  coverDecrypt,

  categories() {
    maybeAutoClean();
    try {
      const cachedCats = host.cacheGet("cats-v178");
      if (cachedCats !== null) {
        const parsedCats = JSON.parse(cachedCats);
        if (parsedCats && Array.isArray(parsedCats.cats) && parsedCats.cats.length > 0 &&
            Date.now() - Number(parsedCats.at || 0) < 18 * 60 * 1000) {
          return parsedCats.cats;
        }
        cacheWipe("cats-v178"); // 过期/坏分类缓存读时清掉
      }
    } catch (cacheError) { cacheWipe("cats-v178"); }
    const data = call("/api/home/contentOptions", {});
    const filters = data.video_filter;
    if (!isRecord(filters)) {
      throw new Error("野果分类数据格式无效");
    }
    const categories = [];
    const seen = new Set();
    for (const field of filterFields) {
      const filter = filters[field];
      const options = isRecord(filter) && Array.isArray(filter.list) ? filter.list : [];
      if (options.length > 300) {
        throw new Error("野果分类条目过多");
      }
      for (const option of options) {
        const row = isRecord(option) ? option : {};
        const value = mapString(row, "value");
        const name = mapString(row, "name");
        if (value === "0") {
          continue;
        }
        const id = field + ":" + value;
        if (!validCategory(id) || name === "" || Array.from(name).length > 48 || seen.has(id)) {
          throw new Error("野果分类数据包含无效或重复条目");
        }
        seen.add(id);
        categories.push({ id, name });
      }
    }
    if (categories.length === 0) {
      throw new Error("野果暂未返回分类");
    }
    try {
      host.cacheSet("cats-v178", JSON.stringify({ cats: categories, at: Date.now() }), 18 * 60 * 1000);
    } catch (cacheError) {}
    return categories;
  },

  catalogPage(page, category) {
    return fetchCatalogPage(page, category, "");
  },

  rankingPage(boardId, page) {
    maybeAutoClean();
    const board = typeof boardId === "string" && boardId !== "" ? boardId : "week";
    if (board !== "week" && board !== "month") {
      throw new Error("野果未知榜单：" + board);
    }
    if (page < 1 || page > 1000000) {
      throw new Error("野果榜单分页参数无效");
    }
    const data = call("/api/theater/videoRank", { page: String(page), limit: "20", rank: board });
    const rows = data.list;
    if (!Array.isArray(rows) || rows.length > 500) {
      throw new Error("野果榜单格式无效");
    }
    const site = siteUrl();
    const items = [];
    const seen = new Set();
    let offset = (page - 1) * 20;
    for (const row of rows) {
      let drama;
      try {
        drama = dramaFromRow(isRecord(row) ? row : {}, site);
      } catch (error) {
        continue;
      }
      if (seen.has(drama.sourceId)) continue;
      seen.add(drama.sourceId);
      offset += 1;
      items.push({ rank: offset, drama });
    }
    const total = webInteger(firstPresent(data, "total", "count"), 100000000);
    const result = { items, hasMore: rows.length >= 20 };
    if (total.valid && total.value > 0) {
      result.totalPages = Math.ceil(total.value / 20);
      result.hasMore = page < result.totalPages;
    }
    return result;
  },

  search(page, query) {
    return fetchCatalogPage(page, "", query);
  },

  validRecommendation(genre, cursor) {
    return true;
  },

  recommendations(genre, cursor, seen) {
    // 1.8.6 补推荐：排除已见，轮换探索列表/周榜/月榜，旧片自动往后翻
    const exclude = {};
    if (seen !== null && typeof seen === "object") {
      for (const key in seen) {
        if (Object.prototype.hasOwnProperty.call(seen, key)) exclude[key] = true;
      }
    }
    const startPage = cursor ? parseInt(cursor, 10) || 1 : 1;
    const items = [];
    const used = {};
    let lastPage = startPage;
    for (let round = 0; round < 6 && items.length < 12; round++) {
      const page = startPage + round;
      lastPage = page;
      const batches = [];
      try { batches.push(fetchCatalogPage(page, "", "").items || []); } catch (e) {}
      for (const board of ["week", "month"]) {
        try {
          const ranked = this.rankingPage ? this.rankingPage(board, page) : null;
          if (ranked && ranked.items) batches.push(ranked.items.map((r) => r.drama || r));
        } catch (e) {}
      }
      for (const batch of batches) {
        for (const d of batch) {
          if (!d || used[d.id] || exclude[d.id] || exclude[d.sourceId]) continue;
          used[d.id] = true;
          items.push(d);
          if (items.length >= 24) break;
        }
      }
    }
    return { items: items, hasMore: true, cursor: String(lastPage + 1), nextCursor: String(lastPage + 1) };
  },

  detail(sourceId) {
    maybeAutoClean();
    if (!numericIdPattern.test(sourceId)) {
      throw new Error("野果剧集 ID 无效");
    }
    const detailKey = "detail-v171-" + sourceId;
    try {
      const cachedDetail = host.cacheGet(detailKey);
      if (cachedDetail !== null) {
        const parsedDetail = JSON.parse(cachedDetail);
        const cachedResult = parsedDetail && isRecord(parsedDetail.result) ? parsedDetail.result : null;
        if (cachedResult && cachedResult.drama && Array.isArray(cachedResult.chapters) && cachedResult.chapters.length > 0 &&
            Date.now() - Number(parsedDetail.at || 0) < detailCacheMs) {
          return cachedResult;
        }
        cacheWipe(detailKey); // 过期/旧格式/坏详情缓存读时清掉
      }
    } catch (cacheError) { cacheWipe(detailKey); }
    const row = call("/api/playlet/detail", { video_id: sourceId, id: sourceId, episode_id: "0", related_limit: "0" });
    const site = siteUrl();
    const drama = dramaFromRow(row, site);
    if (drama.sourceId !== sourceId) {
      throw new Error("野果详情与请求剧集不符");
    }
    const episodes = row.episodes;
    if (!Array.isArray(episodes) || episodes.length > 10000) {
      throw new Error("野果分集目录格式无效");
    }
    const chapters = [];
    const seenIds = new Set();
    const seenNumbers = new Set();
    for (const value of episodes) {
      const episode = isRecord(value) ? value : {};
      if (flagOf(episode.is_adv).value) {
        continue;
      }
      const id = mapString(episode, "id");
      const number = webInteger(episode.sort, 100000);
      if (!numericIdPattern.test(id) || !number.valid || number.value < 1 || seenIds.has(id) || seenNumbers.has(number.value)) {
        throw new Error("野果分集编号无效或重复，请刷新详情");
      }
      seenIds.add(id);
      seenNumbers.add(number.value);
      chapters.push({
        id: host.chapterId(sourceId, id),
        source: host.source,
        title: truncate(firstNonEmpty(mapString(episode, "title"), "第 " + number.value + " 集"), 256),
        currentEpisode: number.value,
        videoUrl: "yeguo-play://" + id,
        pageUrl: episodePage(site, sourceId, number.value),
        referer: site + "/",
      });
    }
    chapters.sort((left, right) => left.currentEpisode - right.currentEpisode);
    const detailResult = { drama, chapters };
    try {
      host.cacheSet(detailKey, JSON.stringify({ at: Date.now(), result: detailResult }), detailCacheMs);
    } catch (cacheError) {}
    return detailResult;
  },

  resolveMedia(task) {
    const failure = "野果播放分集信息无效，请刷新详情";
    const dramaId = task.dramaId.trim();
    const separator = dramaId.indexOf(":");
    const sourceId = separator < 0 ? "" : dramaId.slice(separator + 1).trim();
    const prefix = host.chapterId(sourceId, "");
    if (separator < 0 || dramaId.slice(0, separator).trim().toLowerCase() !== host.source || !numericIdPattern.test(sourceId) || !task.chapter.id.startsWith(prefix)) {
      throw new Error(failure);
    }
    const episodeId = task.chapter.id.slice(prefix.length);
    if (!numericIdPattern.test(episodeId)) {
      throw new Error("野果播放分集 ID 无效");
    }
    const row = call("/api/playlet/play", { playlet_id: sourceId, video_id: sourceId, episode_id: episodeId });
    if (mapString(row, "playlet_id") !== sourceId || mapString(row, "id") !== episodeId) {
      throw new Error("野果返回的播放地址与请求分集不符");
    }
    if (flagOf(row.is_adv).value) {
      throw new Error("野果未返回该集正片，请重试");
    }
    const number = webInteger(row.episode_sort, 100000);
    if (!number.valid || number.value < 1) {
      throw new Error("野果播放分集编号无效");
    }
    const referer = episodePage(siteUrl(), sourceId, number.value);
    const quality = mediaQuality(mapString(row, "resolution"));
    const durationText = mapString(row, "episode_duration");
    const duration = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(durationText) ? Number(durationText) : NaN;
    const options = [];
    for (const field of ["video_url", "video_url_h265"]) {
      const raw = mapString(row, field);
      if (raw === "") {
        continue;
      }
      const address = resolveUrl(referer, raw);
      if (!httpAddress(address) || options.some((option) => option.url === address)) {
        continue;
      }
      const media = { url: address, referer, quality };
      if (duration > 0 && duration <= 604800) {
        media.durationMs = Math.floor(duration * 1000);
      }
      options.push(media);
    }
    if (options.length === 0) {
      throw new Error("野果未提供该集播放地址，请重试或确认站源权限");
    }
    const media = Object.assign({}, options[0], { variants: options });
    return host.prepareWebMedia(media, channel);
  },
};
