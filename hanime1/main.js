const siteBaseUrl = "https://hanime1.me";
const sourceName = "Hanime1";
const userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function attr(node, name) {
  return node && node.attrs ? node.attrs[name] || "" : "";
}

function hasClass(node, name) {
  return attr(node, "class").split(/\s+/).includes(name);
}

function select(root, matches) {
  const found = [];
  const pending = root ? [root] : [];
  while (pending.length > 0) {
    const node = pending.pop();
    if (matches(node)) {
      found.push(node);
    }
    const children = node.children || [];
    for (let index = children.length - 1; index >= 0; index--) {
      pending.push(children[index]);
    }
  }
  return found;
}

function text(node) {
  if (!node || node.tag === "script" || node.tag === "style") {
    return "";
  }
  return (node.text || "") + (node.children || []).map(text).join("");
}

function clean(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function httpUrl(raw, base) {
  if (typeof raw !== "string" || raw.trim() === "" || raw.length > 8192) {
    return null;
  }
  try {
    const parsed = host.parseUrl(host.resolveUrl(base || siteBaseUrl + "/", raw.trim()));
    return (parsed.scheme === "https" || parsed.scheme === "http") && parsed.hostname && !parsed.userInfo ? parsed : null;
  } catch (error) {
    return null;
  }
}

function siteUrl(raw, base) {
  const parsed = httpUrl(raw, base);
  return parsed && parsed.scheme === "https" && (!parsed.port || parsed.port === "443") &&
    ["hanime1.me", "www.hanime1.me"].includes(parsed.hostname.toLowerCase()) ? parsed : null;
}

function queryValue(query, name) {
  for (const part of String(query || "").split("&")) {
    const separator = part.indexOf("=");
    try {
      const key = decodeURIComponent((separator < 0 ? part : part.slice(0, separator)).replace(/\+/g, " "));
      if (key === name) {
        return decodeURIComponent((separator < 0 ? "" : part.slice(separator + 1)).replace(/\+/g, " "));
      }
    } catch (error) {
      return "";
    }
  }
  return "";
}

function numericId(value) {
  return typeof value === "string" && /^[1-9][0-9]{0,19}$/.test(value);
}

function videoId(raw) {
  const parsed = siteUrl(raw);
  const id = parsed && parsed.path === "/watch" ? queryValue(parsed.query, "v") : "";
  return numericId(id) ? id : "";
}

function watchUrl(id) {
  if (!numericId(id)) {
    throw new Error("Hanime1 视频 ID 无效");
  }
  return siteBaseUrl + "/watch?v=" + id;
}

function genreValue(category) {
  if (typeof category !== "string" || !category.startsWith("genre:") || category.length > 800) {
    return "";
  }
  try {
    const genre = decodeURIComponent(category.slice(6));
    return genre.length > 0 && genre.length <= 80 && !/[\x00-\x1f\x7f]/.test(genre) &&
      "genre:" + encodeURIComponent(genre) === category ? genre : "";
  } catch (error) {
    return "";
  }
}

function validCategory(category) {
  return category === "" || genreValue(category) !== "";
}

// Filter framework: option values are the site's own dropdown values, taken
// verbatim from the 2026-11-25 archived /search page and the site's app.js
// handlers (clicking an option sets the hidden #sort/#date/#duration input
// to the option's data-value and submits the GET form to /search).
// The 標籤 (tags) dropdown is deliberately NOT offered: hundreds of tags.
const SORT_OPTIONS = ["最新上市", "最新上傳", "本日排行", "本週排行", "本月排行", "觀看次數", "讚好比例", "時長最長", "他們在看"];
const DATE_OPTIONS = ["過去 24 小時", "過去 2 天", "過去 1 週", "過去 1 個月", "過去 3 個月", "過去 1 年"];
const DURATION_OPTIONS = ["1 分鐘 +", "5 分鐘 +", "10 分鐘 +", "20 分鐘 +", "30 分鐘 +", "60 分鐘 +", "0 - 10 分鐘", "0 - 20 分鐘"];

function filterOptions(values) {
  return [{ id: "", name: "全部" }].concat(values.map((value) => ({ id: value, name: value })));
}

function filterPick(picks, group, allowed) {
  if (!picks || typeof picks !== "object") {
    return "";
  }
  const value = picks[group];
  return typeof value === "string" && allowed.indexOf(value) >= 0 ? value : "";
}

function filters(category) {
  if (!validCategory(category)) {
    return [];
  }
  return [
    { id: "sort", name: "排序方式", options: filterOptions(SORT_OPTIONS) },
    { id: "date", name: "發佈日期", options: filterOptions(DATE_OPTIONS) },
    { id: "duration", name: "時長", options: filterOptions(DURATION_OPTIONS) },
  ];
}

function applyFilterPicks(params, picks) {
  const sort = filterPick(picks, "sort", SORT_OPTIONS);
  const date = filterPick(picks, "date", DATE_OPTIONS);
  const duration = filterPick(picks, "duration", DURATION_OPTIONS);
  if (sort) {
    params.sort = sort;
  }
  if (date) {
    params.date = date;
  }
  if (duration) {
    params.duration = duration;
  }
  return params;
}

function fetchPage(address, noCache) {
  const response = host.fetchText({ url: address, referer: siteBaseUrl + "/", userAgent, noCache: noCache === true });
  const requested = siteUrl(address);
  const actual = siteUrl(response.url || address);
  if (!actual || actual.path !== requested.path) {
    throw new Error("Hanime1 页面发生跳转，请在站点确认访问权限");
  }
  for (const key of ["v", "query", "genre", "page", "sort", "date", "duration"]) {
    const expected = queryValue(requested.query, key) || (key === "page" ? "1" : "");
    const received = queryValue(actual.query, key) || (key === "page" ? "1" : "");
    if (expected !== received) {
      throw new Error("Hanime1 返回的页面与请求不一致");
    }
  }
  return host.parseHtml(response.body);
}

function categories(force) {
  const root = fetchPage(siteBaseUrl + "/search", force);
  const found = [];
  const seen = new Set();
  for (const anchor of select(root, (node) => node.tag === "a" &&
    (hasClass(node, "nav-desktop-items") || hasClass(node, "home-genre-tabs")))) {
    const parsed = siteUrl(attr(anchor, "href"));
    const genre = parsed && parsed.path === "/search" ? queryValue(parsed.query, "genre") : "";
    const id = "genre:" + encodeURIComponent(genre);
    if (genreValue(id) === "" || seen.has(id)) {
      continue;
    }
    seen.add(id);
    found.push({ id, name: genre });
  }
  if (found.length === 0) {
    throw new Error("Hanime1 未返回可识别的分类，请确认页面结构或访问权限");
  }
  return found;
}

function drama(id, title, cover, intro) {
  return {
    id: host.dramaId(id), source: host.source, sourceId: id,
    title, name: title, cover, coverUrl: cover, intro: intro || "", desc: intro || "",
    channelName: sourceName, totalEpisode: 1, episodeCount: 1,
  };
}

function coverUrl(raw) {
  const parsed = httpUrl(raw);
  return parsed ? parsed.href : "";
}

function listing(page, params) {
  if (!Number.isInteger(page) || page < 1 || page > 100000) {
    throw new Error("Hanime1 页码无效");
  }
  const query = Object.assign({}, params, { page: String(page) });
  const address = siteBaseUrl + "/search?" + Object.keys(query)
    .map((key) => encodeURIComponent(key) + "=" + encodeURIComponent(query[key])).join("&");
  const root = fetchPage(address, false);
  const scope = select(root, (node) => attr(node, "id") === "home-rows-wrapper" && hasClass(node, "search-rows-wrapper"))[0];
  if (!scope) {
    throw new Error("Hanime1 未返回搜索列表，请确认页面结构或访问权限");
  }
  const items = [];
  const seen = new Set();
  const cards = select(scope, (node) => hasClass(node, "video-item-container") ||
    (node.tag === "a" && (node.children || []).some((child) => hasClass(child, "home-rows-videos-div") && hasClass(child, "search-videos"))));
  for (const card of cards) {
    const portrait = card.tag === "a";
    const anchor = portrait ? card : select(card, (node) => node.tag === "a" && hasClass(node, "video-link") && videoId(attr(node, "href")) !== "")[0];
    const id = videoId(attr(anchor, "href"));
    if (id === "" || seen.has(id)) {
      continue;
    }
    const titleNode = select(anchor, (node) => hasClass(node, portrait ? "home-rows-videos-title" : "title"))[0];
    const title = clean(text(titleNode)) || clean(attr(card, "title"));
    if (!title) {
      throw new Error("Hanime1 视频卡片缺少标题，请确认页面结构");
    }
    const image = select(anchor, (node) => node.tag === "img" && (portrait || hasClass(node, "main-thumb")))[0];
    const cover = coverUrl(attr(image, "data-src")) || coverUrl(attr(image, "data-original")) || coverUrl(attr(image, "src"));
    seen.add(id);
    items.push(drama(id, title, cover));
  }
  let hasMore = false;
  for (const anchor of select(root, (node) => node.tag === "a" && hasClass(node, "page-link"))) {
    const parsed = siteUrl(attr(anchor, "href"), address);
    if (!parsed || parsed.path !== "/search" ||
      queryValue(parsed.query, "query") !== (params.query || "") ||
      queryValue(parsed.query, "genre") !== (params.genre || "") ||
      queryValue(parsed.query, "sort") !== (params.sort || "") ||
      queryValue(parsed.query, "date") !== (params.date || "") ||
      queryValue(parsed.query, "duration") !== (params.duration || "")) {
      continue;
    }
    const next = queryValue(parsed.query, "page");
    if (/^[1-9][0-9]{0,5}$/.test(next) && Number(next) > page) {
      hasMore = true;
    }
  }
  if (items.length === 0 && (hasMore || select(scope, (node) => node.tag === "a" && videoId(attr(node, "href")) !== "").length > 0)) {
    throw new Error("Hanime1 列表中存在视频或下一页，但未解析到有效卡片");
  }
  return { items, hasMore };
}

function catalogPage(page, category, picks) {
  if (!validCategory(category)) {
    throw new Error("Hanime1 分类无效");
  }
  const params = category === "" ? {} : { genre: genreValue(category) };
  return listing(page, applyFilterPicks(params, picks));
}

function search(page, query, picks) {
  const keyword = clean(query);
  if (!keyword) {
    return { items: [], hasMore: false };
  }
  if (keyword.length > 200 || /[\x00-\x1f\x7f]/.test(keyword)) {
    throw new Error("Hanime1 搜索词无效");
  }
  return listing(page, applyFilterPicks({ query: keyword }, picks));
}

function detailPage(id) {
  const root = fetchPage(watchUrl(id), true);
  const metadata = {};
  for (const node of select(root, (entry) => entry.tag === "meta")) {
    const key = attr(node, "property") || attr(node, "name");
    if (key.startsWith("og:")) {
      metadata[key] = attr(node, "content");
    }
  }
  if (videoId(metadata["og:url"]) !== id) {
    throw new Error("Hanime1 详情与请求的视频 ID 不一致");
  }
  const player = select(root, (node) => node.tag === "video" && attr(node, "id") === "player")[0];
  const titleNode = select(root, (node) => attr(node, "id") === "shareBtn-title")[0];
  const title = clean(text(titleNode)) || clean(metadata["og:title"]);
  if (!player || !title) {
    throw new Error("Hanime1 详情缺少播放器或标题，请在站点确认访问权限");
  }
  return { player, metadata, title, root };
}

function tagName(raw) {
  let name = clean(raw);
  name = name.replace(/^#\s*/, "");
  name = name.replace(/\s*\(\d+\)$/, "");
  return name;
}

// Tags live in div.video-tags-wrapper as div.single-video-tag > a.
// Two shapes: hashtag links (/search?query=X, text "# X") and tag links
// (/search?tags[]=X, text "X (N)" with the usage count). The login-gated
// add button has no href and is skipped. Tag taps in the app open the
// search page with the tag text, which search() answers by keyword.
function detailTags(root) {
  const tags = [];
  const seen = new Set();
  const scope = select(root, (node) => hasClass(node, "video-tags-wrapper"))[0];
  if (!scope) {
    return tags;
  }
  for (const anchor of select(scope, (node) => node.tag === "a")) {
    const parsed = siteUrl(attr(anchor, "href"));
    if (!parsed || parsed.path !== "/search") {
      continue;
    }
    const name = tagName(text(anchor));
    if (!name || name.length > 80 || seen.has(name)) {
      continue;
    }
    seen.add(name);
    tags.push(name);
    if (tags.length >= 24) {
      break;
    }
  }
  return tags;
}

function detail(sourceId) {
  const page = detailPage(sourceId);
  const cover = coverUrl(page.metadata["og:image"]) || coverUrl(attr(page.player, "poster"));
  const item = drama(sourceId, page.title, cover, clean(page.metadata["og:description"]));
  item.tags = detailTags(page.root);
  return {
    drama: item,
    chapters: [{
      // Plain-number episode titles only (user rule 2026-12-03): a single
      // movie chapter is "1".
      id: host.chapterId(sourceId, "1"), source: host.source, title: "1", currentEpisode: 1,
      videoUrl: watchUrl(sourceId), referer: siteBaseUrl + "/",
    }],
  };
}

function resolveMedia(task) {
  const prefix = host.source + ":";
  const id = typeof task.dramaId === "string" && task.dramaId.startsWith(prefix) ? task.dramaId.slice(prefix.length) : "";
  if (!numericId(id) || !task.chapter || videoId(task.chapter.videoUrl) !== id) {
    throw new Error("Hanime1 播放任务与视频 ID 不一致，请重新获取详情");
  }
  const page = detailPage(id);
  const seconds = Number(page.metadata["og:video:duration"]);
  const durationMs = Number.isFinite(seconds) && seconds > 0 && seconds <= 86400 ? Math.round(seconds * 1000) : 0;
  const variants = [];
  const seen = new Set();
  for (const source of select(page.player, (node) => node.tag === "source")) {
    const parsed = httpUrl(attr(source, "src"));
    if (!parsed || parsed.scheme !== "https" || parsed.hostname.toLowerCase() !== "vdownload.hembed.com" ||
      (parsed.port && parsed.port !== "443") || attr(source, "type").toLowerCase() !== "video/mp4" || !/\.mp4$/i.test(parsed.path) || seen.has(parsed.href)) {
      continue;
    }
    const size = attr(source, "size");
    const quality = /^[1-9][0-9]{1,3}$/.test(size) ? Number(size) : 0;
    seen.add(parsed.href);
    variants.push({ url: parsed.href, referer: watchUrl(id), quality, durationMs });
  }
  if (variants.length === 0) {
    throw new Error("Hanime1 未返回支持的 MP4 地址，请确认访问权限或媒体域名是否变化");
  }
  variants.sort((left, right) => right.quality - left.quality);
  return Object.assign({}, variants[0], { variants });
}

// Extended module API (manifest capabilities: suggestions,
// recommendations, cover, metadata). catalogState is deliberately not
// implemented (the module keeps no learned state) and continuousFeed
// stays paged (?page=N with link-derived hasMore).

const suggestionLimit = 10;
const suggestionCacheMs = 2 * 60 * 1000;

function suggestions(query) {
  // Fires while typing: cache-first, one page-1 search, and fail soft
  // with [] on any error (fetchPage throws on redirect/param mismatch).
  try {
    const keyword = clean(query);
    if (!keyword || keyword.length > 200) {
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
      } else if (Array.isArray(cached)) {
        return cached;
      }
    } catch (error) {
      // No host cache (or a stale entry): fall through to the live search.
    }
    const result = search(1, keyword);
    const names = [];
    const seenNames = new Set();
    for (const item of result.items) {
      if (names.length >= suggestionLimit) {
        break;
      }
      const title = item && typeof item.title === "string" ? item.title : "";
      if (!title || title === keyword || seenNames.has(title)) {
        continue;
      }
      seenNames.add(title);
      names.push(title);
    }
    try {
      host.cacheSet(cacheKey, JSON.stringify(names), suggestionCacheMs);
    } catch (error) {
      // Caching is best-effort; the live result above still stands.
    }
    return names;
  } catch (error) {
    return [];
  }
}

function recommendationPage(cursor) {
  if (cursor === null || cursor === undefined) {
    return 1;
  }
  const value = typeof cursor === "object" && !Array.isArray(cursor) ? cursor.page : cursor;
  if (value === null || value === undefined) {
    return 1;
  }
  if (!Number.isInteger(value) || value < 1 || value > 100000) {
    throw new Error("Hanime1 推荐分页标记无效");
  }
  return value;
}

function recommendationGenre(genre) {
  // The app's recommend feed always passes "find_drama"; "" is the
  // default trending rail (no genre param). Only a valid genre:<value>
  // id as produced by categories() selects a genre rail; anything
  // else ("find_drama", non-strings, malformed genre: values that
  // genreValue() rejects) falls back to "" instead of throwing, so a
  // throw here can never kill the source. Quick call, no network.
  if (genre === "" || genre === null || genre === undefined) {
    return "";
  }
  if (typeof genre !== "string" || !genre.startsWith("genre:") || genreValue(genre) === "") {
    return "";
  }
  return genre;
}

// Quick call (5 s app timeout): validation only, no network.
function validRecommendation(genre, cursor) {
  recommendationGenre(genre);
  recommendationPage(cursor);
  return null;
}

// Recommendations reuse listing() unchanged with the site's trending
// sort （本週排行）. genre "" (including the app's "find_drama" token
// and any unknown/malformed value, via recommendationGenre) is the
// default rail with no genre param; a valid genre:<value> id adds
// the genre param. cursor is the page number; seen ids (full drama
// ids from the app) are filtered out.
const recommendationSort = "本週排行";

function recommendations(genre, cursor, seen) {
  const category = recommendationGenre(genre);
  const page = recommendationPage(cursor);
  const params = { sort: recommendationSort };
  if (category !== "") {
    const value = genreValue(category);
    if (value !== "") {
      params.genre = value;
    }
  }
  const result = listing(page, params);
  const exclude = new Set();
  if (Array.isArray(seen)) {
    for (const entry of seen) {
      if (typeof entry === "string" && entry !== "") {
        exclude.add(entry);
        const tail = entry.split(":").pop();
        if (tail) {
          exclude.add(tail);
        }
      }
    }
  }
  const items = result.items.filter((item) => !exclude.has(item.id) && !exclude.has(item.sourceId));
  return { items, cursor: page + 1, hasMore: result.hasMore };
}

function extendedSourceId(drama, sourceID) {
  if (typeof sourceID === "string" && sourceID.trim() !== "") {
    return sourceID.trim();
  }
  if (drama && typeof drama === "object" && typeof drama.sourceId === "string" && drama.sourceId.trim() !== "") {
    return drama.sourceId.trim();
  }
  return "";
}

function coverAddress(drama, sourceID) {
  if (drama && typeof drama === "object") {
    const existing = coverUrl(drama.cover) || coverUrl(drama.coverUrl);
    if (existing !== "") {
      return existing;
    }
  }
  const sourceId = extendedSourceId(drama, sourceID);
  if (!numericId(sourceId)) {
    throw new Error("Hanime1 视频 ID 无效");
  }
  const page = detailPage(sourceId);
  return coverUrl(page.metadata["og:image"]) || coverUrl(attr(page.player, "poster"));
}

// Quick call (5 s app timeout): no network. The app passes a
// LibraryDrama whose synopsis field is "description"; desc/intro are
// checked as well so a Drama-shaped argument still works. Cards carry
// title/cover only; detail() adds desc (og:description) + tags. Detail
// has no onlineDate, so it is deliberately not keyed on.
function needsExtraMetadata(drama) {
  if (!drama || typeof drama !== "object") {
    return false;
  }
  const synopsis = [drama.description, drama.desc, drama.intro]
    .find((value) => typeof value === "string" && value.trim() !== "");
  const hasTags = Array.isArray(drama.tags) && drama.tags.length > 0;
  return synopsis === undefined || !hasTags;
}

function extraMetadata(drama, sourceID) {
  const sourceId = extendedSourceId(drama, sourceID);
  if (!numericId(sourceId)) {
    return null;
  }
  try {
    const page = detailPage(sourceId);
    const patch = { id: host.dramaId(sourceId), source: host.source, sourceId };
    const description = clean(page.metadata["og:description"]);
    if (description !== "") {
      patch.desc = description;
      patch.intro = description;
    }
    const tags = detailTags(page.root);
    if (tags.length > 0) {
      patch.tags = tags;
    }
    const cover = coverUrl(page.metadata["og:image"]) || coverUrl(attr(page.player, "poster"));
    if (cover !== "") {
      patch.cover = cover;
      patch.coverUrl = cover;
    }
    return Object.keys(patch).length > 3 ? patch : null;
  } catch (error) {
    return null;
  }
}

module.exports = { validCategory, categories, filters, catalogPage, search, detail, resolveMedia, suggestions, validRecommendation, recommendations, coverAddress, needsExtraMetadata, extraMetadata };
