const apiBase = "http://api.hclyz.com:81/mf/";
const channel = "色live";
const userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36";
const cacheTtl = 60 * 1000;
const indexCacheTtl = 10 * 60 * 1000;
const pageSize = 30;
const filePattern = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}\.txt$/;
const streamPattern = /^https?:\/\/[^\s]+$/i;

// Fallback platform list, used only when the live index cannot be
// fetched. The live list comes from /mf/json.txt (pingtai[]).
const fallbackCategories = [
  { id: "jsonkawayi.txt", name: "卡哇伊" },
  { id: "jsonmihu.txt", name: "咪狐" },
  { id: "jsonhuahudie.txt", name: "花蝴蝶" },
  { id: "jsonmitao.txt", name: "蜜桃" },
  { id: "jsonfanjiashequ.txt", name: "番茄社区" },
  { id: "jsonLOVE.txt", name: "LOVE" },
  { id: "jsonxiaodaji.txt", name: "小妲己" },
  { id: "json77zhibo.txt", name: "77直播" },
  { id: "jsonyiyi.txt", name: "依依" },
  { id: "jsonrichu.txt", name: "日出" },
  { id: "jsoncaihong.txt", name: "彩虹" },
  { id: "jsonjiujiu.txt", name: "久久" },
  { id: "jsonyami.txt", name: "亚米" },
  { id: "jsondielian.txt", name: "蝶恋" },
  { id: "jsonyeyaoji.txt", name: "夜妖姬" },
  { id: "jsontaolu.txt", name: "套路" },
  { id: "jsonyinghua.txt", name: "樱花" },
  { id: "jsonxiangse.txt", name: "享色" },
  { id: "jsonhonglangman.txt", name: "红浪漫" },
  { id: "jsonjinyu.txt", name: "金鱼" },
  { id: "jsontaohua.txt", name: "桃花" },
  { id: "jsonhuafang.txt", name: "花房" },
  { id: "jsonxiaoxiannu.txt", name: "小仙女" },
  { id: "jsonshijuexiu.txt", name: "视觉秀" },
  { id: "jsonxiaotianshi.txt", name: "小天使" },
  { id: "jsonyizhibo.txt", name: "一直播" },
  { id: "jsoncaiyun.txt", name: "彩云" },
  { id: "jsonanyu.txt", name: "暗语" },
  { id: "jsonmimi.txt", name: "咪咪" },
  { id: "jsonjiaomei.txt", name: "娇媚" },
  { id: "jsonhuanggua.txt", name: "黄瓜" },
  { id: "jsonsequ.txt", name: "色趣" },
  { id: "jsonnuomi.txt", name: "糯米" },
  { id: "jsonxiaomifeng.txt", name: "小蜜蜂" },
  { id: "jsonxiaohongmao.txt", name: "小红帽" },
  { id: "jsontaohuayun.txt", name: "桃花运" },
  { id: "jsonkugua.txt", name: "苦瓜" },
  { id: "jsonaiaini.txt", name: "爱爱你" },
  { id: "jsonyinghuayui.txt", name: "樱花雨i" },
  { id: "jsonpanta.txt", name: "盘他" },
  { id: "jsonyese.txt", name: "夜色" },
  { id: "jsonhudie.txt", name: "蝴蝶" },
  { id: "jsonxiaotianxian.txt", name: "小天仙" },
  { id: "jsonxingqu.txt", name: "杏趣" },
  { id: "jsonxiaohuaidan.txt", name: "小坏蛋" },
  { id: "jsonpiaoxue.txt", name: "飘雪" },
  { id: "jsonyingtao.txt", name: "樱桃" },
  { id: "jsonaosika.txt", name: "奥斯卡" },
  { id: "jsonkaluli.txt", name: "卡路里" },
  { id: "jsonhonggaoliang.txt", name: "红高粱" },
  { id: "jsonfubao.txt", name: "付宝" },
  { id: "jsonxiaohuangshu.txt", name: "小黄书" },
  { id: "jsonersao.txt", name: "二嫂" },
  { id: "jsonhuaguoshan.txt", name: "花果山" },
  { id: "jsonyunlu.txt", name: "云鹿" },
  { id: "jsonboluo.txt", name: "菠萝" },
  { id: "jsonxingbaobei.txt", name: "星宝贝" },
  { id: "jsonyeyan.txt", name: "夜艳" },
  { id: "jsonqixiannus.txt", name: "七仙女s" },
  { id: "jsonyelaixiang.txt", name: "夜来香" },
  { id: "jsonailing.txt", name: "爱零" },
  { id: "jsonshibajin.txt", name: "十八禁" },
  { id: "jsonlanguifang.txt", name: "兰桂坊" },
  { id: "jsonDancelife.txt", name: "Dancelife" },
  { id: "jsonxiaomengzhu.txt", name: "小萌猪" },
  { id: "jsonhudiefei.txt", name: "蝴蝶飞" },
  { id: "jsonyoumeng.txt", name: "幽梦" },
  { id: "jsonliguiting.txt", name: "丽柜厅" },
  { id: "jsonjiaolong.txt", name: "蛟龙" },
  { id: "jsonyanruyu.txt", name: "颜如玉" },
  { id: "jsonchengxiu.txt", name: "橙秀" },
  { id: "jsonbaoyul.txt", name: "豹娱l" },
  { id: "jsonxiaohualuo.txt", name: "小花螺" },
  { id: "jsonhuanghou.txt", name: "皇后" },
  { id: "jsonxinzhilian.txt", name: "心之恋" },
  { id: "jsontaimeil.txt", name: "台妹l" },
  { id: "jsonailian.txt", name: "爱恋" },
  { id: "json903yule.txt", name: "903娱乐" },
  { id: "jsonjiuweihu.txt", name: "九尾狐" },
  { id: "jsonyouwudao.txt", name: "尤物岛" },
  { id: "jsontanke.txt", name: "坦克" },
  { id: "jsonhaojiyou.txt", name: "好基友" },
  { id: "jsonyenulang.txt", name: "夜女郎" },
  { id: "jsonjiaochuan.txt", name: "娇喘" },
  { id: "jsonmangguopai.txt", name: "芒果派" },
  { id: "jsonmeiyan.txt", name: "媚颜" },
  { id: "jsonfengliu.txt", name: "风流" },
  { id: "jsonyelu.txt", name: "夜律" },
  { id: "jsonlinglong.txt", name: "玲珑" },
  { id: "jsonyuhuo.txt", name: "浴火" },
  { id: "jsoncuiniao.txt", name: "翠鸟" },
  { id: "jsonxingyunxing.txt", name: "幸运星" },
  { id: "jsontaxiu.txt", name: "她秀" },
  { id: "jsonzhaocaimao.txt", name: "招财猫" },
  { id: "jsonshuangdie.txt", name: "双碟" },
  { id: "jsontangguo.txt", name: "糖果" },
  { id: "jsonmemeda.txt", name: "么么哒" },
  { id: "jsonxiaoxinggan.txt", name: "小性感" },
  { id: "jsonxiaomiaochong.txt", name: "小喵宠" },
  { id: "jsontunulang.txt", name: "兔女郎" },
  { id: "jsonshuimeiren.txt", name: "睡美人" },
  { id: "jsonjinbei.txt", name: "金呗" },
  { id: "jsonmeixi.txt", name: "美夕" },
  { id: "jsonxiaoyao.txt", name: "小妖" },
  { id: "jsonyuezhibo.txt", name: "约直播" },
  { id: "jsonhuaxianzi.txt", name: "花仙子" },
  { id: "jsontuhao.txt", name: "土豪" },
  { id: "jsonhongzhuang.txt", name: "红妆" },
  { id: "jsonniuniu.txt", name: "妞妞" },
  { id: "jsonyanhou.txt", name: "艳后" },
  { id: "jsonmoon.txt", name: "moon" },
  { id: "jsonlanmao.txt", name: "蓝猫" },
  { id: "jsonmeirenzhuang.txt", name: "美人妆" },
  { id: "jsonruxiang.txt", name: "入巷" },
  { id: "jsonchijiunan.txt", name: "持久男" },
  { id: "jsonqingxin.txt", name: "倾心" },
  { id: "jsonxiaojingling.txt", name: "小精灵" },
  { id: "jsonouyu.txt", name: "偶遇" },
  { id: "jsonhuihui.txt", name: "灰灰" },
  { id: "jsonmaotouying.txt", name: "猫头鹰" },
  { id: "jsonxihuanni.txt", name: "喜欢你" },
  { id: "jsonyechun.txt", name: "夜纯" },
  { id: "jsonxingbo.txt", name: "杏播" },
  { id: "jsonmingliu.txt", name: "名流" },
  { id: "jsonxiaolajiao.txt", name: "小辣椒" },
  { id: "jsonwenxiangshe.txt", name: "蚊香社" },
  { id: "jsonqianshou.txt", name: "牵手" },
  { id: "jsonqingqu.txt", name: "情趣" },
  { id: "jsonlanyueliang.txt", name: "蓝月亮" },
  { id: "jsonxiaomianao.txt", name: "小棉袄" }
];

let liveCategories = null;

function firstNonEmpty(...values) {
  for (const value of values) {
    if (typeof value === "string" && value.trim() !== "") {
      return value.trim();
    }
  }
  return "";
}

function truncate(text, limit) {
  const trimmed = String(text === undefined || text === null ? "" : text).trim();
  const characters = Array.from(trimmed);
  return characters.length <= limit ? trimmed : characters.slice(0, limit).join("") + "...";
}

function parseJson(body) {
  const text = String(body === undefined || body === null ? "" : body).trim();
  if (text === "") {
    return null;
  }
  try {
    return JSON.parse(host.preserveIntegers(text));
  } catch (error) {
    return null;
  }
}

function categoriesFromIndex(data) {
  if (data === null || typeof data !== "object" || !Array.isArray(data.pingtai)) {
    return [];
  }
  const out = [];
  const seen = {};
  for (const entry of data.pingtai) {
    if (entry === null || typeof entry !== "object") {
      continue;
    }
    const id = String(entry.address === undefined || entry.address === null ? "" : entry.address).trim();
    const name = String(entry.title === undefined || entry.title === null ? "" : entry.title).trim();
    if (!filePattern.test(id) || name === "" || seen[id]) {
      continue;
    }
    seen[id] = 1;
    out.push({ id: id, name: name });
  }
  return out;
}

// Live platform list from the upstream index, cached 10 minutes.
// Any failure falls back to the bundled list so the source never
// breaks just because the index endpoint hiccuped.
function loadCategories() {
  if (liveCategories !== null) {
    return liveCategories;
  }
  try {
    const cached = host.cacheGet("index");
    if (typeof cached === "string" && cached !== "") {
      const list = categoriesFromIndex(parseJson(cached));
      if (list.length > 0) {
        liveCategories = list;
        return list;
      }
    }
  } catch (error) {}
  try {
    const body = host.fetchText({ url: apiBase + "json.txt", referer: apiBase, userAgent }).body;
    const list = categoriesFromIndex(parseJson(body));
    if (list.length > 0) {
      try {
        host.cacheSet("index", body, indexCacheTtl);
      } catch (error) {}
      liveCategories = list;
      return list;
    }
  } catch (error) {}
  liveCategories = fallbackCategories;
  return liveCategories;
}

function validCategory(category) {
  if (category === "") {
    return true;
  }
  return loadCategories().some((entry) => entry.id === category) ||
    fallbackCategories.some((entry) => entry.id === category);
}

function categoryEntry(category) {
  const list = loadCategories();
  const target = category === "" ? list[0].id : category;
  for (const entry of list) {
    if (entry.id === target) {
      return entry;
    }
  }
  for (const entry of fallbackCategories) {
    if (entry.id === target) {
      return entry;
    }
  }
  throw new Error(channel + " 沒有這個平台");
}

function loadRooms(file, fresh) {
  if (!filePattern.test(file)) {
    throw new Error(channel + " 平台地址無效");
  }
  const key = "rooms:" + file;
  if (!fresh) {
    const cached = host.cacheGet(key);
    if (typeof cached === "string" && cached !== "") {
      const parsed = parseJson(cached);
      if (parsed !== null && Array.isArray(parsed.zhubo)) {
        return parsed.zhubo;
      }
    }
  }
  let body = "";
  try {
    body = host.fetchText({ url: apiBase + file, referer: apiBase, userAgent }).body;
  } catch (error) {
    throw new Error(channel + " 列表讀取失敗，請檢查網絡後重試");
  }
  const data = parseJson(body);
  if (data === null || !Array.isArray(data.zhubo)) {
    throw new Error(channel + " 返回的數據無法解析，站點可能已改版");
  }
  host.cacheSet(key, body, cacheTtl);
  return data.zhubo;
}

function roomList(rooms) {
  const entries = [];
  for (let index = 0; index < rooms.length; index++) {
    const room = rooms[index];
    if (room === null || typeof room !== "object") {
      continue;
    }
    const address = String(room.address === undefined || room.address === null ? "" : room.address).trim();
    if (address === "") {
      continue;
    }
    const title = truncate(firstNonEmpty(room.title, "直播間 " + (index + 1)), 120);
    let cover = String(room.img === undefined || room.img === null ? "" : room.img).trim();
    if (cover.indexOf("//") === 0) {
      cover = "https:" + cover;
    }
    entries.push({ index: index, title: title, address: address, cover: cover });
  }
  return entries;
}

function buildSourceId(file, entry) {
  return file + "|" + entry.index + "|" + encodeURIComponent(entry.title);
}

function parseSourceId(sourceId) {
  const parts = String(sourceId === undefined || sourceId === null ? "" : sourceId).split("|");
  if (parts.length < 3) {
    return null;
  }
  const file = parts[0].trim();
  if (!filePattern.test(file)) {
    return null;
  }
  const index = parseInt(parts[1], 10);
  let title = "";
  try {
    title = decodeURIComponent(parts.slice(2).join("|"));
  } catch (error) {
    title = "";
  }
  return { file: file, index: isNaN(index) ? -1 : index, title: title.trim() };
}

function findRoom(parsed, fresh) {
  const entries = roomList(loadRooms(parsed.file, fresh));
  if (parsed.title !== "") {
    for (const entry of entries) {
      if (entry.title === parsed.title) {
        return entry;
      }
    }
  }
  if (parsed.index >= 0 && parsed.index < entries.length) {
    return entries[parsed.index];
  }
  return null;
}

function categoryName(file) {
  for (const entry of loadCategories()) {
    if (entry.id === file) {
      return entry.name;
    }
  }
  for (const entry of fallbackCategories) {
    if (entry.id === file) {
      return entry.name;
    }
  }
  return channel;
}

function roomDrama(file, entry) {
  const sourceId = buildSourceId(file, entry);
  const title = truncate(entry.title, 512);
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: title,
    name: title,
    desc: "直播中 · " + categoryName(file),
    intro: "直播流實時更新，點開就能看。",
    cover: entry.cover,
    coverUrl: entry.cover,
    channelName: channel,
    categoryName: categoryName(file),
    remark: "直播中",
    badge: "直播",
    totalEpisode: 1,
    episodeCount: 1,
  };
}

function sourceIdOf(task) {
  if (!task || typeof task.dramaId !== "string") {
    return "";
  }
  const prefix = host.source + ":";
  return task.dramaId.indexOf(prefix) === 0 ? task.dramaId.slice(prefix.length) : "";
}

module.exports = {
  validCategory,

  categories() {
    return loadCategories();
  },

  catalogPage(page, category) {
    if (!validCategory(category)) {
      throw new Error(channel + " 沒有這個平台");
    }
    const entry = categoryEntry(category);
    const rooms = roomList(loadRooms(entry.id, false));
    if (rooms.length === 0) {
      return { items: [], hasMore: false, warning: channel + " 這個平台當前沒有在線房間" };
    }
    const start = (page - 1) * pageSize;
    const slice = rooms.slice(start, start + pageSize);
    const items = [];
    for (const room of slice) {
      items.push(roomDrama(entry.id, room));
    }
    return { items: items, hasMore: start + pageSize < rooms.length };
  },

  // Upstream offers no search; rooms churn too fast for a title
  // index across 130 platforms to stay meaningful.
  search(page, query) {
    return { items: [], hasMore: false };
  },

  detail(sourceId) {
    const parsed = parseSourceId(sourceId);
    if (parsed === null) {
      throw new Error(channel + " 播放資訊無效，請返回列表重新選擇");
    }
    const room = findRoom(parsed, false);
    if (room === null) {
      throw new Error(channel + " 該直播間已下線，返回列表刷新看看");
    }
    const drama = roomDrama(parsed.file, room);
    const chapters = [
      {
        id: host.chapterId(drama.sourceId, "live"),
        source: host.source,
        title: "直播",
        currentEpisode: 1,
      },
    ];
    return { drama: drama, chapters: chapters };
  },

  resolveMedia(task) {
    const parsed = parseSourceId(sourceIdOf(task));
    if (parsed === null) {
      throw new Error(channel + " 播放資訊無效，請返回詳情重新進入");
    }
    // Fresh fetch: stream URLs carry wsSecret/wsTime signatures, so
    // resolve against the current room list, not a cached one.
    const room = findRoom(parsed, true);
    if (room === null) {
      throw new Error(channel + " 該直播間已下線，換個房間看看");
    }
    if (!streamPattern.test(room.address)) {
      throw new Error(channel + " 這個房間沒有可用的直播地址，可能已下播");
    }
    return host.prepareWebMedia({ url: room.address, referer: room.address }, channel);
  },
};
