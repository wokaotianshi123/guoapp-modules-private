(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "douyin";
var __hgInfo = {
  "name": "抖阴",
  "origins": [
    "https://douyin.net",
    "https://odwpx1vt.32duzx8p.com"
  ],
  "mediaOrigins": [
    "https://slpc.mingjt.com"
  ],
  "publishOrigins": [],
  "baseUrl": "https://douyin.net",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "direct"
};
var __hgChannels = [
  {
    "id": "recommend",
    "label": "推荐"
  },
  {
    "id": "latest",
    "label": "最新"
  },
  {
    "id": "巨乳",
    "label": "巨乳"
  },
  {
    "id": "嫩妹",
    "label": "嫩妹"
  },
  {
    "id": "人妻",
    "label": "人妻"
  },
  {
    "id": "吃瓜",
    "label": "吃瓜"
  },
  {
    "id": "反差",
    "label": "反差"
  },
  {
    "id": "网红",
    "label": "网红"
  },
  {
    "id": "抖音风",
    "label": "抖音风"
  },
  {
    "id": "COS",
    "label": "COS"
  },
  {
    "id": "综艺",
    "label": "综艺"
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
var HOSTS = ["https://odwpx1vt.32duzx8p.com", "https://douyin.net"],
  BASE = HOSTS[0],
  HOST_FAIL = {};
function pickHost() {
  for (var e = Date.now(), t = 0; t < HOSTS.length; t++) {
    var r = HOSTS[t],
      a = HOST_FAIL[r];
    if (!a || e - a > 3e5) return r;
  }
  return HOSTS[0];
}
function rotateHost(e) {
  HOST_FAIL[e] = Date.now();
  for (var t = 0; t < HOSTS.length; t++) {
    var r = HOSTS[t];
    if (r !== e) {
      var a = HOST_FAIL[r];
      if (!a || Date.now() - a > 3e5) return r;
    }
  }
  return HOSTS[0];
}
var SECRET_FALLBACK = "x3t8rvtaescfe38s",
  VERSION_FALLBACK = "1.0.0",
  UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1";
function clipTitleStr(e, t) {
  var r = String(e ?? "").replace(/\s+/g, " ").trim();
  return r ? r.length <= t ? r : r.slice(0, t).replace(/[\s，,、。.！!？?|\-—]+$/, "") + "…" : "";
}
function stripTagsStr(e) {
  return String(e ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
function parseCountW(e) {
  var t = String(e ?? "").trim().toLowerCase();
  if (!t) return 0;
  var r = /([\d.]+)\s*([wk]?)/.exec(t);
  if (!r) return 0;
  var a = parseFloat(r[1]);
  return isFinite(a) ? ("w" === r[2] ? a *= 1e4 : "k" === r[2] && (a *= 1e3), Math.round(a)) : 0;
}
var CHANNELS = [{
    id: "scandal_all",
    label: "黑料",
    icon: "award",
    kind: "scandal",
    cat: ""
  }, {
    id: "scandal_19",
    label: "最新黑料",
    icon: "award",
    kind: "scandal",
    cat: "19"
  }, {
    id: "scandal_41",
    label: "调教虐爱",
    icon: "award",
    kind: "scandal",
    cat: "41"
  }, {
    id: "scandal_59",
    label: "制服诱惑",
    icon: "award",
    kind: "scandal",
    cat: "59"
  }, {
    id: "scandal_99",
    label: "吃瓜热点",
    icon: "award",
    kind: "scandal",
    cat: "99"
  }, {
    id: "scandal_43",
    label: "网红黑料",
    icon: "award",
    kind: "scandal",
    cat: "43"
  }, {
    id: "scandal_38",
    label: "淫妻女友",
    icon: "award",
    kind: "scandal",
    cat: "38"
  }, {
    id: "scandal_70",
    label: "高颜女神",
    icon: "award",
    kind: "scandal",
    cat: "70"
  }, {
    id: "scandal_63",
    label: "人渣曝光",
    icon: "award",
    kind: "scandal",
    cat: "63"
  }, {
    id: "scandal_21",
    label: "反差母狗",
    icon: "award",
    kind: "scandal",
    cat: "21"
  }, {
    id: "scandal_28",
    label: "萝莉纯爱",
    icon: "award",
    kind: "scandal",
    cat: "28"
  }, {
    id: "scandal_24",
    label: "绿友换妻",
    icon: "award",
    kind: "scandal",
    cat: "24"
  }, {
    id: "scandal_39",
    label: "户外露出",
    icon: "award",
    kind: "scandal",
    cat: "39"
  }, {
    id: "scandal_60",
    label: "诱惑模特",
    icon: "award",
    kind: "scandal",
    cat: "60"
  }, {
    id: "scandal_31",
    label: "骚男骚女",
    icon: "award",
    kind: "scandal",
    cat: "31"
  }, {
    id: "scandal_76",
    label: "明星黑料",
    icon: "award",
    kind: "scandal",
    cat: "76"
  }, {
    id: "scandal_100",
    label: "多人派对",
    icon: "award",
    kind: "scandal",
    cat: "100"
  }, {
    id: "scandal_62",
    label: "Cosplay",
    icon: "award",
    kind: "scandal",
    cat: "62"
  }, {
    id: "scandal_77",
    label: "学生校园",
    icon: "award",
    kind: "scandal",
    cat: "77"
  }, {
    id: "scandal_61",
    label: "异国风情",
    icon: "award",
    kind: "scandal",
    cat: "61"
  }, {
    id: "scandal_95",
    label: "女同",
    icon: "award",
    kind: "scandal",
    cat: "95"
  }, {
    id: "scandal_89",
    label: "名人艳照",
    icon: "award",
    kind: "scandal",
    cat: "89"
  }, {
    id: "scandal_91",
    label: "写真",
    icon: "award",
    kind: "scandal",
    cat: "91"
  }, {
    id: "scandal_57",
    label: "经验交流",
    icon: "award",
    kind: "scandal",
    cat: "57"
  }, {
    id: "scandal_40",
    label: "偷怕抄底",
    icon: "award",
    kind: "scandal",
    cat: "40"
  }, {
    id: "scandal_80",
    label: "强奸",
    icon: "award",
    kind: "scandal",
    cat: "80"
  }, {
    id: "recommend",
    label: "推荐",
    icon: "star",
    kind: "recommend"
  }, {
    id: "latest",
    label: "最新",
    icon: "clock",
    kind: "selected",
    cate: ""
  }, {
    id: "巨乳",
    label: "巨乳",
    icon: "flame",
    kind: "selected",
    cate: "cat_id_9"
  }, {
    id: "嫩妹",
    label: "嫩妹",
    icon: "spark",
    kind: "selected",
    cate: "cat_id_22"
  }, {
    id: "人妻",
    label: "人妻",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_833,879,889"
  }, {
    id: "吃瓜",
    label: "吃瓜",
    icon: "award",
    kind: "selected",
    cate: "cat_id_19"
  }, {
    id: "反差",
    label: "反差",
    icon: "flame",
    kind: "selected",
    cate: "tag_id_843"
  }, {
    id: "网红",
    label: "网红",
    icon: "star",
    kind: "selected",
    cate: "cat_id_21"
  }, {
    id: "抖音风",
    label: "抖音风",
    icon: "film",
    kind: "selected",
    cate: "cat_id_12"
  }, {
    id: "COS",
    label: "COS",
    icon: "spark",
    kind: "selected",
    cate: "cat_id_20"
  }, {
    id: "综艺",
    label: "综艺",
    icon: "trophy",
    kind: "selected",
    cate: "cat_id_24"
  }, {
    id: "cat_id_16",
    label: "内射",
    icon: "layers",
    kind: "selected",
    cate: "cat_id_16"
  }, {
    id: "cat_id_17",
    label: "姐弟",
    icon: "layers",
    kind: "selected",
    cate: "cat_id_17"
  }, {
    id: "cat_id_23",
    label: "学生",
    icon: "layers",
    kind: "selected",
    cate: "cat_id_23"
  }, {
    id: "cat_id_7",
    label: "私拍写真",
    icon: "layers",
    kind: "selected",
    cate: "cat_id_7"
  }, {
    id: "tag_id_100",
    label: "姐姐",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_100"
  }, {
    id: "tag_id_101",
    label: "母子",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_101"
  }, {
    id: "tag_id_13",
    label: "姐弟2",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_13"
  }, {
    id: "tag_id_17",
    label: "抖音剧情",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_17"
  }, {
    id: "tag_id_25",
    label: "网红初恋",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_25"
  }, {
    id: "tag_id_30",
    label: "网红初恋2",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_30"
  }, {
    id: "tag_id_33",
    label: "鹤本",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_33"
  }, {
    id: "tag_id_38",
    label: "主播走光",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_38"
  }, {
    id: "tag_id_4",
    label: "写真",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_4"
  }, {
    id: "tag_id_55",
    label: "户外露出",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_55"
  }, {
    id: "tag_id_57",
    label: "JK自慰",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_57"
  }, {
    id: "tag_id_68",
    label: "酒店制服",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_68"
  }, {
    id: "tag_id_74",
    label: "绿帽剧情",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_74"
  }, {
    id: "tag_id_99",
    label: "兄妹2",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_99"
  }, {
    id: "tag_id_54",
    label: "反差校园",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_54"
  }, {
    id: "tag_id_56",
    label: "兄妹",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_56"
  }, {
    id: "tag_id_106",
    label: "官场瓜",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_106"
  }, {
    id: "tag_id_61",
    label: "校园黑料",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_61"
  }, {
    id: "tag_id_66",
    label: "JK抄底",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_66"
  }, {
    id: "tag_id_102",
    label: "白虎",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_102"
  }, {
    id: "tag_id_5",
    label: "PMV绿帽",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_5"
  }, {
    id: "tag_id_51",
    label: "护士",
    icon: "layers",
    kind: "selected",
    cate: "tag_id_51"
  }],
  Kit = function () {
    var e = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    var t = [1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221, 3624381080, 310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580, 3835390401, 4022224774, 264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986, 2554220882, 2821834349, 2952996808, 3210313671, 3336571891, 3584528711, 113926993, 338241895, 666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051, 2177026350, 2456956037, 2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344, 430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779, 1955562222, 2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298];
    function r(e, t) {
      return (e >>> t | e << 32 - t) >>> 0;
    }
    function a(e) {
      var a = [1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225],
        n = e.slice(0),
        i = 8 * e.length;
      for (n.push(128); n.length % 64 != 56;) n.push(0);
      var o = Math.floor(i / 4294967296),
        c = i >>> 0;
      n.push(o >>> 24 & 255, o >>> 16 & 255, o >>> 8 & 255, 255 & o), n.push(c >>> 24 & 255, c >>> 16 & 255, c >>> 8 & 255, 255 & c);
      for (var s = new Array(64), l = 0; l < n.length; l += 64) {
        for (var d = 0; d < 16; d++) s[d] = n[l + 4 * d] << 24 | n[l + 4 * d + 1] << 16 | n[l + 4 * d + 2] << 8 | n[l + 4 * d + 3];
        for (var u = 16; u < 64; u++) {
          var f = r(s[u - 15], 7) ^ r(s[u - 15], 18) ^ s[u - 15] >>> 3,
            g = r(s[u - 2], 17) ^ r(s[u - 2], 19) ^ s[u - 2] >>> 10;
          s[u] = s[u - 16] + f + s[u - 7] + g | 0;
        }
        for (var h = a[0], p = a[1], v = a[2], _ = a[3], m = a[4], S = a[5], E = a[6], y = a[7], k = 0; k < 64; k++) {
          var A = y + (r(m, 6) ^ r(m, 11) ^ r(m, 25)) + (m & S ^ ~m & E) + t[k] + s[k] | 0,
            w = h & p ^ h & v ^ p & v;
          y = E, E = S, S = m, m = _ + A | 0, _ = v, v = p, p = h, h = A + ((r(h, 2) ^ r(h, 13) ^ r(h, 22)) + w | 0) | 0;
        }
        a[0] = a[0] + h | 0, a[1] = a[1] + p | 0, a[2] = a[2] + v | 0, a[3] = a[3] + _ | 0, a[4] = a[4] + m | 0, a[5] = a[5] + S | 0, a[6] = a[6] + E | 0, a[7] = a[7] + y | 0;
      }
      for (var b = [], I = 0; I < 8; I++) b.push(a[I] >>> 24 & 255, a[I] >>> 16 & 255, a[I] >>> 8 & 255, 255 & a[I]);
      return b;
    }
    for (var n = [99, 124, 119, 123, 242, 107, 111, 197, 48, 1, 103, 43, 254, 215, 171, 118, 202, 130, 201, 125, 250, 89, 71, 240, 173, 212, 162, 175, 156, 164, 114, 192, 183, 253, 147, 38, 54, 63, 247, 204, 52, 165, 229, 241, 113, 216, 49, 21, 4, 199, 35, 195, 24, 150, 5, 154, 7, 18, 128, 226, 235, 39, 178, 117, 9, 131, 44, 26, 27, 110, 90, 160, 82, 59, 214, 179, 41, 227, 47, 132, 83, 209, 0, 237, 32, 252, 177, 91, 106, 203, 190, 57, 74, 76, 88, 207, 208, 239, 170, 251, 67, 77, 51, 133, 69, 249, 2, 127, 80, 60, 159, 168, 81, 163, 64, 143, 146, 157, 56, 245, 188, 182, 218, 33, 16, 255, 243, 210, 205, 12, 19, 236, 95, 151, 68, 23, 196, 167, 126, 61, 100, 93, 25, 115, 96, 129, 79, 220, 34, 42, 144, 136, 70, 238, 184, 20, 222, 94, 11, 219, 224, 50, 58, 10, 73, 6, 36, 92, 194, 211, 172, 98, 145, 149, 228, 121, 231, 200, 55, 109, 141, 213, 78, 169, 108, 86, 244, 234, 101, 122,
     174, 8, 186, 120, 37, 46, 28, 166, 180, 198, 232, 221, 116, 31, 75, 189, 139, 138, 112, 62, 181, 102, 72, 3, 246, 14, 97, 53, 87, 185, 134, 193, 29, 158, 225, 248, 152, 17, 105, 217, 142, 148, 155, 30, 135, 233, 206, 85, 40, 223, 140, 161, 137, 13, 191, 230, 66, 104, 65, 153, 45, 15, 176, 84, 187, 22], i = new Array(256), o = 0; o < 256; o++) i[n[o]] = o;
    function c(e) {
      return 255 & (e << 1 ^ (128 & e ? 27 : 0));
    }
    function s(e, t) {
      for (var r = 0; t;) 1 & t && (r ^= e), e = c(e), t >>= 1;
      return r;
    }
    function l(e) {
      for (var t = e.length / 4, r = t + 6, a = [], i = 0; i < t; i++) a.push([e[4 * i], e[4 * i + 1], e[4 * i + 2], e[4 * i + 3]]);
      for (var o = 1, s = t; s < 4 * (r + 1); s++) {
        var l = a[s - 1].slice(0);
        s % t === 0 ? (l = [n[l[1]] ^ o, n[l[2]], n[l[3]], n[l[0]]], o = c(o)) : t > 6 && s % t === 4 && (l = [n[l[0]], n[l[1]], n[l[2]], n[l[3]]]);
        var d = a[s - t];
        a.push([d[0] ^ l[0], d[1] ^ l[1], d[2] ^ l[2], d[3] ^ l[3]]);
      }
      return {
        w: a,
        rounds: r
      };
    }
    function d(e, t, r) {
      for (var a = 0; a < 4; a++) {
        var n = t[4 * r + a];
        e[4 * a] ^= n[0], e[4 * a + 1] ^= n[1], e[4 * a + 2] ^= n[2], e[4 * a + 3] ^= n[3];
      }
    }
    function u(e, t) {
      for (var r = 0; r < 16; r++) e[r] = t[e[r]];
    }
    function f(e) {
      var t = e.slice(0);
      e[1] = t[5], e[5] = t[9], e[9] = t[13], e[13] = t[1], e[2] = t[10], e[6] = t[14], e[10] = t[2], e[14] = t[6], e[3] = t[15], e[7] = t[3], e[11] = t[7], e[15] = t[11];
    }
    function g(e) {
      var t = e.slice(0);
      e[1] = t[13], e[5] = t[1], e[9] = t[5], e[13] = t[9], e[2] = t[10], e[6] = t[14], e[10] = t[2], e[14] = t[6], e[3] = t[7], e[7] = t[11], e[11] = t[15], e[15] = t[3];
    }
    function h(e) {
      for (var t = 0; t < 4; t++) {
        var r = e[4 * t],
          a = e[4 * t + 1],
          n = e[4 * t + 2],
          i = e[4 * t + 3];
        e[4 * t] = s(r, 2) ^ s(a, 3) ^ n ^ i, e[4 * t + 1] = r ^ s(a, 2) ^ s(n, 3) ^ i, e[4 * t + 2] = r ^ a ^ s(n, 2) ^ s(i, 3), e[4 * t + 3] = s(r, 3) ^ a ^ n ^ s(i, 2);
      }
    }
    function p(e) {
      for (var t = 0; t < 4; t++) {
        var r = e[4 * t],
          a = e[4 * t + 1],
          n = e[4 * t + 2],
          i = e[4 * t + 3];
        e[4 * t] = s(r, 14) ^ s(a, 11) ^ s(n, 13) ^ s(i, 9), e[4 * t + 1] = s(r, 9) ^ s(a, 14) ^ s(n, 11) ^ s(i, 13), e[4 * t + 2] = s(r, 13) ^ s(a, 9) ^ s(n, 14) ^ s(i, 11), e[4 * t + 3] = s(r, 11) ^ s(a, 13) ^ s(n, 9) ^ s(i, 14);
      }
    }
    function v(e, t) {
      var r = t.slice(0);
      d(r, e.w, 0);
      for (var a = 1; a < e.rounds; a++) u(r, n), f(r), h(r), d(r, e.w, a);
      return u(r, n), f(r), d(r, e.w, e.rounds), r;
    }
    function _(e, t) {
      var r = t.slice(0);
      d(r, e.w, e.rounds);
      for (var a = e.rounds - 1; a >= 1; a--) g(r), u(r, i), d(r, e.w, a), p(r);
      return g(r), u(r, i), d(r, e.w, 0), r;
    }
    var m = null;
    function S(e) {
      for (var t = 0, r = 0; r < e.length; r++) e[r] > t && (t = e[r]);
      for (var a = new Array(t + 1), n = 0; n <= t; n++) a[n] = 0;
      for (var i = 0; i < e.length; i++) e[i] && a[e[i]]++;
      for (var o = new Array(t + 1), c = 0; c <= t; c++) o[c] = 0;
      for (var s = 0, l = 1; l <= t; l++) s = s + a[l - 1] << 1, o[l] = s;
      for (var d = {}, u = 0; u < e.length; u++) e[u] && (d[e[u] + ":" + o[e[u]]] = u, o[e[u]]++);
      return {
        map: d,
        maxBits: t
      };
    }
    var E = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258],
      y = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0],
      k = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577],
      A = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    return {
      utf8Encode: function (e) {
        for (var t = [], r = 0; r < e.length; r++) {
          var a = e.charCodeAt(r);
          if (a < 128) t.push(a);else if (a < 2048) t.push(192 | a >> 6, 128 | 63 & a);else if (a >= 55296 && a <= 56319 && r + 1 < e.length) {
            var n = 65536 + (a - 55296 << 10) + (e.charCodeAt(++r) - 56320);
            t.push(240 | n >> 18, 128 | n >> 12 & 63, 128 | n >> 6 & 63, 128 | 63 & n);
          } else t.push(224 | a >> 12, 128 | a >> 6 & 63, 128 | 63 & a);
        }
        return t;
      },
      utf8Decode: function (e) {
        for (var t = "", r = 0; r < e.length;) {
          var a = e[r++];
          if (a < 128) t += String.fromCharCode(a);else if (a < 224) t += String.fromCharCode((31 & a) << 6 | 63 & e[r++]);else if (a < 240) t += String.fromCharCode((15 & a) << 12 | (63 & e[r++]) << 6 | 63 & e[r++]);else {
            var n = (7 & a) << 18 | (63 & e[r++]) << 12 | (63 & e[r++]) << 6 | 63 & e[r++];
            n -= 65536, t += String.fromCharCode(55296 + (n >> 10), 56320 + (1023 & n));
          }
        }
        return t;
      },
      b64Encode: function (t) {
        for (var r = "", a = 0; a < t.length; a += 3) {
          var n = t[a],
            i = a + 1 < t.length ? t[a + 1] : 0,
            o = a + 2 < t.length ? t[a + 2] : 0;
          r += e[n >> 2] + e[(3 & n) << 4 | i >> 4], r += a + 1 < t.length ? e[(15 & i) << 2 | o >> 6] : "=", r += a + 2 < t.length ? e[63 & o] : "=";
        }
        return r;
      },
      b64Decode: function (t) {
        for (var r = String(t || "").replace(/[^A-Za-z0-9+/]/g, ""), a = [], n = 0; n < r.length; n += 4) {
          var i = e.indexOf(r.charAt(n)),
            o = e.indexOf(r.charAt(n + 1)),
            c = n + 2 < r.length ? e.indexOf(r.charAt(n + 2)) : -1,
            s = n + 3 < r.length ? e.indexOf(r.charAt(n + 3)) : -1;
          if (i < 0 || o < 0) break;
          a.push(i << 2 | o >> 4), c >= 0 && a.push((15 & o) << 4 | c >> 2), s >= 0 && a.push((3 & c) << 6 | s);
        }
        return a;
      },
      sha256: a,
      hmacSha256: function (e, t) {
        var r = e.slice(0);
        for (r.length > 64 && (r = a(r)); r.length < 64;) r.push(0);
        for (var n = [], i = [], o = 0; o < 64; o++) n.push(54 ^ r[o]), i.push(92 ^ r[o]);
        return a(i.concat(a(n.concat(t))));
      },
      aesCbcEncrypt: function (e, t, r) {
        for (var a = l(e), n = 16 - r.length % 16, i = r.slice(0), o = 0; o < n; o++) i.push(n);
        for (var c = [], s = t.slice(0), d = 0; d < i.length; d += 16) {
          for (var u = i.slice(d, d + 16), f = 0; f < 16; f++) u[f] ^= s[f];
          for (var g = v(a, u), h = 0; h < 16; h++) c.push(g[h]);
          s = g;
        }
        return c;
      },
      aesCbcDecrypt: function (e, t, r) {
        for (var a = l(e), n = [], i = t.slice(0), o = 0; o + 16 <= r.length; o += 16) {
          for (var c = r.slice(o, o + 16), s = _(a, c), d = 0; d < 16; d++) n.push(s[d] ^ i[d]);
          i = c;
        }
        var u = n[n.length - 1];
        return u > 0 && u <= 16 && (n = n.slice(0, n.length - u)), n;
      },
      gzipCompress: function (e) {
        var t = [31, 139, 8, 0, 0, 0, 0, 0, 0, 3];
        t = t.concat(function (e) {
          for (var t = [], r = 0;;) {
            var a = e.slice(r, r + 65535),
              n = r + 65535 >= e.length ? 1 : 0;
            t.push(n);
            var i = a.length;
            t.push(255 & i, i >> 8 & 255);
            var o = 65535 & ~i;
            t.push(255 & o, o >> 8 & 255);
            for (var c = 0; c < a.length; c++) t.push(a[c]);
            if ((r += 65535) >= e.length) break;
          }
          return t;
        }(e));
        var r = function (e) {
          if (!m) {
            m = [];
            for (var t = 0; t < 256; t++) {
              for (var r = t, a = 0; a < 8; a++) r = 1 & r ? 3988292384 ^ r >>> 1 : r >>> 1;
              m[t] = r >>> 0;
            }
          }
          for (var n = 4294967295, i = 0; i < e.length; i++) n = n >>> 8 ^ m[255 & (n ^ e[i])];
          return (4294967295 ^ n) >>> 0;
        }(e);
        t.push(255 & r, r >>> 8 & 255, r >>> 16 & 255, r >>> 24 & 255);
        var a = e.length >>> 0;
        return t.push(255 & a, a >>> 8 & 255, a >>> 16 & 255, a >>> 24 & 255), t;
      },
      inflate: function (e) {
        var t = e,
          r = 0;
        if (31 === t[0] && 139 === t[1]) {
          var a = t[3];
          if (r = 10, 4 & a && (r += 2 + (t[r] | t[r + 1] << 8)), 8 & a) {
            for (; 0 !== t[r];) r++;
            r++;
          }
          if (16 & a) {
            for (; 0 !== t[r];) r++;
            r++;
          }
          2 & a && (r += 2);
        } else 120 === t[0] && (r = 2, 4 & t[1] && (r += 4));
        return function (e) {
          var t = 0,
            r = 0,
            a = 0,
            n = [];
          function i(n) {
            for (; a < n;) r |= (e[t++] || 0) << a, a += 8;
            var i = r & (1 << n) - 1;
            return r >>>= n, a -= n, i;
          }
          function o(e) {
            for (var t = 0, r = 1; r <= e.maxBits; r++) {
              t = t << 1 | i(1);
              var a = e.map[r + ":" + t];
              if (void 0 !== a) return a;
            }
            throw new Error("inflate: bad code");
          }
          var c = null,
            s = null;
          function l() {
            if (!c) {
              for (var e = [], t = 0; t < 288; t++) e.push(t < 144 ? 8 : t < 256 ? 9 : t < 280 ? 7 : 8);
              c = S(e);
              for (var r = [], a = 0; a < 30; a++) r.push(5);
              s = S(r);
            }
          }
          for (var d = 0; !d;) {
            d = i(1);
            var u = i(2);
            if (0 === u) {
              r = 0, a = 0;
              var f = e[t] | e[t + 1] << 8;
              t += 4;
              for (var g = 0; g < f; g++) n.push(e[t++]);
            } else {
              var h, p;
              if (1 === u) l(), h = c, p = s;else {
                if (2 !== u) throw new Error("inflate: bad block");
                for (var v = i(5) + 257, _ = i(5) + 1, m = i(4) + 4, w = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15], b = new Array(19), I = 0; I < 19; I++) b[I] = 0;
                for (var C = 0; C < m; C++) b[w[C]] = i(3);
                for (var O = S(b), N = []; N.length < v + _;) {
                  var P = o(O);
                  if (P < 16) N.push(P);else if (16 === P) for (var T = i(2) + 3, H = N[N.length - 1], D = 0; D < T; D++) N.push(H);else if (17 === P) for (var K = i(3) + 3, L = 0; L < K; L++) N.push(0);else for (var R = i(7) + 11, x = 0; x < R; x++) N.push(0);
                }
                h = S(N.slice(0, v)), p = S(N.slice(v));
              }
              for (;;) {
                var U = o(h);
                if (U < 256) n.push(U);else {
                  if (256 === U) break;
                  for (var z = U - 257, B = E[z] + i(y[z]), M = o(p), G = k[M] + i(A[M]), F = 0; F < B; F++) n.push(n[n.length - G]);
                }
              }
            }
          }
          return n;
        }(t.slice(r));
      },
      bytesToStr: function (e) {
        for (var t = "", r = 0; r < e.length; r++) t += String.fromCharCode(e[r]);
        return t;
      },
      strToBytes: function (e) {
        for (var t = [], r = 0; r < e.length; r++) t.push(255 & e.charCodeAt(r));
        return t;
      }
    };
  }();
function toInt(e, t) {
  var r = parseInt(e, 10);
  return isNaN(r) ? void 0 === t ? 0 : t : r;
}
function clip(e, t) {
  return (e = String(e ?? "").replace(/\s+/g, " ").trim()).length > t ? e.slice(0, t) + "…" : e;
}
function stripTags(e) {
  return String(e ?? "").replace(/<[^>]*>/g, "").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}
function metricNum(e) {
  var t = String(e ?? "").replace(/[,\s]/g, "").trim();
  if (!t) return 0;
  var r = /^([\d.]+)([kKwW万]|亿)?$/.exec(t);
  if (!r) return toInt(t, 0);
  var a = parseFloat(r[1]);
  if (isNaN(a)) return 0;
  var n = r[2] || "";
  return "亿" === n ? Math.round(1e8 * a) : "w" === n || "W" === n || "万" === n ? Math.round(1e4 * a) : "k" === n || "K" === n ? Math.round(1e3 * a) : Math.round(a);
}
function durSec(e) {
  if ("number" == typeof e) return e;
  var t = String(e || "").trim();
  if (!t) return 0;
  for (var r = t.split(":"), a = 0, n = 0; n < r.length; n++) a = 60 * a + (toInt(r[n], 0) || 0);
  return a;
}
function randHex(e) {
  for (var t = "", r = 0; r < e; r++) t += "0123456789abcdef".charAt(Math.floor(16 * Math.random()));
  return t;
}
function newRequestId() {
  var e = randHex(32);
  return e.slice(0, 8) + "-" + e.slice(8, 12) + "-4" + e.slice(13, 16) + "-a" + e.slice(17, 20) + "-" + e.slice(20, 32);
}
function deviceId() {
  var e = "";
  try {
    e = String(storeGet("dev") || "");
  } catch (e) {}
  if (!e) {
    e = newRequestId();
    try {
      storeSet("dev", e);
    } catch (e) {}
  }
  return e;
}
function deriveKey(e, t) {
  for (var r = String(e).replace(/-/g, ""), a = [], n = 0; n + 1 < r.length; n += 2) a.push(parseInt(r.substr(n, 2), 16));
  return Kit.hmacSha256(Kit.utf8Encode(t || SECRET_FALLBACK), a);
}
var KEY_INFO = null,
  DISCOVER_DEAD = !1;
function fetchText(e, t) {
  var r = host.fetch({
    url: e,
    method: "GET",
    timeoutMs: t || 15e3,
    headers: {
      Accept: "text/html,application/javascript,*/*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9",
      "User-Agent": UA,
      Referer: BASE + "/"
    }
  });
  if (!r || !0 !== r.ok) throw new Error("拉取失败 HTTP " + (r && r.status ? r.status : 0));
  var a = String(r.text || "");
  return 31 === a.charCodeAt(0) && 139 === a.charCodeAt(1) && (a = Kit.utf8Decode(Kit.inflate(Kit.strToBytes(a)))), a;
}
function readKeyCache() {
  if (KEY_INFO) return KEY_INFO;
  try {
    var e = String(storeGet("sk") || "").split("|");
    if (e.length >= 2 && /^[a-z0-9]{16}$/.test(e[0]) && /^\d+\.\d+\.\d+$/.test(e[1])) return KEY_INFO = {
      secret: e[0],
      version: e[1],
      from: "cache"
    };
  } catch (e) {}
  return null;
}
function discoverKey() {
  return KEY_INFO = {
    secret: SECRET_FALLBACK,
    version: VERSION_FALLBACK,
    from: "builtin"
  };
}
function forgetKey() {
  KEY_INFO = null, DISCOVER_DEAD = !1;
  try {
    storeSet("sk", "");
  } catch (e) {}
}
function apiOnce(e, t, r, a) {
  for (var n = newRequestId(), i = deriveKey(n, a.secret), o = [], c = 0; c < 16; c++) o.push(Math.floor(256 * Math.random()));
  for (var s = {
      data: t || {},
      token: "",
      deviceId: deviceId()
    }, l = Kit.gzipCompress(Kit.utf8Encode(JSON.stringify(s))), d = Kit.aesCbcEncrypt(i, o, l), u = Kit.b64Encode(o.concat(d)), f = {
      "Content-Type": "application/json",
      Accept: "application/json",
      time: String(Date.now()).slice(0, 11),
      version: a.version || VERSION_FALLBACK,
      deviceType: "web",
      requestId: n,
      language: "zh-cn",
      Origin: BASE,
      Referer: BASE + "/",
      "User-Agent": UA
    }, g = null, h = null, p = [{
      url: BASE + "/api/" + e,
      method: "POST",
      headers: f,
      body: u,
      timeoutMs: r || 15e3
    }, {
      url: BASE + "/api/" + e,
      method: "POST",
      headers: f,
      data: u,
      timeoutMs: r || 15e3
    }], v = 0; v < p.length; v++) try {
    if ((g = host.fetch(p[v])) && (!0 === g.ok || 200 === g.status)) break;
    h = "HTTP " + (g && g.status ? g.status : 0), g = null;
  } catch (e) {
    h = String(e && e.message ? e.message : e), g = null;
  }
  if (!g) throw new Error("抖阴接口没连上：" + (h || "未知错误"));
  var _ = String(g.text || "").trim();
  if (!_) throw new Error("抖阴返回空数据");
  if (!/^[A-Za-z0-9+/=\r\n]+$/.test(_)) {
    var m = Kit.strToBytes(_);
    31 === m[0] && 139 === m[1] && (m = Kit.inflate(m)), _ = Kit.utf8Decode(m);
  }
  var S = Kit.b64Decode(_),
    E = Kit.aesCbcDecrypt(i, S.slice(0, 16), S.slice(16)),
    y = "";
  try {
    y = Kit.utf8Decode(Kit.inflate(E));
  } catch (e) {
    y = Kit.utf8Decode(E);
  }
  var k = JSON.parse(y);
  if (k && "n" === k.status) throw new Error(k.error || "抖阴接口拒绝");
  return k && void 0 !== k.data ? k.data : k;
}
function looksLikeKeyProblem(e) {
  return /安全性|安全|口令|密钥|解密|解密失败|padding|Invalid|bad code|Unsupported|JSON/i.test(String(e || ""));
}
function apiPost(e, t, r) {
  for (var a = 0; a < HOSTS.length;) {
    var n = BASE = pickHost();
    try {
      var i = discoverKey();
      try {
        return apiOnce(e, t, r, i);
      } catch (a) {
        if (!looksLikeKeyProblem(a && a.message)) throw a;
        forgetKey();
        var o = discoverKey();
        if (o.from === i.from && o.secret === i.secret && o.version === i.version) throw a;
        return apiOnce(e, t, r, o);
      }
    } catch (e) {
      var c = String(e && e.message ? e.message : e);
      if (/HTTP 0|没连上|timeout|ECONN|CERT|SSL/i.test(c)) {
        HOST_FAIL[n] = Date.now(), a++;
        continue;
      }
      throw e;
    }
  }
  throw new Error("抖阴接口没连上：所有域名都失败（" + HOSTS.join(", ") + "）");
}
function storeGet(e) {
  try {
    if (!host.storage) return "";
    if ("function" == typeof host.storage.get) {
      var t = host.storage.get(e);
      return null == t ? "" : String(t);
    }
    if ("function" == typeof host.storage.getItem) {
      var r = host.storage.getItem(e);
      return null == r ? "" : String(r);
    }
  } catch (e) {}
  return "";
}
function storeSet(e, t) {
  try {
    if (!host.storage) return;
    "function" == typeof host.storage.set ? host.storage.set(e, String(t)) : "function" == typeof host.storage.setItem && host.storage.setItem(e, String(t));
  } catch (e) {}
}
var HASH_BASE = 1e11,
  HASH_SPAN = 9e11,
  PENDING = null;
function hash48(e) {
  for (var t = 2166136261, r = 16777619, a = 0; a < e.length; a++) {
    var n = e.charCodeAt(a);
    t = (t = (t ^ n) >>> 0) + ((t << 1) + (t << 4) + (t << 7) + (t << 8) + (t << 24)) >>> 0, r = (r = (r ^ 16777619 * n) >>> 0) + ((r << 5) + n + 2654435769) >>> 0;
  }
  return 4294967296 * (65535 & t) + r;
}
function idOf(e) {
  var t = String(e || "");
  return /^\d{1,9}$/.test(t) ? parseInt(t, 10) : HASH_BASE + hash48(t) % HASH_SPAN;
}
function remember(e, t) {
  PENDING || (PENDING = {});
  var r = String(e % 12);
  PENDING[r] || (PENDING[r] = []), PENDING[r].push(e + ":" + t);
}
function flushRemember() {
  if (flushUsers(), PENDING) {
    for (var e in PENDING) if (Object.prototype.hasOwnProperty.call(PENDING, e)) try {
      for (var t = "vm" + e, r = String(storeGet(t) || "").split("\n"), a = {}, n = 0; n < r.length; n++) r[n] && (a[r[n].split(":")[0]] = 1);
      for (var i = PENDING[e], o = 0; o < i.length; o++) {
        var c = i[o].split(":")[0];
        a[c] || (r.push(i[o]), a[c] = 1);
      }
      for (; r.join("\n").length > 3e4 && r.length > 1;) r.shift();
      storeSet(t, r.join("\n"));
    } catch (e) {}
    PENDING = null;
  }
}
function slugOf(e) {
  if (e < HASH_BASE) return String(e);
  try {
    for (var t = String(storeGet("vm" + e % 12) || "").split("\n"), r = 0; r < t.length; r++) if (0 === t[r].indexOf(e + ":")) return t[r].slice(String(e).length + 1);
  } catch (e) {}
  throw new Error("找不到这部片子，回上一页重新打开一次");
}
function coverOf(e) {
  return "";
}
function tagNames(e) {
  var t = [];
  if (!e || !e.length) return t;
  for (var r = 0; r < e.length && t.length < 8; r++) {
    var a = e[r],
      n = stripTags("string" == typeof a ? a : a && a.name);
    n && t.indexOf(n) < 0 && t.push(n);
  }
  return t;
}
function authorOf(e) {
  var t = e && e.user || e && e.user_id || {};
  t && t.length && !t.id && (t = t[0] || {});
  var r = stripTags(t.nickname || t.username || ""),
    a = idOf(r || "抖阴");
  return r && rememberUser(a, {
    id: String(t.id || ""),
    name: r,
    avatar: coverOf(t.headico || "")
  }), {
    id: a,
    name: r || "抖阴",
    avatar: coverOf(t.headico || "")
  };
}
function cardOf(e) {
  if (!e) return null;
  if ("y" === e.isAd || !0 === e.isAd || 1 === e.isAd || "1" === e.isAd) return null;
  var t = String(e.id || e.lid || "");
  if (!t) return null;
  var r = idOf(t);
  remember(r, t);
  var a = authorOf(e),
    n = tagNames(e.tags);
  return {
    id: r,
    title: stripTags(e.name || e.title || "抖阴 " + t),
    cover: "",
    tags: n,
    score: 0,
    episode_count: 1,
    total_episodes: 1,
    hot: metricNum(e.click),
    like_count: metricNum(e.love),
    collect_count: metricNum(e.favorite),
    comment_count: metricNum(e.comment),
    is_finished: 1,
    is_original: 1,
    duration: durSec(e.duration),
    description: clip(stripTags(e.description || ""), 220) || (n.length ? "题材：" + n.join(" / ") : ""),
    created_at: String(e.show_at || ""),
    author: a
  };
}
function pageOut(e, t, r, a, n) {
  var i = t > 0 ? t : 1,
    o = r > 0 ? r : e.length || 20,
    c = a > 0 ? a : e.length;
  return {
    items: e,
    pagination: {
      page: i,
      pages: n && n > 0 ? n : Math.max(1, Math.ceil(c / (o || 20))),
      size: o,
      total: c
    }
  };
}
function parsePage(e, t, r, a) {
  if ("post" === a) {
    for (var n = e && (e.data || e.list) || [], i = [], o = 0; o < n.length; o++) {
      var c = n[o] || {},
        s = "",
        l = c.images || [];
      if (l.length && l[0] && (s = l[0].url || ""), !s) {
        var d = c.videos || [];
        d.length && d[0] && (s = d[0].img || "");
      }
      var u = "";
      c.user_id && "object" == typeof c.user_id && (u = c.user_id.nickname || "");
      var f = [];
      if ((c.tags || []).forEach(function (e) {
        e && e.name && f.push(String(e.name));
      }), s || c.created_at) {
        var g = rememberPost(String(c.id || ""));
        i.push({
          id: g,
          title: clipTitleStr(String(c.title || ""), 40),
          cover: "",
          tags: f,
          score: 0,
          hot: parseCountW(c.click),
          like_count: parseCountW(c.love),
          collect_count: parseCountW(c.favorite),
          comment_count: parseCountW(c.comment),
          duration: 0,
          episode_count: 1,
          total_episodes: 1,
          is_finished: 1,
          is_original: 0,
          description: stripTagsStr(String(c.content || "")).slice(0, 120),
          created_at: String(c.show_at || c.created_at || ""),
          __media: [],
          __mediaType: "",
          __isPost: 1,
          __author: u
        });
      }
    }
    var h = toInt(e && e.total, 0),
      p = toInt(e && e.last_page, 0);
    return {
      items: i,
      pagination: {
        page: t,
        pages: p || (t < p ? t + 1 : t),
        size: r,
        total: h
      }
    };
  }
  for (var v = (e = e || {}).data || e.list || [], _ = [], m = 0; m < v.length; m++) {
    var S = cardOf(v[m]);
    S && _.push(S);
  }
  return flushRemember(), pageOut(_, toInt(e.current_page, t) || t, toInt(e.page_size, r) || r, toInt(e.total, 0), toInt(e.last_page, 0));
}
var USER_CACHE = null,
  USER_DIRTY = !1;
function loadUsers() {
  if (USER_CACHE) return USER_CACHE;
  USER_CACHE = {};
  try {
    for (var e = String(storeGet("au") || ""), t = e ? e.split("\n") : [], r = 0; r < t.length; r++) if (t[r]) {
      var a = t[r].split("|");
      a.length >= 3 && (USER_CACHE[a[0]] = {
        name: a[1],
        avatar: a[2],
        slug: a[3] || ""
      });
    }
  } catch (e) {}
  return USER_CACHE;
}
function rememberUser(e, t) {
  loadUsers(), USER_CACHE[String(e)] = {
    name: t.name || "",
    avatar: t.avatar || "",
    slug: t.id || ""
  }, USER_DIRTY = !0;
}
function flushUsers() {
  if (USER_DIRTY && USER_CACHE) try {
    var e = [];
    for (var t in USER_CACHE) Object.prototype.hasOwnProperty.call(USER_CACHE, t) && e.push(t);
    for (; e.length > 400;) delete USER_CACHE[e.shift()];
    var r = [];
    for (var a in USER_CACHE) if (Object.prototype.hasOwnProperty.call(USER_CACHE, a)) {
      var n = USER_CACHE[a];
      r.push(a + "|" + String(n.name).replace(/\|/g, " ") + "|" + n.avatar + "|" + (n.slug || ""));
    }
    storeSet("au", r.join("\n")), USER_DIRTY = !1;
  } catch (e) {}
}
function channelById(e) {
  var t = String(e || "").trim();
  if (!t) return CHANNELS[0];
  for (var r = 0; r < CHANNELS.length; r++) if (CHANNELS[r].id === t || CHANNELS[r].label === t || CHANNELS[r].cate === t) return CHANNELS[r];
  return /^(cat|tag)_id_/.test(t) ? {
    id: t,
    label: t,
    kind: "selected",
    cate: t
  } : {
    id: t,
    label: t,
    kind: "selected",
    cate: "cat_id_" + t
  };
}
function channelPage(e, t, r) {
  var a = t > 0 ? t : 1,
    n = r > 0 ? r : 20;
  if ("scandal" === e.kind) {
    var i = {
      page: String(a),
      page_size: String(n)
    };
    return e.cat && (i.cat_id = String(e.cat)), parsePage(apiPost("post/list", i), a, n, "post");
  }
  return "recommend" === e.kind ? parsePage(apiPost("movie/recommend", {
    page: String(a),
    page_size: String(n)
  }), a, n) : parsePage(apiPost("movie/selected", {
    cate_id: e.cate || "",
    page: String(a),
    page_size: String(n)
  }), a, n);
}
function coverHiRes(e) {
  return "";
}
var POST_MAP_KEY = "pmap";
function hexToI63(e) {
  var t = String(e || "").toLowerCase().replace(/[^0-9a-f]/g, "");
  if (!t) return 0;
  for (var r = t.length > 15 ? t.slice(-15) : t, a = 0, n = 0; n < r.length; n++) a = 16 * a + parseInt(r.charAt(n), 16);
  return a;
}
function mapGet() {
  try {
    var e = storeGet(POST_MAP_KEY);
    return e ? JSON.parse(e) : {};
  } catch (e) {
    return {};
  }
}
function mapPut(e) {
  try {
    storeSet(POST_MAP_KEY, JSON.stringify(e));
  } catch (e) {}
}
function rememberPost(e) {
  var t = hexToI63(e);
  if (!t) return 0;
  var r = mapGet();
  return r[String(t)] = String(e), mapPut(r), t;
}
function recallPost(e) {
  return mapGet()[String(e)] || "";
}
function findPostByI63(e) {
  try {
    for (var t = apiPost("post/list", {
        page: "1",
        page_size: "60"
      }), r = t && (t.data || t.list) || [], a = 0; a < r.length; a++) {
      var n = String(r[a].id || "");
      if (n && hexToI63(n) === e) return rememberPost(n), n;
    }
  } catch (e) {}
  return "";
}
function detailPost(e) {
  var t = "p:" + e,
    r = null;
  try {
    r = storeGet(t);
  } catch (e) {}
  if (r) try {
    return JSON.parse(r);
  } catch (e) {}
  var a = apiPost("post/detail", {
    id: String(e)
  });
  if (!a || !a.id) throw new Error("黑料帖子不存在或已下架");
  var n = "",
    i = a.images || [];
  i.length && i[0] && (n = coverHiRes(coverOf(i[0].url || "")));
  var o = a.videos || [];
  !n && o.length && o[0] && (n = coverHiRes(coverOf(o[0].img || "")));
  for (var c = [], s = 0; s < o.length; s++) {
    var l = o[s] && o[s].url ? String(o[s].url) : "";
    l && c.indexOf(l) < 0 && c.push(l);
  }
  var d = [];
  (a.tags || []).forEach(function (e) {
    e && e.name && d.push(String(e.name));
  });
  var u = "";
  a.user && "object" == typeof a.user && (u = a.user.nickname || "");
  var f = [];
  if (c.length > 1) for (var g = 0; g < c.length; g++) f.push({
    ep_num: g + 1,
    title: "片段 " + (g + 1),
    duration: 0,
    status: 1
  });else f.push({
    ep_num: 1,
    title: "正片",
    duration: 0,
    status: 1
  });
  var h = {
    id: rememberPost(String(a.id)),
    title: clipTitleStr(String(a.title || ""), 40),
    cover: n,
    tags: d,
    score: 0,
    episode_count: f.length,
    total_episodes: f.length,
    hot: parseCountW(a.click),
    like_count: parseCountW(a.love),
    collect_count: parseCountW(a.favorite),
    comment_count: parseCountW(a.comment),
    is_finished: 1,
    is_original: 0,
    duration: 0,
    description: stripTagsStr(String(a.content || "")).slice(0, 160),
    created_at: String(a.show_at || a.created_date || ""),
    author: u,
    episodes: f,
    __media: c,
    __mediaType: "m3u8",
    __isPost: 1
  };
  try {
    storeSet(t, JSON.stringify(h));
  } catch (e) {}
  return h;
}
function playbackPost(e, t) {
  var r = detailPost(e),
    a = r.__media || [];
  if (!a.length) throw new Error("这个黑料没有视频（纯图文帖）");
  var n = Math.min(Math.max(1, t || 1), a.length) - 1,
    i = a[n];
  0 !== i.indexOf("http") && (i = BASE + i);
  for (var o = [], c = 0; c < a.length; c++) {
    var s = a[c];
    0 !== s.indexOf("http") && (s = BASE + s), o.push({
      code: "l" + (c + 1),
      name: a.length > 1 ? "片段 " + (c + 1) : "默认线路",
      url: s,
      format: "m3u8",
      type: "m3u8"
    });
  }
  return {
    id: rememberPost(String(e)),
    ep: n + 1,
    title: r.title,
    video_url: i,
    lines: o,
    quality: 0,
    headers: {
      Referer: BASE + "/",
      "User-Agent": UA
    }
  };
}
function detailOf(e) {
  for (var t = apiPost("movie/detail", {
      id: e
    }) || {}, r = authorOf(t), a = tagNames(t.tags), n = [], i = t.links || [], o = 0; o < i.length; o++) for (var c = i[o].items || [], s = 0; s < c.length; s++) c[s] && c[s].id && n.push({
    id: String(c[s].id),
    name: c[s].name || ""
  });
  for (var l = [], d = t.recommend_items || [], u = 0; u < d.length; u++) if (!d[u] || !d[u].type || "video" === d[u].type) {
    var f = cardOf(d[u]);
    f && l.push(f);
  }
  return flushRemember(), {
    id: idOf(e),
    slug: e,
    title: stripTags(t.name || "抖阴 " + e),
    cover: "",
    tags: a,
    duration: durSec(t.duration),
    hot: metricNum(t.click),
    likes: metricNum(t.love),
    collects: metricNum(t.favorite),
    comments: metricNum(t.comment),
    created: String(t.show_at || ""),
    description: clip(stripTags(t.description || ""), 1200),
    author: r,
    plays: (t.play_links || []).slice(0),
    links: n,
    related: l,
    payType: String(t.pay_type || ""),
    canvas: String(t.canvas || "")
  };
}
var DETAIL_CACHE = {},
  DETAIL_KEYS = [];
function cachePut(e, t) {
  for (DETAIL_CACHE[e] = {
    t: Date.now(),
    v: t
  }, DETAIL_KEYS.push(e); DETAIL_KEYS.length > 20;) delete DETAIL_CACHE[DETAIL_KEYS.shift()];
  return t;
}
function detailCached(e) {
  var t = "i:" + String(e),
    r = DETAIL_CACHE[t];
  return r && Date.now() - r.t < 3e5 ? r.v : cachePut(t, detailOf(slugOf(e)));
}
function detailBySlugCached(e) {
  var t = "s:" + String(e),
    r = DETAIL_CACHE[t];
  return r && Date.now() - r.t < 3e5 ? r.v : cachePut(t, detailOf(e));
}
var LINE_HEALTH = {};
function lineHealth(e) {
  var t = String(e || "");
  if (!t) return !1;
  var r = LINE_HEALTH[t];
  return !r || Date.now() - r.t > 36e5 || r.ok;
}
function probeLines(e) {
  for (var t = [], r = 0; r < e.length; r++) {
    var a = e[r],
      n = !1,
      i = "";
    try {
      var o = host.fetch({
        url: a,
        method: "GET",
        timeoutMs: 8e3,
        headers: {
          "User-Agent": UA
        }
      });
      !o || !0 !== o.ok && 200 !== o.status || (n = (i = String(o.text || "")).indexOf("#EXTM3U") >= 0 && i.indexOf(".ts") >= 0);
    } catch (e) {
      n = !1;
    }
    LINE_HEALTH[a] = {
      ok: n,
      t: Date.now()
    }, t.push({
      url: a,
      ok: n,
      bytes: i.length,
      segments: (i.match(/\.ts/g) || []).length
    });
  }
  return t;
}
function hevcUrlOf(e, t) {
  var r = e || [];
  if (!r.length) return "";
  var a = t > 0 && t <= r.length ? t - 1 : 0,
    n = String(r[a].hevc_url || "");
  return n ? 0 === n.indexOf("//") ? "https:" + n : 0 === n.indexOf("http") ? n : ("/" !== n.charAt(0) && (n = "/" + n), BASE + n) : "";
}
function playUrlOf(e, t) {
  var r = e || [];
  if (!r.length) return "";
  var a = t > 0 && t <= r.length ? t - 1 : 0,
    n = String(r[a].m3u8_url || "");
  return n ? 0 === n.indexOf("//") ? "https:" + n : 0 === n.indexOf("http") ? n : ("/" !== n.charAt(0) && (n = "/" + n), BASE + n) : "";
}
var api = {
  init: function () {
    var e = apiPost("movie/selected", {
        cate_id: "",
        page: "1",
        page_size: "12"
      }),
      t = e && e.data ? e.data.length : 0;
    if (flushRemember(), !t) throw new Error("抖阴首页没取到片子，等会儿再试");
    return {
      ok: !0,
      sample: t
    };
  },
  home: function (e) {
    var t = toInt((e = e || {}).page, 1) || 1,
      r = toInt(e.size, 20) || 20,
      a = channelById(e.channel || e.channelId || e.cate),
      n = channelPage(a, t, r);
    return n.channel = a.id, n;
  },
  category: function (e) {
    var t = toInt((e = e || {}).page, 1) || 1,
      r = toInt(e.size, 20) || 20,
      a = channelById(e.cate || e.channel || e.channelId),
      n = channelPage(a, t, r);
    return n.channel = a.id, n;
  },
  search: function (e) {
    var t = toInt((e = e || {}).page, 1) || 1,
      r = toInt(e.size, 20) || 20,
      a = String(e.q || e.keyword || e.keywords || "").trim();
    if (!a) return {
      items: [],
      pagination: {
        page: t,
        pages: 0,
        size: r,
        total: 0
      },
      keyword: ""
    };
    var n = parsePage(apiPost("search/movie", {
      keywords: a,
      page: String(t),
      page_size: String(r)
    }), t, r);
    return n.keyword = a, n;
  },
  collections: function () {
    return {
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: 0,
        total: 0
      }
    };
  },
  rankings: function () {
    return {
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: 0,
        total: 0
      }
    };
  },
  authors: function () {
    return {
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: 0,
        total: 0
      }
    };
  },
  catalog: function () {
    try {
      return this.tags();
    } catch (e) {
      return {
        categories: []
      };
    }
  },
  tags: function () {
    for (var e = (apiPost("movie/selected", {
        cate_id: "",
        page: "1",
        page_size: "1"
      }) || {}).filter || [], t = [], r = 0; r < CHANNELS.length; r++) t.push({
      id: 100 + r,
      code: CHANNELS[r].id,
      name: CHANNELS[r].label,
      slug: CHANNELS[r].id,
      video_count: 0
    });
    for (var a = [], n = 0; n < e.length; n++) {
      var i = e[n];
      i && i.code && a.push({
        id: 200 + n,
        code: i.code,
        name: stripTags(i.name),
        slug: i.code,
        video_count: 0
      });
    }
    return {
      categories: [{
        code: "channel",
        id: 1,
        name: "频道",
        tags: t
      }, {
        code: "genre",
        id: 2,
        name: "分类",
        tags: a
      }]
    };
  },
  hotTags: function () {
    for (var e = (apiPost("movie/hotKeywords", {
        page: 1,
        page_size: 20,
        position: ""
      }) || {}).list || [], t = [], r = 0; r < e.length && r < 20; r++) {
      var a = stripTags(e[r].name || "");
      a && t.push({
        id: 300 + r,
        name: clip(a, 30),
        slug: a,
        hot_score: 1e3 - 10 * r
      });
    }
    return {
      items: t
    };
  },
  tagVideos: function (e) {
    var t = toInt((e = e || {}).page, 1) || 1,
      r = toInt(e.size, 20) || 20,
      a = String(e.tag || e.slug || e.name || "").trim();
    if (!a) throw new Error("缺少标签");
    return channelPage(channelById(a), t, r);
  },
  rank: function (e) {
    e = e || {};
    for (var t = String(e.kind || "hot"), r = channelById("recommend" === t ? "recommend" : "latest"), a = channelPage(r, 1, 30), n = "recommend" === t ? "站方推荐位" : "上架时间序位", i = [], o = 0; o < a.items.length; o++) {
      var c = a.items[o],
        s = Math.max(1, 1e3 - 10 * o);
      i.push({
        rank: o + 1,
        video_id: c.id,
        title: c.title,
        cover: c.cover,
        tags: c.tags || [],
        score: s,
        cate_name: r.label,
        episode_count: 1,
        is_finished: !0,
        metric_label: n,
        metric_value: s,
        metrics: {
          collect: c.collect_count || 0,
          comment: c.comment_count || 0,
          like: c.like_count || 0,
          play: c.hot || 0
        }
      });
    }
    return {
      items: i,
      kind: t
    };
  },
  searchHot: function () {
    for (var e = channelPage(channelById("recommend"), 1, 20), t = [], r = 0; r < e.items.length && r < 20; r++) t.push({
      video_id: e.items[r].id,
      title: e.items[r].title,
      plays: ""
    });
    return {
      items: t
    };
  },
  detail: function (e) {
    var t = void 0 !== (e = e || {}).id ? e.id : e.video_id;
    if ("string" == typeof t && /^[a-f0-9]{8,}$/i.test(t) && !/^\d+$/.test(t)) return detailPost(t);
    var r = toInt(t, 0);
    if (r) {
      var a = recallPost(r);
      if (a || (a = findPostByI63(r)), a) return detailPost(a);
    }
    var n = toInt(t, 0);
    if (!n) throw new Error("缺少影片 ID");
    var i = detailCached(n),
      o = [];
    if (i.links.length > 1) for (var c = 0; c < i.links.length; c++) o.push({
      ep_num: c + 1,
      title: i.links[c].name || "第" + (c + 1) + "集",
      duration: i.duration,
      status: 1
    });else o.push({
      ep_num: 1,
      title: i.title || "正片",
      duration: i.duration,
      status: 1
    });
    return {
      id: i.id,
      title: i.title,
      cover: i.cover,
      tags: i.tags,
      score: 0,
      episode_count: o.length,
      total_episodes: o.length,
      hot: i.hot,
      like_count: i.likes,
      collect_count: i.collects,
      comment_count: i.comments,
      is_finished: 1,
      is_original: 1,
      duration: i.duration,
      description: i.description || (i.tags.length ? "题材：" + i.tags.join(" / ") : ""),
      created_at: i.created,
      author: i.author,
      counts: {
        like: i.likes,
        collect: i.collects,
        comment: i.comments,
        hot: i.hot
      },
      episodes: o,
      interaction: {
        collected: !1,
        liked: !1,
        liked_ep: 1
      }
    };
  },
  related: function (e) {
    var t = toInt(void 0 !== (e = e || {}).id ? e.id : e.video_id, 0);
    if (!t) return {
      items: []
    };
    var r = [],
      a = {};
    a[String(t)] = 1;
    try {
      for (var n = detailCached(t).related || [], i = 0; i < n.length && r.length < 12; i++) {
        var o = String(n[i].id);
        a[o] || (a[o] = 1, r.push(n[i]));
      }
    } catch (e) {}
    if (r.length < 12) try {
      for (var c = parsePage(apiPost("movie/recommend", {
          page: "1",
          page_size: "20"
        }), 1, 20).items || [], s = 0; s < c.length && r.length < 12; s++) {
        var l = String(c[s].id);
        a[l] || (a[l] = 1, r.push(c[s]));
      }
    } catch (e) {}
    return {
      items: r
    };
  },
  playback: function (e) {
    var t = void 0 !== (e = e || {}).id ? e.id : e.video_id;
    if ("string" == typeof t && /^[a-f0-9]{8,}$/i.test(t) && !/^\d+$/.test(t)) return playbackPost(t, toInt(e.ep, 1) || 1);
    var r = toInt(t, 0);
    if (r) {
      var a = recallPost(r);
      if (a || (a = findPostByI63(r)), a) return playbackPost(a, toInt(e.ep, 1) || 1);
    }
    var n = toInt(void 0 !== e.id ? e.id : e.video_id, 0);
    if (!n) throw new Error("缺少影片 ID");
    var i = toInt(e.ep, 1) || 1,
      o = slugOf(n),
      c = detailCached(n);
    if (i > 1 && c.links.length >= i) {
      var s = c.links[i - 1].id;
      s && s !== o && (c = detailBySlugCached(o = s));
    }
    for (var l = "", d = (c.plays || []).length || 1, u = 1; u <= d; u++) {
      var f = playUrlOf(c.plays, u);
      if (f) {
        if (lineHealth(f)) {
          l = f;
          break;
        }
        l || (l = f);
      }
    }
    var g = l || playUrlOf(c.plays, 1);
    if (!g) throw new Error("这部片子没有可用播放线路");
    return {
      id: n,
      ep: i,
      title: c.title,
      video_url: g,
      video_url_hevc: hevcUrlOf(c.plays, i),
      duration: c.duration,
      streams: {
        main: g,
        hevc: hevcUrlOf(c.plays, i)
      },
      headers: {
        "User-Agent": UA,
        Referer: BASE + "/"
      },
      lines: function () {
        for (var e = [], t = [], r = [], a = 0; a < c.plays.length; a++) {
          var n = playUrlOf(c.plays, a + 1);
          if (n) {
            var i = {
              code: String(c.plays[a].code || "line" + (a + 1)),
              name: String(c.plays[a].name || "线路" + (a + 1)),
              url: n,
              format: /\.m3u8/i.test(n) ? "m3u8" : "mp4",
              type: /\.m3u8/i.test(n) ? "m3u8" : "mp4"
            };
            /cloudfront\.net/i.test(n) ? e.push(i) : lineHealth(n) ? t.push(i) : r.push(i);
          }
        }
        return e.concat(t, r);
      }(),
      quality: 0
    };
  },
  comments: function (e) {
    return {
      items: [],
      pagination: {
        page: toInt((e = e || {}).page, 1) || 1,
        pages: 0,
        size: toInt(e.size, 20) || 20,
        total: 0
      }
    };
  },
  commentReplies: function (e) {
    return {
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: 20,
        total: 0
      }
    };
  },
  user: function (e) {
    var t = toInt(void 0 !== (e = e || {}).id ? e.id : e.uid, 0);
    if (!t) throw new Error("缺少作者 ID");
    var r = loadUsers()[String(t)];
    if (!r) throw new Error("作者信息暂时取不到，去片子里点一次作者头像试试");
    return {
      id: t,
      username: r.name,
      nickname: r.name,
      avatar: "",
      avatar_color: "",
      sign: "",
      desc: "",
      user_type: "",
      counts: {
        video_count: 0
      }
    };
  },
  userStats: function (e) {
    return {
      user_id: toInt(void 0 !== (e = e || {}).id ? e.id : e.uid, 0),
      like_count: 0,
      following: 0,
      followers: 0,
      video_count: 0,
      post_count: 0
    };
  },
  userVideos: function (e) {
    return {
      items: [],
      pagination: {
        page: toInt((e = e || {}).page, 1) || 1,
        pages: 0,
        size: toInt(e.size, 20) || 20,
        total: 0
      }
    };
  },
  popularAuthors: function () {
    return {
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: 20,
        total: 0
      }
    };
  },
  like: function () {
    throw new Error("这个源只能看，点赞存不到站上");
  },
  collect: function () {
    throw new Error("这个源只能看，收藏请用 App 自己的收藏");
  },
  follow: function () {
    throw new Error("这个源只能看，关注存不到站上");
  },
  commentSend: function () {
    throw new Error("这个源不带评论功能");
  },
  login: function () {
    throw new Error("这个源不用登录，直接看就行");
  },
  me: function () {
    throw new Error("这个源不用登录");
  },
  testLines: function (e) {
    var t = toInt(void 0 !== (e = e || {}).id ? e.id : e.video_id, 0);
    if (!t) return {
      lines: []
    };
    for (var r = detailCached(t), a = [], n = 0; n < r.plays.length; n++) {
      var i = playUrlOf(r.plays, n + 1);
      i && a.push(i);
    }
    return {
      lines: probeLines(a)
    };
  },
  logout: function () {
    return {
      ok: !0
    };
  }
};
api.probeLine = function (t) {
  var base = String(t && t.baseUrl || "");
  while (base.length && "/" === base.charAt(base.length - 1)) base = base.slice(0, -1);
  var old = BASE;
  try {
    base && (BASE = base);
    apiPost("system/info", {});
    return {
      ok: true
    };
  } catch (e) {
    return {
      ok: false,
      error: String(e && e.message || e || "探测失败")
    };
  } finally {
    BASE = old;
  }
};
module.exports = api;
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