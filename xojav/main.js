"use strict";

// XOJAV (xojav.tv) module for Hopeapp.
// KVS-style site. Listings come from the site's async block endpoint
// (?mode=async&function=get_block&from=<page>); the detail page carries
// the HLS stream inline as `var stream = '<m3u8>'` (verified live
// 2026-12-06: playlist + segments reachable with a site Referer).

const SITE = "https://xojav.tv";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

// Category id -> site path + default sort. Ids must not contain "/"
// (the Go core's ValidNativeCategory rejects "|/\\" in category ids
// before the module is consulted), so ids are bare slugs and the
// site path is mapped internally.
const CATEGORIES = [
  { id: "latest", name: "最近更新", path: "latest-updates", sort: "release_at" },
  { id: "hot", name: "熱門", path: "hot", sort: "views" },
  { id: "chinese-subtitle", name: "中文字幕", path: "categories/chinese-subtitle", sort: "release_at" },
  { id: "uncensored", name: "無碼解放", path: "categories/uncensored", sort: "release_at" },
  { id: "taiwan-av", name: "台灣AV", path: "categories/taiwan-av", sort: "release_at" },
  { id: "jav", name: "日本AV", path: "categories/jav", sort: "release_at" },
  { id: "hixxen-cam", name: "流出", path: "categories/hixxen-cam", sort: "release_at" },
];

const CATEGORY_BY_ID = {};
for (const cat of CATEGORIES) CATEGORY_BY_ID[cat.id] = cat;

const SORTS = [
  { id: "release_at", name: "最近更新" },
  { id: "views", name: "觀看數" },
  { id: "stars", name: "近期最佳" },
];

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value) {
  return typeof value === "string" ? value : "";
}

function firstNonEmpty() {
  for (const value of arguments) {
    if (typeof value === "string" && value.trim() !== "") return value;
  }
  return "";
}

function enc(value) {
  return encodeURIComponent(String(value));
}

function decodeHtml(text) {
  if (!text) return "";
  let value = String(text);
  value = value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  value = value.replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&#43;/g, "+");
  value = value.replace(/&nbsp;/g, " ");
  return value.trim();
}

function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

// ---------------------------------------------------------------- http

function fetchText(url, referer) {
  let res;
  try {
    res = host.fetch({
      url: url,
      method: "GET",
      headers: {
        "User-Agent": UA,
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "zh-TW,zh;q=0.9",
        Referer: referer || SITE + "/",
        "X-Requested-With": "XMLHttpRequest",
      },
      timeoutMs: 25000,
      limit: 6 * 1024 * 1024,
      anyStatus: true,
    });
  } catch (failure) {
    const message = firstNonEmpty(str(failure && failure.message), "網絡錯誤");
    const cf = /403|503|challenge|cloudflare|just a moment|blocked/i.test(message);
    throw new Error("XOJAV 連線失敗：" + message + (cf ? "（Cloudflare 人机验证）" : ""));
  }
  const body = typeof res.body === "string" ? res.body : "";
  const status = res.status || 0;
  if (res.blocked || status === 403 || status === 503 ||
      /Just a moment|Attention Required|Enable JavaScript and cookies|__cf_chl|cf-browser-verification|challenge-error-text/i.test(body.slice(0, 6000))) {
    throw new Error("XOJAV（xojav.tv）被 Cloudflare 攔截（Cloudflare 人机验证），請稍後再試");
  }
  if (status < 200 || status >= 300) {
    throw new Error("XOJAV 讀取失敗：HTTP " + status);
  }
  if (!body) throw new Error("XOJAV 讀取失敗：回應內容為空");
  return body;
}

// ---------------------------------------------------------------- listing

function cardsFromHtml(html, categoryName) {
  const items = [];
  const seen = {};
  const blocks = String(html || "").split(/card-video__img/);
  for (let i = 1; i < blocks.length; i++) {
    const block = blocks[i].slice(0, 2600);
    const link = /href="https?:\/\/xojav\.tv\/videos\/([^"/]+)"/.exec(block);
    if (!link) continue;
    const slug = decodeURIComponent(link[1]);
    if (seen[slug]) continue;
    const img = /data-src="([^"]+)"/.exec(block);
    const alt = /alt="([^"]*)"/.exec(block);
    const titleMatch = /card-video__title[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/.exec(block);
    const title = firstNonEmpty(stripTags(titleMatch ? titleMatch[1] : ""), decodeHtml(alt ? alt[1] : ""));
    if (!title) continue;
    seen[slug] = true;
    const duration = /card-video__duration[^>]*>([^<]+)</.exec(block);
    const views = /card-video__stats[\s\S]*?num[^>]*>([\d,]+)</.exec(block);
    const item = {
      id: host.dramaId(slug),
      source: host.source,
      sourceId: slug,
      title: title,
      name: title,
      cover: img ? img[1] : "",
      coverUrl: img ? img[1] : "",
      categoryName: categoryName || "",
      remark: firstNonEmpty(
        duration ? stripTags(duration[1]) : "",
        views ? views[1] + " 次觀看" : ""
      ),
    };
    items.push(item);
  }
  return items;
}

function categoryPathOf(category) {
  const key = String(category || "");
  const known = CATEGORY_BY_ID[key];
  if (known) return { path: known.path, sort: known.sort, name: known.name };
  return null;
}

function sortOf(filters, fallback) {
  const f = isRecord(filters) ? filters : {};
  const wanted = str(f.sort);
  for (const s of SORTS) if (s.id === wanted) return s.id;
  return fallback || "release_at";
}

// ---------------------------------------------------------------- detail

function detailTags(html) {
  const tags = [];
  const seen = {};
  const re = /href="https?:\/\/xojav\.tv\/(?:categories|tags)\/[^"]+"[^>]*>([\s\S]*?)<\/a>/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    const name = stripTags(m[1]);
    if (name && !seen[name]) {
      seen[name] = true;
      tags.push(name);
    }
    if (tags.length >= 24) break;
  }
  return tags;
}

function streamOf(html) {
  const m = /var\s+stream\s*=\s*'([^']+)'/.exec(html) || /var\s+stream\s*=\s*"([^"]+)"/.exec(html);
  if (m) return m[1];
  const direct = /(https?:\/\/[^"'\s]+\.m3u8[^"'\s]*)/.exec(html);
  return direct ? direct[1] : "";
}

// ---------------------------------------------------------------- exports

module.exports = {
  categories() {
    return CATEGORIES.map((c) => ({ id: c.id, name: c.name }));
  },

  validCategory(category) {
    return !!categoryPathOf(category);
  },

  filters(category) {
    if (!categoryPathOf(category)) return [];
    return [{
      id: "sort",
      name: "排序",
      options: [{ id: "", name: "預設" }].concat(SORTS.map((s) => ({ id: s.id, name: s.name }))),
    }];
  },

  catalogPage(page, category, filters) {
    const target = categoryPathOf(category);
    if (!target) throw new Error("XOJAV 沒有分類 " + category);
    const current = page > 0 ? page : 1;
    const sort = sortOf(filters, target.sort);
    const url = SITE + "/" + target.path +
      "?sort_by=" + enc(sort) + "&mode=async&function=get_block&from=" + current;
    const html = fetchText(url, SITE + "/");
    const items = cardsFromHtml(html, target.name);
    return { items: items, hasMore: items.length >= 20 };
  },

  search(page, query) {
    const keyword = String(query || "").trim();
    if (!keyword) return { items: [], hasMore: false };
    const current = page > 0 ? page : 1;
    const url = SITE + "/search/" + enc(keyword) +
      "/?mode=async&function=get_block&sort_by=most_relevant&from_videos=" + current;
    const html = fetchText(url, SITE + "/");
    const items = cardsFromHtml(html, "");
    return { items: items, hasMore: items.length >= 20 };
  },

  detail(ref) {
    const slug = String(ref || "").replace(/^xojav:/, "").trim();
    if (!slug) throw new Error("XOJAV 條目 ID 無效");
    const url = SITE + "/videos/" + slug;
    const html = fetchText(url, SITE + "/");
    const titleMatch = /content-details__title[^>]*>([\s\S]*?)<\//.exec(html) ||
      /<title>([^<]+)<\/title>/.exec(html);
    const title = titleMatch ? stripTags(titleMatch[1]) : "";
    if (!title) throw new Error("XOJAV 沒有找到這一部影片");
    const og = /og:image"\s+content="([^"]+)"/.exec(html);
    const cover = og ? og[1] : "";
    const drama = {
      id: host.dramaId(slug),
      source: host.source,
      sourceId: slug,
      title: title,
      name: title,
      cover: cover,
      coverUrl: cover,
      tags: detailTags(html),
      categoryName: "",
      remark: "",
      totalEpisode: 1,
    };
    return {
      drama: drama,
      chapters: [{
        id: host.chapterId(slug, "1"),
        source: host.source,
        title: "1",
        currentEpisode: 1,
        pageUrl: url,
        referer: SITE + "/",
        vip: false,
      }],
    };
  },

  resolveMedia(task) {
    const chapter = task && isRecord(task.chapter) ? task.chapter : {};
    let pageUrl = str(chapter.pageUrl);
    if (!pageUrl) {
      const parts = str(chapter.id).split(":");
      const slug = parts.length >= 2 ? parts[1] : "";
      if (slug) pageUrl = SITE + "/videos/" + slug;
    }
    if (!pageUrl) throw new Error("XOJAV 這一部影片缺少播放頁地址");
    const html = fetchText(pageUrl, SITE + "/");
    const stream = streamOf(html);
    if (!stream) throw new Error("XOJAV 搵唔到播放地址（網站可能改咗版）");
    return host.prepareWebMedia(
      {
        url: stream,
        referer: pageUrl,
        label: "XOJAV",
        credentials: { referer: pageUrl, userAgent: UA, omitFetchMetadata: true },
      },
      "XOJAV"
    );
  },
};
