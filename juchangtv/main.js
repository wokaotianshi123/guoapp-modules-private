(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "juchangtv";
var __hgInfo = {
  "name": "剧场TV",
  "origins": [
    "https://www.juchangtv.cc"
  ],
  "mediaOrigins": [
    "https://www.juchangtv.cc",
    "https://*.bytetos.com",
    "https://*.cmecloud.cn",
    "https://*.byteimg.com",
    "https://*.toutiaovod.com",
    "https://*.mgzywpic.com",
    "https://*.maowushi.com",
    "https://play.ly166.com:65",
    "https://*.ly166.com",
    "https://*.wsyzym3u8.com",
    "https://*.kuktxu.com",
    "https://*.bfvvs.com",
    "https://bfikuncdn.com",
    "https://*.bfikuncdn.com",
    "https://*.modujx17.com",
    "https://*.modujx11.com",
    "https://*.modujx16.com",
    "https://*.dyttzyv.com",
    "https://*.guoluche.com",
    "https://*.subokk.com",
    "https://*.gghijk.com",
    "https://*.rstu6.com",
    "https://*.yaaabc.com",
    "https://*.ppqrrs.com",
    "https://*.phimgood.com",
    "https://*.ukubf8.com",
    "https://*.ukubf5.com",
    "https://*.ryplay1.com",
    "https://*.ryplay14.com",
    "https://*.ryiplay18.com",
    "https://*.ffzy-online6.com",
    "https://*.ffzy-play9.com",
    "https://*.dytt-network.com",
    "https://*.lzcdn10.com",
    "https://*.lzcdn27.com",
    "https://*.lfthirtytwo.com",
    "https://*.zuidazym3u8.com",
    "https://*.xgplay17.com",
    "https://*.xgplay20.com",
    "https://*.yzzy31-play.com",
    "https://*.yzzyvip-35.com",
    "https://*.play-cdn7.com",
    "https://jimaoys92.com",
    "https://*.jimaoys92.com",
    "https://*.slcache.com",
    "https://*.hitv.com",
    "https://*.iqiyipic.com",
    "https://*.qpic.cn",
    "https://*.baidu.com",
    "https://*.ykimg.com",
    "https://*.tmdb.org",
    "https://*.gstatic.com",
    "https://*.okzyw.xyz",
    "https://*.jisuimage.com",
    "https://*.dytt-tupian.com",
    "https://*.ry-pic.com",
    "https://*.yzzyimg.online",
    "https://*.xiguazypic.com",
    "https://*.iqiyizyimg.com",
    "https://*.imgzy360.com",
    "https://*.bfzy.tv",
    "https://hhmage.com",
    "https://fffgood.com",
    "https://ynztctv.com"
  ],
  "publishOrigins": [],
  "baseUrl": "https://www.juchangtv.cc",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "direct"
};
var __hgChannels = [
  {
    "id": "1",
    "label": "电影"
  },
  {
    "id": "2",
    "label": "电视剧"
  },
  {
    "id": "3",
    "label": "综艺"
  },
  {
    "id": "4",
    "label": "动漫"
  },
  {
    "id": "20",
    "label": "纪录片"
  },
  {
    "id": "36",
    "label": "短剧"
  },
  {
    "id": "38",
    "label": "体育"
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
  PAGE_SIZE = 24,
  CHANNELS = [{
    id: "1",
    name: "电影"
  }, {
    id: "2",
    name: "电视剧"
  }, {
    id: "3",
    name: "综艺"
  }, {
    id: "4",
    name: "动漫"
  }, {
    id: "20",
    name: "纪录片"
  }, {
    id: "36",
    name: "短剧"
  }, {
    id: "38",
    name: "体育"
  }],
  TYPE_NAME_MAP = {
    1: "电影",
    2: "电视剧",
    3: "综艺",
    4: "动漫",
    20: "纪录片",
    36: "短剧",
    38: "体育"
  },
  TAG_GROUPS = [{
    id: 1,
    code: "movie",
    name: "电影",
    tags: [{
      id: 101,
      name: "动作",
      slug: "1:动作",
      cate_id: 1,
      cate_name: "电影",
      video_count: 1e3
    }, {
      id: 102,
      name: "喜剧",
      slug: "1:喜剧",
      cate_id: 1,
      cate_name: "电影",
      video_count: 1e3
    }, {
      id: 103,
      name: "科幻",
      slug: "1:科幻",
      cate_id: 1,
      cate_name: "电影",
      video_count: 1e3
    }, {
      id: 104,
      name: "爱情",
      slug: "1:爱情",
      cate_id: 1,
      cate_name: "电影",
      video_count: 1e3
    }, {
      id: 105,
      name: "悬疑",
      slug: "1:悬疑",
      cate_id: 1,
      cate_name: "电影",
      video_count: 1e3
    }, {
      id: 106,
      name: "恐怖",
      slug: "1:恐怖",
      cate_id: 1,
      cate_name: "电影",
      video_count: 1e3
    }, {
      id: 107,
      name: "犯罪",
      slug: "1:犯罪",
      cate_id: 1,
      cate_name: "电影",
      video_count: 1e3
    }, {
      id: 108,
      name: "战争",
      slug: "1:战争",
      cate_id: 1,
      cate_name: "电影",
      video_count: 1e3
    }, {
      id: 109,
      name: "奇幻",
      slug: "1:奇幻",
      cate_id: 1,
      cate_name: "电影",
      video_count: 1e3
    }, {
      id: 110,
      name: "惊悚",
      slug: "1:惊悚",
      cate_id: 1,
      cate_name: "电影",
      video_count: 1e3
    }]
  }, {
    id: 2,
    code: "tv",
    name: "电视剧",
    tags: [{
      id: 201,
      name: "古装",
      slug: "2:古装",
      cate_id: 2,
      cate_name: "电视剧",
      video_count: 1e3
    }, {
      id: 202,
      name: "言情",
      slug: "2:言情",
      cate_id: 2,
      cate_name: "电视剧",
      video_count: 1e3
    }, {
      id: 203,
      name: "都市",
      slug: "2:都市",
      cate_id: 2,
      cate_name: "电视剧",
      video_count: 1e3
    }, {
      id: 204,
      name: "武侠",
      slug: "2:武侠",
      cate_id: 2,
      cate_name: "电视剧",
      video_count: 1e3
    }, {
      id: 205,
      name: "家庭",
      slug: "2:家庭",
      cate_id: 2,
      cate_name: "电视剧",
      video_count: 1e3
    }]
  }, {
    id: 3,
    code: "variety",
    name: "综艺",
    tags: [{
      id: 301,
      name: "真人秀",
      slug: "3:真人秀",
      cate_id: 3,
      cate_name: "综艺",
      video_count: 500
    }, {
      id: 302,
      name: "脱口秀",
      slug: "3:脱口秀",
      cate_id: 3,
      cate_name: "综艺",
      video_count: 500
    }, {
      id: 303,
      name: "选秀",
      slug: "3:选秀",
      cate_id: 3,
      cate_name: "综艺",
      video_count: 300
    }, {
      id: 304,
      name: "访谈",
      slug: "3:访谈",
      cate_id: 3,
      cate_name: "综艺",
      video_count: 300
    }, {
      id: 305,
      name: "音乐",
      slug: "3:音乐",
      cate_id: 3,
      cate_name: "综艺",
      video_count: 300
    }]
  }, {
    id: 4,
    code: "anime",
    name: "动漫",
    tags: [{
      id: 401,
      name: "热血",
      slug: "4:热血",
      cate_id: 4,
      cate_name: "动漫",
      video_count: 800
    }, {
      id: 402,
      name: "搞笑",
      slug: "4:搞笑",
      cate_id: 4,
      cate_name: "动漫",
      video_count: 800
    }, {
      id: 403,
      name: "恋爱",
      slug: "4:恋爱",
      cate_id: 4,
      cate_name: "动漫",
      video_count: 500
    }, {
      id: 404,
      name: "冒险",
      slug: "4:冒险",
      cate_id: 4,
      cate_name: "动漫",
      video_count: 800
    }, {
      id: 405,
      name: "治愈",
      slug: "4:治愈",
      cate_id: 4,
      cate_name: "动漫",
      video_count: 400
    }, {
      id: 406,
      name: "推理",
      slug: "4:推理",
      cate_id: 4,
      cate_name: "动漫",
      video_count: 400
    }]
  }, {
    id: 20,
    code: "doc",
    name: "纪录片",
    tags: [{
      id: 501,
      name: "历史",
      slug: "20:历史",
      cate_id: 20,
      cate_name: "纪录片",
      video_count: 400
    }, {
      id: 502,
      name: "自然",
      slug: "20:自然",
      cate_id: 20,
      cate_name: "纪录片",
      video_count: 400
    }, {
      id: 503,
      name: "人文",
      slug: "20:人文",
      cate_id: 20,
      cate_name: "纪录片",
      video_count: 300
    }, {
      id: 504,
      name: "科技",
      slug: "20:科技",
      cate_id: 20,
      cate_name: "纪录片",
      video_count: 300
    }, {
      id: 505,
      name: "美食",
      slug: "20:美食",
      cate_id: 20,
      cate_name: "纪录片",
      video_count: 300
    }]
  }, {
    id: 36,
    code: "short",
    name: "短剧",
    tags: [{
      id: 601,
      name: "穿越",
      slug: "36:穿越",
      cate_id: 36,
      cate_name: "短剧",
      video_count: 5473
    }, {
      id: 602,
      name: "短剧",
      slug: "36:短剧",
      cate_id: 36,
      cate_name: "短剧",
      video_count: 87628
    }, {
      id: 603,
      name: "逆袭",
      slug: "36:逆袭",
      cate_id: 36,
      cate_name: "短剧",
      video_count: 7
    }, {
      id: 604,
      name: "重生",
      slug: "36:重生",
      cate_id: 36,
      cate_name: "短剧",
      video_count: 1
    }]
  }, {
    id: 38,
    code: "sports",
    name: "体育",
    tags: [{
      id: 701,
      name: "足球",
      slug: "38:足球",
      cate_id: 38,
      cate_name: "体育",
      video_count: 200
    }, {
      id: 702,
      name: "篮球",
      slug: "38:篮球",
      cate_id: 38,
      cate_name: "体育",
      video_count: 200
    }, {
      id: 703,
      name: "综合",
      slug: "38:综合",
      cate_id: 38,
      cate_name: "体育",
      video_count: 200
    }]
  }],
  TAG_LOOKUP = Object.create(null);
function getBaseUrl() {
  var e = host.info && Array.isArray(host.info.origins) && host.info.origins[0] || "https://www.juchangtv.cc";
  return String(host.info && host.info.baseUrl || e).replace(/\/+$/, "");
}
function absHttpsUrl(e) {
  var t = String(e || "").trim();
  return !t || /^data:/i.test(t) ? "" : 0 === t.indexOf("//") ? "https:" + t : "/" === t.charAt(0) ? getBaseUrl() + t : /^https?:\/\//i.test(t) ? t.replace(/^http:\/\//i, "https://") : "";
}
function toInt(e, t) {
  var r = parseInt(e, 10);
  return isNaN(r) ? t || 0 : r;
}
function toFloat(e) {
  var t = parseFloat(e);
  return isNaN(t) || t < 0 ? 0 : t;
}
function makeUserError(e) {
  var t = new Error(String(e));
  return t.code = "APP_ERROR", t;
}
function stripHtml(e) {
  return String(e || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;/gi, "'").replace(/\s+/g, " ").replace(/^(?:剧情(?:简介|介绍|详述)|简介)[:：]?\s*/i, "").trim();
}
function getAuthCookieToken() {
  return host.auth && host.auth.token ? String(host.auth.token).trim() : "";
}
function parseCookieHeaderToMap(e) {
  var t = Object.create(null),
    r = String(e || "").trim();
  if (!r) return t;
  for (var n = r.split(";"), a = 0; a < n.length; a++) {
    var i = n[a].trim(),
      o = i.indexOf("=");
    if (!(o <= 0)) {
      var s = i.slice(0, o).trim(),
        c = i.slice(o + 1).trim();
      s && c && "deleted" !== c && (t[s] = c);
    }
  }
  return t;
}
function mergeCookieMaps(e, t) {
  var r = parseCookieHeaderToMap(e);
  if (t && t.cookies && "object" == typeof t.cookies) for (var n = Object.keys(t.cookies), a = 0; a < n.length; a++) {
    var i = n[a],
      o = String(null == t.cookies[i] ? "" : t.cookies[i]).trim();
    o && "deleted" !== o ? r[i] = o : delete r[i];
  } else if (t && t.cookieHeader) for (var s = parseCookieHeaderToMap(t.cookieHeader), c = Object.keys(s), u = 0; u < c.length; u++) r[c[u]] = s[c[u]];
  for (var d = [], l = Object.keys(r), m = 0; m < l.length && d.length < 30; m++) {
    var h = l[m],
      f = r[h];
    h && f && d.push(h + "=" + f);
  }
  return d.join("; ");
}
function fetchRawJsonAsync(e, t, r) {
  var n = r || 0,
    a = t && t.method || "GET",
    i = {
      "User-Agent": UA,
      Accept: "application/json",
      Referer: t && t.referer || getBaseUrl() + "/"
    };
  if (t && t.headers) for (var o = Object.keys(t.headers), s = 0; s < o.length; s++) void 0 !== t.headers[o[s]] && "" !== t.headers[o[s]] && (i[o[s]] = String(t.headers[o[s]]));
  var c = {
      url: getBaseUrl() + e,
      method: a,
      timeoutMs: t && t.timeoutMs || 12e3,
      headers: i
    },
    u = t && void 0 !== t.cookies ? String(t.cookies || "").trim() : getAuthCookieToken();
  return u && (c.cookies = u), t && void 0 !== t.body && (i["Content-Type"] = "application/json", i.Origin = getBaseUrl(), c.body = "string" == typeof t.body ? t.body : JSON.stringify(t.body)), host.fetchAsync(c).then(function (r) {
    if (!r.ok) {
      if (r.status >= 500 && n < 1 && (!t || !t.noRetry)) return fetchRawJsonAsync(e, t, n + 1);
      var a = new Error("HTTP " + r.status);
      throw a.httpStatus = r.status, a;
    }
    var i;
    try {
      i = JSON.parse(String(r.text || "{}"));
    } catch (e) {
      throw new Error("上游返回非有效 JSON");
    }
    if (i && "number" == typeof i.code && 0 !== i.code) {
      if (t && t.allowErrorJson) return {
        res: r,
        json: i
      };
      var o = makeUserError(i.msg || "上游错误(" + i.code + ")");
      throw o.bizCode = i.code, o;
    }
    return {
      res: r,
      json: i
    };
  }, function (r) {
    if (!(!(n < 1) || t && t.noRetry || r && ("APP_ERROR" === r.code || r.httpStatus >= 400 && r.httpStatus < 500))) return fetchRawJsonAsync(e, t, n + 1);
    throw r;
  });
}
function fetchJsonAsync(e, t) {
  return fetchRawJsonAsync(e, t, 0).then(function (e) {
    return e.json;
  });
}
function collectCover(e) {
  var t = [];
  if (e && e.vod_pic && t.push(e.vod_pic), e && Array.isArray(e.vod_pic_fallbacks)) for (var r = 0; r < e.vod_pic_fallbacks.length; r++) t.push(e.vod_pic_fallbacks[r]);
  e && e.topic_pic && t.push(e.topic_pic);
  for (var n = [], a = Object.create(null), i = 0; i < t.length; i++) {
    var o = absHttpsUrl(t[i]);
    !o || a[o] || /placeholder/i.test(o) || (a[o] = !0, n.push(o));
  }
  return {
    cover: n[0] || "",
    fallbacks: n.slice(1, 4)
  };
}
function parseTags(e) {
  var t = [],
    r = Object.create(null);
  function n(e) {
    for (var n = String(e || "").split(/[,，、/\s|]+/), a = 0; a < n.length; a++) {
      var i = n[a].trim();
      !i || i.length > 16 || r[i] || (r[i] = !0, t.push(i));
    }
  }
  if (e) {
    n(e.vod_class), n(e.vod_tag), e.vod_area && n(e.vod_area), e.vod_year && /^\d{4}$/.test(String(e.vod_year)) && n(e.vod_year);
    var a = TYPE_NAME_MAP[String(e.type_id_1 || e.type_id || "")];
    a && t.length < 2 && n(a);
  }
  return t.slice(0, 6);
}
function parseRemarksEpCount(e, t) {
  var r = String(e || "").match(/(?:全|更新至|第)\s*(\d+)\s*[集期话]/),
    n = r ? toInt(r[1], 0) : 0,
    a = toInt(t, 0);
  return Math.max(1, n, a);
}
function isVodFinished(e) {
  if (!e) return !1;
  if (1 === toInt(e.vod_isend, 0)) return !0;
  if (1 === toInt(e.type_id_1 || e.type_id, 0)) return !0;
  var t = String(e.vod_remarks || "");
  return /(?:完结|已完结|全\d+[集期话]|正片|HD|BD|TC|TS|1080P|4K)/i.test(t);
}
function mapCard(e) {
  var t = Number(e && (e.vod_id || e.id));
  if (!Number.isSafeInteger(t) || t <= 0) return null;
  var r = collectCover(e),
    n = String(e && (e.vod_name || e.title) || "").trim() || String(t),
    a = parseRemarksEpCount(e.vod_remarks, e.vod_total),
    i = toFloat(e.vod_douban_score) || toFloat(e.vod_score),
    o = stripHtml(e.vod_blurb || e.vod_content || e.vod_remarks || ""),
    s = {
      id: t,
      title: n,
      cover: r.cover,
      description: o,
      tags: parseTags(e),
      score: i,
      episode_count: a,
      total_episodes: Math.max(a, toInt(e.vod_total, a)),
      hot: toInt(e.vod_hits, 0),
      like_count: toInt(e.vod_up, 0),
      collect_count: 0,
      comment_count: 0,
      is_finished: isVodFinished(e),
      is_original: 0
    };
  return r.fallbacks.length && (s.cover_fallbacks = r.fallbacks), s;
}
function dedupeCards(e) {
  for (var t = [], r = Object.create(null), n = 0; n < e.length; n++) {
    var a = mapCard(e[n]);
    a && !r[a.id] && (r[a.id] = !0, t.push(a));
  }
  return t;
}
function buildShowPage(e, t, r) {
  var n = dedupeCards(Array.isArray(e && e.items) ? e.items : []),
    a = toInt(e && e.total, 0);
  if (!n.length) return {
    items: [],
    pagination: {
      page: t,
      pages: a > 0 ? Math.ceil(a / PAGE_SIZE) : 0,
      size: r,
      total: a
    }
  };
  a = Math.max(a, n.length);
  var i = Math.ceil(a / PAGE_SIZE);
  return i > 0 && t > i ? {
    items: [],
    pagination: {
      page: t,
      pages: i,
      size: r,
      total: a
    }
  } : {
    items: n,
    pagination: {
      page: t,
      pages: i,
      size: n.length,
      total: a
    }
  };
}
function mapRankItem(e, t) {
  var r = mapCard(e);
  if (!r) return null;
  var n = Math.max(0, toInt(e.vod_hits, 0)),
    a = TYPE_NAME_MAP[String(e.type_id_1 || e.type_id || "")] || "影视",
    i = {
      rank: t + 1,
      video_id: r.id,
      title: r.title,
      cover: r.cover,
      tags: r.tags,
      score: r.score,
      cate_name: a,
      episode_count: r.episode_count,
      is_finished: r.is_finished,
      metric_label: n > 0 ? "人气" : "热度",
      metric_value: n || 1e3 - 10 * t,
      metrics: {
        collect: 0,
        comment: 0,
        like: r.like_count,
        play: n
      }
    };
  return r.cover_fallbacks && r.cover_fallbacks.length && (i.cover_fallbacks = r.cover_fallbacks), i;
}
function parseHttpsOriginParts(e) {
  var t = String(e || "").trim().match(/^https:\/\/([^\/:?#]+)(?::(\d+))?(?:[\/?#]|$)/i);
  if (!t) return null;
  var r = t[1].toLowerCase().replace(/\.$/, ""),
    n = t[2] ? t[2] : "";
  return {
    hostname: r,
    port: n && "443" !== n ? n : "",
    origin: "https://" + r + (n && "443" !== n ? ":" + n : "")
  };
}
function originAllowedInList(e, t) {
  if (!Array.isArray(t) || !t.length) return !1;
  var r = parseHttpsOriginParts(e);
  if (!r) return !1;
  for (var n = r.hostname, a = 0; a < t.length; a++) {
    var i = String(t[a] || "").trim().toLowerCase();
    if (i) if (0 === i.indexOf("https://*.")) {
      if (r.port) continue;
      var o = i.slice(10);
      if (n.length > o.length + 1 && n.slice(-(o.length + 1)) === "." + o) return !0;
    } else if (i === r.origin) return !0;
  }
  return !1;
}
function normalizeUrlAssetKey(e) {
  var t = String(e || "").trim().match(/^(https:\/\/[^?#]+)/i);
  return t ? t[1].toLowerCase() : String(e || "").trim();
}
function getLineFamilyKey(e, t) {
  var host = String(t && t.host || "").trim().toLowerCase(),
    r = String(e && e.provider_id || "").trim().toLowerCase(),
    n = String(e && (e.line_name || e.play_from) || "").trim().toLowerCase(),
    a = n + " " + r + " " + host;
  return /西瓜|xigua|xgplay/i.test(a) ? "f:xigua" : /iqiyi|iqym3u8|ly166/i.test(a) ? "f:iqiyi" : /360资源|360zy|zy360|maowushi/i.test(a) ? "f:360" : /1080zyk|yyzy1080|yzzy/i.test(a) ? "f:1080zyk" : /无水印|wsym3u8|wsyzy/i.test(a) ? "f:wsy" : /modu/i.test(a) ? "f:modu" : /jinying|kuktxu/i.test(a) ? "f:jinying" : /ikm3u8|bfikun/i.test(a) ? "f:ik" : /红牛|hnm3u8|bfvvs/i.test(a) ? "f:hn" : /非凡|ffm3u8|ffzy/i.test(a) ? "f:ff" : /dytt/i.test(a) ? "f:dytt" : /lzm3u8|lzcdn|lfthirtytwo/i.test(a) ? "f:lz" : /u酷|ukm3u8|ukubf/i.test(a) ? "f:uk" : /zuida/i.test(a) ? "f:zuida" : /1080p-官方d|qd官方|\bdong\b|jimaoys92/i.test(a) ? "f:official-d" : /1080p-官方s|bytevod-lv3/i.test(a) ? "f:official-s" : /1080p-官方z/i.test(a) ? "f:official-z" : /官方v/i.test(a) ? "f:official-v" : host ? "h:" + host : r ? "p:" + r : n ? "n:" + n : "id:" + String(e && e.line_id);
}
function formatLineLabel(e, t) {
  var r = String(e && (e.line_name || e.play_from) || "").trim();
  if (!(r = r.replace(/[<>]/g, "").replace(/线路/g, "").replace(/\s+/g, " ").trim())) return "源" + (t + 1);
  var n = "",
    a = r.match(/(国语|粤语|英语|日语|韩语|普通话|原声)/);
  a && (n = a[1]);
  var i = r;
  return (i = /^(?:360zy|360资源)\b/i.test(r) ? "360" : /^(?:iqym3u8|iqiyi资源)\b/i.test(r) ? "爱奇艺" : /^(?:wsym3u8|无水印资源)\b/i.test(r) ? "无水印" : /^jinyingm3u8\b/i.test(r) ? "金鹰" : /^modum3u8\b/i.test(r) ? "魔都" : /^ikm3u8\b/i.test(r) ? "爱坤" : /^(?:hnm3u8|红牛资源)\b/i.test(r) ? "红牛" : /^dyttm3u8\b/i.test(r) ? "天堂" : /^(?:ffm3u8|非凡资源)\b/i.test(r) ? "非凡" : /^(?:ukm3u8|u酷资源)\b/i.test(r) ? "U酷" : /^lzm3u8\b/i.test(r) ? "量子" : /^zuidam3u8\b/i.test(r) ? "最大" : /^(?:xiguam3u8|西瓜资源)\b/i.test(r) ? "西瓜" : /^rym3u8\b/i.test(r) ? "如意" : /^wjm3u8\b/i.test(r) ? "无尽" : /^nnm3u8\b/i.test(r) ? "牛牛" : /^jlm3u8\b/i.test(r) ? "极速" : /^索尼资源\b/i.test(r) ? "索尼" : /^mg资源网\b/i.test(r) ? "MG" : /^qd官方$/i.test(r) ? "官方" : r.replace(/资源网/g, "").replace(/资源/g, "").replace(/\s*·\s*/g, "·").replace(/\s+(国语|粤语|英语|日语|韩语|普通话|原声)\b/g, "·$1").replace(/\s+\d+$/g, "").trim()) !== r && n && -1 === i.indexOf(n) && (i =
   i + "·" + n), (i = i.replace(/线路/g, "").trim() || "源" + (t + 1)).length > 24 ? i.slice(0, 24) : i;
}
function buildCanonicalEpisodes(e) {
  if (!Array.isArray(e) || !e.length) return [];
  for (var t = Object.create(null), r = [], n = e.slice().sort(function (e, t) {
      return (t.episodes && t.episodes.length || 0) - (e.episodes && e.episodes.length || 0);
    }), a = 0; a < n.length; a++) {
    var i = n[a].episodes;
    if (Array.isArray(i)) for (var o = 0; o < i.length; o++) {
      var s = i[o],
        c = toInt(s && s.episode_no, 0);
      c <= 0 || t[c] || (t[c] = String(s && s.episode_name || "第" + c + "集").trim() || "第" + c + "集", r.push(c));
    }
  }
  r.sort(function (e, t) {
    return e - t;
  });
  for (var u = [], d = 0; d < r.length; d++) {
    var l = r[d];
    u.push({
      ep_num: l,
      title: t[l],
      duration: 0,
      status: 1
    });
  }
  return u;
}
function findEpisodeInLine(e, t) {
  var r = e && e.episodes;
  if (!Array.isArray(r)) return null;
  for (var n = 0; n < r.length; n++) if (toInt(r[n] && r[n].episode_no, 0) === t) return r[n];
  return null;
}
function selectWebOrderCandidates(e, t, r) {
  for (var n = [], a = Object.create(null), i = [], o = 0; o < e.length; o++) {
    var s = findEpisodeInLine(e[o], t);
    if (s && !(toInt(s.url_id, 0) <= 0)) {
      var c = {
        line: e[o],
        epObj: s,
        epNum: t,
        webIndex: o,
        family: getLineFamilyKey(e[o], s)
      };
      if (a[c.family]) i.push(c);else if (a[c.family] = !0, n.push(c), n.length >= r) break;
    }
  }
  for (var u = 0; u < i.length && n.length < r; u++) n.push(i[u]);
  return n;
}
function resolveOneLine(e, t) {
  var r = getBaseUrl() + "/p/" + e + "-1-" + t.epNum + ".html";
  return fetchJsonAsync("/api/v2/vods/" + e + "/play/ticket", {
    method: "POST",
    referer: r,
    timeoutMs: 8e3,
    noRetry: !0,
    body: {
      vod_id: e,
      line_id: t.line.line_id,
      url_id: t.epObj.url_id,
      source_vod_id: toInt(t.line.source_vod_id, e) || e
    }
  }).then(function (e) {
    var t = e && e.data && e.data.token;
    if (!t) throw new Error("未获取到播放票据");
    return fetchJsonAsync("/api/v2/play/resolve", {
      method: "POST",
      referer: r,
      timeoutMs: 8e3,
      noRetry: !0,
      body: {
        token: t
      }
    });
  }).then(function (e) {
    var r = e && e.data,
      n = absHttpsUrl(r && r.play_url);
    if (!/^https:\/\//i.test(n)) return {
      ok: !1,
      rateLimited: !1,
      error: "线路未返回有效播放地址",
      candidate: t
    };
    var a = String(r && r.media_type || "").toLowerCase();
    return {
      ok: !0,
      rateLimited: !1,
      candidate: t,
      url: n,
      mediaType: a,
      streamKind: /\.m3u8(\?|$)/i.test(n) ? "hls" : "mp4" === a ? "mp4" : "hls",
      probeState: "skipped",
      title: String(t.epObj && t.epObj.episode_name || "第" + t.epNum + "集").trim() || "第" + t.epNum + "集"
    };
  }).catch(function (e) {
    var r = e && e.message ? String(e.message) : "线路解析失败";
    return {
      ok: !1,
      rateLimited: /rate_limited/i.test(r) || e && (429 === e.httpStatus || 40001 === e.bizCode || 40002 === e.bizCode),
      error: r,
      candidate: t
    };
  });
}
function resolveLineBatch(e, t) {
  return Promise.all(t.map(function (t) {
    return resolveOneLine(e, t);
  })).then(function (e) {
    for (var t = !1, r = [], n = Object.create(null), a = 0; a < e.length; a++) if (e[a].rateLimited && (t = !0), e[a].ok) {
      var i = normalizeUrlAssetKey(e[a].url);
      n[i] || (n[i] = !0, r.push(e[a]));
    }
    return {
      items: r,
      rateLimited: t
    };
  });
}
function resolveLineWaves(e, t, r) {
  var n = [],
    a = Object.create(null),
    i = !1;
  return function o(s) {
    if (s >= t.length || i) return Promise.resolve({
      items: n,
      rateLimited: i
    });
    var c = t.slice(s, s + r);
    return resolveLineBatch(e, c).then(function (e) {
      e.rateLimited && (i = !0);
      for (var t = 0; t < e.items.length; t++) {
        var c = normalizeUrlAssetKey(e.items[t].url);
        a[c] || (a[c] = !0, n.push(e.items[t]));
      }
      return i ? {
        items: n,
        rateLimited: !0
      } : o(s + r);
    });
  }(0);
}
function buildQualityList(e) {
  for (var t = host.info && Array.isArray(host.info.mediaOrigins) ? host.info.mediaOrigins : [], r = [], n = 0; n < e.length; n++) {
    var a = e[n];
    t.length && !originAllowedInList(a.url, t) || r.push(a);
  }
  r.length || (r = e.slice()), r.sort(function (e, t) {
    return e.candidate.webIndex - t.candidate.webIndex;
  });
  for (var i = [], o = Object.create(null), s = Object.create(null), c = Object.create(null), u = Object.create(null), d = 0; d < r.length && i.length < 12; d++) {
    var l = r[d],
      m = normalizeUrlAssetKey(l.url);
    if (!o[l.url] && !s[m]) {
      o[l.url] = !0, s[m] = !0;
      for (var h = "line-" + String(l.candidate.line.line_id || d + 1).replace(/[^A-Za-z0-9._-]/g, ""), f = h, g = 2; c[f];) f = h + "-" + g, g++;
      c[f] = !0;
      for (var p = formatLineLabel(l.candidate.line, i.length), v = p, _ = 2; u[v];) v = p + _, _++;
      u[v] = !0;
      var y = "mp4" === l.streamKind ? "MP4" : "hls" === l.streamKind ? "HLS" : "",
        k = {
          id: f,
          label: v,
          url: l.url
        };
      0 === i.length && (k.default = !0), y && y.toLowerCase() !== v.toLowerCase() && (k.badge = y), i.push({
        quality: k,
        raw: l
      });
    }
  }
  return i;
}
function mapTopicCard(e) {
  var t = toInt(e && e.topic_id, 0);
  if (t <= 0) return null;
  var r = String(e && e.topic_rel_vod || "").split(",").filter(Boolean),
    n = collectCover(e);
  return {
    id: t,
    slug: String(t),
    title: String(e && e.topic_name || "专题 " + t).trim(),
    cover: n.cover,
    intro: stripHtml(e && (e.topic_blurb || e.topic_sub || e.topic_content) || ""),
    video_count: r.length || 24
  };
}
function formatTime(e) {
  if (!e) return "";
  if ("string" == typeof e) return e.trim();
  var t = Number(e);
  if (!t || isNaN(t)) return "";
  var r = new Date(t > 1e12 ? t : 1e3 * t),
    n = r.getUTCFullYear(),
    a = String(r.getUTCMonth() + 1),
    i = String(r.getUTCDate());
  return n + "-" + (a.length < 2 ? "0" + a : a) + "-" + (i.length < 2 ? "0" + i : i);
}
function mapComment(e) {
  var t = toInt(e && (e.id || e.comment_id), 0);
  if (t <= 0) return null;
  var r = String(e && (e.user_name || e.nickname || e.author || "剧友") || "剧友").trim(),
    n = stripHtml(e && (e.content || e.text || "") || "");
  if (!n) return null;
  var a = formatTime(e.created_at || e.time || e.created_time);
  return {
    id: t,
    user_id: Math.max(0, toInt(e.user_id, 0)),
    nickname: r,
    avatar: absHttpsUrl(e.avatar || ""),
    avatar_color: "#4f46e5",
    text: n,
    time: a || "刚刚",
    created_at: a || "",
    like_count: Math.max(0, toInt(e.like_count, 0)),
    liked: Boolean(e.liked),
    reply_count: Math.max(0, toInt(e.reply_count, 0)),
    reply_id: Math.max(0, toInt(e.parent_id || e.reply_id, 0))
  };
}
function fetchAuthHandshake(e) {
  return fetchRawJsonAsync("/api/v2/auth/me", {
    method: "GET",
    referer: getBaseUrl() + "/user/",
    cookies: e || "",
    noRetry: !0
  }).then(function (t) {
    var r = t.json && t.json.data || {};
    return {
      data: r,
      csrf: String(r.csrf_token || ""),
      watchContext: String(r.watch_context || ""),
      cookies: mergeCookieMaps(e || "", t.res)
    };
  });
}
function fetchCloudInteractionState(e, t) {
  var r = t ? {
      "X-Watch-Context": t
    } : {},
    n = fetchJsonAsync("/api/v2/watch/favorites?limit=12&cursor=0", {
      method: "GET",
      referer: getBaseUrl() + "/user/",
      cookies: e,
      headers: r,
      noRetry: !0
    }).then(function (e) {
      for (var t = e && e.data || {}, r = Array.isArray(t.items) ? t.items : [], n = [], a = 0; a < r.length; a++) {
        var i = toInt(r[a] && r[a].vod_id, 0);
        i > 0 && n.push(i);
      }
      return {
        ids: n,
        total: Math.max(n.length, toInt(t.total, 0))
      };
    }).catch(function () {
      return null;
    }),
    a = fetchJsonAsync("/api/v2/watch/wants?limit=12&cursor=0", {
      method: "GET",
      referer: getBaseUrl() + "/user/",
      cookies: e,
      headers: r,
      noRetry: !0
    }).then(function (e) {
      for (var t = e && e.data || {}, r = Array.isArray(t.items) ? t.items : [], n = [], a = 0; a < r.length; a++) {
        var i = toInt(r[a] && r[a].vod_id, 0);
        i > 0 && n.push(i);
      }
      return {
        ids: n,
        total: Math.max(n.length, toInt(t.total, 0))
      };
    }).catch(function () {
      return null;
    });
  return Promise.all([n, a]).then(function (e) {
    var t = e[0],
      r = e[1],
      n = {};
    return t && (n.favorite_video_ids = t.ids), r && (n.like_video_ids = r.ids), {
      interactions: n,
      collectCount: t ? t.total : 0,
      likeCount: r ? r.total : 0
    };
  });
}
function buildAuthUserProfile(e, t, r, n) {
  var a = toInt(e && e.user_id, 0),
    i = String(e && e.user_name || t || "").trim() || "user_" + a;
  return {
    id: a,
    username: i,
    nickname: String(e && (e.user_nick_name || e.nickname || e.user_name) || i).trim(),
    avatar: absHttpsUrl(e && e.user_portrait || ""),
    avatar_color: "#4f46e5",
    counts: {
      like: Math.max(0, toInt(n, 0)),
      collect: Math.max(0, toInt(r, 0))
    }
  };
}
function requireAuthSession() {
  var e = getAuthCookieToken();
  return e ? fetchAuthHandshake(e).then(function (e) {
    var t = e.data || {},
      r = toInt(t.user_id, 0);
    if (1 !== toInt(t.is_login, 0) || r <= 0) throw new Error("HTTP 401: 登录已失效，请重新登录");
    return {
      data: t,
      uid: r,
      csrf: e.csrf,
      watchContext: e.watchContext,
      cookies: e.cookies
    };
  }) : Promise.reject(new Error("HTTP 401: 请先登录账号"));
}
function formatHistoryIsoTime(e) {
  var t = Number(e);
  return !t || isNaN(t) ? new Date().toISOString() : new Date(t > 1e12 ? t : 1e3 * t).toISOString();
}
!function () {
  for (var e = 0; e < TAG_GROUPS.length; e++) for (var t = TAG_GROUPS[e], r = 0; r < t.tags.length; r++) {
    var n = t.tags[r];
    TAG_LOOKUP[n.name] = {
      typeId: String(n.cate_id),
      cls: n.name
    }, TAG_LOOKUP[n.slug] = {
      typeId: String(n.cate_id),
      cls: n.name
    };
  }
}(), module.exports = {
  init: function () {
    return {
      ok: !0
    };
  },
  home: function (e) {
    var t = Math.max(1, toInt(e && e.page, 1)),
      r = Math.min(40, Math.max(1, toInt(e && e.size, PAGE_SIZE)));
    return 1 === t ? fetchJsonAsync("/api/v2/page/home").then(function (e) {
      for (var t = e && e.data && e.data.payload || {}, r = Array.isArray(t.modules) ? t.modules : [], n = [], a = 0; a < r.length; a++) if (Array.isArray(r[a].items)) for (var i = 0; i < r[a].items.length; i++) n.push(r[a].items[i]);
      var o = dedupeCards(n),
        s = Math.max(toInt(t.stats && t.stats.total, 0), o.length);
      return {
        items: o,
        pagination: {
          page: 1,
          pages: Math.min(100, Math.max(2, Math.ceil(s / PAGE_SIZE))),
          size: o.length,
          total: s
        }
      };
    }) : t > 100 ? Promise.resolve({
      items: [],
      pagination: {
        page: t,
        pages: 100,
        size: r,
        total: 2400
      }
    }) : fetchJsonAsync("/api/v2/page/show?id=1&by=time&page=" + t).then(function (e) {
      var n = buildShowPage(e && e.data && e.data.payload || {}, t, r);
      return n.pagination.pages = Math.min(100, n.pagination.pages || 100), n;
    });
  },
  search: function (e) {
    var t = String(e && e.q || "").trim(),
      r = Math.max(1, toInt(e && e.page, 1)),
      n = Math.min(40, Math.max(1, toInt(e && e.size, PAGE_SIZE)));
    return t ? fetchJsonAsync("/api/v2/page/search?wd=" + encodeURIComponent(t) + "&page=" + r).then(function (e) {
      var a = e && e.data && e.data.payload || {},
        i = dedupeCards(Array.isArray(a.items) ? a.items : []),
        o = toInt(a.total, 0);
      if (!i.length || o <= 0) return {
        keyword: t,
        items: [],
        pagination: {
          page: r,
          pages: o > 0 ? Math.ceil(o / PAGE_SIZE) : 0,
          size: n,
          total: i.length ? o : 0
        }
      };
      var s = Math.max(1, Math.ceil(o / PAGE_SIZE));
      return r > s && (i = []), {
        keyword: t,
        items: i,
        pagination: {
          page: r,
          pages: s,
          size: i.length || n,
          total: o
        }
      };
    }) : Promise.resolve({
      keyword: "",
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: n,
        total: 0
      }
    });
  },
  categories: function () {
    return fetchJsonAsync("/api/v2/page/home").then(function (e) {
      var t = e && e.data && e.data.payload && e.data.payload.types;
      if (!Array.isArray(t) || !t.length) return {
        items: CHANNELS
      };
      for (var r = [], n = 0; n < t.length; n++) {
        var a = String(toInt(t[n] && t[n].type_id, 0)),
          i = String(t[n] && t[n].type_name || "").trim();
        "0" !== a && i && r.push({
          id: a,
          name: i
        });
      }
      return {
        items: r.length ? r : CHANNELS
      };
    }).catch(function () {
      return {
        items: CHANNELS
      };
    });
  },
  category: function (e) {
    var t = String(e && e.cate || "1").trim(),
      r = Math.max(1, toInt(e && e.page, 1)),
      n = Math.min(40, Math.max(1, toInt(e && e.size, PAGE_SIZE))),
      a = String(e && e.sort || "").trim(),
      i = String(e && e.order || "").trim();
    if ("latest" === t || "hot" === t) return 1 === r ? fetchJsonAsync("/api/v2/page/home").then(function (e) {
      for (var r = e && e.data && e.data.payload && e.data.payload.modules || [], a = null, i = 0; i < r.length; i++) if (r[i].module === t) {
        a = r[i];
        break;
      }
      var o = dedupeCards(a && a.items || []);
      return {
        items: o,
        pagination: {
          page: 1,
          pages: o.length ? 50 : 0,
          size: o.length || n,
          total: o.length ? 1200 : 0
        }
      };
    }) : fetchJsonAsync("/api/v2/page/show?id=" + ("hot" === t ? "2" : "1") + "&by=" + ("hot" === t ? "hits" : "time") + "&page=" + r).then(function (e) {
      return buildShowPage(e && e.data && e.data.payload, r, n);
    });
    var o = TYPE_NAME_MAP[t] ? t : "1",
      s = "time",
      c = "";
    "hits" === i || "hits" === a || "hot" === a ? s = "hits" : "time" !== i && "time" !== a && "latest" !== a || (s = "time"), a && "全部" !== a && "time" !== a && "hits" !== a && "latest" !== a && "hot" !== a && (c = a);
    var u = "/api/v2/page/show?id=" + encodeURIComponent(o) + "&by=" + s + "&page=" + r;
    return c && (u += "&class=" + encodeURIComponent(c)), fetchJsonAsync(u).then(function (e) {
      return buildShowPage(e && e.data && e.data.payload, r, n);
    });
  },
  topics: function () {
    return fetchJsonAsync("/api/v2/page/topic").then(function (e) {
      for (var t = e && e.data && e.data.payload && e.data.payload.topics || [], r = [], n = 0; n < t.length; n++) {
        var a = mapTopicCard(t[n]);
        a && r.push(a);
      }
      return {
        items: r
      };
    });
  },
  topic: function (e) {
    var t = toInt(String(e && e.slug || "").trim().replace(/[^\d]/g, ""), 0),
      r = Math.max(1, toInt(e && e.page, 1)),
      n = Math.min(40, Math.max(1, toInt(e && e.size, PAGE_SIZE)));
    if (t <= 0) throw makeUserError("无效专题编号");
    return fetchJsonAsync("/api/v2/page/topic?id=" + t).then(function (e) {
      var a = e && e.data && e.data.payload || {},
        i = a.topic;
      if (!i || !i.topic_id) throw makeUserError("未找到该专题");
      var o = mapTopicCard(i),
        s = String(i.topic_rel_vod || "").split(",").map(function (e) {
          return toInt(e, 0);
        }).filter(function (e) {
          return e > 0;
        }),
        c = Math.max(s.length, a.items && a.items.length || 0),
        u = c > 0 ? Math.ceil(c / PAGE_SIZE) : 0;
      if (1 === r) {
        var d = dedupeCards(a.items || []);
        return {
          topic: o,
          videos: {
            items: d,
            pagination: {
              page: 1,
              pages: u,
              size: d.length || n,
              total: c
            }
          }
        };
      }
      var l = (r - 1) * PAGE_SIZE - 1;
      if (l >= s.length || r > u) return {
        topic: o,
        videos: {
          items: [],
          pagination: {
            page: r,
            pages: u,
            size: n,
            total: c
          }
        }
      };
      var m = s[l];
      return fetchJsonAsync("/api/v2/page/topic?id=" + t + "&after=" + m).then(function (e) {
        var t = dedupeCards((e && e.data && e.data.payload || {}).items || []);
        return {
          topic: o,
          videos: {
            items: t,
            pagination: {
              page: r,
              pages: u,
              size: t.length || n,
              total: c
            }
          }
        };
      });
    });
  },
  tags: function () {
    return Promise.resolve({
      categories: TAG_GROUPS
    });
  },
  hotTags: function () {
    return Promise.resolve({
      items: [{
        name: "动作",
        slug: "1:动作"
      }, {
        name: "科幻",
        slug: "1:科幻"
      }, {
        name: "悬疑",
        slug: "1:悬疑"
      }, {
        name: "古装",
        slug: "2:古装"
      }, {
        name: "都市",
        slug: "2:都市"
      }, {
        name: "真人秀",
        slug: "3:真人秀"
      }, {
        name: "热血",
        slug: "4:热血"
      }, {
        name: "穿越",
        slug: "36:穿越"
      }, {
        name: "足球",
        slug: "38:足球"
      }, {
        name: "历史",
        slug: "20:历史"
      }, {
        name: "喜剧",
        slug: "1:喜剧"
      }, {
        name: "犯罪",
        slug: "1:犯罪"
      }]
    });
  },
  tagVideos: function (e) {
    var t = String(e && e.tag || "").trim(),
      r = Math.max(1, toInt(e && e.page, 1)),
      n = Math.min(40, Math.max(1, toInt(e && e.size, PAGE_SIZE))),
      a = String(e && e.sort || "").trim();
    if (!t) return Promise.resolve({
      items: [],
      pagination: {
        page: r,
        pages: 0,
        size: n,
        total: 0
      }
    });
    var i = "hits" === a || "hot" === a ? "hits" : "time",
      o = TAG_LOOKUP[t];
    return o ? fetchJsonAsync("/api/v2/page/show?id=" + o.typeId + "&class=" + encodeURIComponent(o.cls) + "&by=" + i + "&page=" + r).then(function (e) {
      return buildShowPage(e && e.data && e.data.payload, r, n);
    }) : fetchJsonAsync("/api/v2/page/search?wd=" + encodeURIComponent(t) + "&page=" + r).then(function (e) {
      return buildShowPage(e && e.data && e.data.payload, r, n);
    });
  },
  rank: function (e) {
    var t = String(e && e.kind || "hot").trim();
    return "recommend" === t ? fetchJsonAsync("/api/v2/page/home").then(function (e) {
      for (var t = e && e.data && e.data.payload && e.data.payload.modules || [], r = null, n = 0; n < t.length; n++) if ("hot" === t[n].module) {
        r = t[n];
        break;
      }
      for (var a = r && r.items || [], i = [], o = 0; o < a.length; o++) {
        var s = mapRankItem(a[o], i.length);
        s && i.push(s);
      }
      return {
        type: "recommend",
        items: i
      };
    }) : fetchJsonAsync("/api/v2/page/show?id=" + ("potential" === t ? "1" : "2") + "&by=hits&page=1").then(function (e) {
      for (var r = e && e.data && e.data.payload && e.data.payload.items || [], n = [], a = 0; a < r.length; a++) {
        var i = mapRankItem(r[a], n.length);
        i && n.push(i);
      }
      return {
        type: "potential" === t ? "potential" : "hot",
        items: n
      };
    });
  },
  searchHot: function () {
    return fetchJsonAsync("/api/v2/page/home").then(function (e) {
      for (var t = e && e.data && e.data.payload && e.data.payload.modules || [], r = null, n = 0; n < t.length; n++) if ("hot" === t[n].module) {
        r = t[n];
        break;
      }
      for (var a = r && r.items || [], i = [], o = Object.create(null), s = 0; s < a.length && i.length < 15; s++) {
        var c = a[s],
          u = toInt(c && c.vod_id, 0),
          d = String(c && c.vod_name || "").trim();
        if (!(u <= 0 || !d || o[u])) {
          o[u] = !0;
          var l = toInt(c.vod_hits, 0),
            m = l > 0 ? l + " 热度" : String(c.vod_remarks || "").trim() || "热播";
          i.push({
            video_id: u,
            title: d,
            plays: m
          });
        }
      }
      return {
        items: i
      };
    });
  },
  detail: function (e) {
    var t = Number(e && e.id);
    if (!Number.isSafeInteger(t) || t <= 0) throw makeUserError("无效影片编号");
    return fetchJsonAsync("/api/v2/page/detail?id=" + t).then(function (e) {
      var r = e && e.data,
        n = r && r.vod;
      if (!n || !n.vod_id) throw makeUserError("未找到该影片");
      var a = collectCover(n),
        i = buildCanonicalEpisodes(r.playlist);
      if (!i.length) throw makeUserError("该影片暂无可用播放分集");
      var o = String(n.vod_director || "").split(/[,，/\s]+/).filter(Boolean)[0] || String(r.type_name || TYPE_NAME_MAP[String(n.type_id_1 || n.type_id || "")] || "剧场TV"),
        s = toFloat(n.vod_douban_score) || toFloat(n.vod_score),
        c = stripHtml(n.vod_content || n.vod_blurb || ""),
        u = [];
      n.vod_year && u.push(n.vod_year), n.vod_area && u.push(n.vod_area), n.vod_actor && u.push("主演：" + String(n.vod_actor).split(",").slice(0, 5).join(" / ")), !c && u.length && (c = u.join(" · "));
      var d = {
        id: t,
        title: String(n.vod_name || t).trim(),
        description: c,
        cover: a.cover,
        tags: parseTags(n),
        score: s,
        episode_count: i.length,
        total_episodes: Math.max(i.length, toInt(n.vod_total, i.length)),
        episodes: i,
        counts: {
          like: toInt(n.vod_up, 0),
          collect: 0,
          comment: 0,
          hot: toInt(n.vod_hits, 0)
        },
        author: {
          id: Math.max(1, toInt(n.type_id_1 || n.type_id, 1)),
          name: o,
          avatar: ""
        },
        duration: 0,
        is_finished: isVodFinished(n),
        is_original: 0
      };
      return a.fallbacks.length && (d.cover_fallbacks = a.fallbacks), d;
    });
  },
  related: function (e) {
    var t = Number(e && e.id);
    if (!Number.isSafeInteger(t) || t <= 0) throw makeUserError("无效影片编号");
    return fetchJsonAsync("/api/v2/page/detail?id=" + t).then(function (e) {
      return {
        items: dedupeCards(e && e.data && e.data.related || []).filter(function (e) {
          return e.id !== t;
        })
      };
    });
  },
  comments: function (e) {
    var t = Number(e && e.id),
      r = Math.max(1, toInt(e && e.ep, 1)),
      n = Math.max(1, toInt(e && e.page, 1)),
      a = Math.min(50, Math.max(1, toInt(e && e.size, 20)));
    if (!Number.isSafeInteger(t) || t <= 0) throw makeUserError("无效影片编号");
    return fetchJsonAsync("/api/v2/page/detail?id=" + t).then(function (e) {
      var i = e && e.data && e.data.playlist || [],
        o = i.length ? toInt(i[0].line_id, 0) : 0;
      return o <= 0 || n > 1 ? {
        ep: r,
        items: [],
        pagination: {
          page: n,
          pages: 0,
          size: a,
          total: 0
        }
      } : fetchJsonAsync("/api/v2/discussion/comments?vod_id=" + t + "&line_id=" + o + "&episode_no=" + r + "&limit=" + a).then(function (e) {
        for (var t = e && e.data && e.data.items || [], i = [], o = 0; o < t.length; o++) {
          var s = mapComment(t[o]);
          s && i.push(s);
        }
        return {
          ep: r,
          items: i,
          pagination: {
            page: n,
            pages: i.length ? 1 : 0,
            size: a,
            total: i.length
          }
        };
      });
    });
  },
  playback: function (e) {
    var t = Number(e && e.id),
      r = toInt(e && e.ep, 1);
    if (!Number.isSafeInteger(t) || t <= 0) throw makeUserError("无效影片编号");
    if (!Number.isSafeInteger(r) || r <= 0) throw makeUserError("无效分集编号");
    return fetchJsonAsync("/api/v2/page/detail?id=" + t).then(function (e) {
      var n = e && e.data,
        a = n && n.vod;
      if (!a || !a.vod_id) throw makeUserError("未找到该影片");
      var i = Array.isArray(n.playlist) ? n.playlist : [],
        o = getAuthCookieToken() ? 12 : 8,
        s = selectWebOrderCandidates(i, r, o);
      if (!s.length) throw makeUserError("未找到第 " + r + " 集的播放源");
      return resolveLineWaves(t, s, 4).then(function (e) {
        var n = buildQualityList(e.items);
        if (!n.length) {
          if (e.rateLimited) throw makeUserError("播放解析请求过于频繁，请稍后重试或登录账号提升额度");
          throw makeUserError("未找到可用的播放地址");
        }
        for (var a = n[0], i = [], o = 0; o < n.length; o++) i.push(n[o].quality);
        return {
          id: t,
          ep: r,
          title: a.raw.title,
          duration: 0,
          video_url: a.quality.url,
          streams: {
            main: a.quality.url
          },
          qualities: i,
          headers: {
            "User-Agent": UA
          }
        };
      });
    });
  },
  login: function (e) {
    var t = e && e.fields || {},
      r = String(e && e.username || t.username || "").trim(),
      n = String(e && e.password || t.password || "");
    if (!r || !n) throw makeUserError("请输入用户名和密码");
    if (r.length < 2 || r.length > 64 || /[\s<>]/.test(r)) throw makeUserError("用户名或邮箱格式无效");
    if (n.length < 6) throw makeUserError("密码长度至少 6 位");
    return fetchAuthHandshake("").then(function (e) {
      return fetchRawJsonAsync("/api/v2/auth/login", {
        method: "POST",
        referer: getBaseUrl() + "/user/",
        cookies: e.cookies,
        headers: {
          "X-CSRF-Token": e.csrf
        },
        body: {
          user_name: r,
          user_pwd: n
        },
        noRetry: !0
      }).then(function (t) {
        return fetchAuthHandshake(mergeCookieMaps(e.cookies, t.res)).then(function (e) {
          var t = e.data || {},
            n = toInt(t.user_id, 0);
          if (1 !== toInt(t.is_login, 0) || n <= 0 || !e.cookies) throw makeUserError("登录未生效，请检查账号和密码");
          return fetchCloudInteractionState(e.cookies, e.watchContext).then(function (n) {
            var a = {
              token: e.cookies,
              user: buildAuthUserProfile(t, r, n.collectCount, n.likeCount)
            };
            return Object.keys(n.interactions).length && (a.interactions = n.interactions), a;
          });
        });
      });
    });
  },
  register: function (e) {
    var t = e && e.fields || {},
      r = String(e && e.username || t.username || "").trim(),
      n = String(e && e.password || t.password || ""),
      a = String(t.confirm_password || e && e.confirm_password || n),
      i = String(e && e.email || t.email || "").trim();
    if (!/^[A-Za-z0-9]{6,30}$/.test(r)) throw makeUserError("注册用户名需为 6-30 位英文字母或数字");
    if (n.length < 8) throw makeUserError("注册密码长度至少 8 位");
    if (n !== a) throw makeUserError("两次输入的密码不一致");
    if (i && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(i)) throw makeUserError("请输入有效的邮箱地址");
    var o = {
      user_name: r,
      user_pwd: n,
      user_pwd2: a
    };
    return i && (o.user_email = i), fetchAuthHandshake("").then(function (e) {
      return fetchRawJsonAsync("/api/v2/auth/register", {
        method: "POST",
        referer: getBaseUrl() + "/user/",
        cookies: e.cookies,
        headers: {
          "X-CSRF-Token": e.csrf
        },
        body: o,
        noRetry: !0
      }).then(function (t) {
        return fetchAuthHandshake(mergeCookieMaps(e.cookies, t.res)).then(function (e) {
          var t = e.data || {},
            n = toInt(t.user_id, 0);
          if (1 !== toInt(t.is_login, 0) || n <= 0 || !e.cookies) throw makeUserError("注册已完成，请使用新账号登录");
          return fetchCloudInteractionState(e.cookies, e.watchContext).then(function (n) {
            var a = {
              token: e.cookies,
              user: buildAuthUserProfile(t, r, n.collectCount, n.likeCount)
            };
            return Object.keys(n.interactions).length && (a.interactions = n.interactions), a;
          });
        });
      });
    });
  },
  me: function () {
    return requireAuthSession().then(function (e) {
      return fetchCloudInteractionState(e.cookies, e.watchContext).then(function (t) {
        var r = {
          user: buildAuthUserProfile(e.data, "", t.collectCount, t.likeCount)
        };
        return Object.keys(t.interactions).length && (r.interactions = t.interactions), r;
      });
    });
  },
  logout: function () {
    var e = getAuthCookieToken();
    return e ? fetchAuthHandshake(e).then(function (e) {
      return e.csrf ? fetchRawJsonAsync("/api/v2/auth/logout", {
        method: "POST",
        referer: getBaseUrl() + "/user/",
        cookies: e.cookies,
        headers: {
          "X-CSRF-Token": e.csrf
        },
        body: {},
        noRetry: !0,
        allowErrorJson: !0
      }).then(function () {
        return {
          ok: !0
        };
      }) : {
        ok: !0
      };
    }).catch(function () {
      return {
        ok: !0
      };
    }) : Promise.resolve({
      ok: !0
    });
  },
  collect: function (e) {
    var t = Number(e && e.id),
      r = Boolean(e && e.on);
    if (!Number.isSafeInteger(t) || t <= 0) throw makeUserError("无效影片编号");
    return requireAuthSession().then(function (e) {
      return fetchJsonAsync(r ? "/api/v2/watch/favorite" : "/api/v2/watch/favorite/delete", {
        method: "POST",
        referer: getBaseUrl() + "/v/" + t + "-v.html",
        cookies: e.cookies,
        headers: {
          "X-CSRF-Token": e.csrf,
          "X-Watch-Context": e.watchContext
        },
        body: {
          vod_id: t
        },
        noRetry: !0
      }).then(function () {
        return {
          ok: !0,
          on: r
        };
      });
    });
  },
  like: function (e) {
    var t = Number(e && e.id),
      r = Boolean(e && e.on);
    if (!Number.isSafeInteger(t) || t <= 0) throw makeUserError("无效影片编号");
    return requireAuthSession().then(function (e) {
      return fetchJsonAsync(r ? "/api/v2/watch/want" : "/api/v2/watch/want/delete", {
        method: "POST",
        referer: getBaseUrl() + "/v/" + t + "-v.html",
        cookies: e.cookies,
        headers: {
          "X-CSRF-Token": e.csrf,
          "X-Watch-Context": e.watchContext
        },
        body: {
          vod_id: t
        },
        noRetry: !0
      }).then(function () {
        return {
          ok: !0,
          on: r
        };
      });
    });
  },
  accountHistory: function (e) {
    var t = Math.max(1, toInt(e && e.page, 1)),
      r = Math.min(24, Math.max(1, toInt(e && e.size, 20)));
    return requireAuthSession().then(function (e) {
      return t > 1 ? {
        items: [],
        pagination: {
          page: t,
          pages: 1,
          size: r,
          total: 0
        }
      } : fetchJsonAsync("/api/v2/watch/continue?limit=" + r + "&cursor=0", {
        method: "GET",
        referer: getBaseUrl() + "/user/",
        cookies: e.cookies,
        headers: e.watchContext ? {
          "X-Watch-Context": e.watchContext
        } : {},
        noRetry: !0
      }).then(function (e) {
        for (var t = e && e.data || {}, n = Array.isArray(t.items) ? t.items : [], a = [], i = 0; i < n.length; i++) {
          var o = n[i],
            s = toInt(o && o.vod_id, 0);
          s <= 0 || a.push({
            id: s,
            video_id: s,
            target_type: "video",
            last_ep: Math.max(1, toInt(o.nid, 1)),
            updated_at: formatHistoryIsoTime(o.time)
          });
        }
        var c = Math.max(a.length, toInt(t.total, 0));
        return {
          items: a,
          pagination: {
            page: 1,
            pages: c > 0 ? 1 : 0,
            size: r,
            total: c
          }
        };
      });
    });
  },
  accountHistoryRecord: function (e) {
    var t = Number(e && e.videoId),
      r = Math.max(1, toInt(e && e.ep, 1));
    return !Number.isSafeInteger(t) || t <= 0 ? Promise.resolve({
      ok: !0
    }) : requireAuthSession().then(function (e) {
      return fetchJsonAsync("/api/v2/watch/progress", {
        method: "POST",
        referer: getBaseUrl() + "/p/" + t + "-1-" + r + ".html",
        cookies: e.cookies,
        headers: {
          "X-CSRF-Token": e.csrf,
          "X-Watch-Context": e.watchContext
        },
        body: {
          vod_id: t,
          sid: 1,
          nid: r,
          point: 1,
          duration: 0,
          explicit: !0,
          revision: 0
        },
        noRetry: !0
      }).then(function () {
        return {
          ok: !0
        };
      });
    });
  },
  accountHistoryDelete: function (e) {
    for (var t = Array.isArray(e && e.ids) ? e.ids : [], r = [], n = 0; n < t.length && r.length < 200; n++) {
      var a = toInt(t[n], 0);
      a > 0 && r.push(a);
    }
    return r.length ? requireAuthSession().then(function (e) {
      for (var t = Promise.resolve(), n = 0; n < r.length; n++) (function (r) {
        t = t.then(function () {
          return fetchJsonAsync("/api/v2/watch/delete", {
            method: "POST",
            referer: getBaseUrl() + "/user/",
            cookies: e.cookies,
            headers: {
              "X-CSRF-Token": e.csrf,
              "X-Watch-Context": e.watchContext
            },
            body: {
              vod_id: r
            },
            noRetry: !0
          });
        });
      })(r[n]);
      return t.then(function () {
        return {
          ok: !0
        };
      });
    }) : Promise.resolve({
      ok: !0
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