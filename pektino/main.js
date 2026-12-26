(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "pektino";
var __hgInfo = {
  "name": "Pektino",
  "origins": [
    "https://pektino.com",
    "https://twitter-ero-video-ranking.com"
  ],
  "mediaOrigins": [
    "https://video.twimg.com",
    "https://pbs.twimg.com",
    "https://*.twimg.com",
    "https://pektino.com",
    "https://twitter-ero-video-ranking.com"
  ],
  "publishOrigins": [
    "https://pektino.com",
    "https://twitter-ero-video-ranking.com"
  ],
  "baseUrl": "https://pektino.com",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "direct"
};
var __hgChannels = [
  {
    "id": "ranking",
    "label": "热门榜单"
  },
  {
    "id": "lang",
    "label": "地区语言"
  },
  {
    "id": "duration",
    "label": "时长筛选"
  },
  {
    "id": "featured",
    "label": "热门类型"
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
const PROTOCOL = "pektino-v1.0",
  MIRRORS = ["https://pektino.com", "https://twitter-ero-video-ranking.com"],
  UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36",
  CHALLENGE_ERROR = "Cloudflare 人机验证拦截：当前线路返回验证页，请切换镜像线路或重试",
  STORE_BASE = "pektino:base",
  CD_BUCKET_PREFIX = "pektino:cd:",
  CD_BUCKET_COUNT = 8,
  STORE_DCACHE = "pektino:dcache:v1",
  STORE_TAGS = "pektino:tags:v1",
  STORE_SHOT = "pektino:shot:v1",
  DCACHE_TTL_MS = 3e5,
  TAGS_TTL_MS = 432e5,
  SHOT_TTL_MS = 6e5,
  VALID_SORTS = {
    favorite: 1,
    pv: 1,
    created: 1,
    time: 1
  },
  RANKING_LEAVES = {
    "24小时": {
      range: "timely"
    },
    本周热门: {
      range: "weekly"
    },
    本月热门: {
      range: "monthly"
    },
    历史总榜: {
      range: "all"
    },
    飙升榜: {
      range: "trending",
      fixedOrder: !0
    },
    随机发现: {
      range: "random",
      fixedOrder: !0
    }
  },
  DURATION_LEAVES = {
    "0-5分钟": {
      min: 1,
      max: 300
    },
    "5-15分钟": {
      min: 300,
      max: 900
    },
    "15-30分钟": {
      min: 900,
      max: 1800
    },
    "30-60分钟": {
      min: 1800,
      max: 3600
    },
    "1小时以上": {
      min: 3600,
      max: 0
    }
  },
  LANG_LEAVES = {
    中文: "zh-CN",
    中国: "zh-CN",
    简体中文: "zh-CN",
    日本: "ja",
    日语: "ja",
    繁体中文: "zh-TW",
    台湾: "zh-TW",
    英语: "en",
    欧美: "en",
    韩语: "ko",
    韩国: "ko",
    泰国: "th",
    印尼语: "id",
    法语: "fr",
    德语: "de",
    葡萄牙语: "pt"
  },
  LANG_CODE_LABEL = {
    "zh-CN": "中文",
    "zh-TW": "繁体中文",
    ja: "日本",
    en: "英语",
    ko: "韩语",
    th: "泰国",
    id: "印尼语",
    fr: "法语",
    de: "德语",
    pt: "葡萄牙语",
    es: "西语",
    ru: "俄语",
    ar: "阿语"
  },
  DEFAULT_TAGS = [{
    id: 2,
    code: "shirouto",
    label: "素人",
    isLang: !1,
    aliases: ["业余", "業餘", "amateur"]
  }, {
    id: 3,
    code: "kyonyu",
    label: "巨乳",
    isLang: !1,
    aliases: ["丰胸", "豐胸", "大胸", "大奶", "large bust", "busty"]
  }, {
    id: 12,
    code: "beautiful-girl",
    label: "美少女",
    isLang: !1,
    aliases: ["美女", "颜值", "beautiful girl"]
  }, {
    id: 6,
    code: "jk",
    label: "女高中生",
    isLang: !1,
    aliases: ["女子高生", "jk", "学生", "校园", "校服"]
  }, {
    id: 43,
    code: "cosplay",
    label: "角色扮演",
    isLang: !1,
    aliases: ["コスプレ", "cos", "cosplay", "制服"]
  }, {
    id: 38,
    code: "hamedori",
    label: "自拍",
    isLang: !1,
    aliases: ["自摄", "ハメ撮り", "第一视角", "pov"]
  }, {
    id: 39,
    code: "personal-filming",
    label: "个人拍摄",
    isLang: !1,
    aliases: ["私人拍摄", "個人撮影", "个摄", "私拍"]
  }, {
    id: 40,
    code: "uncensored",
    label: "无码",
    isLang: !1,
    aliases: ["未修饰", "無修正", "无修正", "uncensored"]
  }, {
    id: 11,
    code: "married-woman",
    label: "人妻",
    isLang: !1,
    aliases: ["已婚女性", "少妇", "熟女", "milf"]
  }, {
    id: 19,
    code: "sm",
    label: "SM",
    isLang: !1,
    aliases: ["SM 题材", "sm", "调教", "捆绑", "bdsm"]
  }, {
    id: 27,
    code: "outdoor",
    label: "野外露出",
    isLang: !1,
    aliases: ["户外场景", "野外・露出", "户外", "露出", "outdoor"]
  }, {
    id: 7,
    code: "anime",
    label: "二次元",
    isLang: !1,
    aliases: ["动漫 / 二次元", "アニメ・二次元", "动漫", "动画", "里番", "3d", "hentai"]
  }, {
    id: 15,
    code: "shaved",
    label: "白虎",
    isLang: !1,
    aliases: ["光滑风格", "パイパン", "无毛", "shaved"]
  }, {
    id: 4,
    code: "masturbation",
    label: "自慰",
    isLang: !1,
    aliases: ["自我表达", "オナニー", "自摸", "solo"]
  }, {
    id: 17,
    code: "lolita",
    label: "萝莉系",
    isLang: !1,
    aliases: ["少女系", "ロリ系", "萝莉", "娇小"]
  }, {
    id: 13,
    code: "big-sister",
    label: "御姐",
    isLang: !1,
    aliases: ["姐姐", "お姉さん", "大姐姐"]
  }, {
    id: 14,
    code: "gal",
    label: "辣妹",
    isLang: !1,
    aliases: ["时尚女孩", "ギャル", "黑皮辣妹", "gal"]
  }, {
    id: 16,
    code: "small-breasts",
    label: "贫乳微乳",
    isLang: !1,
    aliases: ["小胸", "貧乳・微乳", "贫乳", "微乳"]
  }, {
    id: 18,
    code: "swimsuit",
    label: "泳装",
    isLang: !1,
    aliases: ["水着", "比基尼", "死库水", "swimsuit"]
  }, {
    id: 8,
    code: "female-teacher",
    label: "女教师",
    isLang: !1,
    aliases: ["女教師", "老师", "teacher"]
  }, {
    id: 9,
    code: "nurse",
    label: "护士",
    isLang: !1,
    aliases: ["看護婦・ナース", "白衣天使", "nurse"]
  }, {
    id: 10,
    code: "female-pervert",
    label: "痴女",
    isLang: !1,
    aliases: ["大胆女性", "主动", "逆推"]
  }, {
    id: 20,
    code: "special-feature",
    label: "企划",
    isLang: !1,
    aliases: ["企画", "综艺", "特别企划"]
  }, {
    id: 21,
    code: "incest",
    label: "家庭主题",
    isLang: !1,
    aliases: ["近親相姦", "乱伦", "兄妹", "母子"]
  }, {
    id: 22,
    code: "rape",
    label: "强推冲突",
    isLang: !1,
    aliases: ["冲突主题", "レイプ", "强迫"]
  }, {
    id: 23,
    code: "molestation",
    label: "痴汉电车",
    isLang: !1,
    aliases: ["骚扰主题", "痴漢", "电车"]
  }, {
    id: 24,
    code: "voyeur",
    label: "偷拍窥视",
    isLang: !1,
    aliases: ["隐藏拍摄", "盗撮・のぞき", "偷拍", "盗摄"]
  }, {
    id: 25,
    code: "pickup",
    label: "搭讪邂逅",
    isLang: !1,
    aliases: ["邂逅", "ナンパ", "搭讪", "街拍"]
  }, {
    id: 26,
    code: "massage",
    label: "按摩",
    isLang: !1,
    aliases: ["マッサージ", "推油", "spa", "massage"]
  }, {
    id: 28,
    code: "orgy",
    label: "多人乱交",
    isLang: !1,
    aliases: ["群体场景", "乱交", "多人", "3p", "orgy"]
  }, {
    id: 29,
    code: "anal",
    label: "后庭",
    isLang: !1,
    aliases: ["背面主题", "アナル", "肛交", "anal"]
  }, {
    id: 30,
    code: "deep-throat",
    label: "深喉",
    isLang: !1,
    aliases: ["深层表达", "イラマチオ", "deepthroat"]
  }, {
    id: 31,
    code: "facial",
    label: "颜射",
    isLang: !1,
    aliases: ["面部艺术", "顔射", "facial"]
  }, {
    id: 32,
    code: "cum-swallowing",
    label: "吞精",
    isLang: !1,
    aliases: ["吞咽主题", "ごっくん"]
  }, {
    id: 33,
    code: "handjob",
    label: "手交",
    isLang: !1,
    aliases: ["手部表演", "手コキ", "打手枪", "handjob"]
  }, {
    id: 34,
    code: "creampie",
    label: "中出",
    isLang: !1,
    aliases: ["内部主题", "中出し", "内射", "creampie"]
  }, {
    id: 35,
    code: "titjob",
    label: "乳交",
    isLang: !1,
    aliases: ["胸部表演", "パイズリ", "夹胸", "titjob"]
  }, {
    id: 36,
    code: "fellatio",
    label: "口交",
    isLang: !1,
    aliases: ["口部艺术", "フェラ", "吹箫", "口活", "blowjob"]
  }, {
    id: 37,
    code: "bukkake",
    label: "颜射泼洒",
    isLang: !1,
    aliases: ["泼洒艺术", "ぶっかけ", "bukkake"]
  }, {
    id: 41,
    code: "gay",
    label: "男娘伪娘",
    isLang: !1,
    aliases: ["男同性恋・男娘", "ゲイ・男の娘", "男娘", "伪娘", "gay", "药娘"]
  }, {
    id: 45,
    code: "zh-CN",
    label: "中文",
    isLang: !0,
    aliases: ["中国", "简体中文", "国产", "国语", "华语", "zh-cn"]
  }, {
    id: 44,
    code: "ja",
    label: "日本",
    isLang: !0,
    aliases: ["日语", "日系", "日本语", "jp", "japan"]
  }, {
    id: 48,
    code: "zh-TW",
    label: "繁体中文",
    isLang: !0,
    aliases: ["繁體中文", "台湾", "港台", "zh-tw"]
  }, {
    id: 47,
    code: "en",
    label: "英语",
    isLang: !0,
    aliases: ["英語", "欧美", "英文", "english"]
  }, {
    id: 49,
    code: "ko",
    label: "韩语",
    isLang: !0,
    aliases: ["韓国語", "韩国", "韩妹", "korean"]
  }, {
    id: 46,
    code: "th",
    label: "泰国",
    isLang: !0,
    aliases: ["タイ", "泰语", "thai"]
  }, {
    id: 50,
    code: "id",
    label: "印尼语",
    isLang: !0,
    aliases: ["インドネシア語", "印尼"]
  }, {
    id: 52,
    code: "fr",
    label: "法语",
    isLang: !0,
    aliases: ["フランス語", "法国"]
  }, {
    id: 53,
    code: "de",
    label: "德语",
    isLang: !0,
    aliases: ["ドイツ語", "德国"]
  }, {
    id: 51,
    code: "pt",
    label: "葡萄牙语",
    isLang: !0,
    aliases: ["ポルトガル語", "巴西"]
  }],
  DEFAULT_TAG_BY_ID = {},
  DEFAULT_TAG_BY_CODE = {};
for (var _ti = 0; _ti < DEFAULT_TAGS.length; _ti++) DEFAULT_TAG_BY_ID[DEFAULT_TAGS[_ti].id] = DEFAULT_TAGS[_ti], DEFAULT_TAG_BY_CODE[DEFAULT_TAGS[_ti].code.toLowerCase()] = DEFAULT_TAGS[_ti];
const AVATAR_COLORS = ["#e05d44", "#2b8a3e", "#1971c2", "#7950f2", "#d6336c", "#0c8599", "#e67700", "#5c940d"];
function trimText(e) {
  return String(e ?? "").replace(/\s+/g, " ").trim();
}
function clampPage(e) {
  return Math.max(1, Math.floor(Number(e) || 1));
}
function clampSize(e, r) {
  return Math.min(100, Math.max(1, Math.floor(Number(e) || r || 24)));
}
function utf8ByteLength(e) {
  for (var r = String(e || ""), t = 0, a = 0; a < r.length; a++) {
    var i = r.charCodeAt(a);
    i < 128 ? t += 1 : i < 2048 ? t += 2 : i >= 55296 && i <= 56319 && a + 1 < r.length ? (t += 4, a += 1) : t += 3;
  }
  return t;
}
function normalizeOrigin(e) {
  var r = String(e || "").trim().replace(/\/+$/, ""),
    t = /^(https:\/\/[^/?#]+)/i.exec(r);
  return t ? t[1].toLowerCase() : "";
}
function buildQuery(e) {
  var r = [];
  for (var t in e) if (Object.prototype.hasOwnProperty.call(e, t)) {
    var a = e[t];
    null != a && "" !== a && r.push(encodeURIComponent(t) + "=" + encodeURIComponent(String(a)));
  }
  return r.join("&");
}
function formatDuration(e) {
  var r = Math.floor(Number(e) || 0);
  if (!(r > 0)) return "";
  var t = Math.floor(r / 3600),
    a = Math.floor(r % 3600 / 60),
    i = r % 60,
    n = function (e) {
      return e < 10 ? "0" + e : String(e);
    };
  return t > 0 ? t + ":" + n(a) + ":" + n(i) : a + ":" + n(i);
}
function formatDateYmd(e) {
  var r = String(e || "").trim();
  if (!r) return "";
  var t = /^(\d{4}-\d{2}-\d{2})/.exec(r);
  return t ? t[1] : r;
}
function formatDateTime(e) {
  var r = String(e || "").trim();
  if (!r) return "";
  var t = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(r);
  return t ? t[1] + " " + t[2] : formatDateYmd(r);
}
function hostTimeoutBudgetMs() {
  try {
    var e = Number(host && host.info && host.info.limits && host.info.limits.timeoutMs);
    if (isFinite(e) && e >= 3e3) return e;
  } catch (e) {}
  return 12e3;
}
function isAbortOrChallengeError(e) {
  var r = String(e && e.message || e || "");
  return r.indexOf("sourceBrowserFetchCancelled") >= 0 || r.indexOf("sourceBrowserFetchTimeout") >= 0 || r.indexOf("SRC_CANCELLED") >= 0 || r.indexOf("SRC_TIMEOUT") >= 0 || r.indexOf("Cloudflare") >= 0 || r.indexOf("人机验证") >= 0;
}
function normalizeSortKey(e) {
  var r = String(e || "").trim();
  return VALID_SORTS[r] ? r : "favorite";
}
function parseResolution(e) {
  var r = /\/(\d{3,4})x(\d{3,4})\//.exec(String(e || ""));
  if (!r) return {
    badge: "",
    orient: "",
    w: 0,
    h: 0
  };
  var t = parseInt(r[1], 10) || 0,
    a = parseInt(r[2], 10) || 0,
    i = Math.min(t, a),
    n = Math.max(t, a),
    o = "";
  return n >= 3e3 || i >= 2e3 ? o = "4K" : n >= 1800 || i >= 1e3 ? o = "1080P" : n >= 1200 || i >= 700 ? o = "720P" : n >= 800 || i >= 460 ? o = "480P" : n > 0 && (o = i + "P"), {
    badge: o,
    orient: a > 1.08 * t ? "竖屏" : t > 1.08 * a ? "横屏" : "",
    w: t,
    h: a
  };
}
function optimizeThumbUrl(e, r) {
  var t = String(e || "").trim();
  if (!t) return {
    cover: "",
    fallbacks: []
  };
  if (/^https?:\/\/pbs\.twimg\.com\//i.test(t)) {
    var a = t.replace(/^http:/i, "https:").split("?")[0],
      i = a + "?format=webp&name=" + (r || "small");
    return {
      cover: i,
      fallbacks: a !== i ? [a] : []
    };
  }
  return {
    cover: t.replace(/^http:/i, "https:"),
    fallbacks: []
  };
}
function storageAvailable() {
  try {
    return "undefined" != typeof host && host && host.storage && "function" == typeof host.storage.get && "function" == typeof host.storage.set;
  } catch (e) {
    return !1;
  }
}
function storageReadJson(e, r) {
  try {
    if (!storageAvailable()) return r;
    var t = host.storage.get(e);
    if (!t) return r;
    var a = JSON.parse(t);
    return a && "object" == typeof a ? a : r;
  } catch (e) {
    return r;
  }
}
function storageWriteJsonMap(e, r, t, a) {
  try {
    if (!storageAvailable()) return !1;
    var i = Object.keys(r);
    if (t > 0 && i.length > t) {
      for (var n = 0; n < i.length - t; n++) delete r[i[n]];
      i = Object.keys(r);
    }
    for (var o = a || 25e3, l = JSON.stringify(r); i.length > 1 && utf8ByteLength(l) > o;) {
      for (var s = Math.max(1, Math.floor(i.length / 5)), d = 0; d < s && i.length > 1; d++) delete r[i.shift()];
      l = JSON.stringify(r);
    }
    return !(utf8ByteLength(l) > 31500) && (host.storage.set(e, l), !0);
  } catch (e) {
    return !1;
  }
}
function storageWriteGzipped(e, r, t) {
  try {
    if (!storageAvailable()) return !1;
    var a = JSON.stringify(r),
      i = t || 26e3;
    if (host.crypto && "function" == typeof host.crypto.gzipCompress) {
      var n = "gz:" + host.crypto.gzipCompress({
        dataUtf8: a,
        level: 6
      }).b64;
      if (utf8ByteLength(n) <= i) return host.storage.set(e, n), !0;
    }
    if (utf8ByteLength(a) <= i) return host.storage.set(e, a), !0;
  } catch (e) {}
  return !1;
}
function storageReadGzipped(e) {
  try {
    if (!storageAvailable()) return null;
    var r = host.storage.get(e);
    if (!r) return null;
    if (0 === r.indexOf("gz:")) {
      if (!host.crypto || "function" != typeof host.crypto.gzipDecompress) return null;
      var t = host.crypto.gzipDecompress({
        dataB64: r.slice(3)
      });
      return JSON.parse(t.text);
    }
    return JSON.parse(r);
  } catch (e) {
    return null;
  }
}
function cdBucketKey(e) {
  return "pektino:cd:" + Math.abs(Math.floor(Number(e) || 0)) % 8;
}
function rememberUrlCds(e) {
  if (storageAvailable() && e && e.length) {
    for (var r = {}, t = 0; t < e.length; t++) {
      var a = e[t];
      if (a) {
        var i = Math.floor(Number(a.id) || 0),
          n = String(a.url_cd || "").trim();
        if (i > 0 && n) {
          var o = cdBucketKey(i);
          r[o] || (r[o] = []), r[o].push({
            id: String(i),
            cd: n
          });
        }
      }
    }
    for (var l in r) if (Object.prototype.hasOwnProperty.call(r, l)) {
      for (var s = storageReadJson(l, {}), d = r[l], u = !1, c = 0; c < d.length; c++) s[d[c].id] !== d[c].cd && (delete s[d[c].id], s[d[c].id] = d[c].cd, u = !0);
      u && storageWriteJsonMap(l, s, 600, 24e3);
    }
  }
}
function lookupCachedUrlCd(e) {
  var r = Math.floor(Number(e) || 0);
  if (!(r > 0)) return "";
  var t = storageReadJson(cdBucketKey(r), {})[String(r)];
  return "string" == typeof t && t ? t : "";
}
function hostBaseUrl() {
  try {
    var e = normalizeOrigin(host && host.info && host.info.baseUrl);
    if (e) return e;
  } catch (e) {}
  return "";
}
function rememberedBase() {
  try {
    if (!storageAvailable()) return "";
    var e = normalizeOrigin(host.storage.get(STORE_BASE));
    if (e && MIRRORS.indexOf(e) >= 0) return e;
  } catch (e) {}
  return "";
}
function rememberBase(e) {
  try {
    var r = normalizeOrigin(e);
    r && storageAvailable() && host.storage.get(STORE_BASE) !== r && host.storage.set(STORE_BASE, r);
  } catch (e) {}
}
function siteBases() {
  var e = [];
  function r(r) {
    var t = normalizeOrigin(r);
    t && e.indexOf(t) < 0 && e.push(t);
  }
  r(hostBaseUrl()), r(rememberedBase());
  for (var t = 0; t < MIRRORS.length; t++) r(MIRRORS[t]);
  return e;
}
function isChallengeResponse(e, r) {
  var t = Number(e) || 0,
    a = String(r || "").slice(0, 8192).toLowerCase();
  return a.indexOf("<title>just a moment") >= 0 || a.indexOf("<title>attention required") >= 0 || a.indexOf("window.__cf_chl_opt") >= 0 || a.indexOf("/orchestrate/chl_") >= 0 || a.indexOf("cf-browser-verification") >= 0 || (403 === t || 429 === t || 503 === t) && (a.indexOf("just a moment") >= 0 || a.indexOf("verify you are human") >= 0 || a.indexOf("cf-turnstile") >= 0 || a.indexOf("cdn-cgi/challenge-platform") >= 0 && a.indexOf("/scripts/jsd") < 0);
}
function tryBrowserJsonFallback(e, r) {
  if ("undefined" == typeof host || !host || "function" != typeof host.browserFetch) return null;
  var t = host.browserFetch({
      url: e + r,
      headers: {
        Accept: "application/json, text/plain, */*",
        Referer: e + "/zh-CN",
        "User-Agent": UA
      },
      timeoutMs: 15e3,
      interactive: !0
    }),
    a = String(t && t.text || "");
  if (isChallengeResponse(t && t.status, a)) throw new Error(CHALLENGE_ERROR);
  if (!t || !t.ok || !a.trim()) throw new Error("HTTP " + (t ? t.status : "?") + " " + e + r);
  var i = JSON.parse(a);
  return rememberBase(e), {
    base: e,
    url: t && t.url || e + r,
    data: i
  };
}
function fetchApiJson(e, r) {
  for (var t = r || {}, a = t.onlyBase ? [normalizeOrigin(t.onlyBase)] : siteBases(), i = t.timeoutMs || Math.min(8e3, Math.max(3e3, hostTimeoutBudgetMs() - 2e3)), n = 0, o = null, l = 0; l < a.length; l++) {
    var s = a[l];
    if (s) {
      var d;
      try {
        d = host.fetch({
          method: "GET",
          url: s + e,
          headers: {
            Accept: "application/json, text/plain, */*",
            Referer: s + "/zh-CN",
            "User-Agent": UA
          },
          timeoutMs: i
        });
      } catch (e) {
        if (isAbortOrChallengeError(e)) throw e;
        o = e;
        continue;
      }
      var u = String(d && d.text || "");
      if (isChallengeResponse(d && d.status, u)) n++, o = new Error(CHALLENGE_ERROR);else if (d && d.ok) {
        var c = u.trim();
        if (!c || "{" !== c.charAt(0) && "[" !== c.charAt(0)) o = new Error("接口未返回合法 JSON：" + s + e);else try {
          var g = JSON.parse(c);
          return rememberBase(s), {
            base: s,
            url: d && d.url || s + e,
            data: g
          };
        } catch (r) {
          o = new Error("JSON 解析失败：" + s + e);
        }
      } else {
        if (d && 404 === d.status && t.allow404) return {
          base: s,
          url: s + e,
          data: null,
          notFound: !0
        };
        o = new Error("HTTP " + (d ? d.status : "?") + " " + s + e);
      }
    }
  }
  if (n > 0 && n >= a.length && !t.noBrowserFallback) {
    var m = tryBrowserJsonFallback(a[0], e);
    if (m) return m;
  }
  if (n >= a.length) throw new Error(CHALLENGE_ERROR);
  throw o || new Error("Pektino 接口无法连接");
}
function fetchApiJsonSingleAsync(e, r, t) {
  try {
    var a = {
        method: "GET",
        url: e + r,
        headers: {
          Accept: "application/json, text/plain, */*",
          Referer: e + "/zh-CN",
          "User-Agent": UA
        },
        timeoutMs: t
      },
      i = "function" == typeof host.fetchAsync ? __hgAwait(host.fetchAsync(a)) : host.fetch(a),
      n = String(i && i.text || "").trim();
    if (!i || !i.ok || !n || isChallengeResponse(i.status, n)) return __hgSyncPromise.resolve(null);
    if ("{" !== n.charAt(0) && "[" !== n.charAt(0)) return __hgSyncPromise.resolve(null);
    try {
      return __hgSyncPromise.resolve(JSON.parse(n));
    } catch (e) {
      return __hgSyncPromise.resolve(null);
    }
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function fetchApiJsonBatchAsync(e, r, t, a) {
  try {
    var i = new Array(r.length);
    if (!r.length) return __hgSyncPromise.resolve(i);
    var n = Math.max(1, Math.min(8, t || 8, r.length)),
      o = 0;
    function l() {
      try {
        for (;;) {
          if (a && Date.now() >= a) return __hgSyncPromise.resolve(undefined);
          var t = o++;
          if (t >= r.length) return __hgSyncPromise.resolve(undefined);
          var n = a ? Math.max(1500, Math.min(6e3, a - Date.now())) : 6e3;
          try {
            i[t] = __hgAwait(fetchApiJsonSingleAsync(e, r[t], n));
          } catch (e) {
            i[t] = null;
          }
        }
      } catch (__hgError) {
        return __hgSyncPromise.reject(__hgError);
      }
      return __hgSyncPromise.resolve(undefined);
    }
    for (var s = [], d = 0; d < n; d++) s.push(l());
    return __hgSyncPromise.resolve((__hgAwait(Promise.all(s)), i));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function normalizeTagRecord(e) {
  var r = Math.floor(Number(e && e.id) || 0),
    t = String(e && e.code || "").trim();
  if (!t) return null;
  var a = DEFAULT_TAG_BY_ID[r] || DEFAULT_TAG_BY_CODE[t.toLowerCase()],
    i = a ? a.label : trimText(e.name_zh_cn || e.name_zh_tw || e.name || t),
    n = Boolean(e.is_language || a && a.isLang),
    o = [];
  function l(e) {
    var r = trimText(e).toLowerCase();
    r && o.indexOf(r) < 0 && o.push(r);
  }
  if (l(t), l(i), l(e.name), l(e.name_zh_cn), l(e.name_zh_tw), l(e.name_en), a && a.aliases) for (var s = 0; s < a.aliases.length; s++) l(a.aliases[s]);
  return {
    id: r > 0 ? r : 1e3 + Math.abs(31 * t.charCodeAt(0) + t.length),
    code: t,
    label: i,
    isLang: n,
    count: Math.floor(Number(e.count) || 0),
    aliases: o
  };
}
function defaultNormalizedTags() {
  for (var e = [], r = 0; r < DEFAULT_TAGS.length; r++) {
    var t = DEFAULT_TAGS[r];
    e.push(normalizeTagRecord({
      id: t.id,
      code: t.code,
      name: t.label,
      name_zh_cn: t.label,
      is_language: t.isLang,
      count: 0
    }));
  }
  return e;
}
function getTagCatalogSync() {
  var e = storageReadGzipped(STORE_TAGS);
  return e && Array.isArray(e.items) && e.items.length ? e.items.map(function (e) {
    var r = DEFAULT_TAG_BY_ID[e[0]] || DEFAULT_TAG_BY_CODE[String(e[1] || "").toLowerCase()];
    return normalizeTagRecord({
      id: e[0],
      code: e[1],
      name: e[2],
      name_zh_cn: e[2],
      is_language: Boolean(e[3]),
      count: e[4] || 0,
      name_en: r ? "" : e[1]
    });
  }).filter(Boolean) : defaultNormalizedTags();
}
function resolveTagByQuery(e) {
  var r = trimText(e).toLowerCase();
  if (!r) return null;
  var t,
    a = getTagCatalogSync();
  for (t = 0; t < a.length; t++) {
    var i = a[t];
    if (i.code.toLowerCase() === r || i.label.toLowerCase() === r || i.aliases.indexOf(r) >= 0) return i;
  }
  if (r.length >= 2) for (t = 0; t < a.length; t++) {
    var n = a[t];
    if (n.label.toLowerCase().indexOf(r) >= 0) return n;
    for (var o = 0; o < n.aliases.length; o++) if (n.aliases[o].length >= 2 && (n.aliases[o].indexOf(r) >= 0 || r.indexOf(n.aliases[o]) >= 0)) return n;
  }
  return null;
}
function tagLabelById(e) {
  var r = Math.floor(Number(e) || 0);
  if (!(r > 0)) return null;
  var t = DEFAULT_TAG_BY_ID[r];
  if (t) return {
    label: t.label,
    code: t.code
  };
  for (var a = getTagCatalogSync(), i = 0; i < a.length; i++) if (a[i].id === r) return {
    label: a[i].label,
    code: a[i].code
  };
  return null;
}
function formatVideoCard(e, r) {
  if (!(e && Number(e.id) > 0)) return null;
  var t = Math.floor(Number(e.id)),
    a = trimText(e.tweet_account),
    i = trimText(e.anime_title),
    n = parseResolution(e.url),
    o = LANG_CODE_LABEL[String(e.saved_from_lang || "").trim()] || "",
    l = formatDuration(Math.floor(Number(e.time) || 0)),
    s = Math.max(0, Math.floor(Number(e.pv) || 0)),
    d = Math.max(0, Math.floor(Number(e.favorite) || 0)),
    u = Math.max(0, Math.floor(Number(null != e.commentCount ? e.commentCount : e._count && e._count.comments) || 0)),
    c = optimizeThumbUrl(e.thumbnail, "small"),
    g = "";
  if (i) g = i;else if (a) {
    var m = [n.badge, n.orient].filter(Boolean).join(" ");
    g = "@" + a + (m ? " · " + m : "");
  } else {
    var f = [o, n.badge, n.orient].filter(Boolean).join(" ");
    g = "X 视频 #" + t + (f ? " · " + f : "");
  }
  var h = [];
  r && h.indexOf(r) < 0 && h.push(r), o && h.indexOf(o) < 0 && h.push(o), n.badge && h.indexOf(n.badge) < 0 && h.push(n.badge);
  var p = {
    id: t,
    title: g,
    cover: c.cover,
    description: "",
    tags: h,
    score: 0,
    episode_count: 1,
    total_episodes: 1,
    duration: l,
    hot: s,
    like_count: d,
    collect_count: d,
    comment_count: u,
    is_finished: !0,
    is_original: 0
  };
  c.fallbacks.length && (p.cover_fallbacks = c.fallbacks);
  var v = formatDateYmd(e.posted_at || e.created_at);
  return v && (p.created_at = v), a && (p.author = {
    id: 0,
    name: "@" + a
  }), p;
}
function formatMediaListResponse(e, r, t, a) {
  var i = Array.isArray(e && e.items) ? e.items : [];
  rememberUrlCds(i);
  for (var n = [], o = 0; o < i.length; o++) {
    var l = formatVideoCard(i[o], a);
    l && n.push(l);
  }
  var s = Math.max(1, Number(e && e.perPage) || t || n.length || 24),
    d = Math.max(n.length, Number(e && e.total) || 0),
    u = Math.max(n.length ? 1 : 0, Number(e && e.lastPage) || (d > 0 ? Math.ceil(d / s) : 0));
  return {
    items: n,
    pagination: {
      page: r,
      pages: u,
      size: s,
      total: d
    },
    total: d,
    page: r,
    size: s,
    hasMore: r < u
  };
}
function queryMediaList(e, r, t, a) {
  var i = {
    range: e.range || "timely",
    page: String(r),
    per_page: String(t),
    category: e.category || "",
    ids: e.ids || "",
    isFilteredOnly: e.isFilteredOnly ? "1" : "0",
    sort: e.sort || "favorite"
  };
  return e.min_time > 0 && (i.min_time = String(e.min_time), i.isFilteredOnly = "1"), e.max_time > 0 && (i.max_time = String(e.max_time), i.isFilteredOnly = "1"), e.lang && (i.lang = e.lang), formatMediaListResponse(fetchApiJson("/api/media?" + buildQuery(i)).data, r, t, a);
}
function formatComments(e) {
  if (!Array.isArray(e)) return [];
  for (var r = [], t = 0; t < e.length; t++) {
    var a = e[t];
    if (a) {
      var i = trimText(a.message);
      if (i) {
        var n = Math.floor(Number(a.id) || t + 1),
          o = 1e5 + n % 9e5,
          l = formatDateTime(a.posted_at);
        r.push({
          id: n,
          user_id: o,
          nickname: "匿名观众 #" + n % 1e4,
          avatar: "",
          avatar_color: AVATAR_COLORS[n % AVATAR_COLORS.length],
          text: i,
          time: l,
          created_at: l,
          like_count: Math.max(0, Math.floor(Number(a.good_count) || 0)),
          liked: !1,
          reply_count: 0,
          reply_id: 0,
          reply_list: []
        });
      }
    }
  }
  return r;
}
function resolveUrlCdForId(e) {
  var r = String(e ?? "").trim();
  if (!r) return {
    id: 0,
    urlCd: "",
    fallbackItem: null
  };
  if (!/^\d+$/.test(r)) return {
    id: 0,
    urlCd: r,
    fallbackItem: null
  };
  var t = Math.floor(Number(r));
  if (!(t > 0)) return {
    id: 0,
    urlCd: "",
    fallbackItem: null
  };
  var a = lookupCachedUrlCd(t);
  if (a) return {
    id: t,
    urlCd: a,
    fallbackItem: null
  };
  var i = fetchApiJson("/api/media?" + buildQuery({
      range: "all",
      page: "1",
      per_page: "1",
      ids: String(t),
      isFilteredOnly: "0",
      sort: "favorite"
    })),
    n = i.data && Array.isArray(i.data.items) && i.data.items[0];
  if (!n || !n.url_cd) throw new Error("Pektino 未找到视频 ID：" + r);
  return rememberUrlCds([n]), {
    id: t,
    urlCd: String(n.url_cd),
    fallbackItem: n
  };
}
function loadDetailSnapshot(e) {
  var r = String(e ?? "").trim();
  if (!r) throw new Error("Pektino 缺少视频 ID");
  var t = Date.now(),
    a = storageReadJson(STORE_DCACHE, {})[r];
  if (a && a.t && t - a.t < 3e5 && a.videoUrl && a.detail) return a;
  var i = resolveUrlCdForId(r);
  if (!i.urlCd) throw new Error("Pektino 无法解析视频 ID：" + r);
  var n = fetchApiJson("/api/media/" + encodeURIComponent(i.urlCd) + "?relative=true", {
    allow404: !0
  }).data;
  if (!n || !n.id) {
    if (!i.fallbackItem || !i.fallbackItem.url) throw new Error("Pektino 视频已失效或不存在：" + r);
    n = i.fallbackItem;
  }
  rememberUrlCds([n]);
  var o = Array.isArray(n.relatives) ? n.relatives : [];
  o.length && rememberUrlCds(o);
  var l = Math.floor(Number(n.id)),
    s = String(n.url || "").trim().replace(/^http:/i, "https:");
  if (!s) throw new Error("Pektino 详情缺少视频播放地址：" + r);
  for (var d = trimText(n.tweet_account), u = trimText(n.anime_title), c = parseResolution(s), g = Math.floor(Number(n.time) || 0), m = Math.max(0, Math.floor(Number(n.pv) || 0)), f = Math.max(0, Math.floor(Number(n.favorite) || 0)), h = formatComments(Array.isArray(n.comments) ? n.comments : []), p = [], v = [], b = Array.isArray(n.tags) ? n.tags : [], _ = 0; _ < b.length; _++) {
    var y = tagLabelById(b[_] && (b[_].tag_id || b[_].id));
    y && p.indexOf(y.label) < 0 && (p.push(y.label), v.push({
      name: y.label,
      url: "/zh-CN/category/" + encodeURIComponent(y.code)
    }));
  }
  var A = "";
  A = u || (p.length && d ? p.slice(0, 3).join(" · ") + " | @" + d : p.length ? p.slice(0, 3).join(" · ") + (c.badge ? " · " + c.badge : "") : d ? "@" + d + (c.badge ? " · " + c.badge : "") : "X 视频 #" + l + (c.badge ? " · " + c.badge : ""));
  var L = [];
  d && L.push("来源账号：@" + d), c.w > 0 && c.h > 0 && L.push("画质：" + c.w + "×" + c.h + (c.badge ? "（" + c.badge + "）" : ""));
  var O = formatDateYmd(n.posted_at || n.created_at);
  O && L.push("收录日期：" + O), (m > 0 || f > 0) && L.push("浏览 " + m + " · 点赞 " + f);
  var S = optimizeThumbUrl(n.thumbnail, "medium"),
    T = {
      id: l,
      title: A,
      description: L.join("\n"),
      cover: S.cover,
      tags: p,
      tag_links: v,
      score: 0,
      episode_count: 1,
      total_episodes: 1,
      episodes: [{
        ep_num: 1,
        title: c.badge ? "正片 " + c.badge : "正片",
        duration: g,
        status: 1
      }],
      counts: {
        collect: f,
        comment: h.length,
        hot: m,
        like: f
      },
      comment_count: h.length,
      author: {
        id: 0,
        name: d ? "@" + d : "Pektino"
      },
      video_url: s,
      is_finished: !0,
      is_original: 0,
      duration: g
    };
  O && (T.created_at = O), S.fallbacks.length && (T.cover_fallbacks = S.fallbacks);
  for (var C = [], M = 0; M < o.length && C.length < 12; M++) {
    var E = formatVideoCard(o[M]);
    E && E.id !== l && C.push(E);
  }
  var R = {
      t,
      id: l,
      urlCd: String(n.url_cd || i.urlCd),
      videoUrl: s,
      duration: g,
      title: A,
      detail: T,
      comments: h.slice(0, 30),
      relatives: C
    },
    w = storageReadJson(STORE_DCACHE, {});
  return delete w[String(l)], w[String(l)] = R, storageWriteJsonMap(STORE_DCACHE, w, 8, 24e3), R;
}
function buildTagGroupsOutput(e) {
  for (var r = [], t = [], a = 0; a < e.length; a++) {
    var i = e[a],
      n = {
        id: i[0],
        name: i[2],
        slug: i[1],
        video_count: i[4] > 0 ? i[4] : 1
      };
    i[3] ? t.push(n) : r.push(n);
  }
  r.sort(function (e, r) {
    return (r.video_count || 0) - (e.video_count || 0);
  }), t.sort(function (e, r) {
    return (r.video_count || 0) - (e.video_count || 0);
  });
  var o = [];
  return r.length && o.push({
    name: "内容标签",
    sort: 1,
    tags: r
  }), t.length && o.push({
    name: "地区语言",
    sort: 2,
    tags: t
  }), {
    categories: o
  };
}
module.exports = {
  init: () => ({
    ok: !0,
    protocol: PROTOCOL,
    base: siteBases()[0]
  }),
  probeLine(e) {
    var r = normalizeOrigin(e && (e.baseUrl || e.base) || hostBaseUrl() || MIRRORS[0]);
    if (!r) return {
      ok: !1,
      protocol: PROTOCOL,
      error: "无效线路地址"
    };
    try {
      var t = fetchApiJson("/api/media?" + buildQuery({
          range: "timely",
          page: "1",
          per_page: "6",
          sort: "favorite",
          isFilteredOnly: "0"
        }), {
          onlyBase: r,
          noBrowserFallback: !0,
          timeoutMs: Math.min(5e3, Math.max(2500, hostTimeoutBudgetMs() - 500))
        }),
        a = Array.isArray(t.data && t.data.items) ? t.data.items.length : 0;
      return a ? {
        ok: !0,
        protocol: PROTOCOL,
        origin: t.base,
        stages: {
          home: {
            ok: !0,
            count: a
          }
        }
      } : {
        ok: !1,
        protocol: PROTOCOL,
        origin: r,
        error: "接口返回列表为空"
      };
    } catch (e) {
      return {
        ok: !1,
        protocol: PROTOCOL,
        origin: r,
        error: String(e && e.message || e)
      };
    }
  },
  discoverMirrors: () => ({
    source: MIRRORS.join(", "),
    items: MIRRORS.map(function (e) {
      return {
        url: e
      };
    }),
    errors: []
  }),
  home(e) {
    var r = e || {};
    return queryMediaList({
      range: "timely",
      sort: "favorite"
    }, clampPage(r.page), clampSize(r.size, 24));
  },
  category(e) {
    var r = e || {},
      t = clampPage(r.page),
      a = clampSize(r.size, 24),
      i = trimText(r.cate),
      n = String(null == r.sort ? "" : r.sort).split("|"),
      o = n[0] ? n[0].trim() : "",
      l = "";
    VALID_SORTS[String(r.order || "").trim()] ? l = String(r.order).trim() : n.length > 1 && VALID_SORTS[n[1].trim()] ? l = n[1].trim() : VALID_SORTS[o] && (l = o, o = "");
    var s = normalizeSortKey(l);
    if ("trending" === i) return queryMediaList({
      range: "trending",
      sort: "favorite"
    }, t, a);
    if ("timely" === i) return queryMediaList({
      range: "timely",
      sort: s
    }, t, a);
    if ("random" === i) return queryMediaList({
      range: "random",
      sort: "favorite"
    }, t, a);
    if ("zh-CN" === i) return queryMediaList({
      range: "all",
      category: "zh-CN",
      sort: s
    }, t, a, "中文");
    if ("ranking" === i) {
      var d = RANKING_LEAVES[o] || RANKING_LEAVES["24小时"];
      return queryMediaList({
        range: d.range,
        sort: d.fixedOrder ? "favorite" : s
      }, t, a);
    }
    if ("lang" === i) {
      var u = LANG_LEAVES[o] || "zh-CN";
      return queryMediaList({
        range: "all",
        category: u,
        sort: s
      }, t, a, LANG_CODE_LABEL[u] || o || "中文");
    }
    if ("duration" === i) {
      var c = DURATION_LEAVES[o] || DURATION_LEAVES["5-15分钟"];
      return queryMediaList({
        range: "all",
        sort: s,
        min_time: c.min,
        max_time: c.max,
        isFilteredOnly: !0
      }, t, a);
    }
    if ("featured" === i) {
      var g = resolveTagByQuery(o || "素人");
      return g ? queryMediaList({
        range: "all",
        category: g.code,
        sort: s
      }, t, a, g.label) : queryMediaList({
        range: "all",
        sort: s
      }, t, a);
    }
    var m = resolveTagByQuery(i);
    return m ? queryMediaList({
      range: "all",
      category: m.code,
      sort: s
    }, t, a, m.label) : queryMediaList({
      range: "timely",
      sort: s
    }, t, a);
  },
  rank(e) {
    var r,
      t,
      a = String((e || {}).kind || "hot").trim();
    "recommend" === a ? (r = {
      range: "weekly",
      sort: "favorite"
    }, t = "本周高赞") : "potential" === a ? (r = {
      range: "trending",
      sort: "favorite"
    }, t = "急速飙升") : (r = {
      range: "timely",
      sort: "pv"
    }, t = "24小时热播");
    var i = queryMediaList(r, 1, 24);
    return {
      type: a,
      items: i.items.map(function (e, r) {
        var i = {
          rank: r + 1,
          video_id: e.id,
          title: e.title,
          cover: e.cover,
          tags: e.tags || [],
          score: 0,
          cate_name: t,
          episode_count: 1,
          is_finished: !0,
          metric_label: "recommend" === a ? "点赞" : "浏览",
          metric_value: "recommend" === a ? e.like_count : e.hot,
          metrics: {
            collect: e.collect_count,
            comment: e.comment_count,
            like: e.like_count,
            play: e.hot
          }
        };
        return e.cover_fallbacks && (i.cover_fallbacks = e.cover_fallbacks), i;
      })
    };
  },
  searchHot() {
    var e = Date.now(),
      r = storageReadJson(STORE_SHOT, null);
    if (r && r.t && e - r.t < 6e5 && Array.isArray(r.items) && r.items.length) return {
      items: r.items
    };
    var t = queryMediaList({
      range: "trending",
      sort: "favorite"
    }, 1, 12).items.slice(0, 12).map(function (e) {
      var r = e.hot > 0 ? e.hot + " 浏览" : e.duration || "飙升热门";
      return {
        video_id: e.id,
        title: e.title,
        plays: r
      };
    });
    if (t.length) try {
      host.storage.set(STORE_SHOT, JSON.stringify({
        t: e,
        items: t
      }));
    } catch (e) {}
    return {
      items: t
    };
  },
  search(e) {
    try {
      var r = e || {},
        t = trimText(r.q);
      if (!t || t.length > 256) throw new Error("搜索关键词无效");
      var a = clampPage(r.page),
        i = clampSize(r.size, 24),
        n = /\/movie\/([A-Za-z0-9_-]{8,32})/i.exec(t),
        o = n ? n[1] : /^[A-Za-z0-9_-]{12,24}$/.test(t) && /[A-Z]/.test(t) && /[a-z]/.test(t) ? t : "";
      if (o) {
        var l = fetchApiJson("/api/media/" + encodeURIComponent(o) + "?relative=false", {
          allow404: !0
        });
        if (l.data && l.data.id) {
          rememberUrlCds([l.data]);
          var s = formatVideoCard(l.data),
            d = s ? [s] : [];
          return __hgSyncPromise.resolve({
            keyword: t,
            items: d,
            pagination: {
              page: 1,
              pages: d.length ? 1 : 0,
              size: i,
              total: d.length
            },
            total: d.length,
            page: 1,
            size: i,
            hasMore: !1
          });
        }
      }
      if (/^\d{3,10}$/.test(t)) {
        var u = queryMediaList({
          range: "all",
          ids: t,
          sort: "favorite"
        }, 1, i);
        if (u.items.length) return __hgSyncPromise.resolve((u.keyword = t, u));
      }
      var c = resolveTagByQuery(t);
      if (c) {
        var g = queryMediaList({
          range: "all",
          category: c.code,
          sort: "favorite"
        }, a, i, c.label);
        return __hgSyncPromise.resolve((g.keyword = t, g));
      }
      if (/^(?:短视频|5分钟)/.test(t)) {
        var m = queryMediaList({
          range: "all",
          min_time: 1,
          max_time: 300,
          isFilteredOnly: !0,
          sort: "favorite"
        }, a, i);
        return __hgSyncPromise.resolve((m.keyword = t, m));
      }
      if (/^(?:长视频|1小时|一小时)/.test(t)) {
        var f = queryMediaList({
          range: "all",
          min_time: 3600,
          max_time: 0,
          isFilteredOnly: !0,
          sort: "favorite"
        }, a, i);
        return __hgSyncPromise.resolve((f.keyword = t, f));
      }
      var h = t.replace(/^@+/, "").toLowerCase(),
        p = siteBases(),
        v = ["/api/media?" + buildQuery({
          range: "timely",
          page: "1",
          per_page: "100",
          sort: "favorite",
          isFilteredOnly: "0"
        }), "/api/media?" + buildQuery({
          range: "weekly",
          page: "1",
          per_page: "100",
          sort: "favorite",
          isFilteredOnly: "0"
        }), "/api/media?" + buildQuery({
          range: "monthly",
          page: "1",
          per_page: "100",
          sort: "favorite",
          isFilteredOnly: "0"
        }), "/api/media?" + buildQuery({
          range: "all",
          page: "1",
          per_page: "100",
          sort: "favorite",
          isFilteredOnly: "0"
        }), "/api/media?" + buildQuery({
          range: "all",
          page: "2",
          per_page: "100",
          sort: "favorite",
          isFilteredOnly: "0"
        }), "/api/media?" + buildQuery({
          range: "all",
          page: "1",
          per_page: "100",
          sort: "created",
          isFilteredOnly: "0"
        })],
        b = Date.now() + Math.max(3e3, hostTimeoutBudgetMs() - 2500),
        _ = __hgAwait(fetchApiJsonBatchAsync(p[0], v, 6, b));
      !_.some(Boolean) && p.length > 1 && (_ = __hgAwait(fetchApiJsonBatchAsync(p[1], v, 6, b)));
      for (var y = [], A = {}, L = 0; L < _.length; L++) for (var O = _[L] && Array.isArray(_[L].items) ? _[L].items : [], S = 0; S < O.length; S++) {
        var T = O[S];
        if (T && Number(T.id) > 0 && !A[T.id]) {
          var C = parseResolution(T.url);
          (String(T.tweet_account || "") + " " + String(T.url_cd || "") + " " + String(T.anime_title || "") + " " + String(T.saved_from_lang || "") + " " + String(T.posted_at || "") + " " + C.badge + " " + C.orient).toLowerCase().indexOf(h) >= 0 && (A[T.id] = !0, y.push(T));
        }
      }
      rememberUrlCds(y);
      for (var M = [], E = 0; E < y.length; E++) {
        var R = formatVideoCard(y[E]);
        R && M.push(R);
      }
      var w = (a - 1) * i,
        k = M.slice(w, w + i),
        x = M.length,
        N = x > 0 ? Math.ceil(x / i) : 0;
      return __hgSyncPromise.resolve({
        keyword: t,
        items: k,
        pagination: {
          page: a,
          pages: N,
          size: i,
          total: x
        },
        total: x,
        page: a,
        size: i,
        hasMore: a < N
      });
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  detail: e => loadDetailSnapshot(e && e.id).detail,
  playback(e) {
    var r = e || {},
      t = Number(r.ep) > 0 ? Math.floor(Number(r.ep)) : 1;
    if (1 !== t) throw new Error("Pektino 视频只有正片（第 1 集），请求集号 " + t + " 不可用");
    var a = String(null == r.id ? "" : r.id).trim();
    if (!a) throw new Error("Pektino 缺少视频 ID");
    var i = storageReadJson(STORE_DCACHE, {})[a];
    if (i && i.t && Date.now() - i.t < 3e5 && i.videoUrl) return {
      id: i.id,
      ep: 1,
      ep_num: 1,
      title: i.title || "X 视频 #" + i.id,
      duration: i.duration || 0,
      video_url: i.videoUrl,
      streams: {
        main: i.videoUrl
      }
    };
    if (/^\d+$/.test(a)) {
      var n = fetchApiJson("/api/media?" + buildQuery({
          range: "all",
          page: "1",
          per_page: "1",
          ids: a,
          isFilteredOnly: "0",
          sort: "favorite"
        })),
        o = n.data && Array.isArray(n.data.items) && n.data.items[0];
      if (o && o.url) {
        rememberUrlCds([o]);
        var l = formatVideoCard(o),
          s = String(o.url).trim().replace(/^http:/i, "https:");
        return {
          id: Math.floor(Number(o.id)),
          ep: 1,
          ep_num: 1,
          title: l && l.title || "X 视频 #" + o.id,
          duration: Math.floor(Number(o.time) || 0),
          video_url: s,
          streams: {
            main: s
          }
        };
      }
    }
    var d = loadDetailSnapshot(a);
    return {
      id: d.id,
      ep: 1,
      ep_num: 1,
      title: d.title || "X 视频 #" + d.id,
      duration: d.duration || 0,
      video_url: d.videoUrl,
      streams: {
        main: d.videoUrl
      }
    };
  },
  related(e) {
    var r = loadDetailSnapshot(e && e.id);
    return Array.isArray(r.relatives) && r.relatives.length ? {
      items: r.relatives
    } : {
      items: queryMediaList({
        range: "trending",
        sort: "favorite"
      }, 1, 12).items.filter(function (e) {
        return e.id !== r.id;
      }).slice(0, 12)
    };
  },
  comments(e) {
    var r = e || {},
      t = clampPage(r.page),
      a = clampSize(r.size, 20),
      i = loadDetailSnapshot(r.id),
      n = Array.isArray(i.comments) ? i.comments : [],
      o = (t - 1) * a,
      l = n.slice(o, o + a),
      s = n.length;
    return {
      ep: 1,
      items: l,
      pagination: {
        page: t,
        pages: s > 0 ? Math.ceil(s / a) : 0,
        size: a,
        total: s
      },
      total: s,
      page: t,
      size: a
    };
  },
  tags() {
    try {
      var e = Date.now(),
        r = storageReadGzipped(STORE_TAGS);
      if (r && r.t && e - r.t < 432e5 && Array.isArray(r.items) && r.items.length) return __hgSyncPromise.resolve(buildTagGroupsOutput(r.items));
      for (var t = Date.now() + Math.max(4e3, hostTimeoutBudgetMs() - 2500), a = fetchApiJson("/api/tags"), i = Array.isArray(a.data) ? a.data : [], n = [], o = 0; o < i.length; o++) {
        var l = normalizeTagRecord(i[o]);
        l && n.push(l);
      }
      n.length || (n = defaultNormalizedTags());
      for (var s = n.map(function (e) {
          return "/api/media?" + buildQuery({
            range: "all",
            page: "1",
            per_page: "1",
            category: e.code,
            isFilteredOnly: "0",
            sort: "favorite"
          });
        }), d = __hgAwait(fetchApiJsonBatchAsync(a.base, s, 8, t)), u = [], c = 0; c < n.length; c++) {
        var g = n[c],
          m = d[c],
          f = m && Number(m.total) > 0 ? Math.floor(Number(m.total)) : 1;
        u.push([g.id, g.code, g.label, g.isLang ? 1 : 0, f]);
      }
      return __hgSyncPromise.resolve((storageWriteGzipped(STORE_TAGS, {
        t: e,
        items: u
      }, 24e3), buildTagGroupsOutput(u)));
    } catch (__hgError) {
      return __hgSyncPromise.reject(__hgError);
    }
    return __hgSyncPromise.resolve(undefined);
  },
  hotTags() {
    var e = getTagCatalogSync().filter(function (e) {
      return !e.isLang;
    });
    return e.sort(function (e, r) {
      return (r.count || 0) - (e.count || 0);
    }), {
      items: e.slice(0, 20).map(function (e) {
        return {
          name: e.label,
          slug: e.code
        };
      })
    };
  },
  tagVideos(e) {
    var r = e || {},
      t = clampPage(r.page),
      a = clampSize(r.size, 24),
      i = normalizeSortKey(r.sort),
      n = trimText(r.tag);
    if (!n) throw new Error("未知标签");
    var o = resolveTagByQuery(n);
    return queryMediaList({
      range: "all",
      category: o ? o.code : n,
      sort: i
    }, t, a, o ? o.label : n);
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