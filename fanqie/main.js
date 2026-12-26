// 番茄小说 (fanqienovel.com) module for Hopeapp — generic novel
// capability (capabilities: ["search", "suggestions", "novel"],
// manifest novel:true). Web SSR route only, no login, no signing:
// home/rank/detail pages embed window.__INITIAL_STATE__, the chapter
// directory comes from /api/reader/directory/detail, and chapter
// bodies come from /reader/<itemId> chapterData.content. Body text
// (and rank list titles/authors/abstracts) is font-obfuscated with
// Private Use Area codepoints plus Kangxi-radical lookalikes; both
// mapping tables below are factual site data for font version
// dc027189e0ba4cd and are decoded here so the app only ever sees
// plain text. Full-catalogue search would need the signed App API;
// search() falls back to scanning the SSR home + rank lists (same
// fallback as the reference plugin). See RESEARCH.md in this
// staging directory for the full data-flow analysis.
var SITE = "https://fanqienovel.com";
var USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var FONT_VERSION = "dc027189e0ba4cd";
var STATE_TTL_MS = 5 * 60 * 1000;
var SUGGEST_TTL_MS = 2 * 60 * 1000;

// ---- Font-obfuscation decode tables (site data, font dc027189e0ba4cd) ----
var PUA = {58344:"D",
  58345:"在",
  58346:"主",
  58347:"特",
  58348:"家",
  58349:"军",
  58350:"然",
  58351:"表",
  58352:"场",
  58353:"4",
  58354:"要",
  58355:"只",
  58356:"v",
  58357:"和",
  58359:"6",
  58360:"别",
  58361:"还",
  58362:"g",
  58363:"现",
  58364:"儿",
  58365:"岁",
  58368:"此",
  58369:"象",
  58370:"月",
  58371:"3",
  58372:"出",
  58373:"战",
  58374:"工",
  58375:"相",
  58376:"o",
  58377:"男",
  58378:"直",
  58379:"失",
  58380:"世",
  58381:"F",
  58382:"都",
  58383:"平",
  58384:"文",
  58385:"什",
  58386:"V",
  58387:"O",
  58388:"将",
  58389:"真",
  58390:"T",
  58391:"那",
  58392:"当",
  58394:"会",
  58395:"立",
  58396:"些",
  58397:"u",
  58398:"是",
  58399:"十",
  58400:"张",
  58401:"学",
  58402:"气",
  58403:"大",
  58404:"爱",
  58405:"两",
  58406:"命",
  58407:"全",
  58408:"后",
  58409:"东",
  58410:"性",
  58411:"通",
  58412:"被",
  58413:"1",
  58414:"它",
  58415:"乐",
  58416:"接",
  58417:"而",
  58418:"感",
  58419:"车",
  58420:"山",
  58421:"公",
  58422:"了",
  58423:"常",
  58424:"以",
  58425:"何",
  58426:"可",
  58427:"话",
  58428:"先",
  58429:"p",
  58430:"i",
  58431:"叫",
  58432:"轻",
  58433:"M",
  58434:"士",
  58435:"w",
  58436:"着",
  58437:"变",
  58438:"尔",
  58439:"快",
  58440:"l",
  58441:"个",
  58442:"说",
  58443:"少",
  58444:"色",
  58445:"里",
  58446:"安",
  58447:"花",
  58448:"远",
  58449:"7",
  58450:"难",
  58451:"师",
  58452:"放",
  58453:"t",
  58454:"报",
  58455:"认",
  58456:"面",
  58457:"道",
  58458:"S",
  58460:"克",
  58461:"地",
  58462:"度",
  58463:"I",
  58464:"好",
  58465:"机",
  58466:"U",
  58467:"民",
  58468:"写",
  58469:"把",
  58470:"万",
  58471:"同",
  58472:"水",
  58473:"新",
  58474:"没",
  58475:"书",
  58476:"电",
  58477:"吃",
  58478:"像",
  58479:"斯",
  58480:"5",
  58481:"为",
  58482:"y",
  58483:"白",
  58484:"几",
  58485:"日",
  58486:"教",
  58487:"看",
  58488:"但",
  58489:"第",
  58490:"加",
  58491:"候",
  58492:"作",
  58493:"上",
  58494:"拉",
  58495:"住",
  58496:"有",
  58497:"法",
  58498:"r",
  58499:"事",
  58500:"应",
  58501:"位",
  58502:"利",
  58503:"你",
  58504:"声",
  58505:"身",
  58506:"国",
  58507:"问",
  58508:"马",
  58509:"女",
  58510:"他",
  58511:"Y",
  58512:"比",
  58513:"父",
  58514:"x",
  58515:"A",
  58516:"H",
  58517:"N",
  58518:"s",
  58519:"X",
  58520:"边",
  58521:"美",
  58522:"对",
  58523:"所",
  58524:"金",
  58525:"活",
  58526:"回",
  58527:"意",
  58528:"到",
  58529:"z",
  58530:"从",
  58531:"j",
  58532:"知",
  58533:"又",
  58534:"内",
  58535:"因",
  58536:"点",
  58537:"Q",
  58538:"三",
  58539:"定",
  58540:"8",
  58541:"R",
  58542:"b",
  58543:"正",
  58544:"或",
  58545:"夫",
  58546:"向",
  58547:"德",
  58548:"听",
  58549:"更",
  58551:"得",
  58552:"告",
  58553:"并",
  58554:"本",
  58555:"q",
  58556:"过",
  58557:"记",
  58558:"L",
  58559:"让",
  58560:"打",
  58561:"f",
  58562:"人",
  58563:"就",
  58564:"者",
  58565:"去",
  58566:"原",
  58567:"满",
  58568:"体",
  58569:"做",
  58570:"经",
  58571:"K",
  58572:"走",
  58573:"如",
  58574:"孩",
  58575:"c",
  58576:"G",
  58577:"给",
  58578:"使",
  58579:"物",
  58581:"最",
  58582:"笑",
  58583:"部",
  58585:"员",
  58586:"等",
  58587:"受",
  58588:"k",
  58589:"行",
  58590:"一",
  58591:"条",
  58592:"果",
  58593:"动",
  58594:"光",
  58595:"门",
  58596:"头",
  58597:"见",
  58598:"往",
  58599:"自",
  58600:"解",
  58601:"成",
  58602:"处",
  58603:"天",
  58604:"能",
  58605:"于",
  58606:"名",
  58607:"其",
  58608:"发",
  58609:"总",
  58610:"母",
  58611:"的",
  58612:"死",
  58613:"手",
  58614:"入",
  58615:"路",
  58616:"进",
  58617:"心",
  58618:"来",
  58619:"h",
  58620:"时",
  58621:"力",
  58622:"多",
  58623:"开",
  58624:"已",
  58625:"许",
  58626:"d",
  58627:"至",
  58628:"由",
  58629:"很",
  58630:"界",
  58631:"n",
  58632:"小",
  58633:"与",
  58634:"Z",
  58635:"想",
  58636:"代",
  58637:"么",
  58638:"分",
  58639:"生",
  58640:"口",
  58641:"再",
  58642:"妈",
  58643:"望",
  58644:"次",
  58645:"西",
  58646:"风",
  58647:"种",
  58648:"带",
  58649:"J",
  58651:"实",
  58652:"情",
  58653:"才",
  58654:"这",
  58656:"E",
  58657:"我",
  58658:"神",
  58659:"格",
  58660:"长",
  58661:"觉",
  58662:"间",
  58663:"年",
  58664:"眼",
  58665:"无",
  58666:"不",
  58667:"亲",
  58668:"关",
  58669:"结",
  58670:"0",
  58671:"友",
  58672:"信",
  58673:"下",
  58674:"却",
  58675:"重",
  58676:"己",
  58677:"老",
  58678:"2",
  58679:"音",
  58680:"字",
  58681:"m",
  58682:"呢",
  58683:"明",
  58684:"之",
  58685:"前",
  58686:"高",
  58687:"P",
  58688:"B",
  58689:"目",
  58690:"太",
  58691:"e",
  58692:"9",
  58693:"起",
  58694:"稜",
  58695:"她",
  58696:"也",
  58697:"W",
  58698:"用",
  58699:"方",
  58700:"子",
  58701:"英",
  58702:"每",
  58703:"理",
  58704:"便",
  58705:"四",
  58706:"数",
  58707:"期",
  58708:"中",
  58709:"C",
  58710:"外",
  58711:"样",
  58712:"a",
  58713:"海",
  58714:"们",
  58715:"任"};
var RADICAL = {"⺂":"乛",
  "⺃":"乚",
  "⺅":"亻",
  "⺉":"刂",
  "⺋":"㔾",
  "⺏":"尣",
  "⺐":"尢",
  "⺒":"巳",
  "⺓":"幺",
  "⺔":"彑",
  "⺕":"彐",
  "⺖":"忄",
  "⺘":"扌",
  "⺙":"攵",
  "⺛":"旡",
  "⺞":"歺",
  "⺟":"母",
  "⺠":"民",
  "⺡":"氵",
  "⺣":"灬",
  "⺤":"爫",
  "⺦":"丬",
  "⺨":"犭",
  "⺭":"礻",
  "⺯":"糹",
  "⺰":"纟",
  "⺱":"罓",
  "⺳":"㓁",
  "⺹":"耂",
  "⺺":"肀",
  "⺾":"艹",
  "⻂":"衤",
  "⻅":"见",
  "⻆":"角",
  "⻈":"讠",
  "⻉":"贝",
  "⻋":"车",
  "⻌":"辶",
  "⻐":"钅",
  "⻑":"長",
  "⻒":"镸",
  "⻓":"长",
  "⻔":"门",
  "⻖":"阝",
  "⻘":"青",
  "⻙":"韦",
  "⻚":"页",
  "⻛":"风",
  "⻜":"飞",
  "⻝":"食",
  "⻟":"飠",
  "⻠":"饣",
  "⻢":"马",
  "⻣":"骨",
  "⻤":"鬼",
  "⻥":"鱼",
  "⻦":"鸟",
  "⻧":"卤",
  "⻨":"麦",
  "⻩":"黄",
  "⻪":"黾",
  "⻫":"斉",
  "⻬":"齐",
  "⻮":"齿",
  "⻯":"竜",
  "⻰":"龙",
  "⻱":"龜",
  "⻲":"亀",
  "⻳":"龟",
  "⼀":"一",
  "⼁":"丨",
  "⼂":"丶",
  "⼃":"丿",
  "⼄":"乙",
  "⼅":"亅",
  "⼆":"二",
  "⼇":"亠",
  "⼈":"人",
  "⼉":"儿",
  "⼊":"入",
  "⼋":"八",
  "⼌":"冂",
  "⼍":"冖",
  "⼎":"冫",
  "⼏":"几",
  "⼐":"凵",
  "⼑":"刀",
  "⼒":"力",
  "⼓":"勹",
  "⼔":"匕",
  "⼕":"匚",
  "⼖":"匸",
  "⼗":"十",
  "⼘":"卜",
  "⼙":"卩",
  "⼚":"厂",
  "⼛":"厶",
  "⼜":"又",
  "⼝":"口",
  "⼞":"囗",
  "⼟":"土",
  "⼠":"士",
  "⼡":"夂",
  "⼢":"夊",
  "⼣":"夕",
  "⼤":"大",
  "⼥":"女",
  "⼦":"子",
  "⼧":"宀",
  "⼨":"寸",
  "⼩":"小",
  "⼪":"尢",
  "⼫":"尸",
  "⼬":"屮",
  "⼭":"山",
  "⼮":"巛",
  "⼯":"工",
  "⼰":"己",
  "⼱":"巾",
  "⼲":"干",
  "⼳":"幺",
  "⼴":"广",
  "⼵":"廴",
  "⼶":"廾",
  "⼷":"弋",
  "⼸":"弓",
  "⼺":"彡",
  "⼻":"彳",
  "⼼":"心",
  "⼽":"戈",
  "⼾":"户",
  "⼿":"手",
  "⽀":"支",
  "⽁":"攴",
  "⽂":"文",
  "⽃":"斗",
  "⽄":"斤",
  "⽅":"方",
  "⽆":"无",
  "⽇":"日",
  "⽈":"曰",
  "⽉":"月",
  "⽊":"木",
  "⽋":"欠",
  "⽌":"止",
  "⽍":"歹",
  "⽎":"殳",
  "⽏":"毋",
  "⽐":"比",
  "⽑":"毛",
  "⽒":"氏",
  "⽓":"气",
  "⽔":"水",
  "⽕":"火",
  "⽖":"爪",
  "⽗":"父",
  "⽘":"爻",
  "⽙":"爿",
  "⽚":"片",
  "⽛":"牙",
  "⽜":"牛",
  "⽝":"犬",
  "⽞":"玄",
  "⽟":"玉",
  "⽠":"瓜",
  "⽡":"瓦",
  "⽢":"甘",
  "⽣":"生",
  "⽤":"用",
  "⽥":"田",
  "⽦":"疋",
  "⽧":"疒",
  "⽨":"癶",
  "⽩":"白",
  "⽪":"皮",
  "⽫":"皿",
  "⽬":"目",
  "⽭":"矛",
  "⽮":"矢",
  "⽯":"石",
  "⽰":"示",
  "⽱":"禸",
  "⽲":"禾",
  "⽳":"穴",
  "⽴":"立",
  "⽵":"竹",
  "⽶":"米",
  "⽷":"糸",
  "⽸":"缶",
  "⽹":"网",
  "⽺":"羊",
  "⽻":"羽",
  "⽼":"老",
  "⽽":"而",
  "⽿":"耳",
  "⾀":"聿",
  "⾁":"肉",
  "⾂":"臣",
  "⾃":"自",
  "⾄":"至",
  "⾅":"臼",
  "⾆":"舌",
  "⾇":"舛",
  "⾈":"舟",
  "⾉":"艮",
  "⾊":"色",
  "⾋":"艸",
  "⾌":"虍",
  "⾍":"虫",
  "⾎":"血",
  "⾏":"行",
  "⾐":"衣",
  "⾑":"襾",
  "⾒":"見",
  "⾔":"言",
  "⾕":"谷",
  "⾖":"豆",
  "⾗":"豕",
  "⾘":"豸",
  "⾙":"貝",
  "⾚":"赤",
  "⾛":"走",
  "⾜":"足",
  "⾝":"身",
  "⾞":"車",
  "⾟":"辛",
  "⾠":"辰",
  "⾡":"辵",
  "⾢":"邑",
  "⾣":"酉",
  "⾤":"釆",
  "⾥":"里",
  "⾦":"金",
  "⾧":"長",
  "⾨":"門",
  "⾩":"阜",
  "⾪":"隶",
  "⾫":"隹",
  "⾬":"雨",
  "⾭":"靑",
  "⾮":"非",
  "⾯":"面",
  "⾰":"革",
  "⾱":"韋",
  "⾲":"韭",
  "⾳":"音",
  "⾴":"頁",
  "⾵":"風",
  "⾶":"飛",
  "⾷":"食",
  "⾸":"首",
  "⾹":"香",
  "⾺":"馬",
  "⾼":"高",
  "⾽":"髟",
  "⾾":"鬥",
  "⾿":"鬯",
  "⿀":"鬲",
  "⿁":"鬼",
  "⿂":"魚",
  "⿃":"鳥",
  "⿄":"鹵",
  "⿅":"鹿",
  "⿆":"麥",
  "⿇":"麻",
  "⿈":"黃",
  "⿉":"黍",
  "⿊":"黑",
  "⿋":"黹",
  "⿌":"黽",
  "⿍":"鼎",
  "⿎":"鼓",
  "⿏":"鼠",
  "⿑":"齊",
  "⿒":"齒",
  "⿓":"龍",
  "⿕":"龠"};

function decodeObfuscated(input) {
  if (!input) {
    return "";
  }
  var text = String(input);
  var out = "";
  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);
    var cp = text.charCodeAt(i);
    if (cp >= 0xE000 && cp <= 0xF8FF) {
      var mapped = PUA[cp];
      out += mapped !== undefined ? mapped : ch;
      continue;
    }
    var radical = RADICAL[ch];
    if (radical !== undefined) {
      out += radical;
      continue;
    }
    if ((cp >= 0x2F00 && cp <= 0x2FDF) || (cp >= 0x2E80 && cp <= 0x2EF3) || (cp >= 0xF900 && cp <= 0xFAFF)) {
      var folded = ch;
      try {
        if (ch.normalize) {
          folded = ch.normalize("NFKC") || ch;
        }
      } catch (error) {}
      out += folded;
      continue;
    }
    out += ch;
  }
  return out;
}

function decodeEntities(text) {
  return String(text || "")
    .replace(/&nbsp;/g, " ")
    .replace(/&ensp;/gi, "\u2002")
    .replace(/&emsp;/gi, "\u2003")
    .replace(/&thinsp;/gi, "\u2009")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#0?39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&#(\d{1,7});/g, function (whole, dec) {
      var code = parseInt(dec, 10);
      return code > 0 && code <= 1114111 ? String.fromCharCode(code) : whole;
    })
    .replace(/&#x([0-9a-f]{1,6});/gi, function (whole, hex) {
      var code = parseInt(hex, 16);
      return code > 0 && code <= 1114111 ? String.fromCharCode(code) : whole;
    });
}

function cleanText(value) {
  return decodeObfuscated(decodeEntities(String(value === undefined || value === null ? "" : value))).trim();
}

function htmlToParagraphs(html) {
  var text = decodeObfuscated(decodeEntities(String(html || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h\d)>/gi, "\n")
    .replace(/<[^>]+>/g, "")));
  var paragraphs = [];
  var pieces = text.split(/\n+/);
  for (var i = 0; i < pieces.length; i++) {
    var line = pieces[i].replace(/[ \t]+/g, " ").trim();
    if (line) {
      paragraphs.push(line);
    }
  }
  return paragraphs;
}

function checkFontVersion(html) {
  var match = /awesome-font\/c\/([0-9a-f]+)/.exec(String(html || ""));
  if (match && match[1] !== FONT_VERSION) {
    try {
      if (host.log) {
        host.log("番茄小说字体版本已变更（页面 " + match[1] + "，解码表 " + FONT_VERSION + "），正文解码可能不完整");
      }
    } catch (error) {}
  }
}

function fetchText(path) {
  var url = path.indexOf("http") === 0 ? path : SITE + path;
  var res = host.fetch({
    url: url,
    headers: { Referer: SITE + "/", "User-Agent": USER_AGENT, "Accept-Language": "zh-CN,zh;q=0.9" },
    timeoutMs: 25000,
    limit: 8 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String((res && res.body) || "");
  if (res && res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("番茄小说请求失败（HTTP " + res.status + "）");
  }
  if (!body) {
    throw new Error("番茄小说没有返回页面");
  }
  checkFontVersion(body);
  return body;
}

function fetchJson(path) {
  var url = path.indexOf("http") === 0 ? path : SITE + path;
  var res = host.fetch({
    url: url,
    headers: { Referer: SITE + "/", "User-Agent": USER_AGENT, "Accept-Language": "zh-CN,zh;q=0.9" },
    timeoutMs: 25000,
    limit: 8 * 1024 * 1024,
    acceptStatus: [400, 403, 404, 500]
  });
  var body = String((res && res.body) || "");
  if (res && res.status && (res.status < 200 || res.status >= 300)) {
    throw new Error("番茄小说请求失败（HTTP " + res.status + "）");
  }
  try {
    return JSON.parse(body);
  } catch (error) {
    throw new Error("番茄小说返回了无效的数据");
  }
}

// Extract window.__INITIAL_STATE__ by bracket scanning (robust
// against nested braces in strings). Some rank states contain a
// literal :undefined value, which strict JSON.parse rejects, so
// undefined/NaN values are nulled out first.
function initialState(html) {
  var text = String(html || "");
  var marker = "window.__INITIAL_STATE__=";
  var at = text.indexOf(marker);
  if (at < 0) {
    var loose = /__INITIAL_STATE__\s*=/.exec(text);
    if (!loose) {
      throw new Error("番茄小说页面没有 __INITIAL_STATE__（站点可能改了页面结构）");
    }
    at = loose.index;
  }
  var start = text.indexOf("{", at);
  if (start < 0) {
    throw new Error("番茄小说页面状态不完整");
  }
  var depth = 0;
  var inString = false;
  var escaped = false;
  for (var i = start; i < text.length; i++) {
    var ch = text.charAt(i);
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === "\"") {
        inString = false;
      }
      continue;
    }
    if (ch === "\"") {
      inString = true;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        var raw = text.slice(start, i + 1)
          .replace(/:undefined(?=[,}])/g, ":null")
          .replace(/:NaN(?=[,}])/g, ":null");
        try {
          if (host.preserveIntegers) {
            raw = host.preserveIntegers(raw);
          }
        } catch (error) {}
        try {
          return JSON.parse(raw);
        } catch (error) {
          throw new Error("番茄小说页面状态解析失败");
        }
      }
    }
  }
  throw new Error("番茄小说页面状态不完整");
}

var stateCache = {};

function stateOf(path) {
  var now = Date.now();
  var hit = stateCache[path];
  if (hit && now - hit.at < STATE_TTL_MS) {
    return hit.state;
  }
  var state = initialState(fetchText(path));
  stateCache[path] = { at: now, state: state };
  return state;
}

function normalizeCoverUrl(raw) {
  if (!raw) {
    return "";
  }
  var url = String(raw).trim();
  if (!url) {
    return "";
  }
  if (url.indexOf("//") === 0) {
    url = "https:" + url;
  }
  if (url.indexOf("http://") === 0) {
    url = "https://" + url.slice(7);
  }
  return url;
}

function pickCover(book) {
  return normalizeCoverUrl(book.thumbUri || book.thumb_url || book.thumbUrl || book.cover_url || book.cover || "");
}

function releaseStatusOf(value) {
  if (value === 0 || value === "0") {
    return "finished";
  }
  if (value === 1 || value === "1") {
    return "ongoing";
  }
  return "";
}

function tagsOf(book) {
  var out = [];
  var plain = cleanText(book.category || "");
  if (plain) {
    out.push(plain);
  }
  var raw = book.categoryV2;
  if (typeof raw === "string" && raw.trim()) {
    try {
      raw = JSON.parse(raw);
    } catch (error) {
      raw = null;
    }
  }
  if (Array.isArray(raw)) {
    for (var i = 0; i < raw.length; i++) {
      var item = raw[i];
      var name = typeof item === "string" ? item : (item && (item.Name || item.name));
      if (name) {
        var value = cleanText(String(name));
        if (value && out.indexOf(value) < 0) {
          out.push(value);
        }
      }
    }
  }
  return out.slice(0, 4);
}

function wordCountText(value) {
  var words = typeof value === "number" ? value : parseInt(value, 10) || 0;
  return words ? (words / 10000).toFixed(1) + " 万字" : "";
}

// Home/rank list rows come in two shapes: book cards (bookName,
// abstract, thumbUri, category) and update rows (bookName plus the
// latest chapter title in `title`, no cover/abstract).
function bookToDrama(book, categoryName) {
  var id = String(book.bookId || book.book_id || "");
  var title = cleanText(book.bookName || book.book_name || book.title || id);
  var author = cleanText(book.author || "");
  var tags = tagsOf(book);
  var latest = cleanText(book.lastChapterTitle || "");
  if (!latest && book.itemId && book.title && book.bookName) {
    latest = cleanText(book.title);
  }
  var cover = pickCover(book);
  var drama = {
    id: host.dramaId(id),
    source: host.source,
    sourceId: id,
    title: title,
    name: title,
    desc: cleanText(book.abstract || "").slice(0, 600),
    intro: cleanText(book.abstract || "").slice(0, 600),
    cover: cover,
    coverUrl: cover,
    tags: tags,
    categoryName: categoryName || tags[0] || "",
    channelName: author,
    remark: latest,
    releaseStatus: releaseStatusOf(book.creationStatus)
  };
  var views = book.readCount || book.read_count;
  if (views !== undefined && views !== null && String(views) !== "") {
    drama.views = String(views);
  }
  return drama;
}

function dramasOf(list, categoryName) {
  var items = [];
  var seen = {};
  var rows = Array.isArray(list) ? list : [];
  for (var i = 0; i < rows.length; i++) {
    var drama = bookToDrama(rows[i] || {}, categoryName);
    if (!drama.sourceId || !drama.title || seen[drama.sourceId]) {
      continue;
    }
    seen[drama.sourceId] = true;
    items.push(drama);
  }
  return items;
}

// ---- Categories: 书城 sections + 排行榜 boards (site data) ----
var HOME_SECTIONS = [
  { id: "home:editor", name: "主编推荐", key: "editorList" },
  { id: "home:week", name: "本周强推", key: "weekList" },
  { id: "home:boy", name: "男生精选", key: "boyList" },
  { id: "home:girl", name: "女生精选", key: "girlList" },
  { id: "home:update", name: "最近更新", key: "updateList" }
];

var MALE_CATEGORIES = [
  ["1141", "西方奇幻"], ["1140", "东方仙侠"], ["8", "科幻末世"],
  ["261", "都市日常"], ["124", "都市修真"], ["1014", "都市高武"],
  ["273", "历史古代"], ["27", "战神赘婿"], ["263", "都市种田"],
  ["258", "传统玄幻"], ["272", "历史脑洞"], ["539", "悬疑脑洞"],
  ["262", "都市脑洞"], ["257", "玄幻脑洞"], ["751", "悬疑灵异"],
  ["504", "抗战谍战"], ["746", "游戏体育"], ["718", "动漫衍生"],
  ["1016", "男频衍生"]
];

var FEMALE_CATEGORIES = [
  ["1139", "古风世情"], ["8", "科幻末世"], ["746", "游戏体育"],
  ["1015", "女频衍生"], ["248", "玄幻言情"], ["23", "种田"],
  ["79", "年代"], ["267", "现言脑洞"], ["246", "宫斗宅斗"],
  ["539", "悬疑脑洞"], ["253", "古言脑洞"], ["24", "快穿"],
  ["749", "青春甜宠"], ["745", "星光璀璨"], ["747", "女频悬疑"],
  ["750", "职场婚恋"], ["748", "豪门总裁"], ["1017", "民国言情"]
];

var CATEGORIES = [];
var CATEGORY_SET = {};
var CATEGORY_NAMES = {};
var HOME_KEYS = {};

function addCategory(id, name) {
  CATEGORIES.push({ id: id, name: name });
  CATEGORY_SET[id] = true;
  CATEGORY_NAMES[id] = name;
}

HOME_SECTIONS.forEach(function (section) {
  addCategory(section.id, section.name);
  HOME_KEYS[section.id] = section.key;
});
addCategory("rank", "排行榜");
[["1", "男频", MALE_CATEGORIES], ["0", "女频", FEMALE_CATEGORIES]].forEach(function (gender) {
  [["1", "阅读榜"], ["2", "新书榜"]].forEach(function (type) {
    gender[2].forEach(function (category) {
      addCategory(
        "rank:" + gender[0] + "_" + type[0] + "_" + category[0],
        category[1]
      );
    });
  });
});

function validCategory(category) {
  return !!CATEGORY_SET[String(category)];
}

function categories() {
  return CATEGORIES.slice();
}

function filters(category) {
  return [];
}

function pageOf(page) {
  var n = Number(page);
  return isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

function catalogPage(page, category, filtersArg) {
  if (!validCategory(category)) {
    throw new Error("番茄小说没有分类 " + category);
  }
  var current = pageOf(page);
  if (current > 1) {
    return { items: [], hasMore: false };
  }
  var id = String(category);
  var name = CATEGORY_NAMES[id] || "";
  if (HOME_KEYS[id]) {
    var home = (stateOf("/").home) || {};
    return { items: dramasOf(home[HOME_KEYS[id]], name), hasMore: false };
  }
  if (id === "rank") {
    var rankState = (stateOf("/rank").rank) || {};
    return { items: dramasOf(rankState.book_list, name), hasMore: false };
  }
  var rankPath = "/rank/" + id.slice("rank:".length);
  var boardState = (stateOf(rankPath).rank) || {};
  return { items: dramasOf(boardState.book_list, name), hasMore: false };
}

function scanPool() {
  var pool = [];
  var seen = {};
  function push(list) {
    dramasOf(list, "").forEach(function (drama) {
      if (!seen[drama.sourceId]) {
        seen[drama.sourceId] = true;
        pool.push(drama);
      }
    });
  }
  try {
    var home = (stateOf("/").home) || {};
    ["weekList", "editorList", "boyList", "girlList", "updateList"].forEach(function (key) {
      push(home[key]);
    });
  } catch (error) {}
  try {
    push(((stateOf("/rank").rank) || {}).book_list);
  } catch (error) {}
  return pool;
}

function search(page, query, filtersArg) {
  var keyword = String(query || "").trim();
  if (!keyword || pageOf(page) > 1) {
    return { items: [], hasMore: false };
  }
  var lower = keyword.toLowerCase();
  var out = [];
  scanPool().forEach(function (drama) {
    var haystack = (drama.title + " " + (drama.channelName || "") + " " + (drama.desc || "") + " " + (drama.tags || []).join(" ")).toLowerCase();
    if (haystack.indexOf(lower) >= 0 && out.length < 40) {
      out.push(drama);
    }
  });
  return { items: out, hasMore: false };
}

function suggestions(query) {
  try {
    var keyword = String(query === undefined || query === null ? "" : query).trim();
    if (!keyword || keyword.length > 128) {
      return [];
    }
    var cacheKey = "fanqie:suggest:" + keyword.toLowerCase();
    try {
      var cached = host.cacheGet(cacheKey);
      if (typeof cached === "string" && cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (error) {}
    var lower = keyword.toLowerCase();
    var out = [];
    var seen = {};
    scanPool().forEach(function (drama) {
      if (out.length >= 8 || seen[drama.title]) {
        return;
      }
      if (drama.title.toLowerCase().indexOf(lower) >= 0 ||
          String(drama.channelName || "").toLowerCase().indexOf(lower) >= 0) {
        seen[drama.title] = true;
        out.push(drama.title);
      }
    });
    try {
      host.cacheSet(cacheKey, JSON.stringify(out), SUGGEST_TTL_MS);
    } catch (error) {}
    return out;
  } catch (error) {
    return [];
  }
}

function chaptersOf(volumes, bookId) {
  var chapters = [];
  var seen = {};
  var vols = Array.isArray(volumes) ? volumes : [];
  vols.forEach(function (vol) {
    var list = Array.isArray(vol) ? vol : ((vol && (vol.chapters || vol.chapterList)) || []);
    list.forEach(function (entry) {
      var itemId = String((entry && (entry.itemId || entry.chapterId)) || "");
      if (!itemId || seen[itemId]) {
        return;
      }
      seen[itemId] = true;
      var locked = !!entry.isChapterLock || entry.needPay === 1 || entry.needPay === "1";
      chapters.push({
        id: host.chapterId(bookId, itemId),
        source: host.source,
        title: cleanText(entry.title || "") || ("第" + (chapters.length + 1) + "章"),
        currentEpisode: chapters.length + 1,
        pageUrl: SITE + "/reader/" + itemId,
        referer: SITE + "/page/" + bookId,
        vip: locked
      });
    });
  });
  return chapters;
}

function detail(sourceId) {
  var bookId = String(sourceId || "").trim();
  if (!/^\d{5,25}$/.test(bookId)) {
    throw new Error("番茄小说没有找到这一本书");
  }
  var pageState = (stateOf("/page/" + encodeURIComponent(bookId)).page) || {};
  if (!pageState.bookName && !pageState.bookId) {
    throw new Error("番茄小说没有找到这一本书");
  }
  var chapters = [];
  try {
    var body = fetchJson("/api/reader/directory/detail?bookId=" + encodeURIComponent(bookId));
    var data = (body && body.data) || {};
    chapters = chaptersOf(data.chapterListWithVolume, bookId);
    if (!chapters.length && Array.isArray(data.allItemIds)) {
      chapters = chaptersOf([data.allItemIds.map(function (itemId) {
        return { itemId: String(itemId) };
      })], bookId);
    }
  } catch (error) {}
  if (!chapters.length) {
    chapters = chaptersOf(pageState.chapterListWithVolume, bookId);
  }
  if (!chapters.length) {
    throw new Error("番茄小说目录为空（可能需要登录或书籍已下架）");
  }
  var tags = tagsOf(pageState);
  var author = cleanText(pageState.author || pageState.authorName || "");
  var words = wordCountText(pageState.wordNumber);
  var intro = cleanText(pageState.abstract || "");
  if (words) {
    intro = intro ? intro + "\n\n" + words : words;
  }
  var cover = pickCover(pageState);
  var total = chapters.length;
  var declaredTotal = parseInt(pageState.chapterTotal, 10) || 0;
  if (declaredTotal > total) {
    total = declaredTotal;
  }
  var drama = {
    id: host.dramaId(bookId),
    source: host.source,
    sourceId: bookId,
    title: cleanText(pageState.bookName || bookId),
    name: cleanText(pageState.bookName || bookId),
    desc: intro,
    intro: intro,
    cover: cover,
    coverUrl: cover,
    tags: tags,
    categoryName: tags[0] || "",
    channelName: author,
    remark: cleanText(pageState.lastChapterTitle || ""),
    releaseStatus: releaseStatusOf(pageState.creationStatus),
    totalEpisode: total,
    episodeCount: total
  };
  return { drama: drama, chapters: chapters };
}

function itemIdOfTask(task) {
  var chapter = (task && task.chapter) || {};
  var pageUrl = String(chapter.pageUrl || "");
  var match = /\/reader\/(\d+)/.exec(pageUrl);
  if (match) {
    return match[1];
  }
  var parts = String(chapter.id || "").split(":");
  var last = parts[parts.length - 1];
  return /^\d{5,25}$/.test(last) ? last : "";
}

function bookIdOfTask(task, chapterData) {
  var fromData = String((chapterData && chapterData.bookId) || "");
  if (/^\d{5,25}$/.test(fromData)) {
    return fromData;
  }
  var dramaId = String((task && task.dramaId) || "");
  var prefix = host.source + ":";
  if (dramaId.indexOf(prefix) === 0) {
    var sid = dramaId.slice(prefix.length).trim();
    if (/^\d{5,25}$/.test(sid)) {
      return sid;
    }
  }
  var parts = String(((task && task.chapter) || {}).id || "").split(":");
  if (parts.length >= 3 && /^\d{5,25}$/.test(parts[parts.length - 2])) {
    return parts[parts.length - 2];
  }
  return "";
}

function novelText(task) {
  var itemId = itemIdOfTask(task);
  if (!itemId) {
    throw new Error("番茄小说这一章缺少阅读地址，请刷新目录");
  }
  var state = stateOf("/reader/" + encodeURIComponent(itemId));
  var chapterData = ((state.reader && state.reader.chapterData) || {});
  var content = chapterData.content || "";
  if (!content) {
    throw new Error("番茄小说这一章没有返回正文（可能已下架、需要付费或需要登录）");
  }
  var paragraphs = htmlToParagraphs(content);
  if (!paragraphs.length) {
    throw new Error("番茄小说这一章没有返回正文（可能已下架、需要付费或需要登录）");
  }
  var bookId = bookIdOfTask(task, chapterData);
  var result = {
    title: cleanText(chapterData.title || "") || cleanText(((task && task.chapter) || {}).title || ""),
    paragraphs: paragraphs
  };
  var nextItemId = String(chapterData.nextItemId || "");
  var preItemId = String(chapterData.preItemId || "");
  if (/^\d{5,25}$/.test(nextItemId)) {
    result.nextId = bookId ? host.chapterId(bookId, nextItemId) : nextItemId;
  }
  if (/^\d{5,25}$/.test(preItemId)) {
    result.prevId = bookId ? host.chapterId(bookId, preItemId) : preItemId;
  }
  return result;
}

function resolveMedia(task) {
  throw new Error("小说模组不支援播放，请用小说阅读器");
}

module.exports = {
  validCategory: validCategory,
  categories: categories,
  filters: filters,
  catalogPage: catalogPage,
  search: search,
  suggestions: suggestions,
  detail: detail,
  novelText: novelText,
  resolveMedia: resolveMedia
};
