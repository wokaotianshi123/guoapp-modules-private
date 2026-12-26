(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "yokar";
var __hgInfo = {
  "name": "優可線上看 (YOKAR)",
  "origins": [
    "https://yokar.net",
    "https://www.youtube.com"
  ],
  "mediaOrigins": [
    "https://*.yokar.net",
    "https://img.yokar.net",
    "https://*.googlevideo.com",
    "https://i.ytimg.com",
    "https://*.ytimg.com",
    "https://*.ggpht.com",
    "https://*.googleusercontent.com"
  ],
  "publishOrigins": [],
  "baseUrl": "https://yokar.net",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "direct"
};
var __hgChannels = [
  {
    "id": "all",
    "label": "分類"
  },
  {
    "id": "movie",
    "label": "電影"
  },
  {
    "id": "anime",
    "label": "動漫"
  },
  {
    "id": "drama",
    "label": "戲劇"
  },
  {
    "id": "schedule",
    "label": "新番時間表"
  },
  {
    "id": "airing",
    "label": "正在連載"
  },
  {
    "id": "newest",
    "label": "最新發布"
  },
  {
    "id": "popular",
    "label": "熱門"
  },
  {
    "id": "recommended",
    "label": "推薦"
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

var WEB_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36",
  VISIONOS_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7_3) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15",
  IOS_UA = "com.google.ios.youtube/20.10.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X;)",
  VR_UA = "com.google.android.apps.youtube.vr.oculus/1.65.10 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) gzip",
  AND_UA = "com.google.android.youtube/20.10.38 (Linux; U; Android 14) gzip",
  CLIENTS = {
    android: {
      name: "ANDROID",
      ver: "20.10.38",
      ua: AND_UA,
      cid: "3",
      extra: {
        androidSdkVersion: 34,
        osName: "Android",
        osVersion: "14"
      }
    },
    web: {
      name: "WEB",
      ver: "2.20250312.04.00",
      ua: WEB_UA,
      cid: "1",
      extra: {}
    },
    mweb: {
      name: "MWEB",
      ver: "2.20250312.04.00",
      ua: WEB_UA,
      cid: "2",
      extra: {}
    },
    ios: {
      name: "IOS",
      ver: "20.10.4",
      ua: IOS_UA,
      cid: "5",
      extra: {
        deviceMake: "Apple",
        deviceModel: "iPhone16,2",
        osName: "iPhone",
        osVersion: "18.3.2.22D82"
      }
    },
    visionos: {
      name: "VISIONOS",
      ver: "1.02",
      ua: VISIONOS_UA,
      cid: "101",
      extra: {
        deviceMake: "Apple",
        deviceModel: "RealityDevice17,1",
        osName: "visionOS",
        osVersion: "26.5.23O471"
      }
    },
    vr: {
      name: "ANDROID_VR",
      ver: "1.65.10",
      ua: VR_UA,
      cid: "28",
      extra: {
        androidSdkVersion: 32,
        deviceMake: "Oculus",
        deviceModel: "Quest 3",
        osName: "Android",
        osVersion: "12L"
      }
    },
    tv: {
      name: "TVHTML5",
      ver: "7.20250312.15.00",
      ua: "Mozilla/5.0 (ChromiumStylePlatform) Cobalt/Version",
      cid: "7",
      extra: {}
    }
  },
  YK_BASE = "https://yokar.net",
  YT_BASE = "https://www.youtube.com",
  ID_BUCKET = "yk_idmap",
  EP_BUCKET = "yk_epmap",
  VD_KEY = "pvd",
  VD_TTL = 18e5,
  STORAGE_SAFE_BYTES = 28e3,
  MAX_CHILD_PL_BYTES = 5e5,
  MAX_TOTAL_INLINE_BYTES = 19e5,
  MAX_ADAPTIVE_VIDEOS = 5,
  MAX_MERGED_SEG_BYTES = 2097152,
  MAX_MERGED_SEG_SECS = 30,
  MAX_SIDX_FETCH_BYTES = 262144,
  GENRE_LIST = [{
    id: "Action",
    name: "動作"
  }, {
    id: "Adventure",
    name: "冒險"
  }, {
    id: "Comedy",
    name: "喜劇"
  }, {
    id: "Romance",
    name: "愛情"
  }, {
    id: "Fantasy",
    name: "奇幻"
  }, {
    id: "Thriller",
    name: "驚悚"
  }, {
    id: "Supernatural",
    name: "超自然"
  }, {
    id: "Mystery",
    name: "懸疑"
  }, {
    id: "Horror",
    name: "恐怖"
  }, {
    id: "Sci-Fi",
    name: "科幻"
  }, {
    id: "Slice of Life",
    name: "日常"
  }, {
    id: "Drama",
    name: "劇情"
  }, {
    id: "Psychological",
    name: "心理"
  }, {
    id: "Sports",
    name: "運動"
  }, {
    id: "Music",
    name: "音樂"
  }, {
    id: "Mecha",
    name: "機甲"
  }];
function getYkBase() {
  var e = YK_BASE;
  if (host.info && Array.isArray(host.info.origins)) for (var t = 0; t < host.info.origins.length; t++) {
    var r = String(host.info.origins[t] || "");
    if (r && r.indexOf("yokar") >= 0 && r.indexOf("*") < 0) {
      e = r;
      break;
    }
  }
  return String(host.info && host.info.baseUrl || e).replace(/\/+$/, "");
}
function getYtBase() {
  return YT_BASE;
}
function absHttpsUrl(e) {
  var t = String(e || "").trim();
  return t ? 0 === t.indexOf("//") ? "https:" + t : "/" === t.charAt(0) ? getYkBase() + t : t.replace(/^http:\/\//i, "https://") : "";
}
function toInt(e, t) {
  var r = parseInt(e, 10);
  return isNaN(r) ? t || 0 : r;
}
function makeUserError(e) {
  var t = new Error(String(e));
  return t.code = "APP_ERROR", t;
}
function isSafeId(e) {
  return "number" == typeof e && isFinite(e) && e > 0 && Math.floor(e) === e && e <= 9007199254740991;
}
function utf8BytesLen(e) {
  for (var t = String(e || ""), r = 0, a = 0; a < t.length; a++) {
    var i = t.charCodeAt(a);
    i < 128 ? r += 1 : i < 2048 ? r += 2 : i >= 55296 && i <= 56319 && a + 1 < t.length ? (r += 4, a += 1) : r += 3;
  }
  return r;
}
function saveIdMap(e, t) {
  if (e && t) try {
    var r = host.storage.get(ID_BUCKET) || "{}",
      a = {};
    try {
      a = JSON.parse(r) || {};
    } catch (e) {
      a = {};
    }
    var i = String(e);
    if (a[i] === t) return;
    a[i] = String(t);
    var n = Object.keys(a);
    if (n.length > 600) for (var o = n.slice(0, n.length - 400), s = 0; s < o.length; s++) delete a[o[s]];
    host.storage.set(ID_BUCKET, JSON.stringify(a));
  } catch (e) {}
}
function loadSlug(e) {
  try {
    var t = host.storage.get(ID_BUCKET) || "{}";
    return (JSON.parse(t) || {})[String(e)] || "";
  } catch (e) {
    return "";
  }
}
function saveEpMap(e, t) {
  if (e && t) try {
    var r = host.storage.get(EP_BUCKET) || "{}",
      a = {};
    try {
      a = JSON.parse(r) || {};
    } catch (e) {
      a = {};
    }
    a[String(e)] = t;
    var i = Object.keys(a);
    if (i.length > 80) for (var n = i.slice(0, i.length - 50), o = 0; o < n.length; o++) delete a[n[o]];
    var s = JSON.stringify(a);
    utf8BytesLen(s) > STORAGE_SAFE_BYTES && ((a = {})[String(e)] = t, s = JSON.stringify(a)), host.storage.set(EP_BUCKET, s);
  } catch (e) {}
}
function loadEpMap(e) {
  try {
    var t = host.storage.get(EP_BUCKET) || "{}";
    return (JSON.parse(t) || {})[String(e)] || null;
  } catch (e) {
    return null;
  }
}
function ykFetchJson(e) {
  return host.fetchAsync({
    url: getYkBase() + e,
    method: "GET",
    timeoutMs: 12e3,
    headers: {
      "User-Agent": WEB_UA,
      Accept: "application/json",
      Referer: getYkBase() + "/zh-TW/"
    }
  }).then(function (e) {
    if (!e.ok) throw new Error("HTTP " + e.status);
    var t;
    try {
      t = JSON.parse(String(e.text || "{}"));
    } catch (e) {
      throw new Error("上游返回非有效 JSON");
    }
    return t;
  });
}
function mapCard(e) {
  if (!e) return null;
  var t = Number(e.id);
  if (!isSafeId(t)) return null;
  var r = String(e.slug || e.detailSlug || "").trim();
  r && saveIdMap(t, r);
  var a = Math.max(1, toInt(e.episodes || e.latestEpisode, 1)),
    i = Number(e.score);
  i > 10 && (i /= 10);
  var n = [];
  return Array.isArray(e.genres) && (n = e.genres.map(String).filter(Boolean).slice(0, 8)), e.category && n.unshift(String(e.category)), {
    id: t,
    title: String(e.title || e.titleRomaji || e.titleNative || t).trim(),
    cover: absHttpsUrl(e.cover || ""),
    description: String(e.description || "").trim().slice(0, 400),
    tags: n,
    score: i || 0,
    episode_count: a,
    total_episodes: Math.max(a, toInt(e.episodes, a)),
    hot: Math.round(Number(e.popularity) || 0),
    like_count: 0,
    collect_count: 0,
    comment_count: 0,
    is_finished: /FINISHED|COMPLETED/i.test(String(e.status || "")),
    is_original: 0
  };
}
function pageFromArray(e, t, r, a) {
  var i = (e || []).map(mapCard).filter(Boolean),
    n = toInt(a, i.length),
    o = n > 0 ? Math.max(1, Math.ceil(n / r)) : i.length > 0 ? 1 : 0;
  return t > o && o > 0 && (i = []), {
    items: i,
    pagination: {
      page: t,
      pages: o,
      size: r,
      total: n
    }
  };
}
function homeSection(e, t) {
  var r = Math.max(1, toInt(e && e.page, 1)),
    a = Math.min(40, Math.max(1, toInt(e && e.size, 20)));
  return ykFetchJson("/v1/home?play=TW").then(function (e) {
    var i = e[t] || e.airing || e.newest || [],
      n = (r - 1) * a;
    return pageFromArray(i.slice(n, n + a), r, a, i.length);
  });
}
function loadVisitorData() {
  try {
    var e = host.storage.get(VD_KEY);
    if (!e) return "";
    var t = JSON.parse(e);
    if (!t || "string" != typeof t.v || !t.v) return "";
    var r = Date.now() - (Number(t.t) || 0);
    return r < 0 || r > VD_TTL ? "" : t.v;
  } catch (e) {
    return "";
  }
}
function saveVisitorData(e) {
  var t = String(e || "").trim();
  if (!(!t || t.length < 16 || t.length > 2048)) try {
    host.storage.set(VD_KEY, JSON.stringify({
      v: t,
      t: Date.now()
    }));
  } catch (e) {}
}
function clearVisitorData() {
  try {
    host.storage.set(VD_KEY, null);
  } catch (e) {}
}
function ctxOf(e, t) {
  var r = CLIENTS[e] || CLIENTS.web,
    a = {
      clientName: r.name,
      clientVersion: r.ver,
      hl: "zh-TW",
      gl: "TW"
    };
  for (var i in t && (a.visitorData = t), r.extra) Object.prototype.hasOwnProperty.call(r.extra, i) && (a[i] = r.extra[i]);
  return {
    client: a
  };
}
function apiPost(e, t, r, a) {
  var i = CLIENTS[e] || CLIENTS.web,
    n = "string" == typeof a ? a : "",
    o = {
      context: ctxOf(e, n)
    };
  for (var s in r) Object.prototype.hasOwnProperty.call(r, s) && (o[s] = r[s]);
  var l = {
    "Content-Type": "application/json",
    "User-Agent": i.ua,
    "X-YouTube-Client-Name": i.cid,
    "X-YouTube-Client-Version": i.ver
  };
  return "web" === e && (l.Accept = "application/json", l["Accept-Language"] = "zh-TW,zh;q=0.9,en;q=0.8", l.Origin = getYtBase()), n && (l["X-Goog-Visitor-Id"] = n), host.fetchAsync({
    url: getYtBase() + "/youtubei/v1/" + t + "?prettyPrint=false",
    method: "POST",
    headers: l,
    body: JSON.stringify(o),
    timeoutMs: 12e3
  }).then(function (e) {
    if (!e.ok) throw new Error("HTTP " + e.status);
    var t;
    try {
      t = JSON.parse(String(e.text || "{}"));
    } catch (e) {
      throw new Error("上游返回非有效 JSON");
    }
    return t;
  });
}
function mintVisitorData() {
  return apiPost("vr", "visitor_id", {}, "").then(function (e) {
    var t = e && e.responseContext && e.responseContext.visitorData;
    return "string" == typeof t && t ? (saveVisitorData(t), t) : "";
  }, function () {
    return "";
  });
}
function ensureVisitorData() {
  var e = loadVisitorData();
  return e ? Promise.resolve(e) : mintVisitorData();
}
function isPlayable(e) {
  var t = e && e.playabilityStatus;
  return Boolean(t && "OK" === String(t.status || ""));
}
function reasonOf(e) {
  var t = e && e.playabilityStatus;
  return t ? String(t.reason || "") : "";
}
function getHlsUrl(e) {
  var t = e && e.streamingData && "string" == typeof e.streamingData.hlsManifestUrl ? e.streamingData.hlsManifestUrl.trim() : "";
  return /^https:\/\//i.test(t) ? t : "";
}
function videoCodecRank(e, t, r) {
  var a = String(e || "").toLowerCase();
  return t <= 1080 ? a.indexOf("avc1") >= 0 ? 300 : a.indexOf("vp09") >= 0 || a.indexOf("vp9") >= 0 ? 200 : a.indexOf("hvc1") >= 0 || a.indexOf("hev1") >= 0 ? 160 : a.indexOf("av01") >= 0 ? 100 : 50 : r ? a.indexOf("avc1") >= 0 ? 300 : a.indexOf("hvc1") >= 0 || a.indexOf("hev1") >= 0 ? 260 : a.indexOf("vp09") >= 0 || a.indexOf("vp9") >= 0 ? 240 : a.indexOf("av01") >= 0 ? 200 : 50 : a.indexOf("vp09") >= 0 || a.indexOf("vp9") >= 0 ? 300 : a.indexOf("hvc1") >= 0 || a.indexOf("hev1") >= 0 ? 250 : a.indexOf("avc1") >= 0 ? 220 : a.indexOf("av01") >= 0 ? 180 : 50;
}
function audioCodecRank(e) {
  var t = String(e || "").toLowerCase();
  return t.indexOf("mp4a.40.2") >= 0 ? 20 : t.indexOf("mp4a.40.5") >= 0 ? 10 : 5;
}
function qualityBadgeFor(e, t) {
  var r = String(t || "").toUpperCase();
  return r && "SDR" !== r ? "HDR" : e >= 48 ? "60fps" : "";
}
function appendRangeParam(e, t, r) {
  var a = String(e || "");
  return /[?&]range=/i.test(a) ? a.replace(/([?&]range=)[^&]*/i, "$1" + t + "-" + r) : a + (a.indexOf("?") >= 0 ? "&" : "?") + "range=" + t + "-" + r;
}
function extractCodecs(e) {
  var t = String(e || "").match(/codecs="([^"]+)"/i);
  return t ? t[1].trim() : "";
}
function validByteRange(e) {
  if (!e || "object" != typeof e) return null;
  var t = parseInt(e.start, 10),
    r = parseInt(e.end, 10);
  return !isFinite(t) || !isFinite(r) || t < 0 || r < t ? null : {
    start: t,
    end: r
  };
}
function selectAdaptiveTracks(e) {
  var t = e && Array.isArray(e.adaptiveFormats) ? e.adaptiveFormats : [];
  if (!t.length) return null;
  var r,
    a = [],
    i = {};
  for (r = 0; r < t.length; r++) {
    var n = t[r];
    if (n && n.url && /^https:\/\//i.test(String(n.url))) {
      var o = validByteRange(n.initRange),
        s = validByteRange(n.indexRange);
      if (o && s && !(s.end - s.start + 1 > MAX_SIDX_FETCH_BYTES)) {
        var l = String(n.mimeType || ""),
          u = extractCodecs(l),
          d = toInt(n.bitrate || n.averageBitrate);
        if (0 !== l.indexOf("audio/mp4")) {
          if (0 === l.indexOf("video/mp4")) {
            var c = toInt(n.width),
              h = toInt(n.height);
            if (c <= 0 || h <= 0) continue;
            var f = classifyTier(c, h);
            if (f.tier <= 0) continue;
            var p = toInt(n.fps),
              g = videoCodecRank(u, f.tier, !0),
              v = {
                tier: f.tier,
                id: f.id,
                label: f.label,
                itag: toInt(n.itag),
                url: String(n.url),
                codecs: u || "avc1.640028",
                width: c,
                height: h,
                fps: p,
                bitrate: d || 1e6,
                initRange: o,
                indexRange: s,
                score: g
              },
              m = i[f.tier];
            (!m || v.score > m.score || v.score === m.score && v.fps > m.fps || v.score === m.score && v.fps === m.fps && v.bitrate > m.bitrate) && (i[f.tier] = v);
          }
        } else {
          var S = n.audioTrack,
            E = (S && !0 !== S.audioIsDefault ? 0 : 1e4) + (140 === n.itag ? 500 : 139 === n.itag ? 300 : 100) + audioCodecRank(u);
          a.push({
            itag: toInt(n.itag),
            url: String(n.url),
            codecs: u || "mp4a.40.2",
            bitrate: d || 128e3,
            initRange: o,
            indexRange: s,
            score: E
          });
        }
      }
    }
  }
  if (!a.length) return null;
  a.sort(function (e, t) {
    return t.score !== e.score ? t.score - e.score : t.bitrate - e.bitrate;
  });
  var y = a[0],
    A = [];
  for (var T in i) Object.prototype.hasOwnProperty.call(i, T) && A.push(i[T]);
  if (!A.length) return null;
  A.sort(function (e, t) {
    return t.tier - e.tier;
  });
  var I = [];
  for (r = 0; r < A.length; r++) A[r].tier >= 360 && I.push(A[r]);
  var b,
    M = I.length ? I : A;
  if (M.length <= MAX_ADAPTIVE_VIDEOS) b = M;else {
    var O = {};
    for (r = 0; r < M.length; r++) O[M[r].tier] = M[r];
    var U = [M[0].tier, 1440, 1080, 720, 360, 480],
      x = {};
    for (b = [], r = 0; r < U.length && b.length < MAX_ADAPTIVE_VIDEOS; r++) {
      var k = U[r];
      !x[k] && O[k] && (x[k] = !0, b.push(O[k]));
    }
    b.sort(function (e, t) {
      return t.tier - e.tier;
    });
  }
  return {
    audio: y,
    videos: b
  };
}
function readU32(e, t) {
  return (e[t] << 24 | e[t + 1] << 16 | e[t + 2] << 8 | e[t + 3]) >>> 0;
}
function readU64(e, t) {
  return 4294967296 * readU32(e, t) + readU32(e, t + 4);
}
function parseSidxBox(e, t) {
  if (!e || e.length < 32) return null;
  for (var r = 0, a = e.length; r + 8 <= a;) {
    var i = readU32(e, r),
      n = e[r + 4],
      o = e[r + 5],
      s = e[r + 6],
      l = e[r + 7],
      u = 8;
    if (1 === i) {
      if (r + 16 > a) break;
      i = readU64(e, r + 8), u = 16;
    } else 0 === i && (i = a - r);
    var d = Math.min(a, r + i);
    if (115 === n && 105 === o && 100 === s && 120 === l) {
      var c = r + u;
      if (c + 20 > d) return null;
      var h = e[c];
      c += 4;
      var f,
        p = readU32(e, c += 4);
      if (c += 4, !p) return null;
      if (0 === h) {
        if (c + 12 > d) return null;
        f = readU32(e, c += 4), c += 4;
      } else {
        if (c + 20 > d) return null;
        f = readU64(e, c += 8), c += 8;
      }
      var g = e[c += 2] << 8 | e[c + 1];
      if (c += 2, !g) return null;
      for (var v = [], m = t + 1 + f, S = 0; S < g && c + 12 <= d; S++) {
        var E = readU32(e, c),
          y = readU32(e, c + 4);
        c += 12;
        var A = 2147483647 & E;
        !(E >>> 31 & 1) && A > 0 && y > 0 && v.push({
          start: m,
          end: m + A - 1,
          size: A,
          dur: y / p
        }), m += A;
      }
      return v.length ? v : null;
    }
    if (i < 8) break;
    r += i;
  }
  return null;
}
function compactSegmentsIfNeeded(e, t) {
  if (e.length * (String(t || "").length + 42) + 512 <= MAX_CHILD_PL_BYTES) return e;
  for (var r = [], a = null, i = 0; i < e.length; i++) {
    var n = e[i];
    a && a.end + 1 === n.start && a.size + n.size <= MAX_MERGED_SEG_BYTES && a.dur + n.dur <= MAX_MERGED_SEG_SECS ? (a.end = n.end, a.size += n.size, a.dur += n.dur) : (a = {
      start: n.start,
      end: n.end,
      size: n.size,
      dur: n.dur
    }, r.push(a));
  }
  return r;
}
function buildFmp4ChildPlaylist(e, t) {
  var r,
    a = compactSegmentsIfNeeded(t, e.url),
    i = 1;
  for (r = 0; r < a.length; r++) a[r].dur > i && (i = a[r].dur);
  var n = appendRangeParam(e.url, e.initRange.start, e.initRange.end),
    o = ["#EXTM3U", "#EXT-X-VERSION:7", "#EXT-X-TARGETDURATION:" + Math.max(1, Math.ceil(i)), "#EXT-X-MEDIA-SEQUENCE:0", "#EXT-X-PLAYLIST-TYPE:VOD", "#EXT-X-INDEPENDENT-SEGMENTS", '#EXT-X-MAP:URI="' + n + '"'];
  for (r = 0; r < a.length; r++) o.push("#EXTINF:" + a[r].dur.toFixed(3) + ","), o.push(appendRangeParam(e.url, a[r].start, a[r].end));
  o.push("#EXT-X-ENDLIST");
  var s = o.join("\n") + "\n";
  return utf8BytesLen(s) > MAX_CHILD_PL_BYTES ? "" : s;
}
function fetchTrackSidx(e, t) {
  var r = appendRangeParam(e.url, e.indexRange.start, e.indexRange.end);
  return host.fetchAsync({
    url: r,
    method: "GET",
    headers: {
      "User-Agent": t
    },
    responseType: "base64",
    timeoutMs: 6e3
  }).then(function (t) {
    if (!t || !t.ok || !t.bodyBase64) return null;
    var r = parseSidxBox(host.crypto.base64DecodeBytes(t.bodyBase64), e.indexRange.end);
    if (!r || !r.length) return null;
    var a = buildFmp4ChildPlaylist(e, r);
    return a ? {
      track: e,
      playlist: a,
      bytes: utf8BytesLen(a)
    } : null;
  }, function () {
    return null;
  });
}
function buildAdaptiveHlsResult(e, t, r, a, i, n) {
  var o = selectAdaptiveTracks(i);
  if (!o) return Promise.resolve(null);
  var s,
    l = [fetchTrackSidx(o.audio, n)];
  for (s = 0; s < o.videos.length; s++) l.push(fetchTrackSidx(o.videos[s], n));
  return Promise.all(l).then(function (i) {
    var o = i[0];
    if (!o || !o.playlist) return null;
    var l = [];
    for (s = 1; s < i.length; s++) i[s] && i[s].playlist && l.push(i[s]);
    if (!l.length) return null;
    var u = {
        "a.m3u8": o.playlist
      },
      d = o.bytes,
      c = [];
    for (s = 0; s < l.length; s++) {
      var h = l[s];
      if (!(c.length > 0 && d + h.bytes > MAX_TOTAL_INLINE_BYTES)) {
        if (d + h.bytes > MAX_TOTAL_INLINE_BYTES) return null;
        var f = "v_" + h.track.tier + ".m3u8";
        u[f] = h.playlist, d += h.bytes, c.push({
          key: f,
          track: h.track
        });
      }
    }
    if (!c.length) return null;
    var p = '#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="audio",NAME="Default",DEFAULT=YES,AUTOSELECT=YES,URI="a.m3u8"',
      g = ["#EXTM3U", "#EXT-X-VERSION:7", "#EXT-X-INDEPENDENT-SEGMENTS", p],
      v = [],
      m = "";
    for (s = 0; s < c.length; s++) {
      var S = c[s],
        E = S.track,
        y = E.bitrate + o.track.bitrate,
        A = "#EXT-X-STREAM-INF:BANDWIDTH=" + y + ',CODECS="' + E.codecs + "," + o.track.codecs + '",RESOLUTION=' + E.width + "x" + E.height + (E.fps > 0 ? ",FRAME-RATE=" + E.fps : "") + ',AUDIO="audio"';
      g.push(A), g.push(S.key);
      var T = ["#EXTM3U", "#EXT-X-VERSION:7", "#EXT-X-INDEPENDENT-SEGMENTS", p, A, S.key].join("\n") + "\n";
      0 === s && (m = T);
      var I = {
          id: E.id,
          label: E.label,
          playlist: T,
          width: E.width,
          height: E.height,
          bandwidth: y
        },
        b = qualityBadgeFor(E.fps, "SDR");
      b && (I.badge = b), v.push(I);
    }
    var M = g.join("\n") + "\n",
      O = [{
        id: "auto",
        label: "自动",
        badge: "Auto",
        playlist: M,
        isAuto: !0,
        default: !0
      }].concat(v),
      U = {
        id: e,
        ep: t,
        title: String(r || "").trim() || "第 " + t + " 集",
        duration: toInt(a),
        playlist: M,
        playlistHevc: m || M,
        inlinePlaylists: u,
        qualities: O
      };
    return n && (U.headers = {
      "User-Agent": n
    }), U;
  });
}
function pickMuxedFallback(e, t) {
  if (!e || "object" != typeof e) return null;
  for (var r = Array.isArray(e.formats) ? e.formats : [], a = [], i = 0; i < r.length; i++) {
    var n = r[i] || {},
      o = String(n.mimeType || ""),
      s = String(n.codecs || n.mimeType || ""),
      l = !!(n.audioQuality || n.audioChannels || /mp4a|opus|vorbis|aac|audio\//i.test(o + " " + s));
    if (n.url && /^https:\/\//i.test(String(n.url)) && 0 === o.indexOf("video/mp4") && l) {
      var u = toInt(n.height) || 0;
      if (!u && n.qualityLabel) {
        var d = String(n.qualityLabel).match(/(\d+)/);
        d && (u = toInt(d[1]));
      }
      a.push({
        url: String(n.url),
        h: u
      });
    }
  }
  if (!a.length) for (var c = 0; c < r.length; c++) {
    var h = r[c] || {},
      f = String(h.mimeType || "");
    if (h.url && /^https:\/\//i.test(String(h.url)) && 0 === f.indexOf("video/mp4")) {
      var p = toInt(h.height) || 0;
      if (!p && h.qualityLabel) {
        var g = String(h.qualityLabel).match(/(\d+)/);
        g && (p = toInt(g[1]));
      }
      a.push({
        url: String(h.url),
        h: p
      });
    }
  }
  if (a.sort(function (e, t) {
    return t.h - e.h;
  }), !a.length) return null;
  var v = a[0],
    m = a[Math.min(1, a.length - 1)];
  return {
    main: v.url,
    hevc: m && m.url !== v.url ? m.url : "",
    ua: t
  };
}
function classifyTier(e, t) {
  var r = toInt(e),
    a = toInt(t);
  if (r <= 0 && a <= 0) return {
    tier: 0,
    id: "std",
    label: "标清"
  };
  var i = r > 0 && a > 0 ? Math.min(r, a) : Math.max(r, a),
    n = Math.max(r, a);
  return i >= 2160 || n >= 3840 ? {
    tier: 2160,
    id: "2160p",
    label: "4K"
  } : i >= 1440 || n >= 2560 ? {
    tier: 1440,
    id: "1440p",
    label: "2K"
  } : i >= 1080 || n >= 1920 ? {
    tier: 1080,
    id: "1080p",
    label: "1080P"
  } : i >= 720 || n >= 1280 ? {
    tier: 720,
    id: "720p",
    label: "720P"
  } : i >= 480 || n >= 854 ? {
    tier: 480,
    id: "480p",
    label: "480P"
  } : i >= 360 || n >= 640 ? {
    tier: 360,
    id: "360p",
    label: "360P"
  } : i >= 240 || n >= 426 ? {
    tier: 240,
    id: "240p",
    label: "240P"
  } : {
    tier: 144,
    id: "144p",
    label: "144P"
  };
}
function parseHlsAttrs(e) {
  for (var t = {}, r = String(e || ""), a = 0, i = r.length; a < i;) {
    for (; a < i && ("," === r.charAt(a) || " " === r.charAt(a) || "\t" === r.charAt(a));) a++;
    for (var n = a; a < i && "=" !== r.charAt(a) && "," !== r.charAt(a);) a++;
    var o = r.slice(n, a).trim().toUpperCase();
    if (a >= i || "=" !== r.charAt(a)) for (; a < i && "," !== r.charAt(a);) a++;else {
      var s = "";
      if (++a < i && '"' === r.charAt(a)) {
        for (var l = ++a; a < i && '"' !== r.charAt(a);) a++;
        s = r.slice(l, a), a < i && '"' === r.charAt(a) && a++;
      } else {
        for (var u = a; a < i && "," !== r.charAt(a);) a++;
        s = r.slice(u, a).trim();
      }
      o && (t[o] = s);
    }
  }
  return t;
}
function stripSubtitlesAttr(e) {
  return String(e || "").replace(/,SUBTITLES="[^"]*"/gi, "").replace(/SUBTITLES="[^"]*",/gi, "");
}
function ensureDefaultAudioAttrs(e) {
  var t = String(e || "");
  return /DEFAULT=NO/i.test(t) ? t = t.replace(/DEFAULT=NO/gi, "DEFAULT=YES") : /DEFAULT=/i.test(t) || (t += ",DEFAULT=YES"), /AUTOSELECT=NO/i.test(t) ? t = t.replace(/AUTOSELECT=NO/gi, "AUTOSELECT=YES") : /AUTOSELECT=/i.test(t) || (t += ",AUTOSELECT=YES"), /NAME=/i.test(t) || (t += ',NAME="Audio"'), /LANGUAGE=/i.test(t) || (t += ',LANGUAGE="und"'), t;
}
function resolveRelUrl(e, t) {
  var r = String(t || "").trim();
  if (!r) return "";
  if (/^https?:\/\//i.test(r)) return r.replace(/^http:\/\//i, "https://");
  if (0 === r.indexOf("//")) return "https:" + r;
  var a = String(e || "").match(/^(https:\/\/[^\/]+)(\/[^?#]*)?/i);
  if (!a) return absHttpsUrl(r);
  var i = a[1];
  if ("/" === r.charAt(0)) return i + r;
  var n = a[2] || "/",
    o = n.lastIndexOf("/");
  return i + (o >= 0 ? n.slice(0, o + 1) : "/") + r;
}
function parseOfficialHlsMaster(e, t) {
  for (var r = String(e || "").split(/\r?\n/), a = {}, i = [], n = 0; n < r.length; n++) {
    var o = r[n].trim();
    if (o) if (0 === o.indexOf("#EXT-X-MEDIA:")) {
      var s = parseHlsAttrs(o.slice(13));
      if ("AUDIO" === String(s.TYPE || "").toUpperCase() && s["GROUP-ID"]) {
        var l = s["GROUP-ID"];
        a[l] || (a[l] = []);
        var u = o;
        s.URI && !/^https?:\/\//i.test(s.URI) && (u = o.replace(/URI="[^"]*"/i, 'URI="' + resolveRelUrl(t, s.URI) + '"')), a[l].push({
          line: u,
          isDefault: "YES" === String(s.DEFAULT || "").toUpperCase(),
          autoSelect: "YES" === String(s.AUTOSELECT || "").toUpperCase()
        });
      }
    } else if (0 === o.indexOf("#EXT-X-STREAM-INF:")) {
      for (var d = "", c = n + 1; c < r.length; c++) {
        var h = r[c].trim();
        if (h) {
          if ("#" === h.charAt(0)) break;
          d = resolveRelUrl(t, h), n = c;
          break;
        }
      }
      if (!d || !/^https:\/\//i.test(d)) continue;
      var f = parseHlsAttrs(o.slice(18)),
        p = String(f.RESOLUTION || "").match(/^(\d+)x(\d+)$/i),
        g = p ? toInt(p[1]) : 0,
        v = p ? toInt(p[2]) : 0,
        m = toInt(f.BANDWIDTH),
        S = Math.round(parseFloat(f["FRAME-RATE"] || "0") || 0),
        E = String(f.CODECS || ""),
        y = String(f["VIDEO-RANGE"] || "SDR"),
        A = String(f.AUDIO || ""),
        T = classifyTier(g, v);
      if (T.tier <= 0) continue;
      i.push({
        tier: T.tier,
        id: T.id,
        label: T.label,
        width: g,
        height: v,
        bandwidth: m,
        fps: S,
        codecs: E,
        videoRange: y,
        audioGroup: A,
        infLine: stripSubtitlesAttr(o),
        uri: d
      });
    }
  }
  if (!i.length) return null;
  for (var I = {}, b = 0; b < i.length; b++) {
    var M = i[b],
      O = I[M.tier];
    (!O || M.bandwidth > O.bandwidth) && (I[M.tier] = M);
  }
  var U = [];
  for (var x in I) Object.prototype.hasOwnProperty.call(I, x) && U.push(I[x]);
  U.sort(function (e, t) {
    return t.tier - e.tier;
  });
  for (var k = [], D = 0; D < U.length; D++) U[D].tier >= 360 && k.push(U[D]);
  function _(e) {
    var t = e ? a[e] : null;
    if (!t || !t.length) return "";
    for (var r = 0; r < t.length; r++) if (t[r].isDefault) return t[r].line;
    for (var i = 0; i < t.length; i++) if (t[i].autoSelect) return ensureDefaultAudioAttrs(t[i].line);
    return ensureDefaultAudioAttrs(t[0].line);
  }
  k.length || (k = U), k = k.slice(0, 12);
  var R = [],
    N = "",
    w = !1;
  for (var C in a) if (Object.prototype.hasOwnProperty.call(a, C) && a[C].length) {
    w = !0;
    break;
  }
  for (var L = 0; L < k.length; L++) {
    var P = k[L],
      B = _(P.audioGroup),
      X = ["#EXTM3U", "#EXT-X-INDEPENDENT-SEGMENTS"];
    B && (X.push(B), w = !0), X.push(P.infLine), X.push(P.uri);
    var F = X.join("\n") + "\n";
    N || (N = F);
    var V = {
      id: P.id,
      label: P.label,
      url: P.uri,
      playlist: F,
      playlistBaseUrl: t,
      default: !1
    };
    P.width > 0 && (V.width = P.width), P.height > 0 && (V.height = P.height), P.bandwidth > 0 && (V.bandwidth = P.bandwidth), P.fps >= 48 && (V.badge = "60fps"), R.push(V);
  }
  return R.length ? (R[0].default = !0, {
    qualities: R,
    topPlaylist: N,
    hasAudio: w
  }) : (R.push({
    id: "auto",
    label: "自动",
    badge: "Auto",
    url: t,
    isAuto: !0,
    default: !0
  }), {
    qualities: R,
    topPlaylist: "",
    hasAudio: !1
  });
}
function buildOfficialHlsResult(e, t, r, a, i, n) {
  var o = {
    id: e,
    ep: t,
    title: String(r || "").trim() || "第 " + t + " 集",
    duration: toInt(a),
    video_url: i,
    streams: {
      main: i
    }
  };
  return n && (o.headers = {
    "User-Agent": n
  }), host.fetchAsync({
    url: i,
    method: "GET",
    headers: {
      "User-Agent": n || WEB_UA
    },
    timeoutMs: 8e3
  }).then(function (e) {
    var t = String(e && e.text || "");
    if (e && e.ok && 0 === t.indexOf("#EXTM3U")) try {
      var r = parseOfficialHlsMaster(t, i);
      r && r.qualities && r.qualities.length >= 1 && (o.qualities = r.qualities, r.topPlaylist && (o.playlistHevc = r.topPlaylist, o.playlistBaseUrl = i));
    } catch (e) {}
    return o;
  }, function () {
    return o;
  });
}
function formatMp4Result(e, t, r, a, i) {
  if (!i || !i.main || !/^https:\/\//i.test(String(i.main))) throw makeUserError("同封 MP4 地址無效");
  var n = String(i.main),
    o = {
      main: n
    };
  i.hevc && i.hevc !== n && /^https:\/\//i.test(String(i.hevc)) && (o.hevc = String(i.hevc));
  var s = {
    id: e,
    ep: t,
    title: String(r || "").trim() || "第 " + t + " 集",
    duration: toInt(a),
    video_url: n,
    streams: o
  };
  return o.hevc && (s.video_url_hevc = o.hevc), i.ua && (s.headers = {
    "User-Agent": String(i.ua)
  }), s;
}
function fetchPlayerWith(e, t, r) {
  var a = CLIENTS[e];
  return apiPost(e, "player", {
    videoId: t,
    contentCheckOk: !0,
    racyCheckOk: !0
  }, r).then(function (t) {
    var r = isPlayable(t);
    return {
      kind: e,
      ua: a.ua,
      ok: r,
      data: t,
      hls: r ? getHlsUrl(t) : "",
      hasAdaptive: r && Boolean(selectAdaptiveTracks(t.streamingData)),
      muxed: r ? pickMuxedFallback(t.streamingData, a.ua) : null
    };
  }, function () {
    return {
      kind: e,
      ua: a.ua,
      ok: !1,
      data: null,
      hls: "",
      hasAdaptive: !1,
      muxed: null
    };
  });
}
function resolvePlaybackData(e) {
  function t(a, i) {
    return Promise.all([fetchPlayerWith("visionos", e, a), fetchPlayerWith("ios", e, a)]).then(function (e) {
      var n = e[0],
        o = e[1];
      if (n && n.hls) return {
        mode: "hls",
        primary: n,
        fallbackMuxed: o && o.muxed || n && n.muxed
      };
      if (o && o.hls) return {
        mode: "hls",
        primary: o,
        fallbackMuxed: n && n.muxed || o && o.muxed
      };
      if (n && n.hasAdaptive) return {
        mode: "adaptive",
        primary: n,
        fallbackMuxed: o && o.muxed || n && n.muxed
      };
      if (o && o.hasAdaptive) return {
        mode: "adaptive",
        primary: o,
        fallbackMuxed: n && n.muxed || o && o.muxed
      };
      var s = reasonOf(n && n.data) || reasonOf(o && o.data);
      return i && /bot|sign in/i.test(s || "") ? (clearVisitorData(), mintVisitorData().then(function (e) {
        return e && e !== a ? t(e, !1) : r(a || e, n, o);
      })) : r(a, n, o);
    });
  }
  function r(t, r, a) {
    return Promise.all([fetchPlayerWith("vr", e, t), fetchPlayerWith("android", e, t)]).then(function (e) {
      var t = e[0],
        i = e[1],
        n = i && i.muxed || t && t.muxed || a && a.muxed || r && r.muxed;
      if (t && t.hls) return {
        mode: "hls",
        primary: t,
        fallbackMuxed: n
      };
      if (i && i.hls) return {
        mode: "hls",
        primary: i,
        fallbackMuxed: n
      };
      if (t && t.hasAdaptive) return {
        mode: "adaptive",
        primary: t,
        fallbackMuxed: n
      };
      if (i && i.hasAdaptive) return {
        mode: "adaptive",
        primary: i,
        fallbackMuxed: n
      };
      if (r && r.hasAdaptive) return {
        mode: "adaptive",
        primary: r,
        fallbackMuxed: n
      };
      if (a && a.hasAdaptive) return {
        mode: "adaptive",
        primary: a,
        fallbackMuxed: n
      };
      if (n) return {
        mode: "mp4",
        primary: i && i.muxed ? i : t && t.muxed ? t : a && a.muxed ? a : r,
        fallbackMuxed: n
      };
      var o = reasonOf(r && r.data) || reasonOf(t && t.data) || reasonOf(a && a.data) || reasonOf(i && i.data);
      return /bot|sign in/i.test(o || "") && clearVisitorData(), {
        mode: "none",
        primary: r && r.data ? r : t,
        fallbackMuxed: null
      };
    });
  }
  return ensureVisitorData().then(function (e) {
    return t(e, !0);
  });
}
function finalizeResolvedPlayback(e, t, r, a, i, n) {
  if (!n || "none" === n.mode) {
    var o = reasonOf(n && n.primary && n.primary.data);
    if (/bot|sign in/i.test(o || "")) throw makeUserError("當前出口觸發了 YouTube 人機驗證，請切換代理節點或稍後重試");
    throw makeUserError(o || "未取到可用的播放直鏈");
  }
  var s = n.primary,
    l = s && s.data && s.data.videoDetails || {},
    u = l.title || r,
    d = l.lengthSeconds || a;
  if ("hls" === n.mode && s && s.hls) return buildOfficialHlsResult(e, t, u, d, s.hls, s.ua);
  if ("adaptive" === n.mode && s && s.data && s.data.streamingData) return buildAdaptiveHlsResult(e, t, u, d, s.data.streamingData, s.ua).then(function (r) {
    if (r) return r;
    if (n.fallbackMuxed) return formatMp4Result(e, t, u, d, n.fallbackMuxed);
    throw makeUserError("未能解析自適應分段播放列表");
  });
  if (n.fallbackMuxed) return Promise.resolve(formatMp4Result(e, t, u, d, n.fallbackMuxed));
  if ("mp4" === n.mode && n.fallbackMuxed) return Promise.resolve(formatMp4Result(e, t, u, d, n.fallbackMuxed));
  throw makeUserError("未取到可用的播放直鏈");
}
function buildDetailFromWatch(e, t) {
  var r = t.detail || t;
  if (!r || !r.id) throw makeUserError("詳情載入失敗");
  var a = String(r.slug || "").trim();
  a && saveIdMap(e, a);
  for (var i = Array.isArray(r.seasons) ? r.seasons : [], n = [], o = {}, s = i.length > 1, l = 0; l < i.length; l++) {
    var u = i[l] || {},
      d = u.episodes || [],
      c = String(u.label || "").trim(),
      h = toInt(u.season, l + 1);
    c || (c = "第 " + h + " 季");
    for (var f = 0; f < d.length; f++) {
      for (var p = d[f], g = toInt(p.ep, f + 1), v = s ? 100 * h + g : g, m = p.versions || [], S = "", E = "", y = 0; y < m.length; y++) if (m[y] && m[y].videoId && 11 === String(m[y].videoId).length) {
        var A = String(m[y].title || "");
        if (!/超譯/.test(A)) {
          S = String(m[y].videoId), E = String(m[y].channel || "");
          break;
        }
      }
      if (!S) for (var T = 0; T < m.length; T++) if (m[T] && m[T].videoId && 11 === String(m[T].videoId).length) {
        S = String(m[T].videoId), E = String(m[T].channel || "");
        break;
      }
      S && (o[String(v)] = S);
      var I = s ? c + " 第 " + g + " 集" : "第 " + g + " 集";
      E && (I += " · " + E), n.push({
        ep_num: v,
        title: I,
        duration: 0,
        status: 1
      });
    }
  }
  var b = Array.isArray(r.others) ? r.others : [];
  if (0 === n.length && b.length) for (var M = 0; M < b.length; M++) {
    var O = b[M] || {},
      U = String(O.videoId || "").trim();
    if (U && 11 === U.length) {
      var x = M + 1;
      o[String(x)] = U;
      var k = String(O.title || "").trim();
      k || (k = "movie" === String(O.kind || "").toLowerCase() ? "正片" : "第 " + x + " 集"), O.channel && (k += " · " + String(O.channel)), n.push({
        ep_num: x,
        title: k.slice(0, 120),
        duration: 0,
        status: 1
      });
    }
  } else if (b.length && 0 === Object.keys(o).length) for (var D = 0; D < b.length; D++) {
    var _ = b[D] || {},
      R = String(_.videoId || "").trim();
    if (R && 11 === R.length) {
      var N = n.length + 1;
      o[String(N)] = R;
      var w = String(_.title || "正片").trim().slice(0, 120);
      n.push({
        ep_num: N,
        title: w,
        duration: 0,
        status: 1
      });
    }
  }
  if (n.sort(function (e, t) {
    return e.ep_num - t.ep_num;
  }), 0 === n.length) for (var C = Math.max(1, toInt(r.episodes || r.latestEpisode, 1)), L = 1; L <= C; L++) n.push({
    ep_num: L,
    title: "第 " + L + " 集",
    duration: 0,
    status: 1
  });
  Object.keys(o).length && saveEpMap(e, o);
  var P = [];
  Array.isArray(r.genres) && (P = r.genres.map(String).filter(Boolean)), r.category && P.unshift(String(r.category));
  var B = Number(r.score);
  return B > 10 && (B /= 10), {
    id: e,
    title: String(r.title || r.titleRomaji || e).trim(),
    description: String(r.description || "").trim(),
    cover: absHttpsUrl(r.cover || ""),
    tags: P.slice(0, 12),
    score: B || 0,
    episode_count: n.length,
    total_episodes: Math.max(n.length, toInt(r.episodes, n.length)),
    episodes: n,
    counts: {
      collect: 0,
      comment: 0,
      hot: Math.round(Number(r.popularity) || 0),
      like: 0
    },
    author: {
      id: 0,
      name: String(r.studio || r.channels && r.channels[0] || "YOKAR").trim(),
      avatar: ""
    },
    duration: 0,
    is_finished: /FINISHED|COMPLETED/i.test(String(r.status || "")),
    is_original: 0
  };
}
function fetchDetailBySlug(e, t) {
  return ykFetchJson("/v1/watch/" + encodeURIComponent(t) + "?play=TW").then(function (t) {
    return buildDetailFromWatch(e, t);
  });
}
function resolveVideoIdForEp(e, t) {
  var r = loadEpMap(e);
  if (r && r[String(t)]) return Promise.resolve(r[String(t)]);
  var a = loadSlug(e);
  return a ? ykFetchJson("/v1/watch/" + encodeURIComponent(a) + "?play=TW").then(function (r) {
    buildDetailFromWatch(e, r);
    var a = loadEpMap(e);
    if (a && a[String(t)]) return a[String(t)];
    throw makeUserError("該集沒有可用的 YouTube videoId");
  }) : ykFetchJson("/v1/home?play=TW").then(function (r) {
    for (var i = [].concat(r.airing || [], r.newest || [], r.popular || [], r.recommended || [], r.hero || []), n = 0; n < i.length; n++) if (Number(i[n].id) === e) {
      (a = String(i[n].slug || i[n].detailSlug || "")) && saveIdMap(e, a);
      break;
    }
    if (!a) throw makeUserError("找不到該影片（請先從列表進入以建立映射）");
    return ykFetchJson("/v1/watch/" + encodeURIComponent(a) + "?play=TW").then(function (r) {
      buildDetailFromWatch(e, r);
      var a = loadEpMap(e);
      if (a && a[String(t)]) return a[String(t)];
      throw makeUserError("該集沒有可用的 YouTube videoId");
    });
  });
}
function scheduleWeekdayKey(e) {
  var t = toInt(e, -999);
  if (-1 === t) return "irregular";
  return {
    0: "sun",
    1: "mon",
    2: "tue",
    3: "wed",
    4: "thu",
    5: "fri",
    6: "sat"
  }[t] || "irregular";
}
function todayWeekdayKey() {
  var e = new Date();
  return {
    0: "sun",
    1: "mon",
    2: "tue",
    3: "wed",
    4: "thu",
    5: "fri",
    6: "sat"
  }[new Date(e.getTime() + 288e5).getUTCDay()] || "all";
}
module.exports = {
  init: function () {
    return {
      ok: !0
    };
  },
  home: function (e) {
    return homeSection(e, "airing");
  },
  search: function (e) {
    var t = String(e && e.q || "").trim(),
      r = Math.max(1, toInt(e && e.page, 1)),
      a = Math.min(40, Math.max(1, toInt(e && e.size, 20)));
    return t ? ykFetchJson("/v1/anime?q=" + encodeURIComponent(t) + "&page=" + r + "&size=" + a + "&play=TW").then(function (e) {
      var i = (e.items || []).map(mapCard).filter(Boolean),
        n = toInt(e.total, i.length),
        o = n > 0 ? Math.max(1, Math.ceil(n / a)) : i.length ? 1 : 0;
      return {
        keyword: t,
        items: i,
        pagination: {
          page: r,
          pages: o,
          size: a,
          total: n
        }
      };
    }) : {
      keyword: "",
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: a,
        total: 0
      }
    };
  },
  category: function (e) {
    var t = String(e && e.cate || "all").toLowerCase(),
      r = Math.max(1, toInt(e && e.page, 1)),
      a = Math.min(40, Math.max(1, toInt(e && e.size, 20))),
      i = String(e && e.sort || "all").trim(),
      n = String(e && (e.order || e.sort) || "new").toLowerCase(),
      o = {
        all: 1,
        action: "Action",
        adventure: "Adventure",
        comedy: "Comedy",
        romance: "Romance",
        fantasy: "Fantasy",
        thriller: "Thriller",
        supernatural: "Supernatural",
        mystery: "Mystery",
        horror: "Horror",
        "sci-fi": "Sci-Fi",
        scifi: "Sci-Fi",
        "slice of life": "Slice of Life",
        slice: "Slice of Life",
        drama: "Drama",
        psychological: "Psychological",
        sports: "Sports",
        music: "Music",
        mecha: "Mecha"
      },
      s = {
        Action: "Action",
        Adventure: "Adventure",
        Comedy: "Comedy",
        Romance: "Romance",
        Fantasy: "Fantasy",
        Thriller: "Thriller",
        Supernatural: "Supernatural",
        Mystery: "Mystery",
        Horror: "Horror",
        "Sci-Fi": "Sci-Fi",
        "Slice of Life": "Slice of Life",
        Drama: "Drama",
        Psychological: "Psychological",
        Sports: "Sports",
        Music: "Music",
        Mecha: "Mecha",
        all: "",
        All: "",
        全部: ""
      },
      l = "",
      u = "",
      d = "";
    if (0 === i.indexOf("fmt:") ? (u = i.slice(4).toUpperCase(), n = String(e && e.order || "new").toLowerCase()) : 0 === i.indexOf("reg:") ? (d = i.slice(4).toUpperCase(), n = String(e && e.order || "new").toLowerCase()) : void 0 !== s[i] ? (l = s[i] || "", n = String(e && e.order || "new").toLowerCase()) : o[i.toLowerCase()] && "all" !== i.toLowerCase() ? (l = o[i.toLowerCase()], n = String(e && e.order || "new").toLowerCase()) : /^(TV|MOVIE|ONA|OVA)$/i.test(i) ? (u = i.toUpperCase(), n = String(e && e.order || "new").toLowerCase()) : /^(TW|JP|CN|US|OTHER)$/i.test(i) ? (d = i.toUpperCase(), n = String(e && e.order || "new").toLowerCase()) : (n = i.toLowerCase(), l = ""), "latest" === n && (n = "new"), "views" !== n && "hot" !== n && "popular" !== n || (n = "score"), "new" !== n && "score" !== n && (n = "new"), "airing" === t || "newest" === t || "popular" === t ||
     "recommended" === t) return homeSection(e, "newest" === t ? "newest" : t);
    if ("schedule" === t || "新番時間表" === t || "timetable" === t) {
      var c = String(e && e.sort || "all").trim().toLowerCase();
      "本季" !== c && "全部" !== c || (c = "all"), "今天" === c && (c = "today"), "不定時" === c && (c = "irregular");
      var h = {
        週一: "mon",
        周一: "mon",
        星期一: "mon",
        週二: "tue",
        周二: "tue",
        星期二: "tue",
        週三: "wed",
        周三: "wed",
        星期三: "wed",
        週四: "thu",
        周四: "thu",
        星期四: "thu",
        週五: "fri",
        周五: "fri",
        星期五: "fri",
        週六: "sat",
        周六: "sat",
        星期六: "sat",
        週日: "sun",
        周日: "sun",
        星期日: "sun",
        星期天: "sun"
      };
      return h[c] && (c = h[c]), "today" === c && (c = todayWeekdayKey()), ykFetchJson("/v1/schedule?play=TW").then(function (e) {
        var t = e.items || [];
        c && "all" !== c && (t = t.filter(function (e) {
          return scheduleWeekdayKey(e && e.weekday) === c;
        })), t = t.slice().sort(function (e, t) {
          var r = String(e && e.time || ""),
            a = String(t && t.time || "");
          return r < a ? -1 : r > a ? 1 : 0;
        });
        var i = (r - 1) * a,
          n = t.slice(i, i + a).map(mapCard).filter(Boolean),
          o = t.length,
          s = o > 0 ? Math.max(1, Math.ceil(o / a)) : n.length ? 1 : 0;
        return {
          items: n,
          pagination: {
            page: r,
            pages: s,
            size: a,
            total: o
          }
        };
      });
    }
    var f = ["page=" + r, "size=" + a, "sort=" + encodeURIComponent(n), "play=TW"];
    return "movie" === t || "anime" === t || "drama" === t ? f.push("type=" + encodeURIComponent(t)) : "電影" === t ? f.push("type=movie") : "動漫" === t ? f.push("type=anime") : "戲劇" === t && f.push("type=drama"), u && f.push("format=" + encodeURIComponent(u)), d && f.push("region=" + encodeURIComponent(d)), l && f.push("genre=" + encodeURIComponent(l)), ykFetchJson("/v1/anime?" + f.join("&")).then(function (e) {
      var t = (e.items || []).map(mapCard).filter(Boolean),
        i = toInt(e.total, t.length),
        n = i > 0 ? Math.max(1, Math.ceil(i / a)) : t.length ? 1 : 0;
      return {
        items: t,
        pagination: {
          page: r,
          pages: n,
          size: a,
          total: i
        }
      };
    });
  },
  tags: function () {
    for (var e = [], t = 0; t < GENRE_LIST.length; t++) e.push({
      id: t + 1,
      name: GENRE_LIST[t].name,
      slug: GENRE_LIST[t].id,
      video_count: 0,
      hot_score: GENRE_LIST.length - t
    });
    return {
      categories: [{
        id: 1,
        name: "作品類型",
        sort: 1,
        tags: e
      }]
    };
  },
  hotTags: function () {
    return {
      items: GENRE_LIST.slice(0, 12).map(function (e) {
        return {
          name: e.name,
          slug: e.id
        };
      })
    };
  },
  tagVideos: function (e) {
    var t = String(e && e.tag || "").trim(),
      r = Math.max(1, toInt(e && e.page, 1)),
      a = Math.min(40, Math.max(1, toInt(e && e.size, 20))),
      i = String(e && (e.sort || e.order) || "new").toLowerCase();
    "latest" === i && (i = "new"), "views" !== i && "hot" !== i && "popular" !== i || (i = "score"), "new" !== i && "score" !== i && (i = "new");
    for (var n = t, o = 0; o < GENRE_LIST.length; o++) if (GENRE_LIST[o].id === t || GENRE_LIST[o].name === t) {
      n = GENRE_LIST[o].id;
      break;
    }
    return n ? ykFetchJson("/v1/anime?genre=" + encodeURIComponent(n) + "&page=" + r + "&size=" + a + "&sort=" + encodeURIComponent(i) + "&play=TW").then(function (e) {
      var t = (e.items || []).map(mapCard).filter(Boolean),
        i = toInt(e.total, t.length),
        n = i > 0 ? Math.max(1, Math.ceil(i / a)) : t.length ? 1 : 0;
      return {
        items: t,
        pagination: {
          page: r,
          pages: n,
          size: a,
          total: i
        }
      };
    }) : {
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: a,
        total: 0
      }
    };
  },
  detail: function (e) {
    var t = Number(e && e.id);
    if (!isSafeId(t)) throw makeUserError("無效的影片 ID");
    var r = loadSlug(t);
    return r ? fetchDetailBySlug(t, r) : ykFetchJson("/v1/home?play=TW").then(function (e) {
      for (var a = [].concat(e.airing || [], e.newest || [], e.popular || [], e.recommended || [], e.hero || []), i = 0; i < a.length; i++) if (Number(a[i].id) === t) {
        (r = String(a[i].slug || a[i].detailSlug || "")) && saveIdMap(t, r);
        break;
      }
      if (!r) throw makeUserError("找不到該影片（請先從列表進入以建立映射）");
      return fetchDetailBySlug(t, r);
    });
  },
  playback: function (e) {
    var t = Number(e && e.id),
      r = Math.max(1, toInt(e && e.ep, 1));
    if (!isSafeId(t)) throw makeUserError("無效的影片 ID");
    return resolveVideoIdForEp(t, r).then(function (e) {
      if (!e || 11 !== String(e).length) throw makeUserError("該集沒有有效的 YouTube videoId");
      return resolvePlaybackData(e).then(function (a) {
        return finalizeResolvedPlayback(t, r, "第 " + r + " 集", 0, e, a);
      });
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