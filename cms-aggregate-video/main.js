(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "cms-aggregate-video";
var __hgInfo = {
  "name": "采集站聚合",
  "origins": [
    "https://pz.v88.qzz.io",
    "https://jiashu.1win.eu.org",
    "https://j.1win.ddns-ip.net",
    "https://j.1win.ip-ddns.com",
    "https://www.mdzyapi.com",
    "https://caiji.moduapi.cc",
    "https://api.maoyanapi.top",
    "https://api.ffzyapi.com",
    "https://360zyzz.com",
    "https://jyzyapi.com",
    "https://ikunzyapi.com",
    "https://www.hongniuzy2.com",
    "https://iqiyizyapi.com",
    "https://cj.lzcaiji.com",
    "https://cj.lziapi.com",
    "https://bfzyapi.com",
    "https://api.ukuapi88.com",
    "https://caiji.dyttzyapi.com",
    "https://cj.rycjapi.com",
    "https://jszyapi.com",
    "https://api.xinlangapi.com",
    "https://subocaiji.com",
    "https://api.guangsuapi.com",
    "https://hhzyapi.com",
    "https://www.huyaapi.com",
    "https://api.zuidapi.com",
    "https://zuidazy.me",
    "https://api.wujinapi.me",
    "https://api.wujinapi.com",
    "https://api.yzzy-api.com",
    "https://api.apibdzy.com",
    "https://lovedan.net",
    "https://m3u8.apiyhzy.com",
    "https://cj.yayazy.net",
    "https://suoniapi.com",
    "https://caiji.kuaichezy.org",
    "https://xsd.sdzyapi.com"
  ],
  "mediaOrigins": [
    "https://*.mdzypic.com",
    "https://*.modujx16.com",
    "https://*.modujx17.com",
    "https://*.doubanio.com",
    "https://*.maoyanimg.top",
    "https://*.maoyanplay.top",
    "https://*.feifeiacc.vip",
    "https://*.feifei-kan.com",
    "https://*.ffzy-bofang.com",
    "https://*.ffzy-plays.com",
    "https://*.ffzy-online6.com",
    "https://*.ffzy-ting.com",
    "https://www.imgzy360.com:7788",
    "https://*.maowushi.com",
    "https://*.guoluche.com",
    "https://*.jinyingimg.com",
    "https://*.kuktxu.com",
    "https://c.baisiweiting.com:18443",
    "https://ynztctv.com",
    "https://bfikuncdn.com",
    "https://kkzycdn.com:65",
    "https://hongniuzyimage.com",
    "https://*.bfvvs.com",
    "https://hnts.ymuuy.com:65",
    "https://*.iqiyizyimg.com",
    "https://play.ly166.com:65",
    "https://*.lzp261211.com",
    "https://*.lzcdn27.com",
    "https://*.lzcdn31.com",
    "https://*.cdnlz28.com",
    "https://lzv34.com",
    "https://*.lzv40.com",
    "https://*.lfthirtytwo.com",
    "https://*.bfp261211.com",
    "https://bfeng10.com",
    "https://*.fengbao14.com",
    "https://*.fengbao15.com",
    "https://*.ukuapi88.com",
    "https://*.ukubf5.com",
    "https://*.ukubf8.com",
    "https://*.dytt-tupian.com",
    "https://*.dyttplay1.com",
    "https://*.dyttzyv.com",
    "https://*.ry-pic.com",
    "https://*.ryplay14.com",
    "https://*.ryiplay18.com",
    "https://*.ryiplay21.com",
    "https://*.jisuimage.com",
    "https://*.jisuzyv.com",
    "https://*.xltupian.com",
    "https://*.xluuss.com",
    "https://*.guangsuimage.com",
    "https://*.gsuus.com",
    "https://hhmage.com",
    "https://*.hhuus.com",
    "https://*.huyall.com",
    "https://*.zuidazym3u8.com",
    "https://*.zuidapic.com",
    "https://*.ppqrrs.com",
    "https://*.yzzy31-play.com",
    "https://*.yzzy33-play.vip",
    "https://*.yzzy37-play.vip",
    "https://*.bdzybf22.com",
    "https://*.wgslsw.com"
  ],
  "publishOrigins": [],
  "baseUrl": "https://pz.v88.qzz.io",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "direct"
};
var __hgChannels = [
  {
    "id": "movie",
    "label": "电影"
  },
  {
    "id": "drama",
    "label": "剧集"
  },
  {
    "id": "variety",
    "label": "综艺"
  },
  {
    "id": "anime",
    "label": "动漫"
  },
  {
    "id": "short",
    "label": "短剧"
  },
  {
    "id": "sports",
    "label": "体育"
  },
  {
    "id": "site_modu",
    "label": "魔都资源"
  },
  {
    "id": "site_maoyan",
    "label": "猫眼资源"
  },
  {
    "id": "site_ffzy",
    "label": "非凡资源"
  },
  {
    "id": "site_jinying",
    "label": "金鹰点播"
  },
  {
    "id": "site_ikun",
    "label": "iKun资源"
  },
  {
    "id": "site_hongniu",
    "label": "红牛资源"
  },
  {
    "id": "site_iqiyi",
    "label": "爱奇艺资源"
  },
  {
    "id": "site_zy360",
    "label": "360资源"
  },
  {
    "id": "site_lzi",
    "label": "量子资源"
  },
  {
    "id": "site_bfzy",
    "label": "暴风资源"
  },
  {
    "id": "site_uku",
    "label": "U酷影视"
  },
  {
    "id": "site_dytt",
    "label": "电影天堂"
  },
  {
    "id": "site_ruyi",
    "label": "如意资源"
  },
  {
    "id": "site_jisu",
    "label": "极速资源"
  },
  {
    "id": "site_xinlang",
    "label": "新浪资源"
  },
  {
    "id": "site_haohua",
    "label": "豪华资源"
  },
  {
    "id": "site_guangsu",
    "label": "光速资源"
  },
  {
    "id": "site_subo",
    "label": "速播资源"
  }
];
var __hgImageRules = [];

function __hgSyncPromise(executor) {
  this._state = 0;
  this._value = undefined;
  this._callbacks = [];
  var self = this;
  if (typeof executor === "function") {
    try {
      executor(function (value) { self._resolve(value); }, function (reason) { self._reject(reason); });
    } catch (error) {
      self._reject(error);
    }
  }
}
__hgSyncPromise.prototype._resolve = function (value) {
  if (this._state !== 0) return;
  var self = this;
  if (value === this) {
    this._reject(new TypeError("Promise cannot resolve itself"));
    return;
  }
  if (value !== null && (typeof value === "object" || typeof value === "function")) {
    var then;
    try { then = value.then; } catch (error) { this._reject(error); return; }
    if (typeof then === "function") {
      var called = false;
      try {
        then.call(value, function (result) {
          if (called) return;
          called = true;
          self._resolve(result);
        }, function (reason) {
          if (called) return;
          called = true;
          self._reject(reason);
        });
      } catch (error) {
        if (!called) {
          called = true;
          self._reject(error);
        }
      }
      return;
    }
  }
  this._state = 1;
  this._value = value;
  this._flush();
};
__hgSyncPromise.prototype._reject = function (reason) {
  if (this._state !== 0) return;
  this._state = 2;
  this._value = reason;
  this._flush();
};
__hgSyncPromise.prototype._flush = function () {
  if (this._state === 0) return;
  var callbacks = this._callbacks;
  this._callbacks = [];
  for (var i = 0; i < callbacks.length; i++) callbacks[i]();
};
__hgSyncPromise.prototype._unwrap = function () {
  if (this._state === 1) return this._value;
  if (this._state === 2) throw this._value;
  throw new Error("异步任务未同步完成");
};
__hgSyncPromise.prototype.then = function (onFulfilled, onRejected) {
  var self = this;
  return new __hgSyncPromise(function (resolve, reject) {
    function run() {
      try {
        if (self._state === 1) {
          if (typeof onFulfilled === "function") resolve(onFulfilled(self._value));
          else resolve(self._value);
        } else if (self._state === 2) {
          if (typeof onRejected === "function") resolve(onRejected(self._value));
          else reject(self._value);
        }
      } catch (error) {
        reject(error);
      }
    }
    if (self._state === 0) self._callbacks.push(run);
    else run();
  });
};
__hgSyncPromise.prototype["catch"] = function (onRejected) {
  return this.then(null, onRejected);
};
__hgSyncPromise.prototype["finally"] = function (handler) {
  return this.then(function (value) {
    var result = handler();
    if (result && typeof result.then === "function") {
      return __hgSyncPromise.resolve(result).then(function () { return value; });
    }
    return value;
  }, function (reason) {
    var result = handler();
    if (result && typeof result.then === "function") {
      return __hgSyncPromise.resolve(result).then(function () { throw reason; });
    }
    throw reason;
  });
};
__hgSyncPromise.resolve = function (value) {
  if (value instanceof __hgSyncPromise) return value;
  return new __hgSyncPromise(function (resolve) { resolve(value); });
};
__hgSyncPromise.reject = function (reason) {
  return new __hgSyncPromise(function (resolve, reject) { reject(reason); });
};
__hgSyncPromise.all = function (values) {
  var list;
  if (Array.isArray(values)) list = values;
  else if (values && typeof values.length === "number") list = Array.prototype.slice.call(values);
  else {
    list = [];
    if (values && typeof values === "object") {
      var keys = Object.keys(values);
      for (var k = 0; k < keys.length; k++) list.push(values[keys[k]]);
    }
  }
  if (!list.length) return __hgSyncPromise.resolve([]);
  return new __hgSyncPromise(function (resolve, reject) {
    var results = new Array(list.length);
    var remaining = list.length;
    var failed = false;
    for (var i = 0; i < list.length; i++) {
      (function (index) {
        __hgSyncPromise.resolve(list[index]).then(function (value) {
          if (failed) return;
          results[index] = value;
          remaining--;
          if (remaining === 0) resolve(results);
        }, function (reason) {
          if (failed) return;
          failed = true;
          reject(reason);
        });
      })(i);
    }
  });
};
__hgSyncPromise.race = function (values) {
  var list = Array.isArray(values) ? values : Array.prototype.slice.call(values || []);
  return new __hgSyncPromise(function (resolve, reject) {
    for (var i = 0; i < list.length; i++) {
      __hgSyncPromise.resolve(list[i]).then(resolve, reject);
    }
  });
};
__hgSyncPromise.allSettled = function (values) {
  var list = Array.isArray(values) ? values : Array.prototype.slice.call(values || []);
  return __hgSyncPromise.all(list.map(function (value) {
    return __hgSyncPromise.resolve(value).then(function (result) {
      return { status: "fulfilled", value: result };
    }, function (reason) {
      return { status: "rejected", reason: reason };
    });
  }));
};
__hgSyncPromise.any = function (values) {
  var list = Array.isArray(values) ? values : Array.prototype.slice.call(values || []);
  return new __hgSyncPromise(function (resolve, reject) {
    var remaining = list.length;
    var failed = false;
    if (!remaining) { reject(new Error("All promises were rejected")); return; }
    for (var i = 0; i < list.length; i++) {
      (function () {
        __hgSyncPromise.resolve(list[i]).then(resolve, function () {
          if (failed) return;
          remaining--;
          if (remaining === 0) {
            failed = true;
            reject(new Error("All promises were rejected"));
          }
        });
      })();
    }
  });
};

function __hgAwait(value) {
  if (value instanceof __hgSyncPromise) return value._unwrap();
  if (value && typeof value.then === "function") return __hgSyncPromise.resolve(value)._unwrap();
  return value;
}

function __hgToBytes(value) {
  if (value === null || value === undefined) return __hgRawHost.utf8Encode("");
  if (typeof value === "string") return __hgRawHost.utf8Encode(value);
  if (typeof Uint8Array !== "undefined" && value instanceof Uint8Array) return value;
  if (typeof ArrayBuffer !== "undefined" && value instanceof ArrayBuffer) return new Uint8Array(value);
  if (Array.isArray(value)) return new Uint8Array(value);
  if (value && typeof value.length === "number") return new Uint8Array(value);
  return __hgRawHost.utf8Encode(String(value));
}
function __hgBytesToHex(value) {
  return __hgRawHost.hexEncode(__hgToBytes(value));
}
function __hgBytesToB64(value) {
  return __hgRawHost.base64Encode(__hgToBytes(value));
}
function __hgBytesToB64Url(value) {
  return __hgBytesToB64(value).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function __hgB64ToBytes(text) {
  var normalized = String(text || "").trim().replace(/-/g, "+").replace(/_/g, "/");
  while (normalized.length % 4) normalized += "=";
  return __hgRawHost.base64Decode(normalized);
}
function __hgB64ToText(text) {
  return __hgRawHost.utf8Decode(__hgB64ToBytes(text));
}
function __hgConcatBytes(a, b) {
  var out = new Uint8Array(a.length + b.length);
  out.set(a, 0);
  out.set(b, a.length);
  return out;
}
function __hgSha1Bytes(data) {
  var bytes = __hgToBytes(data);
  var ml = bytes.length * 8;
  var withPad = Math.floor((bytes.length + 9 + 63) / 64) * 64;
  var buf = new Uint8Array(withPad);
  buf.set(bytes, 0);
  buf[bytes.length] = 0x80;
  var view = new DataView(buf.buffer);
  view.setUint32(withPad - 4, ml >>> 0);
  view.setUint32(withPad - 8, Math.floor(ml / 4294967296));
  var h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
  var w = new Uint32Array(80);
  for (var off = 0; off < withPad; off += 64) {
    for (var i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
    for (var j = 16; j < 80; j++) {
      var x = w[j - 3] ^ w[j - 8] ^ w[j - 14] ^ w[j - 16];
      w[j] = (x << 1) | (x >>> 31);
    }
    var a = h0, b = h1, c = h2, d = h3, e = h4;
    for (var k = 0; k < 80; k++) {
      var f, kk;
      if (k < 20) { f = (b & c) | (~b & d); kk = 0x5a827999; }
      else if (k < 40) { f = b ^ c ^ d; kk = 0x6ed9eba1; }
      else if (k < 60) { f = (b & c) | (b & d) | (c & d); kk = 0x8f1bbcdc; }
      else { f = b ^ c ^ d; kk = 0xca62c1d6; }
      var temp = (((a << 5) | (a >>> 27)) + f + e + kk + w[k]) >>> 0;
      e = d; d = c; c = (b << 30) | (b >>> 2); b = a; a = temp;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0; h4 = (h4 + e) >>> 0;
  }
  var out = new Uint8Array(20);
  var ov = new DataView(out.buffer);
  ov.setUint32(0, h0); ov.setUint32(4, h1); ov.setUint32(8, h2);
  ov.setUint32(12, h3); ov.setUint32(16, h4);
  return out;
}
function __hgHashBytes(alg, data) {
  var bytes = __hgToBytes(data);
  if (alg === "sha1") return __hgSha1Bytes(bytes);
  if (alg === "sha256") return __hgRawHost.sha256(bytes);
  if (alg === "sha512") return __hgRawHost.sha512(bytes);
  if (alg === "md5") return __hgRawHost.md5(bytes);
  throw new Error("unsupported hash: " + alg);
}
function __hgHmacBytes(alg, blockSize, keyBytes, dataBytes) {
  var key = keyBytes;
  if (key.length > blockSize) key = __hgHashBytes(alg, key);
  var ipad = new Uint8Array(blockSize), opad = new Uint8Array(blockSize);
  for (var i = 0; i < blockSize; i++) {
    var kb = i < key.length ? key[i] : 0;
    ipad[i] = kb ^ 0x36;
    opad[i] = kb ^ 0x5c;
  }
  return __hgHashBytes(alg, __hgConcatBytes(opad, __hgHashBytes(alg, __hgConcatBytes(ipad, dataBytes))));
}
function __hgHmac(alg, key, data) {
  var name = String(alg || "sha1").toLowerCase().replace(/-/g, "");
  var blockSize = name === "sha512" ? 128 : 64;
  return __hgHmacBytes(name, blockSize, __hgToBytes(key), __hgToBytes(data));
}

function __hgSplitTop(text, separator) {
  var parts = [], start = 0, depth = 0, quote = null;
  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);
    if (quote) {
      if (ch === "\\") { i++; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "\"" || ch === "'") { quote = ch; continue; }
    if (ch === "[") { depth++; continue; }
    if (ch === "]") { depth--; continue; }
    if (ch === separator && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts;
}
function __hgUnescape(value) {
  return String(value).replace(/\\(.)/g, "$1");
}
function __hgParseCompound(text) {
  var compound = { tag: null, id: null, classes: [], attrs: [] };
  var i = 0, n = text.length;
  while (i < n) {
    var ch = text.charAt(i);
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === "*") { compound.tag = "*"; i++; continue; }
    if (ch === "#" || ch === ".") {
      i++;
      var start = i;
      while (i < n && !/[.#\[\]:>\s+~]/.test(text.charAt(i))) {
        if (text.charAt(i) === "\\") i++;
        i++;
      }
      var name = __hgUnescape(text.slice(start, i));
      if (ch === "#") compound.id = name;
      else compound.classes.push(name);
      continue;
    }
    if (ch === "[") {
      var j = i + 1, quote = null;
      for (; j < n; j++) {
        var c = text.charAt(j);
        if (quote) {
          if (c === "\\") { j++; continue; }
          if (c === quote) quote = null;
          continue;
        }
        if (c === "\"" || c === "'") { quote = c; continue; }
        if (c === "]") break;
      }
      var body = text.slice(i + 1, j);
      i = j + 1;
      var m = body.match(/^\s*([^\s~|^$*!=]+)\s*(?:([~|^$*!]?=)\s*(?:"((?:\\.|[^"])*)"|'((?:\\.|[^'])*)'|([^\s\]]+)))?\s*([iIsS])?\s*$/);
      if (m) {
        var attr = { name: m[1].toLowerCase(), op: m[2] || null, value: m[3] !== undefined ? __hgUnescape(m[3]) : (m[4] !== undefined ? __hgUnescape(m[4]) : (m[5] !== undefined ? __hgUnescape(m[5]) : null)), insensitive: !!(m[6] && m[6].toLowerCase() === "i") };
        compound.attrs.push(attr);
      } else {
        compound.attrs.push({ name: body.trim().toLowerCase(), op: null, value: null, insensitive: false });
      }
      continue;
    }
    if (ch === ":") {
      i++;
      while (i < n && !/[.#\[\]:>\s+~]/.test(text.charAt(i))) i++;
      continue;
    }
    if (ch === ">") { break; }
    var tagStart = i;
    while (i < n && !/[.#\[\]:>\s+~]/.test(text.charAt(i))) {
      if (text.charAt(i) === "\\") i++;
      i++;
    }
    compound.tag = __hgUnescape(text.slice(tagStart, i)).toLowerCase();
  }
  return compound;
}
function __hgParseSelector(selector) {
  var groups = [], list = __hgSplitTop(String(selector || ""), ",");
  for (var g = 0; g < list.length; g++) {
    var text = list[g].trim();
    if (!text) continue;
    var compounds = [], relations = [];
    var i = 0, n = text.length;
    while (i < n) {
      while (i < n && /\s/.test(text.charAt(i))) i++;
      if (i >= n) break;
      var start = i, depth = 0, quote = null;
      for (; i < n; i++) {
        var ch = text.charAt(i);
        if (quote) {
          if (ch === "\\") { i++; continue; }
          if (ch === quote) quote = null;
          continue;
        }
        if (ch === "\"" || ch === "'") { quote = ch; continue; }
        if (ch === "[") { depth++; continue; }
        if (ch === "]") { depth--; continue; }
        if (depth === 0 && (ch === ">" || ch === "+" || ch === "~" || /\s/.test(ch))) break;
      }
      var segment = text.slice(start, i).trim();
      if (!segment) continue;
      compounds.push(__hgParseCompound(segment));
      var hadSpace = false;
      while (i < n && /\s/.test(text.charAt(i))) { hadSpace = true; i++; }
      if (i >= n) break;
      var rel = text.charAt(i);
      if (rel === ">" || rel === "+" || rel === "~") {
        relations.push(rel);
        i++;
        while (i < n && /\s/.test(text.charAt(i))) i++;
      } else {
        relations.push(" ");
      }
    }
    if (compounds.length) groups.push({ compounds: compounds, relations: relations });
  }
  return groups;
}
function __hgMatchCompound(node, compound) {
  if (compound.tag && compound.tag !== "*" && String(node.tag || "").toLowerCase() !== compound.tag) return false;
  var attrs = node.attrs || {};
  if (compound.id !== null && attrs.id !== compound.id) return false;
  if (compound.classes.length) {
    var classes = " " + String(attrs["class"] || "").replace(/\s+/g, " ") + " ";
    for (var c = 0; c < compound.classes.length; c++) {
      if (classes.indexOf(" " + compound.classes[c] + " ") < 0) return false;
    }
  }
  for (var a = 0; a < compound.attrs.length; a++) {
    var rule = compound.attrs[a];
    var has = Object.prototype.hasOwnProperty.call(attrs, rule.name);
    if (!rule.op) {
      if (!has) return false;
      continue;
    }
    if (!has) return false;
    var actual = String(attrs[rule.name]);
    var expected = rule.value === null ? "" : String(rule.value);
    if (rule.insensitive) { actual = actual.toLowerCase(); expected = expected.toLowerCase(); }
    if (rule.op === "=" && actual !== expected) return false;
    if (rule.op === "*=" && actual.indexOf(expected) < 0) return false;
    if (rule.op === "^=" && actual.indexOf(expected) !== 0) return false;
    if (rule.op === "$=" && actual.slice(-expected.length) !== expected) return false;
    if (rule.op === "~=" && (" " + actual.replace(/\s+/g, " ") + " ").indexOf(" " + expected + " ") < 0) return false;
    if (rule.op === "|=" && actual !== expected && actual.indexOf(expected + "-") !== 0) return false;
    if (rule.op === "!=" && actual === expected) return false;
  }
  return true;
}
function __hgEscapeHtml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;");
}
function __hgSerializeHtml(node) {
  if (!node || typeof node !== "object") return "";
  if (!node.tag) return __hgEscapeHtml(node.text || "");
  var tag = node.tag;
  var attrs = node.attrs || {};
  var html = "<" + tag;
  for (var key in attrs) {
    if (!Object.prototype.hasOwnProperty.call(attrs, key)) continue;
    var value = attrs[key];
    if (value === null || value === undefined || value === false) continue;
    html += " " + key + "=\"" + __hgEscapeHtml(value === true ? key : value) + "\"";
  }
  var voidTags = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, param: 1, source: 1, track: 1, wbr: 1 };
  if (voidTags[tag]) return html + ">";
  html += ">";
  var children = node.children || [];
  for (var i = 0; i < children.length; i++) html += __hgSerializeHtml(children[i]);
  return html + "</" + tag + ">";
}
function __hgNodeText(node) {
  if (!node || typeof node !== "object") return "";
  if (!node.tag) return String(node.text || "");
  var text = "";
  var children = node.children || [];
  for (var i = 0; i < children.length; i++) text += __hgNodeText(children[i]);
  return text;
}
function __hgWrapHtmlNode(node) {
  if (!node || typeof node !== "object") return null;
  if (!node.tag) return { text: String(node.text || "") };
  var children = [];
  var sourceChildren = node.children || [];
  for (var i = 0; i < sourceChildren.length; i++) {
    var child = __hgWrapHtmlNode(sourceChildren[i]);
    if (child) children.push(child);
  }
  return {
    tag: node.tag,
    attrs: node.attrs || {},
    text: __hgNodeText(node),
    html: __hgSerializeHtml(node),
    children: children
  };
}
function __hgHtmlQuery(html, selector) {
  if (html === null || html === undefined || html === "") return [];
  var root;
  try { root = __hgRawHost.parseHtml(String(html)); } catch (error) { return []; }
  if (!root) return [];
  var entries = [];
  function visit(node, parentIndex, prevSibling) {
    if (!node || typeof node !== "object") return -1;
    if (typeof node.tag !== "string" || !node.tag) {
      var prev = prevSibling;
      var children = node.children || [];
      for (var i = 0; i < children.length; i++) {
        var childIndex = visit(children[i], parentIndex, prev);
        if (childIndex >= 0) prev = childIndex;
      }
      return -1;
    }
    var index = entries.length;
    entries.push({ node: node, parent: parentIndex, prevSibling: prevSibling });
    var siblings = node.children || [];
    var previous = -1;
    for (var j = 0; j < siblings.length; j++) {
      var maybeIndex = visit(siblings[j], index, previous);
      if (maybeIndex >= 0) previous = maybeIndex;
    }
    return index;
  }
  visit(root, -1, -1);
  var groups = __hgParseSelector(selector);
  var results = [];
  for (var e = 0; e < entries.length; e++) {
    for (var g = 0; g < groups.length; g++) {
      var group = groups[g];
      if (matchAt(e, group, group.compounds.length - 1)) {
        var wrapped = __hgWrapHtmlNode(entries[e].node);
        if (wrapped && results.indexOf(wrapped) < 0) results.push(wrapped);
        break;
      }
    }
  }
  function matchAt(index, group, position) {
    if (index < 0) return false;
    if (!__hgMatchCompound(entries[index].node, group.compounds[position])) return false;
    if (position === 0) return true;
    var rel = group.relations[position - 1];
    if (rel === ">") return matchAt(entries[index].parent, group, position - 1);
    if (rel === " ") {
      var ancestor = entries[index].parent;
      while (ancestor >= 0) {
        if (matchAt(ancestor, group, position - 1)) return true;
        ancestor = entries[ancestor].parent;
      }
      return false;
    }
    if (rel === "+") return matchAt(entries[index].prevSibling, group, position - 1);
    if (rel === "~") {
      var sibling = entries[index].prevSibling;
      while (sibling >= 0) {
        if (matchAt(sibling, group, position - 1)) return true;
        sibling = entries[sibling].prevSibling;
      }
    }
    return false;
  }
  return results;
}

function __hgResolveUrl(base, reference) {
  var ref = String(reference || "");
  if (/^[a-z][a-z0-9+.-]*:/i.test(ref)) return ref;
  try {
    if (__hgRawHost.resolveUrl) return __hgRawHost.resolveUrl(String(base || ""), ref);
  } catch (error) {}
  var match = String(base || "").match(/^([a-z][a-z0-9+.-]*:\/\/[^\/]+)/i);
  if (!match) return ref;
  if (!ref) return String(base || "");
  if (ref.charAt(0) === "/") return match[1] + ref;
  return String(base || "").replace(/[^\/]*$/, "") + ref;
}
function __hgHeadersObject(raw) {
  var out = {};
  if (!raw || typeof raw !== "object") return out;
  for (var key in raw) {
    if (!Object.prototype.hasOwnProperty.call(raw, key)) continue;
    var value = raw[key];
    if (Array.isArray(value)) value = value.join(", ");
    else if (value !== null && value !== undefined) value = String(value);
    else value = "";
    out[key] = value;
    out[key.toLowerCase()] = value;
  }
  return out;
}
function __hgHeaderValues(raw, name) {
  var values = [];
  if (!raw || typeof raw !== "object") return values;
  var lower = String(name).toLowerCase();
  for (var key in raw) {
    if (!Object.prototype.hasOwnProperty.call(raw, key)) continue;
    if (String(key).toLowerCase() !== lower) continue;
    var value = raw[key];
    if (Array.isArray(value)) {
      for (var i = 0; i < value.length; i++) values.push(String(value[i]));
    } else if (value !== null && value !== undefined) {
      values.push(String(value));
    }
  }
  return values;
}
function __hgParseCookiePairs(text, target) {
  var out = target || {};
  var parts = String(text || "").split(";");
  for (var i = 0; i < parts.length; i++) {
    var piece = parts[i].trim();
    if (!piece) continue;
    var at = piece.indexOf("=");
    if (at <= 0) continue;
    var name = piece.slice(0, at).trim();
    var value = piece.slice(at + 1).trim();
    if (name && value && value !== "deleted") out[name] = value;
  }
  return out;
}
function __hgResponseCookies(rawHeaders) {
  var cookies = {};
  var values = __hgHeaderValues(rawHeaders, "set-cookie");
  for (var i = 0; i < values.length; i++) {
    var lines = String(values[i]).split(/\r?\n/);
    for (var j = 0; j < lines.length; j++) __hgParseCookiePairs(String(lines[j]).split(";")[0], cookies);
  }
  var cookieHeader = "";
  var keys = Object.keys(cookies);
  for (var k = 0; k < keys.length; k++) {
    if (cookieHeader) cookieHeader += "; ";
    cookieHeader += keys[k] + "=" + cookies[keys[k]];
  }
  return { cookies: cookies, cookieHeader: cookieHeader };
}
function __hgRequestCookieHeader(cookies) {
  if (!cookies) return "";
  if (typeof cookies === "string") return cookies;
  var parts = [];
  if (Array.isArray(cookies)) {
    for (var i = 0; i < cookies.length; i++) parts.push(String(cookies[i]));
    return parts.join("; ");
  }
  if (typeof cookies === "object") {
    var keys = Object.keys(cookies);
    for (var k = 0; k < keys.length; k++) {
      var value = cookies[keys[k]];
      if (value === null || value === undefined || value === "" || value === "deleted") continue;
      parts.push(keys[k] + "=" + String(value));
    }
  }
  return parts.join("; ");
}
function __hgFetchSync(request) {
  if (typeof request === "string") request = { url: request };
  request = request || {};
  var url = String(request.url || request.href || "");
  if (url && request.absolute !== false && !/^[a-z][a-z0-9+.-]*:/i.test(url)) {
    var base = request.baseUrl || __hgInfo.baseUrl || (__hgInfo.origins && __hgInfo.origins[0]) || "";
    if (base) url = __hgResolveUrl(base, url);
  }
  var headers = {};
  if (request.headers && typeof request.headers === "object") {
    var keys = Object.keys(request.headers);
    for (var i = 0; i < keys.length; i++) {
      var value = request.headers[keys[i]];
      if (value !== null && value !== undefined) headers[keys[i]] = String(value);
    }
  }
  var controls = {
    url: 1, href: 1, method: 1, headers: 1, body: 1, data: 1, timeoutMs: 1, timeout: 1, binary: 1,
    responseType: 1, followRedirects: 1, noRedirect: 1, anyStatus: 1, acceptStatus: 1, cookies: 1,
    redirect: 1, interactive: 1, render: 1, waitForSelector: 1, noAuth: 1, password: 1, https: 1,
    keyword: 1, filter: 1, type: 1, query: 1, variables: 1, search: 1, baseUrl: 1, absolute: 1,
    encoding: 1, retry: 1, noRetry: 1, signal: 1, charset: 1, form: 1, limit: 1, ticket: 1,
    background: 1, direct: 1
  };
  var requestKeys = Object.keys(request);
  for (var rk = 0; rk < requestKeys.length; rk++) {
    var key = requestKeys[rk];
    if (controls[key]) continue;
    var headerValue = request[key];
    if (headerValue === null || headerValue === undefined) continue;
    if (typeof headerValue === "string" || typeof headerValue === "number" || typeof headerValue === "boolean") {
      headers[key] = String(headerValue);
    }
  }
  var cookieHeader = __hgRequestCookieHeader(request.cookies);
  if (cookieHeader) {
    var hasCookie = false;
    for (var ck in headers) {
      if (String(ck).toLowerCase() === "cookie") { hasCookie = true; break; }
    }
    if (!hasCookie) headers.Cookie = cookieHeader;
  }
  var body = request.body !== undefined ? request.body : request.data;
  var bodyIsObject = body !== null && typeof body === "object" && !(typeof Uint8Array !== "undefined" && body instanceof Uint8Array) && !(typeof ArrayBuffer !== "undefined" && body instanceof ArrayBuffer);
  if (bodyIsObject) {
    body = JSON.stringify(body);
    var hasType = false;
    for (var hk in headers) {
      if (String(hk).toLowerCase() === "content-type") { hasType = true; break; }
    }
    if (!hasType) headers["Content-Type"] = "application/json";
  }
  var method = String(request.method || "GET").toUpperCase();
  var binary = request.binary === true || request.responseType === "base64" || request.responseType === "binary" || request.responseType === "arrayBuffer";
  var noRedirect = request.noRedirect === true || request.redirect === false || request.redirect === "manual";
  var followRedirects = request.followRedirects !== undefined ? !!request.followRedirects : !noRedirect;
  if (noRedirect) followRedirects = false;
  var anyStatus = request.anyStatus !== false && !request.acceptStatus;
  var nativeRequest = {
    url: url,
    method: method,
    headers: headers,
    binary: binary,
    timeoutMs: Number(request.timeoutMs || request.timeout || 15000),
    followRedirects: followRedirects,
    noRedirect: noRedirect,
    anyStatus: anyStatus
  };
  if (request.acceptStatus) nativeRequest.acceptStatus = request.acceptStatus;
  if (request.limit !== undefined) nativeRequest.limit = request.limit;
  if (request.ticket !== undefined) nativeRequest.ticket = request.ticket;
  if (request.background !== undefined) nativeRequest.background = !!request.background;
  if (request.direct !== undefined) nativeRequest.direct = !!request.direct;
  if (body !== undefined && body !== null) nativeRequest.body = body;
  var raw = __hgRawHost.fetch(nativeRequest);
  var status = raw && Number(raw.status) || 0;
  var rawBody = raw && raw.body;
  var text = "";
  var bodyBase64 = "";
  if (binary) {
    if (rawBody !== null && rawBody !== undefined) bodyBase64 = __hgBytesToB64(rawBody);
  } else {
    if (typeof rawBody === "string") text = rawBody;
    else if (rawBody !== null && rawBody !== undefined) text = __hgRawHost.utf8Decode(rawBody);
    bodyBase64 = __hgBytesToB64(text);
  }
  var rawHeaders = raw && raw.headers || {};
  var responseHeaders = __hgHeadersObject(rawHeaders);
  var cookiePair = __hgResponseCookies(rawHeaders);
  var resultUrl = raw && raw.url ? String(raw.url) : url;
  var response = {
    ok: status >= 200 && status < 300,
    status: status,
    headers: responseHeaders,
    cookies: cookiePair.cookies,
    cookieHeader: cookiePair.cookieHeader,
    url: resultUrl,
    text: text,
    body: binary ? rawBody : text,
    bodyBase64: bodyBase64,
    blocked: !!(raw && raw.blocked),
    oversized: !!(raw && raw.oversized),
    json: function () { return JSON.parse(text || "null"); }
  };
  return response;
}

function __hgCreateHost(rawHost) {
  var host = {};
  var keys = Object.keys(rawHost);
  for (var i = 0; i < keys.length; i++) {
    try { host[keys[i]] = rawHost[keys[i]]; } catch (error) {}
  }
  host.fetch = function (request) { return __hgFetchSync(request); };
  host.fetchAsync = function (request) {
    return new __hgSyncPromise(function (resolve, reject) {
      try { resolve(__hgFetchSync(request)); } catch (error) { reject(error); }
    });
  };
  host.browserFetch = function (request) { return __hgFetchSync(request); };
  host.htmlQuery = function (html, selector) { return __hgHtmlQuery(html, selector); };
  var storageState = null;
  function stateObject() {
    if (storageState !== null) return storageState;
    try {
      var raw = rawHost.loadState("__hg_storage_v1");
      if (raw && typeof raw === "object") storageState = raw;
      else if (typeof raw === "string" && raw) storageState = JSON.parse(raw);
      else storageState = {};
    } catch (error) { storageState = {}; }
    if (!storageState || typeof storageState !== "object") storageState = {};
    return storageState;
  }
  function persistState() {
    try { rawHost.saveState("__hg_storage_v1", JSON.stringify(stateObject())); } catch (error) {}
  }
  host.storage = {
    get: function (key) {
      var state = stateObject();
      var name = String(key);
      return Object.prototype.hasOwnProperty.call(state, name) ? state[name] : null;
    },
    set: function (key, value) {
      var state = stateObject();
      state[String(key)] = value;
      persistState();
      return value;
    },
    remove: function (key) {
      var state = stateObject();
      delete state[String(key)];
      persistState();
    },
    getItem: function (key) {
      var value = this.get(key);
      return value === null || value === undefined ? null : String(value);
    },
    setItem: function (key, value) {
      this.set(key, String(value));
    }
  };
  host.info = {
    origins: (__hgInfo.origins || []).slice(),
    baseUrl: __hgInfo.baseUrl || "",
    mediaOrigins: (__hgInfo.mediaOrigins || []).slice(),
    publishOrigins: (__hgInfo.publishOrigins || []).slice(),
    limits: { timeoutMs: (__hgInfo.limits && __hgInfo.limits.timeoutMs) || 15000 },
    networkMode: __hgInfo.networkMode || "direct",
    name: __hgInfo.name || ""
  };
  host.auth = {
    token: "",
    getToken: function () {
      try { return rawHost.loadState("__hg_auth_token") || ""; } catch (error) { return ""; }
    }
  };
  var crypto = {};
  crypto.randomBytes = function (size) {
    var bytes = rawHost.randomBytes(Number(size) || 0);
    return { hex: __hgBytesToHex(bytes), b64: __hgBytesToB64(bytes), b64url: __hgBytesToB64Url(bytes) };
  };
  crypto.sha256Hex = function (input) {
    return __hgBytesToHex(rawHost.sha256(__hgToBytes(input)));
  };
  crypto.base64Encode = function (input) {
    var b64 = __hgBytesToB64(input);
    return { b64: b64, b64url: b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") };
  };
  crypto.base64Decode = function (input) { return __hgB64ToText(input); };
  crypto.base64DecodeBytes = function (input) { return __hgB64ToBytes(input); };
  crypto.hmac = function (options) {
    options = options || {};
    var alg = String(options.alg || "sha1").toLowerCase().replace(/-/g, "");
    var key = options.keyUtf8 !== undefined ? options.keyUtf8 : options.key;
    var data = options.dataUtf8 !== undefined ? options.dataUtf8 : options.data;
    var digest = __hgHmac(alg, key, data);
    return { b64: __hgBytesToB64(digest), hex: __hgBytesToHex(digest) };
  };
  crypto.hmacSha256 = function (options) {
    options = options || {};
    var digest = __hgHmac("sha256", options.keyUtf8 !== undefined ? options.keyUtf8 : options.key, options.dataUtf8 !== undefined ? options.dataUtf8 : options.data);
    return { hex: __hgBytesToHex(digest), b64: __hgBytesToB64(digest) };
  };
  crypto.gzipCompress = function (options) {
    options = options || {};
    var bytes = rawHost.gzip(__hgToBytes(options.dataUtf8 !== undefined ? options.dataUtf8 : options.data));
    return { b64: __hgBytesToB64(bytes) };
  };
  crypto.gzipDecompress = function (options) {
    options = options || {};
    var input = options.dataB64 !== undefined ? options.dataB64 : options.data;
    var bytes = rawHost.gunzip(__hgB64ToBytes(input));
    return { text: rawHost.utf8Decode(bytes) };
  };
  crypto.aesGcmEncrypt = function (options) {
    options = options || {};
    var key = __hgToBytes(options.keyUtf8 !== undefined ? options.keyUtf8 : options.key);
    var iv = __hgToBytes(options.ivUtf8 !== undefined ? options.ivUtf8 : options.iv);
    var plain = __hgToBytes(options.plaintextUtf8 !== undefined ? options.plaintextUtf8 : options.plaintext);
    var extra = options.aadUtf8 !== undefined ? __hgToBytes(options.aadUtf8) : (options.extra || rawHost.utf8Encode(""));
    var sealed = rawHost.aesGcmSeal(key, iv, plain, extra);
    return { ciphertextB64: __hgBytesToB64(sealed) };
  };
  crypto.aesGcmDecrypt = function (options) {
    options = options || {};
    var key = __hgToBytes(options.keyUtf8 !== undefined ? options.keyUtf8 : options.key);
    var iv = __hgToBytes(options.ivUtf8 !== undefined ? options.ivUtf8 : options.iv);
    var sealed = __hgB64ToBytes(options.ciphertextB64 !== undefined ? options.ciphertextB64 : options.ciphertext);
    var extra = options.aadUtf8 !== undefined ? __hgToBytes(options.aadUtf8) : (options.extra || rawHost.utf8Encode(""));
    var plain = rawHost.aesGcmOpen(key, iv, sealed, extra);
    return { plaintextUtf8: rawHost.utf8Decode(plain) };
  };
  function __hgUnpadPkcs7(bytes) {
    if (!bytes || !bytes.length) return bytes;
    var pad = bytes[bytes.length - 1];
    if (!pad || pad > 16 || pad > bytes.length) return bytes;
    for (var i = bytes.length - pad; i < bytes.length; i++) {
      if (bytes[i] !== pad) return bytes;
    }
    return bytes.slice(0, bytes.length - pad);
  }
  crypto.aesCbcEncrypt = function (options) {
    options = options || {};
    var key = __hgToBytes(options.keyUtf8 !== undefined ? options.keyUtf8 : options.key);
    var iv = __hgToBytes(options.ivUtf8 !== undefined ? options.ivUtf8 : options.iv);
    var plain = __hgToBytes(options.plaintextUtf8 !== undefined ? options.plaintextUtf8 : options.plaintext);
    var pad = 16 - (plain.length % 16);
    var padded = new Uint8Array(plain.length + pad);
    padded.set(plain);
    for (var i = plain.length; i < padded.length; i++) padded[i] = pad;
    var sealed = rawHost.aesCbcEncrypt(key, iv, padded);
    return { ciphertextB64: __hgBytesToB64(sealed) };
  };
  crypto.aesCbcDecrypt = function (options) {
    options = options || {};
    var key = __hgToBytes(options.keyUtf8 !== undefined ? options.keyUtf8 : options.key);
    var iv = __hgToBytes(options.ivUtf8 !== undefined ? options.ivUtf8 : options.iv);
    var sealed = __hgB64ToBytes(options.ciphertextB64 !== undefined ? options.ciphertextB64 : options.ciphertext);
    var plain = __hgUnpadPkcs7(rawHost.aesCbcDecrypt(key, iv, sealed));
    var text = rawHost.utf8Decode(plain);
    return { plaintextUtf8: text, plaintext: text, text: text, b64: __hgBytesToB64(plain) };
  };
  host.crypto = crypto;
  return host;
}
host = __hgCreateHost(__hgRawHost);
var Promise = __hgSyncPromise;
var __hgSourceModule = { exports: {} };
(function(module, exports) {
"use strict";

var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36";
var RELAYS = [{
  id: "pz",
  mode: "query",
  base: "https://pz.v88.qzz.io/?url="
}, {
  id: "w1",
  mode: "prefix",
  base: "https://jiashu.1win.eu.org/"
}, {
  id: "w2",
  mode: "prefix",
  base: "https://j.1win.ddns-ip.net/"
}, {
  id: "w3",
  mode: "prefix",
  base: "https://j.1win.ip-ddns.com/"
}];
var ID_BASE = 1000000000;
var MAX_QUALITIES = 16;
var HEALTH_KEY = "nh_v1";
var NET_ERR_HOME = "当前网络无法连通采集站，请切换网络或开启代理后重试";
var NET_ERR_CATE = "当前网络无法连通该分类采集站，请切换网络或开启代理后重试";
var NET_ERR_SEARCH = "当前网络无法连通搜索线路，请切换网络或开启代理后重试";
var NET_ERR_DETAIL = "当前网络无法连通该采集站，请切换网络或开启代理后重试";
var NET_ERR_PLAY = "当前网络无法连通播放线路，请切换网络或开启代理后重试";
var SITES = [{
  code: 5,
  id: "modu",
  label: "魔都",
  badge: "高清",
  tier: 1,
  port443: true,
  searchable: true,
  api: "https://www.mdzyapi.com/api.php/provide/vod",
  origin: "https://www.mdzyapi.com",
  mirrors: [{
    api: "https://caiji.moduapi.cc/api.php/provide/vod",
    origin: "https://caiji.moduapi.cc"
  }]
}, {
  code: 6,
  id: "maoyan",
  label: "猫眼",
  badge: "高清",
  tier: 1,
  port443: true,
  searchable: true,
  api: "https://api.maoyanapi.top/api.php/provide/vod",
  origin: "https://api.maoyanapi.top"
}, {
  code: 4,
  id: "ffzy",
  label: "非凡",
  badge: "高清",
  tier: 1,
  port443: true,
  searchable: true,
  api: "https://api.ffzyapi.com/api.php/provide/vod",
  origin: "https://api.ffzyapi.com"
}, {
  code: 8,
  id: "zy360",
  label: "360",
  badge: "直链",
  tier: 1,
  port443: true,
  searchable: true,
  api: "https://360zyzz.com/api.php/provide/vod",
  origin: "https://360zyzz.com"
}, {
  code: 1,
  id: "jinying",
  label: "金鹰",
  badge: "稳定",
  tier: 1,
  port443: false,
  searchable: true,
  api: "https://jyzyapi.com/provide/vod/from/jinyingm3u8/at/json",
  origin: "https://jyzyapi.com"
}, {
  code: 2,
  id: "ikun",
  label: "iKun",
  badge: "极速",
  tier: 1,
  port443: false,
  searchable: true,
  api: "https://ikunzyapi.com/api.php/provide/vod",
  origin: "https://ikunzyapi.com"
}, {
  code: 3,
  id: "hongniu",
  label: "红牛",
  badge: "极速",
  tier: 1,
  port443: false,
  searchable: true,
  api: "https://www.hongniuzy2.com/api.php/provide/vod",
  origin: "https://www.hongniuzy2.com"
}, {
  code: 7,
  id: "iqiyi",
  label: "爱奇艺",
  badge: "直链",
  tier: 1,
  port443: false,
  searchable: true,
  api: "https://iqiyizyapi.com/api.php/provide/vod",
  origin: "https://iqiyizyapi.com"
}, {
  code: 10,
  id: "lzi",
  label: "量子",
  badge: "备用",
  tier: 2,
  port443: true,
  searchable: true,
  api: "https://cj.lzcaiji.com/api.php/provide/vod",
  origin: "https://cj.lzcaiji.com",
  mirrors: [{
    api: "https://cj.lziapi.com/api.php/provide/vod",
    origin: "https://cj.lziapi.com"
  }]
}, {
  code: 11,
  id: "bfzy",
  label: "暴风",
  badge: "备用",
  tier: 2,
  port443: true,
  searchable: true,
  api: "https://bfzyapi.com/api.php/provide/vod",
  origin: "https://bfzyapi.com"
}, {
  code: 12,
  id: "uku",
  label: "U酷",
  badge: "备用",
  tier: 2,
  port443: true,
  searchable: true,
  api: "https://api.ukuapi88.com/api.php/provide/vod",
  origin: "https://api.ukuapi88.com"
}, {
  code: 13,
  id: "dytt",
  label: "电影天堂",
  badge: "备用",
  tier: 2,
  port443: true,
  searchable: true,
  api: "https://caiji.dyttzyapi.com/api.php/provide/vod",
  origin: "https://caiji.dyttzyapi.com"
}, {
  code: 9,
  id: "ruyi",
  label: "如意",
  badge: "备用",
  tier: 2,
  port443: true,
  searchable: true,
  api: "https://cj.rycjapi.com/api.php/provide/vod",
  origin: "https://cj.rycjapi.com"
}, {
  code: 14,
  id: "jisu",
  label: "极速",
  badge: "备用",
  tier: 2,
  port443: true,
  searchable: true,
  api: "https://jszyapi.com/api.php/provide/vod",
  origin: "https://jszyapi.com"
}, {
  code: 15,
  id: "xinlang",
  label: "新浪",
  badge: "备用",
  tier: 2,
  port443: true,
  searchable: true,
  api: "https://api.xinlangapi.com/xinlangapi.php/provide/vod",
  origin: "https://api.xinlangapi.com"
}, {
  code: 16,
  id: "guangsu",
  label: "光速",
  badge: "备用",
  tier: 2,
  port443: true,
  searchable: true,
  api: "https://api.guangsuapi.com/api.php/provide/vod",
  origin: "https://api.guangsuapi.com"
}, {
  code: 17,
  id: "haohua",
  label: "豪华",
  badge: "备用",
  tier: 2,
  port443: true,
  searchable: true,
  api: "https://hhzyapi.com/api.php/provide/vod",
  origin: "https://hhzyapi.com"
}, {
  code: 18,
  id: "subo",
  label: "速播",
  badge: "备用",
  tier: 2,
  port443: true,
  searchable: true,
  api: "https://subocaiji.com/api.php/provide/vod",
  origin: "https://subocaiji.com"
}, {
  code: 22,
  id: "huya",
  label: "虎牙",
  badge: "备用",
  tier: 2,
  port443: true,
  searchable: true,
  api: "https://www.huyaapi.com/api.php/provide/vod",
  origin: "https://www.huyaapi.com"
}, {
  code: 19,
  id: "zuida",
  label: "最大",
  badge: "备用",
  tier: 2,
  port443: true,
  searchable: true,
  api: "https://api.zuidapi.com/api.php/provide/vod",
  origin: "https://api.zuidapi.com",
  mirrors: [{
    api: "https://zuidazy.me/api.php/provide/vod",
    origin: "https://zuidazy.me"
  }]
}, {
  code: 20,
  id: "wujin",
  label: "无尽",
  badge: "备用",
  tier: 2,
  port443: true,
  searchable: true,
  api: "https://api.wujinapi.me/api.php/provide/vod",
  origin: "https://api.wujinapi.me",
  mirrors: [{
    api: "https://api.wujinapi.com/api.php/provide/vod",
    origin: "https://api.wujinapi.com"
  }]
}, {
  code: 21,
  id: "youzhi",
  label: "优质",
  badge: "备用",
  tier: 2,
  port443: true,
  searchable: true,
  api: "https://api.yzzy-api.com/inc/apijson.php",
  origin: "https://api.yzzy-api.com"
}, {
  code: 23,
  id: "bdzy",
  label: "百度云",
  badge: "备用",
  tier: 2,
  port443: true,
  searchable: true,
  api: "https://api.apibdzy.com/api.php/provide/vod",
  origin: "https://api.apibdzy.com"
}, {
  code: 24,
  id: "lovedan",
  label: "艾旦",
  badge: "备用",
  tier: 2,
  port443: true,
  searchable: true,
  api: "https://lovedan.net/api.php/provide/vod",
  origin: "https://lovedan.net"
}, {
  code: 25,
  id: "yinghua",
  label: "樱花",
  badge: "专享",
  tier: 3,
  port443: true,
  searchable: false,
  api: "https://m3u8.apiyhzy.com/api.php/provide/vod",
  origin: "https://m3u8.apiyhzy.com"
}, {
  code: 27,
  id: "yaya",
  label: "鸭鸭",
  badge: "专享",
  tier: 3,
  port443: true,
  searchable: false,
  api: "https://cj.yayazy.net/api.php/provide/vod",
  origin: "https://cj.yayazy.net"
}, {
  code: 28,
  id: "suoni",
  label: "索尼",
  badge: "专享",
  tier: 3,
  port443: true,
  searchable: false,
  api: "https://suoniapi.com/api.php/provide/vod",
  origin: "https://suoniapi.com"
}, {
  code: 29,
  id: "kuaiche",
  label: "快车",
  badge: "专享",
  tier: 3,
  port443: true,
  searchable: false,
  api: "https://caiji.kuaichezy.org/api.php/provide/vod",
  origin: "https://caiji.kuaichezy.org"
}, {
  code: 30,
  id: "shandian",
  label: "闪电",
  badge: "专享",
  tier: 3,
  port443: true,
  searchable: false,
  api: "https://xsd.sdzyapi.com/api.php/provide/vod",
  origin: "https://xsd.sdzyapi.com"
}];
var SITE_BY_CODE = Object.create(null);
var SITE_BY_ID = Object.create(null);
for (var si = 0; si < SITES.length; si++) {
  SITE_BY_CODE[SITES[si].code] = SITES[si];
  SITE_BY_ID[SITES[si].id] = SITES[si];
}
var PRIMARY_SITE = SITE_BY_ID.modu;
var HOME_POOL = [SITE_BY_ID.modu, SITE_BY_ID.maoyan, SITE_BY_ID.ikun, SITE_BY_ID.hongniu, SITE_BY_ID.ffzy, SITE_BY_ID.zy360, SITE_BY_ID.jinying, SITE_BY_ID.iqiyi, SITE_BY_ID.lzi, SITE_BY_ID.bfzy, SITE_BY_ID.uku, SITE_BY_ID.dytt, SITE_BY_ID.ruyi, SITE_BY_ID.zuida, SITE_BY_ID.wujin, SITE_BY_ID.youzhi, SITE_BY_ID.jisu, SITE_BY_ID.xinlang, SITE_BY_ID.haohua, SITE_BY_ID.guangsu];
var HOME_BACKUP_POOL = [SITE_BY_ID.subo, SITE_BY_ID.huya, SITE_BY_ID.bdzy, SITE_BY_ID.lovedan, SITE_BY_ID.yinghua, SITE_BY_ID.yaya, SITE_BY_ID.suoni, SITE_BY_ID.kuaiche, SITE_BY_ID.shandian];
var SEARCH_SITES = [SITE_BY_ID.modu, SITE_BY_ID.maoyan, SITE_BY_ID.jinying, SITE_BY_ID.ikun, SITE_BY_ID.hongniu, SITE_BY_ID.ffzy];
var SEARCH_BACKUP_SITES = [SITE_BY_ID.iqiyi, SITE_BY_ID.zy360, SITE_BY_ID.lzi, SITE_BY_ID.bfzy, SITE_BY_ID.jisu, SITE_BY_ID.haohua];
var STD_CHANNELS = {
  movie: {
    sorts: {
      all: [{
        site: "maoyan",
        t: ["6", "7", "11", "9"]
      }, {
        site: "jinying",
        t: ["9", "11", "14", "12"]
      }, {
        site: "ikun",
        t: ["6", "7", "11", "9"]
      }, {
        site: "hongniu",
        t: ["5", "6", "10", "8"]
      }],
      action: [{
        site: "maoyan",
        t: "6"
      }, {
        site: "jinying",
        t: "9"
      }, {
        site: "ikun",
        t: "6"
      }, {
        site: "hongniu",
        t: "5"
      }],
      comedy: [{
        site: "maoyan",
        t: "7"
      }, {
        site: "jinying",
        t: "11"
      }, {
        site: "ikun",
        t: "7"
      }, {
        site: "hongniu",
        t: "6"
      }],
      romance: [{
        site: "maoyan",
        t: "8"
      }, {
        site: "jinying",
        t: "10"
      }, {
        site: "ikun",
        t: "8"
      }],
      scifi: [{
        site: "maoyan",
        t: "9"
      }, {
        site: "jinying",
        t: "12"
      }, {
        site: "ikun",
        t: "9"
      }],
      horror: [{
        site: "maoyan",
        t: "10"
      }, {
        site: "jinying",
        t: "13"
      }, {
        site: "ikun",
        t: "10"
      }],
      drama: [{
        site: "maoyan",
        t: "11"
      }, {
        site: "jinying",
        t: "14"
      }, {
        site: "ikun",
        t: "11"
      }],
      war: [{
        site: "maoyan",
        t: "12"
      }, {
        site: "jinying",
        t: "15"
      }, {
        site: "ikun",
        t: "12"
      }],
      doc: [{
        site: "jinying",
        t: "16"
      }, {
        site: "ikun",
        t: "20"
      }, {
        site: "ffzy",
        t: "20"
      }],
      anim: [{
        site: "modu",
        t: "5"
      }, {
        site: "jinying",
        t: "23"
      }, {
        site: "ikun",
        t: "22"
      }]
    }
  },
  drama: {
    sorts: {
      all: [{
        site: "maoyan",
        t: ["13", "15", "16", "14"]
      }, {
        site: "jinying",
        t: ["20", "5", "3", "4"]
      }, {
        site: "ikun",
        t: ["23", "25", "26", "24"]
      }],
      cn: [{
        site: "maoyan",
        t: "13"
      }, {
        site: "jinying",
        t: "20"
      }, {
        site: "ikun",
        t: "23"
      }],
      hk: [{
        site: "maoyan",
        t: "14"
      }, {
        site: "jinying",
        t: "4"
      }, {
        site: "ikun",
        t: "24"
      }],
      tw: [{
        site: "jinying",
        t: "28"
      }, {
        site: "ikun",
        t: "27"
      }],
      kr: [{
        site: "maoyan",
        t: "15"
      }, {
        site: "jinying",
        t: "5"
      }, {
        site: "ikun",
        t: "25"
      }],
      jp: [{
        site: "jinying",
        t: "6"
      }, {
        site: "ikun",
        t: "28"
      }],
      us: [{
        site: "maoyan",
        t: "16"
      }, {
        site: "jinying",
        t: "3"
      }, {
        site: "ikun",
        t: "26"
      }],
      th: [{
        site: "jinying",
        t: "7"
      }, {
        site: "ikun",
        t: "30"
      }]
    }
  },
  variety: {
    sorts: {
      all: [{
        site: "jinying",
        t: ["36", "37", "38", "39"]
      }, {
        site: "ikun",
        t: ["31", "33", "32", "34"]
      }],
      cn: [{
        site: "jinying",
        t: "36"
      }, {
        site: "ikun",
        t: "31"
      }],
      hktw: [{
        site: "jinying",
        t: "38"
      }, {
        site: "ikun",
        t: "32"
      }],
      jpkr: [{
        site: "jinying",
        t: "37"
      }, {
        site: "ikun",
        t: "33"
      }],
      us: [{
        site: "jinying",
        t: "39"
      }, {
        site: "ikun",
        t: "34"
      }]
    }
  },
  anime: {
    sorts: {
      all: [{
        site: "modu",
        t: ["1", "2", "3"]
      }, {
        site: "jinying",
        t: ["24", "25", "26"]
      }, {
        site: "ikun",
        t: ["35", "37", "36"]
      }],
      cn: [{
        site: "modu",
        t: "1"
      }, {
        site: "jinying",
        t: "24"
      }, {
        site: "ikun",
        t: "35"
      }],
      jp: [{
        site: "modu",
        t: "2"
      }, {
        site: "jinying",
        t: "25"
      }, {
        site: "ikun",
        t: "37"
      }],
      us: [{
        site: "modu",
        t: "3"
      }, {
        site: "jinying",
        t: "26"
      }, {
        site: "ikun",
        t: "36"
      }]
    }
  },
  short: {
    sorts: {
      all: [{
        site: "jinying",
        t: ["40", "41", "45", "48"]
      }, {
        site: "ikun",
        t: "45"
      }, {
        site: "maoyan",
        t: "46"
      }],
      ancient: [{
        site: "jinying",
        t: "40"
      }, {
        site: "ikun",
        t: "45"
      }],
      urban: [{
        site: "jinying",
        t: "41"
      }, {
        site: "ikun",
        t: "45"
      }],
      time: [{
        site: "jinying",
        t: "42"
      }, {
        site: "ikun",
        t: "45"
      }],
      romance: [{
        site: "jinying",
        t: "43"
      }, {
        site: "ikun",
        t: "45"
      }],
      revenge: [{
        site: "jinying",
        t: "45"
      }, {
        site: "ikun",
        t: "45"
      }],
      suspense: [{
        site: "jinying",
        t: "46"
      }, {
        site: "ikun",
        t: "45"
      }],
      ai: [{
        site: "jinying",
        t: "48"
      }, {
        site: "iqiyi",
        t: "43"
      }]
    }
  },
  sports: {
    sorts: {
      all: [{
        site: "jinying",
        t: ["32", "33", "35"]
      }, {
        site: "ikun",
        t: ["41", "55"]
      }],
      football: [{
        site: "jinying",
        t: "32"
      }, {
        site: "ikun",
        t: "41"
      }],
      basketball: [{
        site: "jinying",
        t: "33"
      }, {
        site: "ikun",
        t: "55"
      }],
      other: [{
        site: "jinying",
        t: "35"
      }, {
        site: "ikun",
        t: "51"
      }]
    }
  }
};
function readHealthMap() {
  try {
    var raw = host.storage && host.storage.get(HEALTH_KEY);
    if (!raw) return {};
    var parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch (e) {
    return {};
  }
}
function writeHealthMap(map) {
  try {
    if (!host.storage || !host.storage.set) return;
    host.storage.set(HEALTH_KEY, JSON.stringify(map));
  } catch (e) {}
}
function isCoolingDown(healthMap, siteId, nowSec) {
  var rec = healthMap[siteId];
  if (!rec || !rec.f || !rec.t) return false;
  var cooldown = Math.min(600, rec.f * 90);
  return nowSec - rec.t < cooldown;
}
function ensureRelayMeta(healthMap) {
  if (!healthMap._r || typeof healthMap._r !== "object") {
    healthMap._r = {
      p: 0,
      pt: 0,
      f: 0,
      ft: 0,
      act: "",
      cd: {}
    };
  }
  if (!healthMap._r.cd || typeof healthMap._r.cd !== "object") {
    healthMap._r.cd = {};
  }
  return healthMap._r;
}
function markHealthDirty(healthMap) {
  try {
    Object.defineProperty(healthMap, "_dirty", {
      value: true,
      enumerable: false,
      writable: true,
      configurable: true
    });
  } catch (e) {}
}
function getOrderedRelays(healthMap, nowSec) {
  var r = healthMap._r;
  var cd = r && r.cd || {};
  var act = r && r.act || "";
  var healthy = [];
  var cooled = [];
  var activeItem = null;
  for (var i = 0; i < RELAYS.length; i++) {
    var rel = RELAYS[i];
    var until = cd[rel.id] || 0;
    if (until > nowSec) {
      cooled.push(rel);
    } else if (rel.id === act) {
      activeItem = rel;
    } else {
      healthy.push(rel);
    }
  }
  if (activeItem) healthy.unshift(activeItem);
  return {
    healthy: healthy,
    all: healthy.concat(cooled)
  };
}
function recordRelayOutcome(healthMap, relayId, ok) {
  if (!healthMap || !relayId) return;
  var nowSec = Math.floor(Date.now() / 1000);
  var r = ensureRelayMeta(healthMap);
  if (ok) {
    if (r.cd[relayId]) delete r.cd[relayId];
    if (r.act !== relayId || r.f) {
      r.act = relayId;
      r.f = 0;
      r.ft = 0;
      markHealthDirty(healthMap);
    }
  } else {
    r.cd[relayId] = nowSec + 180;
    if (r.act === relayId) r.act = "";
    markHealthDirty(healthMap);
  }
}
function isRelayCoolingDown(healthMap, nowSec) {
  var ordered = getOrderedRelays(healthMap, nowSec);
  if (ordered.healthy.length > 0) return false;
  var r = healthMap._r;
  if (!r || !r.f || !r.ft) return false;
  var cooldown = Math.min(300, r.f * 60);
  return nowSec - r.ft < cooldown;
}
function isGlobalRelayPreferred(healthMap, nowSec) {
  var r = healthMap._r;
  if (!r || !r.p || !r.pt) return false;
  if (isRelayCoolingDown(healthMap, nowSec)) return false;
  return nowSec - r.pt < 600;
}
function isSiteRelayPreferred(healthMap, siteId, nowSec) {
  if (isRelayCoolingDown(healthMap, nowSec)) return false;
  if (isGlobalRelayPreferred(healthMap, nowSec)) return true;
  var rec = healthMap[siteId];
  return !!(rec && rec.r && rec.rt && nowSec - rec.rt < 600);
}
function sortSitesByHealth(list, healthMap) {
  var nowSec = Math.floor(Date.now() / 1000);
  var healthy = [];
  var cooled = [];
  for (var i = 0; i < list.length; i++) {
    if (isCoolingDown(healthMap, list[i].id, nowSec)) cooled.push(list[i]);else healthy.push(list[i]);
  }
  return healthy.concat(cooled);
}
function updateHealthBatch(healthMap, updates, relayState) {
  var nowSec = Math.floor(Date.now() / 1000);
  var changed = !!healthMap._dirty;
  for (var i = 0; i < updates.length; i++) {
    var u = updates[i];
    var prev = healthMap[u.id] || {
      f: 0,
      t: 0
    };
    if (u.ok) {
      if (u.viaRelay) {
        if (prev.f !== 0 || prev.r !== 1) {
          healthMap[u.id] = {
            f: 0,
            t: 0,
            r: 1,
            rt: nowSec
          };
          changed = true;
        }
      } else if (prev.f !== 0 || prev.r) {
        healthMap[u.id] = {
          f: 0,
          t: 0
        };
        changed = true;
      }
    } else {
      var nf = Math.min(6, (prev.f || 0) + 1);
      healthMap[u.id] = {
        f: nf,
        t: nowSec
      };
      changed = true;
    }
  }
  if (relayState) {
    var cur = ensureRelayMeta(healthMap);
    if (relayState.prefer === true) {
      cur.p = 1;
      cur.pt = nowSec;
      cur.f = 0;
      cur.ft = 0;
      changed = true;
    } else if (relayState.prefer === false && cur.p) {
      cur.p = 0;
      cur.pt = 0;
      changed = true;
    }
    if (relayState.relayOk === true && cur.f) {
      cur.f = 0;
      cur.ft = 0;
      changed = true;
    } else if (relayState.relayOk === false && getOrderedRelays(healthMap, nowSec).healthy.length === 0) {
      cur.p = 0;
      cur.pt = 0;
      cur.f = Math.min(5, (cur.f || 0) + 1);
      cur.ft = nowSec;
      changed = true;
    }
  }
  if (changed) writeHealthMap(healthMap);
}
function isStandardHttpsPort(url) {
  var m = String(url || "").match(/^https:\/\/[^\/:?#]+(?::(\d+))?/i);
  if (!m) return false;
  return !m[1] || m[1] === "443";
}
function toInt(v, d) {
  var n = parseInt(v, 10);
  return isNaN(n) ? d || 0 : n;
}
function makeUserError(msg) {
  var e = new Error(String(msg));
  e.code = "APP_ERROR";
  return e;
}
function wrapNetworkError(err, msg) {
  if (err && err.code === "APP_ERROR") return err;
  return makeUserError(msg || NET_ERR_HOME);
}
function absHttpsUrl(raw, origin) {
  var s = String(raw || "").trim();
  if (!s) return "";
  if (s.indexOf("//") === 0) return "https:" + s;
  if (s.charAt(0) === "/") return (origin || PRIMARY_SITE.origin) + s;
  return s.replace(/^http:\/\//i, "https://");
}
function cleanCoverUrl(raw, origin) {
  var s = String(raw || "").trim();
  if (!s || /^data:/i.test(s) || /\/placeholder\//i.test(s)) return "";
  var hashIdx = s.indexOf("#");
  if (hashIdx !== -1) s = s.slice(0, hashIdx).trim();
  var u = absHttpsUrl(s, origin);
  return /^https:\/\//i.test(u) ? u : "";
}
function encodeVideoId(siteCode, vodId) {
  var sc = toInt(siteCode, 0);
  var vid = toInt(vodId, 0);
  if (sc <= 0 || vid <= 0 || vid >= ID_BASE) return 0;
  return sc * ID_BASE + vid;
}
function decodeVideoId(id) {
  var num = Number(id);
  if (!Number.isSafeInteger(num) || num <= ID_BASE) return null;
  var siteCode = Math.floor(num / ID_BASE);
  var vodId = num % ID_BASE;
  var site = SITE_BY_CODE[siteCode];
  if (!site || vodId <= 0) return null;
  return {
    site: site,
    vodId: vodId
  };
}
function appendQuery(api, qs) {
  return api + (api.indexOf("?") === -1 ? "?" : "&") + qs;
}
function parseJsonResponse(res) {
  if (!res.ok) throw new Error("HTTP " + res.status);
  var data;
  try {
    data = JSON.parse(String(res.text || "{}"));
  } catch (e) {
    throw new Error("上游返回非有效JSON");
  }
  if (!data || typeof data !== "object") throw new Error("上游数据格式异常");
  return data;
}
function fetchSingleEndpoint(api, origin, qs, timeoutMs) {
  return host.fetchAsync({
    url: appendQuery(api, qs),
    method: "GET",
    timeoutMs: timeoutMs || 3000,
    headers: {
      "User-Agent": UA,
      "Accept": "application/json,text/plain,*/*",
      "Referer": origin + "/"
    }
  }).then(parseJsonResponse);
}
function buildRelayUrl(relay, target) {
  return relay.mode === "query" ? relay.base + encodeURIComponent(target) : relay.base + target;
}
function fetchViaRelay(api, qs, timeoutMs, healthMap, t0, deadlineMs, relayOffset, maxTries) {
  var target = appendQuery(api, qs);
  var nowSec = Math.floor(Date.now() / 1000);
  var ordered = getOrderedRelays(healthMap || {}, nowSec);
  var pool = ordered.healthy.length ? ordered.healthy : ordered.all;
  var tries = Math.min(maxTries || 2, pool.length);
  var offset = relayOffset ? relayOffset % pool.length : 0;
  var p = Promise.reject(new Error("RELAY_INIT"));
  for (var i = 0; i < tries; i++) {
    (function (idx) {
      var relay = pool[(offset + idx) % pool.length];
      p = p.catch(function (prevErr) {
        if (idx > 0 && !hasTimeBudget(t0, deadlineMs)) throw prevErr;
        var reqTimeout = idx === 0 ? timeoutMs || 2500 : Math.min(timeoutMs || 2200, 2200);
        return host.fetchAsync({
          url: buildRelayUrl(relay, target),
          method: "GET",
          timeoutMs: reqTimeout,
          headers: {
            "User-Agent": UA,
            "Accept": "application/json,text/plain,*/*"
          }
        }).then(parseJsonResponse).then(function (data) {
          recordRelayOutcome(healthMap, relay.id, true);
          return data;
        }, function (err) {
          recordRelayOutcome(healthMap, relay.id, false);
          throw err;
        });
      });
    })(i);
  }
  return p;
}
function hasTimeBudget(t0, deadlineMs) {
  if (!t0 || !deadlineMs) return true;
  return Date.now() - t0 < deadlineMs;
}
function fetchCmsJson(site, qs, opts) {
  var o = opts || {};
  var timeoutMs = o.timeoutMs || 2800;
  var skipMirrors = !!o.skipMirrors;
  var allowRelay = o.allowRelay !== false;
  var forceRelay = !!o.forceRelay;
  var healthMap = o.healthMap || {};
  var t0 = o.t0 || Date.now();
  var deadlineMs = o.deadlineMs || 5200;
  var relayOffset = o.relayOffset || 0;
  var maxRelayTries = o.maxRelayTries || 2;
  var nowSec = Math.floor(Date.now() / 1000);
  var relayReady = allowRelay && !isRelayCoolingDown(healthMap, nowSec);
  var startWithRelay = forceRelay || relayReady && isSiteRelayPreferred(healthMap, site.id, nowSec);
  function tryDirectWithMirrors(dirTimeout) {
    return fetchSingleEndpoint(site.api, site.origin, qs, dirTimeout).then(function (data) {
      return {
        data: data,
        viaRelay: false
      };
    }, function (err) {
      if (skipMirrors || !site.mirrors || !site.mirrors.length || !hasTimeBudget(t0, deadlineMs)) {
        throw err;
      }
      var p = Promise.reject(err);
      for (var i = 0; i < site.mirrors.length; i++) {
        (function (m) {
          p = p.catch(function (prevErr) {
            if (!hasTimeBudget(t0, deadlineMs)) throw prevErr;
            return fetchSingleEndpoint(m.api, m.origin, qs, Math.min(dirTimeout, 2200)).then(function (data) {
              return {
                data: data,
                viaRelay: false
              };
            });
          });
        })(site.mirrors[i]);
      }
      return p;
    });
  }
  if (startWithRelay) {
    return fetchViaRelay(site.api, qs, timeoutMs, healthMap, t0, deadlineMs, relayOffset, maxRelayTries).then(function (data) {
      return {
        data: data,
        viaRelay: true
      };
    }, function (err) {
      if (forceRelay || !hasTimeBudget(t0, deadlineMs)) {
        err._relayFailed = true;
        throw err;
      }
      return tryDirectWithMirrors(Math.min(timeoutMs, 2200)).catch(function (dirErr) {
        dirErr._relayFailed = true;
        throw dirErr;
      });
    });
  }
  return tryDirectWithMirrors(timeoutMs).catch(function (err) {
    if (!relayReady || !hasTimeBudget(t0, deadlineMs)) throw err;
    return fetchViaRelay(site.api, qs, Math.min(timeoutMs, 2500), healthMap, t0, deadlineMs, relayOffset, maxRelayTries).then(function (data) {
      return {
        data: data,
        viaRelay: true
      };
    }, function (relayErr) {
      relayErr._relayFailed = true;
      throw relayErr;
    });
  });
}
function mapLimit(items, limit, fn) {
  var results = new Array(items.length);
  var cursor = 0;
  var workerCount = Math.min(limit, items.length);
  if (workerCount <= 0) return Promise.resolve([]);
  var workers = [];
  for (var w = 0; w < workerCount; w++) {
    workers.push(function runNext() {
      var idx = cursor++;
      if (idx >= items.length) return Promise.resolve();
      return Promise.resolve().then(function () {
        return fn(items[idx], idx);
      }).then(function (val) {
        results[idx] = {
          status: "fulfilled",
          value: val
        };
        return runNext();
      }, function (err) {
        results[idx] = {
          status: "rejected",
          reason: err
        };
        return runNext();
      });
    }());
  }
  return Promise.all(workers).then(function () {
    return results;
  });
}
function raceUntil(items, fn, shouldFinish) {
  if (!items || !items.length) return Promise.resolve([]);
  return new Promise(function (resolve) {
    var total = items.length;
    var results = new Array(total);
    var fulfilled = [];
    var settledCount = 0;
    var done = false;
    function finishNow() {
      if (done) return;
      done = true;
      var out = [];
      for (var j = 0; j < total; j++) {
        if (results[j]) out.push(results[j]);
      }
      resolve(out);
    }
    for (var i = 0; i < total; i++) {
      (function (item, idx) {
        Promise.resolve().then(function () {
          return fn(item, idx);
        }).then(function (val) {
          settledCount++;
          results[idx] = {
            status: "fulfilled",
            value: val
          };
          fulfilled.push(val);
          if (!done && (settledCount >= total || shouldFinish && shouldFinish(fulfilled, settledCount, total))) {
            finishNow();
          }
        }, function (err) {
          settledCount++;
          results[idx] = {
            status: "rejected",
            reason: err
          };
          if (!done && settledCount >= total) {
            finishNow();
          }
        });
      })(items[i], i);
    }
  });
}
function stripHtml(raw) {
  return String(raw || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, "\"").replace(/&#39;/gi, "'").replace(/\s+/g, " ").replace(/^(?:剧情(?:详述|简介|介绍)|内容简介|影片简介)[:：]?\s*/, "").trim();
}
function isFinishedRemark(remarks, epCount) {
  var s = String(remarks || "").trim();
  if (!s) return epCount <= 1;
  if (/更新|连载|预告|待更新|未完/.test(s)) return false;
  if (/完结|全\d+|HD|BD|DVD|TC|TS|正片|超清|高清|蓝光|抢先|国语|粤语|中字|剧场版/i.test(s)) return true;
  return epCount <= 1;
}
function isDirectHlsUrl(url) {
  return /^https:\/\/[^\s"'<>]+\.m3u8(?:\?[^\s"'<>]*)?$/i.test(url);
}
function parseM3u8Episodes(vod, origin) {
  var froms = String(vod && vod.vod_play_from || "").split("$$$");
  var groups = String(vod && vod.vod_play_url || "").split("$$$");
  var best = [];
  var bestScore = -1;
  for (var g = 0; g < groups.length; g++) {
    var segs = String(groups[g] || "").split("#");
    var parsed = [];
    for (var i = 0; i < segs.length; i++) {
      var seg = String(segs[i] || "").trim();
      if (!seg) continue;
      var parts = seg.split("$");
      var rawUrl = parts.length > 1 ? parts[parts.length - 1] : parts[0];
      var url = absHttpsUrl(rawUrl, origin);
      if (!isDirectHlsUrl(url)) continue;
      var epTitle = parts.length > 1 ? String(parts[0] || "").trim() : "第" + (parsed.length + 1) + "集";
      parsed.push({
        ep_num: parsed.length + 1,
        title: epTitle || "第" + (parsed.length + 1) + "集",
        url: url
      });
    }
    if (!parsed.length) continue;
    var isM3u8From = /m3u8/i.test(String(froms[g] || ""));
    var score = (isM3u8From ? 10000 : 0) + parsed.length;
    if (score > bestScore) {
      bestScore = score;
      best = parsed;
    }
  }
  return best;
}
function extractTags(vod) {
  var out = [];
  var seen = Object.create(null);
  function add(raw) {
    var parts = String(raw || "").split(/[,/，、\s|]+/);
    for (var i = 0; i < parts.length; i++) {
      var t = parts[i].trim();
      if (!t || t.length > 16 || seen[t] || t === "未知" || t === "其他") continue;
      seen[t] = true;
      out.push(t);
      if (out.length >= 6) return;
    }
  }
  add(vod && vod.type_name);
  add(vod && vod.vod_class);
  add(vod && vod.vod_area);
  if (vod && vod.vod_year && /^\d{4}$/.test(String(vod.vod_year).trim())) {
    add(String(vod.vod_year).trim());
  }
  return out;
}
function mapVideoCard(vod, site) {
  var vodId = toInt(vod && vod.vod_id, 0);
  if (vodId <= 0) return null;
  var eps = parseM3u8Episodes(vod, site.origin);
  if (!eps.length) return null;
  var id = encodeVideoId(site.code, vodId);
  if (!id) return null;
  var title = String(vod && vod.vod_name || "").trim();
  if (!title) return null;
  var cover = cleanCoverUrl(vod && vod.vod_pic, site.origin);
  var desc = stripHtml(vod && (vod.vod_blurb || vod.vod_content) || "");
  var epCount = eps.length;
  var totalEps = Math.max(epCount, toInt(vod && vod.vod_total, epCount));
  var score = parseFloat(vod && (vod.vod_douban_score || vod.vod_score));
  if (isNaN(score) || score < 0 || score > 10) score = 0;
  return {
    id: id,
    title: title,
    cover: cover,
    description: desc,
    tags: extractTags(vod),
    score: score,
    episode_count: epCount,
    total_episodes: totalEps,
    hot: Math.max(0, toInt(vod && vod.vod_hits, 0)),
    like_count: Math.max(0, toInt(vod && vod.vod_up, 0)),
    collect_count: 0,
    comment_count: 0,
    is_finished: isFinishedRemark(vod && vod.vod_remarks, epCount),
    is_original: 0,
    author: {
      id: site.code,
      name: site.label + "资源",
      avatar: ""
    }
  };
}
function buildCmsPage(res, site, page, size) {
  var list = Array.isArray(res && res.list) ? res.list : [];
  var items = [];
  var seen = Object.create(null);
  for (var i = 0; i < list.length; i++) {
    var card = mapVideoCard(list[i], site);
    if (!card || seen[card.id]) continue;
    seen[card.id] = true;
    items.push(card);
  }
  var rawTotal = toInt(res && res.total, 0);
  var rawPages = toInt(res && res.pagecount, 0);
  if (!list.length) {
    return {
      items: [],
      pagination: {
        page: page,
        pages: rawPages > 0 && page > rawPages ? rawPages : 0,
        size: size,
        total: rawPages > 0 && page > rawPages ? rawTotal : 0
      }
    };
  }
  var total = Math.max(rawTotal, items.length);
  var pages = rawPages > 0 ? rawPages : total > 0 ? Math.ceil(total / Math.max(1, items.length)) : 0;
  if (pages > 0 && page > pages) {
    items = [];
  }
  return {
    items: items,
    pagination: {
      page: page,
      pages: pages,
      size: size,
      total: total
    }
  };
}
function parseCnNum(str) {
  var d = {
    "一": 1,
    "二": 2,
    "两": 2,
    "三": 3,
    "四": 4,
    "五": 5,
    "六": 6,
    "七": 7,
    "八": 8,
    "九": 9
  };
  if (str === "十") return 10;
  var tenIdx = str.indexOf("十");
  if (tenIdx !== -1) {
    var left = tenIdx === 0 ? 1 : d[str.slice(0, tenIdx)] || 0;
    var right = tenIdx === str.length - 1 ? 0 : d[str.slice(tenIdx + 1)] || 0;
    return left * 10 + right;
  }
  return d[str] || 0;
}
function normalizeCnSeason(s) {
  return s.replace(/第([一二两三四五六七八九十]{1,3})(?:季|部)/g, function (m, cn) {
    var n = parseCnNum(cn);
    return n > 0 ? "s" + n : m;
  }).replace(/第(\d{1,2})(?:季|部)/g, function (_, n) {
    return "s" + parseInt(n, 10);
  }).replace(/\bseason\s*(\d{1,2})\b/gi, function (_, n) {
    return "s" + parseInt(n, 10);
  }).replace(/\bpart\s*(\d{1,2})\b/gi, function (_, n) {
    return "p" + parseInt(n, 10);
  });
}
function normalizeTitle(raw) {
  var s = String(raw || "").trim().toLowerCase();
  if (!s) return "";
  s = s.replace(/[\uff01-\uff5e]/g, function (ch) {
    return String.fromCharCode(ch.charCodeAt(0) - 0xfee0);
  });
  s = normalizeCnSeason(s);
  s = s.replace(/[\[\(【（][^\]\)】）]{1,20}[\]\)】）]/g, "");
  s = s.replace(/(?:国语|粤语|英语|日语|韩语|中字|中英双字|双语|hd|bd|dvd|tc|ts|1080p|720p|4k|蓝光|高清|超清|抢先版|未删减|完整版|修复版|导演剪辑版)+$/gi, "");
  s = s.replace(/[\s\-_:：·•.,，。!！?？'"“”‘’/\\~～]+/g, "");
  if (s.length >= 6 && /(?:19|20)\d{2}$/.test(s)) {
    s = s.slice(0, -4);
  }
  return s;
}
function buildSearchKeyword(rawTitle) {
  var s = String(rawTitle || "").trim();
  s = s.replace(/[\[\(【（][^\]\)】）]{1,20}[\]\)】）]/g, " ").replace(/(?:HD|BD|TC|TS|1080P|720P|4K|国语|粤语|中字|抢先版|完整版|未删减)+$/gi, "").replace(/\s+/g, " ").trim();
  s = s.replace(/([\u4e00-\u9fff])\s+([\u4e00-\u9fff0-9])/g, "$1$2").replace(/([0-9])\s+([\u4e00-\u9fff])/g, "$1$2");
  if (s.length > 24) s = s.slice(0, 24).trim();
  return s || String(rawTitle || "").trim();
}
function parseEpisodeNumber(title) {
  var s = String(title || "").trim();
  if (!s) return 0;
  var m = s.match(/(?:第|ep|e|#)?\s*0*(\d{1,4})\s*(?:集|话|期|回)?/i);
  if (!m) return 0;
  var n = parseInt(m[1], 10);
  if (n === 1080 || n === 720 || n === 480 || n >= 1900 && n <= 2099) return 0;
  return n > 0 ? n : 0;
}
function isSpecialEpTitle(title) {
  return /预告|先导|花絮|番外|彩蛋|特辑|pv|sp|ova/i.test(String(title || ""));
}
function normalizeEpLabel(title) {
  return String(title || "").trim().toLowerCase().replace(/[\s\-_:：]+/g, "");
}
function pickBestMovieStream(altEps) {
  var best = null;
  var bestScore = -1000;
  for (var i = 0; i < altEps.length; i++) {
    var t = String(altEps[i].title || "");
    var score = 0;
    if (isSpecialEpTitle(t)) score -= 500;
    if (/hd|bd|蓝光|超清|高清|正片|中字|国语|完整/i.test(t)) score += 50;
    if (/tc|ts|抢先|枪版/i.test(t)) score -= 20;
    if (score > bestScore) {
      bestScore = score;
      best = altEps[i];
    }
  }
  return best && bestScore >= 0 ? best.url : altEps[0] ? altEps[0].url : "";
}
function matchEpisodeUrl(primaryEps, targetEpObj, altEps) {
  if (!altEps || !altEps.length) return "";
  if (primaryEps.length === 1) {
    if (altEps.length === 1) return altEps[0].url;
    if (altEps.length <= 4 && !parseEpisodeNumber(altEps[0].title)) {
      return pickBestMovieStream(altEps);
    }
  }
  var targetEpNum = parseEpisodeNumber(targetEpObj.title);
  var targetLabel = normalizeEpLabel(targetEpObj.title);
  var targetIsSpecial = isSpecialEpTitle(targetEpObj.title);
  if (targetLabel) {
    for (var i = 0; i < altEps.length; i++) {
      if (normalizeEpLabel(altEps[i].title) === targetLabel) {
        return altEps[i].url;
      }
    }
  }
  if (targetEpNum > 0 && !targetIsSpecial) {
    for (var j = 0; j < altEps.length; j++) {
      if (!isSpecialEpTitle(altEps[j].title) && parseEpisodeNumber(altEps[j].title) === targetEpNum) {
        return altEps[j].url;
      }
    }
  }
  if (!targetIsSpecial && targetEpObj.ep_num >= 1 && targetEpObj.ep_num <= altEps.length) {
    var cand = altEps[targetEpObj.ep_num - 1];
    if (!isSpecialEpTitle(cand.title)) {
      var candNum = parseEpisodeNumber(cand.title);
      if (targetEpNum <= 0 || candNum <= 0 || candNum === targetEpNum) {
        return cand.url;
      }
    }
  }
  return "";
}
function pickBestMatchingVod(list, targetNorm, targetYear) {
  if (!Array.isArray(list) || !list.length || !targetNorm) return null;
  var best = null;
  var bestScore = -1;
  var targetBareS1 = /s1$/.test(targetNorm) ? targetNorm.slice(0, -2) : "";
  for (var i = 0; i < list.length; i++) {
    var v = list[i];
    var vNorm = normalizeTitle(v && v.vod_name);
    if (!vNorm) continue;
    var score = 0;
    if (vNorm === targetNorm) {
      score += 100;
    } else if (targetBareS1 && vNorm === targetBareS1 || /s1$/.test(vNorm) && vNorm.slice(0, -2) === targetNorm) {
      score += 85;
    } else if (targetNorm.length >= 4 && vNorm.length >= 4 && (vNorm.indexOf(targetNorm) === 0 || targetNorm.indexOf(vNorm) === 0) && Math.abs(vNorm.length - targetNorm.length) <= 3 && !/s\d+/.test(vNorm.replace(targetNorm, "")) && !/s\d+/.test(targetNorm.replace(vNorm, ""))) {
      score += 65;
    } else {
      continue;
    }
    var vYear = String(v && v.vod_year || "").trim();
    if (targetYear && vYear) {
      if (vYear === targetYear) score += 20;else if (Math.abs(toInt(vYear) - toInt(targetYear)) >= 2) score -= 45;
    }
    if (score > bestScore) {
      bestScore = score;
      best = v;
    }
  }
  return bestScore >= 65 ? best : null;
}
function buildOrderParam(order) {
  if (order === "today") return "&h=24";
  if (order === "week") return "&h=168";
  return "";
}
function fetchSitePage(site, typeId, page, size, order, opts) {
  var qs = "ac=detail&pg=" + page + buildOrderParam(order);
  if (typeId && typeId !== "all") {
    qs += "&t=" + encodeURIComponent(String(typeId));
  }
  return fetchCmsJson(site, qs, opts).then(function (r) {
    return {
      page: buildCmsPage(r.data, site, page, size),
      viaRelay: r.viaRelay
    };
  });
}
function fetchMergedLeafPage(site, typeIds, page, size, order, opts) {
  return mapLimit(typeIds, 4, function (tid) {
    return fetchSitePage(site, tid, page, size, order, opts);
  }).then(function (settled) {
    var buckets = [];
    var maxPages = 0;
    var sumTotal = 0;
    var okCount = 0;
    var anyRelay = false;
    for (var i = 0; i < settled.length; i++) {
      if (settled[i].status !== "fulfilled") continue;
      okCount++;
      if (settled[i].value.viaRelay) anyRelay = true;
      var p = settled[i].value.page;
      if (p.pagination.pages > maxPages) maxPages = p.pagination.pages;
      sumTotal += p.pagination.total;
      if (p.items.length) buckets.push(p.items);
    }
    if (okCount === 0) throw makeUserError(NET_ERR_CATE);
    var items = [];
    var seen = Object.create(null);
    var round = 0;
    var added = true;
    while (added) {
      added = false;
      for (var b = 0; b < buckets.length; b++) {
        if (round < buckets[b].length) {
          added = true;
          var card = buckets[b][round];
          if (!seen[card.id]) {
            seen[card.id] = true;
            items.push(card);
          }
        }
      }
      round++;
    }
    if (!items.length) {
      return {
        viaRelay: anyRelay,
        page: {
          items: [],
          pagination: {
            page: page,
            pages: maxPages > 0 && page > maxPages ? maxPages : 0,
            size: size,
            total: maxPages > 0 && page > maxPages ? sumTotal : 0
          }
        }
      };
    }
    return {
      viaRelay: anyRelay,
      page: {
        items: items,
        pagination: {
          page: page,
          pages: maxPages > 0 ? maxPages : 1,
          size: size,
          total: Math.max(sumTotal, items.length)
        }
      }
    };
  });
}
function runCategoryCandidates(candidates, page, size, order) {
  var t0 = Date.now();
  var healthMap = readHealthMap();
  var nowSec = Math.floor(Date.now() / 1000);
  var healthy = [];
  var cooled = [];
  for (var c = 0; c < candidates.length; c++) {
    if (isCoolingDown(healthMap, candidates[c].site, nowSec)) cooled.push(candidates[c]);else healthy.push(candidates[c]);
  }
  var ordered = healthy.concat(cooled);
  var updates = [];
  var relayState = {};
  var p = Promise.reject(makeUserError(NET_ERR_CATE));
  for (var i = 0; i < ordered.length; i++) {
    (function (spec) {
      p = p.catch(function (prevErr) {
        if (!hasTimeBudget(t0, 5600)) throw prevErr;
        var site = SITE_BY_ID[spec.site] || PRIMARY_SITE;
        var opts = {
          timeoutMs: 2500,
          allowRelay: true,
          healthMap: healthMap,
          t0: t0,
          deadlineMs: 5200
        };
        var req = Array.isArray(spec.t) ? fetchMergedLeafPage(site, spec.t, page, size, order, opts) : fetchSitePage(site, spec.t, page, size, order, opts);
        return req.then(function (r) {
          if (page === 1 && (!r || !r.page || !r.page.items || !r.page.items.length)) {
            throw new Error("EMPTY_PAGE_1");
          }
          updates.push({
            id: site.id,
            ok: true,
            viaRelay: r.viaRelay
          });
          if (r.viaRelay) relayState.relayOk = true;
          return r.page;
        }, function (err) {
          updates.push({
            id: site.id,
            ok: false
          });
          if (err && err._relayFailed) relayState.relayOk = false;
          throw err;
        });
      });
    })(ordered[i]);
  }
  return p.then(function (res) {
    updateHealthBatch(healthMap, updates, relayState);
    return res;
  }, function (err) {
    updateHealthBatch(healthMap, updates, relayState);
    throw wrapNetworkError(err, NET_ERR_CATE);
  });
}
function pickRotatingSlice(pool, page, count) {
  if (!pool.length) return [];
  var len = pool.length;
  var n = Math.min(count, len);
  var start = (page - 1) * n % len;
  var out = [];
  for (var i = 0; i < n; i++) {
    out.push(pool[(start + i) % len]);
  }
  return out;
}
function withRelaySpread(opts, idx) {
  return {
    timeoutMs: opts.timeoutMs,
    skipMirrors: opts.skipMirrors,
    allowRelay: opts.allowRelay,
    forceRelay: opts.forceRelay,
    healthMap: opts.healthMap,
    t0: opts.t0,
    deadlineMs: opts.deadlineMs,
    relayOffset: idx % RELAYS.length,
    maxRelayTries: 1
  };
}
function runFastHomeWave(sites, page, size, opts, healthUpdates, targetOk) {
  var minOk = Math.min(targetOk || 5, sites.length);
  return raceUntil(sites, function (site, idx) {
    return fetchCmsJson(site, "ac=detail&pg=" + page, withRelaySpread(opts, idx)).then(function (r) {
      healthUpdates.push({
        id: site.id,
        ok: true,
        viaRelay: r.viaRelay
      });
      return {
        site: site,
        page: buildCmsPage(r.data, site, page, size),
        viaRelay: r.viaRelay
      };
    }, function (err) {
      healthUpdates.push({
        id: site.id,
        ok: false
      });
      throw err;
    });
  }, function (fulfilled) {
    return fulfilled.length >= minOk;
  }).then(function (settled) {
    var buckets = [];
    var maxPages = 0;
    var sumTotal = 0;
    var okCount = 0;
    var anyRelay = false;
    var relayFailed = false;
    for (var i = 0; i < settled.length; i++) {
      if (settled[i].status !== "fulfilled") {
        if (settled[i].reason && settled[i].reason._relayFailed) relayFailed = true;
        continue;
      }
      okCount++;
      if (settled[i].value.viaRelay) anyRelay = true;
      var p = settled[i].value.page;
      if (p.pagination.pages > maxPages) maxPages = p.pagination.pages;
      sumTotal += p.pagination.total;
      if (p.items.length) buckets.push(p.items);
    }
    return {
      okCount: okCount,
      buckets: buckets,
      maxPages: maxPages,
      sumTotal: sumTotal,
      anyRelay: anyRelay,
      relayFailed: relayFailed
    };
  });
}
function interleaveHomeResult(wave, page, size) {
  var buckets = wave.buckets;
  var items = [];
  var seenIds = Object.create(null);
  var seenTitles = Object.create(null);
  if (buckets.length) {
    var offset = (page - 1) % buckets.length;
    var round = 0;
    var added = true;
    while (added) {
      added = false;
      for (var b = 0; b < buckets.length; b++) {
        var bucket = buckets[(b + offset) % buckets.length];
        if (round < bucket.length) {
          added = true;
          var card = bucket[round];
          var norm = normalizeTitle(card.title);
          if (seenIds[card.id] || norm && seenTitles[norm]) continue;
          seenIds[card.id] = true;
          if (norm) seenTitles[norm] = true;
          items.push(card);
        }
      }
      round++;
    }
  }
  if (!items.length) {
    return {
      items: [],
      pagination: {
        page: page,
        pages: wave.maxPages > 0 && page > wave.maxPages ? wave.maxPages : 0,
        size: size,
        total: wave.maxPages > 0 && page > wave.maxPages ? wave.sumTotal : 0
      }
    };
  }
  return {
    items: items,
    pagination: {
      page: page,
      pages: wave.maxPages > 0 ? wave.maxPages : 1,
      size: size,
      total: Math.max(wave.sumTotal, items.length)
    }
  };
}
function runFastSearchWave(sites, qs, page, size, opts, healthUpdates) {
  return raceUntil(sites, function (site, idx) {
    return fetchCmsJson(site, qs, withRelaySpread(opts, idx)).then(function (r) {
      healthUpdates.push({
        id: site.id,
        ok: true,
        viaRelay: r.viaRelay
      });
      return {
        site: site,
        page: buildCmsPage(r.data, site, page, size),
        viaRelay: r.viaRelay
      };
    }, function (err) {
      healthUpdates.push({
        id: site.id,
        ok: false
      });
      throw err;
    });
  }, function (fulfilled) {
    if (fulfilled.length < Math.min(4, sites.length)) return false;
    var count = 0;
    for (var i = 0; i < fulfilled.length; i++) {
      count += fulfilled[i].page.items.length;
    }
    return count >= 10;
  });
}
module.exports = {
  init: function () {
    return {
      ok: true
    };
  },
  home: function (input) {
    var t0 = Date.now();
    var page = Math.max(1, toInt(input && input.page, 1));
    var size = Math.min(40, Math.max(1, toInt(input && input.size, 20)));
    var healthMap = readHealthMap();
    var nowSec = Math.floor(Date.now() / 1000);
    var updates = [];
    var relayState = {};
    var preferRelay = isGlobalRelayPreferred(healthMap, nowSec);
    var orderedPool = sortSitesByHealth(HOME_POOL, healthMap);
    var wave1Sites = pickRotatingSlice(orderedPool, page, 8);
    var wave1Opts = {
      timeoutMs: 2200,
      skipMirrors: true,
      allowRelay: preferRelay,
      forceRelay: preferRelay,
      healthMap: healthMap,
      t0: t0,
      deadlineMs: 2600
    };
    return runFastHomeWave(wave1Sites, page, size, wave1Opts, updates, 5).then(function (w1) {
      if (w1.okCount > 0 && (w1.buckets.length > 0 || page > 1)) {
        if (preferRelay) relayState.relayOk = true;
        updateHealthBatch(healthMap, updates, relayState);
        return interleaveHomeResult(w1, page, size);
      }
      if (!hasTimeBudget(t0, 4800)) {
        updateHealthBatch(healthMap, updates, relayState);
        throw makeUserError(NET_ERR_HOME);
      }
      var tryRelayWave2 = !preferRelay && !isRelayCoolingDown(healthMap, nowSec);
      var wave2Sites = tryRelayWave2 ? wave1Sites.slice(0, 6) : pickRotatingSlice(sortSitesByHealth(HOME_BACKUP_POOL, healthMap), page, 6);
      var wave2Opts = {
        timeoutMs: 2500,
        skipMirrors: true,
        allowRelay: tryRelayWave2,
        forceRelay: tryRelayWave2,
        healthMap: healthMap,
        t0: t0,
        deadlineMs: 5200
      };
      return runFastHomeWave(wave2Sites, page, size, wave2Opts, updates, 4).then(function (w2) {
        if (preferRelay && w1.okCount === 0) {
          relayState.prefer = false;
          relayState.relayOk = false;
        }
        if (tryRelayWave2) {
          if (w2.okCount > 0) {
            relayState.prefer = true;
            relayState.relayOk = true;
          } else {
            relayState.relayOk = false;
          }
        }
        updateHealthBatch(healthMap, updates, relayState);
        var combined = {
          okCount: w1.okCount + w2.okCount,
          buckets: w1.buckets.concat(w2.buckets),
          maxPages: Math.max(w1.maxPages, w2.maxPages),
          sumTotal: w1.sumTotal + w2.sumTotal
        };
        if (combined.okCount === 0) {
          throw makeUserError(NET_ERR_HOME);
        }
        return interleaveHomeResult(combined, page, size);
      });
    });
  },
  categories: function () {
    var items = [{
      id: "movie",
      name: "电影"
    }, {
      id: "drama",
      name: "剧集"
    }, {
      id: "variety",
      name: "综艺"
    }, {
      id: "anime",
      name: "动漫"
    }, {
      id: "short",
      name: "短剧"
    }, {
      id: "sports",
      name: "体育"
    }];
    for (var i = 0; i < SITES.length; i++) {
      items.push({
        id: "site_" + SITES[i].id,
        name: SITES[i].label + "采集站"
      });
    }
    return {
      items: items
    };
  },
  category: function (input) {
    var t0 = Date.now();
    var cate = String(input && input.cate || "movie").trim();
    var sort = String(input && input.sort || "all").trim();
    var order = String(input && input.order || "latest").trim();
    var page = Math.max(1, toInt(input && input.page, 1));
    var size = Math.min(40, Math.max(1, toInt(input && input.size, 20)));
    if (STD_CHANNELS[cate]) {
      var candidates = STD_CHANNELS[cate].sorts[sort] || STD_CHANNELS[cate].sorts.all;
      return runCategoryCandidates(candidates, page, size, order);
    }
    var targetSite = null;
    var tId = null;
    if (cate.indexOf("site_") === 0) {
      var siteId = cate.slice(5);
      targetSite = SITE_BY_ID[siteId];
      if (!targetSite) throw makeUserError("未知采集站频道：" + cate);
      tId = sort && sort !== "all" && /^\d+$/.test(sort) ? sort : null;
    } else if (/^\d+$/.test(cate)) {
      targetSite = PRIMARY_SITE;
      tId = cate;
    } else {
      throw makeUserError("未知分类：" + cate);
    }
    var healthMap = readHealthMap();
    return fetchSitePage(targetSite, tId, page, size, order, {
      timeoutMs: 2800,
      allowRelay: true,
      healthMap: healthMap,
      t0: t0,
      deadlineMs: 5200
    }).then(function (r) {
      updateHealthBatch(healthMap, [{
        id: targetSite.id,
        ok: true,
        viaRelay: r.viaRelay
      }], r.viaRelay ? {
        relayOk: true
      } : null);
      return r.page;
    }, function (err) {
      updateHealthBatch(healthMap, [{
        id: targetSite.id,
        ok: false
      }], err && err._relayFailed ? {
        relayOk: false
      } : null);
      throw wrapNetworkError(err, NET_ERR_CATE);
    });
  },
  search: function (input) {
    var t0 = Date.now();
    var q = String(input && input.q || "").trim();
    var page = Math.max(1, toInt(input && input.page, 1));
    var size = Math.min(40, Math.max(1, toInt(input && input.size, 20)));
    if (!q) {
      return {
        keyword: "",
        items: [],
        pagination: {
          page: 1,
          pages: 0,
          size: size,
          total: 0
        }
      };
    }
    var healthMap = readHealthMap();
    var nowSec = Math.floor(Date.now() / 1000);
    var preferRelay = isGlobalRelayPreferred(healthMap, nowSec);
    var updates = [];
    var relayState = {};
    var qs = "ac=detail&wd=" + encodeURIComponent(q) + "&pg=" + page;
    function buildSearchResult(settledList) {
      var items = [];
      var byKey = Object.create(null);
      var maxPages = 0;
      var maxTotal = 0;
      var successCount = 0;
      for (var i = 0; i < settledList.length; i++) {
        if (settledList[i].status !== "fulfilled") continue;
        successCount++;
        var built = settledList[i].value.page;
        if (built.pagination.pages > maxPages) maxPages = built.pagination.pages;
        if (built.pagination.total > maxTotal) maxTotal = built.pagination.total;
        for (var j = 0; j < built.items.length; j++) {
          var card = built.items[j];
          var norm = normalizeTitle(card.title);
          var dedupeKey = norm || String(card.id);
          if (byKey[dedupeKey] !== undefined) {
            var prevIdx = byKey[dedupeKey];
            if (card.episode_count > items[prevIdx].episode_count && card.cover) {
              items[prevIdx] = card;
            }
            continue;
          }
          byKey[dedupeKey] = items.length;
          items.push(card);
        }
      }
      return {
        items: items,
        maxPages: maxPages,
        maxTotal: maxTotal,
        successCount: successCount
      };
    }
    var primarySearch = sortSitesByHealth(SEARCH_SITES, healthMap);
    var wave1Opts = {
      timeoutMs: 2400,
      skipMirrors: true,
      allowRelay: preferRelay,
      forceRelay: preferRelay,
      healthMap: healthMap,
      t0: t0,
      deadlineMs: 2800
    };
    return runFastSearchWave(primarySearch, qs, page, size, wave1Opts, updates).then(function (w1) {
      var r1 = buildSearchResult(w1);
      if (r1.successCount >= 2 || r1.successCount >= 1 && r1.items.length > 0) {
        if (preferRelay) relayState.relayOk = true;
        updateHealthBatch(healthMap, updates, relayState);
        return r1;
      }
      if (!hasTimeBudget(t0, 4800)) {
        updateHealthBatch(healthMap, updates, relayState);
        return r1;
      }
      var tryRelayWave2 = !preferRelay && !isRelayCoolingDown(healthMap, nowSec);
      var wave2Sites = tryRelayWave2 ? primarySearch.slice(0, 5) : sortSitesByHealth(SEARCH_BACKUP_SITES, healthMap).slice(0, 5);
      var wave2Opts = {
        timeoutMs: 2500,
        skipMirrors: true,
        allowRelay: tryRelayWave2,
        forceRelay: tryRelayWave2,
        healthMap: healthMap,
        t0: t0,
        deadlineMs: 5200
      };
      return runFastSearchWave(wave2Sites, qs, page, size, wave2Opts, updates).then(function (w2) {
        var r2 = buildSearchResult(w2);
        if (preferRelay && r1.successCount === 0) {
          relayState.prefer = false;
          relayState.relayOk = false;
        }
        if (tryRelayWave2) {
          if (r2.successCount > 0) {
            relayState.prefer = true;
            relayState.relayOk = true;
          } else {
            relayState.relayOk = false;
          }
        }
        updateHealthBatch(healthMap, updates, relayState);
        return buildSearchResult(w1.concat(w2));
      });
    }).then(function (r) {
      if (r.successCount === 0) {
        throw makeUserError(NET_ERR_SEARCH);
      }
      if (!r.items.length) {
        return {
          keyword: q,
          items: [],
          pagination: {
            page: page,
            pages: r.maxPages > 0 && page > r.maxPages ? r.maxPages : 0,
            size: size,
            total: r.maxPages > 0 && page > r.maxPages ? r.maxTotal : 0
          }
        };
      }
      var finalTotal = Math.max(r.maxTotal, r.items.length);
      var finalPages = r.maxPages > 0 ? r.maxPages : Math.ceil(finalTotal / Math.max(1, size));
      return {
        keyword: q,
        items: r.items,
        pagination: {
          page: page,
          pages: finalPages,
          size: size,
          total: finalTotal
        }
      };
    });
  },
  detail: function (input) {
    var t0 = Date.now();
    var decoded = decodeVideoId(input && input.id);
    if (!decoded) throw makeUserError("无效影片编号");
    var site = decoded.site;
    var vodId = decoded.vodId;
    var healthMap = readHealthMap();
    return fetchCmsJson(site, "ac=detail&ids=" + vodId, {
      timeoutMs: 2800,
      allowRelay: true,
      healthMap: healthMap,
      t0: t0,
      deadlineMs: 5200
    }).then(function (r) {
      updateHealthBatch(healthMap, [{
        id: site.id,
        ok: true,
        viaRelay: r.viaRelay
      }], r.viaRelay ? {
        relayOk: true
      } : null);
      var res = r.data;
      var list = Array.isArray(res && res.list) ? res.list : [];
      var vod = list[0];
      if (!vod || toInt(vod.vod_id, 0) !== vodId) {
        throw makeUserError("未找到该影片");
      }
      var eps = parseM3u8Episodes(vod, site.origin);
      if (!eps.length) {
        throw makeUserError("该影片暂无可用的播放线路");
      }
      var episodes = [];
      for (var i = 0; i < eps.length; i++) {
        episodes.push({
          ep_num: eps[i].ep_num,
          title: eps[i].title,
          duration: 0,
          status: 1
        });
      }
      var score = parseFloat(vod.vod_douban_score || vod.vod_score);
      if (isNaN(score) || score < 0 || score > 10) score = 0;
      var director = String(vod.vod_director || "").trim();
      var authorName = director && director !== "未知" ? director : site.label + "资源";
      var desc = stripHtml(vod.vod_content || vod.vod_blurb || "");
      var totalEps = Math.max(episodes.length, toInt(vod.vod_total, episodes.length));
      return {
        id: Number(input.id),
        title: String(vod.vod_name || "").trim() || String(vodId),
        description: desc,
        cover: cleanCoverUrl(vod.vod_pic, site.origin),
        tags: extractTags(vod),
        score: score,
        episode_count: episodes.length,
        total_episodes: totalEps,
        episodes: episodes,
        counts: {
          like: Math.max(0, toInt(vod.vod_up, 0)),
          collect: 0,
          comment: 0,
          hot: Math.max(0, toInt(vod.vod_hits, 0))
        },
        author: {
          id: site.code,
          name: authorName,
          avatar: ""
        },
        duration: 0,
        is_finished: isFinishedRemark(vod.vod_remarks, episodes.length),
        is_original: 0
      };
    }, function (err) {
      if (!err || err.code !== "APP_ERROR") {
        updateHealthBatch(healthMap, [{
          id: site.id,
          ok: false
        }], err && err._relayFailed ? {
          relayOk: false
        } : null);
      }
      throw wrapNetworkError(err, NET_ERR_DETAIL);
    });
  },
  playback: function (input) {
    var t0 = Date.now();
    var decoded = decodeVideoId(input && input.id);
    if (!decoded) throw makeUserError("无效影片编号");
    var ep = toInt(input && input.ep, 1);
    if (ep < 1) throw makeUserError("无效集号");
    var primarySite = decoded.site;
    var vodId = decoded.vodId;
    var healthMap = readHealthMap();
    var nowSec = Math.floor(Date.now() / 1000);
    var updates = [];
    var relayState = {};
    return fetchCmsJson(primarySite, "ac=detail&ids=" + vodId, {
      timeoutMs: 2800,
      allowRelay: true,
      healthMap: healthMap,
      t0: t0,
      deadlineMs: 5200
    }).then(function (r) {
      updates.push({
        id: primarySite.id,
        ok: true,
        viaRelay: r.viaRelay
      });
      if (r.viaRelay) relayState.relayOk = true;
      var res = r.data;
      var list = Array.isArray(res && res.list) ? res.list : [];
      var vod = list[0];
      if (!vod || toInt(vod.vod_id, 0) !== vodId) {
        throw makeUserError("未找到该影片");
      }
      var primaryEps = parseM3u8Episodes(vod, primarySite.origin);
      if (!primaryEps.length) {
        throw makeUserError("该影片暂无可用的直链地址");
      }
      var targetEp = null;
      for (var i = 0; i < primaryEps.length; i++) {
        if (primaryEps[i].ep_num === ep) {
          targetEp = primaryEps[i];
          break;
        }
      }
      if (!targetEp) {
        throw makeUserError("未找到第 " + ep + " 集（共 " + primaryEps.length + " 集）");
      }
      var vodTitle = String(vod.vod_name || "").trim();
      var targetNorm = normalizeTitle(vodTitle);
      var targetYear = String(vod.vod_year || "").trim();
      var searchKw = buildSearchKeyword(vodTitle);
      var qualities = [{
        id: primarySite.id,
        label: primarySite.label,
        badge: primarySite.badge,
        url: targetEp.url,
        default: true
      }];
      var seenUrls = Object.create(null);
      var seenIds = Object.create(null);
      seenUrls[targetEp.url] = true;
      seenIds[primarySite.id] = true;
      if (!searchKw || !targetNorm || !hasTimeBudget(t0, 3400)) {
        updateHealthBatch(healthMap, updates, relayState);
        return {
          id: Number(input.id),
          ep: ep,
          title: vodTitle ? vodTitle + " " + targetEp.title : targetEp.title,
          duration: 0,
          video_url: targetEp.url,
          streams: {
            main: targetEp.url
          },
          qualities: qualities
        };
      }
      var rawOthers = [];
      for (var s = 0; s < SITES.length; s++) {
        if (SITES[s].code !== primarySite.code && SITES[s].searchable) {
          rawOthers.push(SITES[s]);
        }
      }
      var others = sortSitesByHealth(rawOthers, healthMap);
      var useRelayForAlts = r.viaRelay || isGlobalRelayPreferred(healthMap, nowSec);
      if (useRelayForAlts && others.length > 14) {
        others = others.slice(0, 14);
      }
      var qs = "ac=detail&wd=" + encodeURIComponent(searchKw) + "&pg=1";
      var foundCount = 1;
      return mapLimit(others, useRelayForAlts ? 6 : 7, function (altSite, idx) {
        if (foundCount >= MAX_QUALITIES) return Promise.resolve(null);
        if (Date.now() - t0 > 3100) return Promise.resolve(null);
        var altPreferRelay = useRelayForAlts || isSiteRelayPreferred(healthMap, altSite.id, nowSec);
        var altTimeout = altSite.tier === 1 ? 2100 : 1800;
        return fetchCmsJson(altSite, qs, {
          timeoutMs: altTimeout,
          skipMirrors: true,
          allowRelay: altPreferRelay,
          forceRelay: altPreferRelay,
          healthMap: healthMap,
          t0: t0,
          deadlineMs: 3600,
          relayOffset: idx % 2,
          maxRelayTries: 1
        }).then(function (altR) {
          updates.push({
            id: altSite.id,
            ok: true,
            viaRelay: altR.viaRelay
          });
          var matchVod = pickBestMatchingVod(altR.data && altR.data.list, targetNorm, targetYear);
          if (!matchVod) return null;
          var altEps = parseM3u8Episodes(matchVod, altSite.origin);
          var url = matchEpisodeUrl(primaryEps, targetEp, altEps);
          if (url) foundCount++;
          return url ? {
            site: altSite,
            url: url
          } : null;
        }).catch(function () {
          updates.push({
            id: altSite.id,
            ok: false
          });
          return null;
        });
      }).then(function (settled) {
        updateHealthBatch(healthMap, updates, relayState);
        var matched = [];
        for (var k = 0; k < settled.length; k++) {
          if (settled[k].status === "fulfilled" && settled[k].value) {
            matched.push(settled[k].value);
          }
        }
        matched.sort(function (a, b) {
          if (a.site.tier !== b.site.tier) return a.site.tier - b.site.tier;
          var pa = a.site.port443 && isStandardHttpsPort(a.url) ? 0 : 1;
          var pb = b.site.port443 && isStandardHttpsPort(b.url) ? 0 : 1;
          if (pa !== pb) return pa - pb;
          return a.site.code - b.site.code;
        });
        for (var m = 0; m < matched.length && qualities.length < MAX_QUALITIES; m++) {
          var item = matched[m];
          if (!item.url || seenUrls[item.url] || seenIds[item.site.id]) continue;
          seenUrls[item.url] = true;
          seenIds[item.site.id] = true;
          qualities.push({
            id: item.site.id,
            label: item.site.label,
            badge: item.site.badge,
            url: item.url
          });
        }
        return {
          id: Number(input.id),
          ep: ep,
          title: vodTitle ? vodTitle + " " + targetEp.title : targetEp.title,
          duration: 0,
          video_url: targetEp.url,
          streams: {
            main: targetEp.url
          },
          qualities: qualities
        };
      });
    }, function (err) {
      if (!err || err.code !== "APP_ERROR") {
        updates.push({
          id: primarySite.id,
          ok: false
        });
        if (err && err._relayFailed) relayState.relayOk = false;
        updateHealthBatch(healthMap, updates, relayState);
      }
      throw wrapNetworkError(err, NET_ERR_PLAY);
    });
  }
};
}).call(__hgSourceModule.exports, __hgSourceModule, __hgSourceModule.exports);
var __hgSource = __hgSourceModule.exports;
var __hgCategoriesCache = null;

function __hgPick(object, keys) {
  if (!object || typeof object !== "object") return undefined;
  var i;
  for (i = 0; i < keys.length; i++) {
    var value = object[keys[i]];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  var lower = {};
  for (var name in object) {
    if (!Object.prototype.hasOwnProperty.call(object, name)) continue;
    lower[name.toLowerCase()] = object[name];
  }
  for (i = 0; i < keys.length; i++) {
    var found = lower[keys[i].toLowerCase()];
    if (found !== undefined && found !== null && found !== "") return found;
  }
  return undefined;
}

function __hgText(value) {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.length ? __hgText(value[0]) : "";
  if (typeof value === "object") {
    var inner = __hgPick(value, ["url", "src", "name", "value", "text", "label", "title"]);
    return inner === value ? "" : __hgText(inner);
  }
  return "";
}

function __hgDecodeEntities(value) {
  return String(value || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&#x2F;/gi, "/")
    .replace(/&#(\d+);/g, function (match, code) { return String.fromCharCode(Number(code) || 32); });
}

function __hgClean(value) {
  var text = __hgText(value);
  if (!text) return "";
  text = text.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ");
  text = text.replace(/<[^>]*>/g, " ");
  text = __hgDecodeEntities(text);
  return text.replace(/\s+/g, " ").trim();
}

function __hgResolve(ref) {
  var text = String(ref || "").trim();
  if (!text) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(text)) return text;
  if (text.indexOf("//") === 0) {
    var scheme = String(__hgInfo.baseUrl || (__hgInfo.origins && __hgInfo.origins[0]) || "https:").match(/^([a-z][a-z0-9+.-]*:)/i);
    return (scheme ? scheme[1] : "https:") + text;
  }
  var base = String(__hgInfo.baseUrl || (__hgInfo.origins && __hgInfo.origins[0]) || "");
  if (!base) return text;
  return __hgResolveUrl(base, text);
}

function __hgCategoryList() {
  var list = [];
  if (Array.isArray(__hgChannels)) {
    for (var i = 0; i < __hgChannels.length; i++) {
      var channel = __hgChannels[i];
      if (!channel || typeof channel !== "object") continue;
      var id = __hgPick(channel, ["id", "value", "key", "code"]);
      if (id === undefined) continue;
      var name = __hgPick(channel, ["label", "name", "title", "value", "id"]);
      list.push({ id: String(id), name: __hgClean(name) || String(id) || "全部" });
    }
  }
  return list;
}

function __hgCategoryName(id) {
  var target = String(id === undefined || id === null ? "" : id);
  var list = __hgCategoryList();
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === target) return list[i].name;
  }
  return "";
}

function __hgCategories(force) {
  if (__hgCategoriesCache && !force) return __hgCategoriesCache.slice();
  var list = __hgCategoryList();
  if (!list.length) {
    var result = null;
    try {
      result = __hgAwait(__hgInvoke("categories", {}));
    } catch (error) {
      result = null;
    }
    var candidates = result;
    if (candidates && !Array.isArray(candidates)) {
      candidates = __hgPick(candidates, ["items", "list", "categories", "data"]);
    }
    if (Array.isArray(candidates)) {
      for (var i = 0; i < candidates.length; i++) {
        var item = candidates[i];
        if (!item) continue;
        if (typeof item === "string" || typeof item === "number") {
          list.push({ id: String(item), name: String(item) });
        } else if (typeof item === "object") {
          var id = __hgPick(item, ["id", "value", "key", "code", "name"]);
          if (id === undefined) continue;
          list.push({ id: String(id), name: __hgClean(__hgPick(item, ["name", "label", "title", "id"]) || id) });
        }
      }
    }
  }
  if (!list.length) list = [{ id: "", name: "全部" }];
  __hgCategoriesCache = list;
  return list.slice();
}

function __hgCategoryExists(category) {
  var target = String(category === undefined || category === null ? "" : category);
  if (!target) return true;
  var list = __hgCategories(false);
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === target) return true;
  }
  return false;
}

function __hgSourceFunction(name) {
  if (!__hgSource || typeof __hgSource !== "object") return null;
  var fn = __hgSource[name];
  return typeof fn === "function" ? fn : null;
}

function __hgInvoke(name, input) {
  var fn = __hgSourceFunction(name);
  if (!fn) return undefined;
  return fn.call(__hgSource, input, host);
}

function __hgParseTags(value) {
  var out = [];
  function push(entry) {
    var text = __hgClean(entry);
    if (!text) return;
    if (out.indexOf(text) < 0) out.push(text);
  }
  if (Array.isArray(value)) {
    for (var i = 0; i < value.length; i++) {
      if (value[i] && typeof value[i] === "object") {
        push(__hgPick(value[i], ["name", "title", "label", "value", "id"]));
      } else {
        push(value[i]);
      }
    }
  } else if (value !== undefined && value !== null) {
    var parts = String(value).split(/[,\uFF0C|\/\u3001;\u3002]+/);
    for (var j = 0; j < parts.length; j++) push(parts[j]);
  }
  return out;
}

function __hgReleaseStatus(value) {
  if (value === true) return "finished";
  if (value === false) return "ongoing";
  if (value === 1 || value === "1") return "finished";
  if (value === 0 || value === "0") return "ongoing";
  var text = __hgText(value);
  if (!text) return "";
  if (/未完结|更新至|连载|ongoing/i.test(text)) return "ongoing";
  if (/已完结|完结|全集|大结局|finished|completed/i.test(text)) return "finished";
  if (/^unknown$/i.test(text)) return "unknown";
  return "";
}

function __hgDramaFromSource(raw, fallbackId, categoryName) {
  var sourceId = __hgText(__hgPick(raw, ["id", "video_id", "videoId", "vod_id", "vodId", "sourceId", "uuid", "aid", "vid", "slug"]));
  if (!sourceId) sourceId = String(fallbackId);
  var title = __hgClean(__hgPick(raw, ["title", "name", "vod_name", "vodName", "drama_name", "dramaName"]));
  var description = __hgClean(__hgPick(raw, ["description", "desc", "intro", "introduction", "summary", "vod_content", "vod_blurb", "content"]));
  var cover = __hgText(__hgPick(raw, ["cover", "coverUrl", "cover_url", "pic", "poster", "image", "img", "thumb", "thumbnail", "vod_pic"]));
  cover = __hgResolve(cover);
  if (!cover) {
    var pics = __hgPick(raw, ["pictures", "images", "covers"]);
    if (Array.isArray(pics) && pics.length) cover = __hgResolve(__hgText(pics[0]));
  }
  var tags = __hgParseTags(__hgPick(raw, ["tags", "tag_list", "tagList", "keywords", "keyword", "vod_tag", "type_name", "typeName"]));
  var totalRaw = __hgPick(raw, ["totalEpisode", "total_episode", "episode_count", "episodeCount", "total_episodes", "totalEpisodes", "total", "episodes_count"]);
  var totalEpisode = 0;
  if (Array.isArray(raw && raw.episodes)) totalEpisode = raw.episodes.length;
  else if (Array.isArray(totalRaw)) totalEpisode = totalRaw.length;
  else if (typeof totalRaw === "number" && Number.isFinite(totalRaw)) totalEpisode = totalRaw;
  else if (typeof totalRaw === "string" && totalRaw.trim()) {
    if (/^\d+$/.test(totalRaw.trim())) totalEpisode = Number(totalRaw);
    else totalEpisode = totalRaw;
  }
  var duration = __hgText(__hgPick(raw, ["duration", "durationText", "duration_text", "length", "runtime"]));
  var score = __hgText(__hgPick(raw, ["score", "rating", "rate", "votes"]));
  var views = __hgText(__hgPick(raw, ["views", "view_count", "viewCount", "plays", "play_count", "playCount", "hits"]));
  var heat = __hgText(__hgPick(raw, ["heat", "popularity", "popular", "hot"]));
  var quality = __hgText(__hgPick(raw, ["quality", "definition", "resolution", "clear", "remarks"]));
  var remark = __hgText(__hgPick(raw, ["remark", "remarks", "note", "update_info", "updateInfo"]));
  var releaseStatus = __hgReleaseStatus(__hgPick(raw, ["releaseStatus", "release_status", "status", "is_finished", "finished"]));
  var channelName = __hgText(__hgPick(raw, ["channelName", "channel_name", "channel", "channelId"]));
  var category = __hgText(__hgPick(raw, ["category", "cate", "typeName", "type_name", "categoryName", "category_name"]));
  var chosenCategory = __hgClean(categoryName || __hgCategoryName(category) || __hgCategoryName(channelName) || category || channelName);
  var drama = {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: title,
    name: title,
    desc: description,
    intro: description,
    cover: cover,
    coverUrl: cover,
    tags: tags,
    categoryName: chosenCategory,
    totalEpisode: totalEpisode,
    episodeCount: totalEpisode
  };
  if (duration && duration !== "0") drama.duration = duration;
  if (score && score !== "0") drama.score = score;
  if (views && views !== "0") drama.views = views;
  if (heat && heat !== "0") drama.heat = heat;
  if (quality && quality !== "0") drama.quality = quality;
  if (remark) drama.remark = remark;
  if (releaseStatus) drama.releaseStatus = releaseStatus;
  return drama;
}

function __hgFindList(container) {
  if (Array.isArray(container)) return container;
  if (!container || typeof container !== "object") return [];
  var keys = ["items", "list", "videos", "results", "records", "data", "rows"];
  for (var i = 0; i < keys.length; i++) {
    var candidate = container[keys[i]];
    if (Array.isArray(candidate)) return candidate;
    if (candidate && typeof candidate === "object") {
      var nested = __hgFindList(candidate);
      if (nested.length) return nested;
    }
  }
  return [];
}

function __hgFindPagination(container) {
  if (!container || typeof container !== "object") return container || {};
  var keys = ["pagination", "pageInfo", "page_info", "pager", "meta", "page_info"];
  for (var i = 0; i < keys.length; i++) {
    var candidate = container[keys[i]];
    if (candidate && typeof candidate === "object" && !Array.isArray(candidate)) return candidate;
  }
  var pageObject = container.page;
  if (pageObject && typeof pageObject === "object" && !Array.isArray(pageObject)) return pageObject;
  var pagesObject = container.pages;
  if (pagesObject && typeof pagesObject === "object" && !Array.isArray(pagesObject)) return pagesObject;
  if (container.data && typeof container.data === "object") return __hgFindPagination(container.data);
  return container;
}

function __hgPositiveInt(value) {
  var number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.trunc(number) : 0;
}

function __hgHasMore(result, items, page, size) {
  var candidates = [result, __hgFindPagination(result)];
  var i, j;
  var keys = ["hasMore", "has_more", "hasNext", "has_next", "more"];
  for (i = 0; i < candidates.length; i++) {
    var candidate = candidates[i];
    if (!candidate || typeof candidate !== "object") continue;
    for (j = 0; j < keys.length; j++) {
      var explicit = __hgPick(candidate, [keys[j]]);
      if (explicit !== undefined) {
        if (typeof explicit === "string") return explicit !== "false" && explicit !== "0" && explicit !== "";
        return !!explicit;
      }
    }
    var next = __hgPick(candidate, ["next", "nextPage", "next_page", "nextUrl", "next_url"]);
    if (next !== undefined) {
      if (typeof next === "boolean") return next;
      if (typeof next === "string") return next.trim() !== "";
      if (typeof next === "number") return next > 0;
    }
  }
  var pageSize = __hgPositiveInt(size) || 20;
  var pagination = __hgFindPagination(result);
  for (i = 0; i < candidates.length; i++) {
    var current = candidates[i] || {};
    var pages = __hgPositiveInt(__hgPick(current, ["pages", "totalPages", "total_pages", "pageCount", "page_count", "totalPage", "total_page"]));
    if (pages > 0) return __hgPositiveInt(page) < pages;
    var total = __hgPositiveInt(__hgPick(current, ["total", "totalCount", "total_count", "count", "records", "recordsTotal", "records_total"]));
    var per = __hgPositiveInt(__hgPick(current, ["size", "pageSize", "page_size", "limit", "perPage", "per_page"])) || __hgPositiveInt(__hgPick(pagination, ["size", "pageSize", "page_size", "limit", "perPage"])) || pageSize;
    if (total > 0 && per > 0) return __hgPositiveInt(page) * per < total;
  }
  return items.length > 0 && items.length >= pageSize;
}

function __hgListPage(result, page, categoryName) {
  var items = __hgFindList(result);
  var list = [];
  var size = __hgPositiveInt(__hgPick(result, ["size", "limit", "pageSize", "page_size"])) || 20;
  var pageNo = __hgPositiveInt(page) || 1;
  for (var i = 0; i < items.length; i++) {
    var entry = items[i];
    if (!entry) continue;
    if (typeof entry === "string" || typeof entry === "number") {
      entry = { id: String(entry), title: String(entry) };
    }
    if (typeof entry !== "object") continue;
    var fallback = String((pageNo - 1) * size + i + 1);
    var drama = __hgDramaFromSource(entry, fallback, categoryName);
    if (!drama.title) drama.title = drama.name = drama.sourceId || fallback;
    list.push(drama);
  }
  return { items: list, hasMore: __hgHasMore(result, items, pageNo, size) };
}

function __hgSourceIdFromTask(task, chapter) {
  var pageUrl = chapter && chapter.pageUrl;
  if (pageUrl && String(pageUrl).indexOf("hg://") === 0) {
    var rest = String(pageUrl).slice(5);
    var slash = rest.indexOf("/");
    if (slash >= 0) {
      var sid = rest.slice(0, slash);
      var ep = rest.slice(slash + 1);
      try { sid = decodeURIComponent(sid); } catch (error) {}
      try { ep = decodeURIComponent(ep); } catch (error) {}
      return { sourceId: sid, episode: ep };
    }
  }
  var dramaId = task && task.dramaId !== undefined && task.dramaId !== null ? String(task.dramaId) : "";
  var modulePrefix = String(host.source || "") + ":";
  if (dramaId && dramaId.indexOf(modulePrefix) === 0) {
    return { sourceId: dramaId.slice(modulePrefix.length), episode: "" };
  }
  if (dramaId.indexOf(":") >= 0) {
    return { sourceId: dramaId.slice(dramaId.lastIndexOf(":") + 1), episode: "" };
  }
  return { sourceId: "", episode: "" };
}

function __hgEpisodeText(chapter) {
  if (!chapter || typeof chapter !== "object") return "";
  var current = chapter.currentEpisode;
  if (current !== undefined && current !== null && current !== "") {
    if (typeof current === "object") current = __hgPick(current, ["episode", "ep", "number", "id", "value"]);
    if (current !== undefined && current !== null && current !== "") return String(current);
  }
  var pageUrl = chapter.pageUrl;
  if (pageUrl && String(pageUrl).indexOf("hg://") === 0) {
    var rest = String(pageUrl).slice(5);
    var slash = rest.indexOf("/");
    if (slash >= 0) {
      var ep = rest.slice(slash + 1);
      try { ep = decodeURIComponent(ep); } catch (error) {}
      return ep;
    }
  }
  return "";
}

function __hgHeaderValue(headers, names) {
  if (!headers || typeof headers !== "object") return "";
  for (var i = 0; i < names.length; i++) {
    var target = String(names[i]).toLowerCase();
    for (var key in headers) {
      if (!Object.prototype.hasOwnProperty.call(headers, key)) continue;
      if (String(key).toLowerCase() === target) {
        var value = headers[key];
        if (Array.isArray(value)) return value.length ? String(value[0]) : "";
        if (value !== undefined && value !== null) return String(value);
      }
    }
  }
  return "";
}

function __hgHeaderObject(raw) {
  if (!raw || typeof raw !== "object") return {};
  var out = {};
  if (Array.isArray(raw)) {
    for (var i = 0; i < raw.length; i++) {
      if (raw[i] && raw[i].name) out[String(raw[i].name)] = raw[i].value !== undefined ? raw[i].value : raw[i].values;
    }
    return out;
  }
  for (var key in raw) {
    if (Object.prototype.hasOwnProperty.call(raw, key) && raw[key] !== undefined) out[key] = raw[key];
  }
  return out;
}

function __hgQualityNumber(value) {
  if (value === undefined || value === null) return 0;
  if (typeof value === "number" && Number.isFinite(value)) return Math.trunc(value);
  var text = String(value);
  var match = text.match(/(\d{3,4})/);
  if (match) return Number(match[1]);
  var number = Number(text);
  return Number.isFinite(number) ? Math.trunc(number) : 0;
}

function __hgUrlFromEntry(entry) {
  if (!entry) return "";
  if (typeof entry === "string") return entry;
  if (typeof entry !== "object") return "";
  return __hgText(__hgPick(entry, ["url", "playUrl", "play_url", "playURL", "src", "link", "video_url", "videoUrl", "hls", "m3u8", "stream", "value"]));
}

function __hgCollectEntries(container, out) {
  if (!container) return;
  if (Array.isArray(container)) {
    for (var i = 0; i < container.length; i++) __hgCollectEntries(container[i], out);
    return;
  }
  if (typeof container === "string") {
    var url = container.trim();
    if (url) out.push({ url: url, quality: __hgQualityNumber(container), label: "" });
    return;
  }
  if (typeof container !== "object") return;
  var direct = __hgUrlFromEntry(container);
  if (direct) {
    out.push({ url: direct, quality: __hgQualityNumber(__hgPick(container, ["quality", "height", "resolution", "label", "name", "id"])), label: __hgText(__hgPick(container, ["label", "name", "title", "id"])) });
    return;
  }
  for (var key in container) {
    if (!Object.prototype.hasOwnProperty.call(container, key)) continue;
    var value = container[key];
    if (value === undefined || value === null) continue;
    var entries = [];
    __hgCollectEntries(value, entries);
    for (var j = 0; j < entries.length; j++) {
      var entry = entries[j];
      if (!entry.label && key !== "main" && key !== "default") entry.label = key;
      if (!entry.quality) entry.quality = __hgQualityNumber(key);
      out.push(entry);
    }
  }
}

function __hgChosenDecrypt(decrypt) {
  if (decrypt === undefined || decrypt === null) return "";
  if (typeof decrypt === "string") return decrypt;
  var rules = Array.isArray(decrypt) ? decrypt : [decrypt];
  for (var i = 0; i < rules.length; i++) {
    var rule = rules[i];
    if (!rule) continue;
    if (typeof rule === "string") return rule;
    if (typeof rule !== "object") continue;
    var kind = String(__hgPick(rule, ["kind", "type", "name", "method"]) || "").toLowerCase();
    if (kind && kind.indexOf("hls") < 0 && kind.indexOf("key") < 0 && kind.indexOf("aes") < 0) continue;
    var key = __hgText(__hgPick(rule, ["key", "value", "data", "secret"]));
    if (!key) continue;
    var encoding = String(__hgPick(rule, ["encoding", "keyEncoding", "key_encoding", "format"]) || "").toLowerCase();
    return __hgKeyToBase64(key, encoding);
  }
  return "";
}

function __hgKeyToBase64(key, encoding) {
  var text = String(key || "").trim();
  if (!text) return "";
  if (text.indexOf("base64:") === 0) return __hgBytesToB64(__hgB64ToBytes(text.slice(7)));
  if (encoding === "hex") {
    var hex = text.replace(/^0x/i, "").replace(/\s+/g, "");
    try { return __hgBytesToB64(__hgRawHost.hexDecode(hex)); } catch (error) { return ""; }
  }
  if (encoding === "base64" || encoding === "b64" || encoding === "base64url") {
    return __hgBytesToB64(__hgB64ToBytes(text));
  }
  var compact = text.replace(/\s+/g, "");
  if (/^[0-9a-fA-F]+$/.test(compact) && compact.length % 2 === 0 && (compact.length === 32 || compact.length === 48 || compact.length === 64)) {
    try { return __hgBytesToB64(__hgRawHost.hexDecode(compact)); } catch (error) { return ""; }
  }
  return __hgBytesToB64(__hgB64ToBytes(text));
}

function __hgResolvePlaylist(playlist, baseUrl) {
  if (!playlist || typeof playlist !== "string") return "";
  if (!baseUrl) return playlist;
  var lines = playlist.split(/\r?\n/);
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i];
    var trimmed = line.trim();
    if (!trimmed) continue;
    if (trimmed.charAt(0) !== "#") {
      lines[i] = __hgResolveUrl(baseUrl, trimmed);
    } else {
      lines[i] = line.replace(/URI="([^"]+)"/g, function (match, uri) {
        if (/^[a-z][a-z0-9+.-]*:/i.test(uri)) return match;
        return 'URI="' + __hgResolveUrl(baseUrl, uri) + '"';
      });
    }
  }
  return lines.join("\n");
}

function __hgAuthToken() {
  var token = "";
  try { token = host.auth && typeof host.auth.token === "string" ? host.auth.token : ""; } catch (error) {}
  if (!token && host.auth && typeof host.auth.getToken === "function") {
    try { token = host.auth.getToken() || ""; } catch (error) {}
  }
  return token;
}

function __hgBuildCredentials(headers, referer, cookie, userAgent, origin) {
  var credentials = {};
  if (cookie) credentials.cookie = cookie;
  if (origin) credentials.origin = origin;
  if (referer) credentials.referer = referer;
  if (userAgent) credentials.userAgent = userAgent;
  return Object.keys(credentials).length ? credentials : undefined;
}

function __hgResolveMedia(task) {
  task = task || {};
  var chapter = task.chapter || {};
  var parsed = __hgSourceIdFromTask(task, chapter);
  var sourceId = parsed.sourceId;
  var episode = __hgEpisodeText(chapter) || parsed.episode;
  if (!sourceId) throw new Error("无法确定视频 ID");
  if (!episode) episode = "1";
  var input = {
    id: sourceId,
    video_id: sourceId,
    videoId: sourceId,
    sourceId: sourceId,
    ep: episode,
    episode: episode,
    episodeNumber: episode,
    currentEpisode: episode
  };
  var result = __hgAwait(__hgInvoke("playback", input));
  if (result === undefined || result === null) throw new Error("未获取到播放地址");
  if (typeof result === "string") result = { url: result };
  if (typeof result !== "object") throw new Error("播放结果无效");
  if (!__hgPick(result, ["video_url", "url", "playUrl", "play_url", "streams", "lines", "qualities", "playlist"]) && result.data && typeof result.data === "object") {
    result = result.data;
  }
  if (!__hgPick(result, ["video_url", "url", "playUrl", "play_url", "streams", "lines", "qualities", "playlist"]) && result.playback && typeof result.playback === "object") {
    result = result.playback;
  }

  var headersRaw = __hgHeaderObject(__hgPick(result, ["headers", "http_headers", "httpHeaders", "header"]));
  var referer = __hgText(__hgPick(result, ["referer", "referrer", "refererUrl"])) || __hgHeaderValue(headersRaw, ["referer", "referrer"]);
  var userAgent = __hgHeaderValue(headersRaw, ["user-agent", "useragent"]);
  var cookie = __hgHeaderValue(headersRaw, ["cookie"]);
  var origin = __hgHeaderValue(headersRaw, ["origin"]);
  if (!referer) referer = __hgInfo.baseUrl || "";
  var credentials = (cookie || userAgent || origin) ? __hgBuildCredentials(headersRaw, referer, cookie, userAgent, origin) : undefined;

  var url = __hgText(__hgPick(result, ["video_url", "videoUrl", "url", "playUrl", "play_url", "playURL", "hls", "m3u8", "m3u8_url", "videoUrlHls"]));
  if (!url) url = __hgText(__hgPick(result, ["src", "source", "link", "file"]));
  var inlinePlaylist = "";
  var playlistValue = __hgPick(result, ["playlist", "m3u8_text", "m3u8Text", "m3u8Content"]);
  if (typeof playlistValue === "string") {
    if (playlistValue.indexOf("#EXTM3U") >= 0 || playlistValue.indexOf("#EXTINF") >= 0) inlinePlaylist = playlistValue;
    else if (!url) url = playlistValue;
  }
  var playlistBaseUrl = __hgText(__hgPick(result, ["playlistBaseUrl", "playlist_base_url", "baseUrl", "base_url", "urlBase"]));
  if (!playlistBaseUrl) playlistBaseUrl = referer || __hgInfo.baseUrl || "";
  if (inlinePlaylist) inlinePlaylist = __hgResolvePlaylist(inlinePlaylist, playlistBaseUrl);

  var entries = [];
  __hgCollectEntries(__hgPick(result, ["streams", "lines", "qualities", "quality_list", "qualityList", "sources", "urls", "playUrls", "play_urls", "stream"]), entries);
  if (!url && entries.length) url = entries[0].url;
  if (!url && result.playlist && typeof result.playlist === "string") url = result.playlist;

  var decrypted = __hgChosenDecrypt(__hgPick(result, ["decrypt", "decrypts", "hlsKey", "hls_key", "key", "keyHex"]));
  if (!decrypted && result.decrypt && typeof result.decrypt === "object" && !Array.isArray(result.decrypt)) {
    var decryptKey = __hgText(__hgPick(result.decrypt, ["key", "value"]));
    if (decryptKey) decrypted = __hgKeyToBase64(decryptKey, String(__hgPick(result.decrypt, ["encoding", "keyEncoding"]) || ""));
  }
  if (decrypted && inlinePlaylist.indexOf("hg-inline://") >= 0) {
    inlinePlaylist = inlinePlaylist.replace(/URI="hg-inline:\/\/[^"]*"/g, 'URI="data:application/octet-stream;base64,' + decrypted + '"');
  }

  var quality = __hgQualityNumber(__hgPick(result, ["quality", "height", "resolution", "definition"]));
  if (!quality && entries.length) quality = entries[0].quality;
  var durationMs = 0;
  try {
    var durationValue = __hgPick(result, ["durationMs", "duration_ms", "duration"] );
    if (typeof durationValue === "number" && Number.isFinite(durationValue)) {
      durationMs = durationValue > 1000 ? Math.round(durationValue) : Math.round(durationValue * 1000);
    } else if (typeof durationValue === "string" && durationValue.trim()) {
      var text = durationValue.trim();
      var clock = text.match(/^(\d+):(\d+)(?::(\d+))?$/);
      if (clock) {
        var seconds = clock[3] !== undefined
          ? Number(clock[1]) * 3600 + Number(clock[2]) * 60 + Number(clock[3])
          : Number(clock[1]) * 60 + Number(clock[2]);
        durationMs = seconds * 1000;
      } else {
        var numeric = Number(text);
        if (Number.isFinite(numeric)) durationMs = numeric > 1000 ? Math.round(numeric) : Math.round(numeric * 1000);
      }
    }
  } catch (error) { durationMs = 0; }

  var variants = [];
  var seen = {};
  if (url) seen[url] = true;
  for (var i = 0; i < entries.length; i++) {
    var entry = entries[i];
    if (!entry || !entry.url || seen[entry.url]) continue;
    seen[entry.url] = true;
    var variant = {
      url: __hgResolve(entry.url),
      quality: entry.quality || 0,
      referer: referer
    };
    if (credentials) variant.credentials = credentials;
    if (decrypted) variant.hlsKey = decrypted;
    variants.push(variant);
  }

  var resolvedUrl = url ? __hgResolve(url) : "";
  if (!resolvedUrl && inlinePlaylist) resolvedUrl = playlistBaseUrl;
  if (!resolvedUrl) throw new Error("未获取到有效播放地址");

  var media = {
    url: resolvedUrl,
    referer: referer,
    quality: quality,
    durationMs: durationMs,
    variants: variants
  };
  if (inlinePlaylist) media.playlist = inlinePlaylist;
  if (decrypted) media.hlsKey = decrypted;
  if (credentials) media.credentials = credentials;
  return media;
}

function __hgCatalogPage(page, category) {
  page = __hgPositiveInt(page) || 1;
  var categoryId = String(category === undefined || category === null ? "" : category);
  if (!__hgCategoryExists(categoryId)) throw new Error("未知分类");
  var list = __hgCategories(false);
  var categoryName = __hgCategoryName(categoryId);
  if (!categoryId && list.length) categoryId = list[0].id;
  if (!categoryName) categoryName = __hgCategoryName(categoryId) || (list.length ? list[0].name : "");
  var input = {
    page: page,
    size: 20,
    cate: categoryId,
    category: categoryId,
    categoryId: categoryId,
    channel: categoryId,
    channelId: categoryId,
    sort: "",
    order: ""
  };
  var result;
  var categoryFn = __hgSourceFunction("category");
  var homeFn = __hgSourceFunction("home");
  if (categoryId && categoryFn) result = __hgAwait(__hgInvoke("category", input));
  else if (homeFn) result = __hgAwait(__hgInvoke("home", input));
  else if (categoryFn) result = __hgAwait(__hgInvoke("category", input));
  else result = null;
  if (result === undefined || result === null) result = { items: [] };
  return __hgListPage(result, page, categoryName);
}

function __hgSearch(page, query, category) {
  page = __hgPositiveInt(page) || 1;
  var keyword = query === undefined || query === null ? "" : String(query).trim();
  if (!keyword) return { items: [], hasMore: false };
  var categoryId = category === undefined || category === null ? "" : String(category);
  if (categoryId && !__hgCategoryExists(categoryId)) throw new Error("未知分类");
  var categoryName = __hgCategoryName(categoryId);
  var fn = __hgSourceFunction("search");
  if (!fn) return { items: [], hasMore: false };
  var input = {
    page: page,
    size: 20,
    q: keyword,
    keyword: keyword,
    query: keyword,
    search: keyword,
    cate: categoryId,
    category: categoryId,
    categoryId: categoryId,
    channel: categoryId,
    channelId: categoryId,
    sort: "",
    order: ""
  };
  var result = __hgAwait(fn.call(__hgSource, input, host));
  if (result === undefined || result === null) result = { items: [] };
  return __hgListPage(result, page, categoryName);
}

function __hgDetail(sourceId) {
  var sid = sourceId === undefined || sourceId === null ? "" : String(sourceId).trim();
  if (!sid) throw new Error("缺少剧集 ID");
  var fn = __hgSourceFunction("detail");
  if (!fn) throw new Error("当前模块不支持详情");
  var input = {
    id: sid,
    video_id: sid,
    videoId: sid,
    sourceId: sid,
    detailId: sid,
    url: "hg://" + encodeURIComponent(sid)
  };
  var result = __hgAwait(fn.call(__hgSource, input, host));
  if (result && typeof result === "object" && !Array.isArray(result)) {
    if (result.detail && typeof result.detail === "object" && !Array.isArray(result.detail) && !__hgPick(result, ["title", "name", "episodes", "episode_list", "episodeList"])) result = result.detail;
    if (result.data && typeof result.data === "object" && !Array.isArray(result.data) && !__hgPick(result, ["title", "name", "episodes", "episode_list", "episodeList"])) result = result.data;
  }
  if (!result || typeof result !== "object") throw new Error("未获取到详情");
  var raw = result;
  var categoryName = __hgClean(__hgPick(raw, ["categoryName", "category_name", "channelName", "channel_name"]));
  var rawCategory = __hgText(__hgPick(raw, ["category", "channel", "cate", "channelId", "categoryId"]));
  var channelLabel = __hgCategoryName(rawCategory) || __hgCategoryName(__hgText(__hgPick(raw, ["channelId", "categoryId"])));
  if (!categoryName) categoryName = channelLabel || __hgClean(__hgPick(raw, ["category", "channel", "typeName", "type_name"]));
  var episodes = __hgPick(raw, ["episodes", "episode_list", "episodeList", "playlist", "videos", "list", "items"]);
  if (episodes && !Array.isArray(episodes) && typeof episodes === "object") {
    var keys = Object.keys(episodes);
    var mapped = [];
    for (var j = 0; j < keys.length; j++) {
      var value = episodes[keys[j]];
      if (value && typeof value === "object") mapped.push(value);
      else mapped.push({ ep_num: keys[j], title: __hgText(value) });
    }
    episodes = mapped;
  }
  if (!Array.isArray(episodes)) episodes = [];
  var chapters = [];
  var usedIds = {};
  for (var i = 0; i < episodes.length; i++) {
    var episode = episodes[i];
    if (!episode) continue;
    if (typeof episode === "string" || typeof episode === "number") episode = { ep_num: episode, title: String(episode) };
    if (typeof episode !== "object") continue;
    var episodeRaw = __hgPick(episode, ["ep_num", "episode_number", "episodeNumber", "episode", "number", "num", "ep", "index", "order", "chapter"]);
    var episodeKey;
    if (episodeRaw === undefined || episodeRaw === null || episodeRaw === "") episodeKey = String(i + 1);
    else episodeKey = String(episodeRaw);
    var episodeValue = episodeKey;
    if (/^\d+$/.test(episodeKey) && Number(episodeKey) <= 9007199254740991) episodeValue = Number(episodeKey);
    var chapterId = episodeKey;
    if (Object.prototype.hasOwnProperty.call(usedIds, chapterId)) chapterId = episodeKey + "#" + (i + 1);
    usedIds[chapterId] = true;
    var episodeTitle = __hgClean(__hgPick(episode, ["title", "name", "label", "episode_title", "episodeTitle"]));
    if (!episodeTitle) episodeTitle = "第" + episodeValue + "集";
    var chapter = {
      id: host.chapterId(sid, chapterId),
      source: host.source,
      title: episodeTitle,
      currentEpisode: episodeValue,
      pageUrl: "hg://" + encodeURIComponent(sid) + "/" + encodeURIComponent(episodeKey)
    };
    chapters.push(chapter);
  }
  var totalRaw = __hgPick(raw, ["totalEpisode", "total_episode", "episode_count", "episodeCount", "total_episodes", "totalEpisodes", "episode_total", "total"]);
  if (!chapters.length) {
    var total = 0;
    if (typeof totalRaw === "number" && Number.isFinite(totalRaw)) total = totalRaw;
    else if (typeof totalRaw === "string" && /^\d+$/.test(totalRaw.trim())) total = Number(totalRaw.trim());
    if (total > 0) {
      for (var k = 1; k <= total; k++) {
        chapters.push({
          id: host.chapterId(sid, String(k)),
          source: host.source,
          title: "第" + k + "集",
          currentEpisode: k,
          pageUrl: "hg://" + encodeURIComponent(sid) + "/" + encodeURIComponent(String(k))
        });
      }
    }
  }
  var drama = __hgDramaFromSource(raw, sid, categoryName);
  drama.sourceId = sid;
  drama.id = host.dramaId(sid);
  drama.source = host.source;
  if (!drama.totalEpisode && chapters.length) {
    drama.totalEpisode = chapters.length;
    drama.episodeCount = chapters.length;
  }
  return { drama: drama, chapters: chapters };
}

var __hgExports = {
  validCategory: function (category) {
    return category === "" || category === undefined || category === null || __hgCategoryExists(category);
  },
  categories: function (force) {
    return __hgCategories(!!force);
  },
  catalogPage: __hgCatalogPage,
  search: __hgSearch,
  detail: __hgDetail,
  resolveMedia: __hgResolveMedia
};
if (Array.isArray(__hgImageRules) && __hgImageRules.length) {
  __hgExports.coverDecrypt = function (address) {
    if (__hgImageRules.length === 1) return __hgImageRules[0];
    return __hgImageRules.slice();
  };
}
module.exports = __hgExports;
})(module, exports, host);