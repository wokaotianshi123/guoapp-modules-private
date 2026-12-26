(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "kankanya";
var __hgInfo = {
  "name": "看看鸭",
  "origins": [
    "https://www.kankanya.pro",
    "https://www.kankanya.fun",
    "https://www.kankanya.me",
    "https://www.kankanya.tv",
    "https://www.kankanya.la",
    "https://www.kankanya.art"
  ],
  "mediaOrigins": [
    "https://*.kankanya.pro",
    "https://*.kankanya.fun",
    "https://*.kankanya.me",
    "https://*.kankanya.tv",
    "https://*.kankanya.la",
    "https://*.kankanya.art",
    "https://*.doubanic.com",
    "https://*.qpic.cn",
    "https://*.iqiyipic.com",
    "https://*.alicdn.com",
    "https://*.cmecloud.cn",
    "https://*.byteimg.com",
    "https://*.bytetos.com"
  ],
  "publishOrigins": [],
  "baseUrl": "https://www.kankanya.pro",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "browser"
};
var __hgChannels = [
  {
    "id": "1",
    "label": "电影"
  },
  {
    "id": "2",
    "label": "剧集"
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
    "id": "movie_hot",
    "label": "热门电影"
  },
  {
    "id": "drama_score",
    "label": "高分好剧"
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
var DEFAULT_BASE = "https://www.kankanya.pro";
var BUILTIN_MIRRORS = [{
  url: "https://www.kankanya.pro",
  name: "推荐线路 (.pro)"
}, {
  url: "https://www.kankanya.fun",
  name: "备用线路 1 (.fun)"
}, {
  url: "https://www.kankanya.me",
  name: "备用线路 2 (.me)"
}, {
  url: "https://www.kankanya.tv",
  name: "备用线路 3 (.tv)"
}, {
  url: "https://www.kankanya.la",
  name: "备用线路 4 (.la)"
}, {
  url: "https://www.kankanya.art",
  name: "备用线路 5 (.art)"
}];
var BUCKET_COUNT = 8;
var BUCKET_LIMIT = 250;
var MAX_PROBE_LINES = 6;
var DETAIL_CACHE_KEY = "ld_cache";
var PLAYER_DIR_CACHE_KEY = "pdir_map";
var DECODE1_KEY = "098f6bcd4621d373cade4e832627b4f6";
var DECODE2_ALPHA = "PXhw7UT1B0a9kQDKZsjIASmOezxYG4CHo5Jyfg2b8FLpEvRr3WtVnlqMidu6cN";
var CATE_ALIAS = {
  "1": "1",
  "2": "2",
  "3": "3",
  "4": "4",
  "dianying": "1",
  "juji": "2",
  "zongyi": "3",
  "dongman": "4"
};
var CATE_SLUG = {
  "1": "dianying",
  "2": "juji",
  "3": "zongyi",
  "4": "dongman"
};
var RUNTIME_CATEGORIES = [{
  id: "1",
  name: "电影"
}, {
  id: "2",
  name: "剧集"
}, {
  id: "3",
  name: "综艺"
}, {
  id: "4",
  name: "动漫"
}, {
  id: "new",
  name: "今日更新"
}, {
  id: "2|area:中国大陆",
  name: "国产剧"
}, {
  id: "2|area:美国",
  name: "美剧"
}, {
  id: "2|area:韩国",
  name: "韩剧"
}, {
  id: "2|area:日本",
  name: "日剧"
}, {
  id: "2|area:中国香港",
  name: "港剧"
}, {
  id: "2|area:英国",
  name: "英剧"
}, {
  id: "4|area:中国大陆",
  name: "国产动漫"
}, {
  id: "4|area:日本",
  name: "日本动漫"
}, {
  id: "1|cls:动作",
  name: "动作片"
}, {
  id: "1|cls:科幻",
  name: "科幻片"
}, {
  id: "1|cls:喜剧",
  name: "喜剧片"
}, {
  id: "2|cls:悬疑",
  name: "悬疑剧"
}, {
  id: "2|cls:古装",
  name: "古装剧"
}, {
  id: "year_2026",
  name: "2026新片"
}, {
  id: "year_2025",
  name: "2025精选"
}];
var TAG_GROUPS = [{
  id: 1,
  name: "热门题材",
  sort: 1,
  tags: [{
    id: 101,
    name: "剧情",
    slug: "juqing",
    video_count: 860
  }, {
    id: 102,
    name: "喜剧",
    slug: "xiju",
    video_count: 620
  }, {
    id: 103,
    name: "动作",
    slug: "dongzuo",
    video_count: 580
  }, {
    id: 104,
    name: "爱情",
    slug: "aiqing",
    video_count: 540
  }, {
    id: 105,
    name: "科幻",
    slug: "kehuan",
    video_count: 420
  }, {
    id: 106,
    name: "悬疑",
    slug: "xuanyi",
    video_count: 460
  }, {
    id: 107,
    name: "犯罪",
    slug: "fanzui",
    video_count: 410
  }, {
    id: 108,
    name: "惊悚",
    slug: "jingsong",
    video_count: 350
  }, {
    id: 109,
    name: "恐怖",
    slug: "kongbu",
    video_count: 310
  }, {
    id: 110,
    name: "奇幻",
    slug: "qihuan",
    video_count: 390
  }, {
    id: 111,
    name: "冒险",
    slug: "maoxian",
    video_count: 340
  }, {
    id: 112,
    name: "战争",
    slug: "zhanzheng",
    video_count: 230
  }, {
    id: 113,
    name: "古装",
    slug: "guzhuang",
    video_count: 380
  }, {
    id: 114,
    name: "武侠",
    slug: "wuxia",
    video_count: 190
  }, {
    id: 115,
    name: "家庭",
    slug: "jiating",
    video_count: 260
  }, {
    id: 116,
    name: "历史",
    slug: "lishi",
    video_count: 210
  }, {
    id: 117,
    name: "传记",
    slug: "zhuanji",
    video_count: 160
  }, {
    id: 118,
    name: "灾难",
    slug: "zainan",
    video_count: 140
  }, {
    id: 119,
    name: "纪录片",
    slug: "jilupian",
    video_count: 220
  }]
}, {
  id: 2,
  name: "剧集专区",
  sort: 2,
  tags: [{
    id: 201,
    name: "国产",
    slug: "guochan",
    video_count: 720
  }, {
    id: 202,
    name: "美剧",
    slug: "meiju",
    video_count: 520
  }, {
    id: 203,
    name: "韩剧",
    slug: "hanju",
    video_count: 430
  }, {
    id: 204,
    name: "日剧",
    slug: "riju",
    video_count: 360
  }, {
    id: 205,
    name: "港剧",
    slug: "gangju",
    video_count: 280
  }, {
    id: 206,
    name: "台剧",
    slug: "taiju",
    video_count: 190
  }, {
    id: 207,
    name: "英剧",
    slug: "yingju",
    video_count: 210
  }, {
    id: 208,
    name: "泰剧",
    slug: "taiju-th",
    video_count: 170
  }]
}, {
  id: 3,
  name: "国家地区",
  sort: 3,
  tags: [{
    id: 301,
    name: "中国大陆",
    slug: "cn-mainland",
    video_count: 980
  }, {
    id: 302,
    name: "美国",
    slug: "usa",
    video_count: 890
  }, {
    id: 303,
    name: "日本",
    slug: "japan",
    video_count: 680
  }, {
    id: 304,
    name: "韩国",
    slug: "korea",
    video_count: 510
  }, {
    id: 305,
    name: "中国香港",
    slug: "hongkong",
    video_count: 420
  }, {
    id: 306,
    name: "中国台湾",
    slug: "taiwan",
    video_count: 260
  }, {
    id: 307,
    name: "英国",
    slug: "uk",
    video_count: 320
  }, {
    id: 308,
    name: "泰国",
    slug: "thailand",
    video_count: 190
  }, {
    id: 309,
    name: "法国",
    slug: "france",
    video_count: 210
  }, {
    id: 310,
    name: "印度",
    slug: "india",
    video_count: 160
  }]
}, {
  id: 4,
  name: "动漫与综艺",
  sort: 4,
  tags: [{
    id: 401,
    name: "国漫",
    slug: "guoman",
    video_count: 480
  }, {
    id: 402,
    name: "日漫",
    slug: "riman",
    video_count: 640
  }, {
    id: 403,
    name: "欧美动漫",
    slug: "oumei-dm",
    video_count: 240
  }, {
    id: 404,
    name: "热血",
    slug: "rexue",
    video_count: 350
  }, {
    id: 405,
    name: "玄幻",
    slug: "xuanhuan",
    video_count: 290
  }, {
    id: 406,
    name: "动画",
    slug: "donghua",
    video_count: 410
  }, {
    id: 407,
    name: "真人秀",
    slug: "zhenrenxiu",
    video_count: 270
  }, {
    id: 408,
    name: "脱口秀",
    slug: "tuokouxiu",
    video_count: 150
  }, {
    id: 409,
    name: "音乐",
    slug: "yinyue",
    video_count: 160
  }, {
    id: 410,
    name: "选秀",
    slug: "xuanxiu",
    video_count: 110
  }]
}, {
  id: 5,
  name: "上映年份",
  sort: 5,
  tags: [{
    id: 501,
    name: "2026",
    slug: "2026",
    video_count: 520
  }, {
    id: 502,
    name: "2025",
    slug: "2025",
    video_count: 840
  }, {
    id: 503,
    name: "2024",
    slug: "2024",
    video_count: 780
  }, {
    id: 504,
    name: "2023",
    slug: "2023",
    video_count: 710
  }, {
    id: 505,
    name: "2022",
    slug: "2022",
    video_count: 650
  }, {
    id: 506,
    name: "2021",
    slug: "2021",
    video_count: 590
  }, {
    id: 507,
    name: "2020",
    slug: "2020",
    video_count: 540
  }, {
    id: 508,
    name: "2019",
    slug: "2019",
    video_count: 490
  }]
}];
var HOT_TAGS_LIST = [{
  name: "2026",
  slug: "2026"
}, {
  name: "2025",
  slug: "2025"
}, {
  name: "国产",
  slug: "guochan"
}, {
  name: "悬疑",
  slug: "xuanyi"
}, {
  name: "古装",
  slug: "guzhuang"
}, {
  name: "科幻",
  slug: "kehuan"
}, {
  name: "动作",
  slug: "dongzuo"
}, {
  name: "喜剧",
  slug: "xiju"
}, {
  name: "爱情",
  slug: "aiqing"
}, {
  name: "犯罪",
  slug: "fanzui"
}, {
  name: "美剧",
  slug: "meiju"
}, {
  name: "韩剧",
  slug: "hanju"
}, {
  name: "日剧",
  slug: "riju"
}, {
  name: "国漫",
  slug: "guoman"
}, {
  name: "日漫",
  slug: "riman"
}, {
  name: "玄幻",
  slug: "xuanhuan"
}, {
  name: "真人秀",
  slug: "zhenrenxiu"
}, {
  name: "纪录片",
  slug: "jilupian"
}];
var TAG_ROUTE_MAP = {
  "剧情": {
    typeId: "2",
    cls: "剧情",
    fbTypeId: "1"
  },
  "喜剧": {
    typeId: "1",
    cls: "喜剧",
    fbTypeId: "2"
  },
  "动作": {
    typeId: "1",
    cls: "动作",
    fbTypeId: "2"
  },
  "爱情": {
    typeId: "2",
    cls: "爱情",
    fbTypeId: "1"
  },
  "科幻": {
    typeId: "1",
    cls: "科幻",
    fbTypeId: "2"
  },
  "悬疑": {
    typeId: "2",
    cls: "悬疑",
    fbTypeId: "1"
  },
  "犯罪": {
    typeId: "2",
    cls: "犯罪",
    fbTypeId: "1"
  },
  "惊悚": {
    typeId: "1",
    cls: "惊悚",
    fbTypeId: "2"
  },
  "恐怖": {
    typeId: "1",
    cls: "恐怖",
    fbTypeId: "2"
  },
  "奇幻": {
    typeId: "1",
    cls: "奇幻",
    fbTypeId: "4"
  },
  "冒险": {
    typeId: "1",
    cls: "冒险",
    fbTypeId: "4"
  },
  "战争": {
    typeId: "1",
    cls: "战争",
    fbTypeId: "2"
  },
  "古装": {
    typeId: "2",
    cls: "古装",
    fbTypeId: "1"
  },
  "武侠": {
    typeId: "2",
    cls: "武侠",
    fbTypeId: "1"
  },
  "家庭": {
    typeId: "2",
    cls: "家庭",
    fbTypeId: "1"
  },
  "历史": {
    typeId: "2",
    cls: "历史",
    fbTypeId: "1"
  },
  "传记": {
    typeId: "1",
    cls: "传记",
    fbTypeId: "2"
  },
  "灾难": {
    typeId: "1",
    cls: "灾难",
    fbTypeId: "2"
  },
  "纪录片": {
    typeId: "1",
    cls: "纪录片",
    fbTypeId: "3"
  },
  "国产": {
    typeId: "2",
    area: "中国大陆",
    fbTypeId: "1"
  },
  "国产剧": {
    typeId: "2",
    area: "中国大陆",
    fbTypeId: "1"
  },
  "美剧": {
    typeId: "2",
    area: "美国",
    fbTypeId: "1"
  },
  "韩剧": {
    typeId: "2",
    area: "韩国",
    fbTypeId: "1"
  },
  "日剧": {
    typeId: "2",
    area: "日本",
    fbTypeId: "1"
  },
  "港剧": {
    typeId: "2",
    area: "中国香港",
    fbTypeId: "1"
  },
  "台剧": {
    typeId: "2",
    area: "中国台湾",
    fbTypeId: "1"
  },
  "英剧": {
    typeId: "2",
    area: "英国",
    fbTypeId: "1"
  },
  "泰剧": {
    typeId: "2",
    area: "泰国",
    fbTypeId: "1"
  },
  "中国大陆": {
    typeId: "2",
    area: "中国大陆",
    fbTypeId: "1"
  },
  "美国": {
    typeId: "1",
    area: "美国",
    fbTypeId: "2"
  },
  "日本": {
    typeId: "4",
    area: "日本",
    fbTypeId: "2"
  },
  "韩国": {
    typeId: "2",
    area: "韩国",
    fbTypeId: "1"
  },
  "中国香港": {
    typeId: "1",
    area: "中国香港",
    fbTypeId: "2"
  },
  "中国台湾": {
    typeId: "2",
    area: "中国台湾",
    fbTypeId: "1"
  },
  "英国": {
    typeId: "2",
    area: "英国",
    fbTypeId: "1"
  },
  "泰国": {
    typeId: "2",
    area: "泰国",
    fbTypeId: "1"
  },
  "法国": {
    typeId: "1",
    area: "法国",
    fbTypeId: "2"
  },
  "印度": {
    typeId: "1",
    area: "印度",
    fbTypeId: "2"
  },
  "国漫": {
    typeId: "4",
    area: "中国大陆",
    fbTypeId: "4"
  },
  "日漫": {
    typeId: "4",
    area: "日本",
    fbTypeId: "4"
  },
  "欧美动漫": {
    typeId: "4",
    area: "美国",
    fbTypeId: "4"
  },
  "热血": {
    typeId: "4",
    cls: "热血",
    fbTypeId: "1"
  },
  "玄幻": {
    typeId: "4",
    cls: "玄幻",
    fbTypeId: "2"
  },
  "动画": {
    typeId: "1",
    cls: "动画",
    fbTypeId: "4"
  },
  "真人秀": {
    typeId: "3",
    cls: "真人秀",
    fbTypeId: "3"
  },
  "脱口秀": {
    typeId: "3",
    cls: "脱口秀",
    fbTypeId: "3"
  },
  "音乐": {
    typeId: "3",
    cls: "音乐",
    fbTypeId: "1"
  },
  "选秀": {
    typeId: "3",
    cls: "选秀",
    fbTypeId: "3"
  }
};
function getBaseUrl() {
  var fb = host.info && Array.isArray(host.info.origins) && host.info.origins[0] || DEFAULT_BASE;
  return String(host.info && host.info.baseUrl || fb).replace(/\/+$/, "");
}
function absHttpsUrl(raw) {
  var s = String(raw || "").trim();
  if (!s) return "";
  if (s.indexOf("data:") === 0) return "";
  if (s.indexOf("//") === 0) return "https:" + s;
  if (s.charAt(0) === "/") return getBaseUrl() + s;
  return s.replace(/^http:\/\//i, "https://");
}
function extractHostname(url) {
  var m = String(url || "").match(/^https:\/\/([^/:?#]+)/i);
  return m ? m[1].toLowerCase() : "";
}
function isUrlInMediaOrigins(url) {
  var h = extractHostname(url);
  if (!h) return false;
  var list = host.info && Array.isArray(host.info.mediaOrigins) ? host.info.mediaOrigins : [];
  for (var i = 0; i < list.length; i++) {
    var entry = String(list[i] || "").trim().toLowerCase();
    if (!entry) continue;
    if (entry.indexOf("https://*.") === 0) {
      var suffix = entry.slice(10);
      if (h.length > suffix.length + 1 && h.slice(-(suffix.length + 1)) === "." + suffix) {
        return true;
      }
    } else if (entry.indexOf("https://") === 0) {
      var eh = extractHostname(entry);
      if (eh && eh === h) return true;
    }
  }
  return false;
}
function cleanText(raw) {
  return String(raw || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, "\"").replace(/&#39;|&apos;/gi, "'").replace(/[\u200B-\u200D\uFEFF]/g, "").replace(/\s+/g, " ").trim();
}
function cleanLineLabel(rawHtmlOrText, fallback) {
  var stripped = String(rawHtmlOrText || "").replace(/<small[\s\S]*?<\/small>/gi, "");
  var s = cleanText(stripped).replace(/[<>]/g, "").replace(/[\x00-\x1f\x7f]/g, "").trim();
  if (!s) s = String(fallback || "默认线路");
  return s.slice(0, 32);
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
function buildShowPath(typeId, area, by, cls, page, year) {
  var segs = [String(typeId || "1"), area ? encodeURIComponent(area) : "", by ? String(by) : "", cls ? encodeURIComponent(cls) : "", "", "", "", "", page > 1 ? String(page) : "", "", "", year ? String(year) : ""];
  return "/show/" + segs.join("-") + ".html";
}
function normalizeSortOrder(raw, fallback) {
  var s = String(raw || "").trim().toLowerCase();
  if (s === "hits" || s === "hot") return "hits";
  if (s === "score" || s === "rating") return "score";
  if (s === "time" || s === "latest" || s === "new") return "time";
  return fallback || "time";
}
function isPlaceholderImage(url) {
  var s = String(url || "").trim().toLowerCase();
  if (!s || s.indexOf("data:") === 0) return true;
  if (s.indexOf("load.gif") !== -1 || s.indexOf("placeholder") !== -1) return true;
  return false;
}
function extractCoverFromImg(imgNode) {
  if (!imgNode || !imgNode.attrs) return "";
  var attrs = imgNode.attrs;
  var candidates = [attrs["data-original"], attrs["data-src"], attrs["data-lazy"], attrs.src];
  for (var i = 0; i < candidates.length; i++) {
    var raw = String(candidates[i] || "").trim();
    if (raw && !isPlaceholderImage(raw)) {
      return absHttpsUrl(raw);
    }
  }
  return "";
}
function extractDetailSlug(href) {
  var m = String(href || "").match(/\/detail\/([A-Za-z0-9_-]+)\.html/i);
  return m ? m[1] : "";
}
function slugToId(slug) {
  var hex = host.crypto.sha256Hex(String(slug || "").trim());
  var id = parseInt(hex.slice(0, 13), 16);
  return id > 0 ? id : 1;
}
function saveSlugMappings(slugs) {
  if (!Array.isArray(slugs) || !slugs.length) return;
  var groups = Object.create(null);
  var seen = Object.create(null);
  for (var i = 0; i < slugs.length; i++) {
    var s = String(slugs[i] || "").trim();
    if (!s || seen[s]) continue;
    seen[s] = true;
    var id = slugToId(s);
    var bKey = "sm_" + id % BUCKET_COUNT;
    if (!groups[bKey]) groups[bKey] = [];
    groups[bKey].push({
      idKey: String(id),
      slug: s
    });
  }
  var bKeys = Object.keys(groups);
  for (var b = 0; b < bKeys.length; b++) {
    var key = bKeys[b];
    var map = {};
    try {
      map = JSON.parse(host.storage.get(key) || "{}");
    } catch (e) {
      map = {};
    }
    var list = groups[key];
    var changed = false;
    for (var j = 0; j < list.length; j++) {
      var entry = list[j];
      if (map[entry.idKey] !== entry.slug) {
        delete map[entry.idKey];
        map[entry.idKey] = entry.slug;
        changed = true;
      }
    }
    if (changed) {
      var keys = Object.keys(map);
      while (keys.length > BUCKET_LIMIT) {
        delete map[keys.shift()];
      }
      host.storage.set(key, JSON.stringify(map));
    }
  }
}
function resolveSlugById(id) {
  var num = Number(id);
  if (!Number.isSafeInteger(num) || num <= 0) return "";
  var key = "sm_" + num % BUCKET_COUNT;
  var map = {};
  try {
    map = JSON.parse(host.storage.get(key) || "{}");
  } catch (e) {
    map = {};
  }
  return String(map[String(num)] || "").trim();
}
function saveDetailCache(slug, entry) {
  if (!slug || !entry) return;
  var cache = {};
  try {
    cache = JSON.parse(host.storage.get(DETAIL_CACHE_KEY) || "{}");
  } catch (e) {
    cache = {};
  }
  delete cache[slug];
  cache[slug] = entry;
  var keys = Object.keys(cache);
  while (keys.length > 3) {
    delete cache[keys.shift()];
  }
  var raw = JSON.stringify(cache);
  if (raw.length > 26000) {
    var compact = {};
    compact[slug] = {
      duration: entry.duration || 0,
      lines: (entry.lines || []).slice(0, 6).map(function (ln) {
        return {
          sid: ln.sid,
          name: ln.name,
          count: ln.count || (ln.episodes ? ln.episodes.length : 0)
        };
      })
    };
    raw = JSON.stringify(compact);
  }
  if (raw.length <= 28000) {
    try {
      host.storage.set(DETAIL_CACHE_KEY, raw);
    } catch (e) {}
  }
}
function getDetailCache(slug) {
  if (!slug) return null;
  try {
    var cache = JSON.parse(host.storage.get(DETAIL_CACHE_KEY) || "{}");
    return cache[slug] || null;
  } catch (e) {
    return null;
  }
}
function parseNoteMeta(note) {
  var text = cleanText(note);
  var epCount = 1;
  var mEp = text.match(/(\d+)\s*[集期话]/);
  if (mEp) {
    epCount = Math.max(1, toInt(mEp[1], 1));
  }
  var ongoing = /(?:更新至|更至|连载中|更新到)/i.test(text);
  var finished = !ongoing && /(?:[集期话]全|全\s*\d+\s*[集期话]|完结|正片|HD|BD|TC|超清|蓝光|1080P|720P|抢先)/i.test(text);
  return {
    episode_count: epCount,
    is_finished: finished
  };
}
function makeVideoCard(opts) {
  var eps = Math.max(1, toInt(opts.episode_count, 1));
  return {
    id: opts.id,
    title: cleanText(opts.title) || String(opts.id),
    cover: opts.cover || "",
    description: cleanText(opts.description),
    tags: Array.isArray(opts.tags) ? opts.tags.filter(Boolean).slice(0, 6) : [],
    score: Number(opts.score) || 0,
    episode_count: eps,
    total_episodes: Math.max(eps, toInt(opts.total_episodes, eps)),
    hot: toInt(opts.hot, 0),
    like_count: 0,
    collect_count: 0,
    comment_count: 0,
    is_finished: Boolean(opts.is_finished),
    is_original: 0
  };
}
function isChallengeHtml(html) {
  var head = String(html || "").slice(0, 8192);
  var titleMatch = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  var title = titleMatch ? cleanText(titleMatch[1]).toLowerCase() : "";
  if (/(?:人机验证|人機驗證|安全检查|安全檢查|安全验证|安全驗證|访问验证|訪問驗證|行为验证|行為驗證|just a moment|attention required|checking your browser|verifying you are human|verify you are human|captcha)/i.test(title)) {
    return true;
  }
  return /__cf_chl_opt|cf-browser-verification|cf_chl_prog|cdn-cgi\/challenge-platform\/|id=["']bt-info["']|防火墙正在检查您的访问/i.test(head);
}
function fetchHtmlAsync(path, referer, timeoutMs) {
  var fullUrl = absHttpsUrl(path);
  var reqHeaders = {
    "User-Agent": UA,
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Referer": referer || getBaseUrl() + "/"
  };
  return host.fetchAsync({
    url: fullUrl,
    method: "GET",
    timeoutMs: timeoutMs || 10000,
    headers: reqHeaders
  }).then(function (res) {
    var text = String(res && res.text || "");
    var challenge = isChallengeHtml(text);
    if (!res.ok && !challenge) {
      throw new Error("HTTP " + res.status);
    }
    if (!challenge) {
      return text;
    }
    if (typeof host.browserFetch === "function") {
      var bres = host.browserFetch({
        url: fullUrl,
        waitForSelector: ".module, .main, .header",
        timeoutMs: 18000,
        render: true,
        interactive: true
      });
      if (!bres || !bres.ok) {
        throw new Error("HTTP " + (bres && bres.status || 0));
      }
      var btext = String(bres.text || "");
      if (!isChallengeHtml(btext)) {
        return btext;
      }
    }
    throw makeUserError("站点防火墙验证超时，请稍后重试或切换其他站点线路");
  });
}
function parsePosterCards(html, selector, excludeId) {
  var nodes = host.htmlQuery(html, selector || "a.module-poster-item");
  var items = [];
  var slugs = [];
  var seen = Object.create(null);
  for (var i = 0; i < nodes.length; i++) {
    var node = nodes[i];
    var href = node.attrs && node.attrs.href || "";
    var slug = extractDetailSlug(href);
    if (!slug || seen[slug]) continue;
    var id = slugToId(slug);
    if (excludeId && id === excludeId) continue;
    seen[slug] = true;
    var imgNode = host.htmlQuery(node.html, "img")[0];
    var titleNode = host.htmlQuery(node.html, ".module-poster-item-title")[0];
    var noteNode = host.htmlQuery(node.html, ".module-item-note")[0];
    var title = cleanText(node.attrs && node.attrs.title || titleNode && titleNode.text || imgNode && imgNode.attrs && imgNode.attrs.alt || slug);
    var cover = extractCoverFromImg(imgNode);
    var note = cleanText(noteNode && noteNode.text);
    var meta = parseNoteMeta(note);
    slugs.push(slug);
    items.push(makeVideoCard({
      id: id,
      title: title,
      cover: cover,
      description: note,
      tags: [],
      episode_count: meta.episode_count,
      total_episodes: meta.episode_count,
      is_finished: meta.is_finished
    }));
  }
  saveSlugMappings(slugs);
  return items;
}
function parseSearchCards(html) {
  var cards = host.htmlQuery(html, ".module-card-items .module-card-item");
  var items = [];
  var slugs = [];
  var seen = Object.create(null);
  for (var i = 0; i < cards.length; i++) {
    var box = cards[i].html;
    var linkNode = host.htmlQuery(box, "a.module-card-item-poster")[0] || host.htmlQuery(box, ".module-card-item-title a")[0];
    var slug = extractDetailSlug(linkNode && linkNode.attrs && linkNode.attrs.href);
    if (!slug || seen[slug]) continue;
    seen[slug] = true;
    var id = slugToId(slug);
    var titleNode = host.htmlQuery(box, ".module-card-item-title")[0];
    var imgNode = host.htmlQuery(box, "img")[0];
    var noteNode = host.htmlQuery(box, ".module-item-note")[0];
    var classNode = host.htmlQuery(box, ".module-card-item-class")[0];
    var infoNodes = host.htmlQuery(box, ".module-info-item-content");
    var title = cleanText(titleNode && titleNode.text || imgNode && imgNode.attrs && imgNode.attrs.alt || slug);
    var cover = extractCoverFromImg(imgNode);
    var note = cleanText(noteNode && noteNode.text);
    var cateText = cleanText(classNode && classNode.text);
    var tags = [];
    var tagSeen = Object.create(null);
    if (cateText) {
      tagSeen[cateText] = true;
      tags.push(cateText);
    }
    if (infoNodes.length > 0) {
      var rawTags = cleanText(infoNodes[0].text).split(/[,/，\s]+/);
      for (var t = 0; t < rawTags.length; t++) {
        var tg = cleanText(rawTags[t]);
        if (tg && !tagSeen[tg]) {
          tagSeen[tg] = true;
          tags.push(tg);
        }
      }
    }
    var actors = infoNodes.length > 1 ? cleanText(infoNodes[1].text) : "";
    var descParts = [];
    if (note) descParts.push(note);
    if (actors) descParts.push("主演：" + actors);
    var meta = parseNoteMeta(note);
    slugs.push(slug);
    items.push(makeVideoCard({
      id: id,
      title: title,
      cover: cover,
      description: descParts.join(" · "),
      tags: tags.slice(0, 6),
      episode_count: meta.episode_count,
      total_episodes: meta.episode_count,
      is_finished: meta.is_finished
    }));
  }
  saveSlugMappings(slugs);
  return items;
}
function parsePaginator(html, currentPage, hrefRe) {
  var maxPage = 0;
  var hasNext = false;
  var links = host.htmlQuery(html, "#page a");
  if (!links.length) {
    links = host.htmlQuery(html, ".page-link, .page-number");
  }
  for (var i = 0; i < links.length; i++) {
    var a = links[i];
    var href = String(a.attrs && a.attrs.href || "");
    var label = cleanText(a.text);
    if (/^\d+$/.test(label)) {
      var lp = toInt(label, 0);
      if (lp > maxPage) maxPage = lp;
    }
    if (href && hrefRe) {
      var m = href.match(hrefRe);
      if (m) {
        var hp = toInt(m[1], 0);
        if (hp > maxPage) maxPage = hp;
        if (hp > currentPage) hasNext = true;
      }
    }
    if (/下一页|下页|next/i.test(label) && href && href !== "#" && href.indexOf("javascript:") !== 0) {
      hasNext = true;
    }
  }
  return {
    maxPage: maxPage,
    hasNext: hasNext
  };
}
function buildShowPageResult(html, page, size) {
  var items = parsePosterCards(html, "a.module-poster-item", 0);
  if (!items.length) {
    items = parseSearchCards(html);
  }
  var pg = parsePaginator(html, page, /\/show\/[^/]+?-(\d+)-[^/-]*-[^/-]*-[^/-]*\.html/i);
  var pageSize = items.length || size;
  var pages = pg.maxPage;
  if (!pages && items.length > 0) {
    pages = pg.hasNext ? page + 1 : page;
  }
  if (!items.length && page === 1) {
    pages = 0;
  }
  if (pages > 0 && page > pages) {
    items = [];
  }
  var total = pages > 0 ? Math.max(items.length, pages * pageSize) : 0;
  return {
    items: items,
    pagination: {
      page: page,
      pages: pages,
      size: pageSize,
      total: total
    }
  };
}
function parseHomeHotAndPaperItems(html) {
  var modules = host.htmlQuery(html, ".module");
  var hotCards = [];
  for (var i = 0; i < modules.length; i++) {
    var titleNode = host.htmlQuery(modules[i].html, "h2.module-title")[0];
    var titleText = cleanText(titleNode && titleNode.text);
    if (titleText.indexOf("热播") !== -1) {
      hotCards = parsePosterCards(modules[i].html, "a.module-poster-item", 0);
      break;
    }
  }
  if (!hotCards.length) {
    hotCards = parsePosterCards(html, "a.module-poster-item", 0).slice(0, 16);
  }
  var paperItems = [];
  var slugs = [];
  var seen = Object.create(null);
  var papers = host.htmlQuery(html, ".module-paper-item");
  for (var p = 0; p < papers.length; p++) {
    var boardTitle = cleanText((host.htmlQuery(papers[p].html, "h3.module-paper-item-title")[0] || {}).text);
    var links = host.htmlQuery(papers[p].html, ".module-paper-item-main a");
    for (var j = 0; j < links.length; j++) {
      var slug = extractDetailSlug(links[j].attrs && links[j].attrs.href);
      if (!slug || seen[slug]) continue;
      seen[slug] = true;
      var id = slugToId(slug);
      var tNode = host.htmlQuery(links[j].html, ".module-paper-item-infotitle")[0];
      var pNode = host.htmlQuery(links[j].html, "p")[0];
      var title = cleanText(tNode && tNode.text || links[j].text);
      var note = cleanText(pNode && pNode.text);
      if (!title) continue;
      slugs.push(slug);
      paperItems.push({
        id: id,
        slug: slug,
        title: title,
        note: note || boardTitle || "热榜"
      });
    }
  }
  saveSlugMappings(slugs);
  return {
    hotCards: hotCards,
    paperItems: paperItems
  };
}
function toRankItem(card, rankNum, cateName, metricLabel, metricValue) {
  var mv = Math.max(1, toInt(metricValue, 0));
  return {
    rank: rankNum,
    video_id: card.id,
    title: card.title,
    cover: card.cover || "",
    tags: Array.isArray(card.tags) && card.tags.length ? card.tags : cateName ? [cateName] : [],
    score: Number(card.score) || 0,
    cate_name: cateName || "影视",
    episode_count: Math.max(1, toInt(card.episode_count, 1)),
    is_finished: Boolean(card.is_finished),
    metric_label: metricLabel || "热度",
    metric_value: mv,
    metrics: {
      play: mv,
      like: Math.round(mv * 0.08),
      collect: Math.round(mv * 0.05),
      comment: Math.round(mv * 0.01)
    }
  };
}
function interleaveTaggedLists(taggedLists, maxCount, metricLabel, baseMetric, stepMetric) {
  var merged = [];
  var seenIds = Object.create(null);
  var cursors = [];
  for (var i = 0; i < taggedLists.length; i++) cursors.push(0);
  var progressed = true;
  while (merged.length < maxCount && progressed) {
    progressed = false;
    for (var l = 0; l < taggedLists.length && merged.length < maxCount; l++) {
      var list = taggedLists[l].items;
      while (cursors[l] < list.length) {
        var card = list[cursors[l]++];
        if (!card || !card.id || !card.cover || seenIds[card.id]) continue;
        seenIds[card.id] = true;
        var rankNum = merged.length + 1;
        var mv = Math.max(100, baseMetric - (rankNum - 1) * stepMetric);
        merged.push(toRankItem(card, rankNum, taggedLists[l].cateName, metricLabel, mv));
        progressed = true;
        break;
      }
    }
  }
  return merged;
}
function extractEpisodeLinksFromPanelHtml(panelHtml, filterSlug) {
  var eps = [];
  var re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  var m;
  while ((m = re.exec(panelHtml)) !== null) {
    var attrStr = m[1] || "";
    if (attrStr.indexOf("module-play-list-link") === -1) continue;
    var hm = attrStr.match(/\bhref\s*=\s*["']([^"']+)["']/i);
    if (!hm) continue;
    var href = String(hm[1] || "").trim();
    var pm = href.match(/\/play\/([A-Za-z0-9_-]+)-(\d+)-(\d+)\.html/i);
    if (!pm) continue;
    if (filterSlug && pm[1] !== filterSlug) continue;
    var inner = m[2] || "";
    var sm = inner.match(/<span[^>]*>([\s\S]*?)<\/span>/i);
    var epTitle = cleanText(sm ? sm[1] : inner) || "第" + (eps.length + 1) + "集";
    eps.push({
      ep_num: eps.length + 1,
      sid: toInt(pm[2], 1),
      nid: toInt(pm[3], eps.length + 1),
      title: epTitle,
      href: href
    });
  }
  return eps;
}
function parseDetailLines(html, filterSlug) {
  var tabs = host.htmlQuery(html, "#y-playList .module-tab-item");
  if (!tabs.length) {
    tabs = host.htmlQuery(html, "#playSwiper .module-tab-item");
  }
  if (!tabs.length) {
    tabs = host.htmlQuery(html, "#mobile-tab-box .module-tab-item");
  }
  var panels = host.htmlQuery(html, ".module-list.sort-list.tab-list");
  if (!panels.length) {
    panels = host.htmlQuery(html, ".module-play-list");
  }
  var lines = [];
  for (var i = 0; i < panels.length; i++) {
    var tabName = "";
    if (tabs[i]) {
      var rawLabel = tabs[i].attrs && tabs[i].attrs["data-dropdown-value"] || tabs[i].html || tabs[i].text;
      tabName = cleanLineLabel(rawLabel, "线路" + (i + 1));
    }
    var eps = extractEpisodeLinksFromPanelHtml(panels[i].html, filterSlug);
    if (eps.length) {
      lines.push({
        sid: eps[0].sid,
        name: tabName || "线路" + (lines.length + 1),
        episodes: eps
      });
    }
  }
  return lines;
}
function pickPrimaryLineIndex(lines) {
  if (!lines.length) return -1;
  var bestIdx = 0;
  var bestLen = lines[0].episodes.length;
  for (var i = 1; i < lines.length; i++) {
    if (lines[i].episodes.length > bestLen) {
      bestLen = lines[i].episodes.length;
      bestIdx = i;
    }
  }
  return bestIdx;
}
function parseDetailDurationSec(infoHtml) {
  var items = host.htmlQuery(infoHtml, ".module-info-items .module-info-item");
  for (var i = 0; i < items.length; i++) {
    var titleNode = host.htmlQuery(items[i].html, ".module-info-item-title")[0];
    var contentNode = host.htmlQuery(items[i].html, ".module-info-item-content")[0];
    var label = cleanText(titleNode && titleNode.text);
    var val = cleanText(contentNode && contentNode.text);
    if (label.indexOf("片长") !== -1) {
      var m = val.match(/(\d+)\s*分钟/);
      if (m) return Math.max(0, toInt(m[1], 0) * 60);
    }
  }
  return 0;
}
function extractPlayerAaaa(html) {
  var marker = String(html || "").indexOf("player_aaaa");
  if (marker === -1) return null;
  var eqIdx = html.indexOf("=", marker);
  if (eqIdx === -1) return null;
  var start = html.indexOf("{", eqIdx);
  if (start === -1) return null;
  var depth = 0;
  var inStr = false;
  var escaped = false;
  var end = -1;
  for (var i = start; i < html.length; i++) {
    var ch = html.charAt(i);
    if (inStr) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === "\"") {
        inStr = false;
      }
      continue;
    }
    if (ch === "\"") {
      inStr = true;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }
  if (end === -1) return null;
  try {
    return JSON.parse(html.slice(start, end));
  } catch (e) {
    return null;
  }
}
function decodePercentEscapes(str) {
  var s = String(str || "");
  try {
    return decodeURIComponent(s);
  } catch (e) {
    return s.replace(/%([0-9a-fA-F]{2})/g, function (_, hex) {
      return String.fromCharCode(parseInt(hex, 16));
    });
  }
}
function decodeUrlMode1(encoded) {
  var bytes = host.crypto.base64DecodeBytes(String(encoded || ""));
  var keyLen = DECODE1_KEY.length;
  var xored = "";
  for (var i = 0; i < bytes.length; i++) {
    xored += String.fromCharCode(bytes[i] ^ DECODE1_KEY.charCodeAt(i % keyLen));
  }
  var decoded = host.crypto.base64Decode(xored);
  var parts = decoded.split("/");
  if (parts.length < 3) return "";
  var arr0 = JSON.parse(host.crypto.base64Decode(parts[0]));
  var arr1 = JSON.parse(host.crypto.base64Decode(parts[1]));
  var rest = host.crypto.base64Decode(parts.slice(2).join("/"));
  var map = Object.create(null);
  if (Array.isArray(arr0) && Array.isArray(arr1)) {
    for (var m = 0; m < arr1.length && m < arr0.length; m++) {
      map[String(arr1[m])] = String(arr0[m]);
    }
  }
  var out = "";
  for (var j = 0; j < rest.length; j++) {
    var ch = rest.charAt(j);
    if (/^[a-zA-Z]$/.test(ch) && map[ch] !== undefined) {
      out += map[ch];
    } else {
      out += ch;
    }
  }
  return out;
}
function decodeUrlMode2(encoded) {
  var s = host.crypto.base64Decode(String(encoded || ""));
  var out = "";
  for (var i = 1; i < s.length; i += 3) {
    var ch = s.charAt(i);
    var idx = DECODE2_ALPHA.indexOf(ch);
    out += idx === -1 ? ch : DECODE2_ALPHA.charAt((idx + 59) % 62);
  }
  return out;
}
function extractActiveTabLabel(html, fallback) {
  var valNode = host.htmlQuery(html, ".player-list .module-tab-value")[0] || host.htmlQuery(html, ".module-tab-value")[0];
  if (valNode) {
    var lbl = cleanLineLabel(valNode.html || valNode.text, "");
    if (lbl) return lbl;
  }
  var actNode = host.htmlQuery(html, "#playSwiper .module-tab-item.active")[0] || host.htmlQuery(html, "#mobile-tab-box .module-tab-item.active")[0];
  if (actNode) {
    var lbl2 = cleanLineLabel(actNode.html || actNode.text, "");
    if (lbl2) return lbl2;
  }
  return cleanLineLabel(fallback, "线路1");
}
function extractPlayPageAltCandidates(html, slug, ep, targetTitle) {
  var results = [];
  var seen = Object.create(null);
  function addCandidate(sid, name, href) {
    if (!href || seen[href]) return;
    seen[href] = true;
    results.push({
      sid: sid || results.length + 1,
      name: cleanLineLabel(name, "线路" + (sid || results.length + 1)),
      href: href
    });
  }
  var panelMapBySid = Object.create(null);
  var panels = host.htmlQuery(html, ".play-tab-list");
  for (var pIdx = 0; pIdx < panels.length; pIdx++) {
    var eps = extractEpisodeLinksFromPanelHtml(panels[pIdx].html, slug);
    if (!eps.length) continue;
    var sidForPanel = eps[0].sid;
    var byTitle = "";
    var byIndex = "";
    for (var j = 0; j < eps.length; j++) {
      if (targetTitle && eps[j].title === targetTitle && !byTitle) {
        byTitle = eps[j].href;
      }
      if (eps[j].nid === ep && !byIndex) {
        byIndex = eps[j].href;
      }
    }
    if (sidForPanel > 0 && (byTitle || byIndex)) {
      panelMapBySid[sidForPanel] = byTitle || byIndex;
    }
  }
  var tabLinks = host.htmlQuery(html, "#playSwiper a.module-tab-item");
  if (!tabLinks.length) {
    tabLinks = host.htmlQuery(html, "#mobile-tab-box a.module-tab-item");
  }
  for (var i = 0; i < tabLinks.length; i++) {
    var tabHref = String(tabLinks[i].attrs && tabLinks[i].attrs.href || "").trim();
    var tm = tabHref.match(/\/play\/([A-Za-z0-9_-]+)-(\d+)-(\d+)\.html/i);
    if (!tm || tm[1] !== slug) continue;
    var sid = toInt(tm[2], 0);
    var nid = toInt(tm[3], 1);
    var tabName = cleanLineLabel(tabLinks[i].html || tabLinks[i].text, "线路" + sid);
    if (panelMapBySid[sid]) {
      addCandidate(sid, tabName, panelMapBySid[sid]);
      continue;
    }
    if (nid === ep) {
      addCandidate(sid, tabName, tabHref);
      continue;
    }
    var countNode = host.htmlQuery(tabLinks[i].html, "small")[0];
    var maxCount = countNode ? toInt(cleanText(countNode.text), 0) : 0;
    if (!maxCount || ep <= maxCount) {
      addCandidate(sid, tabName, "/play/" + slug + "-" + sid + "-" + ep + ".html");
    }
  }
  return results;
}
var playerBaseCache = Object.create(null);
function getDefaultPlayerBaseDir(base) {
  if (playerBaseCache[base]) return playerBaseCache[base];
  try {
    var stored = JSON.parse(host.storage.get(PLAYER_DIR_CACHE_KEY) || "{}");
    if (stored[base]) {
      playerBaseCache[base] = stored[base];
      return stored[base];
    }
  } catch (e) {}
  if (/\.pro(?:$|:)/i.test(base)) return "/yaplay/";
  return "/kkyplayer/";
}
function savePlayerBaseDir(base, dir) {
  playerBaseCache[base] = dir;
  try {
    var stored = JSON.parse(host.storage.get(PLAYER_DIR_CACHE_KEY) || "{}");
    stored[base] = dir;
    host.storage.set(PLAYER_DIR_CACHE_KEY, JSON.stringify(stored));
  } catch (e) {}
}
function discoverPlayerBaseDir(base) {
  return host.fetchAsync({
    url: base + "/static/js/playerconfig.js",
    method: "GET",
    timeoutMs: 5000,
    headers: {
      "User-Agent": UA,
      "Referer": base + "/"
    }
  }).then(function (res) {
    if (res.ok) {
      var text = String(res.text || "").replace(/\\\//g, "/");
      var m = text.match(/"parse"\s*:\s*"(\/[^"?#]+\/)index\.php\?vid="/i);
      if (m && m[1]) {
        savePlayerBaseDir(base, m[1]);
        return m[1];
      }
    }
    return "";
  }).catch(function () {
    return "";
  });
}
function requestPlayerApi(baseUrl, playerDir, rawUrl, timeoutMs) {
  var apiUrl = baseUrl + playerDir + "api.php";
  var body = "vid=" + encodeURIComponent(rawUrl);
  return host.fetchAsync({
    url: apiUrl,
    method: "POST",
    timeoutMs: timeoutMs || 6000,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      "User-Agent": UA,
      "Referer": baseUrl + playerDir + "index.php?vid=" + encodeURIComponent(rawUrl),
      "X-Requested-With": "XMLHttpRequest"
    },
    body: body
  }).then(function (res) {
    if (!res.ok) {
      var err = new Error("HTTP " + res.status);
      err.httpStatus = res.status;
      throw err;
    }
    var j;
    try {
      j = JSON.parse(String(res.text || "{}"));
    } catch (e) {
      throw makeUserError("播放解析接口返回非有效 JSON");
    }
    if (!j || Number(j.code) !== 200 || !j.data || !j.data.url) {
      throw makeUserError(j && j.message || "播放解析失败");
    }
    var streamUrl = String(j.data.url || "").trim();
    var mode = Number(j.data.urlmode);
    if (mode === 1) {
      streamUrl = decodeUrlMode1(streamUrl);
    } else if (mode === 2) {
      streamUrl = decodeUrlMode2(streamUrl);
    }
    streamUrl = absHttpsUrl(streamUrl);
    if (!/^https:\/\//i.test(streamUrl)) {
      throw makeUserError("播放地址解码失败");
    }
    var rawType = String(j.data.type || "").toLowerCase();
    var streamType = /\.m3u8?(?:\?|$)/i.test(streamUrl) || rawType.indexOf("m3u8") !== -1 || rawType.indexOf("hls") !== -1 ? "m3u8" : "mp4";
    return {
      streamUrl: streamUrl,
      streamType: streamType
    };
  });
}
function resolveStreamMetaFromPlayHtml(html, timeoutMs) {
  var p = extractPlayerAaaa(html);
  if (!p || !p.url) {
    return Promise.reject(makeUserError("未解析到播放参数"));
  }
  var fromCode = String(p.from || "").trim().toLowerCase();
  var rawUrl = String(p.url || "").trim();
  if (String(p.encrypt) === "1") {
    rawUrl = decodePercentEscapes(rawUrl);
  } else if (String(p.encrypt) === "2") {
    rawUrl = decodePercentEscapes(host.crypto.base64Decode(rawUrl));
  }
  if (/^https?:\/\/[^"'\s]+\.(?:m3u8|mp4)(?:\?|$)/i.test(rawUrl)) {
    var directUrl = absHttpsUrl(rawUrl);
    return Promise.resolve({
      streamUrl: directUrl,
      streamType: /\.m3u8?(?:\?|$)/i.test(directUrl) ? "m3u8" : "mp4",
      from: fromCode
    });
  }
  var baseUrl = getBaseUrl();
  var dir = getDefaultPlayerBaseDir(baseUrl);
  return requestPlayerApi(baseUrl, dir, rawUrl, timeoutMs).catch(function (err) {
    if (err && err.httpStatus === 404) {
      return discoverPlayerBaseDir(baseUrl).then(function (foundDir) {
        if (foundDir && foundDir !== dir) {
          return requestPlayerApi(baseUrl, foundDir, rawUrl, timeoutMs);
        }
        throw err;
      });
    }
    throw err;
  }).then(function (res) {
    return {
      streamUrl: res.streamUrl,
      streamType: res.streamType,
      from: fromCode
    };
  });
}
function scoreResolvedLine(item) {
  var inMedia = isUrlInMediaOrigins(item.streamUrl);
  var adFree = !/有广/i.test(item.name) && !/(?:m3u8|wolong)$/i.test(item.from || "");
  var isMp4 = item.streamType === "mp4";
  var latencyPenalty = Math.min(Math.max(0, item.latencyMs || 0), 5000) / 10;
  return (inMedia ? 10000 : 0) + (adFree ? 2000 : 0) + (isMp4 ? 500 : 0) - latencyPenalty - item.origIdx * 20;
}
function finalizePlayResult(id, ep, title, duration, resolvedItems) {
  var deduped = [];
  var seenUrls = Object.create(null);
  var scored = resolvedItems.map(function (it) {
    return {
      sid: it.sid,
      name: it.name,
      streamUrl: it.streamUrl,
      streamType: it.streamType,
      from: it.from,
      latencyMs: it.latencyMs,
      origIdx: it.origIdx,
      score: scoreResolvedLine(it)
    };
  });
  scored.sort(function (a, b) {
    if (b.score !== a.score) return b.score - a.score;
    return a.origIdx - b.origIdx;
  });
  for (var i = 0; i < scored.length; i++) {
    if (seenUrls[scored[i].streamUrl]) continue;
    seenUrls[scored[i].streamUrl] = true;
    deduped.push(scored[i]);
  }
  if (!deduped.length) {
    throw makeUserError("当前剧集所有播放线路均不可用");
  }
  var qualities = [];
  var seenIds = Object.create(null);
  var labelCounts = Object.create(null);
  for (var j = 0; j < deduped.length && qualities.length < 12; j++) {
    var entry = deduped[j];
    var baseLabel = cleanLineLabel(entry.name, "线路" + (entry.sid || j + 1));
    labelCounts[baseLabel] = (labelCounts[baseLabel] || 0) + 1;
    var finalLabel = labelCounts[baseLabel] > 1 ? (baseLabel + " " + labelCounts[baseLabel]).slice(0, 32) : baseLabel;
    var qId = "line-" + (entry.sid || j + 1);
    if (seenIds[qId]) {
      qId = "line-" + (entry.sid || j + 1) + "-" + (j + 1);
    }
    seenIds[qId] = true;
    var qItem = {
      id: qId,
      label: finalLabel,
      url: entry.streamUrl
    };
    if (j === 0) {
      qItem["default"] = true;
      if (deduped.length >= 2) {
        qItem.badge = "优选";
      }
    } else {
      qItem.badge = entry.streamType === "m3u8" ? "HLS" : "MP4";
    }
    qualities.push(qItem);
  }
  var bestUrl = deduped[0].streamUrl;
  var out = {
    id: id,
    ep: ep,
    title: title || "第" + ep + "集",
    duration: duration || 0,
    video_url: bestUrl,
    streams: {
      main: bestUrl
    }
  };
  if (qualities.length >= 2) {
    out.qualities = qualities;
  }
  return out;
}
function probeCandidateList(candidates, detailUrl, preloadedFirstHtml) {
  var list = candidates.slice(0, MAX_PROBE_LINES);
  if (!list.length) {
    return Promise.reject(makeUserError("当前剧集所有播放线路均不可用"));
  }
  return Promise.allSettled(list.map(function (cand, idx) {
    var t0 = Date.now();
    var htmlPromise = idx === 0 && preloadedFirstHtml ? Promise.resolve(preloadedFirstHtml) : fetchHtmlAsync(cand.href, detailUrl, idx === 0 ? 7000 : 5000);
    return htmlPromise.then(function (html) {
      var lineName = cand.name || extractActiveTabLabel(html, "线路" + (cand.sid || idx + 1));
      return resolveStreamMetaFromPlayHtml(html, idx === 0 ? 7000 : 5000).then(function (meta) {
        return {
          sid: cand.sid || idx + 1,
          name: lineName,
          streamUrl: meta.streamUrl,
          streamType: meta.streamType,
          from: meta.from,
          latencyMs: Date.now() - t0,
          origIdx: idx
        };
      });
    });
  })).then(function (results) {
    var okList = [];
    for (var i = 0; i < results.length; i++) {
      if (results[i].status === "fulfilled" && results[i].value && results[i].value.streamUrl) {
        okList.push(results[i].value);
      }
    }
    if (!okList.length) {
      throw makeUserError("当前剧集所有播放线路均不可用");
    }
    return okList;
  });
}
function buildCandidatesFromLines(lines, ep) {
  var primaryIdx = pickPrimaryLineIndex(lines);
  if (primaryIdx === -1) {
    throw makeUserError("该影片暂无可播放选集");
  }
  var primaryLine = lines[primaryIdx];
  var targetEp = null;
  for (var i = 0; i < primaryLine.episodes.length; i++) {
    if (primaryLine.episodes[i].ep_num === ep) {
      targetEp = primaryLine.episodes[i];
      break;
    }
  }
  if (!targetEp) {
    throw makeUserError("未找到第 " + ep + " 集");
  }
  var candidates = [{
    sid: primaryLine.sid || 1,
    name: cleanLineLabel(primaryLine.name, "线路" + (primaryLine.sid || 1)),
    href: targetEp.href
  }];
  var seenHrefs = Object.create(null);
  seenHrefs[targetEp.href] = true;
  for (var l = 0; l < lines.length && candidates.length < MAX_PROBE_LINES; l++) {
    if (l === primaryIdx) continue;
    var altEps = lines[l].episodes;
    var matchedHref = "";
    for (var k = 0; k < altEps.length; k++) {
      if (altEps[k].title === targetEp.title) {
        matchedHref = altEps[k].href;
        break;
      }
    }
    if (!matchedHref && altEps.length === primaryLine.episodes.length && altEps[ep - 1]) {
      matchedHref = altEps[ep - 1].href;
    }
    if (matchedHref && !seenHrefs[matchedHref]) {
      seenHrefs[matchedHref] = true;
      candidates.push({
        sid: lines[l].sid || l + 1,
        name: cleanLineLabel(lines[l].name, "线路" + (lines[l].sid || l + 1)),
        href: matchedHref
      });
    }
  }
  return {
    candidates: candidates,
    title: targetEp.title
  };
}
function parseCategoryFilter(cateRaw, sortRaw, orderRaw) {
  var cate = String(cateRaw || "1").trim();
  var sort = String(sortRaw || "").trim();
  var order = String(orderRaw || "").trim();
  var explicitOrder = order && order.toLowerCase() !== "default" ? order : "";
  var typeId = "1";
  var area = "";
  var cls = "";
  var year = "";
  var defaultBy = "time";
  var special = "";
  if (cate === "new") {
    special = explicitOrder ? "" : "new";
    typeId = "2";
    defaultBy = "time";
  } else if (cate === "hot") {
    typeId = "2";
    defaultBy = "hits";
  } else if (cate === "top") {
    typeId = "1";
    defaultBy = "score";
  } else if (cate === "movie_hot") {
    typeId = "1";
    defaultBy = "hits";
  } else if (cate === "drama_score") {
    typeId = "2";
    defaultBy = "score";
  } else if (/^year_(\d{4})$/.test(cate)) {
    typeId = "1";
    year = cate.slice(5);
    defaultBy = "hits";
  } else if (cate.indexOf("|") !== -1) {
    var parts = cate.split("|");
    typeId = CATE_ALIAS[parts[0].toLowerCase()] || "1";
    var sub = parts[1] || "";
    if (sub.indexOf("area:") === 0) area = sub.slice(5);else if (sub.indexOf("cls:") === 0) cls = sub.slice(4);else if (sub.indexOf("year:") === 0) year = sub.slice(5);
  } else {
    typeId = CATE_ALIAS[cate.toLowerCase()] || "1";
  }
  var by = normalizeSortOrder(explicitOrder, defaultBy);
  if (sort && sort !== "all") {
    if (sort.indexOf("area:") === 0) {
      area = sort.slice(5);
    } else if (sort.indexOf("cls:") === 0) {
      cls = sort.slice(4);
    } else if (sort.indexOf("year:") === 0) {
      year = sort.slice(5);
    } else if (sort === "time" || sort === "hits" || sort === "score") {
      if (!explicitOrder) by = sort;
    }
  }
  return {
    special: special,
    typeId: typeId,
    area: area,
    by: by,
    cls: cls,
    year: year
  };
}
function resolveTagRoute(tagName) {
  var name = cleanText(tagName);
  if (TAG_ROUTE_MAP[name]) {
    return TAG_ROUTE_MAP[name];
  }
  if (/^\d{4}$/.test(name)) {
    return {
      typeId: "1",
      year: name,
      fbTypeId: "2"
    };
  }
  return {
    typeId: "2",
    cls: name,
    fbTypeId: "1"
  };
}
module.exports = {
  init: function () {
    return {
      ok: true
    };
  },
  home: function (input) {
    var page = Math.max(1, toInt(input && input.page, 1));
    var size = Math.min(40, Math.max(1, toInt(input && input.size, 20)));
    return fetchHtmlAsync("/").then(function (html) {
      var allItems = parsePosterCards(html, "a.module-poster-item", 0);
      var total = allItems.length;
      var pages = total > 0 ? Math.ceil(total / size) : 0;
      var start = (page - 1) * size;
      var items = pages > 0 && page <= pages ? allItems.slice(start, start + size) : [];
      return {
        items: items,
        pagination: {
          page: page,
          pages: pages,
          size: size,
          total: total
        }
      };
    });
  },
  categories: function () {
    return {
      items: RUNTIME_CATEGORIES.slice()
    };
  },
  category: function (input) {
    var page = Math.max(1, toInt(input && input.page, 1));
    var size = Math.min(40, Math.max(1, toInt(input && input.size, 20)));
    var f = parseCategoryFilter(input && input.cate, input && input.sort, input && input.order);
    if (f.special === "new" && page === 1) {
      return fetchHtmlAsync("/label/new.html").then(function (html) {
        var items = parsePosterCards(html, "a.module-poster-item", 0);
        if (!items.length) items = parseSearchCards(html);
        if (items.length > 0) {
          return {
            items: items,
            pagination: {
              page: 1,
              pages: 2,
              size: items.length,
              total: items.length * 2
            }
          };
        }
        return fetchHtmlAsync(buildShowPath("2", "", "time", "", 1, "")).then(function (fbHtml) {
          return buildShowPageResult(fbHtml, 1, size);
        });
      }).catch(function () {
        return fetchHtmlAsync(buildShowPath("2", "", "time", "", 1, "")).then(function (fbHtml) {
          return buildShowPageResult(fbHtml, 1, size);
        });
      });
    }
    var showPath = buildShowPath(f.typeId, f.area, f.by, f.cls, page, f.year);
    return fetchHtmlAsync(showPath).then(function (html) {
      var res = buildShowPageResult(html, page, size);
      if (!res.items.length && page === 1 && !f.area && !f.cls && !f.year && CATE_SLUG[f.typeId]) {
        return fetchHtmlAsync("/type/" + CATE_SLUG[f.typeId] + ".html").then(function (fallbackHtml) {
          var fbItems = parsePosterCards(fallbackHtml, "a.module-poster-item", 0);
          var fbTotal = fbItems.length;
          return {
            items: fbItems,
            pagination: {
              page: 1,
              pages: fbTotal > 0 ? 1 : 0,
              size: Math.max(size, fbTotal || size),
              total: fbTotal
            }
          };
        });
      }
      return res;
    });
  },
  tags: function () {
    return {
      categories: TAG_GROUPS
    };
  },
  hotTags: function () {
    return {
      items: HOT_TAGS_LIST.slice()
    };
  },
  tagVideos: function (input) {
    var tag = cleanText(input && input.tag);
    var page = Math.max(1, toInt(input && input.page, 1));
    var size = Math.min(40, Math.max(1, toInt(input && input.size, 20)));
    if (!tag) {
      return {
        items: [],
        pagination: {
          page: 1,
          pages: 0,
          size: size,
          total: 0
        }
      };
    }
    var by = normalizeSortOrder(input && input.sort, "hits");
    var route = resolveTagRoute(tag);
    var primaryPath = buildShowPath(route.typeId, route.area || "", by, route.cls || "", page, route.year || "");
    return fetchHtmlAsync(primaryPath).then(function (html) {
      var res = buildShowPageResult(html, page, size);
      if (res.items.length > 0 || page > 1) {
        return res;
      }
      if (route.fbTypeId && route.fbTypeId !== route.typeId) {
        var fbPath = buildShowPath(route.fbTypeId, route.area || "", by, route.cls || "", 1, route.year || "");
        return fetchHtmlAsync(fbPath).then(function (fbHtml) {
          var fbRes = buildShowPageResult(fbHtml, 1, size);
          if (fbRes.items.length > 0) return fbRes;
          return fetchHtmlAsync("/search/" + encodeURIComponent(tag) + "-------------.html").then(function (sHtml) {
            var sItems = parseSearchCards(sHtml);
            return {
              items: sItems,
              pagination: {
                page: 1,
                pages: sItems.length ? 1 : 0,
                size: sItems.length || size,
                total: sItems.length
              }
            };
          });
        });
      }
      return res;
    });
  },
  rank: function (input) {
    var kind = String(input && input.kind || "hot").trim().toLowerCase();
    if (kind !== "hot" && kind !== "recommend" && kind !== "potential") {
      kind = "hot";
    }
    if (kind === "recommend") {
      return Promise.allSettled([fetchHtmlAsync(buildShowPath("1", "", "score", "", 1, ""), "", 8000), fetchHtmlAsync(buildShowPath("2", "", "score", "", 1, ""), "", 8000)]).then(function (resList) {
        var buckets = [];
        if (resList[0].status === "fulfilled") {
          buckets.push({
            cateName: "高分电影",
            items: parsePosterCards(resList[0].value, "a.module-poster-item", 0)
          });
        }
        if (resList[1].status === "fulfilled") {
          buckets.push({
            cateName: "高分剧集",
            items: parsePosterCards(resList[1].value, "a.module-poster-item", 0)
          });
        }
        if (!buckets.length) throw makeUserError("排行榜加载失败，请稍后重试");
        return {
          type: "recommend",
          items: interleaveTaggedLists(buckets, 30, "口碑", 9600, 180)
        };
      });
    }
    if (kind === "potential") {
      return Promise.allSettled([fetchHtmlAsync(buildShowPath("4", "", "hits", "", 1, ""), "", 8000), fetchHtmlAsync(buildShowPath("3", "", "hits", "", 1, ""), "", 8000), fetchHtmlAsync(buildShowPath("2", "", "time", "", 1, "2026"), "", 8000)]).then(function (resList) {
        var buckets = [];
        if (resList[0].status === "fulfilled") {
          buckets.push({
            cateName: "热播动漫",
            items: parsePosterCards(resList[0].value, "a.module-poster-item", 0)
          });
        }
        if (resList[1].status === "fulfilled") {
          buckets.push({
            cateName: "热门综艺",
            items: parsePosterCards(resList[1].value, "a.module-poster-item", 0)
          });
        }
        if (resList[2].status === "fulfilled") {
          buckets.push({
            cateName: "2026新剧",
            items: parsePosterCards(resList[2].value, "a.module-poster-item", 0)
          });
        }
        if (!buckets.length) throw makeUserError("排行榜加载失败，请稍后重试");
        return {
          type: "potential",
          items: interleaveTaggedLists(buckets, 30, "人气", 8800, 170)
        };
      });
    }
    return Promise.allSettled([fetchHtmlAsync("/", "", 8000), fetchHtmlAsync(buildShowPath("2", "", "hits", "", 1, ""), "", 8000), fetchHtmlAsync(buildShowPath("1", "", "hits", "", 1, ""), "", 8000)]).then(function (resList) {
      var buckets = [];
      if (resList[0].status === "fulfilled") {
        var homeHot = parseHomeHotAndPaperItems(resList[0].value);
        if (homeHot.hotCards.length) {
          buckets.push({
            cateName: "全站热播",
            items: homeHot.hotCards
          });
        }
      }
      if (resList[1].status === "fulfilled") {
        buckets.push({
          cateName: "剧集热榜",
          items: parsePosterCards(resList[1].value, "a.module-poster-item", 0)
        });
      }
      if (resList[2].status === "fulfilled") {
        buckets.push({
          cateName: "电影热榜",
          items: parsePosterCards(resList[2].value, "a.module-poster-item", 0)
        });
      }
      if (!buckets.length) throw makeUserError("排行榜加载失败，请稍后重试");
      return {
        type: "hot",
        items: interleaveTaggedLists(buckets, 30, "热度", 19800, 420)
      };
    });
  },
  searchHot: function () {
    return fetchHtmlAsync("/", "", 8000).then(function (html) {
      var parsed = parseHomeHotAndPaperItems(html);
      var items = [];
      var seen = Object.create(null);
      for (var i = 0; i < parsed.hotCards.length && items.length < 20; i++) {
        var c = parsed.hotCards[i];
        if (!c || !c.id || seen[c.id]) continue;
        seen[c.id] = true;
        items.push({
          video_id: c.id,
          title: c.title,
          plays: c.description || "热播"
        });
      }
      for (var j = 0; j < parsed.paperItems.length && items.length < 20; j++) {
        var p = parsed.paperItems[j];
        if (!p || !p.id || seen[p.id]) continue;
        seen[p.id] = true;
        items.push({
          video_id: p.id,
          title: p.title,
          plays: p.note || "热榜"
        });
      }
      return {
        items: items
      };
    });
  },
  search: function (input) {
    var q = cleanText(input && input.q);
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
    var searchPath;
    if (q.indexOf("-") !== -1) {
      searchPath = "/search/----------" + (page > 1 ? String(page) : "") + "---.html?wd=" + encodeURIComponent(q);
    } else {
      searchPath = "/search/" + encodeURIComponent(q) + "----------" + (page > 1 ? String(page) : "") + "---.html";
    }
    return fetchHtmlAsync(searchPath).then(function (html) {
      var items = parseSearchCards(html);
      var mTotal = html.match(/\$\(['"]\.mac_total['"]\)\.html\(['"](\d+)['"]\)/);
      var parsedTotal = mTotal ? toInt(mTotal[1], 0) : 0;
      var pg = parsePaginator(html, page, /\/search\/[^/]+?-(\d+)---\.html/i);
      var total = parsedTotal > 0 ? parsedTotal : items.length;
      if (!items.length && page === 1) {
        total = 0;
      }
      var perPage = items.length > 0 ? items.length : Math.max(10, size);
      var pages = pg.maxPage;
      if (!pages && total > 0) {
        if (page === 1 && items.length >= total) {
          pages = 1;
        } else if (pg.hasNext) {
          pages = Math.max(page + 1, Math.ceil(total / perPage));
        } else {
          pages = Math.max(page, Math.ceil(total / perPage));
        }
      }
      if (total === 0) {
        pages = 0;
        items = [];
      } else if (pages > 0 && page > pages) {
        items = [];
      }
      return {
        keyword: q,
        items: items,
        pagination: {
          page: page,
          pages: pages,
          size: items.length || size,
          total: total
        }
      };
    });
  },
  detail: function (input) {
    var id = Number(input && input.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw makeUserError("无效影片编号");
    }
    var slug = resolveSlugById(id);
    if (!slug) {
      throw makeUserError("未找到该影片");
    }
    return fetchHtmlAsync("/detail/" + slug + ".html").then(function (html) {
      var infoNodes = host.htmlQuery(html, ".module-info");
      if (!infoNodes.length) {
        throw makeUserError("未找到该影片");
      }
      var infoHtml = infoNodes[0].html;
      var h1 = host.htmlQuery(infoHtml, ".module-info-heading h1")[0] || host.htmlQuery(infoHtml, "h1")[0];
      var title = cleanText(h1 && h1.text);
      if (!title) {
        throw makeUserError("未找到该影片");
      }
      var posterImg = host.htmlQuery(infoHtml, ".module-info-poster img")[0] || host.htmlQuery(infoHtml, "img")[0];
      var cover = extractCoverFromImg(posterImg);
      var tagNodes = host.htmlQuery(infoHtml, ".module-info-tag a");
      var tags = [];
      var tagSeen = Object.create(null);
      for (var t = 0; t < tagNodes.length; t++) {
        var tg = cleanText(tagNodes[t].text);
        if (tg && !tagSeen[tg]) {
          tagSeen[tg] = true;
          tags.push(tg);
        }
      }
      var introNode = host.htmlQuery(infoHtml, ".module-info-introduction-content")[0];
      var description = cleanText(introNode && introNode.text).replace(/^剧情(?:详述|简介|介绍)[:：]?\s*/, "");
      var directorName = "";
      var noteText = "";
      var duration = parseDetailDurationSec(infoHtml);
      var metaItems = host.htmlQuery(infoHtml, ".module-info-items .module-info-item");
      for (var m = 0; m < metaItems.length; m++) {
        var lblNode = host.htmlQuery(metaItems[m].html, ".module-info-item-title")[0];
        var valNode = host.htmlQuery(metaItems[m].html, ".module-info-item-content")[0];
        var lbl = cleanText(lblNode && lblNode.text);
        var val = cleanText(valNode && valNode.text);
        if (lbl.indexOf("导演") !== -1) {
          directorName = val.replace(/\s*\/\s*$/, "").replace(/\s*\/\s*/g, " / ");
        } else if (lbl.indexOf("集数") !== -1 || lbl.indexOf("备注") !== -1) {
          noteText = val;
        }
      }
      var lines = parseDetailLines(html, slug);
      var primaryIdx = pickPrimaryLineIndex(lines);
      if (primaryIdx === -1) {
        throw makeUserError("该影片暂无可播放选集");
      }
      var primaryEps = lines[primaryIdx].episodes;
      var episodes = [];
      for (var e = 0; e < primaryEps.length; e++) {
        episodes.push({
          ep_num: primaryEps[e].ep_num,
          title: primaryEps[e].title,
          duration: duration,
          status: 1
        });
      }
      var noteMeta = parseNoteMeta(noteText);
      var totalEps = Math.max(episodes.length, noteMeta.episode_count);
      var relatedItems = parsePosterCards(html, "a.module-poster-item", id);
      saveDetailCache(slug, {
        duration: duration,
        lines: lines.slice(0, MAX_PROBE_LINES),
        related: relatedItems.slice(0, 16)
      });
      return {
        id: id,
        title: title,
        description: description,
        cover: cover,
        tags: tags.slice(0, 6),
        score: 0,
        episode_count: episodes.length,
        total_episodes: totalEps,
        episodes: episodes,
        counts: {
          like: 0,
          collect: 0,
          comment: 0,
          hot: 0
        },
        author: {
          id: 1,
          name: directorName || "看看鸭",
          avatar: ""
        },
        duration: duration,
        is_finished: noteMeta.is_finished,
        is_original: 0
      };
    });
  },
  related: function (input) {
    var id = Number(input && input.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw makeUserError("无效影片编号");
    }
    var slug = resolveSlugById(id);
    if (!slug) {
      throw makeUserError("未找到该影片");
    }
    var cached = getDetailCache(slug);
    if (cached && Array.isArray(cached.related) && cached.related.length) {
      return {
        items: cached.related
      };
    }
    return fetchHtmlAsync("/detail/" + slug + ".html").then(function (html) {
      var items = parsePosterCards(html, "a.module-poster-item", id);
      return {
        items: items
      };
    });
  },
  playback: function (input) {
    var id = Number(input && input.id);
    var ep = toInt(input && input.ep, 1);
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw makeUserError("无效影片编号");
    }
    if (!Number.isSafeInteger(ep) || ep <= 0) {
      throw makeUserError("无效集数");
    }
    var slug = resolveSlugById(id);
    if (!slug) {
      throw makeUserError("未找到该影片");
    }
    var detailPath = "/detail/" + slug + ".html";
    var detailUrl = getBaseUrl() + detailPath;
    var cached = getDetailCache(slug);
    if (cached && Array.isArray(cached.lines) && cached.lines.length && Array.isArray(cached.lines[0].episodes)) {
      var built = buildCandidatesFromLines(cached.lines, ep);
      return probeCandidateList(built.candidates, detailUrl, "").then(function (resolved) {
        return finalizePlayResult(id, ep, built.title, cached.duration || 0, resolved);
      });
    }
    var directPath = "/play/" + slug + "-1-" + ep + ".html";
    return fetchHtmlAsync(directPath, detailUrl, 7000).then(function (firstHtml) {
      var playLines = parseDetailLines(firstHtml, slug);
      var epTitle = "";
      if (playLines.length > 0) {
        var pIdx = pickPrimaryLineIndex(playLines);
        var pLine = playLines[pIdx];
        if (ep > pLine.episodes.length) {
          throw makeUserError("未找到第 " + ep + " 集");
        }
        if (pLine.episodes[ep - 1]) {
          epTitle = pLine.episodes[ep - 1].title;
        }
      }
      var firstLabel = extractActiveTabLabel(firstHtml, "线路1");
      var candidates = [{
        sid: 1,
        name: firstLabel,
        href: directPath
      }];
      var seenHrefs = Object.create(null);
      seenHrefs[directPath] = true;
      var alts = extractPlayPageAltCandidates(firstHtml, slug, ep, epTitle);
      for (var i = 0; i < alts.length && candidates.length < MAX_PROBE_LINES; i++) {
        if (!seenHrefs[alts[i].href]) {
          seenHrefs[alts[i].href] = true;
          candidates.push(alts[i]);
        }
      }
      return probeCandidateList(candidates, detailUrl, firstHtml).then(function (resolved) {
        return finalizePlayResult(id, ep, epTitle, cached && cached.duration || 0, resolved);
      });
    }).catch(function (directErr) {
      if (directErr && directErr.code === "APP_ERROR" && String(directErr.message || "").indexOf("未找到第") !== -1) {
        throw directErr;
      }
      return fetchHtmlAsync(detailPath).then(function (html) {
        var lines = parseDetailLines(html, slug);
        var built2 = buildCandidatesFromLines(lines, ep);
        var infoNodes = host.htmlQuery(html, ".module-info");
        var duration = infoNodes.length ? parseDetailDurationSec(infoNodes[0].html) : 0;
        return probeCandidateList(built2.candidates, detailUrl, "").then(function (resolved) {
          return finalizePlayResult(id, ep, built2.title, duration, resolved);
        });
      });
    });
  },
  discoverMirrors: function () {
    return {
      items: BUILTIN_MIRRORS.slice(),
      source: "builtin"
    };
  },
  probeLine: function (input) {
    var base = String(input && input.baseUrl || getBaseUrl()).replace(/\/+$/, "");
    if (!/^https:\/\//i.test(base)) {
      throw makeUserError("无效线路地址");
    }
    return host.fetchAsync({
      url: base + "/static/js/playerconfig.js",
      method: "GET",
      timeoutMs: 5000,
      headers: {
        "User-Agent": UA,
        "Referer": base + "/"
      }
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      var text = String(res.text || "");
      if (text.indexOf("MacPlayerConfig") === -1) {
        throw makeUserError("线路响应异常");
      }
      return {
        ok: true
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