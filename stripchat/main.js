const BASE = "https://stripchat.com";
const CDN_MASTER = "https://edge-hls.doppiocdn.org";
const IMG = "https://img.doppiocdn.org";
const REFERER = "https://stripchat.com/";
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const MEDIA_KEY = "B0p93vi8Uj6AYyZb";
const HTML_ACCEPT = "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8";
const PAGE_SIZE = 60;
const MAX_OFFSET = 2000;
const MODEL_TTL = 1800000;

const CATEGORIES = [
  { id: "girls", name: "女主播" },
  { id: "couples", name: "情侶" },
  { id: "men", name: "男主播" },
  { id: "trans", name: "Trans" },
];

function text(value) {
  return String(value === undefined || value === null ? "" : value);
}

function num(value, fallback) {
  const parsed = typeof value === "number" ? value : parseInt(text(value), 10);
  return isNaN(parsed) ? fallback : parsed;
}

function normalizePage(page) {
  const value = num(page, 1);
  return value < 1 ? 1 : value;
}

function categories() {
  return CATEGORIES;
}

function validCategory(category) {
  if (category === undefined || category === null || category === "") {
    return true;
  }
  for (let i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === category) {
      return true;
    }
  }
  return false;
}

function categoryTag(category) {
  const id = text(category).trim();
  return id === "" ? CATEGORIES[0].id : id;
}

function requestJson(url, label) {
  const result = host.fetch({
    url: url,
    headers: {
      Accept: "application/json",
      Referer: REFERER,
      "User-Agent": USER_AGENT,
    },
    acceptStatus: [400, 403, 404, 429, 500, 502, 503],
  });
  const status = result && result.status ? result.status : 0;
  if (status === 429) {
    throw new Error("StripChat 請求過於頻繁，請稍後再試");
  }
  if (status !== 200) {
    throw new Error("StripChat " + label + "讀取失敗（" + status + "）");
  }
  let data = null;
  try {
    data = JSON.parse(text(result.body));
  } catch (error) {
    throw new Error("StripChat " + label + "解析失敗");
  }
  if (!data) {
    throw new Error("StripChat " + label + "沒有返回數據");
  }
  return data;
}

function snapshotCover(model) {
  const id = text(model.id);
  if (id === "") {
    return "";
  }
  let stamp = text(model.snapshotTimestamp);
  if (stamp === "") {
    stamp = text(model.popularSnapshotTimestamp);
  }
  if (stamp === "") {
    stamp = text(model.verifiedSnapshotTimestamp);
  }
  if (stamp === "") {
    return "";
  }
  return IMG + "/snapshot/" + id + "/" + stamp;
}

function liveState(model) {
  const status = text(model.status);
  if (model.isLive === false || model.isOnline === false) {
    return { badge: "離線", live: false };
  }
  if (status === "public") {
    return { badge: "直播中", live: true };
  }
  if (status === "private") {
    return { badge: "私密中", live: true };
  }
  if (status === "groupShow" || status === "group") {
    return { badge: "群秀中", live: true };
  }
  if (status === "p2p") {
    return { badge: "私聊中", live: true };
  }
  return { badge: "直播中", live: true };
}

function tagsFor(model) {
  const tags = [];
  const state = liveState(model);
  tags.push(state.badge);
  if (model.isHd === true) {
    tags.push("HD");
  }
  if (model.isNew === true) {
    tags.push("新人");
  }
  if (model.isVr === true) {
    tags.push("VR");
  }
  const country = text(model.country).toUpperCase();
  if (country !== "") {
    tags.push(country);
  }
  if (model.doPrivate === true) {
    tags.push("私密");
  }
  if (model.doSpy === true) {
    tags.push("偷窺");
  }
  return tags;
}

function modelToDrama(model) {
  const username = text(model.username).trim();
  const state = liveState(model);
  const viewers = num(model.viewersCount, 0);
  const info = [];
  info.push(state.badge);
  if (viewers > 0) {
    info.push(viewers + " 人觀看");
  }
  const country = text(model.country).toUpperCase();
  if (country !== "") {
    info.push("國家 " + country);
  }
  if (text(model.groupShowTopic) !== "") {
    info.push(text(model.groupShowTopic));
  }
  const intro = "StripChat 直播主播 " + username + " · " + info.join(" · ");
  const drama = {
    id: host.dramaId(username),
    source: host.source,
    sourceId: username,
    title: username,
    name: username,
    cover: snapshotCover(model),
    intro: intro,
    desc: intro,
    tags: tagsFor(model),
    totalEpisode: 1,
    badge: state.badge,
    heat: viewers > 0 ? viewers + " 人觀看" : "",
  };
  if (state.live === false) {
    drama.releaseStatus = "finished";
  } else {
    drama.releaseStatus = "ongoing";
  }
  return drama;
}

function rememberModel(model) {
  const username = text(model.username).trim();
  if (username === "") {
    return;
  }
  try {
    host.cacheSet("model:" + username, JSON.stringify(model), MODEL_TTL);
  } catch (error) {
    host.log("StripChat 緩存主播數據失敗");
  }
}

function recallModel(username) {
  const cached = host.cacheGet("model:" + username);
  if (!cached) {
    return null;
  }
  try {
    const model = JSON.parse(text(cached));
    if (model && text(model.id) !== "") {
      return model;
    }
  } catch (error) {
    return null;
  }
  return null;
}

function dedupe(models) {
  const list = [];
  const seen = {};
  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    const username = text(model && model.username).trim();
    if (username === "" || seen[username]) {
      continue;
    }
    seen[username] = true;
    list.push(model);
  }
  return list;
}

function flatList(tag, offset) {
  const url =
    BASE +
    "/api/front/models?primaryTag=" +
    encodeURIComponent(tag) +
    "&limit=" +
    PAGE_SIZE +
    "&offset=" +
    offset +
    "&sortBy=stripRanking";
  const data = requestJson(url, "列表");
  const models = data && data.models && data.models.length ? data.models : [];
  return {
    models: models,
    total: num(data.totalCount, 0),
  };
}

function blockList(tag) {
  const url =
    BASE +
    "/api/front/v2/models?primaryTag=" +
    encodeURIComponent(tag) +
    "&limit=" +
    PAGE_SIZE +
    "&offset=0";
  const data = requestJson(url, "榜单");
  const blocks = data && data.blocks ? data.blocks : [];
  const models = [];
  for (let i = 0; i < blocks.length; i++) {
    const items = blocks[i].models || [];
    for (let j = 0; j < items.length; j++) {
      models.push(items[j]);
    }
  }
  return dedupe(models);
}

function catalogPage(page, category) {
  const current = normalizePage(page);
  const tag = categoryTag(category);
  if (!validCategory(tag)) {
    throw new Error("StripChat 沒有分類 " + tag);
  }
  const offset = (current - 1) * PAGE_SIZE;
  if (offset >= MAX_OFFSET) {
    return { items: [], hasMore: false };
  }
  const listed = flatList(tag, offset);
  if (listed.models.length === 0 && current > 1) {
    return { items: [], hasMore: false };
  }
  const items = [];
  for (let i = 0; i < listed.models.length; i++) {
    const model = listed.models[i];
    if (text(model.username).trim() === "") {
      continue;
    }
    rememberModel(model);
    items.push(modelToDrama(model));
  }
  const total = listed.total > 0 ? listed.total : MAX_OFFSET;
  const reached = offset + listed.models.length;
  return {
    items: items,
    hasMore: items.length > 0 && reached < total && reached < MAX_OFFSET,
  };
}

function search(page, query) {
  const current = normalizePage(page);
  const rawQuery = text(query).trim();
  const keyword = rawQuery.toLowerCase();
  if (keyword === "") {
    return { items: [], hasMore: false };
  }
  if (current > 1) {
    return { items: [], hasMore: false };
  }
  const items = [];
  const seen = {};
  if (/^[a-z0-9_-]{3,40}$/.test(keyword)) {
    let direct = null;
    try {
      direct = parseProfile(fetchProfile(rawQuery), rawQuery);
    } catch (error) {
      direct = null;
    }
    if (direct && text(direct.username).toLowerCase() === keyword) {
      rememberModel(direct);
      seen[keyword] = true;
      items.push(modelToDrama(direct));
    }
  }
  let pool = [];
  try {
    pool = blockList(categoryTag(""));
  } catch (error) {
    pool = [];
  }
  try {
    const first = flatList(categoryTag(""), 0);
    for (let i = 0; i < first.models.length; i++) {
      pool.push(first.models[i]);
    }
  } catch (error) {
    if (pool.length === 0 && items.length === 0) {
      throw error;
    }
  }
  const models = dedupe(pool);
  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    const username = text(model.username);
    const key = username.toLowerCase();
    if (seen[key] || key.indexOf(keyword) < 0) {
      continue;
    }
    seen[key] = true;
    rememberModel(model);
    items.push(modelToDrama(model));
    if (items.length >= PAGE_SIZE) {
      break;
    }
  }
  return { items: items, hasMore: false };
}

function fetchProfile(username) {
  const url = BASE + "/" + encodeURIComponent(username);
  const result = host.fetch({
    url: url,
    headers: {
      Accept: HTML_ACCEPT,
      "Accept-Language": "en-US,en;q=0.9",
      Referer: REFERER,
      "User-Agent": USER_AGENT,
    },
    acceptStatus: [400, 403, 404, 429, 500, 502, 503],
  });
  if (!result || result.status !== 200) {
    return "";
  }
  return text(result.body);
}

function readFlag(scope, key) {
  const found = new RegExp('"' + key + '":(true|false)').exec(scope);
  return found ? found[1] === "true" : null;
}

function readText(scope, key) {
  const found = new RegExp('"' + key + '":"([^"]*)"').exec(scope);
  return found ? text(found[1]) : "";
}

function readNumber(scope, key) {
  const found = new RegExp('"' + key + '":(\\d+)').exec(scope);
  return found ? num(found[1], 0) : 0;
}

function parseProfile(html, username) {
  if (html === "") {
    return null;
  }
  const marker = '"username":"' + username + '"';
  let anchor = html.indexOf(marker);
  let actual = username;
  if (anchor < 0) {
    const lowered = html.toLowerCase();
    anchor = lowered.indexOf(marker.toLowerCase());
    if (anchor < 0) {
      return null;
    }
    actual = html.slice(anchor + '"username":"'.length, anchor + '"username":"'.length + 64);
    const end = actual.indexOf('"');
    actual = end >= 0 ? actual.slice(0, end) : "";
    if (actual === "") {
      return null;
    }
  }
  let depth = 0;
  let start = -1;
  const limit = anchor - 40000 < 0 ? 0 : anchor - 40000;
  for (let i = anchor; i >= limit; i--) {
    const ch = html.charAt(i);
    if (ch === "}") {
      depth++;
    } else if (ch === "{") {
      if (depth === 0) {
        start = i;
        break;
      }
      depth--;
    }
  }
  if (start < 0) {
    return null;
  }
  const scope = html.slice(start, start + 24000);
  const id = readNumber(scope, "id");
  if (id <= 0) {
    return null;
  }
  const model = {
    id: id,
    username: actual,
    status: readText(scope, "status"),
    streamName: readText(scope, "streamName"),
    snapshotTimestamp: text(readNumber(scope, "snapshotTimestamp")),
    country: readText(scope, "country"),
    genderGroup: readText(scope, "genderGroup"),
    viewersCount: readNumber(scope, "viewersCount"),
    isHd: readFlag(scope, "isHd"),
    isNew: readFlag(scope, "isNew"),
    isVr: readFlag(scope, "isVr"),
    isLive: readFlag(scope, "isLive"),
    isOnline: readFlag(scope, "isOnline"),
    doPrivate: readFlag(scope, "doPrivate"),
    doSpy: readFlag(scope, "doSpy"),
  };
  if (model.streamName === "") {
    model.streamName = text(id);
  }
  return model;
}

function locateModel(username) {
  let htmlModel = null;
  try {
    htmlModel = parseProfile(fetchProfile(username), username);
  } catch (error) {
    htmlModel = null;
  }
  if (htmlModel) {
    rememberModel(htmlModel);
    return htmlModel;
  }
  const cached = recallModel(username);
  if (cached) {
    return cached;
  }
  const pages = [0, PAGE_SIZE, PAGE_SIZE * 2];
  for (let i = 0; i < pages.length; i++) {
    let listed = null;
    try {
      listed = flatList(categoryTag(""), pages[i]);
    } catch (error) {
      listed = null;
    }
    if (!listed) {
      continue;
    }
    for (let j = 0; j < listed.models.length; j++) {
      const model = listed.models[j];
      if (text(model.username) === username) {
        rememberModel(model);
        return model;
      }
    }
  }
  let blocks = [];
  try {
    blocks = blockList(categoryTag(""));
  } catch (error) {
    blocks = [];
  }
  for (let k = 0; k < blocks.length; k++) {
    if (text(blocks[k].username) === username) {
      rememberModel(blocks[k]);
      return blocks[k];
    }
  }
  return null;
}

function detail(sourceId) {
  const username = text(sourceId).trim();
  if (username === "") {
    throw new Error("StripChat 主播 ID 為空");
  }
  const model = locateModel(username);
  if (!model) {
    throw new Error("StripChat 沒有找到主播 " + username + "（可能已下線）");
  }
  const drama = modelToDrama(model);
  const state = liveState(model);
  const streamId = text(model.streamName) !== "" ? text(model.streamName) : text(model.id);
  const chapters = [];
  if (streamId !== "") {
    chapters.push({
      id: host.chapterId(username, "live"),
      source: host.source,
      title: state.live ? "直播" : "主播已離線",
      currentEpisode: 1,
      videoUrl: BASE + "/live/" + encodeURIComponent(username) + "/" + streamId,
      referer: BASE + "/" + encodeURIComponent(username),
      vip: state.badge === "私密中",
    });
  }
  return { drama: drama, chapters: chapters };
}

function parseStreamUrl(videoUrl) {
  const value = text(videoUrl);
  const found = /\/live\/([^\/]+)\/([^\/\?]+)/.exec(value);
  if (!found) {
    return null;
  }
  return {
    username: decodeURIComponent(found[1]),
    streamId: text(found[2]).replace(/[^0-9A-Za-z_-]/g, ""),
  };
}

function qualityOf(description) {
  const found = /RESOLUTION=\d+x(\d+)/.exec(text(description));
  return found ? num(found[1], 0) : 0;
}

function withKey(url, key) {
  const value = text(url).trim();
  if (value === "") {
    return "";
  }
  const base = value.replace(/[?&]psch=[^&]*/g, "").replace(/[?&]pkey=[^&]*/g, "");
  const join = base.indexOf("?") >= 0 ? "&" : "?";
  return base + join + "psch=v2&pkey=" + (key || MEDIA_KEY);
}

function mouflonKeys(body) {
  const keys = [];
  const seen = {};
  const pattern = /#EXT-X-MOUFLON:PSCH:v2:([A-Za-z0-9]+)/g;
  let found = null;
  while ((found = pattern.exec(text(body))) !== null) {
    if (!seen[found[1]]) {
      seen[found[1]] = true;
      keys.push(found[1]);
    }
  }
  return keys;
}

function fetchMaster(streamId) {
  const url =
    CDN_MASTER + "/hls/" + streamId + "/master/" + streamId + "_auto.m3u8?playlistType=standard";
  const result = host.fetch({
    url: url,
    headers: { Referer: REFERER, "User-Agent": USER_AGENT },
    acceptStatus: [400, 403, 404, 429, 500, 502, 503],
  });
  if (!result || result.status !== 200) {
    throw new Error("StripChat 直播流讀取失敗（" + ((result && result.status) || 0) + "）");
  }
  return text(result.body);
}

function masterVariants(body) {
  const lines = text(body).split("\n");
  const variants = [];
  let pending = "";
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.indexOf("#EXT-X-STREAM-INF") === 0) {
      pending = line;
      continue;
    }
    if (line === "" || line.charAt(0) === "#") {
      continue;
    }
    if (pending !== "") {
      variants.push({
        url: line,
        quality: qualityOf(pending),
      });
      pending = "";
    }
  }
  variants.sort(function (left, right) {
    return right.quality - left.quality;
  });
  return variants;
}

function probeVariants(variants, key, referer) {
  const playable = [];
  for (let i = 0; i < variants.length; i++) {
    const item = variants[i];
    const url = withKey(item.url, key);
    const result = host.fetch({
      url: url,
      headers: { Referer: referer, "User-Agent": USER_AGENT },
      acceptStatus: [400, 403, 404, 429, 500, 502, 503],
    });
    const body = text(result && result.body);
    if (!(result && result.status === 200 && body.indexOf("EXTINF") >= 0 && body.indexOf("media.mp4") < 0)) {
      continue;
    }
    const initFound = /#EXT-X-MAP:URI="([^"]+)"/.exec(body);
    if (initFound) {
      const initResult = host.fetch({
        url: initFound[1],
        headers: { Referer: referer, "User-Agent": USER_AGENT },
        acceptStatus: [400, 403, 404, 429, 500, 502, 503],
      });
      if (!(initResult && initResult.status === 200)) {
        continue;
      }
    }
    playable.push({ url: url, quality: item.quality });
  }
  return playable;
}

function resolveMedia(task) {
  const chapter = (task && task.chapter) || {};
  let parsed = parseStreamUrl(chapter.videoUrl);
  if (!parsed || parsed.streamId === "") {
    const found = /stripchat\.com\/([A-Za-z0-9_-]+)/.exec(text(chapter.referer));
    if (found) {
      const model = recallModel(found[1]);
      if (model) {
        parsed = {
          username: found[1],
          streamId: text(model.streamName) !== "" ? text(model.streamName) : text(model.id),
        };
      }
    }
  }
  if (!parsed || parsed.streamId === "") {
    throw new Error("StripChat 沒有拿到這場直播的播放資訊");
  }
  const master = fetchMaster(parsed.streamId);
  const rawVariants = masterVariants(master);
  if (rawVariants.length === 0) {
    throw new Error("這個主播目前沒有可播放的畫面");
  }
  const pageReferer = BASE + "/" + encodeURIComponent(parsed.username);
  // MEDIA_KEY is the player pkey that yields real segments; MOUFLON values in
  // the master are key material that only returns placeholder playlists when
  // used directly, so they are only last-resort fallbacks (probe-validated).
  const keys = [MEDIA_KEY];
  const mouflon = mouflonKeys(master);
  for (let i = 0; i < mouflon.length; i++) {
    if (keys.indexOf(mouflon[i]) < 0) {
      keys.push(mouflon[i]);
    }
  }
  let variants = [];
  for (let k = 0; k < keys.length && variants.length === 0; k++) {
    variants = probeVariants(rawVariants, keys[k], pageReferer);
  }
  if (variants.length === 0) {
    throw new Error("這個主播目前沒有公開畫面（可能已轉私密或剛下線）");
  }
  const credentials = {
    referer: pageReferer,
    origin: BASE,
    userAgent: USER_AGENT,
  };
  const media = {
    url: variants[0].url,
    referer: pageReferer,
    credentials: credentials,
    quality: variants[0].quality,
    variants: [],
  };
  for (let i = 0; i < variants.length; i++) {
    media.variants.push({
      url: variants[i].url,
      quality: variants[i].quality,
      referer: pageReferer,
      credentials: credentials,
    });
  }
  return media;
}

module.exports = {
  categories: categories,
  validCategory: validCategory,
  catalogPage: catalogPage,
  search: search,
  detail: detail,
  resolveMedia: resolveMedia,
};
