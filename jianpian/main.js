(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "jianpian";
var __hgInfo = {
  "name": "荐片影视",
  "origins": [
    "https://www.jianpian.tv",
    "https://api.bdgnbrws.com",
    "https://api.swgsdfew.com",
    "https://api.fvevfbr.com",
    "https://*.71edge.com",
    "https://*.tyghyj.com",
    "https://*.dytt-kan.com",
    "https://*.xluuss.com",
    "https://*.xlzyd.com",
    "https://*.xgplay17.com",
    "https://*.spzyzjx.vip",
    "https://*.ppqrrs.com",
    "https://*.adfg8.vip",
    "https://*.ffzy-online6.com",
    "https://*.maowushi.com",
    "https://*.fengbao14.com",
    "https://*.bfvvs.com",
    "https://*.ymuuy.com",
    "https://*.czzyplay.com",
    "https://*.dibgrt.com",
    "https://*.tix8opu.cn",
    "https://*.rstu6.com",
    "https://*.tscjzy.com",
    "https://*.guoluche.com",
    "https://*.high26-playback.com",
    "https://*.0jtv2.com",
    "https://*.ky32e.com",
    "https://*.szqng.com",
    "https://*.pianku0.cc",
    "https://*.whgpd.com",
    "https://*.kzdhntt.top"
  ],
  "mediaOrigins": [
    "https://*.apdcdn.tc.qq.com",
    "https://*.71edge.com",
    "https://*.tyghyj.com",
    "https://*.dytt-kan.com",
    "https://*.xluuss.com",
    "https://*.xlzyd.com",
    "https://*.xgplay17.com",
    "https://*.spzyzjx.vip",
    "https://*.ppqrrs.com",
    "https://*.adfg8.vip",
    "https://*.ffzy-online6.com",
    "https://*.maowushi.com",
    "https://*.fengbao14.com",
    "https://*.bfvvs.com",
    "https://*.ymuuy.com",
    "https://*.czzyplay.com",
    "https://*.dibgrt.com",
    "https://*.tix8opu.cn",
    "https://*.rstu6.com",
    "https://*.tscjzy.com",
    "https://*.guoluche.com",
    "https://*.high26-playback.com",
    "https://*.0jtv2.com",
    "https://*.ky32e.com",
    "https://*.szqng.com",
    "https://*.pianku0.cc",
    "https://*.whgpd.com",
    "https://*.kzdhntt.top"
  ],
  "publishOrigins": [],
  "baseUrl": "https://www.jianpian.tv",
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
    "id": "series",
    "label": "电视剧"
  },
  {
    "id": "anime",
    "label": "动漫"
  },
  {
    "id": "variety",
    "label": "综艺"
  },
  {
    "id": "documentary",
    "label": "纪录片"
  },
  {
    "id": "updates",
    "label": "今日更新"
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
  DEVICE_ID = "5f2a7c1e-9b3d-4e6f-8a1b-2c3d4e5f6a7b",
  API_LINES = [{
    origin: "https://www.jianpian.tv",
    prefix: "/api/jp",
    name: "主线路 · 站点代理",
    playback: !0
  }, {
    origin: "https://api.bdgnbrws.com",
    prefix: "/api/v1",
    name: "备用线路 A · 直连",
    playback: !1
  }, {
    origin: "https://api.swgsdfew.com",
    prefix: "/api/v1",
    name: "备用线路 B · 直连",
    playback: !1
  }, {
    origin: "https://api.fvevfbr.com",
    prefix: "/api/v1",
    name: "备用线路 C · 直连",
    playback: !1
  }],
  MEDIA_SUFFIXES = [".71edge.com", ".tyghyj.com", ".dytt-kan.com", ".xluuss.com", ".xlzyd.com", ".xgplay17.com", ".spzyzjx.vip", ".ppqrrs.com", ".adfg8.vip", ".ffzy-online6.com", ".maowushi.com", ".fengbao14.com", ".bfvvs.com", ".ymuuy.com", ".czzyplay.com", ".dibgrt.com", ".tix8opu.cn", ".rstu6.com", ".tscjzy.com", ".guoluche.com", ".high26-playback.com", ".0jtv2.com", ".ky32e.com", ".szqng.com", ".pianku0.cc", ".whgpd.com", ".kzdhntt.top"],
  MAX_LINE_PROBE = 4,
  PROBE_TIMEOUT_MS = 5e3,
  MAX_INLINE_PLAYLIST_BYTES = 921600,
  AD_URL_PATTERNS = [/adjump/i, /guanggao/i, /adplayer/i, /\/cms\/ad\//i, /redtraffic/i],
  CHANNEL_KINDS = {
    movie: "movie",
    series: "series",
    anime: "anime",
    variety: "variety",
    documentary: "documentary"
  },
  KIND_LABELS = {
    movie: "电影",
    series: "电视剧",
    anime: "动漫",
    variety: "综艺",
    documentary: "纪录片",
    short_drama: "短剧",
    sports: "体育"
  },
  ORDER_KEYS = {
    latest: 1,
    popular: 1,
    score: 1,
    weekly: 1
  },
  ACTIVE_LINE = -1;
function trimOrigin(e) {
  var t = String(e || "").trim().replace(/\/+$/, "");
  return /^https:\/\/[^\/\s]+$/i.test(t) ? t : "";
}
function siteOrigin() {
  return API_LINES[0].origin;
}
function mirrorIndexFor(e) {
  for (var t = trimOrigin(e), r = 0; r < API_LINES.length; r++) if (API_LINES[r].origin === t) return r;
  return 0;
}
function activeLineIndex() {
  if (ACTIVE_LINE >= 0) return ACTIVE_LINE;
  var e = host && host.info ? host.info.baseUrl : "";
  return ACTIVE_LINE = mirrorIndexFor(e);
}
function lineOrder(e, t) {
  var r,
    n = [];
  if (e) {
    for (r = 0; r < API_LINES.length; r++) API_LINES[r].playback && n.push(r);
    return n;
  }
  for (n.push(t), r = 0; r < API_LINES.length; r++) r !== t && n.push(r);
  return n;
}
function isPlaybackPath(e) {
  var t = String(e || "");
  return -1 !== t.indexOf("/playback-manifest") || -1 !== t.indexOf("/media/access");
}
function absHttpsUrl(e) {
  var t = String(e || "").trim();
  return t ? 0 === t.indexOf("//") ? "https:" + t : "/" === t.charAt(0) ? siteOrigin() + t : t.replace(/^http:\/\//i, "https://") : "";
}
function toInt(e, t) {
  var r = parseInt(e, 10);
  return isNaN(r) ? t || 0 : r;
}
function makeUserError(e) {
  var t = new Error(String(e));
  return t.code = "APP_ERROR", t;
}
function cleanText(e, t) {
  var r = String(e || "").replace(/\s+/g, " ").trim();
  return t > 0 && r.length > t && (r = r.slice(0, t) + "..."), r;
}
function hashToId(e) {
  for (var t = String(e || ""), r = 2166136261, n = 0; n < t.length; n++) r = 16777619 * (r ^= t.charCodeAt(n)) >>> 0;
  return r % 9e8 + 1e3;
}
function requestOnceAsync(e, t, r, n) {
  var i = API_LINES[e] || API_LINES[0],
    a = {
      "User-Agent": UA,
      Accept: "application/json, text/plain, */*",
      Referer: i.origin + "/",
      Origin: i.origin,
      "X-Device-ID": DEVICE_ID
    },
    s = {
      url: i.origin + i.prefix + r,
      method: t,
      headers: a,
      timeoutMs: 12e3
    };
  return n && (a["Content-Type"] = "application/json", s.body = JSON.stringify(n)), host.fetchAsync(s).then(function (e) {
    if (!e || !e.ok) {
      var t = e ? e.status : 0;
      if (404 === t) throw makeUserError("未找到该内容");
      throw new Error("HTTP " + t);
    }
    var r;
    try {
      r = JSON.parse(String(e.text || "{}"));
    } catch (e) {
      throw new Error("上游返回非有效 JSON");
    }
    if (!r || "object" != typeof r) throw new Error("上游返回空数据");
    return r;
  });
}
function requestAsync(e, t, r) {
  var n = isPlaybackPath(t),
    i = n ? 0 : activeLineIndex(),
    a = lineOrder(n, i),
    s = 0,
    o = !1;
  return function l() {
    var c = a[s];
    return requestOnceAsync(c, e, t, r).then(function (e) {
      return n || c === i || (ACTIVE_LINE = c), e;
    }).catch(function (e) {
      if (e && "APP_ERROR" === e.code) throw e;
      if (!o) return o = !0, l();
      if (o = !1, ++s >= a.length) throw e;
      return l();
    });
  }();
}
function getJsonAsync(e) {
  return requestAsync("GET", e, null);
}
function postJsonAsync(e, t) {
  return requestAsync("POST", e, t);
}
function mapCard(e) {
  if (!e) return null;
  var t = Number(e.id);
  if (!Number.isSafeInteger(t) || t <= 0) return null;
  var r = String(e.remarks || ""),
    n = [];
  Array.isArray(e.tags) ? n = e.tags : Array.isArray(e.classes) && (n = e.classes);
  for (var i = [], a = 0; a < n.length && i.length < 6; a++) {
    var s = cleanText(n[a], 12);
    s && -1 === i.indexOf(s) && i.push(s);
  }
  var o = String(e.kind || ""),
    l = !!("movie" === o || "documentary" === o) || /完结|全\d|大结局/.test(r);
  return {
    id: t,
    title: cleanText(e.title || e.name, 60) || String(t),
    cover: absHttpsUrl(e.poster_url || e.cover_url || e.backdrop_url),
    description: cleanText(e.synopsis || e.summary, 180),
    tags: i,
    score: Number(e.score) || 0,
    episode_count: 1,
    total_episodes: 1,
    hot: toInt(e.heat_score || e.popularity),
    like_count: 0,
    collect_count: 0,
    comment_count: toInt(e.review_count),
    is_finished: l,
    is_original: 0
  };
}
function mapItems(e) {
  var t = [],
    r = Object.create(null);
  if (!Array.isArray(e)) return t;
  for (var n = 0; n < e.length; n++) {
    var i = mapCard(e[n]);
    i && !r[i.id] && (r[i.id] = !0, t.push(i));
  }
  return t;
}
function catalogPagePath(e, t, r, n, i) {
  var a = "/catalog/works?content_scope=all&page_size=" + e;
  return r && (a += "&category=" + encodeURIComponent(r)), n && (a += "&tag=" + encodeURIComponent(n)), i && ORDER_KEYS[i] && (a += "&sort=" + encodeURIComponent(i)), "" !== t && null != t && (a += "&cursor=" + encodeURIComponent(String(t))), a;
}
function walkCatalog(e, t, r, n, i) {
  var a = {
    next_cursor: null,
    items: []
  };
  return function e(s, o) {
    return getJsonAsync(catalogPagePath(t, o, r, n, i)).then(function (t) {
      var r = Array.isArray(t.items) ? t.items : [];
      return a.next_cursor = void 0 === t.next_cursor ? null : t.next_cursor, s <= 1 ? (a.items = r, a) : null === a.next_cursor ? (a.items = [], a) : e(s - 1, a.next_cursor);
    });
  }(e, "");
}
function buildCatalogPage(e, t, r) {
  var n = mapItems(r.items),
    i = null !== r.next_cursor;
  return {
    items: n,
    pagination: {
      page: e,
      pages: i ? e + 1 : e,
      size: t,
      total: i ? e * t + 1 : (e - 1) * t + n.length
    }
  };
}
function getEpisodes(e) {
  return getJsonAsync("/works/" + e + "/episodes?page_size=200").then(function (e) {
    return Array.isArray(e.items) ? e.items : [];
  });
}
function pickEpisode(e, t) {
  var r;
  for (r = 0; r < e.length; r++) if (toInt(e[r].index, -1) === t - 1) return e[r];
  return e.length ? e[Math.min(t - 1, e.length - 1)] : {
    index: t - 1,
    key: String(t),
    name: "第 " + t + " 集"
  };
}
function rankKind(e) {
  var t = String(e || "hot").toLowerCase();
  return "weekly" === t || "week" === t || "recent" === t ? "weekly" : "score" === t || "rating" === t ? "score" : "latest" === t || "new" === t ? "latest" : "popular";
}
function extractHost(e) {
  var t = String(e || "").match(/^https?:\/\/([^\/?#]+)/i);
  return t ? t[1].toLowerCase().split(":")[0] : "";
}
function isDeclaredMediaHost(e) {
  var t = extractHost(e);
  if (!t) return !1;
  for (var r = 0; r < MEDIA_SUFFIXES.length; r++) {
    var n = MEDIA_SUFFIXES[r];
    if (t.length > n.length && t.slice(-n.length) === n) return !0;
  }
  return !1;
}
function isDecorativeLine(e) {
  var t = String(e && e.key || "").toLowerCase(),
    r = String(e && e.name || "");
  return /egg|bonus|trailer/.test(t) || /彩蛋|预告|花絮|广告/.test(r);
}
function rankPlaybackLines(e) {
  var t,
    r = [];
  for (t = 0; t < e.length; t++) {
    var n = e[t];
    n && n.key && (n.entitlement_required || isDecorativeLine(n) || r.push(n));
  }
  if (!r.length) for (t = 0; t < e.length; t++) e[t] && e[t].key && r.push(e[t]);
  return r.sort(function (e, t) {
    var r = toInt(e.priority, 0),
      n = toInt(t.priority, 0);
    if (n !== r) return n - r;
    var i = /hls/i.test(String(e.protocols || "")) ? 1 : 0;
    return (/hls/i.test(String(t.protocols || "")) ? 1 : 0) - i;
  }), r.slice(0, MAX_LINE_PROBE);
}
function qualityBonus(e) {
  var t = String(e || "").toUpperCase();
  return -1 !== t.indexOf("4K") ? 8 : -1 !== t.indexOf("1080") ? 5 : -1 !== t.indexOf("720") ? 3 : /CAM|抢先|枪版/.test(t) ? -40 : 0;
}
function candidateScore(e) {
  var t = toInt(e.priority, 0) / 10;
  return t += qualityBonus(e.name + " " + e.url), isDeclaredMediaHost(e.url) ? t += 40 : t -= 60, /\.m3u8(\?|$)/i.test(e.url) ? t += 6 : /\.mp4(\?|$)/i.test(e.url) && (t -= 25), t;
}
function sortCandidates(e) {
  var t = e.slice();
  return t.sort(function (e, t) {
    return t.score !== e.score ? t.score - e.score : t.order - e.order;
  }), t;
}
function accessLineAsync(e, t, r) {
  return postJsonAsync("/media/access", {
    work_id: e,
    episode_index: toInt(t.index, 0),
    episode_key: String(t.key || ""),
    preferred_line_key: String(r.key || "")
  }).then(function (e) {
    var t = absHttpsUrl(e && (e.url || e.play_url));
    if (!/^https:\/\//i.test(t)) return null;
    var n = e && e.line || {};
    return {
      key: String(r.key || ""),
      name: String(n.name || r.name || ""),
      priority: toInt(n.priority, toInt(r.priority, 0)),
      protocol: String(e && e.protocol || ""),
      url: t
    };
  }).catch(function () {
    return null;
  });
}
function collectCandidatesAsync(e, t, r) {
  var n = rankPlaybackLines(r);
  if (!n.length) return Promise.resolve([]);
  for (var i = [], a = 0; a < n.length; a++) i.push(accessLineAsync(e, t, n[a]));
  return Promise.all(i).then(function (e) {
    for (var t = Object.create(null), r = [], n = 0; n < e.length; n++) {
      var i = e[n];
      i && !t[i.url] && (t[i.url] = !0, i.order = n, i.score = candidateScore(i), r.push(i));
    }
    return sortCandidates(r);
  });
}
function resolveRelativeUrl(e, t) {
  var r = String(e || "").trim();
  if (!r) return "";
  if (/^https?:\/\//i.test(r)) return r;
  var n = String(t || "").trim();
  if ("//" === r.slice(0, 2)) {
    var i = n.match(/^(https?:)/i);
    return (i ? i[1] : "https:") + r;
  }
  var a = n.match(/^(https?:\/\/[^\/?#]+)/i),
    s = a ? a[1] : "";
  if (!s) return r;
  if ("/" === r.charAt(0)) return s + r;
  for (var o = n.split("#")[0].split("?")[0], l = o.lastIndexOf("/"), c = ((l > s.length ? o.slice(0, l + 1) : s + "/").slice(s.length) + r).split("/"), u = [], g = 0; g < c.length; g++) {
    var f = c[g];
    f && "." !== f && (".." === f ? u.length && u.pop() : u.push(f));
  }
  return s + "/" + u.join("/");
}
function urlDirPrefix(e) {
  var t = String(e || "").split("#")[0].split("?")[0],
    r = t.lastIndexOf("/");
  return r > 8 ? t.slice(0, r + 1) : t;
}
function isAdSegmentUrl(e) {
  for (var t = String(e || ""), r = 0; r < AD_URL_PATTERNS.length; r++) if (AD_URL_PATTERNS[r].test(t)) return !0;
  return !1;
}
function pickBestVariant(e, t) {
  for (var r = String(e || "").split(/\r?\n/), n = -1, i = "", a = 0, s = 0; s < r.length; s++) {
    var o = r[s].trim();
    if (o) if (0 !== o.indexOf("#EXT-X-STREAM-INF:")) {
      if ("#" !== o.charAt(0)) {
        var l = resolveRelativeUrl(o, t);
        l && a >= n && (n = a, i = l), a = 0;
      }
    } else {
      var c = o.match(/BANDWIDTH=(\d+)/i);
      a = c ? parseInt(c[1], 10) : 0;
    }
  }
  return i;
}
function firstSegmentUrl(e, t) {
  for (var r = String(e || "").split(/\r?\n/), n = 0; n < r.length; n++) {
    var i = r[n].trim();
    if (i && "#" !== i.charAt(0)) {
      var a = resolveRelativeUrl(i, t);
      if (/^https:\/\//i.test(a)) return a;
    }
  }
  return "";
}
function stripSplicedAds(e, t) {
  var r = String(e || "");
  if (!r || -1 === r.indexOf("#EXTM3U")) return null;
  if (-1 !== r.indexOf("#EXT-X-STREAM-INF")) return null;
  if (r.length > MAX_INLINE_PLAYLIST_BYTES) return null;
  var n,
    i = r.split(/\r?\n/),
    a = [],
    s = [],
    o = {
      hasLeadingDisc: !1,
      segments: [],
      duration: 0,
      singleDir: null
    },
    l = [],
    c = 0,
    u = "",
    g = !1,
    f = !1;
  for (n = 0; n < i.length; n++) {
    var h = i[n].trim();
    if (h) if ("#EXT-X-ENDLIST" !== h) {
      if ("#EXT-X-DISCONTINUITY" !== h) {
        if ("#" === h.charAt(0)) {
          0 === h.indexOf("#EXT-X-KEY:") && (u = h);
          var p = 0 === h.indexOf("#EXTINF:") || 0 === h.indexOf("#EXT-X-BYTERANGE") || 0 === h.indexOf("#EXT-X-KEY:");
          if (g || p) {
            if (0 === h.indexOf("#EXTINF:")) {
              var m = h.match(/^#EXTINF:([0-9.]+)/);
              c = m ? parseFloat(m[1]) : 0, (!isFinite(c) || c < 0) && (c = 0);
            }
            l.push(h);
          } else a.push(h);
        } else {
          g = !0;
          var d = resolveRelativeUrl(h, t);
          o.segments.push({
            rawUri: h,
            absUrl: d,
            dirPrefix: urlDirPrefix(d),
            duration: c,
            activeKey: u,
            preTags: l
          }), o.duration += c, l = [], c = 0;
        }
      } else o.segments.length && s.push(o), o = {
        hasLeadingDisc: !0,
        segments: [],
        duration: 0,
        singleDir: null
      }, l = [], c = 0;
    } else f = !0;
  }
  if (o.segments.length && s.push(o), s.length < 2) return null;
  var v,
    y = Object.create(null),
    I = 0,
    A = 0;
  for (v = 0; v < s.length; v++) {
    for (var _ = s[v], E = _.segments[0].dirPrefix, S = 0; S < _.segments.length; S++) {
      var x = _.segments[S];
      I++, A += x.duration, y[x.dirPrefix] = (y[x.dirPrefix] || 0) + x.duration, x.dirPrefix !== E && (E = null);
    }
    _.singleDir = E;
  }
  if (I < 12 || A <= 0) return null;
  var k = "",
    T = -1;
  for (var b in y) y[b] > T && (T = y[b], k = b);
  if (!k || T / A < .72) return null;
  var N = 0,
    U = 0;
  for (v = 0; v < s.length; v++) {
    for (var P = s[v], L = P.segments.length > 0, O = 0; O < P.segments.length; O++) if (!isAdSegmentUrl(P.segments[O].absUrl)) {
      L = !1;
      break;
    }
    var w = P.segments.length <= 15 && P.duration <= 45,
      M = null !== P.singleDir && P.singleDir !== k,
      D = v > 0 && s[v - 1].singleDir === k,
      C = v + 1 < s.length && s[v + 1].singleDir === k,
      X = L || M && w && (D || C) && (P.hasLeadingDisc || 0 === v);
    P.dropped = X, X ? N++ : U += P.segments.length;
  }
  if (0 === N || U < 5) return null;
  var R = a.length ? a.slice() : ["#EXTM3U", "#EXT-X-VERSION:3"],
    z = !1,
    K = "";
  for (v = 0; v < s.length; v++) {
    var J = s[v];
    if (!J.dropped) {
      z && J.hasLeadingDisc && J.singleDir !== k && R.push("#EXT-X-DISCONTINUITY");
      for (var B = 0; B < J.segments.length; B++) {
        for (var j = J.segments[B], F = !1, H = 0; H < j.preTags.length; H++) 0 === j.preTags[H].indexOf("#EXT-X-KEY:") && (F = !0);
        j.activeKey && j.activeKey !== K && !F && (R.push(j.activeKey), K = j.activeKey);
        for (var Y = 0; Y < j.preTags.length; Y++) R.push(j.preTags[Y]), 0 === j.preTags[Y].indexOf("#EXT-X-KEY:") && (K = j.preTags[Y]);
        R.push(j.rawUri), z = !0;
      }
    }
  }
  f && R.push("#EXT-X-ENDLIST");
  var q = R.join("\n") + "\n";
  return q.length > MAX_INLINE_PLAYLIST_BYTES ? null : q;
}
function countSegments(e) {
  for (var t = String(e || "").split(/\r?\n/), r = 0, n = 0; n < t.length; n++) {
    var i = t[n].trim();
    i && "#" !== i.charAt(0) && r++;
  }
  return r;
}
function fetchPlaylistAsync(e) {
  return host.fetchAsync({
    url: e,
    method: "GET",
    headers: {
      "User-Agent": UA,
      Accept: "*/*"
    },
    timeoutMs: PROBE_TIMEOUT_MS
  });
}
function confirmPlaylistAsync(e, t, r) {
  var n = stripSplicedAds(r, t),
    i = firstSegmentUrl(n || r, t);
  return i ? host.fetchAsync({
    url: i,
    method: "GET",
    headers: {
      "User-Agent": UA,
      Accept: "*/*",
      Range: "bytes=0-4095"
    },
    timeoutMs: PROBE_TIMEOUT_MS
  }).then(function (i) {
    return i && i.ok ? {
      cand: e,
      baseUrl: t,
      playlist: n || "",
      removed: n ? Math.max(0, countSegments(r) - countSegments(n)) : 0
    } : null;
  }).catch(function () {
    return null;
  }) : Promise.resolve(null);
}
function probeCandidateAsync(e) {
  return /^https:\/\//i.test(e.url) ? fetchPlaylistAsync(e.url).then(function (t) {
    if (!t || !t.ok || !t.text || -1 === String(t.text).indexOf("#EXTM3U")) return null;
    var r = t.url || e.url,
      n = String(t.text);
    if (-1 !== n.indexOf("#EXT-X-STREAM-INF")) {
      var i = pickBestVariant(n, r);
      return i ? fetchPlaylistAsync(i).then(function (t) {
        return t && t.ok && t.text && -1 !== String(t.text).indexOf("#EXTM3U") ? confirmPlaylistAsync(e, t.url || i, String(t.text)) : null;
      }).catch(function () {
        return null;
      }) : null;
    }
    return confirmPlaylistAsync(e, r, n);
  }).catch(function () {
    return null;
  }) : Promise.resolve(null);
}
function pickPlayableAsync(e) {
  if (!e.length) return Promise.resolve(null);
  for (var t = [], r = 0; r < e.length; r++) t.push(probeCandidateAsync(e[r]));
  return Promise.all(t).then(function (e) {
    for (var t = 0; t < e.length; t++) if (e[t]) return e[t];
    return null;
  });
}
module.exports = {
  init: function () {
    return {
      ok: !0
    };
  },
  home: function (e) {
    var t = Math.max(1, toInt(e && e.page, 1)),
      r = Math.min(40, Math.max(1, toInt(e && e.size, 20)));
    return walkCatalog(t, r, "", "", "popular").then(function (e) {
      return buildCatalogPage(t, r, e);
    });
  },
  search: function (e) {
    var t = String(e && e.q || "").trim(),
      r = Math.max(1, toInt(e && e.page, 1)),
      n = Math.min(40, Math.max(1, toInt(e && e.size, 20)));
    return t ? getJsonAsync("/search?q=" + encodeURIComponent(t) + "&page_size=" + n + "&page=" + r).then(function (e) {
      var i = mapItems(e.items),
        a = e.page || {},
        s = toInt(e.found, i.length),
        o = !0 === a.has_more ? r + 1 : r;
      return i.length || (o = r > 1 ? r - 1 : 0), {
        keyword: t,
        items: i,
        pagination: {
          page: r,
          pages: o,
          size: n,
          total: Math.max(s, i.length)
        }
      };
    }) : {
      keyword: "",
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: n,
        total: 0
      }
    };
  },
  category: function (e) {
    var t = String(e && e.cate || "movie").toLowerCase(),
      r = Math.max(1, toInt(e && e.page, 1)),
      n = Math.min(40, Math.max(1, toInt(e && e.size, 20))),
      i = String(e && e.sort || ""),
      a = String(e && e.order || "");
    if ("updates" === t) return getJsonAsync("/rankings/latest?page_size=50").then(function (e) {
      var i = mapItems(e.items),
        a = (r - 1) * n,
        s = i.slice(a, a + n),
        o = Math.ceil(i.length / n);
      return {
        cate: t,
        items: s,
        pagination: {
          page: r,
          pages: o,
          size: n,
          total: i.length
        }
      };
    });
    var s = CHANNEL_KINDS[t] || "movie",
      o = i && "全部" !== i && "all" !== i && "comprehensive" !== i ? i : "",
      l = ORDER_KEYS[a] && "weekly" !== a ? a : "";
    return walkCatalog(r, n, s, o, l).then(function (e) {
      var i = buildCatalogPage(r, n, e);
      return i.cate = t, i;
    });
  },
  topics: function () {
    return getJsonAsync("/topics?page_size=50").then(function (e) {
      for (var t = Array.isArray(e.items) ? e.items : [], r = [], n = 0; n < t.length; n++) {
        var i = t[n] || {},
          a = String(i.topic_key || "").trim();
        a && r.push({
          id: toInt(i.id) > 0 ? toInt(i.id) : hashToId(a),
          slug: a,
          title: cleanText(i.name || i.title, 40) || a,
          cover: absHttpsUrl(i.cover_url || i.cover_thumb_url || i.backdrop_url),
          intro: cleanText(i.summary || i.subtitle || i.description, 120),
          video_count: toInt(i.work_count)
        });
      }
      return {
        items: r
      };
    });
  },
  topic: function (e) {
    var t = String(e && e.slug || "").trim();
    if (!t) throw makeUserError("无效专题");
    var r = Math.max(1, toInt(e && e.page, 1)),
      n = Math.min(40, Math.max(1, toInt(e && e.size, 20)));
    return getJsonAsync("/topics/" + encodeURIComponent(t)).then(function (e) {
      var i = mapItems(e.items),
        a = (r - 1) * n,
        s = i.slice(a, a + n);
      return {
        topic: {
          id: toInt(e.id) > 0 ? toInt(e.id) : hashToId(t),
          slug: t,
          title: cleanText(e.name || e.title, 40) || t,
          cover: absHttpsUrl(e.cover_url || e.backdrop_url),
          intro: cleanText(e.summary || e.description || e.subtitle, 160),
          video_count: toInt(e.work_count, i.length)
        },
        videos: {
          items: s,
          pagination: {
            page: r,
            pages: Math.ceil(i.length / n),
            size: n,
            total: i.length
          }
        }
      };
    });
  },
  rank: function (e) {
    var t = rankKind(e && e.kind);
    return getJsonAsync("/rankings/" + t + "?page_size=30").then(function (e) {
      for (var r = Array.isArray(e.items) ? e.items : [], n = [], i = 0; i < r.length; i++) {
        var a = r[i] || {},
          s = Number(a.id);
        if (Number.isSafeInteger(s) && !(s <= 0)) {
          var o = String(a.kind || ""),
            l = toInt(a.heat_score || a.hits);
          n.push({
            rank: n.length + 1,
            video_id: s,
            title: cleanText(a.title, 60) || String(s),
            cover: absHttpsUrl(a.poster_url || a.backdrop_url),
            tags: Array.isArray(a.tags) ? a.tags.slice(0, 6) : [],
            score: Number(a.score) || 0,
            cate_name: KIND_LABELS[o] || "影视",
            episode_count: 1,
            is_finished: "movie" === o || "documentary" === o || /完结|全\d|大结局/.test(String(a.remarks || "")),
            metric_label: "热度",
            metric_value: l,
            metrics: {
              collect: 0,
              comment: 0,
              like: 0,
              play: l
            }
          });
        }
      }
      return {
        type: t,
        items: n
      };
    });
  },
  searchHot: function () {
    return getJsonAsync("/search/trending?limit=8").then(function (e) {
      for (var t = (Array.isArray(e.items) ? e.items : []).slice(0, 6), r = [], n = 0; n < t.length; n++) r.push(function (e) {
        return getJsonAsync("/search?q=" + encodeURIComponent(e.text) + "&page_size=1").then(function (t) {
          var r = Array.isArray(t.items) && t.items.length ? t.items[0] : null,
            n = r ? Number(r.id) : 0;
          return !Number.isSafeInteger(n) || n <= 0 ? null : {
            video_id: n,
            title: String(e.text || r.title || ""),
            plays: String(toInt(e.score))
          };
        }).catch(function () {
          return null;
        });
      }(t[n]));
      return Promise.all(r).then(function (e) {
        for (var t = [], r = 0; r < e.length; r++) e[r] && t.push(e[r]);
        return {
          items: t
        };
      });
    });
  },
  detail: function (e) {
    var t = Number(e && e.id);
    if (!Number.isSafeInteger(t) || t <= 0) throw makeUserError("无效影片编号");
    return Promise.all([getJsonAsync("/works/" + t), getEpisodes(t)]).then(function (e) {
      var r = e[0] || {},
        n = e[1] || [];
      if (!r || !r.id) throw makeUserError("未找到该影片");
      for (var i = [], a = 0; a < n.length; a++) i.push({
        ep_num: toInt(n[a].index, a) + 1,
        title: cleanText(n[a].name, 40) || "第 " + (a + 1) + " 集",
        duration: 0,
        status: 1
      });
      i.length || (i = [{
        ep_num: 1,
        title: cleanText(r.remarks, 20) || "正片",
        duration: 0,
        status: 1
      }]);
      for (var s = [], o = Array.isArray(r.classes) ? r.classes : [], l = 0; l < o.length && s.length < 6; l++) {
        var c = cleanText(o[l], 12);
        c && -1 === s.indexOf(c) && s.push(c);
      }
      var u = "荐片影视";
      if ("string" == typeof r.directors && r.directors) u = cleanText(r.directors, 20);else if (Array.isArray(r.directors) && r.directors.length) u = cleanText(r.directors[0], 20) || u;else if (Array.isArray(r.credits)) for (var g = 0; g < r.credits.length; g++) if (r.credits[g] && "director" === r.credits[g].role && r.credits[g].name) {
        u = cleanText(r.credits[g].name, 20);
        break;
      }
      var f = String(r.remarks || "");
      return {
        id: t,
        title: cleanText(r.title, 60) || String(t),
        description: cleanText(r.summary, 600),
        cover: absHttpsUrl(r.poster_url || r.backdrop_url),
        tags: s,
        score: Number(r.score) || 0,
        episode_count: i.length,
        total_episodes: i.length,
        episodes: i,
        counts: {
          like: 0,
          collect: 0,
          comment: toInt(r.review_count),
          hot: toInt(r.heat_score || r.hits)
        },
        author: {
          id: 1,
          name: u || "荐片影视",
          avatar: ""
        },
        duration: 0,
        is_finished: "movie" === String(r.kind || "") || /完结|全\d|大结局/.test(f),
        is_original: 0
      };
    });
  },
  related: function (e) {
    var t = Number(e && e.id);
    if (!Number.isSafeInteger(t) || t <= 0) throw makeUserError("无效影片编号");
    return getJsonAsync("/works/" + t + "/related?page_size=12").then(function (e) {
      for (var r = mapItems(e.items), n = [], i = 0; i < r.length; i++) r[i].id !== t && n.push(r[i]);
      return {
        items: n
      };
    });
  },
  playback: function (e) {
    var t = Number(e && e.id),
      r = Math.max(1, toInt(e && e.ep, 1));
    if (!Number.isSafeInteger(t) || t <= 0) throw makeUserError("无效影片编号");
    return getEpisodes(t).then(function (e) {
      if (e.length && e.length < 200 && r > e.length) throw makeUserError("第 " + r + " 集不存在");
      var n = pickEpisode(e, r);
      return getJsonAsync("/works/" + t + "/playback-manifest").then(function (e) {
        var i = e && Array.isArray(e.lines) ? e.lines : [];
        if (!i.length) throw makeUserError("未找到可用的播放线路");
        return collectCandidatesAsync(t, n, i).then(function (e) {
          if (!e.length) throw makeUserError("当前影片暂无可用播放线路");
          return pickPlayableAsync(e).then(function (i) {
            var a = i ? i.cand : e[0],
              s = i && i.baseUrl || a.url,
              o = cleanText(a.name, 20),
              l = cleanText(n.name, 40) || "第 " + r + " 集",
              c = {
                id: t,
                ep: r,
                title: o && o !== l ? o + " · " + l : l,
                duration: 0,
                video_url: s,
                streams: {
                  main: s
                }
              };
            return i && i.playlist && (c.playlist = i.playlist, c.playlistBaseUrl = i.baseUrl), c;
          });
        });
      });
    });
  },
  discoverMirrors: function () {
    for (var e = [], t = 0; t < API_LINES.length; t++) e.push({
      url: API_LINES[t].origin,
      name: API_LINES[t].name
    });
    return {
      items: e,
      source: "jianpian-official"
    };
  },
  probeLine: function (e) {
    var t = mirrorIndexFor(e && e.baseUrl),
      r = API_LINES[t],
      n = r.prefix + "/catalog/works?content_scope=all&page_size=1";
    return host.fetchAsync({
      url: r.origin + n,
      method: "GET",
      headers: {
        "User-Agent": UA,
        Accept: "application/json",
        Referer: r.origin + "/",
        "X-Device-ID": DEVICE_ID
      },
      timeoutMs: 4e3
    }).then(function (e) {
      if (!e || !e.ok) return {
        ok: !1
      };
      try {
        var t = JSON.parse(String(e.text || "{}"));
        return {
          ok: !!(t && Array.isArray(t.items) && t.items.length > 0)
        };
      } catch (e) {
        return {
          ok: !1
        };
      }
    }).catch(function () {
      return {
        ok: !1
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