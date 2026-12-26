(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "netflixgc";
var __hgInfo = {
  "name": "奈飞工厂",
  "origins": [
    "https://netflixgc.tv",
    "https://netflixgc.org",
    "https://netflixgc.net",
    "https://netflixgc.cc",
    "https://netflixgc.me",
    "https://*.nfgc.net",
    "https://*.wsyzym3u8.com",
    "https://*.ffzy-ting.com",
    "https://*.ffzy-plays.com",
    "https://*.ffzy-online1.com",
    "https://*.ffzy-online3.com",
    "https://*.ffzy-online6.com",
    "https://*.ffzy-play10.com",
    "https://*.fengbao8.com",
    "https://*.fengbao14.com",
    "https://*.rrcdnbf3.com",
    "https://*.rrcdnbf6.com",
    "https://*.bfllvip.com",
    "https://*.dytt-tvs.com",
    "https://*.dytt-see.com",
    "https://*.dytt-cine.com",
    "https://*.dytt-cinema.com",
    "https://*.dytt-movies.com",
    "https://*.dytt-music.com",
    "https://*.phimgood.com",
    "https://*.cdnlz22.com",
    "https://*.cdnlz29.com",
    "https://*.lzcdn27.com",
    "https://*.lzcdn31.com",
    "https://*.lzfile26.com",
    "https://*.yzzy29-play.com",
    "https://*.yzzy31-play.com",
    "https://*.yzzy5-play.com",
    "https://*.yzzyvip-29.com",
    "https://*.samtory.cn",
    "https://*.ksdiy.cn"
  ],
  "mediaOrigins": [
    "https://netflixgc.tv",
    "https://netflixgc.org",
    "https://netflixgc.net",
    "https://netflixgc.cc",
    "https://netflixgc.me",
    "https://*.wsyzy.org",
    "https://*.bfp261211.com",
    "https://*.feifeiacc.vip",
    "https://*.ffeiimg.com",
    "https://*.baidu.com",
    "https://*.qpic.cn",
    "https://*.gtimg.com",
    "https://*.subaibaiys.com",
    "https://*.itc.cn",
    "https://*.bfzypic.com",
    "https://*.doubanio.com",
    "https://kuaizi.cc",
    "https://*.yinghuazy.xyz",
    "https://*.qwapp.top",
    "https://*.yzzyimg.online",
    "https://*.wsyzym3u8.com",
    "https://*.wsyzyts.vip",
    "https://*.xhscdn.com",
    "https://*.samtory.cn",
    "https://*.nbyjson.top",
    "https://play1.nbyjson.top:889",
    "https://play2.nbyjson.top:889",
    "https://play3.nbyjson.top:889",
    "https://play4.nbyjson.top:889",
    "https://*.ksdiy.cn",
    "https://*.ffzy-ting.com",
    "https://*.ffzy-plays.com",
    "https://*.ffzy-online1.com",
    "https://*.ffzy-online3.com",
    "https://*.ffzy-online6.com",
    "https://*.ffzy-play10.com",
    "https://*.fengbao8.com",
    "https://*.fengbao14.com",
    "https://*.rrcdnbf3.com",
    "https://*.rrcdnbf6.com",
    "https://*.bfllvip.com",
    "https://*.dytt-tvs.com",
    "https://*.dytt-see.com",
    "https://*.dytt-cine.com",
    "https://*.dytt-cinema.com",
    "https://*.dytt-movies.com",
    "https://*.dytt-music.com",
    "https://*.phimgood.com",
    "https://*.cdnlz22.com",
    "https://*.cdnlz29.com",
    "https://*.lzcdn27.com",
    "https://*.lzcdn31.com",
    "https://*.lzfile26.com",
    "https://*.yzzy29-play.com",
    "https://*.yzzy31-play.com",
    "https://*.yzzy5-play.com",
    "https://*.yzzyvip-29.com"
  ],
  "publishOrigins": [],
  "baseUrl": "https://netflixgc.tv",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "direct"
};
var __hgChannels = [
  {
    "id": "featured",
    "label": "精选"
  },
  {
    "id": "1",
    "label": "电影"
  },
  {
    "id": "2",
    "label": "连续剧"
  },
  {
    "id": "3",
    "label": "漫剧"
  },
  {
    "id": "23",
    "label": "综艺"
  },
  {
    "id": "24",
    "label": "纪录片"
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

var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36",
  MPLAYER_ORIGIN = "https://mplayer.nfgc.net",
  CHANNELS = [{
    id: "featured",
    name: "精选"
  }, {
    id: "1",
    name: "电影"
  }, {
    id: "2",
    name: "连续剧"
  }, {
    id: "3",
    name: "漫剧"
  }, {
    id: "23",
    name: "综艺"
  }, {
    id: "24",
    name: "纪录片"
  }],
  HOME_SECTIONS = [{
    key: "hot",
    match: "热播榜",
    flags: {
      is_hot: !0
    }
  }, {
    key: "search_hot",
    match: "热搜榜",
    flags: {
      is_hot: !0
    }
  }, {
    key: "classic",
    match: "经典榜",
    flags: null
  }, {
    key: "hidden_gem",
    match: "冷门佳作榜",
    flags: null
  }, {
    key: "new_drama",
    match: "近期开播新剧",
    flags: {
      new_at: 1
    }
  }, {
    key: "hot_movie",
    match: "最新热播电影",
    flags: {
      is_hot: !0,
      new_at: 1
    }
  }, {
    key: "new_anime",
    match: "热播新番",
    flags: {
      is_hot: !0,
      new_at: 1
    }
  }, {
    key: "must_watch",
    match: "2025必看好片",
    flags: null
  }, {
    key: "dark_thriller",
    match: "怪力乱神",
    flags: null
  }, {
    key: "variety",
    match: "综艺节目",
    flags: null
  }, {
    key: "doc",
    match: "臻选纪录片",
    flags: null
  }, {
    key: "guess",
    match: "猜你喜欢",
    flags: null
  }],
  TAG_GROUPS = [{
    id: 1,
    name: "电影题材",
    sort: 1,
    tags: [{
      id: 101,
      name: "动作",
      slug: "动作",
      video_count: 5200
    }, {
      id: 102,
      name: "喜剧",
      slug: "喜剧",
      video_count: 13400
    }, {
      id: 103,
      name: "爱情",
      slug: "爱情",
      video_count: 7800
    }, {
      id: 104,
      name: "科幻",
      slug: "科幻",
      video_count: 4100
    }, {
      id: 105,
      name: "恐怖",
      slug: "恐怖",
      video_count: 3900
    }, {
      id: 106,
      name: "剧情",
      slug: "剧情",
      video_count: 18500
    }, {
      id: 107,
      name: "犯罪",
      slug: "犯罪",
      video_count: 4600
    }, {
      id: 108,
      name: "奇幻",
      slug: "奇幻",
      video_count: 3500
    }, {
      id: 109,
      name: "悬疑",
      slug: "悬疑",
      video_count: 4200
    }, {
      id: 110,
      name: "惊悚",
      slug: "惊悚",
      video_count: 4400
    }, {
      id: 111,
      name: "冒险",
      slug: "冒险",
      video_count: 3100
    }, {
      id: 112,
      name: "战争",
      slug: "战争",
      video_count: 1800
    }]
  }, {
    id: 2,
    name: "剧集题材",
    sort: 2,
    tags: [{
      id: 201,
      name: "古装",
      slug: "古装",
      video_count: 2400
    }, {
      id: 202,
      name: "家庭",
      slug: "家庭",
      video_count: 2900
    }, {
      id: 203,
      name: "历史",
      slug: "历史",
      video_count: 1900
    }, {
      id: 204,
      name: "青春偶像",
      slug: "青春偶像",
      video_count: 1200
    }, {
      id: 205,
      name: "经典",
      slug: "经典",
      video_count: 900
    }, {
      id: 206,
      name: "情景",
      slug: "情景",
      video_count: 600
    }]
  }, {
    id: 3,
    name: "漫剧题材",
    sort: 3,
    tags: [{
      id: 301,
      name: "热血",
      slug: "热血",
      video_count: 1800
    }, {
      id: 302,
      name: "搞笑",
      slug: "搞笑",
      video_count: 2200
    }, {
      id: 303,
      name: "战斗",
      slug: "战斗",
      video_count: 1500
    }, {
      id: 304,
      name: "日常",
      slug: "日常",
      video_count: 1300
    }, {
      id: 305,
      name: "恋爱",
      slug: "恋爱",
      video_count: 1400
    }, {
      id: 306,
      name: "校园",
      slug: "校园",
      video_count: 1200
    }, {
      id: 307,
      name: "推理",
      slug: "推理",
      video_count: 800
    }, {
      id: 308,
      name: "机战",
      slug: "机战",
      video_count: 600
    }]
  }, {
    id: 4,
    name: "综艺与纪录",
    sort: 4,
    tags: [{
      id: 401,
      name: "NETFLIX",
      slug: "NETFLIX",
      video_count: 1200
    }, {
      id: 402,
      name: "真人秀",
      slug: "真人秀",
      video_count: 1600
    }, {
      id: 403,
      name: "脱口秀",
      slug: "脱口秀",
      video_count: 900
    }, {
      id: 404,
      name: "音乐",
      slug: "音乐",
      video_count: 1100
    }, {
      id: 405,
      name: "纪录片",
      slug: "纪录片",
      video_count: 2800
    }, {
      id: 406,
      name: "自然",
      slug: "自然",
      video_count: 750
    }, {
      id: 407,
      name: "探索",
      slug: "探索",
      video_count: 850
    }, {
      id: 408,
      name: "人物",
      slug: "人物",
      video_count: 950
    }, {
      id: 409,
      name: "科技",
      slug: "科技",
      video_count: 500
    }, {
      id: 410,
      name: "文化",
      slug: "文化",
      video_count: 650
    }]
  }],
  HOT_TAGS = [{
    name: "NETFLIX",
    slug: "NETFLIX"
  }, {
    name: "动作",
    slug: "动作"
  }, {
    name: "科幻",
    slug: "科幻"
  }, {
    name: "喜剧",
    slug: "喜剧"
  }, {
    name: "悬疑",
    slug: "悬疑"
  }, {
    name: "犯罪",
    slug: "犯罪"
  }, {
    name: "恐怖",
    slug: "恐怖"
  }, {
    name: "剧情",
    slug: "剧情"
  }, {
    name: "爱情",
    slug: "爱情"
  }, {
    name: "奇幻",
    slug: "奇幻"
  }, {
    name: "热血",
    slug: "热血"
  }, {
    name: "古装",
    slug: "古装"
  }, {
    name: "真人秀",
    slug: "真人秀"
  }, {
    name: "纪录片",
    slug: "纪录片"
  }];
function getBaseUrl() {
  var t = host.info && Array.isArray(host.info.origins) && host.info.origins[0] || "https://netflixgc.tv";
  return String(host.info && host.info.baseUrl || t).replace(/\/+$/, "");
}
function absHttpsUrl(t) {
  var e = String(t || "").trim();
  return e ? 0 === e.indexOf("data:") || 0 === e.indexOf("javascript:") ? "" : 0 === e.indexOf("//") ? "https:" + e : "/" === e.charAt(0) ? getBaseUrl() + e : e.replace(/^http:\/\//i, "https://") : "";
}
function normalizeCover(t) {
  var e = String(t || "").trim();
  if (!e || 0 === e.indexOf("data:") || -1 !== e.indexOf("/placeholder/")) return "";
  var r = e.toLowerCase().indexOf("image.baidu.com/search/down?url=");
  if (-1 !== r) {
    var i = e.slice(r + 32),
      a = i.indexOf("&");
    if (-1 !== a && (i = i.slice(0, a)), -1 !== i.indexOf("%3A") || -1 !== i.indexOf("%3a")) try {
      i = decodeURIComponent(i);
    } catch (t) {}
    var n = absHttpsUrl(i);
    if (/^https:\/\//i.test(n)) return n;
  }
  return absHttpsUrl(e);
}
function toInt(t, e) {
  var r = parseInt(t, 10);
  return isNaN(r) ? e || 0 : r;
}
function toFloat(t) {
  var e = parseFloat(t);
  return isNaN(e) ? 0 : e;
}
function makeUserError(t) {
  var e = new Error(String(t));
  return e.code = "APP_ERROR", e;
}
function decodeHtmlEntities(t) {
  var e = String(t || "");
  return -1 === e.indexOf("&") ? e : e = (e = e.replace(/&quot;/g, '"').replace(/&#34;/g, '"').replace(/&apos;/g, "'").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&ndash;/g, "-").replace(/&mdash;/g, "—").replace(/&amp;/g, "&")).replace(/&#(\d+);/g, function (t, e) {
    var r = parseInt(e, 10);
    return !isNaN(r) && r > 0 && r < 1114111 ? String.fromCharCode(r) : "";
  });
}
function stripTags(t) {
  return decodeHtmlEntities(String(t || "").replace(/<[^>]+>/g, " ")).replace(/[\u3000\s]+/g, " ").trim();
}
function inferEpisodeCount(t) {
  var e = String(t || ""),
    r = e.match(/(?:更新至|更至|全|共)\s*第?\s*(\d+)\s*[集期话]/);
  return r || (r = e.match(/第\s*(\d+)\s*[集期话]/)) ? Math.max(1, toInt(r[1], 1)) : 1;
}
function inferIsFinished(t) {
  var e = String(t || "").trim();
  return !e || !/更新|连载|预告|抢先/.test(e) && (/完结|已完|全\d+|HD|BD|TC|正片|超清|蓝光|中字|国语|粤语/i.test(e), !0);
}
function parseVodIdFromHref(t) {
  var e = String(t || "").match(/\/vod(?:detail|play)\/(\d+)/);
  if (!e) return 0;
  var r = Number(e[1]);
  return Number.isSafeInteger(r) && r > 0 ? r : 0;
}
function fetchHtmlAsync(t, e) {
  var r = /^https?:\/\//i.test(t) ? t : getBaseUrl() + t;
  return host.fetchAsync({
    url: r,
    method: "GET",
    timeoutMs: 12e3,
    headers: {
      "User-Agent": UA,
      Accept: "text/html,application/xhtml+xml,*/*;q=0.8",
      Referer: e || getBaseUrl() + "/"
    }
  }).then(function (t) {
    if (404 === t.status) return {
      status: 404,
      text: String(t.text || "")
    };
    if (!t.ok) throw new Error("HTTP " + t.status);
    return {
      status: t.status,
      text: String(t.text || "")
    };
  });
}
function mapSortBy(t) {
  var e = String(t || "").toLowerCase();
  return "hits" === e || "hot" === e ? "hits" : "score" === e || "rating" === e ? "score" : "time";
}
function fetchVodApi(t) {
  for (var e = [], r = ["type", "class", "area", "lang", "version", "state", "letter", "page", "time", "by"], i = 0; i < r.length; i++) {
    var a = r[i],
      n = void 0 === t[a] || null === t[a] ? "" : String(t[a]);
    e.push(a + "=" + encodeURIComponent(n));
  }
  return host.fetchAsync({
    url: getBaseUrl() + "/index.php/ds_api/vod",
    method: "POST",
    timeoutMs: 12e3,
    headers: {
      "User-Agent": UA,
      Accept: "application/json, text/javascript, */*; q=0.01",
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      "X-Requested-With": "XMLHttpRequest",
      Referer: getBaseUrl() + "/"
    },
    body: e.join("&")
  }).then(function (e) {
    if (!e.ok) throw new Error("HTTP " + e.status);
    var r;
    try {
      r = JSON.parse(String(e.text || "{}"));
    } catch (t) {
      throw new Error("上游列表接口返回非有效 JSON");
    }
    if (r && 2 === Number(r.code)) return {
      code: 1,
      page: toInt(t.page, 1),
      pagecount: 0,
      limit: 40,
      total: 0,
      list: []
    };
    if (!r || 1 !== Number(r.code)) throw makeUserError(r && r.msg || "获取影片列表失败");
    return r;
  });
}
function mapApiCard(t) {
  var e = Number(t && t.vod_id);
  if (!Number.isSafeInteger(e) || e <= 0) return null;
  var r = decodeHtmlEntities(String(t.vod_name || e)).trim() || String(e),
    i = normalizeCover(t.vod_pic || t.vod_pic_thumb),
    a = stripTags(t.vod_remarks || ""),
    n = stripTags(t.vod_tag || ""),
    s = [];
  n && s.push(n), a && -1 === s.indexOf(a) && s.push(a);
  var o = inferEpisodeCount(a),
    l = toFloat(t.vod_douban_score) || toFloat(t.vod_score) || 0;
  return {
    id: e,
    title: r,
    cover: i,
    description: stripTags(t.vod_blurb || ""),
    tags: s.slice(0, 6),
    score: l,
    episode_count: o,
    total_episodes: o,
    hot: toInt(t.vod_hits, 0),
    like_count: 0,
    collect_count: 0,
    comment_count: 0,
    is_finished: inferIsFinished(a),
    is_original: /netflix/i.test(n) ? 1 : 0
  };
}
function buildApiPage(t, e) {
  var r = Array.isArray(t.list) ? t.list : [],
    i = toInt(t.total, 0),
    a = toInt(t.pagecount, 0),
    n = Math.max(1, toInt(t.limit, 40));
  if (0 === i || a > 0 && e > a) return {
    items: [],
    pagination: {
      page: e,
      pages: a,
      size: n,
      total: i
    }
  };
  for (var s = [], o = Object.create(null), l = 0; l < r.length; l++) {
    var u = mapApiCard(r[l]);
    u && !o[u.id] && (o[u.id] = !0, s.push(u));
  }
  return s.length ? {
    items: s,
    pagination: {
      page: e,
      pages: a || Math.ceil(i / n),
      size: n,
      total: Math.max(i, s.length)
    }
  } : {
    items: [],
    pagination: {
      page: e,
      pages: 0,
      size: n,
      total: 0
    }
  };
}
function parsePublicListBoxes(t, e, r, i) {
  var a = host.htmlQuery(t, "div.public-list-box"),
    n = [],
    s = Object.create(null);
  r && (s[r] = !0);
  for (var o = 0; o < a.length; o++) {
    var l = a[o].html,
      u = host.htmlQuery(l, "a.public-list-exp")[0] || host.htmlQuery(l, "a[href*='/voddetail/']")[0];
    if (u) {
      var c = parseVodIdFromHref(u.attrs && u.attrs.href);
      if (c && !s[c]) {
        s[c] = !0;
        var d = host.htmlQuery(l, "img")[0],
          h = d ? normalizeCover(d.attrs && (d.attrs["data-src"] || d.attrs["data-original"] || d.attrs.src) || "") : "";
        if (h) {
          var m = host.htmlQuery(l, ".time-title")[0],
            p = decodeHtmlEntities(String(m && (m.text || m.attrs && m.attrs.title) || u.attrs && u.attrs.title || "").trim());
          if (p) {
            var g = host.htmlQuery(l, ".public-list-subtitle")[0],
              f = g ? stripTags(g.text) : "",
              v = host.htmlQuery(l, ".public-prt")[0],
              y = host.htmlQuery(l, ".public-list-prb")[0],
              _ = v ? stripTags(v.text) : "",
              x = y ? stripTags(y.text) : "",
              b = 0,
              S = "";
            if (/^\d+(?:\.\d+)?$/.test(x)) {
              var k = toFloat(x);
              k > 0 && k <= 10 && (b = k);
            } else S = x;
            var A = [];
            _ && A.push(_), S && -1 === A.indexOf(S) && A.push(S);
            var I = inferEpisodeCount(S),
              O = {
                id: c,
                title: p,
                cover: h,
                description: f,
                tags: A.slice(0, 6),
                score: b,
                episode_count: I,
                total_episodes: I,
                hot: 0,
                like_count: 0,
                collect_count: 0,
                comment_count: 0,
                is_finished: inferIsFinished(S),
                is_original: /netflix/i.test(_) ? 1 : 0
              };
            if (i && i.is_hot && (O.is_hot = !0), i && i.new_at && (O.new_at = i.new_at), n.push(O), e && n.length >= e) break;
          }
        }
      }
    }
  }
  return n;
}
function parseHeroSlides(t) {
  for (var e = host.htmlQuery(t, "div.slid-e-list-box"), r = [], i = Object.create(null), a = 0; a < e.length; a++) {
    var n = e[a].html,
      s = host.htmlQuery(n, "a[href*='/voddetail/']")[0] || host.htmlQuery(n, "a[href*='/vodplay/']")[0];
    if (s) {
      var o = parseVodIdFromHref(s.attrs && s.attrs.href);
      if (o && !i[o]) {
        i[o] = !0;
        var l = host.htmlQuery(n, ".slid-e-bj")[0],
          u = l ? normalizeCover(l.attrs && (l.attrs["data-background"] || l.attrs["data-src"]) || "") : "";
        if (u) {
          var c = host.htmlQuery(n, "h3.slide-info-title")[0],
            d = c ? decodeHtmlEntities(String(c.text || "").trim()) : "";
          if (d) {
            var h = host.htmlQuery(n, ".slid-e-type")[0],
              m = h ? stripTags(h.text) : "",
              p = host.htmlQuery(n, ".slide-info")[0],
              g = p ? stripTags(p.text) : "";
            r.push({
              id: o,
              title: d,
              cover: u,
              description: g,
              tags: m ? [m] : [],
              score: 0,
              episode_count: 1,
              total_episodes: 1,
              hot: 0,
              like_count: 0,
              collect_count: 0,
              comment_count: 0,
              is_finished: !1,
              is_original: 0,
              is_hot: !0
            });
          }
        }
      }
    }
  }
  return r;
}
function splitHomeSectionBlocks(t) {
  for (var e, r = [], i = /<h4[^>]*class=["'][^"']*title-h[^"']*["'][^>]*>([\s\S]*?)<\/h4>/gi; null !== (e = i.exec(t));) r.push({
    title: stripTags(e[1]),
    index: e.index
  });
  for (var a = [], n = 0; n < r.length; n++) {
    var s = n + 1 < r.length ? r[n + 1].index : t.length;
    a.push({
      title: r[n].title,
      html: t.slice(r[n].index, s)
    });
  }
  return a;
}
function parseHomeFeatured(t, e, r, i) {
  var a = String(e || "all").trim();
  a && "time" !== a && "hits" !== a && "score" !== a && "latest" !== a || (a = "all");
  var n = [];
  if ("hero" === a) n = parseHeroSlides(t);else {
    for (var s = splitHomeSectionBlocks(t), o = Object.create(null), l = 0; l < HOME_SECTIONS.length; l++) {
      var u = HOME_SECTIONS[l];
      if ("all" === a || u.key === a) for (var c = 0; c < s.length; c++) if (-1 !== s[c].title.indexOf(u.match)) {
        for (var d = parsePublicListBoxes(s[c].html, 0, 0, u.flags), h = 0; h < d.length; h++) o[d[h].id] || (o[d[h].id] = !0, n.push(d[h]));
        break;
      }
    }
    n.length || "all" !== a || (n = parsePublicListBoxes(t, 0, 0, null));
  }
  if ("score" === String(i || "").toLowerCase() && n.length > 1 && (n = n.slice().sort(function (t, e) {
    return (e.score || 0) - (t.score || 0);
  })), !n.length) return {
    items: [],
    pagination: {
      page: r,
      pages: 0,
      size: 24,
      total: 0
    }
  };
  var m = "all" === a ? 24 : n.length,
    p = Math.ceil(n.length / m);
  if (r > p) return {
    items: [],
    pagination: {
      page: r,
      pages: p,
      size: m,
      total: n.length
    }
  };
  var g = (r - 1) * m;
  return {
    items: n.slice(g, g + m),
    pagination: {
      page: r,
      pages: p,
      size: m,
      total: n.length
    }
  };
}
function parseSearchPage(t, e, r, i) {
  for (var a = t.match(/\$\(['"]\.mac-total['"]\)\.html\(['"](\d+)['"]\)/), n = a ? toInt(a[1], 0) : 0, s = n >= 5e4, o = String(i || "").trim().toLowerCase(), l = host.htmlQuery(t, "div.search-list"), u = [], c = Object.create(null), d = 0; d < l.length; d++) {
    var h = l[d].html;
    if (s && o) if (-1 === stripTags(h).toLowerCase().indexOf(o)) continue;
    var m = host.htmlQuery(h, "a[href*='/voddetail/']")[0];
    if (m) {
      var p = parseVodIdFromHref(m.attrs && m.attrs.href);
      if (p && !c[p]) {
        c[p] = !0;
        var g = host.htmlQuery(h, "h3.slide-info-title")[0],
          f = decodeHtmlEntities(String(g && g.text || m.attrs && m.attrs.title || m.text || "").trim());
        if (f) {
          for (var v = host.htmlQuery(h, ".detail-pic img")[0] || host.htmlQuery(h, "img")[0], y = v ? normalizeCover(v.attrs && (v.attrs["data-src"] || v.attrs["data-original"] || v.attrs.src) || "") : "", _ = host.htmlQuery(h, ".slide-info-remarks"), x = _[0] ? stripTags(_[0].text) : "", b = [], S = 0; S < _.length && b.length < 6; S++) {
            var k = stripTags(_[S].text);
            k && -1 === b.indexOf(k) && b.push(k);
          }
          var A = host.htmlQuery(h, ".cor3, .text")[0],
            I = A ? stripTags(A.text) : "",
            O = inferEpisodeCount(x);
          u.push({
            id: p,
            title: f,
            cover: y,
            description: I,
            tags: b.slice(0, 6),
            score: 0,
            episode_count: O,
            total_episodes: O,
            hot: 0,
            like_count: 0,
            collect_count: 0,
            comment_count: 0,
            is_finished: inferIsFinished(x),
            is_original: 0
          });
        }
      }
    }
  }
  if (s && !u.length) return {
    items: [],
    pagination: {
      page: e,
      pages: 0,
      size: r,
      total: 0
    }
  };
  n || (n = u.length);
  var U = 0,
    T = t.match(/href=["']\/vodsearch\/[^"']*?----------(\d+)---\.html["'][^>]*title=["']尾页["']/i) || t.match(/href=["']\/vodsearch\/[^"']*?----------(\d+)---\.html["'][^>]*>\s*尾页\s*<\/a>/i);
  if (T && (U = toInt(T[1], 0)), !U && n > 0 && (U = Math.ceil(n / (u.length || 10))), !u.length) return {
    items: [],
    pagination: {
      page: e,
      pages: U,
      size: r,
      total: U ? n : 0
    }
  };
  var E = u.length,
    H = U || (n > 0 ? Math.ceil(n / E) : 1);
  return H > 0 && e > H ? {
    items: [],
    pagination: {
      page: e,
      pages: H,
      size: E,
      total: n
    }
  } : {
    items: u,
    pagination: {
      page: e,
      pages: H,
      size: E,
      total: Math.max(n, u.length)
    }
  };
}
function parsePlayLinesFromDetail(t, e) {
  for (var r = host.htmlQuery(t, ".anthology-tab a.swiper-slide"), i = host.htmlQuery(t, ".anthology-list-box"), a = [], n = 0; n < i.length; n++) {
    for (var s = r[n] ? String(r[n].html || "").replace(/<span[^>]*class=["'][^"']*badge[^"']*["'][^>]*>[\s\S]*?<\/span>/gi, "") : "", o = s ? stripTags(s) : "线路" + (n + 1), l = host.htmlQuery(i[n].html, "a[href*='/vodplay/']"), u = [], c = 0, d = 0; d < l.length; d++) {
      var h = String(l[d].attrs && l[d].attrs.href || ""),
        m = h.match(/\/vodplay\/(\d+)-(\d+)-(\d+)\.html/);
      if (m && Number(m[1]) === e) {
        c = toInt(m[2], n + 1);
        var p = toInt(m[3], d + 1),
          g = stripTags(l[d].text) || "第" + (u.length + 1) + "集";
        u.push({
          ep_num: u.length + 1,
          title: g,
          href: h,
          sid: c,
          nid: p
        });
      }
    }
    u.length && a.push({
      index: n,
      tabName: o,
      sid: c,
      episodes: u
    });
  }
  return a;
}
function linePriority(t) {
  var e = String(t || "");
  return -1 !== e.indexOf("APP独享") ? 1 : -1 !== e.indexOf("蓝光-4") ? 100 : -1 !== e.indexOf("蓝光-1") ? 80 : -1 !== e.indexOf("蓝光-5") ? 65 : -1 !== e.indexOf("1080P-4") ? 60 : -1 !== e.indexOf("1080P-2") ? 55 : -1 !== e.indexOf("1080P-3") ? 50 : -1 !== e.indexOf("蓝光-6") ? 45 : -1 !== e.indexOf("蓝光-8") ? 42 : -1 !== e.indexOf("蓝光-2") ? 40 : -1 !== e.indexOf("蓝光-3") ? 20 : 30;
}
function jsUnescape(t) {
  return String(t || "").replace(/%u([0-9a-fA-F]{4})/g, function (t, e) {
    return String.fromCharCode(parseInt(e, 16));
  }).replace(/%([0-9a-fA-F]{2})/g, function (t, e) {
    return String.fromCharCode(parseInt(e, 16));
  });
}
function decodePlayerUrl(t) {
  var e = String(t && t.url || "").trim();
  if (!e) return "";
  var r = toInt(t.encrypt, 0);
  if (2 === r) try {
    e = jsUnescape(host.crypto.base64Decode(e));
  } catch (t) {
    try {
      e = host.crypto.base64Decode(e);
    } catch (t) {}
  } else 1 === r && (e = jsUnescape(e));
  return String(e || "").trim();
}
function parseExtinfDuration(t) {
  for (var e, r = 0, i = /#EXTINF:\s*([0-9.]+)/g; null !== (e = i.exec(t));) {
    var a = parseFloat(e[1]);
    !isNaN(a) && a > 0 && (r += a);
  }
  return Math.round(r);
}
function extractHostFromUrl(t) {
  var e = String(t || "").match(/^https?:\/\/([^/:?#]+)/i);
  return e ? e[1].toLowerCase() : "";
}
function isHostFetchableDirect(t) {
  var e = extractHostFromUrl(t);
  if (!e) return !1;
  for (var r = [".wsyzym3u8.com", ".ffzy-ting.com", ".ffzy-plays.com", ".ffzy-online1.com", ".ffzy-online3.com", ".ffzy-online6.com", ".ffzy-play10.com", ".fengbao8.com", ".fengbao14.com", ".rrcdnbf3.com", ".rrcdnbf6.com", ".bfllvip.com", ".dytt-tvs.com", ".dytt-see.com", ".dytt-cine.com", ".dytt-cinema.com", ".dytt-movies.com", ".dytt-music.com", ".phimgood.com", ".cdnlz22.com", ".cdnlz29.com", ".lzcdn27.com", ".lzcdn31.com", ".lzfile26.com", ".yzzy29-play.com", ".yzzy31-play.com", ".yzzy5-play.com", ".yzzyvip-29.com", ".samtory.cn", ".ksdiy.cn"], i = 0; i < r.length; i++) if (e.length >= r[i].length && e.slice(e.length - r[i].length) === r[i]) return !0;
  return !1;
}
function extractBaseDir(t) {
  var e = String(t || "").split("#")[0].split("?")[0],
    r = e.lastIndexOf("/");
  return r > 8 ? e.slice(0, r + 1) : e + "/";
}
function sanitizeQualityId(t, e) {
  var r = String(t || "").replace(/[^A-Za-z0-9._-]/g, "_").replace(/^_+|_+$/g, "").slice(0, 32);
  return "line_" + (e + 1) + (r ? "_" + r : "");
}
function formatPlayLineLabel(t, e) {
  var r = String(t && t.tabName || "").replace(/[<>]/g, "").trim();
  return r ? r.slice(0, 24) : "线路 " + (e + 1);
}
function probeDirectStream(t) {
  var e = absHttpsUrl(t);
  if (!/^https:\/\//i.test(e)) return Promise.resolve(null);
  if (!isHostFetchableDirect(e)) return Promise.resolve({
    url: e,
    duration: 0,
    playlist: "",
    verified: !1,
    healthy: !1,
    standby: !0,
    listed: !1
  });
  var r = /\.mp4(\?|$)/i.test(e);
  return host.fetchAsync({
    url: e,
    method: "GET",
    timeoutMs: 4500,
    headers: r ? {
      "User-Agent": UA,
      Range: "bytes=0-1023"
    } : {
      "User-Agent": UA
    }
  }).then(function (t) {
    if (!t) return {
      url: e,
      duration: 0,
      playlist: "",
      verified: !1,
      healthy: !1,
      standby: !0,
      listed: !0
    };
    if (404 === t.status) return null;
    if (!t.ok) return {
      url: e,
      duration: 0,
      playlist: "",
      verified: !1,
      healthy: !1,
      standby: !0,
      listed: !0
    };
    if (r) return {
      url: e,
      duration: 0,
      playlist: "",
      verified: !0,
      healthy: !0,
      standby: !1,
      listed: !0
    };
    var i = String(t.text || "");
    if (-1 === i.indexOf("#EXTM3U")) return null;
    var a = -1 !== i.indexOf("#EXTINF:") && -1 === i.indexOf("#EXT-X-STREAM-INF");
    return {
      url: e,
      duration: parseExtinfDuration(i),
      playlist: a ? i : "",
      verified: !0,
      healthy: !0,
      standby: !1,
      listed: !0
    };
  }).catch(function () {
    return {
      url: e,
      duration: 0,
      playlist: "",
      verified: !1,
      healthy: !1,
      standby: !0,
      listed: !0
    };
  });
}
function resolveViaMplayer(t) {
  var e = MPLAYER_ORIGIN + "/?url=" + encodeURIComponent(t);
  return host.fetchAsync({
    url: e,
    method: "GET",
    timeoutMs: 4500,
    headers: {
      "User-Agent": UA,
      Referer: getBaseUrl() + "/"
    }
  }).then(function (r) {
    if (!r.ok) return null;
    var i = String(r.text || ""),
      a = i.match(/"time"\s*:\s*"([^"]*)"/),
      n = i.match(/"key"\s*:\s*"([^"]*)"/),
      s = i.match(/"vkey"\s*:\s*"([^"]*)"/),
      o = i.match(/"url"\s*:\s*"([^"]*)"/),
      l = "url=" + encodeURIComponent(o ? o[1] : t) + "&time=" + encodeURIComponent(a ? a[1] : "") + "&key=" + encodeURIComponent(n ? n[1] : "") + "&vkey=" + encodeURIComponent(s ? s[1] : "");
    return host.fetchAsync({
      url: MPLAYER_ORIGIN + "/admin/mizhi_json.php",
      method: "POST",
      timeoutMs: 5500,
      headers: {
        "User-Agent": UA,
        Referer: e,
        Origin: MPLAYER_ORIGIN,
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        "X-Requested-With": "XMLHttpRequest"
      },
      body: l
    });
  }).then(function (t) {
    if (!t || !t.ok) return null;
    var e;
    try {
      e = JSON.parse(String(t.text || "{}"));
    } catch (t) {
      return null;
    }
    var r = absHttpsUrl(e && e.url);
    return /^https:\/\//i.test(r) ? -1 !== extractHostFromUrl(r).indexOf("ksdiy.cn") ? null : isHostFetchableDirect(r) ? probeDirectStream(r) : {
      url: r,
      duration: 0,
      playlist: "",
      verified: !0,
      healthy: !0,
      standby: !1,
      listed: !0
    } : null;
  }).catch(function () {
    return null;
  });
}
function tryPlayCandidate(t) {
  return fetchHtmlAsync(t.href).then(function (e) {
    if (404 === e.status) return null;
    var r,
      i = e.text.match(/var\s+player_aaaa\s*=\s*(\{[\s\S]*?\})\s*(?:;|<\/script>)/);
    if (!i) return null;
    try {
      r = JSON.parse(i[1]);
    } catch (t) {
      return null;
    }
    var a = String(r && r.from || "").trim(),
      n = decodePlayerUrl(r);
    return n ? (/^https?:\/\//i.test(n) ? probeDirectStream(n) : resolveViaMplayer(n)).then(function (e) {
      return e && /^https:\/\//i.test(e.url) ? (e.cand = t, e.from = a, e) : null;
    }) : null;
  }).catch(function () {
    return null;
  });
}
function parseRankHtml(t, e) {
  for (var r = [], i = Object.create(null), a = host.htmlQuery(t, "a.vod-rank-vod"), n = 0; n < a.length; n++) {
    var s = a[n],
      o = parseVodIdFromHref(s.attrs && s.attrs.href);
    if (o && !i[o]) {
      i[o] = !0;
      var l = s.html,
        u = host.htmlQuery(l, "img")[0],
        c = u ? normalizeCover(u.attrs && (u.attrs["data-src"] || u.attrs["data-original"] || u.attrs.src) || "") : "",
        d = host.htmlQuery(l, ".vod-rank-title")[0],
        h = decodeHtmlEntities(String(d && d.text || s.attrs && s.attrs.title || "").trim());
      if (h) {
        var m = host.htmlQuery(l, ".vod-rank-state")[0],
          p = m ? stripTags(m.text) : "",
          g = host.htmlQuery(l, ".vod-rank-num")[0],
          f = g ? toInt(stripTags(g.text).replace(/[^\d]/g, ""), 0) : 0,
          v = p ? [p] : [];
        if (r.push({
          rank: r.length + 1,
          video_id: o,
          title: h,
          cover: c,
          tags: v,
          score: 0,
          cate_name: "热映",
          episode_count: inferEpisodeCount(p),
          is_finished: inferIsFinished(p),
          metric_label: "热度",
          metric_value: f || Math.max(1, 100 - r.length),
          metrics: {
            play: f,
            like: 0,
            collect: 0,
            comment: 0
          }
        }), e && r.length >= e) break;
      }
    }
  }
  return r;
}
module.exports = {
  init: function () {
    return {
      ok: !0
    };
  },
  home: function (t) {
    var e = Math.max(1, toInt(t && t.page, 1));
    return 1 === e ? Promise.all([fetchHtmlAsync("/"), fetchVodApi({
      type: "",
      page: 1,
      by: "time"
    })]).then(function (t) {
      var e = parseHomeFeatured(t[0].text, "all", 1, "time").items,
        r = t[1],
        i = Math.max(toInt(r.total, 0), e.length),
        a = Math.max(2, toInt(r.pagecount, 0));
      return e.length ? {
        items: e,
        pagination: {
          page: 1,
          pages: a,
          size: e.length,
          total: i
        }
      } : buildApiPage(r, 1);
    }) : fetchVodApi({
      type: "",
      page: e,
      by: "time"
    }).then(function (t) {
      return buildApiPage(t, e);
    });
  },
  categories: function () {
    return {
      items: CHANNELS
    };
  },
  category: function (t) {
    var e = String(t && t.cate || "featured").trim(),
      r = Math.max(1, toInt(t && t.page, 1));
    if ("featured" === e) return fetchHtmlAsync("/").then(function (e) {
      return parseHomeFeatured(e.text, t && t.sort || "all", r, t && t.order);
    });
    "all" !== e && "0" !== e || (e = "");
    var i = String(t && t.sort || "").trim();
    "all" !== i && "time" !== i && "hits" !== i && "score" !== i && "latest" !== i && "hot" !== i || (i = "");
    var a = mapSortBy(t && t.order || t && t.sort);
    return fetchVodApi({
      type: e,
      class: i,
      page: r,
      by: a
    }).then(function (t) {
      return buildApiPage(t, r);
    });
  },
  tags: function () {
    return {
      categories: TAG_GROUPS
    };
  },
  hotTags: function () {
    return {
      items: HOT_TAGS
    };
  },
  tagVideos: function (t) {
    var e = String(t && t.tag || "").trim(),
      r = Math.max(1, toInt(t && t.page, 1)),
      i = Math.max(1, toInt(t && t.size, 40));
    if (!e) return {
      items: [],
      pagination: {
        page: r,
        pages: 0,
        size: i,
        total: 0
      }
    };
    var a = mapSortBy(t && t.sort);
    return fetchVodApi({
      type: "",
      class: e,
      page: r,
      by: a
    }).then(function (t) {
      return buildApiPage(t, r);
    });
  },
  rank: function (t) {
    var e = String(t && t.kind || "hot").trim();
    if ("potential" === e) return fetchHtmlAsync("/label/rank.html").then(function (t) {
      var r = parseRankHtml(t.text, 30);
      return {
        type: e,
        items: r
      };
    });
    var r = "recommend" === e ? "评分" : "热度";
    return fetchVodApi({
      type: "",
      page: 1,
      by: "recommend" === e ? "score" : "hits"
    }).then(function (t) {
      for (var i = Array.isArray(t.list) ? t.list : [], a = [], n = Object.create(null), s = 0; s < i.length && a.length < 30; s++) {
        var o = mapApiCard(i[s]);
        if (o && !n[o.id]) {
          n[o.id] = !0;
          var l = "recommend" === e ? Math.round(10 * (o.score || 0)) / 10 : o.hot || Math.max(1, 30 - a.length);
          a.push({
            rank: a.length + 1,
            video_id: o.id,
            title: o.title,
            cover: o.cover,
            tags: o.tags,
            score: o.score,
            cate_name: o.tags[0] || "影视",
            episode_count: o.episode_count,
            is_finished: o.is_finished,
            metric_label: r,
            metric_value: l,
            metrics: {
              play: o.hot || 0,
              like: 0,
              collect: 0,
              comment: 0
            }
          });
        }
      }
      return {
        type: e,
        items: a
      };
    });
  },
  searchHot: function () {
    return fetchHtmlAsync("/label/rank.html").then(function (t) {
      for (var e = parseRankHtml(t.text, 12), r = [], i = 0; i < e.length; i++) {
        var a = e[i].metrics && e[i].metrics.play;
        r.push({
          video_id: e[i].video_id,
          title: e[i].title,
          plays: a ? a + " 热度" : "热映 #" + (i + 1)
        });
      }
      return {
        items: r
      };
    });
  },
  search: function (t) {
    var e = String(t && t.q || "").trim(),
      r = Math.max(1, toInt(t && t.page, 1)),
      i = Math.min(40, Math.max(1, toInt(t && t.size, 10)));
    return e ? fetchHtmlAsync(1 === r ? "/vodsearch/-------------.html?wd=" + encodeURIComponent(e) : "/vodsearch/" + encodeURIComponent(e) + "----------" + r + "---.html").then(function (t) {
      if (404 === t.status) return {
        keyword: e,
        items: [],
        pagination: {
          page: r,
          pages: 0,
          size: i,
          total: 0
        }
      };
      var a = parseSearchPage(t.text, r, i, e);
      return {
        keyword: e,
        items: a.items,
        pagination: a.pagination
      };
    }) : {
      keyword: "",
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: i,
        total: 0
      }
    };
  },
  detail: function (t) {
    var e = Number(t && t.id);
    if (!Number.isSafeInteger(e) || e <= 0) throw makeUserError("无效影片编号");
    return fetchHtmlAsync("/voddetail/" + e + ".html").then(function (t) {
      if (404 === t.status) throw makeUserError("未找到该影片");
      var r = t.text,
        i = host.htmlQuery(r, ".detail-info")[0],
        a = i ? host.htmlQuery(i.html, "h3.slide-info-title")[0] : host.htmlQuery(r, "h3.slide-info-title")[0],
        n = a ? decodeHtmlEntities(String(a.text || "").trim()) : "";
      if (!n) throw makeUserError("未找到该影片");
      for (var s = host.htmlQuery(r, ".detail-pic img")[0], o = s ? normalizeCover(s.attrs && (s.attrs["data-src"] || s.attrs["data-original"] || s.attrs.src) || "") : "", l = i ? i.html : "", u = l ? host.htmlQuery(l, ".slide-info-remarks") : [], c = u[0] ? stripTags(u[0].text) : "", d = [], h = 1; h < u.length; h++) {
        var m = stripTags(u[h].text);
        m && -1 === d.indexOf(m) && d.push(m);
      }
      for (var p = "", g = l ? host.htmlQuery(l, ".slide-info") : [], f = 0; f < g.length; f++) {
        var v = stripTags(g[f].text);
        if (0 === v.indexOf("导演")) p = v.replace(/^导演\s*[:：]?\s*/, "").replace(/,\s*$/, "").trim();else if (0 === v.indexOf("类型")) for (var y = v.replace(/^类型\s*[:：]?\s*/, "").split(/[,，/\s]+/), _ = 0; _ < y.length; _++) {
          var x = y[_].trim();
          x && -1 === d.indexOf(x) && d.push(x);
        }
      }
      for (var b = host.htmlQuery(r, ".play-score .fraction")[0], S = b ? toFloat(b.text) : 0, k = host.htmlQuery(r, "#height_limit")[0], A = k ? stripTags(k.text).replace(/^剧情(?:详述|简介|介绍)[:：]?\s*/, "") : "", I = parsePlayLinesFromDetail(r, e), O = null, U = 0; U < I.length; U++) O ? (I[U].episodes.length > O.episodes.length || I[U].episodes.length === O.episodes.length && linePriority(I[U].tabName) > linePriority(O.tabName)) && (O = I[U]) : O = I[U];
      var T = [];
      if (O) for (var E = 0; E < O.episodes.length; E++) T.push({
        ep_num: O.episodes[E].ep_num,
        title: O.episodes[E].title,
        duration: 0,
        status: 1
      });
      if (!T.length) throw makeUserError("该影片暂无可播放选集");
      var H = T.length;
      return {
        id: e,
        title: n,
        description: A,
        cover: o,
        tags: d.slice(0, 6),
        score: S,
        episode_count: H,
        total_episodes: Math.max(H, inferEpisodeCount(c)),
        episodes: T,
        counts: {
          like: 0,
          collect: 0,
          comment: 0,
          hot: 0
        },
        author: {
          id: 1,
          name: p || "奈飞工厂",
          avatar: ""
        },
        duration: 0,
        is_finished: inferIsFinished(c),
        is_original: 0
      };
    });
  },
  related: function (t) {
    var e = Number(t && t.id);
    if (!Number.isSafeInteger(e) || e <= 0) throw makeUserError("无效影片编号");
    return fetchHtmlAsync("/voddetail/" + e + ".html").then(function (t) {
      if (404 === t.status) throw makeUserError("未找到该影片");
      var r = t.text,
        i = r.indexOf("相关作品"),
        a = -1 !== i ? r.slice(i) : "";
      return {
        items: a ? parsePublicListBoxes(a, 12, e) : []
      };
    });
  },
  playback: function (t) {
    var e = Number(t && t.id),
      r = toInt(t && t.ep, 0);
    if (!Number.isSafeInteger(e) || e <= 0) throw makeUserError("无效影片编号");
    if (r < 1) throw makeUserError("无效集号");
    return fetchHtmlAsync("/voddetail/" + e + ".html").then(function (t) {
      if (404 === t.status) throw makeUserError("未找到该影片");
      for (var i = t.text, a = host.htmlQuery(i, "h3.slide-info-title")[0], n = a ? decodeHtmlEntities(String(a.text || "").trim()) : "", s = parsePlayLinesFromDetail(i, e), o = [], l = 0; l < s.length; l++) {
        var u = s[l];
        if (-1 === String(u.tabName || "").indexOf("APP独享")) {
          for (var c = null, d = 0; d < u.episodes.length; d++) if (u.episodes[d].ep_num === r) {
            c = u.episodes[d];
            break;
          }
          c && o.push({
            priority: linePriority(u.tabName),
            index: l,
            sid: u.sid,
            tabName: u.tabName,
            href: c.href,
            epTitle: c.title
          });
        }
      }
      if (!o.length) throw makeUserError("未找到第 " + r + " 集");
      o.sort(function (t, e) {
        return e.priority !== t.priority ? e.priority - t.priority : t.index - e.index;
      });
      var h = o.slice(0, 6);
      return Promise.allSettled(h.map(function (t) {
        return tryPlayCandidate(t);
      })).then(function (t) {
        for (var i = [], a = [], s = [], o = Object.create(null), l = 0; l < t.length; l++) if ("fulfilled" === t[l].status) {
          var u = t[l].value;
          u && /^https:\/\//i.test(u.url) && !o[u.url] && (o[u.url] = !0, u.healthy ? i.push(u) : u.listed ? a.push(u) : s.push(u));
        }
        var c = i[0] || a[0] || s[0];
        if (!c) throw makeUserError("当前影片暂无可用的播放线路");
        for (var d = [], h = 0; h < i.length && d.length < 6; h++) {
          var m = i[h],
            p = {
              id: sanitizeQualityId(m.from || "sid" + m.cand.sid, d.length),
              label: formatPlayLineLabel(m.cand, d.length),
              badge: 0 === h ? "优选" : "可用",
              url: m.url
            };
          0 === h && (p.default = !0, m.playlist && (p.playlist = m.playlist, p.playlistBaseUrl = extractBaseDir(m.url))), d.push(p);
        }
        for (var g = 0; g < a.length && d.length < 6; g++) {
          var f = a[g],
            v = {
              id: sanitizeQualityId(f.from || "sid" + f.cand.sid, d.length),
              label: formatPlayLineLabel(f.cand, d.length),
              badge: "备用",
              url: f.url
            };
          d.length || (v.default = !0), d.push(v);
        }
        if (!d.length && s.length) {
          var y = s[0];
          d.push({
            id: sanitizeQualityId(y.from || "sid" + y.cand.sid, 0),
            label: formatPlayLineLabel(y.cand, 0),
            badge: "备用",
            url: y.url,
            default: !0
          });
        }
        var _ = n ? n + " " + c.cand.epTitle : c.cand.epTitle,
          x = {
            id: e,
            ep: r,
            title: _,
            duration: c.duration || 0,
            video_url: c.url,
            streams: {
              main: c.url
            }
          };
        return c.playlist && (x.playlist = c.playlist, x.playlistBaseUrl = extractBaseDir(c.url)), d.length && (x.qualities = d), x;
      });
    });
  },
  discoverMirrors: function () {
    return {
      items: [{
        url: "https://netflixgc.tv",
        name: "主线路 (tv)"
      }, {
        url: "https://netflixgc.org",
        name: "备用线路 1 (org)"
      }, {
        url: "https://netflixgc.net",
        name: "备用线路 2 (net)"
      }, {
        url: "https://netflixgc.cc",
        name: "备用线路 3 (cc)"
      }, {
        url: "https://netflixgc.me",
        name: "备用线路 4 (me)"
      }],
      source: "builtin"
    };
  },
  probeLine: function (t) {
    var e = String(t && t.baseUrl || getBaseUrl()).trim().replace(/\/+$/, "");
    if (!/^https:\/\/[^/\s]+$/i.test(e)) throw makeUserError("无效的线路地址");
    return host.fetchAsync({
      url: e + "/index.php/ds_api/vod",
      method: "POST",
      timeoutMs: 5e3,
      headers: {
        "User-Agent": UA,
        Accept: "application/json, text/javascript, */*; q=0.01",
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        "X-Requested-With": "XMLHttpRequest",
        Referer: e + "/"
      },
      body: "type=&class=&area=&lang=&version=&state=&letter=&page=1&time=&by=time"
    }).then(function (t) {
      if (!t.ok) throw new Error("HTTP " + t.status);
      var e;
      try {
        e = JSON.parse(String(t.text || "{}"));
      } catch (t) {
        throw new Error("线路返回非有效 JSON");
      }
      if (!e || 1 !== Number(e.code) || !Array.isArray(e.list) || !e.list.length) throw new Error("线路影片接口不可用");
      return {
        ok: !0
      };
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