"use strict";

// WebDAV module for Hopeapp (1.0.436: video + comic + novel in one
// module, plus external subtitles).
// Connects to a user-configured WebDAV server. Server address,
// username, password, start path and the cover toggle live in module
// settings (manifest "settings" + host.settings()); nothing is baked
// into the module.
//
// Browsing model (filesystem -> Hopeapp catalog):
// - categories() = the start path ("全部") plus its top-level folders.
// - catalogPage lists one folder (PROPFIND Depth:1). Subfolders are
//   classified: a folder holding page images and no video file
//   directly is a COMIC BOOK (per-item comic: true, sourceId
//   "b:<b64url path>") that opens the comic reader; anything else
//   is a drill-down folder item (folder: true, sourceId
//   "folder:<b64url path>") via catalogPage opts.folder. Loose video
//   files become single-chapter items; loose .epub files become
//   NOVEL items (per-item novel: true, sourceId "e:<b64url path>")
//   that open the novel reader (the app downloads the whole EPUB
//   with module media auth and parses it in Dart).
// - Routing is PER ITEM (drama.comic || source.comic, drama.novel
//   || source.novel, app +206). The manifest deliberately does NOT
//   declare source-level comic:true / novel:true: doing so would
//   send every video to the comic/novel reader. The "comic" and
//   "novel" CAPABILITIES are declared (so the Go core dispatches
//   comicPages / novelText to this module); the source-level flags
//   stay false.
// - detail() of a book returns its chapters (each image-bearing
//   subfolder is one chapter, title = subfolder name; a folder with
//   direct images and no image subfolders is a single chapter "1");
//   comicPages(task) lists a chapter's page images, natural-sorted.
//   detail() of a video file is a single chapter; detail() of an
//   EPUB file is a single chapter whose pageUrl is the .epub URL.
//   detail() of a video folder collects the videos inside it
//   (recursing two more levels) as chapters. detail() still accepts
//   the old "d:" folder ids.
// - Covers come from poster images next to the videos (same-name
//   image, "<name>-poster", or a folder-level poster.jpg/folder.jpg/
//   cover.jpg/fanart.jpg when the folder holds a single video); book
//   covers are the folder poster else the first page of the first
//   chapter; EPUB covers are the same-name image else the folder
//   poster when the folder holds exactly one EPUB. Covers are
//   spotted in the same PROPFIND listing, never probed per file.
//   Folder items get their cover lazily through coverAddress().
// - Detail metadata comes from .nfo files when present (same-name
//   .nfo for files, movie.nfo/tvshow.nfo for folders): title, plot,
//   year, rating, genres, cast, thumb.
// - Subtitles: resolveMedia() looks for same-name .srt/.ass files
//   next to the video (same PROPFIND listing) and returns them as
//   subtitles: [{label, url}]. Only .srt/.ass are accepted (the app
//   skips anything else); download carries the module media auth
//   and a failed subtitle never blocks playback. Orphan subtitle
//   files (no matching video) are never listed.
// - .txt/.pdf and other files are never listed as novels: only
//   .epub files are novels.
// - Playback auth is HTTP Basic through the mediaAuth capability.
//   Digest auth is NOT supported: mediaAuthorization runs before the
//   request and cannot answer a Digest challenge.
// - Search is a bounded recursive file-name search from the start
//   path (max depth 3, max 150 folders, max 300 results); WebDAV has
//   no server-side search this module can rely on.
//
// Known limits: covers are plain GETs by the app cover loader and
// comic pages by the comic cache, but both attach the module media
// auth on app +206 and later (code-verified in app_covers.go /
// app_comic.go), so Basic-auth servers work; in-app behaviour still
// needs a device test. MKV and other containers play only where the
// platform player supports them.

const PAGE_SIZE = 24;
const USER_AGENT =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.6 Mobile/15E148 Safari/604.1";
const VIDEO_EXTS = {
  mp4: 1, mkv: 1, m3u8: 1, mov: 1, avi: 1, webm: 1, ts: 1, m4v: 1,
  wmv: 1, flv: 1, mpg: 1, mpeg: 1, rmvb: 1, "3gp": 1,
};
const IMAGE_EXTS = { jpg: 1, jpeg: 1, png: 1, webp: 1, gif: 1, bmp: 1 };
const IMAGE_EXT_ORDER = ["jpg", "jpeg", "png", "webp", "gif", "bmp"];
// Only .epub files are novels: .txt/.pdf are never listed.
const EPUB_EXTS = { epub: 1 };
// Only .srt/.ass are accepted as external subtitles (the app skips
// anything else). Files with exactly these stems are covers, never
// comic pages.
const SUBTITLE_EXTS = { srt: 1, ass: 1 };
const POSTER_STEMS = { poster: 1, folder: 1, cover: 1, fanart: 1 };
// Classification PROPFIND budget per catalogPage/search call: the
// cheap rule (direct images / direct videos) needs one listing per
// subfolder; past the budget, unclassified folders stay drill-down
// items instead of being guessed as books.
const CLASSIFY_MAX_PROPFIND = 60;
const LIST_TTL_MS = 30000;
const SEARCH_MAX_DEPTH = 3;
const SEARCH_MAX_DIRS = 150;
const SEARCH_MAX_RESULTS = 300;
const DETAIL_MAX_DEPTH = 2;
const DETAIL_MAX_CHAPTERS = 500;
const PROPFIND_BODY =
  '<?xml version="1.0" encoding="utf-8"?><propfind xmlns="DAV:"><prop><displayname/><resourcetype/><getcontentlength/><getlastmodified/><getcontenttype/></prop></propfind>';

// ---------------------------------------------------------------- helpers

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value) {
  return typeof value === "string" ? value : "";
}

// ---------------------------------------------------------------- base64

const B64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function utf8Bytes(text) {
  if (typeof host.utf8Encode === "function") {
    const value = host.utf8Encode(text);
    const out = [];
    for (let i = 0; i < value.length; i++) out.push(value[i] & 0xff);
    return out;
  }
  const out = [];
  const bin = unescape(encodeURIComponent(text));
  for (let i = 0; i < bin.length; i++) out.push(bin.charCodeAt(i) & 0xff);
  return out;
}

function bytesToUtf8(bytes) {
  if (typeof host.utf8Decode === "function") {
    return host.utf8Decode(new Uint8Array(bytes));
  }
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return decodeURIComponent(escape(bin));
}

function b64EncodeBytes(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64_ALPHABET[b0 >> 2];
    out += B64_ALPHABET[((b0 & 3) << 4) | (b1 >> 4)];
    out += i + 1 < bytes.length ? B64_ALPHABET[((b1 & 15) << 2) | (b2 >> 6)] : "=";
    out += i + 2 < bytes.length ? B64_ALPHABET[b2 & 63] : "=";
  }
  return out;
}

function b64DecodeToBytes(text) {
  const clean = String(text || "").replace(/[^A-Za-z0-9+/=]/g, "");
  const out = [];
  for (let i = 0; i + 4 <= clean.length; i += 4) {
    const c0 = B64_ALPHABET.indexOf(clean[i]);
    const c1 = B64_ALPHABET.indexOf(clean[i + 1]);
    const c2 = clean[i + 2] === "=" ? -1 : B64_ALPHABET.indexOf(clean[i + 2]);
    const c3 = clean[i + 3] === "=" ? -1 : B64_ALPHABET.indexOf(clean[i + 3]);
    if (c0 < 0 || c1 < 0) break;
    out.push(((c0 << 2) | (c1 >> 4)) & 0xff);
    if (c2 >= 0) out.push((((c1 & 15) << 4) | (c2 >> 2)) & 0xff);
    if (c2 >= 0 && c3 >= 0) out.push((((c2 & 3) << 6) | c3) & 0xff);
  }
  return out;
}

// URL-safe base64 without padding: the only alphabet allowed in
// category / drama / chapter ids (no "|", "/" or "\"), and it carries
// arbitrary UTF-8 paths (spaces, CJK names) safely.
function b64UrlEncode(text) {
  return b64EncodeBytes(utf8Bytes(text)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64UrlDecode(text) {
  let s = String(text || "").replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return bytesToUtf8(b64DecodeToBytes(s));
}

// ---------------------------------------------------------------- config

function readSettings() {
  try {
    if (typeof host.settings === "function") return host.settings() || {};
    return host.settings || {};
  } catch (failure) {
    return {};
  }
}

function config() {
  const settings = readSettings();
  let server = str(settings.server).trim().replace(/\/+$/, "");
  if (server && !/^https?:\/\//i.test(server)) server = "http://" + server;
  let startPath = str(settings.startPath).trim() || "/";
  if (startPath[0] !== "/") startPath = "/" + startPath;
  if (startPath.length > 1) startPath = startPath.replace(/\/+$/, "");
  const username = str(settings.username).trim();
  const password = str(settings.password);
  const showCovers = settings.showCovers !== false && settings.showCovers !== "false" && settings.showCovers !== 0;
  // The configured server URL may itself carry a path prefix
  // (http://host:8080/dav); hrefs returned by the server include it,
  // so remember it to strip it back off when parsing listings.
  let basePath = "";
  const match = server.match(/^https?:\/\/[^/]+(\/.*)?$/i);
  if (match && match[1]) basePath = match[1].replace(/\/+$/, "");
  return {
    server,
    basePath,
    username,
    password,
    startPath,
    showCovers,
    auth: username ? "Basic " + b64EncodeBytes(utf8Bytes(username + ":" + password)) : "",
  };
}

function requireConfig() {
  const cfg = config();
  if (!cfg.server) throw new Error("请先在模块设置中填写 WebDAV 服务器地址");
  return cfg;
}

// ---------------------------------------------------------------- paths

function encodePath(path) {
  return String(path)
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function decodeSegment(segment) {
  try {
    return decodeURIComponent(segment);
  } catch (failure) {
    return segment;
  }
}

function normalizePath(path) {
  let p = String(path || "/")
    .split("/")
    .map(decodeSegment)
    .join("/");
  if (p[0] !== "/") p = "/" + p;
  p = p.replace(/\/{2,}/g, "/");
  if (p.length > 1) p = p.replace(/\/+$/, "");
  return p || "/";
}

function fileUrl(cfg, path) {
  return cfg.server + encodePath(path);
}

function parentOf(path) {
  const index = path.lastIndexOf("/");
  return index <= 0 ? "/" : path.slice(0, index);
}

function extOf(name) {
  const index = name.lastIndexOf(".");
  return index > 0 ? name.slice(index + 1).toLowerCase() : "";
}

function baseOf(name) {
  const index = name.lastIndexOf(".");
  return index > 0 ? name.slice(0, index) : name;
}

function isVideo(entry) {
  return !entry.isDir && !!VIDEO_EXTS[extOf(entry.name)];
}

function isImage(entry) {
  return !entry.isDir && !!IMAGE_EXTS[extOf(entry.name)];
}

function isEpub(entry) {
  return !entry.isDir && !!EPUB_EXTS[extOf(entry.name)];
}

function isSubtitle(entry) {
  return !entry.isDir && !!SUBTITLE_EXTS[extOf(entry.name)];
}

// A cover file is never a comic page.
function isPosterFile(entry) {
  return isImage(entry) && !!POSTER_STEMS[baseOf(entry.name).toLowerCase()];
}

// Images that are EPUB covers in this folder (same-name, or
// "<name>-poster", of an .epub) are book covers, never comic pages.
// Without this, a folder of EPUBs with covers misclassifies as a
// comic book: its loose cover images look like loose page images.
// (Corner case: a genuine page image sharing an EPUB's stem in the
// same folder is excluded too — the EPUB-cover reading wins.)
function epubCoverPaths(entries) {
  const covers = new Set();
  if (!entries.some(isEpub)) return covers;
  const byName = imagesByName(entries);
  for (const epub of entries.filter(isEpub)) {
    const base = baseOf(epub.name).toLowerCase();
    for (const ext of IMAGE_EXT_ORDER) {
      const same = byName[base + "." + ext];
      if (same) covers.add(same.path);
      const tagged = byName[base + "-poster." + ext];
      if (tagged) covers.add(tagged.path);
    }
  }
  return covers;
}

// Page images of one folder: images except poster files and EPUB
// covers, natural order by file name (001, 002, 010 — not 001, 010, 002).
function pageImages(entries) {
  const epubCovers = epubCoverPaths(entries);
  return entries
    .filter((e) => isImage(e) && !isPosterFile(e) && !epubCovers.has(e.path))
    .sort((a, b) => naturalCompare(a.name, b.name));
}

// ---------------------------------------------------------------- comic classification
//
// A folder is a comic book when it holds page images and no video
// file directly. The signal must be read carefully, because a
// container of books looks like a book at first glance (its
// subfolders hold images, one level down):
//   - direct page images -> book. Chapters are the image-bearing
//     subfolders when any exist (direct images are then ignored —
//     normally posters); otherwise a single chapter titled "1".
//   - no direct images, but EVERY immediate subfolder holds page
//     images directly -> book, one chapter per subfolder (title =
//     subfolder name). This is the +206 upload layout:
//     <uploadPath>/<book>/<chapter>/page JPGs.
//   - anything else -> container (drill-down folder item). In
//     particular a folder whose subfolders are themselves books
//     (images two levels down, e.g. /Comics holding 鬼滅之刃 第4卷)
//     is a container, and a folder with only some image-bearing
//     subfolders is a container too — its chapter folders then show
//     as single-chapter books one level down, so nothing is lost.
//   - a direct video file disqualifies the folder (videos win), so
//     video folders never masquerade as comics; their image
//     subfolders are still reachable by drilling in.
// `budget` caps the extra PROPFINDs spent checking subfolders; when
// it runs out, the folder stays a container (safe: the user can
// drill in and the book is classified on that page).

function chapterCandidates(entries) {
  return entries
    .filter((e) => e.isDir)
    .sort((a, b) => naturalCompare(a.name, b.name));
}

function classifyBook(cfg, folderPath, entries, budget) {
  // entries: this folder's own listing (one PROPFIND already done).
  const directPages = pageImages(entries);
  const hasVideo = entries.some(isVideo);
  if (hasVideo) return null;
  const candidates = chapterCandidates(entries);
  const chapters = [];
  let firstPage = null;
  for (const sub of candidates) {
    if (chapters.length >= DETAIL_MAX_CHAPTERS) break;
    if (budget && budget.used >= CLASSIFY_MAX_PROPFIND) break;
    let subEntries;
    try {
      if (budget) budget.used++;
      subEntries = listFolder(cfg, sub.path);
    } catch (failure) {
      continue;
    }
    const pages = pageImages(subEntries);
    if (pages.length === 0) continue;
    chapters.push({ path: sub.path, name: sub.name, firstImage: pages[0] });
    if (!firstPage) firstPage = pages[0];
  }
  if (directPages.length > 0) {
    // A book with loose pages; chapter subfolders (if any) win over
    // the loose images.
    if (chapters.length > 0) return { chapters, firstPage, single: false };
    return { chapters: [{ path: folderPath, name: "1", firstImage: directPages[0] }], firstPage: directPages[0], single: true };
  }
  if (candidates.length > 0 && chapters.length === candidates.length) {
    return { chapters, firstPage, single: false };
  }
  return null;
}

// Full chapter list for detail(): same rule as classifyBook, but
// without the catalog budget (detail is one book; verify every
// candidate subfolder so phantom chapters never appear).
function bookChapters(cfg, folderPath, entries) {
  return classifyBook(cfg, folderPath, entries, null);
}

// ---------------------------------------------------------------- subtitles

// Same-name subtitles for one video file, from the parent folder
// listing (no extra probe): a subtitle file matches when its stem
// is exactly the video base name, or the video base name followed by
// one separator (".", "-", "_", " ") and a tag, e.g. Movie.srt,
// Movie.zh-CN.srt, Movie.en.ass. "Movie2.srt" does NOT match
// "Movie.mp4" (the next char is not a separator). Orphan subtitle
// files (no matching video) are never returned.
function subtitlesForFile(cfg, parentEntries, videoEntry) {
  const videoBase = baseOf(videoEntry.name).toLowerCase();
  const found = [];
  for (const entry of parentEntries) {
    if (!isSubtitle(entry)) continue;
    const stem = baseOf(entry.name);
    const lowerStem = stem.toLowerCase();
    let rest = null;
    if (lowerStem === videoBase) rest = "";
    else if (lowerStem.indexOf(videoBase) === 0) {
      const next = lowerStem[videoBase.length];
      if (next === "." || next === "-" || next === "_" || next === " ") {
        rest = lowerStem.slice(videoBase.length + 1);
      }
    }
    if (rest === null) continue;
    found.push({ stem, rest, path: entry.path });
  }
  found.sort((a, b) => naturalCompare(a.stem, b.stem));
  return found.map((f) => ({ label: subtitleLabel(f.rest), url: fileUrl(cfg, f.path) }));
}

function subtitleLabel(rest) {
  const r = String(rest || "").trim().toLowerCase();
  if (!r) return "字幕";
  if (/^(zh|zh-cn|zh-hans|zh-tw|zh-hant|cht|chs|sc|tc)$/.test(r)) return "中文";
  if (/^(en|eng|en-us|en-gb)$/.test(r)) return "English";
  if (/^(ja|jpn|jp)$/.test(r)) return "日文";
  if (/^(ko|kor|kr)$/.test(r)) return "韓文";
  return rest;
}

// ---------------------------------------------------------------- XML

function xmlDecode(text) {
  return String(text)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (whole, num) => String.fromCharCode(parseInt(num, 10)))
    .replace(/&amp;/g, "&");
}

// Namespace-prefix-agnostic element text (servers use D:, d:, ns0:,
// lp1: ...). The prefix pattern requires a colon, so <originaltitle>
// never matches a lookup for "title".
function xmlText(block, tag) {
  const re = new RegExp("<(?:[A-Za-z0-9_-]+:)?" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)</(?:[A-Za-z0-9_-]+:)?" + tag + ">");
  const match = block.match(re);
  return match ? xmlDecode(match[1].trim()) : "";
}

function parseMultistatus(cfg, xml, requestPath) {
  const entries = [];
  const selfPath = normalizePath(requestPath);
  const re = /<(?:[A-Za-z0-9_-]+:)?response(?:\s[^>]*)?>[\s\S]*?<\/(?:[A-Za-z0-9_-]+:)?response>/g;
  let match;
  while ((match = re.exec(xml)) !== null) {
    const block = match[0];
    let href = xmlText(block, "href");
    if (!href) continue;
    href = href.replace(/^https?:\/\/[^/]+/i, "");
    if (cfg.basePath) {
      if (href.indexOf(cfg.basePath + "/") === 0) href = href.slice(cfg.basePath.length);
      else if (href === cfg.basePath) href = "/";
    }
    const path = normalizePath(href);
    if (path === selfPath) continue;
    const isDir =
      /<(?:[A-Za-z0-9_-]+:)?collection(?:\s[^>]*)?\/?>/.test(block) || /\/$/.test(href);
    const name = xmlText(block, "displayname") || path.split("/").pop() || path;
    const size = parseInt(xmlText(block, "getcontentlength"), 10) || 0;
    const mtimeText = xmlText(block, "getlastmodified");
    const mtime = mtimeText ? Date.parse(mtimeText) || 0 : 0;
    entries.push({ path, name, isDir, size, mtime });
  }
  return entries;
}

// ---------------------------------------------------------------- DAV I/O

function davRequest(cfg, method, path, body, depth) {
  const headers = { "User-Agent": USER_AGENT };
  if (cfg.auth) headers["Authorization"] = cfg.auth;
  if (depth !== undefined) headers["Depth"] = String(depth);
  if (body) headers["Content-Type"] = "application/xml; charset=utf-8";
  try {
    return host.fetch({
      method,
      url: fileUrl(cfg, path),
      headers,
      body: body || "",
      timeoutMs: 20000,
      limit: 16 << 20,
      followRedirects: true,
      anyStatus: true,
    });
  } catch (failure) {
    throw new Error("连接 WebDAV 服务器失败：" + (failure && failure.message ? failure.message : failure));
  }
}

function propfind(cfg, path) {
  const response = davRequest(cfg, "PROPFIND", path, PROPFIND_BODY, 1);
  const status = response.status || 0;
  if (status === 401 || status === 403) {
    throw new Error("WebDAV 服务器拒绝访问（" + status + "），请检查用户名和密码");
  }
  if (status === 404) throw new Error("找不到这个文件夹（404）");
  if (status < 200 || status >= 300) throw new Error("WebDAV 请求失败：HTTP " + status);
  return parseMultistatus(cfg, response.body || "", path);
}

function listFolder(cfg, path) {
  const key = "dav:list:" + cfg.server + "|" + path;
  try {
    const cached = host.cacheGet(key);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (failure) {
    // Cache is best-effort only.
  }
  const entries = propfind(cfg, path);
  try {
    host.cacheSet(key, JSON.stringify(entries), LIST_TTL_MS);
  } catch (failure) {
    // Oversized listings simply skip the cache.
  }
  return entries;
}

function safeList(cfg, path) {
  try {
    return listFolder(cfg, path);
  } catch (failure) {
    return [];
  }
}

function fetchTextFile(cfg, path) {
  try {
    const response = davRequest(cfg, "GET", path, "", undefined);
    if ((response.status || 0) !== 200) return "";
    return response.body || "";
  } catch (failure) {
    return "";
  }
}

// ---------------------------------------------------------------- items

function naturalCompare(a, b) {
  const ax = String(a).toLowerCase().match(/\d+|\D+/g) || [];
  const bx = String(b).toLowerCase().match(/\d+|\D+/g) || [];
  const len = Math.min(ax.length, bx.length);
  for (let i = 0; i < len; i++) {
    if (ax[i] === bx[i]) continue;
    if (/^\d+$/.test(ax[i]) && /^\d+$/.test(bx[i])) {
      const diff = parseInt(ax[i], 10) - parseInt(bx[i], 10);
      if (diff) return diff;
    }
    return ax[i] < bx[i] ? -1 : 1;
  }
  return ax.length - bx.length;
}

function sizeText(bytes) {
  if (!bytes) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let index = 0;
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index++;
  }
  return (index === 0 ? String(value) : value.toFixed(1)) + " " + units[index];
}

function badgesFor(entry) {
  const badges = [];
  const name = entry.name;
  if (/(^|[^0-9])2160p([^0-9]|$)/i.test(name) || /(^|[^a-z0-9])4k([^a-z0-9]|$)/i.test(name) || /uhd/i.test(name)) {
    badges.push("4K");
  } else if (/1080p/i.test(name)) {
    badges.push("1080p");
  } else if (/720p/i.test(name)) {
    badges.push("720p");
  } else if (/480p/i.test(name)) {
    badges.push("480p");
  }
  return badges;
}

function imagesByName(entries) {
  const byName = {};
  for (const entry of entries) {
    if (isImage(entry)) byName[entry.name.toLowerCase()] = entry;
  }
  return byName;
}

function posterForFile(entries, fileEntry) {
  const byName = imagesByName(entries);
  const base = baseOf(fileEntry.name).toLowerCase();
  for (const ext of IMAGE_EXT_ORDER) {
    const hit = byName[base + "." + ext];
    if (hit) return hit;
  }
  for (const ext of IMAGE_EXT_ORDER) {
    const hit = byName[base + "-poster." + ext];
    if (hit) return hit;
  }
  for (const ext of IMAGE_EXT_ORDER) {
    const hit = byName[base + "-fanart." + ext];
    if (hit) return hit;
  }
  // A folder-level poster belongs to the folder's movie; only use it
  // when the folder holds exactly one video, so shared folders do not
  // stamp the same cover on every file.
  if (entries.filter(isVideo).length === 1) {
    for (const stem of ["poster", "folder", "cover", "fanart"]) {
      for (const ext of IMAGE_EXT_ORDER) {
        const hit = byName[stem + "." + ext];
        if (hit) return hit;
      }
    }
  }
  return null;
}

function posterInFolder(entries) {
  const byName = imagesByName(entries);
  for (const stem of ["poster", "folder", "cover", "fanart"]) {
    for (const ext of IMAGE_EXT_ORDER) {
      const hit = byName[stem + "." + ext];
      if (hit) return hit;
    }
  }
  const videos = entries.filter(isVideo);
  if (videos.length === 1) return posterForFile(entries, videos[0]);
  return null;
}

// EPUB cover: same-name image / "<name>-poster" first; a
// folder-level poster only when the folder holds exactly one EPUB,
// so shared folders do not stamp the same cover on every book.
function posterForEpub(entries, epubEntry) {
  const byName = imagesByName(entries);
  const base = baseOf(epubEntry.name).toLowerCase();
  for (const ext of IMAGE_EXT_ORDER) {
    const hit = byName[base + "." + ext];
    if (hit) return hit;
  }
  for (const ext of IMAGE_EXT_ORDER) {
    const hit = byName[base + "-poster." + ext];
    if (hit) return hit;
  }
  if (entries.filter(isEpub).length === 1) {
    for (const stem of ["poster", "folder", "cover", "fanart"]) {
      for (const ext of IMAGE_EXT_ORDER) {
        const hit = byName[stem + "." + ext];
        if (hit) return hit;
      }
    }
  }
  return null;
}

function fileDrama(cfg, entry, entries, categoryName) {
  const sourceId = "f:" + b64UrlEncode(entry.path);
  const title = baseOf(entry.name);
  let cover = "";
  if (cfg.showCovers) {
    const poster = posterForFile(entries, entry);
    if (poster) cover = fileUrl(cfg, poster.path);
  }
  const parts = [];
  const yearMatch = entry.name.match(/\b(19|20)\d{2}\b/);
  if (yearMatch) parts.push(yearMatch[0]);
  const size = sizeText(entry.size);
  if (size) parts.push(size);
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId,
    title,
    name: title,
    desc: "",
    intro: "",
    cover,
    coverUrl: cover,
    categoryName: categoryName || "",
    channelName: "WebDAV",
    remark: parts.join(" · "),
    score: "",
    badges: badgesFor(entry),
    releaseStatus: "finished",
  };
}

function folderDrama(cfg, entry, categoryName) {
  // Folder contract (app +198/+199): sourceId "folder:<id>" with
  // folder: true; the app opens a folder catalog page for it and
  // passes the bare id back as catalogPage opts.folder. The id is the
  // b64url-encoded path (same alphabet as the old "d:" ids, so no
  // "|", "/" or "\" ever appears in an id).
  const sourceId = "folder:" + b64UrlEncode(entry.path);
  const title = entry.name;
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId,
    title,
    name: title,
    desc: "",
    intro: "",
    cover: "",
    coverUrl: "",
    categoryName: categoryName || "",
    channelName: "WebDAV",
    remark: "資料夾",
    score: "",
    badges: ["資料夾"],
    folder: true,
    releaseStatus: "finished",
  };
}

function bookDrama(cfg, entry, categoryName, book, entries) {
  // A comic book: a plain drama (folder NOT set), so tapping it
  // opens the detail page with chapters; the app routes it to the
  // comic reader via the PER-ITEM comic: true flag (app +206).
  // sourceId "b:<b64url path>". remark carries the chapter count.
  // book: classifyBook/bookChapters result { chapters, firstPage };
  // entries: the book folder's own listing (for the folder poster).
  // Cover = folder poster, else first page of first chapter.
  const sourceId = "b:" + b64UrlEncode(entry.path);
  const title = entry.name;
  let cover = "";
  if (cfg.showCovers) {
    if (entries) {
      const poster = posterInFolder(entries);
      if (poster) cover = fileUrl(cfg, poster.path);
    }
    if (!cover && book && book.firstPage) cover = fileUrl(cfg, book.firstPage.path);
  }
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId,
    title,
    name: title,
    desc: "",
    intro: "",
    cover,
    coverUrl: cover,
    categoryName: categoryName || "",
    channelName: "WebDAV",
    remark: book ? book.chapters.length + " 話" : "",
    score: "",
    badges: [],
    comic: true,
    releaseStatus: "finished",
  };
}

function epubDrama(cfg, entry, entries, categoryName) {
  // A novel item: a plain drama routed to the novel reader via the
  // PER-ITEM novel: true flag (app +206). The reader downloads the
  // whole .epub (with module media auth) and parses it in Dart, so
  // detail() is a single chapter whose pageUrl is the .epub URL.
  const sourceId = "e:" + b64UrlEncode(entry.path);
  const title = baseOf(entry.name);
  let cover = "";
  if (cfg.showCovers) {
    const poster = posterForEpub(entries, entry);
    if (poster) cover = fileUrl(cfg, poster.path);
  }
  const parts = [];
  const size = sizeText(entry.size);
  if (size) parts.push(size);
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId,
    title,
    name: title,
    desc: "",
    intro: "",
    cover,
    coverUrl: cover,
    categoryName: categoryName || "",
    channelName: "WebDAV",
    remark: parts.join(" · "),
    score: "",
    badges: ["EPUB"],
    novel: true,
    releaseStatus: "finished",
  };
}

function sortEntries(entries, sortId) {
  const list = entries.slice();
  const byName = (a, b) => naturalCompare(a.name, b.name);
  const foldersFirst = (a, b) => (a.isDir === b.isDir ? 0 : a.isDir ? -1 : 1);
  switch (sortId) {
    case "name-desc":
      list.sort((a, b) => foldersFirst(a, b) || -byName(a, b));
      break;
    case "date-desc":
      list.sort((a, b) => b.mtime - a.mtime || byName(a, b));
      break;
    case "date-asc":
      list.sort((a, b) => a.mtime - b.mtime || byName(a, b));
      break;
    case "size-desc":
      list.sort((a, b) => b.size - a.size || byName(a, b));
      break;
    case "size-asc":
      list.sort((a, b) => a.size - b.size || byName(a, b));
      break;
    default:
      list.sort((a, b) => foldersFirst(a, b) || byName(a, b));
  }
  return list;
}

function pageSlice(items, page) {
  const p = Math.max(1, parseInt(page, 10) || 1);
  const start = (p - 1) * PAGE_SIZE;
  return { items: items.slice(start, start + PAGE_SIZE), hasMore: start + PAGE_SIZE < items.length };
}

// The app core strips the "<source>:" prefix before calling detail()
// (SplitProviderDramaID cuts at the first ":"), so detail() normally
// receives the bare sourceID "folder:<b64>" / "f:<b64>" / "b:<b64>" /
// "e:<b64>" (old installs: "d:<b64>"). Older callers (and the
// harness) may pass the full drama id "webdav:folder:<b64>" or a
// "detail/..." form. Accept every shape: only drop a leading segment
// when what remains is a real folder:/f:/d:/b:/e: sourceID.
function normalizeRef(ref) {
  let id = String(ref || "").trim();
  if (id.startsWith("detail/")) id = id.slice("detail/".length);
  if (id.startsWith("f:") || id.startsWith("d:") || id.startsWith("folder:") || id.startsWith("b:") || id.startsWith("e:")) return id;
  const separator = id.indexOf(":");
  if (separator >= 0) {
    let rest = id.slice(separator + 1);
    if (rest.startsWith("detail/")) rest = rest.slice("detail/".length);
    if (rest.startsWith("f:") || rest.startsWith("d:") || rest.startsWith("folder:") || rest.startsWith("b:") || rest.startsWith("e:")) return rest;
    return rest.trim();
  }
  return id;
}

// ---------------------------------------------------------------- NFO

function parseNfo(xml) {
  if (!xml) return null;
  const meta = { title: "", plot: "", year: "", rating: "", genres: [], cast: [], thumb: "" };
  meta.title = xmlText(xml, "title") || xmlText(xml, "originaltitle");
  meta.plot = xmlText(xml, "plot") || xmlText(xml, "outline");
  meta.year = xmlText(xml, "year");
  let rating = "";
  const ratingsBlock = xml.match(/<(?:[A-Za-z0-9_-]+:)?ratings(?:\s[^>]*)?>([\s\S]*?)<\/(?:[A-Za-z0-9_-]+:)?ratings>/);
  if (ratingsBlock) rating = xmlText(ratingsBlock[1], "value");
  if (!rating) rating = xmlText(xml, "rating");
  const ratingNum = parseFloat(rating);
  if (!isNaN(ratingNum) && ratingNum > 0) meta.rating = ratingNum.toFixed(1);
  const genreRe = /<(?:[A-Za-z0-9_-]+:)?genre(?:\s[^>]*)?>([\s\S]*?)<\/(?:[A-Za-z0-9_-]+:)?genre>/g;
  let genreMatch;
  while ((genreMatch = genreRe.exec(xml)) !== null) {
    const genre = xmlDecode(genreMatch[1].trim());
    if (genre) meta.genres.push(genre);
  }
  const actorRe = /<(?:[A-Za-z0-9_-]+:)?actor(?:\s[^>]*)?>([\s\S]*?)<\/(?:[A-Za-z0-9_-]+:)?actor>/g;
  let actorMatch;
  while ((actorMatch = actorRe.exec(xml)) !== null) {
    const name = xmlText(actorMatch[1], "name");
    const role = xmlText(actorMatch[1], "role");
    if (name) meta.cast.push(role ? { name, role } : { name });
  }
  meta.thumb = xmlText(xml, "thumb");
  return meta;
}

function applyNfo(cfg, drama, nfo, folderPath) {
  if (!nfo) return;
  if (nfo.title) {
    drama.title = nfo.title;
    drama.name = nfo.title;
  }
  if (nfo.plot) {
    drama.desc = nfo.plot;
    drama.intro = nfo.plot;
  }
  if (nfo.rating) drama.score = nfo.rating;
  const parts = [];
  if (nfo.year) parts.push(nfo.year);
  if (drama.remark && drama.remark !== "資料夾") parts.push(drama.remark);
  if (parts.length) drama.remark = parts.join(" · ");
  const tags = [];
  const seen = {};
  const pushTag = (value) => {
    const tag = str(value).trim();
    if (!tag || seen[tag]) return;
    seen[tag] = 1;
    if (tags.length < 24) tags.push(tag);
  };
  for (const genre of nfo.genres) pushTag(genre);
  for (const member of nfo.cast) pushTag(member.name);
  if (tags.length) drama.tags = tags;
  if (nfo.cast.length) drama.cast = nfo.cast;
  if (cfg.showCovers && nfo.thumb && !drama.cover) {
    if (/^https?:\/\//i.test(nfo.thumb)) {
      drama.cover = nfo.thumb;
    } else if (nfo.thumb[0] === "/") {
      drama.cover = fileUrl(cfg, nfo.thumb);
    } else {
      drama.cover = fileUrl(cfg, (folderPath === "/" ? "" : folderPath) + "/" + nfo.thumb);
    }
    drama.coverUrl = drama.cover;
  }
}

function collectVideos(cfg, folderPath, depth, out) {
  const entries = listFolder(cfg, folderPath);
  const videos = entries.filter(isVideo).sort((a, b) => naturalCompare(a.name, b.name));
  for (const video of videos) {
    if (out.length < DETAIL_MAX_CHAPTERS) out.push(video);
  }
  if (depth < DETAIL_MAX_DEPTH) {
    const dirs = entries.filter((e) => e.isDir).sort((a, b) => naturalCompare(a.name, b.name));
    for (const dir of dirs) {
      if (out.length >= DETAIL_MAX_CHAPTERS) break;
      collectVideos(cfg, dir.path, depth + 1, out);
    }
  }
  return entries;
}

// ---------------------------------------------------------------- exports

module.exports = {
  categories() {
    const cfg = config();
    if (!cfg.server) return [];
    const out = [{ id: "root", name: "全部" }];
    try {
      const entries = listFolder(cfg, cfg.startPath);
      const dirs = entries.filter((e) => e.isDir).sort((a, b) => naturalCompare(a.name, b.name));
      for (const dir of dirs) out.push({ id: "dir:" + b64UrlEncode(dir.path), name: dir.name });
    } catch (failure) {
      // Server unreachable / bad credentials: keep the root tab so
      // catalogPage can surface the real error to the user.
    }
    return out;
  },

  validCategory(category) {
    const cfg = config();
    if (!cfg.server || !category) return false;
    if (category === "root") return true;
    if (String(category).indexOf("dir:") === 0) {
      try {
        return !!b64UrlDecode(String(category).slice(4));
      } catch (failure) {
        return false;
      }
    }
    return false;
  },

  filters(category) {
    return [
      {
        id: "sort",
        name: "排序",
        options: [
          { id: "", name: "名稱" },
          { id: "name-desc", name: "名稱（倒序）" },
          { id: "date-desc", name: "日期（新到舊）" },
          { id: "date-asc", name: "日期（舊到新）" },
          { id: "size-desc", name: "大小（大到小）" },
          { id: "size-asc", name: "大小（小到大）" },
        ],
      },
    ];
  },

  catalogPage(page, category, filters) {
    const cfg = requireConfig();
    let folderPath = cfg.startPath;
    let categoryName = "全部";
    // Folder drill-down (app +198/+199): the app passes the bare
    // folder id as opts.folder (the "folder:" prefix already
    // stripped); nativeKeepFolderFilter keeps only that key, so sort
    // is unavailable on drilled-in pages. The id is the b64url path.
    if (isRecord(filters) && str(filters.folder).trim()) {
      try {
        folderPath = b64UrlDecode(str(filters.folder).trim());
      } catch (failure) {
        throw new Error("无效的文件夹");
      }
      if (!folderPath || folderPath[0] !== "/") throw new Error("无效的文件夹");
      categoryName = folderPath.split("/").pop() || folderPath;
    } else if (category && category !== "root") {
      if (String(category).indexOf("dir:") !== 0) throw new Error("无效的 WebDAV 分类");
      folderPath = b64UrlDecode(String(category).slice(4));
      categoryName = folderPath.split("/").pop() || folderPath;
    }
    const entries = listFolder(cfg, folderPath);
    const sortId = isRecord(filters) ? str(filters.sort).trim() : "";
    const visible = entries.filter((e) => e.isDir || isVideo(e) || isEpub(e));
    const sorted = sortEntries(visible, sortId);
    // Classify each subfolder: book -> comic drama (opens detail),
    // anything else -> drill-down folder item. Classification costs
    // extra PROPFINDs, capped by the shared budget; over budget the
    // folder stays a drill-down item (safe default).
    const budget = { used: 0 };
    const items = sorted.map((entry) => {
      if (entry.isDir) {
        const subEntries = safeList(cfg, entry.path);
        const book = classifyBook(cfg, entry.path, subEntries, budget);
        if (book) return bookDrama(cfg, entry, categoryName, book, subEntries);
        return folderDrama(cfg, entry, categoryName);
      }
      if (isEpub(entry)) return epubDrama(cfg, entry, entries, categoryName);
      return fileDrama(cfg, entry, entries, categoryName);
    });
    return pageSlice(items, page);
  },

  search(page, query, filters) {
    const cfg = requireConfig();
    const rawTerm = String(query || "").trim();
    const term = rawTerm.toLowerCase();
    if (!term) return { items: [], hasMore: false };
    // Bounded recursive file-name search from the start path: at most
    // SEARCH_MAX_DIRS folder listings, depth SEARCH_MAX_DEPTH below
    // the start path, SEARCH_MAX_RESULTS hits. Listings are cached
    // for 30s, so paging through results does not re-walk the tree.
    const results = [];
    const queue = [{ path: cfg.startPath, depth: 0 }];
    let visited = 0;
    const budget = { used: 0 };
    while (queue.length > 0 && visited < SEARCH_MAX_DIRS && results.length < SEARCH_MAX_RESULTS) {
      const current = queue.shift();
      visited++;
      let entries;
      try {
        entries = listFolder(cfg, current.path);
      } catch (failure) {
        continue;
      }
      for (const entry of entries) {
        if (results.length >= SEARCH_MAX_RESULTS) break;
        if (entry.isDir) {
          if (entry.name.toLowerCase().indexOf(term) >= 0) {
            const subEntries = safeList(cfg, entry.path);
            const book = classifyBook(cfg, entry.path, subEntries, budget);
            const drama = book
              ? bookDrama(cfg, entry, "", book, subEntries)
              : folderDrama(cfg, entry, "");
            drama.tags = [rawTerm];
            results.push(drama);
          }
          if (current.depth < SEARCH_MAX_DEPTH) queue.push({ path: entry.path, depth: current.depth + 1 });
        } else if (isVideo(entry) && entry.name.toLowerCase().indexOf(term) >= 0) {
          const drama = fileDrama(cfg, entry, entries, "");
          drama.tags = [rawTerm];
          results.push(drama);
        } else if (isEpub(entry) && entry.name.toLowerCase().indexOf(term) >= 0) {
          const drama = epubDrama(cfg, entry, entries, "");
          drama.tags = [rawTerm];
          results.push(drama);
        }
      }
    }
    results.sort((a, b) => naturalCompare(a.title, b.title));
    return pageSlice(results, page);
  },

  detail(ref) {
    const cfg = requireConfig();
    const sourceId = normalizeRef(ref);
    // Kinds: "f:" file, "b:" comic book folder, "e:" EPUB file,
    // "folder:" folder (current), "d:" folder (pre-folder installs /
    // cached items — same behaviour as "folder:", opens the detail
    // page with collected chapters).
    let kind = sourceId.slice(0, 2);
    let encoded = sourceId.slice(2);
    if (sourceId.indexOf("folder:") === 0) {
      kind = "folder:";
      encoded = sourceId.slice(7);
    }
    let path = "";
    try {
      path = b64UrlDecode(encoded);
    } catch (failure) {
      path = "";
    }
    if (!path || (kind !== "f:" && kind !== "d:" && kind !== "folder:" && kind !== "b:" && kind !== "e:")) throw new Error("无效的 WebDAV 条目 ID");
    if (kind === "f:") {
      const name = path.split("/").pop() || path;
      const parentPath = parentOf(path);
      const parentEntries = safeList(cfg, parentPath);
      const found = parentEntries.find((e) => e.path === path);
      const entry = found || { path, name, isDir: false, size: 0, mtime: 0 };
      const drama = fileDrama(cfg, entry, parentEntries, "");
      const nfoPath = path.slice(0, path.length - extOf(name).length - 1) + ".nfo";
      applyNfo(cfg, drama, parseNfo(fetchTextFile(cfg, nfoPath)), parentPath);
      const chapter = {
        id: host.chapterId(sourceId, "v" + b64UrlEncode(path)),
        source: host.source,
        title: baseOf(name),
        pageUrl: fileUrl(cfg, path),
        currentEpisode: 1,
      };
      return { drama, chapters: [chapter] };
    }
    if (kind === "b:") {
      const name = path.split("/").pop() || path;
      const topEntries = listFolder(cfg, path);
      const book = bookChapters(cfg, path, topEntries);
      if (!book) throw new Error("这个文件夹里没有漫画图片");
      const drama = bookDrama(cfg, { path, name, isDir: true, size: 0, mtime: 0 }, "", book, topEntries);
      let nfo = parseNfo(fetchTextFile(cfg, path + "/movie.nfo"));
      if (!nfo || (!nfo.title && !nfo.plot)) {
        nfo = parseNfo(fetchTextFile(cfg, path + "/tvshow.nfo")) || nfo;
      }
      applyNfo(cfg, drama, nfo, path);
      const chapters = book.chapters.map((chapter, index) => ({
        id: host.chapterId(sourceId, "c" + b64UrlEncode(chapter.path)),
        source: host.source,
        title: chapter.name,
        pageUrl: fileUrl(cfg, chapter.path),
        currentEpisode: index + 1,
      }));
      return { drama, chapters };
    }
    if (kind === "e:") {
      const name = path.split("/").pop() || path;
      const parentPath = parentOf(path);
      const parentEntries = safeList(cfg, parentPath);
      const found = parentEntries.find((e) => e.path === path);
      const entry = found || { path, name, isDir: false, size: 0, mtime: 0 };
      const drama = epubDrama(cfg, entry, parentEntries, "");
      const nfoPath = path.slice(0, path.length - extOf(name).length - 1) + ".nfo";
      applyNfo(cfg, drama, parseNfo(fetchTextFile(cfg, nfoPath)), parentPath);
      const chapter = {
        id: host.chapterId(sourceId, "v" + b64UrlEncode(path)),
        source: host.source,
        title: baseOf(name),
        pageUrl: fileUrl(cfg, path),
        currentEpisode: 1,
      };
      return { drama, chapters: [chapter] };
    }
    const name = path.split("/").pop() || path;
    const videos = [];
    const topEntries = collectVideos(cfg, path, 0, videos);
    if (videos.length === 0) throw new Error("这个文件夹里没有可播放的视频");
    const drama = folderDrama(cfg, { path, name, isDir: true, size: 0, mtime: 0 }, "");
    if (cfg.showCovers) {
      const poster = posterInFolder(topEntries);
      if (poster) {
        drama.cover = fileUrl(cfg, poster.path);
        drama.coverUrl = drama.cover;
      }
    }
    let nfo = parseNfo(fetchTextFile(cfg, path + "/movie.nfo"));
    if (!nfo || (!nfo.title && !nfo.plot)) {
      nfo = parseNfo(fetchTextFile(cfg, path + "/tvshow.nfo")) || nfo;
    }
    applyNfo(cfg, drama, nfo, path);
    const chapters = videos.map((video, index) => ({
      id: host.chapterId(sourceId, "v" + b64UrlEncode(video.path)),
      source: host.source,
      title: baseOf(video.name),
      pageUrl: fileUrl(cfg, video.path),
      currentEpisode: index + 1,
    }));
    return { drama, chapters };
  },

  resolveMedia(task) {
    const cfg = requireConfig();
    const chapterId = task && isRecord(task.chapter) ? str(task.chapter.id) : "";
    // Chapter ids are "<source>:<sourceID>:<key>" where the sourceID
    // itself contains a ":" ("folder:<b64>"), so the key is the LAST
    // ":"-segment. b64url never contains ":", so segments are clean.
    const parts = chapterId.split(":");
    let path = "";
    for (let i = parts.length - 1; i >= 0 && !path; i--) {
      const segment = parts[i];
      if (segment.length > 1 && segment[0] === "v") {
        try {
          const decoded = b64UrlDecode(segment.slice(1));
          if (decoded && decoded[0] === "/") path = decoded;
        } catch (failure) {
          path = "";
        }
      }
    }
    let url = "";
    if (path) {
      url = fileUrl(cfg, path);
    } else if (task && isRecord(task.chapter) && str(task.chapter.pageUrl)) {
      url = str(task.chapter.pageUrl);
      // Derive the server path back from the URL so same-name
      // subtitles can be found in the parent listing.
      let rest = url;
      if (rest.indexOf(cfg.server) === 0) rest = rest.slice(cfg.server.length);
      rest = rest.replace(/^https?:\/\/[^/]+/i, "");
      path = normalizePath(rest);
    }
    if (!url) throw new Error("缺少要播放的文件信息，请重新打开详情页再试");
    const media = { url, referer: cfg.server + "/" };
    // Same-name external subtitles (.srt/.ass) next to the video:
    // looked up in the parent listing (cached 30s). A failed lookup
    // never blocks playback — media plays without subtitles.
    if (path && path[0] === "/") {
      const parentEntries = safeList(cfg, parentOf(path));
      const videoEntry = parentEntries.find((e) => e.path === path) ||
        { path, name: path.split("/").pop() || path, isDir: false, size: 0, mtime: 0 };
      const subtitles = subtitlesForFile(cfg, parentEntries, videoEntry);
      if (subtitles.length) media.subtitles = subtitles;
    }
    return host.finishMedia(media);
  },

  comicPages(task) {
    const cfg = requireConfig();
    const chapter = task && isRecord(task.chapter) ? task.chapter : {};
    // Chapter ids are "<source>:<sourceID>:<key>" where the sourceID
    // itself contains a ":" ("b:<b64>"), so the key is the LAST
    // ":"-segment. b64url never contains ":", so segments are clean.
    const chapterId = str(chapter.id);
    const parts = chapterId.split(":");
    let path = "";
    for (let i = parts.length - 1; i >= 0 && !path; i--) {
      const segment = parts[i];
      if (segment.length > 1 && segment[0] === "c") {
        try {
          const decoded = b64UrlDecode(segment.slice(1));
          if (decoded && decoded[0] === "/") path = decoded;
        } catch (failure) {
          path = "";
        }
      }
    }
    // Fallback: the chapter pageUrl is the WebDAV folder URL of the
    // chapter; strip the server prefix back to a path.
    if (!path && str(chapter.pageUrl)) {
      let url = str(chapter.pageUrl);
      if (url.indexOf(cfg.server) === 0) url = url.slice(cfg.server.length);
      url = url.replace(/^https?:\/\/[^/]+/i, "");
      path = normalizePath(url);
    }
    if (!path || path[0] !== "/") throw new Error("这一话缺少页面地址，请重新打开详情页再试");
    const entries = listFolder(cfg, path);
    const pages = pageImages(entries).map((image) => ({
      url: fileUrl(cfg, image.path),
      referer: cfg.server + "/",
    }));
    if (pages.length === 0) throw new Error("这一话没有图片");
    return { pages };
  },

  novelText(task) {
    // EPUB novels are read by the novel reader, which downloads the
    // whole .epub and parses it in Dart — novelText is never called
    // for them. This export exists only so the declared "novel"
    // capability has a complete provider contract.
    throw new Error("EPUB 小說請用小說閱讀器打開");
  },

  coverAddress(drama, id) {
    try {
      const cfg = config();
      if (!cfg.server || !cfg.showCovers) return "";
      // The core passes the bare sourceID as the second argument;
      // drama.sourceId is only a fallback (it may be unset on
      // catalog-cached dramas).
      const sourceId = normalizeRef(str(id) || (isRecord(drama) ? str(drama.sourceId) : ""));
      let kind = sourceId.slice(0, 2);
      let encoded = sourceId.slice(2);
      if (sourceId.indexOf("folder:") === 0) {
        kind = "folder:";
        encoded = sourceId.slice(7);
      }
      const path = b64UrlDecode(encoded);
      if (!path) return "";
      if (kind === "d:" || kind === "folder:") {
        const poster = posterInFolder(listFolder(cfg, path));
        return poster ? fileUrl(cfg, poster.path) : "";
      }
      if (kind === "b:") {
        const entries = listFolder(cfg, path);
        const poster = posterInFolder(entries);
        if (poster) return fileUrl(cfg, poster.path);
        const book = bookChapters(cfg, path, entries);
        if (book && book.firstPage) return fileUrl(cfg, book.firstPage.path);
        return "";
      }
      if (kind === "e:") {
        const entries = listFolder(cfg, parentOf(path));
        const entry = entries.find((e) => e.path === path);
        if (!entry) return "";
        const poster = posterForEpub(entries, entry);
        return poster ? fileUrl(cfg, poster.path) : "";
      }
      if (kind === "f:") {
        const entries = listFolder(cfg, parentOf(path));
        const entry = entries.find((e) => e.path === path);
        if (!entry) return "";
        const poster = posterForFile(entries, entry);
        return poster ? fileUrl(cfg, poster.path) : "";
      }
      return "";
    } catch (failure) {
      return "";
    }
  },

  mediaAuthorization(address, referer) {
    const cfg = config();
    if (cfg.username) return { header: "Authorization", value: cfg.auth };
    // Anonymous server: the core rejects an empty header, so send a
    // harmless marker instead of bogus Basic credentials (a "Basic :"
    // header would make some servers answer 401).
    return { header: "X-Hopeapp-WebDAV", value: "1" };
  },

  rejectMediaAuthorization(address, value) {
    // Basic credentials are static; there is nothing to refresh.
  },
};
