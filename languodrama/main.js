(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "languodrama";
var __hgInfo = {
  "name": "蓝果短剧",
  "origins": [
    "https://languodrama.com",
    "https://*.vnfhqpuyx.cc",
    "https://*.languotv.com"
  ],
  "mediaOrigins": [
    "https://languodrama.com",
    "https://*.gwvoos.com",
    "https://*.tjyyjk.cn",
    "https://*.vnfhqpuyx.cc"
  ],
  "publishOrigins": [
    "https://languoai.pages.dev",
    "https://languoai.github.io"
  ],
  "baseUrl": "https://languodrama.com",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "http"
};
var __hgChannels = [
  {
    "id": "duanju",
    "label": "男同短剧"
  },
  {
    "id": "original",
    "label": "蓝果原创"
  },
  {
    "id": "gv",
    "label": "男同GV"
  }
];
var __hgImageRules = [
  {
    "type": "aes-cbc",
    "key": "66356439363564663735333336323730",
    "iv": "39376236303339346162633266626531",
    "padding": "pkcs7"
  }
];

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

const DEFAULT_BASE = "https://languodrama.com",
  DEFAULT_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  DEFAULT_AUTHOR = {
    id: 1,
    name: "蓝果短剧",
    avatar: ""
  },
  PUBLISH_URLS = ["https://languoai.pages.dev/publish.js", "https://languoai.github.io/publish.js"],
  TAG_COUNT_CACHE_KEY = "tag_counts_v1",
  TAG_COUNT_TTL_MS = 18e5,
  DUANJU_SLUGS = {
    "ai-drama": 1,
    original: 2,
    urban: 3,
    xiaoyuan: 4,
    qihuan: 5,
    zhichang: 6,
    sm: 7,
    gufeng: 8,
    xianxia: 9,
    rural: 10,
    youth: 11,
    mystery: 12,
    dananzhu: 13
  },
  GV_SLUGS = {
    xiaoxianrou: 1,
    jirounan: 2,
    shuaigeziwei: 3,
    zhengzhuangxizhuang: 4,
    xiongnanbear: 5,
    oumeinanshen: 6,
    tsweiniang: 7,
    zhunutiaojiao: 8,
    shunan: 9
  },
  NON_SITE_HOSTS = {
    "languoai.pages.dev": !0,
    "languoai.github.io": !0,
    "languotv.com": !0,
    "www.languotv.com": !0,
    "api1.languotv.com": !0,
    "languo15.com": !0,
    "t.me": !0,
    "x.com": !0,
    "twitter.com": !0
  };
function cleanBase(t) {
  const e = String(t || "").trim().replace(/\/+$/, "");
  return /^https:\/\/[^/?#\s]+$/i.test(e) ? e : DEFAULT_BASE;
}
function getBase(t) {
  return cleanBase(t && t.info && t.info.baseUrl || DEFAULT_BASE);
}
function clampInt(t, e, o, n) {
  const a = Math.floor(Number(t));
  return Number.isFinite(a) ? a < e ? e : a > o ? o : a : n;
}
function toNum(t, e) {
  const o = Number(t);
  return Number.isFinite(o) ? o : e || 0;
}
function toPosInt(t) {
  const e = Math.floor(Number(t));
  return Number.isSafeInteger(e) && e > 0 ? e : 0;
}
function appError(t) {
  const e = new Error(String(t || "操作失败").replace(/[\r\n\t]+/g, " ").trim().slice(0, 160));
  return e.code = "APP_ERROR", e.userFacing = !0, e;
}
function authError(t) {
  return new Error("HTTP 401 " + String(t || "请先登录").replace(/[\r\n\t]+/g, " ").trim().slice(0, 120));
}
function decodeHtmlEntities(t) {
  return String(t || "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#x([0-9a-fA-F]+);/g, function (t, e) {
    const o = parseInt(e, 16);
    return Number.isFinite(o) ? String.fromCharCode(o) : "";
  }).replace(/&#(\d+);/g, function (t, e) {
    const o = parseInt(e, 10);
    return Number.isFinite(o) ? String.fromCharCode(o) : "";
  });
}
function safeDecodeURIComponent(t) {
  try {
    return decodeURIComponent(t);
  } catch (e) {
    return t;
  }
}
function absUrl(t, e) {
  const o = decodeHtmlEntities(String(t || "")).trim();
  return o ? /^https:\/\//i.test(o) ? o : /^\/\//.test(o) ? "https:" + o : "/" === o.charAt(0) ? cleanBase(e) + o : "" : "";
}
function splitCoverAndFallbacks(t, e) {
  const o = [],
    n = Object.create(null);
  function a(t) {
    const a = absUrl(t, e);
    a && (/cover-placeholder/i.test(a) || n[a] || (n[a] = !0, o.push(a)));
  }
  for (let e = 0; e < t.length; e++) {
    const o = decodeHtmlEntities(String(t[e] || "")).trim();
    if (!o) continue;
    const n = o.indexOf("#fb=");
    if (n >= 0) {
      const t = o.slice(0, n),
        e = safeDecodeURIComponent(o.slice(n + 4));
      a(t), e && a(e);
    } else {
      const t = o.indexOf("#");
      a(t >= 0 ? o.slice(0, t) : o);
    }
  }
  return {
    cover: o[0] || "",
    cover_fallbacks: o.length > 1 ? o.slice(1) : void 0
  };
}
function fmtCompactCount(t) {
  const e = Math.floor(Number(t));
  if (!(e > 0 && Number.isFinite(e))) return "";
  if (e < 1e4) return String(e);
  const o = Math.floor((e + 500) / 1e3),
    n = o % 10;
  return Math.floor(o / 10) + (n ? "." + n : "") + "万";
}
function parseOrigin(t) {
  const e = /^https:\/\/([a-z0-9.-]+(?::\d+)?)(?:\/|$)/i.exec(String(t || "").trim());
  return e ? "https://" + e[1].toLowerCase() : "";
}
function hostOfOrigin(t) {
  const e = /^https:\/\/([^/:]+)/i.exec(String(t || ""));
  return e ? e[1].toLowerCase() : "";
}
function buildHeaders(t, e) {
  const o = {
    Accept: e && e.accept || "application/json",
    "User-Agent": DEFAULT_UA
  };
  e && e.contentType && (o["Content-Type"] = e.contentType);
  const n = e && void 0 !== e.token ? e.token : e && e.noAuth ? "" : t && t.auth && t.auth.token || "";
  return n && (o.Authorization = "Bearer " + n), o;
}
function fetchJsonAsync(t, e, o) {
  try {
    const n = o || {},
      a = cleanBase(n.baseUrl || getBase(t)),
      r = {
        url: /^https:\/\//i.test(e) ? e : a + e,
        method: n.method || "GET",
        headers: buildHeaders(t, {
          accept: "application/json",
          contentType: void 0 !== n.body ? "application/json" : "",
          token: n.token,
          noAuth: n.noAuth
        }),
        timeoutMs: n.timeoutMs || 1e4
      };
    void 0 !== n.body && (r.body = "string" == typeof n.body ? n.body : JSON.stringify(n.body));
    const i = __hgAwait(t.fetchAsync(r));
    let s = null;
    try {
      s = i.text ? JSON.parse(i.text) : null;
    } catch (t) {
      s = null;
    }
    if (401 === i.status || s && 10001 === s.code) throw authError(s && s.msg || "请先登录");
    if (429 === i.status) throw appError(s && s.msg || "操作太频繁，请稍后再试");
    if (!i.ok) {
      if (s && s.msg) throw n.userFacing ? appError(s.msg) : new Error("HTTP " + i.status + " " + s.msg);
      throw new Error("HTTP " + i.status);
    }
    if (!s || "object" != typeof s) throw new Error("上游响应格式无效");
    if (1 !== s.status) {
      const t = String(s.msg || "请求失败");
      if (n.userFacing) throw appError(t);
      throw new Error(t);
    }
    return __hgSyncPromise.resolve(s.data);
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function fetchHtmlAsync(t, e, o) {
  try {
    const n = o || {},
      a = cleanBase(n.baseUrl || getBase(t));
    return __hgSyncPromise.resolve(__hgAwait(t.fetchAsync({
      url: a + e,
      method: "GET",
      headers: buildHeaders(t, {
        accept: "text/html",
        noAuth: !0
      }),
      timeoutMs: n.timeoutMs || 1e4
    })));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function normalizeTags(t) {
  if (!Array.isArray(t)) return [];
  const e = [],
    o = Object.create(null);
  for (let n = 0; n < t.length; n++) {
    const a = t[n],
      r = "string" == typeof a ? a.trim() : a && "object" == typeof a ? String(a.name || a.title || "").trim() : "";
    r && !o[r] && (o[r] = !0, e.push(r));
  }
  return e;
}
function normalizeVideoCard(t, e) {
  if (!t || "object" != typeof t) return null;
  const o = toPosInt(t.id);
  if (!o) return null;
  const n = 2 === Number(t.content_type),
    a = splitCoverAndFallbacks(n ? [t.wide_cover, t.cover, t.cover_full] : [t.cover, t.cover_full, t.wide_cover], e),
    r = Math.max(1, toNum(t.episode_count, 1)),
    i = toNum(t.total_episodes, 0) || r,
    s = {
      id: o,
      title: String(t.title || "").trim() || "作品 " + o,
      cover: a.cover,
      tags: normalizeTags(Array.isArray(t.tag_links) && t.tag_links.length ? t.tag_links : t.tags),
      score: toNum(t.score, 0),
      episode_count: r,
      total_episodes: i,
      hot: toNum(t.hot, 0),
      like_count: toNum(t.like_count, 0),
      collect_count: toNum(null != t.collect_count ? t.collect_count : t.total_collect, 0),
      comment_count: toNum(t.comment_count, 0),
      is_finished: Boolean(t.is_finished) || n,
      is_original: t.is_original ? 1 : 0
    };
  return a.cover_fallbacks && (s.cover_fallbacks = a.cover_fallbacks), t.description && (s.description = String(t.description).trim()), null != t.duration && "" !== String(t.duration).trim() && Number(t.duration) > 0 && (s.duration = String(t.duration).trim()), null != t.is_hot && (s.is_hot = t.is_hot ? 1 : 0), t.created_at && (s.created_at = String(t.created_at)), s;
}
function normalizeVideoList(t, e) {
  if (!Array.isArray(t)) return [];
  const o = [],
    n = Object.create(null);
  for (let a = 0; a < t.length; a++) {
    const r = normalizeVideoCard(t[a], e);
    r && !n[r.id] && (n[r.id] = !0, o.push(r));
  }
  return o;
}
function normalizePagination(t, e, o, n) {
  const a = t && "object" == typeof t ? t : {},
    r = Math.max(0, Math.floor(toNum(a.total, n))),
    i = Math.max(1, Math.floor(toNum(a.size, o || 20)));
  let s = Math.max(0, Math.floor(toNum(a.pages, 0)));
  return 0 === s && r > 0 && (s = Math.ceil(r / i)), {
    page: Math.max(1, Math.floor(toNum(a.page, e || 1))),
    pages: s,
    size: i,
    total: r
  };
}
function parseEpText(t) {
  const e = String(t || "").trim(),
    o = /(\d+)/.exec(e);
  return {
    count: o ? Math.max(1, parseInt(o[1], 10)) : 1,
    finished: /^全/.test(e)
  };
}
function parseSsrCatalogPage(t, e, o, n, a) {
  const r = t.htmlQuery(e, "[data-llb-grid] article.ll-card"),
    i = r.length ? r : t.htmlQuery(e, "main article.ll-card"),
    s = [],
    c = Object.create(null);
  for (let e = 0; e < i.length; e++) {
    const o = i[e],
      r = o.attrs || {},
      l = o.html || "",
      u = t.htmlQuery(l, "a.ll-card__body"),
      h = u[0] && u[0].attrs && u[0].attrs.href || "",
      m = /\/video\/(\d+)\/?/.exec(h),
      d = toPosInt(m && m[1] || r["data-track-id"]);
    if (!d || c[d]) continue;
    c[d] = !0;
    const p = String(r.class || ""),
      g = n || p.indexOf("ll-card--wide") >= 0,
      f = t.htmlQuery(l, "h3"),
      _ = t.htmlQuery(l, "img"),
      y = _[0] && _[0].attrs || {},
      v = String(f[0] && f[0].text || r["data-track-title"] || y.alt || "").trim() || "作品 " + d,
      A = splitCoverAndFallbacks([y["data-src"] || y.src || ""], a),
      w = t.htmlQuery(l, ".ll-card__score")[0],
      b = /([\d.]+)/.exec(w && w.text || ""),
      S = b ? toNum(b[1], 0) : 0,
      k = t.htmlQuery(l, ".ll-card__ep")[0],
      U = g ? {
        count: 1,
        finished: !0
      } : parseEpText(k && k.text),
      x = t.htmlQuery(l, ".ll-card__tags span"),
      E = [];
    for (let t = 0; t < x.length; t++) {
      const e = String(x[t].text || "").trim();
      e && E.push(e);
    }
    const I = t.htmlQuery(l, ".ll-badge--original").length > 0 ? 1 : 0,
      N = t.htmlQuery(l, ".ll-badge--hot").length > 0 ? 1 : 0,
      z = {
        id: d,
        title: v,
        cover: A.cover,
        tags: E,
        score: S,
        episode_count: U.count,
        total_episodes: U.count,
        hot: 0,
        like_count: 0,
        collect_count: 0,
        comment_count: 0,
        is_finished: U.finished,
        is_original: I,
        is_hot: N
      };
    A.cover_fallbacks && (z.cover_fallbacks = A.cover_fallbacks), s.push(z);
  }
  let l = s.length ? o : 0;
  const u = t.htmlQuery(e, "nav.ll-pager a, nav.ll-pager span.ll-pager__n");
  for (let t = 0; t < u.length; t++) {
    const e = String(u[t].text || "").trim();
    if (/^\d+$/.test(e)) {
      const t = parseInt(e, 10);
      t > l && (l = t);
    }
    const o = u[t].attrs && u[t].attrs.href || "",
      n = /\/(\d+)\/?$/.exec(o);
    if (n) {
      const t = parseInt(n[1], 10);
      t > l && (l = t);
    }
  }
  return {
    items: s,
    pagination: {
      page: o,
      pages: l,
      size: s.length || 17,
      total: l <= 0 ? 0 : o >= l ? 17 * (l - 1) + s.length : 17 * l
    }
  };
}
function mapTagSort(t) {
  const e = String(t || "").trim().toLowerCase();
  return "hot" === e || "hot_window" === e ? "hot" : "random" === e ? "random" : "latest";
}
function mapOrderKey(t) {
  const e = String(t || "").trim().toLowerCase();
  return "hot" === e || "hot_window" === e ? "hot" : "random" === e ? "random" : "latest";
}
function fetchSsrChannel(t, e, o, n, a) {
  try {
    const r = "/" + e + "/" + ("hot" === o ? "hot/" : "random" === o ? "random/" : "") + (n > 1 ? n + "/" : ""),
      i = __hgAwait(fetchHtmlAsync(t, r, {
        baseUrl: a
      }));
    if (404 === i.status) return __hgSyncPromise.resolve({
      items: [],
      pagination: {
        page: n,
        pages: 0,
        size: 17,
        total: 0
      }
    });
    if (!i.ok) throw new Error("HTTP " + i.status);
    return __hgSyncPromise.resolve(parseSsrCatalogPage(t, i.text, n, "gv" === e, a));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function parseRankBoard(t, e, o, n, a, r, i) {
  const s = t.htmlQuery(e, "section.llb-board"),
    c = s[o] || s[0];
  if (!c) return [];
  const l = t.htmlQuery(c.html || "", "li.llb-rank-item"),
    u = [],
    h = Object.create(null);
  for (let e = 0; e < l.length; e++) {
    const o = l[e].html || "",
      s = t.htmlQuery(o, "a.llb-rank-item__main")[0],
      c = t.htmlQuery(o, ".llb-rank-item__link")[0],
      m = s && s.attrs && s.attrs.href || "",
      d = /\/video\/(\d+)\/?/.exec(m),
      p = toPosInt(d && d[1] || c && c.attrs && c.attrs["data-track-id"]);
    if (!p || h[p]) continue;
    h[p] = !0;
    const g = t.htmlQuery(o, ".llb-rank-poster img")[0],
      f = g && g.attrs || {},
      _ = splitCoverAndFallbacks([f["data-src"] || f.src || ""], i),
      y = String(s && s.text || f.alt || "").trim() || "作品 " + p,
      v = t.htmlQuery(o, ".llb-rank-poster small")[0],
      A = parseEpText(v && v.text),
      w = t.htmlQuery(o, ".llb-rank-tags i"),
      b = [];
    for (let t = 0; t < w.length; t++) {
      const e = String(w[t].text || "").trim();
      e && b.push(e);
    }
    const S = t.htmlQuery(o, ".llb-rank-score")[0],
      k = /([\d.]+)/.exec(S && S.text || ""),
      U = k ? toNum(k[1], 0) : 0,
      x = n && n[p] ? n[p] : 0,
      E = x > 0 ? x : Math.round(100 * U),
      I = {
        rank: u.length + 1,
        video_id: p,
        title: y,
        cover: _.cover,
        tags: b,
        score: U,
        cate_name: a,
        episode_count: A.count,
        is_finished: A.finished,
        metric_label: x > 0 ? r : U > 0 ? "评分" : r,
        metric_value: E,
        metrics: {
          play: x,
          like: 0,
          collect: 0,
          comment: 0
        }
      };
    _.cover_fallbacks && (I.cover_fallbacks = _.cover_fallbacks), u.push(I);
  }
  return u;
}
function mapComment(t) {
  if (!t || "object" != typeof t) return null;
  const e = toPosInt(t.id);
  if (!e) return null;
  const o = toNum(t.user_id, 0),
    n = String(t.nickname || "").trim() || (o > 0 ? "蓝果用户" + String(o % 1e4).padStart(4, "0") : "蓝果用户"),
    a = Array.isArray(t.reply_list) ? t.reply_list.map(mapComment).filter(Boolean) : [],
    r = String(t.created_at || t.time || "");
  return {
    id: e,
    user_id: o,
    nickname: n,
    avatar: "",
    avatar_color: String(t.avatar_color || "#65aadd"),
    text: String(t.text || ""),
    time: r,
    created_at: r,
    like_count: toNum(t.like_count, 0),
    liked: Boolean(t.liked),
    reply_count: toNum(t.reply_count, a.length),
    reply_id: toNum(t.reply_id, 0),
    reply_list: a,
    is_pinned: Boolean(t.is_pinned)
  };
}
function normalizeUserSnapshot(t) {
  const e = t && t.user && "object" == typeof t.user ? t.user : t;
  if (!e || "object" != typeof e) throw new Error("用户信息格式无效");
  const o = toPosInt(e.id);
  if (!o) throw new Error("用户信息缺少有效 ID");
  const n = String(o % 1e4).padStart(4, "0"),
    a = String(e.nickname || "").trim() || "蓝果用户" + n,
    r = {
      id: o,
      username: String(e.username || a),
      nickname: a,
      avatar: "",
      avatar_color: String(e.avatar_color || "#65aadd")
    };
  e.counts && "object" == typeof e.counts && !Array.isArray(e.counts) && (r.counts = e.counts);
  const i = t && t.interactions && "object" == typeof t.interactions ? t.interactions : e.interactions && "object" == typeof e.interactions ? e.interactions : null;
  let s = null;
  i && (s = {}, Array.isArray(i.favorite_video_ids) && (s.favorite_video_ids = i.favorite_video_ids.map(toPosInt).filter(Boolean)), Array.isArray(i.like_video_ids) && (s.like_video_ids = i.like_video_ids.map(toPosInt).filter(Boolean)), Array.isArray(i.like_video_episodes) && (s.like_video_episodes = i.like_video_episodes.map(function (t) {
    if (!t || "object" != typeof t) return null;
    const e = toPosInt(t.video_id),
      o = toPosInt(null != t.ep ? t.ep : t.ep_num);
    return e && o ? {
      video_id: e,
      ep: o
    } : null;
  }).filter(Boolean)), 0 === Object.keys(s).length && (s = null));
  const c = {
    user: r
  };
  return s && (c.interactions = s, r.interactions = s), c;
}
function readCachedTagCounts(t) {
  try {
    const e = t.storage.get("tag_counts_v1");
    if (!e) return null;
    const o = JSON.parse(e);
    return o && "object" == typeof o && o.counts && "object" == typeof o.counts ? Date.now() - toNum(o.ts, 0) > 18e5 ? null : o : null;
  } catch (t) {
    return null;
  }
}
function writeCachedTagCounts(t, e, o) {
  try {
    t.storage.set("tag_counts_v1", JSON.stringify({
      ts: Date.now(),
      counts: e,
      types: o
    }));
  } catch (t) {}
}
function extractPublishMirrors(t) {
  const e = [],
    o = /var\s+subdomains\s*=\s*\[([\s\S]*?)\]/.exec(t),
    n = [];
  if (o) {
    const t = /['"]([a-z0-9-]+)['"]/gi;
    let e;
    for (; null !== (e = t.exec(o[1]));) n.push(e[1].toLowerCase());
  }
  const a = /var\s+urls\s*=\s*\[([\s\S]*?)\]/.exec(t);
  if (a) {
    const t = /['"]([a-z0-9.-]+\.[a-z]{2,})['"]/gi;
    let o;
    for (; null !== (o = t.exec(a[1]));) {
      const t = o[1].toLowerCase(),
        a = n.length ? n.slice(0, 3) : ["thu", "pku", "fdu"];
      for (let o = 0; o < a.length; o++) e.push({
        url: "https://" + a[o] + "." + t,
        name: "发布页线路 " + (o + 1)
      });
    }
  }
  const r = /var\s+foreverUrls\s*=\s*\[([\s\S]*?)\]/.exec(t);
  if (r) {
    const t = /['"](https:\/\/[^'"]+)['"]/gi;
    let o;
    for (; null !== (o = t.exec(r[1]));) e.push({
      url: o[1],
      name: "永久地址"
    });
  }
  return e;
}
const source = {
  init: () => ({
    ok: !0
  }),
  home(t, e) {
    try {
      const o = getBase(e),
        n = clampInt(t && t.page, 1, 1e3, 1),
        a = clampInt(t && t.size, 1, 100, 20),
        r = __hgAwait(fetchJsonAsync(e, "/api/videos?page=" + n + "&size=" + a + "&sort=hot", {
          baseUrl: o,
          noAuth: !0
        })),
        i = normalizeVideoList(r && r.items, o);
      return __hgSyncPromise.resolve({
        items: i,
        pagination: normalizePagination(r && r.pagination, n, a, i.length)
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  category(t, e) {
    try {
      const o = getBase(e),
        n = String(t && t.cate || "duanju").trim().toLowerCase(),
        a = clampInt(t && t.page, 1, 1e3, 1),
        r = clampInt(t && t.size, 1, 100, 20),
        i = String(t && t.sort || "").trim().toLowerCase(),
        s = String(t && t.order || "").trim().toLowerCase();
      if ("newest" === n || "recommend" === n) {
        const t = s || ("hot" === i || "latest" === i || "random" === i ? i : "");
        if ("random" === t) {
          const t = __hgAwait(fetchJsonAsync(e, "/api/videos?page=1&size=" + r + "&sort=hot", {
              baseUrl: o,
              noAuth: !0
            })),
            n = Math.max(1, Math.min(50, toNum(t && t.pagination && t.pagination.pages, 1))),
            i = Math.floor(Math.random() * n) + 1,
            s = 1 === i ? t : __hgAwait(fetchJsonAsync(e, "/api/videos?page=" + i + "&size=" + r + "&sort=hot", {
              baseUrl: o,
              noAuth: !0
            })),
            c = normalizeVideoList(s && s.items, o);
          return __hgSyncPromise.resolve({
            items: c,
            pagination: {
              page: a,
              pages: Math.max(a, toNum(s && s.pagination && s.pagination.pages, 1)),
              size: r,
              total: toNum(s && s.pagination && s.pagination.total, c.length)
            }
          });
        }
        const c = "recommend" === n ? "latest" === t ? "new" : "hot" : "hot" === t ? "hot" : "new",
          l = __hgAwait(fetchJsonAsync(e, "/api/videos?page=" + a + "&size=" + r + "&sort=" + c, {
            baseUrl: o,
            noAuth: !0
          })),
          u = normalizeVideoList(l && l.items, o);
        return __hgSyncPromise.resolve({
          items: u,
          pagination: normalizePagination(l && l.pagination, a, r, u.length)
        });
      }
      if ("original" === n) {
        const t = mapOrderKey(s || i);
        if ("random" === t) return __hgSyncPromise.resolve(fetchSsrChannel(e, "original", "random", a, o));
        const n = "hot" === t ? "hot" : "new",
          c = __hgAwait(fetchJsonAsync(e, "/api/videos?is_original=1&page=" + a + "&size=" + r + "&sort=" + n, {
            baseUrl: o,
            noAuth: !0
          })),
          l = normalizeVideoList(c && c.items, o);
        return __hgSyncPromise.resolve({
          items: l,
          pagination: normalizePagination(c && c.pagination, a, r, l.length)
        });
      }
      const c = "gv" === n ? "gv" : "duanju",
        l = "latest" === i || "hot" === i || "hot_window" === i || "random" === i,
        u = !i || "all" === i || l ? "" : i,
        h = mapOrderKey(s || (l ? i : "latest"));
      if (u) {
        const t = __hgAwait(fetchJsonAsync(e, "/api/videos/tag/" + encodeURIComponent(u) + "?page=" + a + "&size=" + r + "&sort=" + mapTagSort(h), {
            baseUrl: o,
            noAuth: !0
          })),
          n = normalizeVideoList(t && t.items, o);
        return __hgSyncPromise.resolve({
          items: n,
          pagination: normalizePagination(t && t.pagination, a, r, n.length)
        });
      }
      return __hgSyncPromise.resolve(fetchSsrChannel(e, c, h, a, o));
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  originalVideos: (t, e) => {
    try {
      return __hgSyncPromise.resolve(__hgSyncPromise.resolve(source.category({
        cate: "original",
        page: t && t.page,
        size: t && t.size,
        sort: t && t.sort,
        order: t && t.order,
        jsonOnly: t && t.jsonOnly
      }, e)));
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  tags(t, e) {
    try {
      const o = getBase(e),
        n = __hgAwait(fetchJsonAsync(e, "/api/tags", {
          baseUrl: o,
          noAuth: !0
        })),
        a = Array.isArray(n && n.hot) ? n.hot : [],
        r = readCachedTagCounts(e),
        i = r && r.counts ? Object.assign({}, r.counts) : {},
        s = r && r.types ? Object.assign({}, r.types) : {},
        c = a.filter(function (t) {
          return t && t.slug && "number" != typeof i[t.slug];
        });
      if (c.length > 0) {
        for (let t = 0; t < c.length; t += 8) {
          const n = c.slice(t, t + 8),
            a = __hgAwait(Promise.all(n.map(function (t) {
              return fetchJsonAsync(e, "/api/videos/tag/" + encodeURIComponent(t.slug) + "?page=1&size=1", {
                baseUrl: o,
                noAuth: !0,
                timeoutMs: 6e3
              }).then(function (e) {
                const o = toNum(e && e.pagination && e.pagination.total, -1),
                  n = Array.isArray(e && e.items) && e.items[0],
                  a = n ? toNum(n.content_type, 0) : 0;
                return {
                  slug: t.slug,
                  total: o,
                  ct: a
                };
              }).catch(function () {
                return null;
              });
            })));
          for (let t = 0; t < a.length; t++) {
            const e = a[t];
            e && e.total >= 0 && (i[e.slug] = e.total, e.ct > 0 && (s[e.slug] = e.ct));
          }
        }
        Object.keys(i).length > 0 && writeCachedTagCounts(e, i, s);
      }
      const l = [],
        u = [];
      for (let t = 0; t < a.length; t++) {
        const e = a[t];
        if (!e || !e.name) continue;
        const o = toPosInt(e.id) || t + 1,
          n = String(e.slug || e.name).trim(),
          r = String(e.name).trim(),
          c = s[n] || (GV_SLUGS[n] ? 2 : 1),
          h = {
            id: o,
            name: r,
            slug: n,
            cate_id: c,
            cate_name: 2 === c ? "男同GV" : "男同短剧",
            sort: toNum(e.sort, 0),
            is_hot: !0
          };
        "number" == typeof i[n] && i[n] >= 0 && (h.video_count = i[n]), 2 === c ? u.push(h) : l.push(h);
      }
      l.sort(function (t, e) {
        const o = DUANJU_SLUGS[t.slug] || 999,
          n = DUANJU_SLUGS[e.slug] || 999;
        return o !== n ? o - n : (e.video_count || 0) - (t.video_count || 0);
      }), u.sort(function (t, e) {
        const o = GV_SLUGS[t.slug] || 999,
          n = GV_SLUGS[e.slug] || 999;
        return o !== n ? o - n : (e.video_count || 0) - (t.video_count || 0);
      });
      const h = [];
      return __hgSyncPromise.resolve((l.length && h.push({
        code: "duanju",
        id: 1,
        name: "男同短剧",
        sort: 1,
        tags: l
      }), u.length && h.push({
        code: "gv",
        id: 2,
        name: "男同GV",
        sort: 2,
        tags: u
      }), {
        categories: h
      }));
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  hotTags(t, e) {
    try {
      const o = getBase(e),
        n = __hgAwait(fetchJsonAsync(e, "/api/tags", {
          baseUrl: o,
          noAuth: !0
        })),
        a = Array.isArray(n && n.hot) ? n.hot : [],
        r = [],
        i = Object.create(null);
      for (let t = 0; t < a.length && r.length < 16; t++) {
        const e = a[t],
          o = String(e && e.name || "").trim(),
          n = String(e && e.slug || o).trim();
        o && !i[o] && (i[o] = !0, r.push({
          name: o,
          slug: n
        }));
      }
      return __hgSyncPromise.resolve({
        items: r
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  tagVideos(t, e) {
    try {
      const o = getBase(e),
        n = String(t && t.tag || "").trim(),
        a = clampInt(t && t.page, 1, 1e3, 1),
        r = clampInt(t && t.size, 1, 100, 20);
      if (!n) return __hgSyncPromise.resolve({
        items: [],
        pagination: {
          page: 1,
          pages: 0,
          size: r,
          total: 0
        }
      });
      const i = mapTagSort(t && t.sort),
        s = __hgAwait(fetchJsonAsync(e, "/api/videos/tag/" + encodeURIComponent(n) + "?page=" + a + "&size=" + r + "&sort=" + i, {
          baseUrl: o,
          noAuth: !0
        })),
        c = normalizeVideoList(s && s.items, o);
      return __hgSyncPromise.resolve({
        items: c,
        pagination: normalizePagination(s && s.pagination, a, r, c.length)
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  rank(t, e) {
    try {
      const o = getBase(e),
        n = String(t && t.kind || "hot").trim().toLowerCase(),
        a = "recommend" === n ? "/ranking/week/" : "/ranking/",
        r = "potential" === n ? 1 : 0,
        i = "potential" === n ? "飙升热度" : "recommend" === n ? "周榜热度" : "综合热度",
        s = __hgAwait(Promise.all([fetchHtmlAsync(e, a, {
          baseUrl: o
        }).catch(function () {
          return null;
        }), fetchJsonAsync(e, "/api/search/dropdown", {
          baseUrl: o,
          noAuth: !0
        }).catch(function () {
          return null;
        })])),
        c = s[0],
        l = s[1],
        u = Object.create(null);
      if (l && Array.isArray(l.hot)) for (let t = 0; t < l.hot.length; t++) {
        const e = l.hot[t],
          o = toPosInt(e && e.id);
        o && toNum(e.heat, 0) > 0 && (u[o] = Math.floor(toNum(e.heat, 0)));
      }
      let h = [];
      if (c && c.ok && c.text && (h = parseRankBoard(e, c.text, r, u, "男同短剧", i, o)), 0 === h.length) {
        const t = __hgAwait(fetchJsonAsync(e, "/api/videos?page=1&size=15&sort=hot", {
          baseUrl: o,
          noAuth: !0
        }));
        h = normalizeVideoList(t && t.items, o).map(function (t, e) {
          const o = t.hot || u[t.id] || 0,
            n = {
              rank: e + 1,
              video_id: t.id,
              title: t.title,
              cover: t.cover,
              tags: t.tags,
              score: t.score,
              cate_name: "男同短剧",
              episode_count: t.episode_count,
              is_finished: t.is_finished,
              metric_label: i,
              metric_value: o,
              metrics: {
                play: o,
                like: t.like_count,
                collect: t.collect_count,
                comment: t.comment_count
              }
            };
          return t.cover_fallbacks && (n.cover_fallbacks = t.cover_fallbacks), n;
        });
      }
      return __hgSyncPromise.resolve({
        type: n,
        items: h
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  searchHot(t, e) {
    try {
      const o = getBase(e),
        n = __hgAwait(fetchJsonAsync(e, "/api/search/dropdown", {
          baseUrl: o,
          noAuth: !0
        })),
        a = Array.isArray(n && n.hot) ? n.hot : [],
        r = [],
        i = Object.create(null);
      for (let t = 0; t < a.length; t++) {
        const e = a[t],
          o = toPosInt(e && e.id),
          n = String(e && e.title || "").trim();
        o && n && !i[o] && (i[o] = !0, r.push({
          video_id: o,
          title: n,
          plays: String(e.heat_text || fmtCompactCount(e.heat) || "")
        }));
      }
      if (0 === r.length) {
        const t = __hgAwait(fetchJsonAsync(e, "/api/videos?page=1&size=10&sort=hot", {
            baseUrl: o,
            noAuth: !0
          })),
          n = normalizeVideoList(t && t.items, o);
        for (let t = 0; t < n.length; t++) r.push({
          video_id: n[t].id,
          title: n[t].title,
          plays: fmtCompactCount(n[t].hot)
        });
      }
      return __hgSyncPromise.resolve({
        items: r
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  search(t, e) {
    try {
      const o = getBase(e),
        n = String(t && t.q || "").trim(),
        a = clampInt(t && t.page, 1, 1e3, 1),
        r = clampInt(t && t.size, 1, 100, 20);
      if (!n) return __hgSyncPromise.resolve({
        items: [],
        pagination: {
          page: 1,
          pages: 0,
          size: r,
          total: 0
        },
        keyword: ""
      });
      const i = encodeURIComponent(n);
      function s(t, e, o) {
        return "/api/search?q=" + i + "&type=" + t + "&page=" + e + "&size=" + o;
      }
      const c = (a - 1) * r,
        l = c + r;
      if (1 === a) {
        const t = __hgAwait(Promise.all([fetchJsonAsync(e, s("video", 1, r), {
            baseUrl: o,
            noAuth: !0
          }), fetchJsonAsync(e, s("gv", 1, r), {
            baseUrl: o,
            noAuth: !0
          })])),
          a = t[0] || {},
          i = t[1] || {},
          c = Math.max(0, Math.floor(toNum(a.counts && a.counts.video, a.pagination && a.pagination.total))) + Math.max(0, Math.floor(toNum(i.counts && i.counts.gv, i.pagination && i.pagination.total))),
          l = c > 0 ? Math.ceil(c / r) : 0,
          u = [],
          h = Object.create(null),
          m = normalizeVideoList(a.items, o);
        for (let t = 0; t < m.length && u.length < r; t++) h[m[t].id] || (h[m[t].id] = !0, u.push(m[t]));
        if (u.length < r) {
          const t = normalizeVideoList(i.items, o);
          for (let e = 0; e < t.length && u.length < r; e++) h[t[e].id] || (h[t[e].id] = !0, u.push(t[e]));
        }
        return __hgSyncPromise.resolve({
          items: u,
          pagination: {
            page: 1,
            pages: l,
            size: r,
            total: c
          },
          keyword: n
        });
      }
      const u = __hgAwait(Promise.all([fetchJsonAsync(e, s("video", a, r), {
          baseUrl: o,
          noAuth: !0
        }), fetchJsonAsync(e, s("gv", a, r), {
          baseUrl: o,
          noAuth: !0
        })])),
        h = u[0] || {},
        m = u[1] || {};
      let d = Math.max(0, Math.floor(toNum(h.counts && h.counts.video, 0)), Math.floor(toNum(m.counts && m.counts.video, 0))),
        p = Math.max(0, Math.floor(toNum(h.counts && h.counts.gv, 0)), Math.floor(toNum(m.counts && m.counts.gv, 0)));
      if (0 === d && 0 === p) {
        const t = __hgAwait(fetchJsonAsync(e, s("video", 1, 1), {
          baseUrl: o,
          noAuth: !0
        }));
        d = Math.max(0, Math.floor(toNum(t && t.counts && t.counts.video, t && t.pagination && t.pagination.total))), p = Math.max(0, Math.floor(toNum(t && t.counts && t.counts.gv, 0)));
      }
      const g = d + p,
        f = g > 0 ? Math.ceil(g / r) : 0;
      if (0 === g || c >= g) return __hgSyncPromise.resolve({
        items: [],
        pagination: {
          page: a,
          pages: f,
          size: r,
          total: g
        },
        keyword: n
      });
      const _ = [],
        y = Object.create(null);
      if (c < d) {
        const t = normalizeVideoList(h.items, o);
        for (let e = 0; e < t.length && _.length < r; e++) y[t[e].id] || (y[t[e].id] = !0, _.push(t[e]));
      }
      if (l > d && p > 0 && _.length < r) {
        const t = Math.max(0, c - d),
          n = Math.min(p, l - d);
        if (n > t) {
          const i = Math.floor(t / r) + 1,
            c = Math.floor((n - 1) / r) + 1,
            l = c !== i ? [i, c] : [i],
            u = __hgAwait(Promise.all(l.map(function (t) {
              return t === a ? Promise.resolve(m) : fetchJsonAsync(e, s("gv", t, r), {
                baseUrl: o,
                noAuth: !0
              });
            }))),
            h = [];
          for (let t = 0; t < u.length; t++) {
            const e = normalizeVideoList(u[t] && u[t].items, o);
            for (let t = 0; t < e.length; t++) h.push(e[t]);
          }
          const d = t - (i - 1) * r,
            p = Math.min(r - _.length, n - t),
            g = h.slice(d, d + p);
          for (let t = 0; t < g.length && _.length < r; t++) y[g[t].id] || (y[g[t].id] = !0, _.push(g[t]));
        }
      }
      return __hgSyncPromise.resolve({
        items: _,
        pagination: {
          page: a,
          pages: f,
          size: r,
          total: g
        },
        keyword: n
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  detail(t, e) {
    try {
      const o = getBase(e),
        n = toPosInt(t && t.id);
      if (!n) throw new Error("无效的影片 ID");
      const a = Boolean(e && e.auth && e.auth.token),
        r = [fetchJsonAsync(e, "/api/videos/" + n, {
          baseUrl: o
        })];
      a && r.push(fetchJsonAsync(e, "/api/videos/" + n + "/state?ep=1", {
        baseUrl: o
      }).catch(function () {
        return null;
      }));
      const i = __hgAwait(Promise.all(r)),
        s = i[0],
        c = i[1];
      if (!s || "object" != typeof s || !toPosInt(s.id)) throw new Error("未找到影片详情");
      const l = 2 === Number(s.content_type),
        u = splitCoverAndFallbacks(l ? [s.wide_cover, s.cover, s.cover_full] : [s.cover, s.cover_full, s.wide_cover], o),
        h = Array.isArray(s.episodes) ? s.episodes : [],
        m = [],
        d = Object.create(null);
      for (let t = 0; t < h.length; t++) {
        const e = h[t],
          o = toPosInt(e && e.ep_num);
        if (!o || d[o]) continue;
        d[o] = !0;
        const n = String(e && e.title || "").trim() || "第" + o + "集";
        m.push({
          ep_num: o,
          title: n,
          duration: Math.max(0, Math.floor(toNum(e && e.duration, 0))),
          status: toNum(e && e.status, 1)
        });
      }
      m.sort(function (t, e) {
        return t.ep_num - e.ep_num;
      });
      const p = Math.max(0, Math.floor(toNum(s.duration, m[0] ? m[0].duration : 0)));
      0 === m.length && m.push({
        ep_num: 1,
        title: "第1集",
        duration: p,
        status: 1
      });
      const g = s.counts && "object" == typeof s.counts ? s.counts : {},
        f = c && null != c.collects ? toNum(c.collects, 0) : toNum(g.collect, 0),
        _ = c && c.episode && null != c.episode.likes ? toNum(c.episode.likes, 0) : c && null != c.likes ? toNum(c.likes, 0) : toNum(g.like, 0),
        y = {
          id: toPosInt(s.id),
          title: String(s.title || "").trim() || "作品 " + n,
          description: String(s.description || "").trim(),
          cover: u.cover,
          tags: normalizeTags(Array.isArray(s.tag_links) && s.tag_links.length ? s.tag_links : s.tags),
          score: toNum(s.score, 0),
          episode_count: Math.max(m.length, toNum(s.episode_count, m.length)),
          total_episodes: Math.max(m.length, toNum(s.total_episodes, m.length)),
          episodes: m,
          counts: {
            collect: f,
            comment: toNum(g.comment, 0),
            hot: toNum(g.hot, 0),
            like: _
          },
          comment_count: toNum(g.comment, 0),
          author: {
            id: DEFAULT_AUTHOR.id,
            name: DEFAULT_AUTHOR.name,
            avatar: DEFAULT_AUTHOR.avatar
          },
          interaction: {
            collected: c ? Boolean(c.collected) : Boolean(s.interaction && s.interaction.collected),
            liked: c ? Boolean(c.episode && c.episode.liked || c.liked) : Boolean(s.interaction && s.interaction.liked)
          },
          is_finished: Boolean(s.is_finished) || l,
          is_original: s.is_original ? 1 : 0,
          video_type: toNum(s.content_type, 1),
          duration: p
        };
      return __hgSyncPromise.resolve((u.cover_fallbacks && (y.cover_fallbacks = u.cover_fallbacks), Array.isArray(s.tag_links) && s.tag_links.length && (y.tag_links = s.tag_links.filter(function (t) {
        return t && t.name;
      }).map(function (t) {
        return {
          name: String(t.name),
          url: String(t.url || "")
        };
      })), s.video_url && /^https:\/\//i.test(String(s.video_url)) && (y.video_url = String(s.video_url)), s.video_url_hevc && /^https:\/\//i.test(String(s.video_url_hevc)) && (y.video_url_hevc = String(s.video_url_hevc)), s.created_at && (y.created_at = String(s.created_at)), y));
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  playback(t, e) {
    try {
      const o = getBase(e),
        n = toPosInt(t && t.id),
        a = clampInt(t && t.ep, 1, 1e5, 1);
      if (!n) throw new Error("无效的影片 ID");
      const r = __hgAwait(fetchJsonAsync(e, "/api/videos/" + n + "/play?ep=" + a + "&page_texts=0", {
        baseUrl: o
      }));
      if (!r || "object" != typeof r) throw new Error("未获取到播放地址");
      const i = "string" == typeof r.video_url && /^https:\/\//i.test(r.video_url.trim()) ? r.video_url.trim() : "",
        s = "string" == typeof r.video_url_hevc && /^https:\/\//i.test(r.video_url_hevc.trim()) ? r.video_url_hevc.trim() : "";
      if (!i && !s) throw new Error("当前剧集暂无可用播放流");
      const c = toPosInt(r.ep_num) || a,
        l = {
          id: toPosInt(r.id) || n,
          ep: c,
          ep_num: c,
          duration: Math.max(0, Math.floor(toNum(r.duration, 0))),
          title: String(r.page_h1 || r.title || "第" + c + "集").trim(),
          video_url: i || s,
          streams: {
            main: i || s
          }
        };
      return __hgSyncPromise.resolve((s && (l.video_url_hevc = s, l.streams.hevc = s), l));
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  related(t, e) {
    try {
      const o = getBase(e),
        n = toPosInt(t && t.id);
      if (!n) return __hgSyncPromise.resolve({
        items: []
      });
      const a = __hgAwait(fetchJsonAsync(e, "/api/videos/" + n + "/related", {
        baseUrl: o,
        noAuth: !0
      }));
      return __hgSyncPromise.resolve({
        items: normalizeVideoList(Array.isArray(a) ? a : Array.isArray(a && a.items) ? a.items : [], o)
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  comments(t, e) {
    try {
      const o = getBase(e),
        n = toPosInt(t && t.id),
        a = clampInt(t && t.ep, 1, 1e5, 1),
        r = clampInt(t && t.page, 1, 1e3, 1),
        i = clampInt(t && t.size, 1, 100, 20);
      if (!n) throw new Error("无效的影片 ID");
      const s = __hgAwait(fetchJsonAsync(e, "/api/videos/" + n + "/comments?page=" + r + "&size=" + i + "&sort=hot", {
          baseUrl: o
        })),
        c = Array.isArray(s && s.items) ? s.items.map(mapComment).filter(Boolean) : [];
      return __hgSyncPromise.resolve({
        ep: a,
        items: c,
        pagination: normalizePagination(s && s.pagination, r, i, c.length)
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  commentSend(t, e) {
    try {
      const o = getBase(e);
      if (!e || !e.auth || !e.auth.token) throw authError("请先登录");
      const n = toPosInt(t && t.id),
        a = clampInt(t && t.ep, 1, 1e5, 1),
        r = String(t && t.text || "").trim(),
        i = toPosInt(t && t.replyId);
      if (!n) throw appError("无效的影片 ID");
      if (!r) throw appError("请输入评论内容");
      if (Array.from(r).length > 300) throw appError("评论最多 300 字");
      const s = {
        text: r
      };
      return __hgSyncPromise.resolve((i && (s.reply_id = i), __hgAwait(fetchJsonAsync(e, "/api/videos/" + n + "/comments?ep=" + a, {
        baseUrl: o,
        method: "POST",
        body: s,
        userFacing: !0
      })), {
        ok: !0
      }));
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  login(t, e) {
    try {
      const o = getBase(e),
        n = t && t.fields || {},
        a = String(t && t.username || n.username || "").trim(),
        r = String(t && t.password || n.password || "");
      if (!a || !r) throw appError("请输入账号和密码");
      const i = __hgAwait(fetchJsonAsync(e, "/api/account/loginByPassword", {
          baseUrl: o,
          method: "POST",
          body: {
            username: a,
            password: r
          },
          noAuth: !0,
          userFacing: !0
        })),
        s = String(i && i.token || "").trim();
      if (!s) throw new Error("登录响应缺少凭据");
      let c = i;
      const l = Boolean(toPosInt(i && i.user && i.user.id || i && i.id)),
        u = Boolean(i && (i.interactions || i.user && i.user.interactions));
      if (!l || !u) {
        const t = __hgAwait(fetchJsonAsync(e, "/api/account/me", {
          baseUrl: o,
          token: s
        }).catch(function (t) {
          if (!l) throw t;
          return null;
        }));
        t && (c = t);
      }
      const h = normalizeUserSnapshot(c);
      return __hgSyncPromise.resolve((h.token = s, h));
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  register(t, e) {
    try {
      const o = getBase(e),
        n = t && t.fields || {},
        a = String(t && t.username || n.username || "").trim(),
        r = String(t && t.password || n.password || ""),
        i = String(n.confirm_password || t && t.confirm_password || r),
        s = String(t && t.email || n.email || "").trim();
      if (!a || !r) throw appError("请输入账号和密码");
      if (i !== r) throw appError("两次密码不一致");
      const c = {
        username: a,
        password: r,
        confirm_password: i
      };
      s && (c.email = s);
      const l = __hgAwait(fetchJsonAsync(e, "/api/account/registerByPassword", {
          baseUrl: o,
          method: "POST",
          body: c,
          noAuth: !0,
          userFacing: !0
        })),
        u = String(l && l.token || "").trim();
      if (!u) throw new Error("注册响应缺少凭据");
      let h = l;
      const m = Boolean(toPosInt(l && l.user && l.user.id || l && l.id)),
        d = Boolean(l && (l.interactions || l.user && l.user.interactions));
      if (!m || !d) {
        const t = __hgAwait(fetchJsonAsync(e, "/api/account/me", {
          baseUrl: o,
          token: u
        }).catch(function (t) {
          if (!m) throw t;
          return null;
        }));
        t && (h = t);
      }
      const p = normalizeUserSnapshot(h);
      return __hgSyncPromise.resolve((p.token = u, p));
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  logout(t, e) {
    try {
      const o = getBase(e);
      return __hgSyncPromise.resolve((e && e.auth && e.auth.token && __hgAwait(fetchJsonAsync(e, "/api/account/logout", {
        baseUrl: o,
        method: "POST"
      }).catch(function () {})), {
        ok: !0
      }));
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  me(t, e) {
    try {
      const o = getBase(e);
      if (!e || !e.auth || !e.auth.token) throw authError("请先登录");
      return __hgSyncPromise.resolve(normalizeUserSnapshot(__hgAwait(fetchJsonAsync(e, "/api/account/me", {
        baseUrl: o
      }))));
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  accountHistory(t, e) {
    try {
      const o = getBase(e);
      if (!e || !e.auth || !e.auth.token) throw authError("请先登录");
      const n = clampInt(t && t.page, 1, 1e3, 1),
        a = clampInt(t && t.size, 1, 100, 20),
        r = __hgAwait(fetchJsonAsync(e, "/api/account/history?page=" + n + "&size=" + a, {
          baseUrl: o
        })),
        i = Array.isArray(r && r.items) ? r.items : [],
        s = [];
      for (let t = 0; t < i.length; t++) {
        const e = i[t];
        if (!e || "object" != typeof e) continue;
        const o = toPosInt(e.id),
          n = toPosInt(e.video_id || e.video && e.video.id);
        o && n && s.push({
          id: o,
          video_id: n,
          target_type: "video",
          last_ep: Math.max(1, toNum(null != e.ep_num ? e.ep_num : e.last_ep, 1)),
          updated_at: String(e.updated_at || e.watched_at || e.created_at || "")
        });
      }
      return __hgSyncPromise.resolve({
        items: s,
        pagination: normalizePagination(r && r.pagination, n, a, s.length)
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  accountHistoryRecord(t, e) {
    try {
      const o = getBase(e);
      if (!e || !e.auth || !e.auth.token) throw authError("请先登录");
      const n = toPosInt(t && t.videoId),
        a = clampInt(t && t.ep, 1, 1e5, 1);
      if (!n) throw new Error("无效的影片 ID");
      return __hgSyncPromise.resolve((__hgAwait(fetchJsonAsync(e, "/api/videos/" + n + "/play?ep=" + a, {
        baseUrl: o,
        method: "POST"
      })), {
        ok: !0
      }));
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  accountHistoryDelete(t, e) {
    try {
      const o = getBase(e);
      if (!e || !e.auth || !e.auth.token) throw authError("请先登录");
      const n = Array.isArray(t && t.ids) ? t.ids.map(toPosInt).filter(Boolean) : [];
      if (!n.length) throw new Error("缺少要删除的历史记录 ID");
      const a = __hgAwait(fetchJsonAsync(e, "/api/account/history/batch-delete", {
        baseUrl: o,
        method: "POST",
        body: {
          ids: n
        },
        userFacing: !0
      }));
      if ((Array.isArray(a && a.failed_ids) ? a.failed_ids : []).length >= n.length) throw appError("历史记录删除失败，请稍后重试");
      return __hgSyncPromise.resolve({
        ok: !0
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  like(t, e) {
    try {
      const o = getBase(e);
      if (!e || !e.auth || !e.auth.token) throw authError("请先登录");
      const n = toPosInt(t && t.id),
        a = toPosInt(t && t.ep),
        r = Boolean(t && t.on);
      if (!n) throw new Error("无效的影片 ID");
      const i = a > 0 ? "/api/videos/" + n + "/episodes/" + a + "/like" : "/api/videos/" + n + "/like";
      return __hgSyncPromise.resolve((__hgAwait(fetchJsonAsync(e, i, {
        baseUrl: o,
        method: r ? "POST" : "DELETE",
        userFacing: !0
      })), {
        ok: !0
      }));
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  collect(t, e) {
    try {
      const o = getBase(e);
      if (!e || !e.auth || !e.auth.token) throw authError("请先登录");
      const n = toPosInt(t && t.id),
        a = Boolean(t && t.on);
      if (!n) throw new Error("无效的影片 ID");
      return __hgSyncPromise.resolve((__hgAwait(fetchJsonAsync(e, "/api/videos/" + n + "/collect", {
        baseUrl: o,
        method: a ? "POST" : "DELETE",
        userFacing: !0
      })), {
        ok: !0
      }));
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  discoverMirrors(t, e) {
    try {
      const o = getBase(e),
        n = [],
        a = [];
      let r = "";
      const i = [fetchJsonAsync(e, "/api/homeward", {
        baseUrl: o,
        noAuth: !0,
        timeoutMs: 6e3
      }).then(function (t) {
        return {
          kind: "homeward",
          data: t
        };
      }).catch(function (t) {
        return n.push("homeward: " + (t && t.message ? t.message : "failed")), null;
      }), fetchJsonAsync(e, "/api/site/play-panel", {
        baseUrl: o,
        noAuth: !0,
        timeoutMs: 6e3
      }).then(function (t) {
        return {
          kind: "panel",
          data: t
        };
      }).catch(function (t) {
        return n.push("play-panel: " + (t && t.message ? t.message : "failed")), null;
      })];
      for (let t = 0; t < PUBLISH_URLS.length; t++) {
        const o = PUBLISH_URLS[t];
        i.push(e.fetchAsync({
          url: o,
          method: "GET",
          headers: buildHeaders(e, {
            accept: "application/javascript, text/javascript, */*",
            noAuth: !0
          }),
          timeoutMs: 6e3
        }).then(function (t) {
          if (!t.ok || !t.text) throw new Error("HTTP " + t.status);
          return {
            kind: "publish",
            url: o,
            text: t.text
          };
        }).catch(function (t) {
          return n.push("publish: " + (t && t.message ? t.message : "failed")), null;
        }));
      }
      const s = __hgAwait(Promise.all(i)),
        c = [],
        l = [];
      for (let t = 0; t < s.length; t++) {
        const e = s[t];
        if (e) if ("homeward" === e.kind && e.data) {
          r || (r = o + "/api/homeward");
          const t = Array.isArray(e.data.domestic) ? e.data.domestic : [];
          for (let e = 0; e < t.length; e++) t[e] && t[e].url && c.push({
            url: t[e].url,
            name: String(t[e].label || "备用线路")
          });
          const n = Array.isArray(e.data.lines) ? e.data.lines : [];
          for (let t = 0; t < n.length; t++) {
            const e = n[t];
            e && e.url && (1 === e.line_type || 2 === e.line_type) && c.push({
              url: e.url,
              name: 1 === e.line_type ? "主站" : "备用线路"
            });
          }
        } else if ("panel" === e.kind && e.data) {
          r || (r = o + "/api/site/play-panel"), e.data.main && e.data.main.url && c.push({
            url: e.data.main.url,
            name: String(e.data.main.label || "主站")
          });
          const t = Array.isArray(e.data.lines) ? e.data.lines : [];
          for (let e = 0; e < t.length; e++) t[e] && t[e].url && c.push({
            url: t[e].url,
            name: String(t[e].label || "备用线路")
          });
        } else if ("publish" === e.kind && e.text) {
          r || (r = e.url);
          const t = extractPublishMirrors(e.text);
          for (let e = 0; e < t.length; e++) l.push(t[e]);
        }
      }
      const u = [{
          url: DEFAULT_BASE,
          name: "主站"
        }].concat(c, l),
        h = Object.create(null);
      for (let t = 0; t < u.length && a.length < 20; t++) {
        let e = parseOrigin(u[t].url);
        if (!e) continue;
        "www.languodrama.com" === hostOfOrigin(e) && (e = DEFAULT_BASE);
        const o = hostOfOrigin(e);
        !o || NON_SITE_HOSTS[o] || /(?:gwvoos\.com|tjyyjk\.cn)$/i.test(o) || h[e] || (h[e] = !0, a.push({
          url: e,
          name: u[t].name || o
        }));
      }
      return __hgSyncPromise.resolve({
        items: a,
        source: r || DEFAULT_BASE,
        errors: n
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  probeLine(t, e) {
    try {
      const o = cleanBase(t && t.baseUrl || getBase(e)),
        n = e && e.info && e.info.limits && e.info.limits.timeoutMs || 6e3,
        a = __hgAwait(fetchJsonAsync(e, "/api/videos?page=1&size=1&sort=new", {
          baseUrl: o,
          noAuth: !0,
          timeoutMs: Math.min(n, 5e3)
        }));
      if (0 === normalizeVideoList(a && a.items, o).length) throw new Error("线路视频列表为空");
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