// 麻豆社 (madou.club) — Hopeapp module for the WordPress aggregator
// madou.club. Research + live verification 2026-11-27
// (~/workspace/exe-build/module-work/madou-research/RESEARCH.md):
// no Cloudflare, no login, no paywall; datacenter IPs reach it fine.
//
// Playback chain: detail page embeds
//   <iframe src=https://dash.madou.club/share/<24hex>>
// (src is UNQUOTED). The share page carries `var token = "<JWT>"`
// (100-second expiry, no IP binding) and `var m3u8 = '/videos/<id>/index.m3u8'`.
// The playlist needs ?token=<JWT>; its AES-128 key and segments need
// neither token nor Referer. resolveMedia therefore fetches the share
// page fresh on every play and never caches the token.
//
// Covers: listing cards lazy-load via data-src with a -240x180 suffix;
// stripping the suffix yields the full 1500x843 image (verified live).
// Cover composition is mixed (stills/collages, subject position varies),
// so no coverAlign is declared — the app's centre crop is right.

const SITE = "https://madou.club";
const DASH = "https://dash.madou.club";
const channel = "麻豆社";
const PAGE_SIZE = 20;

const CATS = [
  { id: "latest", name: "最新", path: "" },
  { id: "madou", name: "麻豆傳媒", path: "/category/%e9%ba%bb%e8%b1%86%e4%bc%a0%e5%aa%92" },
  { id: "guodong", name: "果凍傳媒", path: "/category/%e6%9e%9c%e5%86%bb%e4%bc%a0%e5%aa%92" },
  { id: "tianmei", name: "天美傳媒", path: "/category/%e5%a4%a9%e7%be%8e%e4%bc%a0%e5%aa%92" },
  { id: "91studio", name: "91製片廠", path: "/category/91%e5%88%b6%e7%89%87%e5%8e%82" },
  { id: "mitao", name: "蜜桃影像", path: "/category/%e8%9c%9c%e6%a1%83%e5%bd%b1%e5%83%8f" },
  { id: "huangjia", name: "皇家華人", path: "/category/%e7%9a%87%e5%ae%b6%e5%8d%8e%e4%ba%ba" },
  { id: "tuzi", name: "兔子先生", path: "/category/%e5%85%94%e5%ad%90%e5%85%88%e7%94%9f" },
  { id: "xingkong", name: "星空無限傳媒", path: "/category/%e6%98%9f%e7%a9%ba%e6%97%a0%e9%99%90%e4%bc%a0%e5%aa%92" },
  { id: "aidou", name: "愛豆", path: "/category/%e7%88%b1%e8%b1%86" },
  { id: "hkdoll", name: "HongKongDoll", path: "/category/hongkongdoll" },
];

function str(value) {
  return value === undefined || value === null ? "" : String(value);
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function truncate(text, max) {
  const s = str(text);
  return s.length > max ? s.slice(0, max) : s;
}

function decodeHtml(text) {
  return str(text)
    .replace(/&#x([0-9a-fA-F]+);/g, (m, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (m, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .trim();
}

function stripTags(html) {
  return decodeHtml(str(html).replace(/<[^>]+>/g, " "));
}

function catEntry(category) {
  const id = str(category);
  for (const entry of CATS) {
    if (entry.id === id) return entry;
  }
  return CATS[0];
}

function validCategory(category) {
  const id = str(category);
  if (id === "") return true;
  for (const entry of CATS) {
    if (entry.id === id) return true;
  }
  return false;
}

function categoryName(category) {
  return catEntry(category).name;
}

function fetchPage(url, what) {
  let response;
  try {
    response = host.fetch({
      url: url,
      method: "GET",
      headers: { Referer: SITE + "/" },
      timeoutMs: 25000,
    });
  } catch (failure) {
    throw new Error(channel + " 連線失敗（" + what + "）：" + str(failure && failure.message));
  }
  const status = response.status || 0;
  if (status < 200 || status >= 300) {
    throw new Error(channel + " 請求失敗（" + what + "）：HTTP " + status);
  }
  return str(response.body);
}

function fullCover(url) {
  // -240x180 thumbnail -> full-size image (verified live 2026-11-27).
  return str(url).replace(/-240x180(\.jpe?g)$/i, "$1");
}

function cardDrama(block, catName) {
  const href = /href="(?:https:\/\/madou\.club)?\/([^"]+)\.html"/.exec(block);
  if (!href) return null;
  const sourceId = href[1];
  const titleMatch = /<h2[^>]*>\s*<a[^>]*>([\s\S]*?)<\/a>/.exec(block);
  const title = titleMatch ? stripTags(titleMatch[1]) : "";
  if (!title) return null;
  const coverMatch = /data-src="([^"]+)"/.exec(block);
  const cover = coverMatch ? fullCover(decodeHtml(coverMatch[1])) : "";
  const viewsMatch = /post-view"[^>]*>[^<]*\(([^)]+)\)/.exec(block);
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: truncate(title, 512),
    name: truncate(title, 512),
    cover: cover,
    coverUrl: cover,
    categoryName: catName || "",
    remark: viewsMatch ? "觀看 " + viewsMatch[1] : "",
  };
}

function cardsFromHtml(html, catName) {
  const items = [];
  const seen = {};
  const blocks = str(html).split(/<article class="excerpt/);
  for (let i = 1; i < blocks.length; i++) {
    const end = blocks[i].indexOf("</article>");
    const block = end >= 0 ? blocks[i].slice(0, end) : blocks[i];
    const drama = cardDrama(block, catName);
    if (drama && !seen[drama.sourceId]) {
      seen[drama.sourceId] = true;
      items.push(drama);
    }
  }
  return items;
}

function listResult(html, catName) {
  const items = cardsFromHtml(html, catName);
  return { items: items, hasMore: items.length >= PAGE_SIZE };
}

function shareIdOf(html) {
  const m = /dash\.madou\.club\/share\/([0-9a-fA-F]{24})/.exec(str(html));
  return m ? m[1] : "";
}

// —— Extended API (1.0.79): suggestions / recommendations / cover /
// metadata. Existing flows above are untouched; these only run when
// the app calls the new functions. No catalogState, no continuousFeed.

function cacheGet(key) {
  try {
    return host.cacheGet(key);
  } catch (failure) {
    return null;
  }
}

function cacheSet(key, value, ttl) {
  try {
    host.cacheSet(key, value, ttl);
  } catch (failure) {}
}

function sourceIdOf(drama, id) {
  let sid = str(id);
  if (!sid && isRecord(drama)) sid = str(drama.sourceId);
  if (!sid && isRecord(drama)) {
    const full = str(drama.id);
    const prefix = host.source + ":";
    if (full.indexOf(prefix) === 0) sid = full.slice(prefix.length);
  }
  return sid;
}

function validSourceId(sid) {
  return !!sid && sid.indexOf("/") < 0 && sid.indexOf("..") < 0;
}

function shareImageOf(html) {
  // Detail pages carry TBUI `shareimage : '<full-size cover url>'`
  // (verified live 2026-11-28); detail() itself returns no cover.
  const m = /shareimage\s*:\s*'([^']+)'/.exec(str(html));
  return m ? decodeHtml(m[1]) : "";
}

function detailMetaOf(html) {
  const tags = [];
  const seen = {};
  const tagBlock = /<div class="article-tags">([\s\S]*?)<\/div>/.exec(str(html));
  if (tagBlock) {
    const tagPattern = /href="(?:https:\/\/madou\.club)?\/tag\/[^"]*"[^>]*>([^<]+)<\/a>/g;
    let m;
    while ((m = tagPattern.exec(tagBlock[1])) !== null) {
      const t = decodeHtml(m[1]);
      if (t && !seen[t] && tags.length < 24) {
        seen[t] = true;
        tags.push(t);
      }
    }
  }
  const catMatch = /分类：<a[^>]*>([^<]+)<\/a>/.exec(str(html));
  return {
    tags: tags,
    categoryName: catMatch ? decodeHtml(catMatch[1]) : "",
    cover: shareImageOf(html),
  };
}

function hotTags() {
  let tags = cacheGet("suggest:tags");
  if (Array.isArray(tags)) return tags;
  const html = fetchPage(SITE + "/tags", "讀取熱門標籤");
  tags = [];
  const seen = {};
  const pattern = /href="(?:https:\/\/madou\.club)?\/tag\/[^"]*"[^>]*>([^<]+)<\/a>/g;
  let m;
  while ((m = pattern.exec(html)) !== null) {
    const t = decodeHtml(m[1]);
    if (t && !seen[t]) {
      seen[t] = true;
      tags.push(t);
    }
  }
  cacheSet("suggest:tags", tags, 6 * 3600 * 1000);
  return tags;
}

// Suggestions: substring matches from the cached /tags hot list (50
// tags), falling back to search-result titles. The site index is
// Simplified-only, so Traditional keywords simply match nothing.
// Cache-first and fail-soft: any error returns [] and never throws.
function suggestions(query) {
  const q = str(query).trim();
  if (!q) return [];
  try {
    const memoKey = "suggest:" + q;
    const memo = cacheGet(memoKey);
    if (Array.isArray(memo)) return memo;
    const out = [];
    const seen = {};
    const push = (name) => {
      const n = str(name).trim();
      if (n && n !== q && !seen[n] && out.length < 10) {
        seen[n] = true;
        out.push(n);
      }
    };
    try {
      for (const name of hotTags()) {
        if (str(name).indexOf(q) >= 0) push(name);
      }
    } catch (failure) {}
    if (out.length < 5) {
      try {
        const html = fetchPage(SITE + "/?s=" + encodeURIComponent(q), "搜尋");
        for (const item of cardsFromHtml(html, "")) push(item.title);
      } catch (failure) {}
    }
    cacheSet(memoKey, out, 5 * 60 * 1000);
    return out;
  } catch (failure) {
    return [];
  }
}

function validRecommendation(genre, cursor) {
  return true;
}

// Recommendations: a studio category id serves that category's pages
// (cursor = page number); anything else serves the server-rendered
// /likes （點讚排行） feed (cursor = offset into its 100 cards).
// /week and /month are ajaxpager shells — deliberately not used.
function recommendations(genre, cursor, seen) {
  const exclude = {};
  if (Array.isArray(seen)) {
    for (const s of seen) exclude[str(s)] = true;
  } else if (isRecord(seen)) {
    for (const key of Object.keys(seen)) {
      exclude[key] = true;
      if (typeof seen[key] === "string") exclude[seen[key]] = true;
    }
  }
  const fresh = (items) => items.filter((d) => !exclude[d.id] && !exclude[d.sourceId]);
  const g = str(genre);
  if (g !== "" && validCategory(g)) {
    let page = 1;
    if (typeof cursor === "number" && cursor > 0) page = Math.floor(cursor);
    else if (isRecord(cursor) && typeof cursor.page === "number" && cursor.page > 0) {
      page = Math.floor(cursor.page);
    }
    const entry = catEntry(g);
    const url = page <= 1
      ? SITE + (entry.path || "/")
      : SITE + entry.path + "/page/" + page;
    const result = listResult(fetchPage(url, "讀取推薦列表"), entry.name);
    return { items: fresh(result.items), cursor: page + 1, hasMore: result.hasMore };
  }
  let offset = 0;
  if (typeof cursor === "number" && cursor > 0) offset = Math.floor(cursor);
  else if (isRecord(cursor) && typeof cursor.offset === "number" && cursor.offset > 0) {
    offset = Math.floor(cursor.offset);
  }
  const all = cardsFromHtml(fetchPage(SITE + "/likes", "讀取推薦列表"), "");
  const slice = all.slice(offset, offset + PAGE_SIZE);
  return { items: fresh(slice), cursor: offset + PAGE_SIZE, hasMore: offset + PAGE_SIZE < all.length };
}

// detail() returns no cover, so the shareimage on the detail page is
// the one real cover source for entries whose card cover was lost.
function coverAddress(drama, id) {
  if (isRecord(drama) && str(drama.cover)) return str(drama.cover);
  if (isRecord(drama) && str(drama.coverUrl)) return str(drama.coverUrl);
  const sid = sourceIdOf(drama, id);
  if (!validSourceId(sid)) {
    throw new Error(channel + " 條目 ID 無效");
  }
  const html = fetchPage(SITE + "/" + sid + ".html", "讀取詳情頁");
  return shareImageOf(html);
}

// Cards carry only title/cover/views; detail pages add tags (and the
// studio category). Keyed on LibraryDrama.tags only — the site has
// no synopsis anywhere, so keying on description would refetch
// forever. No network: this is a 5 s quick call.
function needsExtraMetadata(drama) {
  if (!isRecord(drama)) return false;
  const hasTags = Array.isArray(drama.tags) && drama.tags.length > 0;
  return !hasTags;
}

function extraMetadata(drama, id) {
  try {
    const sid = sourceIdOf(drama, id);
    if (!validSourceId(sid)) return null;
    const html = fetchPage(SITE + "/" + sid + ".html", "讀取詳情頁");
    const meta = detailMetaOf(html);
    const patch = { id: host.dramaId(sid), sourceId: sid, source: host.source };
    if (meta.tags.length > 0) patch.tags = meta.tags;
    if (meta.categoryName) patch.categoryName = meta.categoryName;
    if (meta.cover) {
      patch.cover = meta.cover;
      patch.coverUrl = meta.cover;
    }
    return patch;
  } catch (failure) {
    return null;
  }
}

module.exports = {
  validCategory,

  categories() {
    return CATS.map((entry) => ({ id: entry.id, name: entry.name }));
  },

  categoryName,

  catalogPage(page, category) {
    if (!validCategory(category)) {
      throw new Error(channel + " 沒有這個分類");
    }
    const entry = catEntry(category);
    const url = page <= 1
      ? SITE + (entry.path || "/")
      : SITE + entry.path + "/page/" + page;
    return listResult(fetchPage(url, "讀取列表"), entry.name);
  },

  search(page, query) {
    const q = str(query).trim();
    if (!q) return { items: [], hasMore: false };
    const encoded = encodeURIComponent(q);
    const url = page <= 1
      ? SITE + "/?s=" + encoded
      : SITE + "/page/" + page + "?s=" + encoded;
    return listResult(fetchPage(url, "搜尋"), "");
  },

  detail(sourceId) {
    const sid = str(sourceId);
    if (!sid || sid.indexOf("/") >= 0 || sid.indexOf("..") >= 0) {
      throw new Error(channel + " 條目 ID 無效，請返回列表重新選擇");
    }
    const pageUrl = SITE + "/" + sid + ".html";
    const html = fetchPage(pageUrl, "讀取詳情頁");
    const titleMatch = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);
    const title = titleMatch ? stripTags(titleMatch[1]) : "";
    if (!title) throw new Error(channel + " 找不到這一部影片");
    const shareId = shareIdOf(html);
    if (!shareId) {
      throw new Error(channel + " 這一部影片沒有播放器（可能已下架）");
    }
    const tags = [];
    const seen = {};
    const tagBlock = /<div class="article-tags">([\s\S]*?)<\/div>/.exec(html);
    if (tagBlock) {
      const tagPattern = /href="(?:https:\/\/madou\.club)?\/tag\/[^"]*"[^>]*>([^<]+)<\/a>/g;
      let m;
      while ((m = tagPattern.exec(tagBlock[1])) !== null) {
        const t = decodeHtml(m[1]);
        if (t && !seen[t] && tags.length < 24) {
          seen[t] = true;
          tags.push(t);
        }
      }
    }
    const drama = {
      id: host.dramaId(sid),
      source: host.source,
      sourceId: sid,
      title: truncate(title, 512),
      name: truncate(title, 512),
      // Detail pages carry no cover image; the catalog card cover is
      // kept by the app. Leave empty rather than guess.
      cover: "",
      coverUrl: "",
      tags: tags,
      categoryName: "",
      totalEpisode: 1,
    };
    const chapters = [
      {
        id: host.chapterId(sid, "1"),
        source: host.source,
        title: "1",
        currentEpisode: 1,
        shareId: shareId,
        pageUrl: pageUrl,
        vip: false,
      },
    ];
    return { drama: drama, chapters: chapters };
  },

  resolveMedia(task) {
    const chapter = task && isRecord(task.chapter) ? task.chapter : {};
    let shareId = str(chapter.shareId);
    if (!shareId) {
      // Fallback: recover the post slug from the chapter id and
      // re-read the detail page for the share id.
      const parts = str(chapter.id).split(":");
      const sid = parts.length >= 2 ? parts[1] : "";
      if (sid) {
        shareId = shareIdOf(fetchPage(SITE + "/" + sid + ".html", "讀取詳情頁"));
      }
    }
    if (!shareId) {
      throw new Error(channel + " 播放資訊無效，請返回詳情重新進入");
    }
    const shareUrl = DASH + "/share/" + shareId;
    // Token lives 100 seconds: always fetch the share page fresh.
    const shareHtml = fetchPage(shareUrl, "讀取播放頁");
    const tokenMatch = /var token\s*=\s*"([^"]+)"/.exec(shareHtml);
    if (!tokenMatch) {
      throw new Error(channel + " 取流失敗：播放頁搵唔到令牌（網站可能改咗版）");
    }
    const pathMatch = /var m3u8\s*=\s*'([^']+)'/.exec(shareHtml);
    const m3u8Path = pathMatch ? pathMatch[1] : "/videos/" + shareId + "/index.m3u8";
    const url = DASH + m3u8Path + "?token=" + encodeURIComponent(tokenMatch[1]);
    return host.finishMedia({ url: url, referer: shareUrl });
  },

  suggestions,

  validRecommendation,

  recommendations,

  coverAddress,

  needsExtraMetadata,

  extraMetadata,
};
