// 夢影資源社 — 成人AI短劇 (aiduanju only).
//
// SCOPE FENCE — the whole point of this module:
//   * It exposes ONLY WordPress category 2 (成人AI短劇, slug aiduanju).
//   * Every list/search call carries categories=2 (server-side filtering);
//     rows are also checked client-side (isAiduanju) before being returned.
//   * detail() re-verifies the post's categories include 2 and refuses otherwise.
//   * resolveMedia() re-verifies the post before serving a media URL.
//   * 片库1 (pk1, id 10) and all its children are never fetched, listed,
//     searched or linked by any code path in this module.
//   * Covers come from the site's own aiduanju category page (same order as
//     the API list) and from the article page; both are aiduanju-scoped URLs.
// Videos/images themselves sit on random third-party CDNs per post; the
// module JS only ever fetches myzys.cc and returns media URLs for playback.

const siteBaseUrl = "https://myzys.cc";
const apiBase = siteBaseUrl + "/wp-json/wp/v2";
const categoryId = 2;
const categorySlug = "aiduanju";
const categoryName = "成人AI短剧";
const channel = "夢影資源社";
const pageSize = 10;
const userAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const numericIdPattern = /^[1-9][0-9]{0,17}$/;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function present(value) {
  return value !== undefined && value !== null;
}

function mapString(row, key) {
  if (!isRecord(row)) return "";
  const value = row[key];
  if (typeof value === "string") return value.trim();
  if (typeof value === "boolean" || typeof value === "number") return String(value);
  return "";
}

function htmlUnescape(text) {
  const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
  return String(text).replace(/&(#[xX][0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g, (entity, body) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
    }
    return Object.prototype.hasOwnProperty.call(named, body) ? named[body] : entity;
  });
}

function stripHtml(text) {
  return htmlUnescape(String(text || "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function cleanTitle(text) {
  return stripHtml(text).replace(/-\s*梦影资源社.*$/, "").trim();
}

function truncate(text, limit) {
  const characters = Array.from(text);
  return characters.length <= limit ? text : characters.slice(0, limit).join("") + "...";
}

function releaseDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ""));
  return match ? match[0] : "";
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

// FENCE (client-side, defense in depth): a row is usable only if its
// WordPress categories include 2 (成人AI短劇).
function isAiduanju(row) {
  return isRecord(row) && Array.isArray(row.categories) && row.categories.indexOf(categoryId) !== -1;
}

function fetchError(error) {
  const status = error && typeof error.status === "number" ? error.status : 0;
  if (status === 429) return new Error("夢影資源社請求太頻密，請稍後再試");
  if (status === 404) return new Error("夢影資源社找不到該內容");
  if (status !== 0) return new Error("夢影資源社請求失敗（HTTP " + status + "），請稍後再試");
  return error;
}

function apiFetch(url, limit) {
  let response;
  try {
    response = host.fetch({
      method: "GET",
      url: url,
      headers: {
        "User-Agent": userAgent,
        Accept: "application/json, text/html, */*",
        Referer: siteBaseUrl + "/",
      },
      limit: limit,
      timeoutMs: 15000,
    });
  } catch (error) {
    throw fetchError(error);
  }
  return response.body;
}

function apiJson(url, limit) {
  let decoded;
  try {
    decoded = JSON.parse(apiFetch(url, limit));
  } catch (error) {
    if (error && error.message && error.message.indexOf("夢影資源社") === 0) throw error;
    throw new Error("夢影資源社返回的數據格式無效");
  }
  return decoded;
}

// Best-effort fetch with ONE immediate retry. The runtime has no sleep
// API, so the retry cannot wait out a rate-limit window — it only helps a
// transient failure (slow response / brief 429). Callers keep their
// best-effort wrappers: if both attempts fail, the error still propagates.
function fetchBestEffort(url, limit) {
  let lastError = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return apiFetch(url, limit);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

// FENCE (server-side): categories=2 is always present. sort "" = 最近更新
// (modified, the site front-page order), "date" = 最新发布.
function listPosts(page, query, sort) {
  const params = {
    categories: String(categoryId),
    per_page: String(pageSize),
    page: String(page),
    order: "desc",
    _fields: "id,date,modified,title,excerpt,categories,link",
  };
  if (query !== "") {
    params.search = query;
    params.orderby = "relevance";
  } else {
    params.orderby = sort === "date" ? "date" : "modified";
  }
  const decoded = apiJson(apiBase + "/posts?" + encodeQuery(params), 2 << 20);
  if (!Array.isArray(decoded)) throw new Error("夢影資源社目錄格式無效");
  return decoded;
}

// Covers live on the site's own aiduanju category page (data-src) together
// with the episode badge (更新至N集). The page order matches the API list
// for both sorts (modified = plain page, date = ?orderby=date), 10 per page,
// so page N of the API aligns with page N of the HTML page. Best-effort:
// on any failure the list still works, covers just stay empty. The fetch
// gets one immediate retry (fetchBestEffort): a single transient failure
// used to blank the whole page's covers.
function coverMap(page, sort) {
  const map = {};
  try {
    let address = siteBaseUrl + "/category/" + categorySlug;
    if (page > 1) address += "/page/" + page;
    if (sort === "date") address += "?orderby=date";
    const html = fetchBestEffort(address, 512 << 10);
    let match;
    const imgRe = /<a href="https:\/\/myzys\.cc\/(\d+)\.html"><img[^>]*?data-src="([^"]+)"[^>]*?>/g;
    while ((match = imgRe.exec(html)) !== null) {
      if (!map[match[1]]) map[match[1]] = {};
      map[match[1]].cover = match[2];
    }
    const badgeRe = /zib-episode-badge" data-post-id="(\d+)">([^<]*)</g;
    while ((match = badgeRe.exec(html)) !== null) {
      const count = parseInt((match[2].match(/\d+/) || ["0"])[0], 10);
      if (count > 0) {
        if (!map[match[1]]) map[match[1]] = {};
        map[match[1]].episodes = count;
      }
    }
  } catch (error) {
    // covers are best-effort; ignore failures
  }
  return map;
}

function dramaFromRow(row, covers) {
  const id = String(row.id);
  const title = cleanTitle(mapString(row.title, "rendered"));
  if (!numericIdPattern.test(id) || title === "") return null;
  const desc = truncate(stripHtml(mapString(row.excerpt, "rendered")), 500);
  const extra = covers && covers[id] ? covers[id] : {};
  const episodes = extra.episodes && extra.episodes > 0 ? extra.episodes : 0;
  return {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: title,
    name: title,
    desc: desc,
    intro: desc,
    cover: extra.cover || "",
    coverUrl: extra.cover || "",
    episodeCount: episodes,
    totalEpisode: episodes,
    categoryName: categoryName,
    channelName: channel,
    onlineDate: releaseDate(mapString(row, "date")),
  };
}

function fetchPost(id) {
  const decoded = apiJson(apiBase + "/posts/" + id + "?_fields=id,date,modified,title,excerpt,categories,content,link", 4 << 20);
  if (!isRecord(decoded) || !numericIdPattern.test(String(decoded.id))) {
    throw new Error("夢影資源社劇集資料無效");
  }
  return decoded;
}

function mediaUrlOk(url) {
  return /^https?:\/\//.test(url) && (/\.mp4(\?|#|$)/i.test(url) || /\.m3u8(\?|#|$)/i.test(url));
}

// Episodes come from the article's DPlayer episode list (.switch-video,
// data-index + video-url). Single-episode posts without a list fall back
// to the main player (.new-dplayer video-url) as episode 1.
function chaptersOf(post) {
  const html = mapString(post.content, "rendered");
  const found = {};
  const order = [];
  let match;
  const epRe = /data-index="(\d+)"[^>]*video-url="(https:[^"]+)"/g;
  while ((match = epRe.exec(html)) !== null) {
    const index = parseInt(match[1], 10);
    const url = match[2].trim();
    if (!index || index < 1 || index > 100000 || found[index] || !mediaUrlOk(url)) continue;
    found[index] = url;
    order.push(index);
  }
  if (order.length === 0) {
    const single = /<div class="new-dplayer"[^>]*video-url="(https:[^"]+)"/.exec(html);
    if (single && mediaUrlOk(single[1].trim())) {
      found[1] = single[1].trim();
      order.push(1);
    }
  }
  order.sort((a, b) => a - b);
  return order.map((index) => ({
    id: host.chapterId(String(post.id), String(index)),
    source: host.source,
    title: String(index),
    currentEpisode: index,
    videoUrl: found[index],
    referer: siteBaseUrl + "/",
  }));
}

// Cover from the article page itself (<img src=".../image/...jpg"
// alt="TITLE-梦影资源社...">). Best-effort, with the same one retry as
// the catalog cover fetch.
function articleCover(post) {
  try {
    const html = fetchBestEffort(mapString(post, "link") || siteBaseUrl + "/" + post.id + ".html", 512 << 10);
    const title = cleanTitle(mapString(post.title, "rendered"));
    const imgRe = /<img[^>]*src="(https:[^"]+)"[^>]*alt="([^"]*)"/g;
    let match;
    while ((match = imgRe.exec(html)) !== null) {
      if (title !== "" && match[2].indexOf(title) === 0 && /\/image\//.test(match[1])) return match[1];
    }
    const fallback = /<img[^>]*src="(https:[^"]*\/image\/[^"]+)"/.exec(html);
    if (fallback) return fallback[1];
  } catch (error) {
    // cover is best-effort
  }
  return "";
}

function sortOf(filters) {
  return isRecord(filters) && filters.sort === "date" ? "date" : "";
}

function validCategory(category) {
  return category === "" || category === "aiduanju";
}

module.exports = {
  validCategory: validCategory,

  categories() {
    try {
      const decoded = apiJson(apiBase + "/categories?slug=" + categorySlug + "&_fields=id,name,slug", 64 << 10);
      if (Array.isArray(decoded) && decoded.length === 1 && decoded[0].id === categoryId) {
        return [{ id: "aiduanju", name: mapString(decoded[0], "name") || categoryName }];
      }
    } catch (error) {
      // fall through to the static list
    }
    return [{ id: "aiduanju", name: categoryName }];
  },

  filters(category) {
    if (!validCategory(category)) return [];
    return [{
      id: "sort",
      name: "排序",
      options: [
        { id: "", name: "最近更新" },
        { id: "date", name: "最新发布" },
      ],
    }];
  },

  catalogPage(page, category, filters) {
    if (!validCategory(category)) throw new Error("夢影資源社分類無效");
    if (page < 1 || page > 1000000) throw new Error("夢影資源社頁碼無效");
    const sort = sortOf(filters);
    const rows = listPosts(page, "", sort);
    const covers = coverMap(page, sort);
    const items = [];
    for (const row of rows) {
      if (!isAiduanju(row)) continue;
      const drama = dramaFromRow(row, covers);
      if (drama) items.push(drama);
    }
    return { items: items, hasMore: rows.length >= pageSize };
  },

  search(page, query) {
    const keyword = String(query || "").trim();
    if (keyword === "") return { items: [], hasMore: false };
    if (page < 1 || page > 1000000) throw new Error("夢影資源社頁碼無效");
    const rows = listPosts(page, keyword, "");
    const items = [];
    for (const row of rows) {
      if (!isAiduanju(row)) continue;
      const drama = dramaFromRow(row, null);
      if (drama) items.push(drama);
    }
    return { items: items, hasMore: rows.length >= pageSize };
  },

  detail(sourceId) {
    if (!numericIdPattern.test(sourceId)) throw new Error("夢影資源社劇集 ID 無效");
    const post = fetchPost(sourceId);
    // FENCE: refuse any post that is not in 成人AI短劇 (category 2).
    if (!isAiduanju(post)) throw new Error("該內容不在成人AI短劇分類");
    const title = cleanTitle(mapString(post.title, "rendered"));
    if (title === "") throw new Error("夢影資源社劇集資料不完整");
    const chapters = chaptersOf(post);
    if (chapters.length === 0) throw new Error("夢影資源社該劇暫無可播放集數");
    const desc = truncate(stripHtml(mapString(post.excerpt, "rendered")), 2000);
    const drama = {
      id: host.dramaId(String(post.id)),
      source: host.source,
      sourceId: String(post.id),
      title: title,
      name: title,
      desc: desc,
      intro: desc,
      cover: articleCover(post),
      coverUrl: "",
      episodeCount: chapters.length,
      totalEpisode: chapters.length,
      categoryName: categoryName,
      channelName: channel,
      onlineDate: releaseDate(mapString(post, "date")),
    };
    drama.coverUrl = drama.cover;
    return { drama: drama, chapters: chapters };
  },

  resolveMedia(task) {
    const dramaPrefix = host.source + ":";
    const sourceId = task.dramaId.startsWith(dramaPrefix) ? task.dramaId.slice(dramaPrefix.length).trim() : "";
    const prefix = host.chapterId(sourceId, "");
    if (!numericIdPattern.test(sourceId) || !task.chapter.id.startsWith(prefix)) {
      throw new Error("夢影資源社播放分集信息無效，請刷新詳情");
    }
    const episodeIndex = task.chapter.id.slice(prefix.length);
    if (!/^[1-9][0-9]{0,4}$/.test(episodeIndex)) {
      throw new Error("夢影資源社播放分集 ID 無效");
    }
    // FENCE: re-verify the post still belongs to 成人AI短劇 before
    // serving any media URL.
    const post = fetchPost(sourceId);
    if (!isAiduanju(post)) throw new Error("該內容不在成人AI短劇分類");
    const chapters = chaptersOf(post);
    let address = "";
    for (const chapter of chapters) {
      if (chapter.currentEpisode === parseInt(episodeIndex, 10)) {
        address = chapter.videoUrl;
        break;
      }
    }
    if (!mediaUrlOk(address)) throw new Error("夢影資源社找不到該集播放地址");
    return host.prepareWebMedia({ url: address, referer: siteBaseUrl + "/" }, channel);
  },
};
