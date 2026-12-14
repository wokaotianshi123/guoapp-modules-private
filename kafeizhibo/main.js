// 咖啡體育 · ported from upstream GuoApp module (xduo.bbroot.com/idj, 小多 1.0.7)
// Async upstream code hand de-asynced for Hopeapp sync runtime; upstream
// promo line stripped. Live sports (football/basketball/NBA) + recordings.
function __id(v){ return v; }
function __seqAll(a){ return a; }
function __then(thunk, fn){
  try { var r = fn(thunk()); return { catch: function(){ return r; } }; }
  catch (e) { return { catch: function(f){ return f(e); } }; }
}
var __settingsObj = {};
try { __settingsObj = (typeof host.settings === "function") ? (host.settings() || {}) : (host.settings || {}); } catch (e) { __settingsObj = {}; }
if (typeof host.log !== "function") host.log = function(){};
host.error = function(code, message){ return new Error(String(message || code || "咖啡體育錯誤")); };
host.http = { request: function(req){
  var r = host.fetch({ url: req.url, method: req.method || "GET", headers: req.headers || {}, body: req.body, timeoutMs: req.timeout || 25000, limit: 8*1024*1024, acceptStatus: [400,401,403,404,500,502,503] });
  return { status: r.status || 0, body: r.body || "" };
} };

// ---- upstream (de-asynced) ----
const BASE = "https://kafeizhibo.cc";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36";
const COVER_HEADERS = { Referer: BASE + "/" };
function streamHeaders(referer) {
  return {
    Referer: referer || BASE + "/",
    "User-Agent": UA,
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    Origin: BASE,
    Accept: "*/*"
  };
}
function replayHeaders() {
  // Recording variant/segment hosts reject requests carrying a Referer
  // (403 "the source host is forbidden"); keep it out.
  return {
    "User-Agent": UA,
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    Origin: BASE,
    Accept: "*/*"
  };
}
function hostErr(code, msg) { return host.error(code, msg); }
function fetchText(url, referer) {
  try {
    const r = host.http.request({ url: url, method: "GET", headers: streamHeaders(referer) });
    if (r.status !== 200) return "";
    return String(r.body || "");
  } catch (e) { return ""; }
}
function resolveVariant(url, referer) {
  const text = fetchText(url, referer);
  if (!text || text.indexOf("#EXTM3U") < 0) return url;
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line && line.charAt(0) !== "#" && line.indexOf("http") === 0) return line;
  }
  return url;
}
function req(path, referer) {
  const r = host.http.request({
    url: BASE + path,
    method: "GET",
    headers: {
      "User-Agent": UA,
      Accept: "application/json, text/plain, */*",
      Referer: referer || BASE + "/live/all"
    }
  });
  if (r.status !== 200) throw hostErr("E_HTTP", "站点返回错误：" + r.status);
  let j;
  try { j = JSON.parse(r.body); } catch (e) { throw hostErr("E_PARSE", "站点返回的不是 JSON"); }
  if (j.code !== 200) throw hostErr("E_EMPTY", "站点返回错误：" + (j.msg || j.code));
  return j.data;
}
function absUrl(u) {
  if (!u) return "";
  if (u.indexOf("http") === 0) return u;
  if (u.indexOf("//") === 0) return "https:" + u;
  return BASE + (u.charAt(0) === "/" ? u : "/" + u);
}
function sportType(room) {
  const mi = room.match_info || {};
  return String(mi.type || "");
}
function cover4(url) {
  return { cover: url, coverUrl: url, pic: url, image: url, coverHeaders: COVER_HEADERS };
}
function liveCard(room) {
  const roomId = String(room.room_id || "");
  const mi = room.match_info || {};
  const home = room.home_team || mi.home_team || "";
  const away = room.away_team || mi.away_team || "";
  const league = room.league_name || mi.league_name || "";
  const title = home + " vs " + away + (league ? " (" + league + ")" : "");
  let cover = absUrl(room.screenshot || "");
  if (!cover || cover.indexOf("default") !== -1) cover = mi.home_team_logo || "";
  const hs = room.home_score != null ? room.home_score : mi.home_score;
  const as = room.away_score != null ? room.away_score : mi.away_score;
  const card = cover4(cover);
  card.id = "live_" + roomId;
  card.title = "🔴 " + title;
  card.remarks = hs + " - " + as + " | " + (room.name || "");
  return card;
}
function recCard(m) {
  const matchId = String(m.match_id || "");
  const home = m.home_team || "";
  const away = m.away_team || "";
  const league = m.league_name || "";
  const title = home + " vs " + away + (league ? " (" + league + ")" : "");
  let cover = absUrl(m.cover_image || "");
  if (!cover || cover.indexOf("default_cover") !== -1) cover = m.home_team_logo || "";
  const card = cover4(cover);
  card.id = matchId;
  card.title = title;
  card.remarks = (m.home_score != null ? m.home_score : "") + " - " + (m.away_score != null ? m.away_score : "") + " | " + (m.start_time || "") + " | " + (m.recording_count || 0) + "个录像";
  return card;
}
function liveFilter(list, type) {
  if (!type) return list;
  return list.filter(function (r) { return sportType(r) === type; });
}
function fetchLive() {
  const d = req("/api/v1/archor", BASE + "/live/all");
  return Array.isArray(d) ? d : [];
}
function fetchRecordings(page, size, league, type) {
  let path = "/api/v1/recordings?page=" + page + "&size=" + size;
  if (league) path += "&league=" + encodeURIComponent(league);
  else if (type) path += "&type=" + type;
  const d = req(path, BASE + "/pc/replay");
  return Array.isArray(d) ? d : [];
}
function dedupRooms(list) {
  const seen = {};
  const out = [];
  for (const r of list) {
    const id = String(r.room_id || "");
    if (!id || seen[id]) continue;
    seen[id] = true;
    out.push(r);
  }
  return out;
}
const CATS = [
  { id: "live_all", name: "直播全部", group: "直播" },
  { id: "live_1", name: "直播足球", group: "直播" },
  { id: "live_2", name: "直播篮球", group: "直播" },
  { id: "all", name: "录像全部", group: "录像" },
  { id: "1", name: "录像足球", group: "录像" },
  { id: "2", name: "录像篮球", group: "录像" },
  { id: "nba", name: "录像NBA", group: "录像" }
];
var __up = {
  home() {
    const rooms = fetchLive();
    return { categories: CATS.slice(), items: dedupRooms(rooms).map(liveCard), hasMore: false };
  },
  category(args) {
    const catId = String((args && args.id) || "live_all");
    const page = Math.max(1, parseInt((args && args.page) || 1, 10) || 1);
    if (catId === "live_all" || catId === "live_1" || catId === "live_2") {
      const rooms = fetchLive();
      const type = catId === "live_all" ? "" : catId.split("_")[1];
      return { items: dedupRooms(liveFilter(rooms, type)).map(liveCard), page: 1, hasMore: false };
    }
    let size = 30, league = "", type = "";
    if (catId === "nba") { size = 20; league = "NBA"; }
    else if (catId === "all") { size = 30; }
    else { size = 30; type = catId; }
    const recs = fetchRecordings(page, size, league, type);
    return { items: recs.map(recCard), page: page, hasMore: recs.length === size };
  },
  detail(args) {
    const id = String((args && args.id) || "");
    if (id.indexOf("live_") === 0) {
      const roomId = id.slice(5);
      if (!roomId) throw hostErr("E_PARAM", "这一集地址无效，返回重进一次");
      const d = req("/api/v1/room/" + roomId, BASE + "/room/" + roomId);
      const info = d.room_info || {};
      const signals = Array.isArray(d.signals) ? d.signals : [];
      const home = info.home_team || "";
      const away = info.away_team || "";
      const league = info.league || "";
      const title = home + " vs " + away + (league ? " (" + league + ")" : "");
      const teams = d.teams || {};
      const logo = (teams.home && teams.home.logo) || "";
      const picked = [];
      for (let i = 0; i < signals.length; i++) {
        const s = signals[i];
        if (!s.stream_url) continue;
        const name = s.name || "线路" + (i + 1);
        picked.push({
          line: { name: name, episodes: [{ id: "live_" + roomId + "|" + i, name: name, title: name }] },
          cat: String(s.category || "")
        });
      }
      // Original-sound lines (category 2) first, per upstream.
      picked.sort(function (a, b) { return (a.cat === "2" ? 0 : 1) - (b.cat === "2" ? 0 : 1); });
      const lines = picked.map(function (p) { return p.line; });
      if (!lines.length) {
        const archor = d.archor || {};
        if (archor.stream_url) {
          const name = archor.name || "直播";
          lines.push({ name: name, episodes: [{ id: "live_" + roomId + "|0", name: name, title: name }] });
        }
      }
      if (!lines.length) throw hostErr("E_EMPTY", "这场直播暂时没有可播线路");
      const desc = (league ? league + " " : "") + home + " vs " + away + "，比分 " + (info.home_score != null ? info.home_score : "") + " - " + (info.away_score != null ? info.away_score : "") + (info.start_time ? "，开赛 " + info.start_time : "");
      const out = cover4(logo);
      out.id = id;
      out.title = "🔴 " + title;
      out.desc = desc;
      out.lines = lines;
      return out;
    }
    if (!id) throw hostErr("E_PARAM", "这一集地址无效，返回重进一次");
    const d = req("/api/v1/match/" + id + "/recordings", BASE + "/pc/replay");
    const m = d.match || {};
    const replays = Array.isArray(d.replays) ? d.replays : [];
    const highlights = Array.isArray(d.highlights) ? d.highlights : [];
    const home = m.home_team || "";
    const away = m.away_team || "";
    const league = m.league_name || "";
    const title = home + " vs " + away + (league ? " (" + league + ")" : "");
    const logo = m.home_team_logo || m.away_team_logo || "";
    const all = replays.concat(highlights);
    const lines = [];
    for (let i = 0; i < all.length; i++) {
      const v = all[i];
      if (!v.video_url) continue;
      const name = v.title || "录像" + (i + 1);
      lines.push({ name: name, episodes: [{ id: "rec_" + id + "|" + i, name: name, title: name }] });
    }
    if (!lines.length) throw hostErr("E_EMPTY", "这场比赛暂时没有录像");
    const desc = (league ? league + " " : "") + (m.match_round ? m.match_round + " " : "") + home + " vs " + away + "，比分 " + (m.home_score != null ? m.home_score : "") + " - " + (m.away_score != null ? m.away_score : "") + (m.start_time ? "，比赛时间 " + m.start_time : "");
    const out = cover4(logo);
    out.id = id;
    out.title = title;
    out.desc = desc;
    out.lines = lines;
    return out;
  },
  play(args) {
    const epId = String((args && (args.episodeId || args.chapterId || args.id)) || "");
    const bar = epId.indexOf("|");
    if (bar < 0) throw hostErr("E_PARAM", "这一集地址无效，返回重进一次");
    const head = epId.slice(0, bar);
    const idx = parseInt(epId.slice(bar + 1), 10);
    if (isNaN(idx) || idx < 0) throw hostErr("E_PARAM", "这一集地址无效，返回重进一次");
    if (head.indexOf("live_") === 0) {
      const roomId = head.slice(5);
      if (!roomId) throw hostErr("E_PARAM", "这一集地址无效，返回重进一次");
      const d = req("/api/v1/room/" + roomId, BASE + "/room/" + roomId);
      const signals = Array.isArray(d.signals) ? d.signals : [];
      let url = "", name = "直播";
      if (signals[idx] && signals[idx].stream_url) {
        url = signals[idx].stream_url;
        name = signals[idx].name || name;
      } else if (idx === 0 && d.archor && d.archor.stream_url) {
        url = d.archor.stream_url;
        name = d.archor.name || name;
      }
      if (!url) throw hostErr("E_EMPTY", "这条线路暂时没有播放地址，换条线路试试");
      return { streams: [{ url: url, format: "hls", name: name, headers: streamHeaders(BASE + "/room/" + roomId) }] };
    }
    if (head.indexOf("rec_") === 0) {
      const matchId = head.slice(4);
      if (!matchId) throw hostErr("E_PARAM", "这一集地址无效，返回重进一次");
      const d = req("/api/v1/match/" + matchId + "/recordings", BASE + "/pc/replay");
      const all = (Array.isArray(d.replays) ? d.replays : []).concat(Array.isArray(d.highlights) ? d.highlights : []);
      const v = all[idx];
      if (!v || !v.video_url) throw hostErr("E_EMPTY", "这条录像暂时没有播放地址，换一条试试");
      const url = resolveVariant(v.video_url, BASE + "/pc/recording/" + matchId);
      return { streams: [{ url: url, format: "hls", name: v.title || "录像", headers: replayHeaders() }] };
    }
    throw hostErr("E_PARAM", "这一集地址无效，返回重进一次");
  },
  search(args) {
    const kw = String((args && args.keyword) || "").trim().toLowerCase();
    if (!kw) return { items: [], page: 1, hasMore: false };
    const out = [];
    try {
      const rooms = fetchLive();
      for (const r of rooms) {
        const hay = ((r.home_team || "") + " " + (r.away_team || "") + " " + (r.league_name || "") + " " + (r.title || "")).toLowerCase();
        if (hay.indexOf(kw) !== -1) out.push(liveCard(r));
      }
    } catch (e) {}
    try {
      const recs = fetchRecordings(1, 100, "", "");
      for (const r of recs) {
        const hay = ((r.home_team || "") + " " + (r.away_team || "") + " " + (r.league_name || "")).toLowerCase();
        if (hay.indexOf(kw) !== -1) out.push(recCard(r));
      }
    } catch (e) {}
    return { items: out, page: 1, hasMore: false };
  }
};

// ---- Hopeapp contract wrapper ----
function __isLiveSid(sid){ return String(sid || "").indexOf("live_") === 0; }
function __item(m){
  var sid = String(m.id || "");
  var live = __isLiveSid(sid);
  return { id: host.dramaId(sid), source: host.source, sourceId: sid,
    title: m.title || "", name: m.title || "",
    desc: "", intro: "",
    cover: m.cover || "", coverUrl: m.cover || "",
    remark: m.remarks || "", badge: live ? "直播" : "录像",
    totalEpisode: 1, episodeCount: 1 };
}
function validCategory(category){
  if (category === "" || category === undefined || category === null) return true;
  return CATS.some(function(c){ return c.id === String(category); });
}
function categories(){ return CATS.map(function(c){ return { id: c.id, name: c.name }; }); }
function catalogPage(page, category){
  var cat = (category === undefined || category === null || category === "") ? "live_all" : String(category);
  var r = __up.category({ id: cat, page: page || 1 });
  return { items: (r.items || []).map(__item), hasMore: !!r.hasMore };
}
function search(keyword, page){
  var r = __up.search({ keyword: keyword || "", page: page || 1 });
  return { items: (r.items || []).map(__item), hasMore: !!r.hasMore };
}
function detail(sourceId){
  var sid = String(sourceId || "");
  var d = __up.detail({ id: sid });
  var chapters = [];
  (d.lines || []).forEach(function(line){
    (line.episodes || []).forEach(function(ep){
      chapters.push({ id: host.chapterId(sid, encodeURIComponent(String(ep.id))), source: host.source,
        title: String(ep.name || line.name || "直播"), currentEpisode: chapters.length + 1 });
    });
  });
  if (!chapters.length) throw new Error("咖啡體育暫無可用線路");
  var live = __isLiveSid(sid);
  var drama = { id: host.dramaId(sid), source: host.source, sourceId: sid,
    title: d.title || "體育賽事", name: d.title || "體育賽事",
    desc: d.desc || "", intro: d.desc || "",
    cover: d.cover || "", coverUrl: d.cover || "",
    remark: live ? "直播中" : "录像", badge: live ? "直播" : "录像",
    totalEpisode: chapters.length, episodeCount: chapters.length };
  return { drama: drama, chapters: chapters };
}
function resolveMedia(task){
  var chapter = (task && task.chapter) || {};
  var cid = String(chapter.id || (task && task.chapterId) || "");
  var did = String((task && task.dramaId) || "");
  var rest = cid;
  if (did && cid.indexOf(did + ":") === 0) rest = cid.slice(did.length + 1);
  else if (cid.indexOf(":") >= 0) rest = cid.slice(cid.lastIndexOf(":") + 1);
  var epId = rest;
  try { epId = decodeURIComponent(rest); } catch (e) {}
  var r = __up.play({ episodeId: epId });
  var st = (r.streams || [])[0];
  if (!st || !st.url) throw new Error("咖啡體育暫無可用播放地址");
  var prepared = host.prepareWebMedia({ url: st.url, referer: (st.headers || {}).Referer || "" }, "咖啡體育");
  if (epId.indexOf("live_") === 0) {
    // Live HLS must not play from the one-shot playlist snapshot:
    // prepareWebMedia inlines the current playlist text and the stream
    // proxy replays that frozen snapshot on every player poll, so
    // playback stops after the few segments it holds. Dropping the
    // snapshot makes the proxy refetch the live playlist on each poll.
    prepared.playlist = "";
    prepared.durationMs = 0;
  }
  return prepared;
}
module.exports = { validCategory: validCategory, categories: categories, catalogPage: catalogPage, search: search, detail: detail, resolveMedia: resolveMedia };
