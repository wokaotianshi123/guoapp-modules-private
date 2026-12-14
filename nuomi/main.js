// 糯米短剧 — Hopeapp module ported 2026-12-05 from the upstream
// i短剧 plugin com.idj.bundled.nuomi (research:
// ~/workspace/your_files/shortdrama-research.md — normal 83-ep and
// VIP-labelled 100-ep dramas all m3u8 206; streams are public
// direct links despite the VIP label).
//
// API: https://4f1232983465fdg.jdvxgik.com/api/web/v1 (POST JSON).
// Request body: {encrypt_data: base64(AES-128-ECB(JSON(params +
// signature)))} where signature = JSON {t, s},
// s = md5(queryStr(sortedParams) + t + token + AES_KEY),
// t = Date.now() with 3 random digits appended, token = random
// 21-char device token (persisted via host cache).
// Response: {code: 10000, data: base64(AES-128-ECB(JSON))}.
// The Hopeapp host has no ECB primitive, so AES-128 is implemented
// in pure JS below (standard S-boxes, PKCS7).

var SITE = "https://2563.mggr2.com";
var API_HOST = "https://4f1232983465fdg.jdvxgik.com";
var API = API_HOST + "/api/web/v1";
var AES_KEY_TEXT = "eC2gG2gM0bH4aF1l";
var TOKEN_ALPHA = "useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict";
var UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36";
var PAGE_SIZE = 24;
var CFG_KEY = "nm_cfg_v1";
var TOK_KEY = "nm_tok_v1";
var CFG_TTL = 30 * 60 * 1000;
var channel = "糯米短剧";

// Main categories: 热播/新剧/VIP + the site's tag taxonomy (first 60
// of /tags/list, snapshotted 2026-12-05; upstream caps at 60 too).
var CATS = [
  { id: "hot", name: "热播剧" },
  { id: "new", name: "新剧" },
  { id: "vip", name: "VIP专享" },
  { id: "tag_90200", name: "AI真人" },
  { id: "tag_90201", name: "AI色情" },
  { id: "tag_15", name: "都市" },
  { id: "tag_16", name: "爱情" },
  { id: "tag_17", name: "复仇" },
  { id: "tag_18", name: "豪门" },
  { id: "tag_19", name: "甜宠" },
  { id: "tag_20", name: "情感" },
  { id: "tag_21", name: "家庭" },
  { id: "tag_22", name: "悬疑" },
  { id: "tag_23", name: "总裁" },
  { id: "tag_24", name: "励志" },
  { id: "tag_25", name: "奇幻" },
  { id: "tag_26", name: "婚姻" },
  { id: "tag_27", name: "玄幻" },
  { id: "tag_28", name: "权谋" },
  { id: "tag_29", name: "重生" },
  { id: "tag_30", name: "搞笑" },
  { id: "tag_31", name: "穿越" },
  { id: "tag_32", name: "热血" },
  { id: "tag_33", name: "宫廷" },
  { id: "tag_34", name: "赘婿" },
  { id: "tag_35", name: "逆袭" },
  { id: "tag_36", name: "职场" },
  { id: "tag_37", name: "主妇" },
  { id: "tag_38", name: "成长" },
  { id: "tag_39", name: "动作" },
  { id: "tag_40", name: "古装" },
  { id: "tag_41", name: "英雄" },
  { id: "tag_42", name: "宿命" },
  { id: "tag_44", name: "纨绔" },
  { id: "tag_45", name: "探险" },
  { id: "tag_46", name: "盗墓" },
  { id: "tag_47", name: "冒险" },
  { id: "tag_48", name: "时空" },
  { id: "tag_49", name: "商战" },
  { id: "tag_50", name: "言情" },
  { id: "tag_51", name: "娱乐" },
  { id: "tag_52", name: "年代" },
  { id: "tag_53", name: "命运改写" },
  { id: "tag_54", name: "科幻" },
  { id: "tag_55", name: "恐怖" },
  { id: "tag_56", name: "惊悚" },
  { id: "tag_57", name: "灵异" },
  { id: "tag_58", name: "青春" },
  { id: "tag_59", name: "浪漫" },
  { id: "tag_60", name: "离婚" },
  { id: "tag_61", name: "权利" },
  { id: "tag_62", name: "逃婚" },
  { id: "tag_63", name: "巨星" },
  { id: "tag_64", name: "奋斗" },
  { id: "tag_65", name: "末日" },
  { id: "tag_66", name: "黑帮" },
  { id: "tag_67", name: "武侠" },
  { id: "tag_68", name: "亲情" },
  { id: "tag_69", name: "修仙" },
  { id: "tag_70", name: "隐婚" },
  { id: "tag_71", name: "甜蜜" },
  { id: "tag_72", name: "娱乐圈" },
  { id: "tag_73", name: "霸道总裁" }
];

function str(value) {
  return value === undefined || value === null ? "" : String(value).trim();
}

function num(value, fallback) {
  var n = Number(value);
  return isNaN(n) ? fallback || 0 : n;
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function truncate(text, max) {
  var s = str(text);
  return s.length > max ? s.slice(0, max) : s;
}

function catEntry(category) {
  var id = str(category);
  for (var i = 0; i < CATS.length; i++) {
    if (CATS[i].id === id) return CATS[i];
  }
  return CATS[0];
}

function validCategory(category) {
  var id = str(category);
  if (id === "") return true;
  for (var i = 0; i < CATS.length; i++) {
    if (CATS[i].id === id) return true;
  }
  return false;
}

function categoryName(category) {
  return catEntry(category).name;
}

// ---- pure-JS AES-128 (ECB, PKCS7) ----
var SBOX = [
  0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
  0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
  0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
  0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
  0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
  0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
  0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
  0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
  0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
  0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
  0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
  0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
  0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
  0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
  0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
  0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16
];
var INV_SBOX = [
  0x52,0x09,0x6a,0xd5,0x30,0x36,0xa5,0x38,0xbf,0x40,0xa3,0x9e,0x81,0xf3,0xd7,0xfb,
  0x7c,0xe3,0x39,0x82,0x9b,0x2f,0xff,0x87,0x34,0x8e,0x43,0x44,0xc4,0xde,0xe9,0xcb,
  0x54,0x7b,0x94,0x32,0xa6,0xc2,0x23,0x3d,0xee,0x4c,0x95,0x0b,0x42,0xfa,0xc3,0x4e,
  0x08,0x2e,0xa1,0x66,0x28,0xd9,0x24,0xb2,0x76,0x5b,0xa2,0x49,0x6d,0x8b,0xd1,0x25,
  0x72,0xf8,0xf6,0x64,0x86,0x68,0x98,0x16,0xd4,0xa4,0x5c,0xcc,0x5d,0x65,0xb6,0x92,
  0x6c,0x70,0x48,0x50,0xfd,0xed,0xb9,0xda,0x5e,0x15,0x46,0x57,0xa7,0x8d,0x9d,0x84,
  0x90,0xd8,0xab,0x00,0x8c,0xbc,0xd3,0x0a,0xf7,0xe4,0x58,0x05,0xb8,0xb3,0x45,0x06,
  0xd0,0x2c,0x1e,0x8f,0xca,0x3f,0x0f,0x02,0xc1,0xaf,0xbd,0x03,0x01,0x13,0x8a,0x6b,
  0x3a,0x91,0x11,0x41,0x4f,0x67,0xdc,0xea,0x97,0xf2,0xcf,0xce,0xf0,0xb4,0xe6,0x73,
  0x96,0xac,0x74,0x22,0xe7,0xad,0x35,0x85,0xe2,0xf9,0x37,0xe8,0x1c,0x75,0xdf,0x6e,
  0x47,0xf1,0x1a,0x71,0x1d,0x29,0xc5,0x89,0x6f,0xb7,0x62,0x0e,0xaa,0x18,0xbe,0x1b,
  0xfc,0x56,0x3e,0x4b,0xc6,0xd2,0x79,0x20,0x9a,0xdb,0xc0,0xfe,0x78,0xcd,0x5a,0xf4,
  0x1f,0xdd,0xa8,0x33,0x88,0x07,0xc7,0x31,0xb1,0x12,0x10,0x59,0x27,0x80,0xec,0x5f,
  0x60,0x51,0x7f,0xa9,0x19,0xb5,0x4a,0x0d,0x2d,0xe5,0x7a,0x9f,0x93,0xc9,0x9c,0xef,
  0xa0,0xe0,0x3b,0x4d,0xae,0x2a,0xf5,0xb0,0xc8,0xeb,0xbb,0x3c,0x83,0x53,0x99,0x61,
  0x17,0x2b,0x04,0x7e,0xba,0x77,0xd6,0x26,0xe1,0x69,0x14,0x63,0x55,0x21,0x0c,0x7d
];
var RCON = [0x01,0x02,0x04,0x08,0x10,0x20,0x40,0x80,0x1b,0x36];

function aesExpandKey(key) {
  var w = key.slice(0, 16);
  for (var i = 4; i < 44; i++) {
    var t = [w[4 * (i - 1)], w[4 * (i - 1) + 1], w[4 * (i - 1) + 2], w[4 * (i - 1) + 3]];
    if (i % 4 === 0) {
      t = [SBOX[t[1]] ^ RCON[i / 4 - 1], SBOX[t[2]], SBOX[t[3]], SBOX[t[0]]];
    }
    for (var j = 0; j < 4; j++) w.push(w[4 * (i - 4) + j] ^ t[j]);
  }
  return w;
}

function xtime(x) {
  return ((x << 1) ^ ((x & 0x80) ? 0x1b : 0)) & 0xff;
}
function gmul(a, b) {
  var r = 0;
  while (b) {
    if (b & 1) r ^= a;
    a = xtime(a);
    b >>= 1;
  }
  return r;
}

function aesEncryptBlock(block, w) {
  var s = block.slice();
  var round, i, j, t;
  function addRound(r) {
    for (i = 0; i < 16; i++) s[i] ^= w[r * 16 + i];
  }
  addRound(0);
  for (round = 1; round <= 9; round++) {
    for (i = 0; i < 16; i++) s[i] = SBOX[s[i]];
    t = s.slice();
    for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) s[i + 4 * j] = t[i + 4 * ((j + i) % 4)];
    for (j = 0; j < 4; j++) {
      var a0 = s[4 * j], a1 = s[4 * j + 1], a2 = s[4 * j + 2], a3 = s[4 * j + 3];
      s[4 * j] = gmul(a0, 2) ^ gmul(a1, 3) ^ a2 ^ a3;
      s[4 * j + 1] = a0 ^ gmul(a1, 2) ^ gmul(a2, 3) ^ a3;
      s[4 * j + 2] = a0 ^ a1 ^ gmul(a2, 2) ^ gmul(a3, 3);
      s[4 * j + 3] = gmul(a0, 3) ^ a1 ^ a2 ^ gmul(a3, 2);
    }
    addRound(round);
  }
  for (i = 0; i < 16; i++) s[i] = SBOX[s[i]];
  t = s.slice();
  for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) s[i + 4 * j] = t[i + 4 * ((j + i) % 4)];
  addRound(10);
  return s;
}

function aesDecryptBlock(block, w) {
  var s = block.slice();
  var round, i, j, t;
  function addRound(r) {
    for (i = 0; i < 16; i++) s[i] ^= w[r * 16 + i];
  }
  addRound(10);
  for (round = 9; round >= 1; round--) {
    t = s.slice();
    for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) s[i + 4 * j] = t[i + 4 * ((j - i + 4) % 4)];
    for (i = 0; i < 16; i++) s[i] = INV_SBOX[s[i]];
    addRound(round);
    for (j = 0; j < 4; j++) {
      var a0 = s[4 * j], a1 = s[4 * j + 1], a2 = s[4 * j + 2], a3 = s[4 * j + 3];
      s[4 * j] = gmul(a0, 14) ^ gmul(a1, 11) ^ gmul(a2, 13) ^ gmul(a3, 9);
      s[4 * j + 1] = gmul(a0, 9) ^ gmul(a1, 14) ^ gmul(a2, 11) ^ gmul(a3, 13);
      s[4 * j + 2] = gmul(a0, 13) ^ gmul(a1, 9) ^ gmul(a2, 14) ^ gmul(a3, 11);
      s[4 * j + 3] = gmul(a0, 11) ^ gmul(a1, 13) ^ gmul(a2, 9) ^ gmul(a3, 14);
    }
  }
  t = s.slice();
  for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) s[i + 4 * j] = t[i + 4 * ((j - i + 4) % 4)];
  for (i = 0; i < 16; i++) s[i] = INV_SBOX[s[i]];
  addRound(0);
  return s;
}

var AES_W = null;
function aesW() {
  if (!AES_W) {
    var keyBytes = [];
    for (var i = 0; i < 16; i++) keyBytes.push(AES_KEY_TEXT.charCodeAt(i));
    AES_W = aesExpandKey(keyBytes);
  }
  return AES_W;
}

function toByteArray(data) {
  var out = [];
  var len = data && data.length ? data.length : 0;
  for (var i = 0; i < len; i++) out.push(data[i] & 0xff);
  return out;
}

function aesEcbEncryptText(text) {
  var bytes = toByteArray(host.utf8Encode(text));
  var pad = 16 - (bytes.length % 16);
  for (var i = 0; i < pad; i++) bytes.push(pad);
  var w = aesW();
  var out = [];
  for (var b = 0; b < bytes.length; b += 16) {
    var enc = aesEncryptBlock(bytes.slice(b, b + 16), w);
    for (var j = 0; j < 16; j++) out.push(enc[j]);
  }
  return host.base64Encode(out);
}

function aesEcbDecryptText(b64) {
  var bytes = toByteArray(host.base64Decode(str(b64).replace(/ /g, "+")));
  if (!bytes.length || bytes.length % 16 !== 0) {
    throw new Error(channel + " 響應解密失敗");
  }
  var w = aesW();
  var out = [];
  for (var b = 0; b < bytes.length; b += 16) {
    var dec = aesDecryptBlock(bytes.slice(b, b + 16), w);
    for (var j = 0; j < 16; j++) out.push(dec[j]);
  }
  var pad = out[out.length - 1];
  if (pad >= 1 && pad <= 16 && pad <= out.length) {
    var ok = true;
    for (var i = 0; i < pad; i++) {
      if (out[out.length - 1 - i] !== pad) { ok = false; break; }
    }
    if (ok) out = out.slice(0, out.length - pad);
  }
  return host.utf8Decode(out);
}

// ---- signing (mirrors upstream) ----
function utf8Bytes(text) {
  return toByteArray(host.utf8Encode(String(text)));
}

function urlenc(value) {
  var bytes = utf8Bytes(value);
  var out = "";
  for (var i = 0; i < bytes.length; i++) {
    var b = bytes[i];
    if ((b >= 0x30 && b <= 0x39) || (b >= 0x41 && b <= 0x5a) || (b >= 0x61 && b <= 0x7a) ||
        b === 0x2a || b === 0x2d || b === 0x2e) {
      out += String.fromCharCode(b);
    } else if (b === 0x20) {
      out += "+";
    } else {
      out += "%" + ("0" + b.toString(16).toUpperCase()).slice(-2);
    }
  }
  return out;
}

function queryStr(obj) {
  var parts = [];
  function walk(key, value) {
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      var keys = Object.keys(value);
      for (var i = 0; i < keys.length; i++) {
        walk(key ? key + "[" + keys[i] + "]" : String(keys[i]), value[keys[i]]);
      }
    } else if (Array.isArray(value)) {
      for (var j = 0; j < value.length; j++) {
        walk(key ? key + "[" + j + "]" : String(j), value[j]);
      }
    } else {
      parts.push(urlenc(key) + "=" + urlenc(value === null || value === undefined ? "" : String(value)));
    }
  }
  walk("", obj);
  return parts.join("&");
}

function storeGet(key) {
  try {
    return host.cacheGet ? host.cacheGet(key) : null;
  } catch (e) {
    return null;
  }
}

function storeSet(key, value) {
  try {
    if (host.cacheSet) host.cacheSet(key, value);
  } catch (e) {}
}

var MEM_TOKEN = "";
function deviceToken() {
  if (MEM_TOKEN) return MEM_TOKEN;
  var saved = str(storeGet(TOK_KEY));
  if (/^[A-Za-z0-9_-]{21}$/.test(saved)) {
    MEM_TOKEN = saved;
    return MEM_TOKEN;
  }
  var t = "";
  for (var i = 0; i < 21; i++) {
    t += TOKEN_ALPHA.charAt(Math.floor(Math.random() * TOKEN_ALPHA.length));
  }
  MEM_TOKEN = t;
  storeSet(TOK_KEY, t);
  return t;
}

function signedBody(params) {
  var tok = deviceToken();
  var sorted = {};
  var keys = Object.keys(params || {}).sort();
  for (var i = 0; i < keys.length; i++) sorted[keys[i]] = params[keys[i]];
  var qs = queryStr(sorted);
  var t = parseInt(String(Date.now()) + String(100 + Math.floor(Math.random() * 900)), 10);
  var s = host.hexEncode(host.md5(qs + String(t) + tok + AES_KEY_TEXT));
  sorted.signature = JSON.stringify({ t: t, s: s });
  return JSON.stringify({ encrypt_data: aesEcbEncryptText(JSON.stringify(sorted)) });
}

function apiPost(path, params, what) {
  var response;
  try {
    response = host.fetch({
      url: API + path,
      method: "POST",
      headers: {
        "User-Agent": UA,
        "Content-Type": "application/json;charset=utf-8",
        Authorization: "Bearer " + deviceToken(),
        Referer: SITE + "/",
        Origin: SITE
      },
      body: signedBody(params || {}),
      timeoutMs: 15000
    });
  } catch (failure) {
    throw new Error(channel + " 連線失敗（" + what + "）：" + str(failure && failure.message));
  }
  var status = response.status || 0;
  if (status < 200 || status >= 300) {
    throw new Error(channel + " 請求失敗（" + what + "）：HTTP " + status);
  }
  var json = null;
  try {
    json = JSON.parse(str(response.body));
  } catch (e) {
    json = null;
  }
  if (!isRecord(json)) {
    throw new Error(channel + " 返回的數據讀不出來（" + what + "）");
  }
  if (json.code !== 10000) {
    throw new Error(channel + " 接口返回 " + str(json.code) +
      (json.msg ? "：" + truncate(str(json.msg), 40) : ""));
  }
  var data = json.data;
  if (typeof data === "string" && data) {
    var text = aesEcbDecryptText(data);
    var parsed = null;
    try {
      parsed = JSON.parse(host.preserveIntegers ? host.preserveIntegers(text) : text);
    } catch (e) {
      parsed = null;
    }
    if (parsed === null || parsed === undefined) {
      throw new Error(channel + " 響應解析失敗");
    }
    return parsed;
  }
  if (isRecord(data) || Array.isArray(data)) return data;
  return {};
}

var MEM_CFG = null;
function ensureConfig() {
  if (MEM_CFG && MEM_CFG.t && Date.now() - num(MEM_CFG.t) < CFG_TTL &&
      (MEM_CFG.static_domain || MEM_CFG.video_domain)) {
    return MEM_CFG;
  }
  var cached = null;
  try {
    cached = JSON.parse(str(storeGet(CFG_KEY)) || "null");
  } catch (e) {
    cached = null;
  }
  if (isRecord(cached) && cached.t && Date.now() - num(cached.t) < CFG_TTL &&
      (cached.static_domain || cached.video_domain)) {
    MEM_CFG = cached;
    return MEM_CFG;
  }
  try {
    var data = apiPost("/config/load", { plat: "pc" }, "讀取配置");
    var cfg = isRecord(data) && isRecord(data.config) ? data.config : {};
    MEM_CFG = {
      t: Date.now(),
      static_domain: str(cfg.static_domain).replace(/\/+$/, ""),
      video_domain: str(cfg.video_domain).replace(/\/+$/, ""),
      video_domain_out: str(cfg.video_domain_out).replace(/\/+$/, ""),
      version: str(cfg.version)
    };
    storeSet(CFG_KEY, JSON.stringify(MEM_CFG));
    return MEM_CFG;
  } catch (e) {
    if (isRecord(cached) && (cached.static_domain || cached.video_domain)) {
      MEM_CFG = cached;
      return MEM_CFG;
    }
    return { t: 0, static_domain: "", video_domain: "", video_domain_out: "", version: "" };
  }
}

function picUrl(cfg, path) {
  var p = str(path);
  if (!p) return "";
  if (/^https?:\/\//i.test(p)) return p;
  var base = (cfg && cfg.static_domain) || API_HOST;
  return base.replace(/\/+$/, "") + (p.charAt(0) === "/" ? p : "/" + p);
}

function playUrl(cfg, path, preferOut) {
  var p = str(path);
  if (!p) return "";
  if (/^https?:\/\//i.test(p)) return p;
  var candidates = preferOut
    ? [cfg && cfg.video_domain_out, cfg && cfg.video_domain, API_HOST]
    : [cfg && cfg.video_domain, cfg && cfg.video_domain_out, API_HOST];
  var base = "";
  for (var i = 0; i < candidates.length; i++) {
    if (str(candidates[i])) { base = str(candidates[i]); break; }
  }
  return base.replace(/\/+$/, "") + (p.charAt(0) === "/" ? p : "/" + p);
}

function cardDrama(cfg, row, catName) {
  if (!isRecord(row)) return null;
  var sourceId = str(row.id);
  var title = str(row.title);
  if (!sourceId || !title) return null;
  var sets = num(row.sets);
  var cover = picUrl(cfg, row.cover);
  return {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: truncate(title, 512),
    name: truncate(title, 512),
    cover: cover,
    coverUrl: cover,
    categoryName: catName || "",
    remark: sets > 0 ? "全" + sets + "集" : "",
    description: truncate(str(row.summary), 512)
  };
}

function listResult(cfg, data, page, catName) {
  var rows = isRecord(data) && Array.isArray(data.list) ? data.list : [];
  var total = isRecord(data) ? num(data.total) : 0;
  var items = [];
  var seen = {};
  for (var i = 0; i < rows.length; i++) {
    var drama = cardDrama(cfg, rows[i], catName);
    if (drama && !seen[drama.sourceId]) {
      seen[drama.sourceId] = true;
      items.push(drama);
    }
  }
  return {
    items: items,
    hasMore: total > 0 ? page * PAGE_SIZE < total : items.length >= PAGE_SIZE
  };
}

module.exports = {
  validCategory: validCategory,

  categories: function () {
    return CATS.map(function (entry) { return { id: entry.id, name: entry.name }; });
  },

  categoryName: categoryName,

  catalogPage: function (page, category) {
    if (!validCategory(category)) {
      throw new Error(channel + " 沒有這個分類");
    }
    var entry = catEntry(category);
    var p = Math.max(1, num(page, 1));
    var cfg = ensureConfig();
    var params;
    if (entry.id.indexOf("tag_") === 0) {
      var tagId = entry.id.slice(4);
      params = {
        pageNum: p,
        tag: /^\d+$/.test(tagId) ? Number(tagId) : tagId,
        type: "",
        board: ""
      };
    } else if (entry.id === "new" || entry.id === "vip") {
      params = { pageNum: p, type: entry.id, board: "" };
    } else {
      params = { pageNum: p };
    }
    var data = apiPost("/video/list", params, "讀取列表");
    return listResult(cfg, data, p, entry.name);
  },

  search: function (page, query) {
    var q = str(query);
    if (!q || q.length < 2) return { items: [], hasMore: false };
    var p = Math.max(1, num(page, 1));
    var cfg = ensureConfig();
    var data = apiPost(
      "/search/list",
      { text: q, pageNum: p, pageSize: PAGE_SIZE, plat: "pc" },
      "搜尋"
    );
    return listResult(cfg, data, p, "");
  },

  detail: function (sourceId) {
    var sid = str(sourceId);
    if (!sid) {
      throw new Error(channel + " 條目 ID 無效，請返回列表重新選擇");
    }
    var cfg = ensureConfig();
    var data = apiPost("/video/detail-info", { id: sid, from: "home" }, "讀取詳情");
    var info = isRecord(data) && isRecord(data.info) ? data.info : null;
    if (!info || !str(info.id)) {
      throw new Error(channel + " 這部劇暫時沒有詳情");
    }
    var setList = Array.isArray(info.setList) ? info.setList : [];
    var chapters = [];
    var seen = {};
    function addChapter(n) {
      if (!n || n < 1 || seen[n]) return;
      seen[n] = true;
      chapters.push({
        id: host.chapterId(sid, String(n)),
        source: host.source,
        title: String(n),
        currentEpisode: n,
        videoId: sid,
        setIndex: n,
        vip: false
      });
    }
    for (var i = 0; i < setList.length; i++) {
      addChapter(num(setList[i] && setList[i].i));
    }
    if (!chapters.length) {
      var sets = num(info.sets);
      for (var s = 1; s <= sets && s <= 200; s++) addChapter(s);
    }
    if (!chapters.length) {
      throw new Error(channel + " 這部劇暫時沒有選集");
    }
    chapters.sort(function (a, b) { return a.currentEpisode - b.currentEpisode; });
    var cover = picUrl(cfg, info.cover);
    var drama = {
      id: host.dramaId(sid),
      source: host.source,
      sourceId: sid,
      title: truncate(str(info.title) || sid, 512),
      name: truncate(str(info.title) || sid, 512),
      cover: cover,
      coverUrl: cover,
      description: truncate(str(info.summary), 2000),
      categoryName: "",
      totalEpisode: chapters.length
    };
    return { drama: drama, chapters: chapters };
  },

  resolveMedia: function (task) {
    var chapter = task && isRecord(task.chapter) ? task.chapter : {};
    var videoId = str(chapter.videoId);
    var setIndex = num(chapter.setIndex);
    if (!videoId || !setIndex) {
      var parts = str(chapter.id).split(":");
      if (parts.length >= 3) {
        videoId = parts[1];
        setIndex = num(parts[2]);
      }
    }
    if (!videoId || !setIndex) {
      throw new Error(channel + " 播放資訊無效，請返回詳情重新進入");
    }
    var cfg = ensureConfig();
    var data = apiPost(
      "/video/set-info",
      { id: videoId, set: setIndex },
      "讀取播放地址"
    );
    var info = isRecord(data) && isRecord(data.info) ? data.info : {};
    var raw = str(info.url_m3u8 || info.url_mp4);
    if (!raw) {
      throw new Error(channel + " 這一集暫時沒有片源");
    }
    var outUrl = playUrl(cfg, raw, true);
    var inUrl = playUrl(cfg, raw, false);
    var media = { url: outUrl, referer: SITE + "/", label: "国外线路" };
    var variants = [];
    if (outUrl) variants.push({ url: outUrl, referer: SITE + "/", label: "国外线路" });
    if (inUrl && inUrl !== outUrl) {
      variants.push({ url: inUrl, referer: SITE + "/", label: "国内线路" });
    }
    if (variants.length > 1) media.variants = variants;
    return media;
  }
};
