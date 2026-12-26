(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "dduotv";
var __hgInfo = {
  "name": "多多影视",
  "origins": [
    "https://dduotv01.top",
    "https://323433ssdfd.top",
    "https://duoduosdf12223234334.top",
    "https://xds2435u23422342342u.top",
    "https://*.bfvvs.com",
    "https://*.modujx10.com",
    "https://*.modujx11.com",
    "https://*.modujx12.com",
    "https://*.modujx13.com",
    "https://*.modujx14.com",
    "https://*.modujx15.com",
    "https://*.modujx16.com",
    "https://*.modujx17.com",
    "https://*.modujx18.com",
    "https://*.ryplay1.com",
    "https://*.ryplay3.com",
    "https://*.ryplay4.com",
    "https://*.ryplay7.com",
    "https://*.ryplay10.com",
    "https://*.ryplay11.com",
    "https://*.ryplay12.com",
    "https://*.ryplay14.com",
    "https://*.ryplay15.com",
    "https://*.ryplay16.com",
    "https://*.ryplay17.com",
    "https://*.ryiplay18.com",
    "https://*.ryiplay19.com",
    "https://*.ryiplay20.com",
    "https://*.ryiplay21.com"
  ],
  "mediaOrigins": [
    "https://gimg0.baidu.com",
    "https://*.music.126.net",
    "https://*.hitv.com",
    "https://*.hdslb.com",
    "https://*.qpic.cn",
    "https://*.ykimg.com",
    "https://*.doubanio.com",
    "https://*.ffeiimg.com",
    "https://*.dytt-img.com",
    "https://bfikuncdn.com",
    "https://*.bfikuncdn.com",
    "https://kkzycdn.com",
    "https://*.kkzycdn.com",
    "https://*.bfvvs.com",
    "https://*.ymuuy.com",
    "https://*.ryplay1.com",
    "https://*.ryplay3.com",
    "https://*.ryplay4.com",
    "https://*.ryplay7.com",
    "https://*.ryplay10.com",
    "https://*.ryplay11.com",
    "https://*.ryplay12.com",
    "https://*.ryplay14.com",
    "https://*.ryplay17.com",
    "https://*.ryiplay18.com",
    "https://*.ryiplay21.com",
    "https://*.modujx10.com",
    "https://*.modujx11.com",
    "https://*.modujx12.com",
    "https://*.modujx13.com",
    "https://*.modujx14.com",
    "https://*.modujx16.com",
    "https://*.modujx17.com",
    "https://*.jisuzyv.com",
    "https://*.xluuss.com",
    "https://*.gsuus.com",
    "https://*.subokk.com"
  ],
  "publishOrigins": [
    "https://duoduozhuiju.com"
  ],
  "baseUrl": "https://dduotv01.top",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "http"
};
var __hgChannels = [
  {
    "id": "movie",
    "label": "电影"
  },
  {
    "id": "tv",
    "label": "剧集"
  },
  {
    "id": "anime",
    "label": "动漫"
  },
  {
    "id": "show",
    "label": "综艺"
  },
  {
    "id": "hot",
    "label": "热门榜单"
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

const CLIENT_ID = "8f3d2a1c7b6e5d4c9a0b1f2e3d4c5b6a",
  WEB_SIGN = "ddtvf65f3a83d6d9ad6f",
  DEFAULT_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  BAIDU_IMG_PROXY = "https://gimg0.baidu.com/gimg/app=2001&n=0&g=0n&fmt=jpeg&src=",
  PUBLISH_ORIGIN = "https://duoduozhuiju.com",
  FILTER_PAGE_SIZE = 24,
  CHANNEL_TO_TYPE_NAME = {
    movie: "电影",
    tv: "剧集",
    anime: "动漫",
    show: "综艺"
  },
  TYPE_ID_TO_NAME = {
    1: "电影",
    2: "剧集",
    3: "动漫",
    4: "综艺"
  },
  TYPE_NAME_SET = new Set(["电影", "剧集", "动漫", "综艺"]),
  AREA_TAGS = ["大陆", "香港", "台湾", "美国", "日本", "韩国", "英国", "泰国", "法国", "欧美"],
  AREA_TAG_SET = new Set(AREA_TAGS),
  YEAR_TAGS = ["2026", "2025", "2024", "2023", "2022", "2021", "2020-2016", "2015-2011", "90年代"],
  YEAR_TAG_SET = new Set(YEAR_TAGS),
  GENRE_TAGS = ["动作", "喜剧", "爱情", "科幻", "悬疑", "犯罪", "奇幻", "古装", "武侠", "战争", "恐怖", "冒险", "历史", "家庭", "动画", "剧情", "纪录", "真人秀", "脱口秀", "音乐"],
  HOT_TAGS = [{
    name: "动作",
    slug: "genre-action"
  }, {
    name: "喜剧",
    slug: "genre-comedy"
  }, {
    name: "爱情",
    slug: "genre-romance"
  }, {
    name: "科幻",
    slug: "genre-scifi"
  }, {
    name: "古装",
    slug: "genre-costume"
  }, {
    name: "悬疑",
    slug: "genre-suspense"
  }, {
    name: "奇幻",
    slug: "genre-fantasy"
  }, {
    name: "犯罪",
    slug: "genre-crime"
  }, {
    name: "冒险",
    slug: "genre-adventure"
  }, {
    name: "真人秀",
    slug: "genre-reality"
  }, {
    name: "大陆",
    slug: "area-mainland"
  }, {
    name: "美国",
    slug: "area-us"
  }],
  DIRECT_LINE_PRIORITY = {
    hnm3u8: 100,
    rym3u8: 88,
    modum3u8: 82,
    ikm3u8: 75,
    subm3u8: 55,
    gsm3u8: 50,
    jsm3u8: 42,
    lzm3u8: 36,
    bfzym3u8: 30
  };
function parseHttpsOriginParts(e) {
  const t = /^https:\/\/([^\/:?#]+)(?::(\d+))?/i.exec(String(e || "").trim());
  if (!t) return null;
  const host = t[1].toLowerCase().replace(/\.+$/, ""),
    a = t[2] || "";
  return {
    host,
    port: a,
    origin: a ? `https://${host}:${a}` : `https://${host}`
  };
}
function isOriginWhitelisted(e, t) {
  const a = parseHttpsOriginParts(e);
  if (!a || !Array.isArray(t)) return !1;
  for (let e = 0; e < t.length; e += 1) {
    const i = String(t[e] || "").trim().toLowerCase().replace(/\/+$/, "");
    if (i) if (i.startsWith("https://*.")) {
      if (a.port) continue;
      const e = i.slice(10);
      if (a.host.length > e.length + 1 && a.host.endsWith(`.${e}`)) return !0;
    } else if (i === a.origin) return !0;
  }
  return !1;
}
function probeM3u8Alive(e, t) {
  try {
    try {
      const a = {
          url: t,
          method: "GET",
          headers: {
            "User-Agent": DEFAULT_UA,
            Accept: "*/*"
          },
          timeoutMs: 3200
        },
        i = "function" == typeof e.fetchAsync ? __hgAwait(e.fetchAsync(a)) : e.fetch(a);
      if (!i || !i.ok) return __hgSyncPromise.resolve({
        ok: !1,
        confirmedBad: !(!i || 403 !== i.status && 404 !== i.status && 410 !== i.status)
      });
      const r = String(i.text || "");
      if (/\.mp4(\?|$)/i.test(t)) return __hgSyncPromise.resolve({
        ok: !0,
        confirmedBad: !1
      });
      const n = r.includes("#EXTM3U");
      return __hgSyncPromise.resolve({
        ok: n,
        confirmedBad: !n
      });
    } catch (e) {
      return __hgSyncPromise.resolve({
        ok: !1,
        confirmedBad: !1
      });
    }
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function appError(e) {
  const t = new Error(String(e || "操作失败"));
  return t.code = "APP_ERROR", t.userFacing = !0, t;
}
function getBaseUrl(e, t) {
  return String(t || e && e.info && e.info.baseUrl || "https://dduotv01.top").trim().replace(/\/+$/, "");
}
function apiHeaders(e) {
  return {
    Accept: "application/json",
    "User-Agent": DEFAULT_UA,
    "X-Client": CLIENT_ID,
    "web-sign": WEB_SIGN,
    Referer: `${e}/`
  };
}
function buildQuery(e) {
  const t = [],
    a = Object.keys(e || {});
  for (let i = 0; i < a.length; i += 1) {
    const r = a[i],
      n = e[r];
    null != n && "" !== n && t.push(`${encodeURIComponent(r)}=${encodeURIComponent(String(n))}`);
  }
  return t.length ? `?${t.join("&")}` : "";
}
function parseApiResponse(e) {
  if (!e) throw new Error("上游未返回响应");
  if (!e.ok) {
    if (456 === e.status || 457 === e.status || 458 === e.status) throw appError("当前访问受限，请稍后重试或切换线路");
    throw new Error(`HTTP ${e.status}`);
  }
  let t;
  try {
    t = JSON.parse(e.text || "");
  } catch (e) {
    throw new Error("上游返回数据格式异常");
  }
  if (!t || "object" != typeof t) throw new Error("上游返回数据结构无效");
  if (200 !== Number(t.code)) throw new Error(sanitizeText(t.msg) || "上游接口返回失败");
  return t;
}
function apiGet(e, t, a, i) {
  try {
    const r = getBaseUrl(e, i && i.baseUrl),
      n = {
        url: `${r}${t}${buildQuery(a)}`,
        method: "GET",
        headers: apiHeaders(r),
        timeoutMs: i && i.timeoutMs || 9e3
      };
    return __hgSyncPromise.resolve(parseApiResponse("function" == typeof e.fetchAsync ? __hgAwait(e.fetchAsync(n)) : e.fetch(n)));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function decodeHtmlEntities(e) {
  return e ? String(e).replace(/&amp;#(\d+);/g, (e, t) => String.fromCharCode(Number(t))).replace(/&#(\d+);/g, (e, t) => String.fromCharCode(Number(t))).replace(/&#x([0-9a-fA-F]+);/g, (e, t) => String.fromCharCode(parseInt(t, 16))).replace(/&nbsp;/gi, " ").replace(/&quot;/gi, '"').replace(/&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&amp;/gi, "&") : "";
}
function stripHtml(e) {
  if (!e) return "";
  return decodeHtmlEntities(String(e).replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]+>/g, " ")).replace(/[ \t\r]+/g, " ").replace(/\n\s+/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
function sanitizeText(e) {
  return decodeHtmlEntities(String(e ?? "")).replace(/[\x00-\x1f\x7f]+/g, " ").replace(/\s+/g, " ").trim();
}
function toSafeInt(e, t) {
  const a = Number(e);
  if (!Number.isFinite(a) || a <= 0) return t || 0;
  const i = Math.floor(a);
  return Number.isSafeInteger(i) && i > 0 ? i : t || 0;
}
function toNonNegInt(e) {
  const t = Number(e);
  return !Number.isFinite(t) || t <= 0 ? 0 : Math.floor(t);
}
function toScore(e) {
  const t = Number(e);
  return !Number.isFinite(t) || t <= 0 ? 0 : Math.round(10 * Math.min(10, t)) / 10;
}
function buildCover(e, t) {
  const a = [],
    i = e => {
      const t = String(e || "").trim();
      t && !t.startsWith("/") && (/^https:\/\//i.test(t) ? (a.push(t), t.includes("doubanio") || t.startsWith(BAIDU_IMG_PROXY) || a.push(`${BAIDU_IMG_PROXY}${encodeURIComponent(t)}`)) : /^http:\/\//i.test(t) && a.push(`${BAIDU_IMG_PROXY}${encodeURIComponent(t)}`));
    };
  i(e), t && i(t);
  const r = [],
    n = new Set();
  for (let e = 0; e < a.length; e += 1) n.has(a[e]) || (n.add(a[e]), r.push(a[e]));
  if (!r.length) return {
    cover: ""
  };
  const o = {
    cover: r[0]
  };
  return r.length > 1 && (o.cover_fallbacks = r.slice(1)), o;
}
function extractTags(e) {
  const t = [],
    a = e => {
      if (Array.isArray(e)) for (let t = 0; t < e.length; t += 1) a(e[t]);else if ("string" == typeof e) {
        const a = e.split(/[,，/\s]+/);
        for (let e = 0; e < a.length; e += 1) {
          const i = sanitizeText(a[e]);
          i && "未知" !== i && i.length <= 16 && t.push(i);
        }
      }
    };
  e.type_name ? a(e.type_name) : TYPE_ID_TO_NAME[Number(e.type_id)] && a(TYPE_ID_TO_NAME[Number(e.type_id)]), a(e.vod_class), e.vod_area && a(e.vod_area), e.vod_year && /^\d{4}$/.test(String(e.vod_year).trim()) && t.push(String(e.vod_year).trim());
  const i = [],
    r = new Set();
  for (let e = 0; e < t.length; e += 1) {
    const a = t[e];
    if (!r.has(a) && (r.add(a), i.push(a), i.length >= 6)) break;
  }
  return i;
}
function parseRemarksMeta(e, t) {
  const a = sanitizeText(e),
    i = toNonNegInt(t);
  let r = 0,
    n = !1;
  /完结|全\d+|共\d+|正片|HD|BD|1080P|4K|蓝光|超清|高清|TC/i.test(a) && !/更新至|连载/i.test(a) && (n = !0);
  const o = /(?:更新至第?|第|全|共)\s*(\d+)\s*[集期话]/.exec(a);
  return o ? r = toNonNegInt(o[1]) : i > 0 ? r = i : a && /正片|HD|BD|1080P|4K|蓝光|超清|高清|TC/i.test(a) && (r = 1), {
    episode_count: r || 1,
    total_episodes: i || r || 1,
    is_finished: n,
    duration: a || ""
  };
}
function mapVideoCard(e) {
  if (!e || "object" != typeof e) return null;
  const t = toSafeInt(e.vod_id || e.id),
    a = sanitizeText(e.vod_name || e.name || e.title);
  if (!t || !a) return null;
  const i = buildCover(e.vod_pic, e.vod_pic_slide),
    r = parseRemarksMeta(e.vod_remarks, e.vod_total),
    n = {
      id: t,
      title: a,
      cover: i.cover,
      tags: extractTags(e),
      score: toScore(e.vod_douban_score || e.vod_score),
      episode_count: r.episode_count,
      total_episodes: r.total_episodes,
      hot: toNonNegInt(e.vod_hits),
      like_count: 0,
      collect_count: 0,
      comment_count: 0,
      is_finished: r.is_finished,
      is_original: 0
    };
  i.cover_fallbacks && (n.cover_fallbacks = i.cover_fallbacks), r.duration && (n.duration = r.duration);
  const o = stripHtml(e.vod_content);
  return o && (n.description = o.slice(0, 200)), e.vod_time && (n.created_at = String(e.vod_time)), n;
}
function dedupeCards(e) {
  const t = [],
    a = new Set();
  for (let i = 0; i < e.length; i += 1) {
    const r = e[i];
    r && r.id && !a.has(r.id) && (a.add(r.id), t.push(r));
  }
  return t;
}
function normalizeSortParam(e) {
  const t = String(e || "").trim().toLowerCase();
  return "time" === t || "latest" === t || "new" === t ? "time" : "score" === t || "rating" === t ? "score" : "hits";
}
function makeOpenEndedPagination(e, t, a, i) {
  if (a <= 0) {
    const a = e > 1 ? e - 1 : 0;
    return {
      page: e,
      pages: a,
      size: t,
      total: a * t
    };
  }
  const r = a >= i;
  return {
    page: e,
    pages: r ? e + 1 : e,
    size: t,
    total: r ? e * t + t : (e - 1) * t + a
  };
}
function isDirectHttpsMediaUrl(e) {
  const t = String(e || "").trim();
  return !!/^https:\/\//i.test(t) && (!(!/\.m3u8(\?|$)/i.test(t) && !/\.mp4(\?|$)/i.test(t)) || !!/\/(hls|m3u8|play)\//i.test(t));
}
function parsePlayEpisodeList(e) {
  if (!e || "string" != typeof e) return [];
  const t = e.split("#"),
    a = [];
  for (let e = 0; e < t.length; e += 1) {
    const i = t[e].trim();
    if (!i) continue;
    const r = i.indexOf("$");
    let n = "",
      o = "";
    r >= 0 ? (n = sanitizeText(i.slice(0, r)), o = i.slice(r + 1).trim()) : /^https?:\/\//i.test(i) && (o = i), o && a.push({
      ep_num: a.length + 1,
      title: n || `第${a.length + 1}集`,
      url: o
    });
  }
  return a;
}
function linePriority(e) {
  const t = String(e || "").trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(DIRECT_LINE_PRIORITY, t) ? DIRECT_LINE_PRIORITY[t] : 60;
}
function collectDirectLines(e, t) {
  const a = [];
  if (Array.isArray(e)) for (let t = 0; t < e.length; t += 1) {
    const i = e[t];
    if (!i || "object" != typeof i) continue;
    if ("0" !== String(null == i.decode_status ? "0" : i.decode_status).trim()) continue;
    const r = parsePlayEpisodeList(i.vod_play_url).filter(e => isDirectHttpsMediaUrl(e.url));
    if (!r.length) continue;
    const n = String(i.vod_play_from || i.site_key || `ext_${t}`).trim();
    a.push({
      from: n,
      name: sanitizeText(i.site_name || n),
      priority: linePriority(n),
      episodes: r
    });
  }
  if (t && t.vod_play_from && t.vod_play_url) {
    const e = String(t.vod_play_from).split("$$$"),
      i = String(t.vod_play_url).split("$$$"),
      r = Math.min(e.length, i.length);
    for (let t = 0; t < r; t += 1) {
      const r = e[t].trim(),
        n = parsePlayEpisodeList(i[t]).filter(e => isDirectHttpsMediaUrl(e.url));
      n.length && a.push({
        from: r,
        name: r,
        priority: linePriority(r) + 2,
        episodes: n
      });
    }
  }
  return a.sort((e, t) => t.priority !== e.priority ? t.priority - e.priority : t.episodes.length - e.episodes.length), a;
}
function selectPrimaryLine(e) {
  if (!e.length) return null;
  const t = e.filter(e => e.priority >= 75),
    a = t.length ? t : e;
  let i = 0;
  for (let e = 0; e < a.length; e += 1) a[e].episodes.length > i && (i = a[e].episodes.length);
  const r = Math.max(1, Math.floor(.8 * i));
  for (let e = 0; e < a.length; e += 1) if (a[e].episodes.length >= r) return a[e];
  return a[0];
}
function parseFallbackEpisodesFromDetail(e) {
  if (!e || !e.vod_play_url) return [];
  const t = String(e.vod_play_url).split("$$$");
  let a = [];
  for (let e = 0; e < t.length; e += 1) {
    const i = parsePlayEpisodeList(t[e]);
    i.length > a.length && (a = i);
  }
  return a;
}
function makeRankItem(e, t, a, i) {
  const r = mapVideoCard(e);
  if (!r) return null;
  const n = r.hot || Math.max(1, 1e5 - 1e3 * t);
  return {
    rank: t,
    video_id: r.id,
    title: r.title,
    cover: r.cover,
    ...(r.cover_fallbacks ? {
      cover_fallbacks: r.cover_fallbacks
    } : {}),
    tags: r.tags,
    score: r.score,
    cate_name: a || r.tags[0] || "影视",
    episode_count: r.episode_count,
    is_finished: r.is_finished,
    metric_label: i || "热度",
    metric_value: "评分" === i && r.score > 0 ? Math.round(10 * r.score) : n,
    metrics: {
      collect: 0,
      comment: 0,
      like: 0,
      play: n
    }
  };
}
function formatHeatText(e) {
  return `热搜第 ${e} 名`;
}
function extractMirrorHostsFromConfig(e) {
  const t = [],
    a = new Set(),
    i = /\{\s*name\s*:\s*['"]([^'"]+)['"]\s*,\s*host\s*:\s*['"]([a-zA-Z0-9.-]+)['"]\s*\}/g;
  let r;
  for (; null !== (r = i.exec(e));) {
    const e = sanitizeText(r[1]),
      host = String(r[2] || "").trim().toLowerCase().replace(/\.+$/, "");
    host && host.includes(".") && !a.has(host) && (a.add(host), t.push({
      url: `https://${host}`,
      name: e || host
    }));
  }
  if (!t.length) {
    const i = /host\s*:\s*['"]([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})['"]/g;
    for (; null !== (r = i.exec(e));) {
      const host = String(r[1] || "").trim().toLowerCase().replace(/\.+$/, "");
      host && !a.has(host) && (a.add(host), t.push({
        url: `https://${host}`,
        name: host
      }));
    }
  }
  return t;
}
const source = {
  init: () => ({
    ok: !0
  }),
  home(e, t) {
    try {
      const a = toSafeInt(e && e.page, 1),
        i = Math.min(48, Math.max(1, toSafeInt(e && e.size, 24)));
      if (1 === a) {
        const [e, a] = __hgAwait(Promise.all([apiGet(t, "/api.php/web/index/home"), apiGet(t, "/api.php/web/filter/vod", {
            page: 1,
            sort: "hits"
          })])),
          r = e && e.data || {},
          n = [],
          o = Array.isArray(r.recommend) ? r.recommend : [];
        for (let e = 0; e < o.length; e += 1) {
          const t = mapVideoCard(o[e]);
          t && n.push(t);
        }
        const s = Array.isArray(a && a.data) ? a.data : [];
        for (let e = 0; e < s.length; e += 1) {
          const t = mapVideoCard(s[e]);
          t && n.push(t);
        }
        const d = dedupeCards(n).slice(0, Math.max(i, 24));
        return __hgSyncPromise.resolve({
          items: d,
          pagination: {
            page: 1,
            pages: s.length >= 18 ? 20 : 1,
            size: d.length || i,
            total: s.length >= 18 ? 480 : d.length
          }
        });
      }
      const r = __hgAwait(apiGet(t, "/api.php/web/filter/vod", {
          page: a,
          sort: "hits"
        })),
        n = Array.isArray(r && r.data) ? r.data : [];
      return __hgSyncPromise.resolve({
        items: dedupeCards(n.map(mapVideoCard)),
        pagination: makeOpenEndedPagination(a, 24, n.length, 18)
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  category(e, t) {
    try {
      const a = String(e && e.cate || "movie").trim().toLowerCase(),
        i = toSafeInt(e && e.page, 1),
        r = Math.min(48, Math.max(1, toSafeInt(e && e.size, 24))),
        n = String(e && e.sort || "").trim(),
        o = normalizeSortParam(e && e.order);
      if ("hot" === a) {
        if (1 === i) {
          const e = __hgAwait(apiGet(t, "/api.php/web/ranking/list")),
            a = e && e.data && Array.isArray(e.data.rankings) ? e.data.rankings : [],
            i = [],
            o = CHANNEL_TO_TYPE_NAME[n.toLowerCase()] || "";
          if (o) {
            const e = a.find(e => e && e.type_name === o),
              t = e && Array.isArray(e.videos) ? e.videos : [];
            for (let a = 0; a < t.length; a += 1) {
              const r = mapVideoCard({
                ...t[a],
                type_id: e.type_id,
                type_name: e.type_name
              });
              r && i.push(r);
            }
          } else {
            let e = 0;
            for (let t = 0; t < a.length; t += 1) {
              const i = Array.isArray(a[t] && a[t].videos) ? a[t].videos.length : 0;
              i > e && (e = i);
            }
            for (let t = 0; t < e; t += 1) for (let e = 0; e < a.length; e += 1) {
              const r = a[e],
                n = Array.isArray(r && r.videos) ? r.videos : [];
              if (t < n.length) {
                const e = mapVideoCard({
                  ...n[t],
                  type_id: r.type_id,
                  type_name: r.type_name
                });
                e && i.push(e);
              }
            }
          }
          const s = dedupeCards(i).slice(0, r);
          return __hgSyncPromise.resolve({
            items: s,
            pagination: {
              page: 1,
              pages: s.length ? 2 : 0,
              size: r,
              total: s.length ? s.length + 24 : 0
            }
          });
        }
        const e = {
          page: i,
          sort: o
        };
        CHANNEL_TO_TYPE_NAME[n.toLowerCase()] && (e.type_name = CHANNEL_TO_TYPE_NAME[n.toLowerCase()]);
        const a = __hgAwait(apiGet(t, "/api.php/web/filter/vod", e)),
          s = Array.isArray(a && a.data) ? a.data : [];
        return __hgSyncPromise.resolve({
          items: dedupeCards(s.map(mapVideoCard)),
          pagination: makeOpenEndedPagination(i, 24, s.length, 18)
        });
      }
      const s = CHANNEL_TO_TYPE_NAME[a] || (TYPE_NAME_SET.has(a) ? a : ""),
        d = {
          page: i,
          sort: o
        };
      s && (d.type_name = s), n && "all" !== n && "全部" !== n && (n.startsWith("area:") ? d.area = n.slice(5) : n.startsWith("year:") ? d.year = n.slice(5) : AREA_TAG_SET.has(n) ? d.area = n : YEAR_TAG_SET.has(n) ? d.year = n : d.class = n);
      const c = __hgAwait(apiGet(t, "/api.php/web/filter/vod", d)),
        l = Array.isArray(c && c.data) ? c.data : [];
      return __hgSyncPromise.resolve({
        items: dedupeCards(l.map(e => mapVideoCard(s ? {
          ...e,
          type_name: e.type_name || s
        } : e))),
        pagination: makeOpenEndedPagination(i, 24, l.length, 18)
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  search(e, t) {
    try {
      const a = String(e && e.q || "").trim(),
        i = toSafeInt(e && e.page, 1),
        r = Math.min(30, Math.max(1, toSafeInt(e && e.size, 20)));
      if (!a) return __hgSyncPromise.resolve({
        items: [],
        pagination: {
          page: 1,
          pages: 0,
          size: r,
          total: 0
        },
        keyword: a
      });
      const n = __hgAwait(apiGet(t, "/api.php/web/search/index", {
          wd: a,
          page: i,
          limit: r
        })),
        o = Array.isArray(n && n.data) ? n.data : [];
      return __hgSyncPromise.resolve({
        items: dedupeCards(o.map(mapVideoCard)),
        pagination: makeOpenEndedPagination(i, r, o.length, r),
        keyword: a
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  searchHot(e, t) {
    try {
      const a = __hgAwait(apiGet(t, "/api.php/web/index/home")),
        i = a && a.data && Array.isArray(a.data.hotSearch) ? a.data.hotSearch : [],
        r = [],
        n = new Set();
      for (let e = 0; e < i.length; e += 1) {
        const t = i[e],
          a = toSafeInt(t && t.vod_id),
          o = sanitizeText(t && t.vod_name);
        a && o && !n.has(a) && (n.add(a), r.push({
          video_id: a,
          title: o,
          plays: formatHeatText(r.length + 1)
        }));
      }
      if (!r.length) {
        const e = a && a.data && Array.isArray(a.data.recommend) ? a.data.recommend : [];
        for (let t = 0; t < e.length; t += 1) {
          const a = toSafeInt(e[t] && e[t].vod_id),
            i = sanitizeText(e[t] && e[t].vod_name);
          a && i && !n.has(a) && (n.add(a), r.push({
            video_id: a,
            title: i,
            plays: formatHeatText(r.length + 1)
          }));
        }
      }
      return __hgSyncPromise.resolve({
        items: r
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  tags() {
    let e = 100;
    const t = (t, a, i, r) => t.map((t, n) => ({
      id: e++,
      name: t,
      slug: `${a}-${n + 1}`,
      cate_id: i,
      cate_name: r,
      sort: n + 1,
      video_count: 100
    }));
    return {
      categories: [{
        id: 1,
        code: "genre",
        name: "题材类型",
        sort: 1,
        tags: t(GENRE_TAGS, "genre", 1, "题材类型")
      }, {
        id: 2,
        code: "area",
        name: "地区",
        sort: 2,
        tags: t(AREA_TAGS, "area", 2, "地区")
      }, {
        id: 3,
        code: "year",
        name: "年份",
        sort: 3,
        tags: t(YEAR_TAGS, "year", 3, "年份")
      }]
    };
  },
  hotTags: () => ({
    items: HOT_TAGS.slice()
  }),
  tagVideos(e, t) {
    try {
      const a = sanitizeText(e && e.tag),
        i = toSafeInt(e && e.page, 1),
        r = normalizeSortParam(e && e.sort);
      if (!a) return __hgSyncPromise.resolve({
        items: [],
        pagination: {
          page: 1,
          pages: 0,
          size: 24,
          total: 0
        }
      });
      const n = {
        page: i,
        sort: r
      };
      TYPE_NAME_SET.has(a) ? n.type_name = a : AREA_TAG_SET.has(a) ? n.area = a : YEAR_TAG_SET.has(a) ? n.year = a : n.class = a;
      const o = __hgAwait(apiGet(t, "/api.php/web/filter/vod", n)),
        s = Array.isArray(o && o.data) ? o.data : [];
      return __hgSyncPromise.resolve({
        items: dedupeCards(s.map(mapVideoCard)),
        pagination: makeOpenEndedPagination(i, 24, s.length, 18)
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  rank(e, t) {
    try {
      const a = String(e && e.kind || "hot").trim().toLowerCase();
      if ("recommend" === a) {
        const e = __hgAwait(apiGet(t, "/api.php/web/filter/vod", {
            page: 1,
            sort: "score"
          })),
          a = Array.isArray(e && e.data) ? e.data : [],
          i = [],
          r = new Set();
        for (let e = 0; e < a.length; e += 1) {
          const t = makeRankItem(a[e], i.length + 1, a[e].type_name || "高分推荐", "评分");
          t && !r.has(t.video_id) && (r.add(t.video_id), i.push(t));
        }
        return __hgSyncPromise.resolve({
          type: "recommend",
          items: i
        });
      }
      if ("potential" === a) {
        const e = __hgAwait(apiGet(t, "/api.php/web/filter/vod", {
            page: 1,
            sort: "time"
          })),
          a = Array.isArray(e && e.data) ? e.data : [],
          i = [],
          r = new Set();
        for (let e = 0; e < a.length; e += 1) {
          const t = makeRankItem(a[e], i.length + 1, a[e].type_name || "最新上架", "热度");
          t && !r.has(t.video_id) && (r.add(t.video_id), i.push(t));
        }
        return __hgSyncPromise.resolve({
          type: "potential",
          items: i
        });
      }
      const i = __hgAwait(apiGet(t, "/api.php/web/ranking/list")),
        r = i && i.data && Array.isArray(i.data.rankings) ? i.data.rankings : [],
        n = [],
        o = new Set();
      let s = 0;
      for (let e = 0; e < r.length; e += 1) {
        const t = Array.isArray(r[e] && r[e].videos) ? r[e].videos.length : 0;
        t > s && (s = t);
      }
      for (let e = 0; e < s && n.length < 40; e += 1) for (let t = 0; t < r.length && n.length < 40; t += 1) {
        const a = r[t],
          i = Array.isArray(a && a.videos) ? a.videos : [];
        if (e >= i.length) continue;
        const s = makeRankItem({
          ...i[e],
          type_id: a.type_id,
          type_name: a.type_name
        }, n.length + 1, a.type_name || "热播", "热度");
        s && !o.has(s.video_id) && (o.add(s.video_id), n.push(s));
      }
      return __hgSyncPromise.resolve({
        type: "hot",
        items: n
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  detail(e, t) {
    try {
      const a = toSafeInt(e && e.id);
      if (!a) throw appError("无效的影片编号");
      const [i, r] = __hgAwait(Promise.all([apiGet(t, "/api.php/web/vod/get_detail", {
          vod_id: a
        }), apiGet(t, "/api.php/web/internal/search_aggregate", {
          vod_id: a
        }).catch(() => ({
          data: []
        }))])),
        n = (Array.isArray(i && i.data) ? i.data : [])[0];
      if (!n || !toSafeInt(n.vod_id)) throw appError("未找到该影片详情");
      const o = selectPrimaryLine(collectDirectLines(r && r.data, n)),
        s = (o ? o.episodes : parseFallbackEpisodesFromDetail(n)).map((e, t) => ({
          ep_num: t + 1,
          title: e.title || `第${t + 1}集`,
          duration: 0,
          status: 1
        })),
        d = buildCover(n.vod_pic, n.vod_pic_slide),
        c = parseRemarksMeta(n.vod_remarks, n.vod_total),
        l = extractTags(n),
        p = [],
        u = [];
      n.vod_year && u.push(`年份：${sanitizeText(n.vod_year)}`), n.vod_area && u.push(`地区：${sanitizeText(n.vod_area)}`), n.vod_director && "未知" !== sanitizeText(n.vod_director) && u.push(`导演：${sanitizeText(n.vod_director)}`), n.vod_actor && "未知" !== sanitizeText(n.vod_actor) && u.push(`主演：${sanitizeText(n.vod_actor).slice(0, 80)}`), u.length && p.push(u.join(" · "));
      const m = stripHtml(n.vod_content);
      m && p.push(m);
      const g = {
        id: toSafeInt(n.vod_id),
        title: sanitizeText(n.vod_name) || `影片 ${a}`,
        description: p.join("\n"),
        cover: d.cover,
        tags: l,
        score: toScore(n.vod_douban_score || n.vod_score),
        episode_count: s.length || c.episode_count,
        total_episodes: Math.max(s.length, c.total_episodes),
        episodes: s.length ? s : [{
          ep_num: 1,
          title: "正片",
          duration: 0,
          status: 1
        }],
        counts: {
          collect: 0,
          comment: 0,
          hot: toNonNegInt(n.vod_hits),
          like: 0
        },
        author: {
          id: 1,
          name: sanitizeText(n.vod_director) && "未知" !== sanitizeText(n.vod_director) ? sanitizeText(n.vod_director).split(/[,，/]/)[0].trim() : "多多影视"
        },
        is_finished: c.is_finished,
        is_original: 0
      };
      return __hgSyncPromise.resolve((d.cover_fallbacks && (g.cover_fallbacks = d.cover_fallbacks), n.vod_time && (g.updated_at = String(n.vod_time)), g));
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  playback(e, t) {
    try {
      const a = toSafeInt(e && e.id),
        i = toSafeInt(e && e.ep, 1);
      if (!a) throw appError("无效的影片编号");
      const r = __hgAwait(apiGet(t, "/api.php/web/internal/search_aggregate", {
        vod_id: a
      }).catch(() => ({
        data: []
      })));
      let n = collectDirectLines(r && r.data, null);
      if (!n.length) {
        const e = __hgAwait(apiGet(t, "/api.php/web/vod/get_detail", {
          vod_id: a
        }));
        n = collectDirectLines(null, Array.isArray(e && e.data) ? e.data[0] : null);
      }
      if (!n.length) throw appError("该影片暂无可用的网页直连播放线路");
      const o = selectPrimaryLine(n),
        s = o ? [o].concat(n.filter(e => e !== o)) : n,
        d = [],
        c = new Set();
      for (let e = 0; e < s.length; e += 1) {
        const t = s[e];
        if (i >= 1 && i <= t.episodes.length) {
          const e = t.episodes[i - 1];
          e && e.url && !c.has(e.url) && (c.add(e.url), d.push({
            line: t,
            item: e
          }));
        }
      }
      if (!d.length) throw appError(`未找到第 ${i} 集的可播放地址`);
      const l = t && t.info && Array.isArray(t.info.origins) ? t.info.origins : [],
        p = [],
        u = [];
      for (let e = 0; e < d.length; e += 1) {
        const t = d[e];
        isOriginWhitelisted(t.item.url, l) && p.length < 4 ? p.push(t) : u.push(t);
      }
      let m = null;
      if (p.length > 0) {
        const e = __hgAwait(probeM3u8Alive(t, p[0].item.url));
        if (e.ok) m = p[0].item;else {
          const a = p.slice(1),
            i = a.length ? __hgAwait(Promise.all(a.map(e => {
              try {
                return __hgSyncPromise.resolve(__hgSyncPromise.resolve({
                  cand: e,
                  res: __hgAwait(probeM3u8Alive(t, e.item.url))
                }));
              } catch (__hgError) {
                return __hgSyncPromise.reject(__hgError);
              }
              return __hgSyncPromise.resolve(undefined);
            }))) : [],
            r = i.find(e => e.res.ok);
          if (r) m = r.cand.item;else if (u.length > 0) m = u[0].item;else {
            const t = [{
              cand: p[0],
              res: e
            }].concat(i);
            m = (t.find(e => !e.res.confirmedBad) || t[0]).cand.item;
          }
        }
      } else m = d[0].item;
      return __hgSyncPromise.resolve({
        id: a,
        ep: i,
        title: m.title || `第${i}集`,
        duration: 0,
        video_url: m.url
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  related(e, t) {
    try {
      const a = toSafeInt(e && e.id);
      if (!a) return __hgSyncPromise.resolve({
        items: []
      });
      const i = __hgAwait(apiGet(t, "/api.php/web/vod/get_detail", {
          vod_id: a
        })),
        r = Array.isArray(i && i.data) ? i.data[0] : null;
      if (!r) return __hgSyncPromise.resolve({
        items: []
      });
      const n = TYPE_ID_TO_NAME[Number(r.type_id)] || sanitizeText(r.type_name) || "",
        o = ("string" == typeof r.vod_class ? r.vod_class.split(/[,，/\s]+/).map(sanitizeText).filter(Boolean) : Array.isArray(r.vod_class) ? r.vod_class.map(sanitizeText).filter(Boolean) : []).find(e => GENRE_TAGS.includes(e)) || "",
        s = {
          page: 1,
          sort: "hits"
        };
      n && (s.type_name = n), o && (s.class = o);
      let d = __hgAwait(apiGet(t, "/api.php/web/filter/vod", s)),
        c = Array.isArray(d && d.data) ? d.data : [];
      c.length < 6 && o && n && (d = __hgAwait(apiGet(t, "/api.php/web/filter/vod", {
        page: 1,
        sort: "hits",
        type_name: n
      })), c = c.concat(Array.isArray(d && d.data) ? d.data : []));
      return __hgSyncPromise.resolve({
        items: dedupeCards(c.map(e => mapVideoCard(n ? {
          ...e,
          type_name: e.type_name || n
        } : e))).filter(e => e.id !== a).slice(0, 12)
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  discoverMirrors(e, t) {
    try {
      const a = `${PUBLISH_ORIGIN}/js/config.js`,
        i = [];
      let r = [];
      try {
        const e = {
            url: a,
            method: "GET",
            headers: {
              "User-Agent": DEFAULT_UA,
              Accept: "*/*"
            },
            timeoutMs: 8e3
          },
          n = "function" == typeof t.fetchAsync ? __hgAwait(t.fetchAsync(e)) : t.fetch(e);
        n && n.ok && n.text ? r = extractMirrorHostsFromConfig(n.text) : i.push(`config HTTP ${n ? n.status : "ERR"}`);
      } catch (e) {
        i.push(sanitizeText(e && e.message) || "读取发布页配置失败");
      }
      if (!r.length) {
        const e = t && t.info && Array.isArray(t.info.origins) ? t.info.origins : [];
        for (let t = 0; t < e.length; t += 1) {
          const a = String(e[t] || "").trim().replace(/\/+$/, "");
          /^https:\/\/[^*]+$/i.test(a) && r.push({
            url: a,
            name: `内置线路 ${t + 1}`
          });
        }
      }
      return __hgSyncPromise.resolve({
        items: r,
        source: a,
        ...(i.length ? {
          errors: i
        } : {})
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  probeLine(e, t) {
    try {
      const a = getBaseUrl(t, e && e.baseUrl),
        i = t && t.info && t.info.limits && t.info.limits.timeoutMs || 4500,
        r = __hgAwait(apiGet(t, "/api.php/web/index/home", null, {
          baseUrl: a,
          timeoutMs: Math.min(4500, Math.max(2e3, i))
        }));
      if (!(r && r.data && Array.isArray(r.data.categories) ? r.data.categories : []).length) throw new Error("线路首页分类为空");
      return __hgSyncPromise.resolve({
        ok: !0
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  }
};
module.exports = source;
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