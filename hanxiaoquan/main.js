const siteBaseUrl = "https://www.jennyhow.com";
const userAgent = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
const pageSize = 24;
const sourceName = "韩小圈";

const categories = [
  { id: "1", name: "最新韩剧" },
  { id: "2", name: "韩国电影" },
  { id: "3", name: "韩国综艺" },
  { id: "4", name: "韩国动漫" },
];

const cardPicPattern = /<a href="\/hanxiaoquan\/(\d+)\.html"[^>]*title="([^"]*)"[^>]*class="module-item-pic"/gis;
const cardImagePattern = /<img[^>]*data-src="([^"]+)"/is;
const cardTextPattern = /<a href="\/hanxiaoquan\/\d+\.html"[^>]*class="module-item-title"[^>]*>([^<]*)<\/a>/is;
const cardNotePattern = /class="module-item-text"[^>]*>([^<]*)</is;
const adTextPattern = /@[^@]{1,60}@/g;
const titlePattern = /<h1 class="page-title"[^>]*>(.*?)<\/h1>/is;
const ogImagePattern = /property="og:image"\s+content="([^"]+)"/is;
const coverSourcePattern = /<div class="video-cover">.*?<img[^>]*data-src="([^"]+)"/is;
const infoItemPattern = /<span class="video-info-itemtitle">([^<]*)<\/span>\s*<div class="video-info-item[^"]*">(.*?)<\/div>/gis;
const lineTabPattern = /href="#playlist(\d+)"[^>]*>\s*<i[^>]*><\/i>\s*([^<]+)/gis;
const episodePattern = /<a title="([^"]*)" href="(\/play\/\d+-\d+-\d+\.html)"/gis;
const nowPattern = /var\s+now\s*=\s*["']([^"']+)["']/is;
const mediaPattern = /https?:\/\/[^"'\s<>\\]+\.(?:m3u8|mp4)(?:\?[^"'\s<>\\]*)?/i;
const browserCheckPattern = /document\.cookie="(idc_search_browser=[0-9a-f]+)/;
const tagPattern = /<[^>]+>/g;
const leadingNumberPattern = /(\d+)/;

const namedEntities = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&apos;": "'", "&#39;": "'", "&nbsp;": " " };

function truncate(text, limit) {
  const trimmed = text.trim();
  const characters = Array.from(trimmed);
  return characters.length <= limit ? trimmed : characters.slice(0, limit).join("") + "...";
}

function unescapeHtml(text) {
  for (let round = 0; round < 3; round++) {
    const next = text
      .replace(/&(?:amp|lt|gt|quot|apos|#39|nbsp);/g, (entity) => namedEntities[entity])
      .replace(/&#x([0-9a-fA-F]+);/g, (entity, hex) => String.fromCodePoint(parseInt(hex, 16)))
      .replace(/&#(\d+);/g, (entity, decimal) => String.fromCodePoint(parseInt(decimal, 10)));
    if (next === text) {
      break;
    }
    text = next;
  }
  return text;
}

function clean(text) {
  if (!text) {
    return "";
  }
  return unescapeHtml(text.replace(tagPattern, ""))
    .replace(/　/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .join(" ");
}

function validCategory(category) {
  if (category === "") {
    return true;
  }
  return category.length <= 8 && !/[|/\\\x00\r\n]/.test(category) && categories.some((entry) => entry.id === category);
}

function numericId(value) {
  const trimmed = value.trim();
  return /^\d{1,12}$/.test(trimmed) && parseInt(trimmed, 10) > 0;
}

function parseHttpUrl(raw) {
  let parsed;
  try {
    parsed = host.parseUrl(raw);
  } catch (failure) {
    return null;
  }
  const http = parsed.scheme === "https" || parsed.scheme === "http";
  return http && parsed.hostname !== "" && !parsed.userInfo ? parsed : null;
}

function fixUrl(raw) {
  raw = raw.trim();
  if (raw === "") {
    return "";
  }
  if (raw.startsWith("//")) {
    raw = "https:" + raw;
  } else if (raw.startsWith("/")) {
    raw = siteBaseUrl + raw;
  }
  const parsed = parseHttpUrl(raw);
  return parsed ? parsed.href : "";
}

function playUrl(href) {
  href = href.trim();
  if (href === "") {
    return "";
  }
  if (!href.startsWith("http")) {
    href = siteBaseUrl + "/" + href.replace(/^\//, "");
  }
  const parsed = parseHttpUrl(href);
  if (!parsed) {
    return "";
  }
  const hostname = parsed.hostname.toLowerCase();
  if (hostname !== "jennyhow.com" && hostname !== "www.jennyhow.com") {
    return "";
  }
  if (!parsed.path.toLowerCase().endsWith(".html") || !parsed.path.includes("/play/")) {
    return "";
  }
  return parsed.href;
}

function get(path) {
  const url = path.startsWith("http") ? path : siteBaseUrl + path;
  return host.fetchText({ url, referer: siteBaseUrl + "/", userAgent }).body;
}

function parseCards(body) {
  const items = [];
  const seen = new Set();
  for (const match of body.matchAll(cardPicPattern)) {
    const id = match[1];
    let title = clean(match[2]);
    if (!numericId(id) || seen.has(id)) {
      continue;
    }
    const chunk = body.slice(match.index + match[0].length, match.index + match[0].length + 600);
    const coverMatch = chunk.match(cardImagePattern);
    const cover = coverMatch ? fixUrl(coverMatch[1]) : "";
    const noteMatch = chunk.match(cardNotePattern);
    const note = noteMatch ? clean(noteMatch[1]) : "";
    if (title === "") {
      const titleMatch = chunk.match(cardTextPattern);
      title = titleMatch ? clean(titleMatch[1]) : "";
    }
    if (title === "") {
      continue;
    }
    seen.add(id);
    items.push({
      id: host.dramaId(id),
      source: host.source,
      sourceId: id,
      title: truncate(title, 512),
      name: truncate(title, 512),
      cover,
      coverUrl: cover,
      channelName: sourceName,
      categoryName: "韩剧",
      remark: truncate(note, 64),
    });
    if (items.length > 500) {
      break;
    }
  }
  return items;
}

function pageCount(body, category, page, count) {
  const pattern = new RegExp("/hxq/" + category + "-(\\d+)\\.html", "gis");
  let maxPage = page;
  for (const match of body.matchAll(pattern)) {
    const value = parseInt(match[1], 10);
    if (value > maxPage && value < 100000) {
      maxPage = value;
    }
  }
  if (maxPage > page) {
    return maxPage;
  }
  return count >= pageSize ? page + 1 : page;
}

function infoFields(body) {
  const fields = {};
  for (const match of body.matchAll(infoItemPattern)) {
    const label = match[1].trim().replace(/：$/, "").trim();
    const value = clean(match[2]);
    if (label !== "" && value !== "" && !fields[label]) {
      fields[label] = value;
    }
  }
  return fields;
}

function pickPlaylist(body, sourceId) {
  const lineIds = [...new Set(Array.from(body.matchAll(lineTabPattern), (tab) => tab[1]))].sort();
  if (lineIds.length === 0) {
    lineIds.push("");
  }
  let best = [];
  for (const lineId of lineIds) {
    let segment = body;
    if (lineId !== "") {
      const marker = 'id="playlist' + lineId + '"';
      const start = body.indexOf(marker);
      if (start < 0) {
        continue;
      }
      segment = body.slice(start + marker.length);
      let end = segment.indexOf('id="playlist');
      if (end < 0) {
        end = segment.indexOf('class="module-footer"');
      }
      if (end >= 0) {
        segment = segment.slice(0, end);
      }
    }
    const chapters = [];
    const seenUrls = new Set();
    let index = 0;
    for (const episode of segment.matchAll(episodePattern)) {
      index++;
      let title = clean(episode[1]);
      const url = playUrl(episode[2]);
      if (url === "" || seenUrls.has(url)) {
        continue;
      }
      seenUrls.add(url);
      let order = index;
      const number = title.match(leadingNumberPattern);
      if (number && number[1].length <= 6) {
        const parsed = parseInt(number[1], 10);
        if (parsed > 0 && parsed <= 100000) {
          order = parsed;
        }
      }
      chapters.push({
        id: host.chapterId(sourceId, url),
        source: host.source,
        // Plain-number episode titles only (user rule 2026-12-03): order is
        // the episode number extracted from the site title (or list index).
        title: String(order),
        currentEpisode: order,
        videoUrl: "hanxiaoquan-play://" + url,
        pageUrl: url,
        referer: siteBaseUrl + "/",
      });
    }
    if (chapters.length > best.length) {
      best = chapters;
    }
  }
  if (best.length === 0) {
    throw new Error("韩小圈暂无可播放分集");
  }
  return best.sort((left, right) => left.currentEpisode - right.currentEpisode);
}

function getWithBrowserCheck(url) {
  let body = get(url);
  const browserCheck = body.match(browserCheckPattern);
  if (browserCheck) {
    const pass = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    body = host.fetchText({ url: url + "&_idc_pass=" + pass, referer: url, userAgent, cookie: browserCheck[1], noCache: true }).body;
  }
  return body;
}

function search(page, query) {
  query = query.trim();
  if (query === "" || query.length > 256) {
    throw new Error("韩小圈搜索关键词无效");
  }
  if (page > 1) {
    return { items: [], hasMore: false };
  }
  const url = siteBaseUrl + "/search.php?searchword=" + encodeURIComponent(query).replace(/%20/g, "+");
  return { items: parseCards(getWithBrowserCheck(url)), hasMore: false };
}

// Filter framework: filters(category) declares the groups below and the app
// passes the user's picks back as catalogPage's third argument, an object
// mapping group id -> chosen option id ("" or missing = default). The site's
// library pages link to /search.php?searchtype=5&tid=<category> with two
// dimensions: year=<YYYY|more> and order=time|hit|commend. With no picks the
// original /hxq/<category>.html path is used unchanged.
const sortOptions = [
  { id: "", name: "默认排序" },
  { id: "time", name: "时间排序" },
  { id: "hit", name: "人气排序" },
  { id: "commend", name: "评分排序" },
];
const fallbackYears = ["2025", "2024", "2023", "2022", "2021", "2020", "2019", "2018", "2017", "2016", "2015", "2014"];

function yearOptions(category) {
  const years = [];
  try {
    const body = get("/hxq/" + category + ".html");
    for (const match of body.matchAll(/[?&]year=(\d{4}|more)/g)) {
      if (!years.includes(match[1])) {
        years.push(match[1]);
      }
    }
  } catch (error) {
    // Fall back to the fixed list below.
  }
  const list = years.length > 0 ? years : fallbackYears.concat(["more"]);
  const options = [{ id: "", name: "全部年份" }];
  for (const year of list) {
    options.push({ id: year, name: year === "more" ? "更早" : year + "年" });
  }
  return options;
}

function filters(category) {
  if (!validCategory(category) || category === "") {
    return [];
  }
  try {
    return [
      { id: "year", name: "年份", options: yearOptions(category) },
      { id: "sort", name: "排序", options: sortOptions.slice() },
    ];
  } catch (error) {
    return [{ id: "sort", name: "排序", options: sortOptions.slice() }];
  }
}

function filterPick(picks, id, pattern) {
  if (!picks || typeof picks !== "object") {
    return "";
  }
  const value = picks[id];
  return typeof value === "string" && pattern.test(value) ? value : "";
}

function searchPageCount(body, page, count) {
  let maxPage = page;
  for (const match of body.matchAll(/search\.php\?page=(\d+)/g)) {
    const value = parseInt(match[1], 10);
    if (value > maxPage && value < 100000) {
      maxPage = value;
    }
  }
  if (maxPage > page) {
    return maxPage;
  }
  return count >= pageSize ? page + 1 : page;
}

function filteredCatalogPage(page, category, picks) {
  const year = filterPick(picks, "year", /^(?:\d{4}|more)$/);
  const order = filterPick(picks, "sort", /^(?:time|hit|commend)$/);
  if (year === "" && order === "") {
    return null;
  }
  let url = siteBaseUrl + "/search.php?page=" + page + "&searchtype=5&tid=" + category;
  if (order !== "") {
    url += "&order=" + order;
  }
  if (year !== "") {
    url += "&year=" + year;
  }
  const body = getWithBrowserCheck(url);
  const items = parseCards(body);
  if (items.length === 0) {
    return { items: [], hasMore: false };
  }
  return { items, hasMore: page < searchPageCount(body, page, items.length) };
}

// Extended module API (1.0.96): suggestions / recommendations / cover /
// metadata. suggestions is derived from search-result titles (stopgap per
// 2026-11-28 decision): the site's native MacCMS suggest endpoint
// (/index.php/ajax/suggest?mid=1&wd=..., bound by the site's own home.js
// as Suggest.Init('.mac_wd',1,'')) is connection-cut from the build VM's
// datacenter IP, so its response shape ({code:1, list:[{name,text}], url}
// per the site JS) still needs one in-app verification; once verified,
// the native endpoint can replace the derived implementation below.
// catalogState is pointless here (fully stateless module) and
// continuousFeed stays paged (/hxq/ paging is stable), so neither is set.

function recommendationPage(cursor) {
  if (cursor === null || cursor === undefined) {
    return 1;
  }
  if (typeof cursor !== "object" || Array.isArray(cursor)) {
    throw new Error("韩小圈推荐分页标记无效");
  }
  const page = cursor.page;
  if (page === undefined || page === null) {
    return 1;
  }
  if (!Number.isInteger(page) || page < 1 || page > 100000) {
    throw new Error("韩小圈推荐分页标记无效");
  }
  return page;
}

function recommendationCategory(genre) {
  const value = typeof genre === "string" ? genre.trim() : "";
  // The app's recommend feed always passes "find_drama" (and calls
  // validRecommendation first, ignoring its return — but a throw kills
  // the whole source). Unknown genres therefore fall back to the
  // default rail (categories[0], same as the empty-genre fallback)
  // instead of throwing. Known genres behave exactly as before.
  return categories.some((entry) => entry.id === value) ? value : categories[0].id;
}

// Quick call (5 s app timeout): validation only, no network.
function validRecommendation(genre, cursor) {
  recommendationCategory(genre);
  recommendationPage(cursor);
  return null;
}

// Recommendations reuse the site's own library sort links
// (/search.php?searchtype=5&tid=<category>&order=hit, 人气排序) through the
// same browser-check flow and card parser as the shipped search() and
// filtered catalog. Cursor carries the next page; seen ids (full drama ids
// from the app) are filtered out.
function recommendations(genre, cursor, seen) {
  const category = recommendationCategory(genre);
  const page = recommendationPage(cursor);
  const seenIds = new Set();
  if (Array.isArray(seen)) {
    for (const raw of seen) {
      if (typeof raw === "string" && raw !== "") {
        seenIds.add(raw);
        const tail = raw.split(":").pop();
        if (tail) {
          seenIds.add(tail);
        }
      }
    }
  }
  const url = siteBaseUrl + "/search.php?page=" + page + "&searchtype=5&tid=" + category + "&order=hit";
  const body = getWithBrowserCheck(url);
  const all = parseCards(body);
  const items = all.filter((item) => !seenIds.has(item.id) && !seenIds.has(item.sourceId));
  return { items, cursor: { page: page + 1 }, hasMore: page < searchPageCount(body, page, all.length) };
}

function detailCover(body) {
  const ogImage = body.match(ogImagePattern);
  let cover = ogImage ? fixUrl(ogImage[1]) : "";
  if (cover === "") {
    const coverSource = body.match(coverSourcePattern);
    cover = coverSource ? fixUrl(coverSource[1]) : "";
  }
  return cover;
}

function extendedSourceId(drama, sourceId) {
  if (typeof sourceId === "string" && sourceId.trim() !== "") {
    return sourceId.trim();
  }
  if (drama && typeof drama.sourceId === "string" && drama.sourceId.trim() !== "") {
    return drama.sourceId.trim();
  }
  return "";
}

function coverAddress(drama, sourceId) {
  const id = extendedSourceId(drama, sourceId);
  if (!numericId(id)) {
    throw new Error("韩小圈视频 ID 无效");
  }
  return detailCover(get("/hanxiaoquan/" + id + ".html"));
}

// Quick call (5 s app timeout): no network. The app passes a LibraryDrama
// whose synopsis field is `description` (there is no `intro` field on it).
// Catalog cards never carry a description and detail() always derives one
// from the 剧情/简介 info field, so an empty description is exactly the
// "not yet enriched" signal; extraMetadata below fills desc/tags/cover/
// onlineDate in one patch.
function needsExtraMetadata(drama) {
  if (!drama || typeof drama !== "object") {
    return false;
  }
  const description = typeof drama.description === "string" ? drama.description.trim() : "";
  return description === "";
}

function extraMetadata(drama, sourceId) {
  const id = extendedSourceId(drama, sourceId);
  if (!numericId(id)) {
    return null;
  }
  let body;
  try {
    body = get("/hanxiaoquan/" + id + ".html");
  } catch (error) {
    return null;
  }
  const fields = infoFields(body);
  const description = truncate((fields["剧情"] || fields["简介"] || "").replace(adTextPattern, ""), 12000);
  const tags = [];
  const addTag = (value) => {
    value = value.trim();
    if (value !== "" && !tags.includes(value) && Array.from(value).length <= 48 && tags.length < 16) {
      tags.push(value);
    }
  };
  if (fields["上映"]) {
    addTag(fields["上映"] + "年");
  }
  if (fields["导演"]) {
    addTag("导演 " + truncate(fields["导演"], 32));
  }
  if (fields["主演"]) {
    addTag("主演 " + truncate(fields["主演"], 48));
  }
  const patch = { id: host.dramaId(id), source: host.source, sourceId: id };
  if (description !== "") {
    patch.desc = description;
    patch.intro = description;
  }
  const cover = detailCover(body);
  if (cover !== "") {
    patch.cover = cover;
    patch.coverUrl = cover;
  }
  if (tags.length > 0) {
    patch.tags = tags;
  }
  const onlineDate = truncate(fields["更新"] || "", 32);
  if (onlineDate !== "") {
    patch.onlineDate = onlineDate;
  }
  const remark = truncate(fields["更新"] || fields["状态"] || "", 64);
  if (remark !== "") {
    patch.remark = remark;
  }
  try {
    const chapters = pickPlaylist(body, id);
    patch.totalEpisode = chapters.length;
    patch.episodeCount = chapters.length;
  } catch (error) {
    // Episode count is best-effort; the metadata patch stands without it.
  }
  return Object.keys(patch).length > 3 ? patch : null;
}

// Derived suggestions (stopgap until the native suggest endpoint's shape
// is verified in-app): page-1 search-result titles via the shipped
// search() path, deduped, query itself excluded, capped at 10.
// Cache-first with a ~2 min per-query memo; fail-soft [] on ANY error or
// bad input — this fires while typing and must never throw.
function suggestions(query) {
  const keyword = typeof query === "string" ? query.trim() : "";
  if (keyword === "" || keyword.length > 256) {
    return [];
  }
  const cacheKey = "suggest:" + keyword;
  try {
    const cached = host.cacheGet(cacheKey);
    if (Array.isArray(cached)) {
      return cached.slice();
    }
  } catch (error) {
    // Cache unavailable: fall through to the live search.
  }
  let list = [];
  try {
    const result = search(1, keyword);
    for (const item of result.items) {
      const title = item.title;
      if (title && title !== keyword && !list.includes(title)) {
        list.push(title);
      }
      if (list.length >= 10) {
        break;
      }
    }
  } catch (error) {
    return [];
  }
  try {
    host.cacheSet(cacheKey, list, 2 * 60 * 1000);
  } catch (error) {
    // Caching is best-effort only.
  }
  return list;
}

module.exports = {
  validCategory,
  search,
  filters,
  suggestions,
  validRecommendation,
  recommendations,
  coverAddress,
  needsExtraMetadata,
  extraMetadata,

  categories() {
    return categories;
  },

  catalogPage(page, category, picks) {
    if (page < 1 || page > 100000) {
      throw new Error("韩小圈目录页码无效");
    }
    if (!validCategory(category)) {
      throw new Error("韩小圈内容分类无效");
    }
    category = category || categories[0].id;
    const filtered = filteredCatalogPage(page, category, picks);
    if (filtered !== null) {
      return filtered;
    }
    const path = page > 1 ? "/hxq/" + category + "-" + page + ".html" : "/hxq/" + category + ".html";
    const body = get(path);
    const items = parseCards(body);
    if (items.length === 0) {
      return { items: [], hasMore: false };
    }
    return { items, hasMore: page < pageCount(body, category, page, items.length) };
  },

  detail(sourceId) {
    if (!numericId(sourceId)) {
      throw new Error("韩小圈视频 ID 无效");
    }
    const body = get("/hanxiaoquan/" + sourceId + ".html");
    const titleMatch = body.match(titlePattern);
    const name = titleMatch ? clean(titleMatch[1]) : "";
    if (name === "") {
      throw new Error("韩小圈详情缺少视频名称");
    }
    const ogImage = body.match(ogImagePattern);
    let cover = ogImage ? fixUrl(ogImage[1]) : "";
    if (cover === "") {
      const coverSource = body.match(coverSourcePattern);
      cover = coverSource ? fixUrl(coverSource[1]) : "";
    }
    const fields = infoFields(body);
    const description = truncate((fields["剧情"] || fields["简介"] || "").replace(adTextPattern, ""), 12000);
    const tags = [];
    const addTag = (value) => {
      value = value.trim();
      if (value !== "" && !tags.includes(value) && Array.from(value).length <= 48 && tags.length < 16) {
        tags.push(value);
      }
    };
    if (fields["上映"]) {
      addTag(fields["上映"] + "年");
    }
    if (fields["导演"]) {
      addTag("导演 " + truncate(fields["导演"], 32));
    }
    if (fields["主演"]) {
      addTag("主演 " + truncate(fields["主演"], 48));
    }
    const chapters = pickPlaylist(body, sourceId);
    const drama = {
      id: host.dramaId(sourceId),
      source: host.source,
      sourceId,
      title: truncate(name, 512),
      name: truncate(name, 512),
      desc: description,
      intro: description,
      cover,
      coverUrl: cover,
      channelName: sourceName,
      categoryName: "韩剧",
      remark: truncate(fields["更新"] || fields["状态"] || "", 64),
      onlineDate: truncate(fields["更新"] || "", 32),
      tags,
      totalEpisode: chapters.length,
      episodeCount: chapters.length,
    };
    // 主演陣容（detail 合約可選欄 cast）：詳情頁「主演」資訊欄嘅演員名
    // （站方無頭像/角色資料）。站方以連結列名、連結之間只有空白，
    // clean() 後變成空格分隔，所以 split 必須包含 \s，否則成串名
    // 會變成一條 cast（2026-12-04 用戶報告）。
    if (fields["主演"]) {
      const cast = [];
      for (const part of fields["主演"].split(/[,，、\/\s]+/)) {
        const name = part.trim();
        if (name !== "") cast.push({ name });
        if (cast.length >= 30) break;
      }
      if (cast.length > 0) drama.cast = cast;
    }
    return { drama, chapters };
  },

  resolveMedia(task) {
    const dramaPrefix = host.source + ":";
    const sourceId = task.dramaId.startsWith(dramaPrefix) ? task.dramaId.slice(dramaPrefix.length).trim() : "";
    const chapterPrefix = host.chapterId(sourceId, "");
    if (!numericId(sourceId) || !task.chapter.id.startsWith(chapterPrefix)) {
      throw new Error("韩小圈播放分集信息无效，请刷新详情");
    }
    const pageUrl = task.chapter.id.slice(chapterPrefix.length) || task.chapter.pageUrl || "";
    if (playUrl(pageUrl) === "") {
      throw new Error("韩小圈播放页地址无效");
    }
    const body = get(pageUrl);
    const now = body.match(nowPattern);
    let address = now ? now[1].trim() : "";
    if (address === "") {
      const any = body.match(mediaPattern);
      address = any ? any[0] : "";
    }
    if (address === "") {
      throw new Error("韩小圈该集暂无可用播放地址");
    }
    if (address.startsWith("//")) {
      address = "https:" + address;
    }
    const parsed = parseHttpUrl(address.trim());
    if (!parsed) {
      throw new Error("韩小圈播放地址无效");
    }
    const media = { url: address, referer: siteBaseUrl + "/" };
    return parsed.path.toLowerCase().endsWith(".m3u8") ? host.prepareWebMedia(media, sourceName) : media;
  },
};
