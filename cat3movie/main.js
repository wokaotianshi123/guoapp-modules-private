const BASE = "https://www.cat3movie.club";
const PARTIAL_PAGE_ITEMS = 30;

const categories = [
  { id: "korean", name: "韩国" },
  { id: "japan", name: "日本" },
  { id: "china", name: "中国" },
  { id: "thai", name: "泰国" },
  { id: "philipine", name: "菲律宾" },
  { id: "usa", name: "欧美" },
  { id: "tbonx", name: "TBONX" },
];

const categoryNames = {};
for (const entry of categories) {
  categoryNames[entry.id] = entry.name;
}

const promoPattern =
  /^(?:free\s+sexy\s+movies?|full\s+korean\s+18\+\s+adult\s+movie|18\+\s+adult\s+movie|mov18plus|cat3movies?|sexy\s+movies?|sexy\s+film|full\s+movie|hd)$/i;

function decodeEntities(text) {
  return String(text)
    .replace(/&#x([0-9a-f]+);/gi, (_, code) =>
      String.fromCharCode(parseInt(code, 16)),
    )
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&hellip;/gi, "…")
    .replace(/&mdash;/gi, "—")
    .replace(/&ndash;/gi, "–")
    .replace(/&amp;/gi, "&");
}

function stripTags(text) {
  return decodeEntities(String(text).replace(/<[^>]*>/g, " "));
}

function cleanTitle(raw) {
  const text = stripTags(raw)
    .replace(/\s+/g, " ")
    .replace(/\s*\|\s*/g, " | ")
    .trim();
  if (!text) return "";
  const kept = text
    .split("|")
    .map((part) => part.trim())
    .filter((part) => part && !promoPattern.test(part));
  return kept.length ? kept.join(" | ") : text;
}

function attribute(tag, name) {
  const match = String(tag).match(
    new RegExp("\\s" + name + "\\s*=\\s*\"([^\"]*)\"", "i"),
  );
  return match ? decodeEntities(match[1]).trim() : "";
}

function tagByClass(block, className) {
  const match = String(block).match(
    new RegExp(
      "<a\\b[^>]*class=\"[^\"]*\\b" + className + "\\b[^\"]*\"[^>]*>",
      "i",
    ),
  );
  return match ? match[0] : "";
}

function contentSection(html) {
  const start = html.indexOf("content-column");
  const end = html.indexOf("primary-sidebar-column");
  if (start >= 0 && end > start) return html.slice(start, end);
  return html;
}

function sourceIdOf(url) {
  const clean = String(url).split("#")[0].split("?")[0].replace(/\/+$/, "");
  if (clean.indexOf("cat3movie.club") < 0) return "";
  const index = clean.lastIndexOf("/");
  return index >= 0 ? clean.slice(index + 1) : "";
}

function httpsUrl(url) {
  const value = String(url || "").trim();
  if (!value) return "";
  if (value.indexOf("//") === 0) return "https:" + value;
  if (!/^https?:\/\//i.test(value)) return "";
  return value;
}

function mediaUrl(raw) {
  let value = httpsUrl(raw);
  if (!value) return "";
  const hash = value.indexOf("#");
  if (hash >= 0) value = value.slice(0, hash);
  if (/\/hls\/?$/i.test(value)) value = value.replace(/\/?$/, "/") + "index.m3u8";
  return value;
}

function metaContent(html, key) {
  const patterns = [
    '<meta[^>]+(?:property|name)="' + key + '"[^>]+content="([^"]*)"',
    '<meta[^>]+content="([^"]*)"[^>]+(?:property|name)="' + key + '"',
  ];
  for (const pattern of patterns) {
    const match = html.match(new RegExp(pattern, "i"));
    if (match) return decodeEntities(match[1]).trim();
  }
  return "";
}

function dramaItem(sourceId, title, cover, categoryName) {
  const name = title || sourceId.replace(/-/g, " ");
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId,
    title: name,
    name,
    desc: "",
    intro: "",
    cover: httpsUrl(cover),
    categoryName: categoryName || "",
  };
}

function blockCategory(block) {
  const match = block.match(/\/category\/([a-z0-9-]+)\/"[^>]*>([^<]*)</i);
  if (!match) return "";
  const label = decodeEntities(match[2]).trim();
  return categoryNames[match[1]] || label;
}

function parseListing(html, categoryName) {
  const section = contentSection(html);
  const items = [];
  const seen = {};
  const blocks = section.split(/<article\b/i).slice(1);
  for (const raw of blocks) {
    const block = raw.split(/<\/article>/i)[0];
    const anchor = tagByClass(block, "img-holder");
    let href = attribute(anchor, "href");
    if (!href) href = attribute(tagByClass(block, "post-title"), "href");
    const sourceId = sourceIdOf(href);
    if (!sourceId || seen[sourceId]) continue;
    seen[sourceId] = true;
    let title = attribute(anchor, "title");
    if (!title) {
      const titleLink = block.match(
        /class="[^"]*\bpost-title\b[^"]*"[^>]*>([\s\S]*?)<\/a>/i,
      );
      title = titleLink ? stripTags(titleLink[1]) : "";
    }
    const cover = attribute(anchor, "data-src") || attribute(anchor, "src");
    items.push(
      dramaItem(
        sourceId,
        cleanTitle(title),
        cover,
        categoryName || blockCategory(block),
      ),
    );
  }
  return items;
}

function hasNextPage(html, items) {
  return (
    /class="next\s+page-numbers"/i.test(contentSection(html)) ||
    items.length >= PARTIAL_PAGE_ITEMS
  );
}

function fetchPage(url) {
  return host.fetchText({ url, referer: BASE + "/" }).body;
}

function fetchTextReferer(url, referer) {
  return host.fetchText({ url, referer: referer || BASE + "/" }).body;
}

function fetchPostForm(url, body, referer) {
  const res = host.fetch({
    method: "POST",
    url,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Referer: referer || BASE + "/",
    },
    body,
    timeoutMs: 25000,
  });
  return String(res.body || "");
}

function listingPage(url, page) {
  try {
    return fetchPage(url);
  } catch (error) {
    if (page > 1) return "";
    throw error;
  }
}

function catalogPage(page, category) {
  if (!validCategory(category)) {
    throw new Error("Cat3Movie 没有分类 " + category);
  }
  const current = Math.max(1, Number(page) || 1);
  if (current > host.maxPages()) return { items: [], hasMore: false };
  const prefix = category ? BASE + "/category/" + category : BASE;
  const url = current > 1 ? prefix + "/page/" + current + "/" : prefix + "/";
  const html = listingPage(url, current);
  if (!html) return { items: [], hasMore: false };
  const items = parseListing(html, categoryNames[category] || "");
  return { items, hasMore: items.length > 0 && hasNextPage(html, items) };
}

function validCategory(category) {
  return !category || categories.some((entry) => entry.id === category);
}

function search(page, query) {
  const keyword = String(query || "").trim();
  if (!keyword) return { items: [], hasMore: false };
  const current = Math.max(1, Number(page) || 1);
  if (current > host.maxPages()) return { items: [], hasMore: false };
  const encoded = encodeURIComponent(keyword).replace(/%20/g, "+");
  const url =
    current > 1
      ? BASE + "/page/" + current + "/?s=" + encoded
      : BASE + "/?s=" + encoded;
  const html = listingPage(url, current);
  if (!html) return { items: [], hasMore: false };
  const items = parseListing(html, "");
  return { items, hasMore: items.length > 0 && hasNextPage(html, items) };
}

// play.cat3movie.club embed: page carries an api/?<token> URL whose JSON
// response holds sources[].file.
function resolvePlayEmbed(embedUrl, pageUrl) {
  const out = [];
  try {
    const embedHtml = fetchTextReferer(embedUrl, pageUrl || BASE + "/");
    const apiMatch = embedHtml.match(
      /https:\/\/play\.cat3movie\.club\/api\/\?[^"'\s]+/,
    );
    if (!apiMatch) return out;
    const apiUrl = decodeEntities(apiMatch[0]);
    const text = fetchTextReferer(apiUrl, embedUrl);
    const data = JSON.parse(text);
    const list = (data && data.sources) || [];
    for (const entry of list) {
      const url = mediaUrl(entry && entry.file);
      if (url) out.push(url);
    }
  } catch (error) {
    // embed unavailable from this network; caller falls back gracefully
  }
  return out;
}

// fembed embed: POST /api/source/<id> returns JSON data[].file.
const FEMBED_HOSTS = [
  "www.fembed.com",
  "fembed.net",
  "femax20.com",
  "fembed.xyz",
];

function resolveFembed(embedUrl) {
  const out = [];
  const idMatch = String(embedUrl).match(/\/v\/([A-Za-z0-9_-]+)/);
  if (!idMatch) return out;
  const id = idMatch[1];
  for (const hostName of FEMBED_HOSTS) {
    try {
      const text = fetchPostForm(
        "https://" + hostName + "/api/source/" + id,
        "r=&d=" + hostName,
        embedUrl,
      );
      const data = JSON.parse(text);
      const list = (data && data.data) || [];
      for (const entry of list) {
        const url = mediaUrl(entry && entry.file);
        if (url) out.push(url);
      }
      if (out.length) break;
    } catch (error) {
      // try next mirror
    }
  }
  return out;
}

function parseSources(html, pageUrl) {
  const sources = [];
  const seen = {};
  const push = (url) => {
    if (url && !seen[url]) {
      seen[url] = true;
      sources.push(url);
    }
  };
  const pattern = /\bfile\s*:\s*"([^"]+)"/g;
  let match = pattern.exec(html);
  while (match) {
    push(mediaUrl(match[1]));
    match = pattern.exec(html);
  }
  // Embed variants used by some posts (e.g. 日本 fembed, 欧美 play embed).
  const iframePattern = /<iframe\b[^>]*\bsrc="([^"]+)"/gi;
  let iframe = iframePattern.exec(html);
  while (iframe) {
    const src = httpsUrl(decodeEntities(iframe[1]));
    if (/play\.cat3movie\.club\/embed\//i.test(src)) {
      for (const url of resolvePlayEmbed(src, pageUrl)) push(url);
    } else if (
      /(?:fembed|femax20)\.[a-z]+\/v\//i.test(src)
    ) {
      for (const url of resolveFembed(src)) push(url);
    }
    iframe = iframePattern.exec(html);
  }
  // HLS first: segment-based seeking is far more robust than progressive
  // MP4 on the slow direct hosts these posts use.
  sources.sort((a, b) => {
    const ah = /\.m3u8($|\?)/i.test(a) ? 0 : 1;
    const bh = /\.m3u8($|\?)/i.test(b) ? 0 : 1;
    return ah - bh;
  });
  return sources;
}

function detailCategory(html) {
  const article = html.match(/<article[^>]*class="([^"]*)"/i);
  if (!article) return "";
  const slug = article[1].match(/(?:^|\s)category-([a-z0-9-]+)/i);
  if (!slug) return "";
  return categoryNames[slug[1]] || slug[1].toUpperCase();
}

function detailViews(html) {
  const match = html.match(
    /data-bpv-post="\d+"[\s\S]{0,400}?<b class="number">([^<]+)<\/b>/i,
  );
  return match ? decodeEntities(match[1]).trim() : "";
}

function detail(sourceId) {
  if (!String(sourceId || "").trim()) {
    throw new Error("Cat3Movie 剧集 ID 为空");
  }
  const pageUrl = BASE + "/" + sourceId + "/";
  const html = fetchPage(pageUrl);
  const sources = parseSources(html, pageUrl);
  if (!sources.length) {
    throw new Error("这一篇没有可播放的地址");
  }
  const heading = html.match(
    /<h1[^>]*class="[^"]*single-post-title[^"]*"[^>]*>([\s\S]*?)<\/h1>/i,
  );
  const title = cleanTitle(
    heading ? heading[1] : metaContent(html, "og:title"),
  );
  const categoryName = detailCategory(html);
  const views = detailViews(html);
  const facts = [];
  if (categoryName) facts.push(categoryName);
  if (views) facts.push(views + " 次播放");
  const summary = facts.length ? "Cat3Movie · " + facts.join(" · ") : "Cat3Movie";
  // Hopeapp convention: one chapter titled "1"; multiple files on the
  // page are playback lines, exposed via resolveMedia variants.
  const chapters = [
    {
      id: host.chapterId(sourceId, "1"),
      source: host.source,
      title: "1",
      currentEpisode: 1,
      videoUrl: sources[0],
      videoUrls: sources,
      pageUrl,
      referer: pageUrl,
    },
  ];
  const drama = dramaItem(
    sourceId,
    title,
    metaContent(html, "og:image"),
    categoryName,
  );
  drama.desc = summary;
  drama.intro = summary;
  drama.views = views;
  drama.totalEpisode = 1;
  drama.tags = categoryName ? [categoryName] : [];
  return { drama, chapters };
}

function resolveMedia(task) {
  const chapter = (task && task.chapter) || {};
  const referer = chapter.referer || chapter.pageUrl || BASE + "/";
  let sources = Array.isArray(chapter.videoUrls)
    ? chapter.videoUrls.map(mediaUrl).filter(Boolean)
    : [];
  if (!sources.length && chapter.pageUrl) {
    try {
      sources = parseSources(fetchPage(chapter.pageUrl), chapter.pageUrl);
    } catch (error) {
      sources = [];
    }
  }
  if (!sources.length) {
    const url = mediaUrl(chapter.videoUrl || "");
    if (url) sources = [url];
  }
  if (!sources.length) throw new Error("没有可用的播放地址");
  const media = { url: sources[0], referer };
  if (sources.length > 1) {
    media.variants = sources.map((url, index) => ({
      url,
      referer,
      label: "线路 " + (index + 1),
    }));
  }
  return media;
}

module.exports = {
  validCategory,
  categories() {
    return categories;
  },
  catalogPage,
  search,
  detail,
  resolveMedia,
};
