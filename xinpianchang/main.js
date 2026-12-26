const siteName = "新片场";
const origin = "https://www.xinpianchang.com";
const apiBase = origin + "/api/xpc";
const passportOrigin = "https://passport.xinpianchang.com";
const modApiOrigin = "https://mod-api.xinpianchang.com";
const modAppKey = "61a2f329348b3bf77";
const pageSize = 24;
const editorCategoryId = "editor_rec";
// 官网会直接对 macOS Chrome/150 的 UA 返回空 403；统一使用 Windows Chrome 150 的浏览器身份。
const userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36";
const stateKey = "session_v1";
const pendingKey = "qr_pending_v1";
const wafChallengeMarker = "XINPIANCHANG_WAF_REQUIRED:";
const wafCookieNames = ["_ward", "tt_scid", "s_v_web_id", "x-web-secsdk-uid", "ttwid", "__ac_nonce", "__ac_signature", "__ac_referer"];
const ephemeralWafCookies = ["_wafchallengeid", "_waftokenid"];

function isTransientWafCookie(name) {
  const lower = String(name || "").toLowerCase();
  return lower.indexOf("_waf") === 0 || wafCookieNames.indexOf(lower) >= 0;
}

function cleanText(value) {
  return String(value === undefined || value === null ? "" : value).replace(/\s+/g, " ").trim();
}

function plainText(value) {
  return String(value === undefined || value === null ? "" : value)
    .replace(/<\s*br\s*\/?\s*>/gi, "\n")
    .replace(/<\s*\/\s*(p|div|li)\s*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, "\"")
    .replace(/&#39;/gi, "'")
    .replace(/\r/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function absoluteUrl(raw) {
  const value = cleanText(raw);
  if (value === "") {
    return "";
  }
  if (value.indexOf("//") === 0) {
    return "https:" + value;
  }
  if (/^https?:\/\//i.test(value)) {
    return value;
  }
  if (value.charAt(0) === "/") {
    return origin + value;
  }
  return "";
}

function readState(name) {
  let raw = "";
  try {
    raw = host.loadState(name);
  } catch (error) {
    return null;
  }
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

function writeState(name, value) {
  try {
    host.saveState(name, JSON.stringify(value));
  } catch (error) {
    try {
      host.log(siteName + " 写入状态失败：" + error.message);
    } catch (ignored) {}
  }
}

function newSession() {
  return { loggedIn: false, name: "", userId: 0, avatar: "", cookies: {} };
}

function loadSession() {
  const stored = readState(stateKey);
  const session = newSession();
  if (stored && typeof stored === "object") {
    session.loggedIn = stored.loggedIn === true;
    session.name = cleanText(stored.name);
    session.userId = stored.userId || 0;
    session.avatar = cleanText(stored.avatar);
    if (stored.cookies && typeof stored.cookies === "object") {
      Object.keys(stored.cookies).forEach((key) => {
        const entry = stored.cookies[key];
        if (entry && typeof entry === "object" && entry.value !== undefined) {
          session.cookies[key] = { value: String(entry.value), expires: Number(entry.expires) || 0 };
        } else if (typeof entry === "string" && entry !== "") {
          session.cookies[key] = { value: entry, expires: 0 };
        }
      });
    }
  }
  return session;
}

function saveSession(session) {
  writeState(stateKey, session);
}

function unixNow() {
  return Math.floor(Date.now() / 1000);
}

function cookieHeader(jar) {
  const now = unixNow();
  const parts = [];
  Object.keys(jar || {}).forEach((name) => {
    const entry = jar[name];
    if (!entry || entry.value === "" || entry.value === "deleted") {
      return;
    }
    if (entry.expires > 0 && entry.expires <= now) {
      delete jar[name];
      return;
    }
    parts.push(name + "=" + entry.value);
  });
  return parts.join("; ");
}

function mergeResponseCookies(jar, headers) {
  const rows = [];
  Object.keys(headers || {}).forEach((key) => {
    if (key.toLowerCase() !== "set-cookie") {
      return;
    }
    const raw = headers[key];
    if (Array.isArray(raw)) {
      raw.forEach((item) => rows.push(String(item)));
    } else if (raw) {
      rows.push(String(raw));
    }
  });
  rows.forEach((row) => {
    const first = row.split(";")[0];
    const eq = first.indexOf("=");
    if (eq <= 0) {
      return;
    }
    const name = first.slice(0, eq).trim();
    const value = first.slice(eq + 1).trim();
    if (name === "") {
      return;
    }
    if (isTransientWafCookie(name)) {
      return;
    }
    let expires = 0;
    let remove = false;
    row.split(";").slice(1).forEach((part) => {
      const attr = part.trim();
      const lower = attr.toLowerCase();
      if (lower.indexOf("max-age=") === 0) {
        const seconds = parseInt(attr.slice(attr.indexOf("=") + 1), 10);
        if (seconds <= 0) {
          remove = true;
        } else {
          expires = unixNow() + seconds;
        }
      } else if (lower.indexOf("expires=") === 0) {
        const timestamp = Date.parse(attr.slice(attr.indexOf("=") + 1));
        if (isFinite(timestamp)) {
          expires = Math.floor(timestamp / 1000);
          if (expires <= unixNow()) {
            remove = true;
          }
        }
      }
    });
    if (remove || value === "" || value.toLowerCase() === "deleted") {
      delete jar[name];
    } else {
      jar[name] = { value, expires };
    }
  });
  return jar;
}

function hostnameOf(url) {
  const match = /^[a-z][a-z0-9+.-]*:\/\/([^\/?#]+)/i.exec(String(url || ""));
  if (!match) {
    return "";
  }
  return match[1].toLowerCase().replace(/^[^@]*@/, "").replace(/:\d+$/, "").replace(/\.+$/, "");
}

function registrableDomain(host) {
  const parts = String(host || "").split(".");
  return parts.length <= 2 ? host : parts.slice(-2).join(".");
}

// 按浏览器 fetch 规范生成 Sec-Fetch-Site：同源 / 同站（www 与 passport、mod-api）/ 跨站 / 无来源。
function fetchSiteOf(url, referer) {
  const target = hostnameOf(url);
  const source = hostnameOf(referer);
  if (target === "" || source === "") {
    return "none";
  }
  if (target === source) {
    return "same-origin";
  }
  return registrableDomain(target) === registrableDomain(source) ? "same-site" : "cross-site";
}

function request(url, options) {
  const input = options || {};
  const session = loadSession();
  // 详情接口无需浏览器挑战 Cookie；旧会话里残留的 _ward 等会触发官网 HTTP 444。
  Object.keys(session.cookies || {}).forEach((name) => {
    if (isTransientWafCookie(name)) {
      delete session.cookies[name];
    }
  });
  const referer = input.referer || origin + "/";
  const headers = {
    Accept: input.accept || "application/json, text/plain, */*",
    "Accept-Language": "zh-CN,zh;q=0.9",
    Referer: referer,
    "User-Agent": userAgent,
    "sec-ch-ua": '"Chromium";v="150", "Google Chrome";v="150", "Not_A Brand";v="24"',
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"Windows"',
    "Sec-Fetch-Mode": input.navigate ? "navigate" : (input.binary ? "no-cors" : "cors"),
    "Sec-Fetch-Dest": input.navigate ? "document" : (input.binary ? "image" : "empty"),
    "Sec-Fetch-Site": fetchSiteOf(url, referer),
  };
  if (input.navigate) {
    headers["Upgrade-Insecure-Requests"] = "1";
  }
  if (input.origin) {
    headers.Origin = input.origin;
  }
  if (input.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  const cookie = cookieHeader(session.cookies);
  if (cookie !== "") {
    headers.Cookie = cookie;
  }
  const fetchRequest = {
    url,
    method: input.method || "GET",
    headers,
    timeoutMs: input.timeoutMs || 25000,
    limit: input.limit || 16 * 1024 * 1024,
    followRedirects: true,
  };
  if (input.body !== undefined) {
    fetchRequest.body = JSON.stringify(input.body);
  }
  if (input.binary) {
    fetchRequest.binary = true;
  }
  const response = host.fetch(fetchRequest);
  mergeResponseCookies(session.cookies, response.headers || {});
  saveSession(session);
  return response;
}

function parseJson(response, label) {
  let parsed = null;
  try {
    parsed = JSON.parse(typeof response.body === "string" ? response.body : "");
  } catch (error) {
    parsed = null;
  }
  if (!parsed || typeof parsed !== "object") {
    const status = response && response.status ? response.status : 0;
    throw new Error(siteName + (label || "接口") + "返回异常（HTTP " + status + "）");
  }
  return parsed;
}

function requireApi(response, label) {
  const json = parseJson(response, label);
  if (Number(json.status) !== 0) {
    const error = new Error(cleanText(json.message || json.msg) || siteName + (label || "接口") + "返回异常");
    error.apiStatus = json.status;
    error.httpStatus = response.status;
    throw error;
  }
  return json.data;
}

function apiGet(url, options) {
  const input = options || {};
  const response = request(url, {
    referer: input.referer || origin + "/discover/article",
    accept: input.accept,
    timeoutMs: input.timeoutMs,
  });
  if (response.status < 200 || response.status >= 300) {
    const error = new Error(siteName + (input.label || "接口") + "请求失败（HTTP " + response.status + "）");
    error.httpStatus = response.status;
    throw error;
  }
  return requireApi(response, input.label);
}

function apiGetData(path, options) {
  const input = options || {};
  return apiGet(apiBase + path, input);
}

function formatDate(epoch) {
  const seconds = Number(epoch) || 0;
  if (seconds <= 0) {
    return "";
  }
  const date = new Date(seconds * 1000);
  const month = ("0" + (date.getMonth() + 1)).slice(-2);
  const day = ("0" + date.getDate()).slice(-2);
  return date.getFullYear() + "-" + month + "-" + day;
}

function formatDuration(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  if (total <= 0) {
    return "";
  }
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const tail = ("0" + minutes).slice(-2) + ":" + ("0" + secs).slice(-2);
  return hours > 0 ? hours + ":" + tail : minutes + ":" + ("0" + secs).slice(-2);
}

function formatCount(value) {
  const number = Number(value) || 0;
  if (number <= 0) {
    return "";
  }
  if (number >= 100000000) {
    return (number / 100000000).toFixed(1).replace(/\.0$/, "") + "亿";
  }
  if (number >= 10000) {
    return (number / 10000).toFixed(1).replace(/\.0$/, "") + "万";
  }
  return String(number);
}

function uniqueTexts(values) {
  const seen = {};
  const result = [];
  (values || []).forEach((value) => {
    const text = cleanText(value);
    if (text !== "" && !seen[text]) {
      seen[text] = true;
      result.push(text);
    }
  });
  return result;
}

function categoryNamesOf(item) {
  const names = [];
  const rows = item && Array.isArray(item.categories) ? item.categories : [];
  rows.forEach((entry) => {
    if (typeof entry === "string") {
      names.push(entry);
      return;
    }
    if (!entry || typeof entry !== "object") {
      return;
    }
    names.push(entry.category_name || entry.name || "");
    if (entry.sub && typeof entry.sub === "object") {
      names.push(entry.sub.category_name || entry.sub.name || "");
    }
  });
  return uniqueTexts(names);
}

function tagNamesOf(item) {
  const names = [];
  ["tags", "user_tags", "editor_tags"].forEach((key) => {
    const rows = item && Array.isArray(item[key]) ? item[key] : [];
    rows.forEach((entry) => {
      if (typeof entry === "string") {
        names.push(entry);
      } else if (entry && typeof entry === "object") {
        names.push(entry.name || entry.tag_name || "");
      }
    });
  });
  return uniqueTexts(names);
}

function authorNameOf(item) {
  const author = item && item.author;
  if (author && typeof author === "object") {
    if (author.userinfo && typeof author.userinfo === "object") {
      return cleanText(author.userinfo.username || author.userinfo.nickname || author.userinfo.name);
    }
    return cleanText(author.username || author.nickname || author.name);
  }
  if (item && item.userinfo && typeof item.userinfo === "object") {
    return cleanText(item.userinfo.username || item.userinfo.nickname || item.userinfo.name);
  }
  return cleanText(item && (item.username || item.author_name || item.creator_name));
}

function badgeTextOf(item) {
  const labels = {
    editor_recommend: "编辑精选",
    category_recommend: "分类精选",
    monthly_rank: "月度榜",
    recommend: "推荐",
    hot: "热门",
    original: "原创",
    new: "新作",
  };
  const display = item && item.display_badge;
  let key = "";
  if (typeof display === "string") {
    key = cleanText(display);
  } else if (display && typeof display === "object") {
    key = cleanText(display.badge_name || display.name);
  }
  if (key !== "" && labels[key]) {
    return labels[key];
  }
  if (key !== "" && /[\u3400-\u9fff]/.test(key)) {
    return key;
  }
  const raw = cleanText(item && item.badge);
  if (raw !== "" && labels[raw]) {
    return labels[raw];
  }
  const resolution = cleanText(item && item.resolution_type);
  if (resolution !== "") {
    return resolution;
  }
  return formatDuration(item && item.duration);
}

function articleIdOf(value) {
  const raw = cleanText(value);
  if (/^\d{1,12}$/.test(raw)) {
    return raw;
  }
  const match = /\/a(\d{1,12})(?:[/?#]|$)/.exec(raw);
  return match ? match[1] : "";
}

function dramaFromArticle(item, detailed) {
  const article = item && typeof item === "object" ? item : {};
  const sourceId = articleIdOf(article.id || article.article_id);
  if (sourceId === "") {
    return null;
  }
  const title = cleanText(article.title || article.name) || siteName + "作品 " + sourceId;
  const categoryNames = categoryNamesOf(article);
  const tags = uniqueTexts(tagNamesOf(article).concat(categoryNames));
  const counts = article.count && typeof article.count === "object" ? article.count : {};
  let description = "";
  if (detailed) {
    const content = plainText(article.content || article.description || article.intro || "");
    const meta = [];
    const author = authorNameOf(article);
    if (author !== "") {
      meta.push("作者：" + author);
    }
    const duration = Number(article.duration) || 0;
    if (duration > 0) {
      meta.push("时长：" + formatDuration(duration));
    }
    const published = formatDate(article.publish_time || article.addtime);
    if (published !== "") {
      meta.push("发布：" + published);
    }
    if (categoryNames.length > 0) {
      meta.push("分类：" + categoryNames.join(" / "));
    }
    if (tags.length > 0) {
      meta.push("标签：" + tags.join(" / "));
    }
    const resolution = cleanText(article.resolution_type);
    if (resolution !== "") {
      meta.push("画质：" + resolution);
    }
    if (article.is_original === true) {
      meta.push("原创：是");
    }
    const stats = [];
    if (Number(counts.count_view) > 0) {
      stats.push("播放 " + formatCount(counts.count_view));
    }
    if (Number(counts.count_like) > 0) {
      stats.push("点赞 " + formatCount(counts.count_like));
    }
    if (Number(counts.count_collect) > 0) {
      stats.push("收藏 " + formatCount(counts.count_collect));
    }
    if (Number(counts.count_comment) > 0) {
      stats.push("评论 " + formatCount(counts.count_comment));
    }
    if (stats.length > 0) {
      meta.push("数据：" + stats.join(" · "));
    }
    const blocks = [];
    if (content !== "") {
      blocks.push(content);
    }
    if (meta.length > 0) {
      blocks.push(meta.join("\n"));
    }
    description = blocks.join("\n\n");
  } else {
    description = plainText(article.content || article.description || article.intro || "").slice(0, 180);
  }
  const drama = {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId,
    title,
    name: title,
    description,
    desc: description,
    intro: description,
    cover: absoluteUrl(article.cover || article.cover_url || article.poster || article.thumbnail),
    episodes: 1,
    category: categoryNames.length > 0 ? categoryNames[0] : "",
    heat: formatCount(counts.score || counts.count_like),
    views: formatCount(counts.count_view),
    onlineDate: formatDate(article.publish_time || article.addtime),
    tags,
    releaseStatus: "finished",
    badge: badgeTextOf(article),
    sourceUrl: cleanText(article.web_url) || origin + "/a" + sourceId,
  };
  if (article.vip === true || article.is_vip === true) {
    drama.vip = true;
  }
  return drama;
}

function chapterOf(drama, article) {
  const sourceId = drama.sourceId;
  return {
    id: host.chapterId(sourceId, "video"),
    source: host.source,
    title: "正片",
    currentEpisode: 1,
    pageUrl: cleanText(article && article.web_url) || origin + "/a" + sourceId,
    referer: origin + "/",
  };
}

function parseEditorSection(json) {
  const data = json && typeof json === "object" ? json : {};
  const sections = Array.isArray(data.section) ? data.section : (Array.isArray(data.sections) ? data.sections : []);
  if (sections.length === 0) {
    return null;
  }
  const section = sections[0] && typeof sections[0] === "object" ? sections[0] : {};
  return {
    title: cleanText(section.title || section.name),
    articles: Array.isArray(section.articles) ? section.articles : (Array.isArray(section.list) ? section.list : []),
  };
}

function editorFeed() {
  return parseEditorSection(apiGetData("/v2/square/tab/editor_rec/sections/priority", {
    referer: origin + "/recommend/editor",
    label: "编辑精选",
  }));
}

function loadCategories() {
  const data = apiGetData("/v2/article/category", { label: "分类" });
  const rows = data && Array.isArray(data.list) ? data.list : [];
  const result = [];
  try {
    const editor = editorFeed();
    if (editor && editor.title !== "") {
      result.push({ id: editorCategoryId, name: editor.title });
    }
  } catch (error) {
    try {
      host.log(siteName + " 读取编辑精选失败：" + error.message);
    } catch (ignored) {}
  }
  const seen = {};
  rows.forEach((row) => {
    if (!row || typeof row !== "object") {
      return;
    }
    const id = cleanText(row.id);
    const name = cleanText(row.name || row.category_name);
    if (id === "" || id === "0" || name === "" || seen[id]) {
      return;
    }
    seen[id] = true;
    result.push({ id, name });
  });
  if (result.length === 0) {
    throw new Error(siteName + " 分类接口未返回可用分类");
  }
  return result;
}

function normalizePage(page) {
  const value = Math.floor(Number(page) || 1);
  return value < 1 ? 1 : (value > 1000 ? 1000 : value);
}

function validArticleId(sourceId) {
  const id = articleIdOf(sourceId);
  if (id === "") {
    throw new Error(siteName + " 作品 ID 无效");
  }
  return id;
}

function fetchDetailResponse(id) {
  return request(origin + "/a" + id, {
    referer: origin + "/discover/article",
    accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    navigate: true,
    timeoutMs: 30000,
  });
}

function fetchDetailApi(id) {
  const response = request(origin + "/api/xpc/article/" + encodeURIComponent(id), {
    referer: origin + "/a" + id,
    accept: "application/json, text/plain, */*",
    timeoutMs: 30000,
  });
  if (response.status < 200 || response.status >= 300) {
    const error = new Error(siteName + " 作品详情请求失败（HTTP " + response.status + "）");
    error.httpStatus = response.status;
    throw error;
  }
  const json = parseJson(response, "作品详情");
  if (Number(json.status) !== 0) {
    throw new Error(cleanText(json.message || json.msg) || siteName + " 作品详情返回异常");
  }
  const data = json.data;
  if (!data || typeof data !== "object" || !articleIdOf(data.id)) {
    throw new Error(siteName + " 作品详情数据异常");
  }
  return data;
}

function detailFromHtml(response, id) {
  const html = typeof response.body === "string" ? response.body : "";
  if (html.indexOf("__waf_verification_challenge") >= 0 || html.indexOf("wafCaptchaVerifyData") >= 0) {
    throw new Error(wafChallengeMarker + JSON.stringify({ url: origin + "/a" + id, userAgent }));
  }
  if (response.status < 200 || response.status >= 300) {
    const error = new Error(siteName + " 作品详情请求失败（HTTP " + response.status + "）");
    error.httpStatus = response.status;
    throw error;
  }
  const match = /<script[^>]*\bid\s*=\s*["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i.exec(html);
  if (!match) {
    return null;
  }
  let nextData = null;
  try {
    nextData = JSON.parse(match[1]);
  } catch (error) {
    throw new Error(siteName + " 详情页数据解析失败");
  }
  const detail = nextData && nextData.props && nextData.props.pageProps ? nextData.props.pageProps.detail : null;
  if (!detail || typeof detail !== "object" || !articleIdOf(detail.id)) {
    return null;
  }
  return detail;
}

function warmSiteSession() {
  try {
    apiGetData("/v2/article/category", { label: "站点会话" });
  } catch (error) {
  }
}

function detailData(sourceId) {
  const id = validArticleId(sourceId);
  // 详情接口直接返回完整作品数据、播放令牌和媒体 ID，不需要经过 HTML 页面的 WAF 校验。
  return fetchDetailApi(id);
}

function bytesToBase64(body) {
  const bytes = [];
  if (typeof body === "string") {
    for (let i = 0; i < body.length; i++) {
      bytes.push(body.charCodeAt(i) & 255);
    }
  } else {
    for (let i = 0; i < body.length; i++) {
      bytes.push(body[i] & 255);
    }
  }
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let output = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const hasB = i + 1 < bytes.length;
    const hasC = i + 2 < bytes.length;
    const b = hasB ? bytes[i + 1] : 0;
    const c = hasC ? bytes[i + 2] : 0;
    output += alphabet.charAt(a >> 2);
    output += alphabet.charAt(((a & 3) << 4) | (b >> 4));
    output += hasB ? alphabet.charAt(((b & 15) << 2) | (c >> 6)) : "=";
    output += hasC ? alphabet.charAt(c & 63) : "=";
  }
  return output;
}

function headerFirst(headers, wanted) {
  let result = "";
  Object.keys(headers || {}).forEach((key) => {
    if (result !== "" || key.toLowerCase() !== wanted.toLowerCase()) {
      return;
    }
    const value = headers[key];
    result = Array.isArray(value) ? String(value[0] || "") : String(value || "");
  });
  return result;
}

function pendingQr() {
  return readState(pendingKey);
}

function accountView(session) {
  return {
    loggedIn: session.loggedIn === true,
    name: session.name || "",
    userId: session.userId || 0,
    avatar: session.avatar || "",
    loginMode: "qrcode",
    hint: session.loggedIn === true
      ? "已通过微信登录，Cookie 已保存在本机。"
      : "点击扫码登录，使用微信扫一扫授权。",
  };
}

function clearLogin(session) {
  session.loggedIn = false;
  session.name = "";
  session.userId = 0;
  session.avatar = "";
}

function currentUser(session) {
  const data = apiGetData("/user", { referer: origin + "/", label: "账号信息" });
  const user = data && typeof data === "object" ? data : {};
  if (!user.id) {
    throw new Error(siteName + " 账号接口未返回用户信息");
  }
  session.loggedIn = true;
  session.userId = user.id;
  session.name = cleanText(user.username || user.nickname || user.name) || "新片场用户";
  session.avatar = absoluteUrl(user.avatar);
  saveSession(session);
  return session;
}

function accountStatus() {
  const session = loadSession();
  if (!session.loggedIn || cookieHeader(session.cookies) === "") {
    clearLogin(session);
    return accountView(session);
  }
  try {
    return accountView(currentUser(session));
  } catch (error) {
    const code = Number(error.apiStatus);
    const message = cleanText(error.message);
    if (code === 401 || code === 403 || code === -1001 || /未登录|登录.{0,4}(失效|过期)|token/i.test(message)) {
      clearLogin(session);
      saveSession(session);
      return accountView(session);
    }
    return accountView(session);
  }
}

function qrStart() {
  const response = request(passportOrigin + "/api/v3/qr-login/sessions", {
    method: "POST",
    body: {},
    origin: passportOrigin,
    referer: origin + "/",
    label: "扫码登录",
  });
  if (response.status < 200 || response.status >= 300) {
    const error = new Error(siteName + " 创建微信二维码失败（HTTP " + response.status + "）");
    error.httpStatus = response.status;
    throw error;
  }
  const data = requireApi(response, "扫码登录");
  const info = data && typeof data === "object" ? data : {};
  const sceneId = cleanText(info.scene_id || info.sceneId);
  const pollToken = cleanText(info.poll_token || info.pollToken);
  const qrImageUrl = absoluteUrl(info.qr_image_url || info.qrImageUrl);
  if (sceneId === "" || pollToken === "") {
    throw new Error(siteName + " 扫码接口未返回会话标识");
  }
  const expiresIn = Math.max(30, Number(info.expires_in) || 300);
  const interval = Math.max(1, Number(info.interval) || 2);
  writeState(pendingKey, {
    sceneId,
    pollToken,
    createdAt: Date.now(),
    expiresAt: Date.now() + expiresIn * 1000,
    interval,
  });
  let qrImage = "";
  if (qrImageUrl !== "") {
    try {
      const picture = request(qrImageUrl, {
        referer: origin + "/",
        accept: "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
        binary: true,
        timeoutMs: 15000,
        limit: 2 * 1024 * 1024,
      });
      if (picture.status >= 200 && picture.status < 300 && picture.body && picture.body.length > 0) {
        const mime = headerFirst(picture.headers, "content-type").split(";")[0] || "image/png";
        qrImage = "data:" + mime + ";base64," + bytesToBase64(picture.body);
      }
    } catch (error) {
    }
  }
  return {
    loggedIn: false,
    loginMode: "qrcode",
    state: "waiting",
    sceneId,
    pollToken,
    qrImage,
    qrImageUrl,
    verifyCode: cleanText(info.verify_code || info.verifyCode),
    expiresIn,
    interval,
  };
}

function pollErrorState(error) {
  const message = cleanText(error && error.message);
  if (/过期|失效|不存在|expired|not.?found/i.test(message)) {
    return "expired";
  }
  if (/取消|拒绝|denied|refused/i.test(message)) {
    return "denied";
  }
  return "";
}

function qrPoll(payload) {
  const input = payload && typeof payload === "object" ? payload : {};
  const pending = pendingQr() || {};
  const sceneId = cleanText(input.sceneId || input.scene_id || pending.sceneId);
  const pollToken = cleanText(input.pollToken || input.poll_token || pending.pollToken);
  if (sceneId === "" || pollToken === "") {
    throw new Error(siteName + " 扫码会话已失效，请刷新二维码");
  }
  const url = passportOrigin + "/api/v3/qr-login/sessions/" + encodeURIComponent(sceneId) +
    "?poll_token=" + encodeURIComponent(pollToken);
  let data = null;
  try {
    const response = request(url, {
      referer: origin + "/",
      accept: "application/json, text/plain, */*",
      label: "扫码状态",
    });
    if (response.status < 200 || response.status >= 300) {
      const error = new Error(siteName + " 查询扫码状态失败（HTTP " + response.status + "）");
      error.httpStatus = response.status;
      throw error;
    }
    data = requireApi(response, "扫码状态") || {};
  } catch (error) {
    const terminal = pollErrorState(error);
    if (terminal !== "") {
      return { loggedIn: false, state: terminal, message: terminal === "expired" ? "二维码已过期，请刷新后重新扫码。" : "已取消微信授权。" };
    }
    throw error;
  }
  const status = cleanText(data.status).toUpperCase();
  const expiresIn = Math.max(0, Number(data.expires_in) || 0);
  const interval = Math.max(1, Number(data.interval) || pending.interval || 2);
  if (status === "CREATED" || status === "") {
    return { loggedIn: false, state: "waiting", expiresIn, interval, message: "请使用微信扫一扫登录" };
  }
  if (status === "SCANNED") {
    return { loggedIn: false, state: "scanned", expiresIn, interval, message: "已扫码，请在手机上确认登录" };
  }
  if (status === "DENIED") {
    return { loggedIn: false, state: "denied", message: "已取消微信授权，可刷新二维码重试。" };
  }
  if (status === "EXPIRED") {
    return { loggedIn: false, state: "expired", message: "二维码已过期，请刷新后重新扫码。" };
  }
  if (status === "UNBIND") {
    return { loggedIn: false, state: "unbind", message: "该微信尚未绑定新片场账号，请先绑定后再扫码。" };
  }
  if (status === "CONFIRMED") {
    const loginResponse = request(passportOrigin + "/api/v3/qr-login/sessions/" + encodeURIComponent(sceneId) + "/login", {
      method: "POST",
      body: { poll_token: pollToken },
      origin: passportOrigin,
      referer: origin + "/",
      label: "确认登录",
    });
    if (loginResponse.status < 200 || loginResponse.status >= 300) {
      const error = new Error(siteName + " 确认登录失败（HTTP " + loginResponse.status + "）");
      error.httpStatus = loginResponse.status;
      throw error;
    }
    requireApi(loginResponse, "确认登录");
    const session = loadSession();
    try {
      currentUser(session);
    } catch (error) {
      throw new Error("微信已确认，但读取账号资料失败：" + cleanText(error.message));
    }
    writeState(pendingKey, {});
    return Object.assign(accountView(session), { state: "confirmed", loggedIn: true });
  }
  return { loggedIn: false, state: "waiting", expiresIn, interval, message: "等待微信扫码确认" };
}

function logoutAccount() {
  const session = loadSession();
  clearLogin(session);
  session.cookies = {};
  saveSession(session);
  writeState(pendingKey, {});
  return accountView(session);
}

// 把模块保存的登录态交给验证 WebView；只导出仍然有效的 Cookie。
function exportWebCookies() {
  const session = loadSession();
  const now = unixNow();
  const cookies = [];
  Object.keys(session.cookies || {}).forEach((name) => {
    if (ephemeralWafCookies.indexOf(name.toLowerCase()) >= 0) {
      return;
    }
    const entry = session.cookies[name];
    if (!entry || entry.value === "" || entry.value === "deleted") {
      return;
    }
    if (entry.expires > 0 && entry.expires <= now) {
      return;
    }
    cookies.push({
      name,
      value: String(entry.value),
      expires: entry.expires > 0 ? entry.expires : 0,
    });
  });
  return {
    url: origin + "/",
    loggedIn: session.loggedIn === true,
    cookies,
  };
}

function isWafCookie(name) {
  const lower = String(name || "").toLowerCase();
  return lower.indexOf("_wafchallengeid") !== 0 && lower.indexOf("_waftokenid") !== 0 && isTransientWafCookie(name);
}

function importWafCookies(payload) {
  const input = payload && typeof payload === "object" ? payload : {};
  const rows = Array.isArray(input.cookies)
    ? input.cookies
    : (input.cookies && typeof input.cookies === "object"
      ? Object.keys(input.cookies).map((name) => ({ name, value: input.cookies[name] }))
      : []);
  const session = loadSession();
  const imported = [];
  ephemeralWafCookies.forEach((name) => {
    delete session.cookies[name];
  });
  rows.forEach((item) => {
    let name = "";
    let value = "";
    let expires = 0;
    if (typeof item === "string") {
      const eq = item.indexOf("=");
      if (eq > 0) {
        name = cleanText(item.slice(0, eq));
        value = item.slice(eq + 1).trim();
      }
    } else if (item && typeof item === "object") {
      name = cleanText(item.name);
      value = String(item.value === undefined || item.value === null ? "" : item.value).trim();
      expires = Number(item.expiresDate || item.expires || 0);
      if (expires > 1e12) {
        expires = Math.floor(expires / 1000);
      }
    }
    if (!isWafCookie(name) || value === "") {
      return;
    }
    session.cookies[name] = { value, expires: expires > unixNow() ? expires : 0 };
    imported.push(name);
  });
  if (imported.length === 0) {
    throw new Error(siteName + " 未获取到有效的安全验证凭据");
  }
  saveSession(session);
  return { loggedIn: session.loggedIn === true, imported };
}

function progressiveQuality(entry, index) {
  const label = cleanText(entry.quality || entry.profile || entry.resolution);
  let match = /(\d{3,4})\s*[pP]/.exec(label);
  if (match) {
    return parseInt(match[1], 10);
  }
  if (/4k|2160/i.test(label)) {
    return 2160;
  }
  match = /(\d{3,4})/.exec(label);
  if (match) {
    return parseInt(match[1], 10);
  }
  const height = Number(entry.height || entry.codedHeight) || 0;
  return height > 0 ? height : index + 1;
}

function resolveMedia(task) {
  const chapter = task && task.chapter && typeof task.chapter === "object" ? task.chapter : {};
  let id = articleIdOf(chapter.pageUrl || chapter.page_url || (task && task.pageUrl));
  if (id === "") {
    const fallback = cleanText(chapter.pageUrl || chapter.url || chapter.id || "");
    const digits = /(\d{5,12})/.exec(fallback);
    id = digits ? digits[1] : "";
  }
  if (id === "") {
    throw new Error(siteName + " 播放标识无效，请刷新作品详情");
  }
  const detail = detailData(id);
  const video = detail.video && typeof detail.video === "object" ? detail.video : {};
  const mediaId = cleanText(detail.media_id || detail.vid || video.vid);
  const token = cleanText(detail.media_play_token || video.token);
  const expiredAt = cleanText(detail.media_play_expired_at || video.expiredAt);
  if (mediaId === "" || token === "") {
    throw new Error(siteName + " 该作品没有可播放的视频资源");
  }
  const query = "appKey=" + encodeURIComponent(cleanText(video.appKey) || modAppKey) +
    "&token=" + encodeURIComponent(token) +
    (expiredAt !== "" ? "&expiredAt=" + encodeURIComponent(expiredAt) : "") +
    "&extend=" + encodeURIComponent("userInfo,userStatus");
  const url = modApiOrigin + "/mod/api/v2/media/" + encodeURIComponent(mediaId) + "?" + query;
  const response = request(url, {
    referer: origin + "/a" + id,
    accept: "application/json, text/plain, */*",
    timeoutMs: 25000,
    label: "播放信息",
  });
  if (response.status < 200 || response.status >= 300) {
    const error = new Error(siteName + " 播放信息请求失败（HTTP " + response.status + "），请重新登录后再试");
    error.httpStatus = response.status;
    throw error;
  }
  const data = requireApi(response, "播放信息") || {};
  const resource = data.resource && typeof data.resource === "object" ? data.resource : {};
  const progressive = Array.isArray(resource.progressive) ? resource.progressive : [];
  const byQuality = {};
  progressive.forEach((entry, index) => {
    if (!entry || typeof entry !== "object") {
      return;
    }
    const mediaUrl = absoluteUrl(entry.url || entry.backupUrl || entry.backup_url);
    if (mediaUrl === "") {
      return;
    }
    const quality = progressiveQuality(entry, index);
    const previous = byQuality[quality];
    const bitrate = Number(entry.bitrate) || Number(entry.filesize) || 0;
    if (!previous || bitrate > previous.bitrate) {
      byQuality[quality] = { url: mediaUrl, quality, bitrate };
    }
  });
  const variants = Object.keys(byQuality).map((key) => byQuality[key])
    .sort((left, right) => right.quality - left.quality)
    .map((entry) => ({ url: entry.url, quality: entry.quality, referer: origin + "/" }));
  if (variants.length === 0) {
    throw new Error(siteName + " 该作品暂无可播放的清晰度，可能受作者下载权限或登录状态限制");
  }
  const qualities = [];
  variants.forEach((variant) => {
    if (qualities.indexOf(variant.quality) < 0) {
      qualities.push(variant.quality);
    }
  });
  const primary = variants[0];
  const media = {
    url: primary.url,
    quality: primary.quality,
    referer: origin + "/",
    qualities,
    variants,
  };
  const seconds = Number(data.duration || detail.duration) || 0;
  if (seconds > 0) {
    media.durationMs = seconds * 1000;
  }
  return host.prepareWebMedia(media, siteName);
}

function editorPage(page) {
  const editor = editorFeed();
  if (!editor) {
    return { items: [], hasMore: false };
  }
  const seen = {};
  const items = [];
  editor.articles.forEach((article) => {
    const drama = dramaFromArticle(article, false);
    if (drama && !seen[drama.sourceId]) {
      seen[drama.sourceId] = true;
      items.push(drama);
    }
  });
  return { items: page === 1 ? items : [], hasMore: false };
}

function channelPage(page, categoryId) {
  const path = "/v2/search?allow_download=0&author_is_vip=0&cate_id=" + encodeURIComponent(categoryId) +
    "&duration=all&is_enterprise_article=0&is_have_storyboard=0&page=" + page +
    "&per_page=" + pageSize + "&resolution=all&result_profile=discover_card&screen_type=0&sort=hot&type=channel";
  const data = apiGetData(path, { label: "分类作品" }) || {};
  const rows = Array.isArray(data.list) ? data.list : [];
  const seen = {};
  const items = [];
  rows.forEach((article) => {
    const drama = dramaFromArticle(article, false);
    if (drama && !seen[drama.sourceId]) {
      seen[drama.sourceId] = true;
      items.push(drama);
    }
  });
  return { items, hasMore: items.length > 0 && !!data.next_page_url };
}

module.exports = {
  validCategory(category) {
    const selected = cleanText(category);
    if (selected === "") {
      return true;
    }
    return loadCategories().some((entry) => entry.id === selected);
  },

  categories() {
    return loadCategories();
  },

  catalogPage(page, category) {
    const current = normalizePage(page);
    const selected = cleanText(category);
    if (selected === "" || selected === editorCategoryId) {
      return editorPage(current);
    }
    const exists = loadCategories().some((entry) => entry.id === selected);
    if (!exists) {
      throw new Error(siteName + " 分类不存在或已下线：" + selected);
    }
    return channelPage(current, selected);
  },

  search(page, query) {
    const keyword = cleanText(query);
    const current = normalizePage(page);
    if (keyword === "") {
      return { items: [], hasMore: false };
    }
    const path = "/v2/search?kw=" + encodeURIComponent(keyword) + "&page=" + current +
      "&per_page=" + pageSize + "&sort=hot&type=article";
    const data = apiGetData(path, { label: "搜索" }) || {};
    const rows = Array.isArray(data.list) ? data.list : [];
    const seen = {};
    const items = [];
    rows.forEach((article) => {
      const drama = dramaFromArticle(article, false);
      if (drama && !seen[drama.sourceId]) {
        seen[drama.sourceId] = true;
        items.push(drama);
      }
    });
    return { items, hasMore: items.length > 0 && !!data.next_page_url };
  },

  detail(sourceId) {
    const detail = detailData(sourceId);
    const drama = dramaFromArticle(detail, true);
    if (!drama) {
      throw new Error(siteName + " 作品详情数据异常");
    }
    return { drama, chapters: [chapterOf(drama, detail)] };
  },

  account(command, payload) {
    const name = cleanText(command);
    if (name === "" || name === "status") {
      return accountStatus();
    }
    if (name === "qr_start" || name === "qr_refresh") {
      return qrStart();
    }
    if (name === "qr_poll") {
      return qrPoll(payload);
    }
    if (name === "logout") {
      return logoutAccount();
    }
    if (name === "import_waf_cookies") {
      return importWafCookies(payload);
    }
    if (name === "web_cookies" || name === "export_cookies") {
      return exportWebCookies();
    }
    throw new Error(siteName + " 不支持的账号操作 " + name);
  },

  resolveMedia(task) {
    return resolveMedia(task);
  },
};
