(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "youtube";
var __hgInfo = {
  "name": "YouTube",
  "origins": [
    "https://www.youtube.com",
    "https://*.googlevideo.com"
  ],
  "mediaOrigins": [
    "https://*.googlevideo.com",
    "https://i.ytimg.com",
    "https://*.ytimg.com",
    "https://*.ggpht.com",
    "https://*.googleusercontent.com"
  ],
  "publishOrigins": [],
  "baseUrl": "https://www.youtube.com",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "direct"
};
var __hgChannels = [
  {
    "id": "music",
    "label": "音乐"
  },
  {
    "id": "gaming",
    "label": "游戏"
  },
  {
    "id": "movies",
    "label": "影视"
  },
  {
    "id": "news",
    "label": "新闻"
  },
  {
    "id": "sports",
    "label": "体育"
  },
  {
    "id": "tech",
    "label": "科技"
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
    web: {
      name: "WEB",
      ver: "2.20250312.04.00",
      ua: WEB_UA,
      cid: "1",
      extra: {}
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
    }
  },
  CHANNEL_QUERY = {
    music: "music",
    gaming: "gaming",
    movies: "movie",
    news: "news",
    sports: "sports",
    tech: "technology"
  },
  SORT_PARAMS = {
    relevance: "",
    latest: "CAISAhAB",
    views: "CAMSAhAB"
  },
  BUCKETS = 8,
  BUCKET_CAP = 180,
  TOK_KEY = "tk",
  TOK_CAP = 240,
  VD_KEY = "pvd",
  VD_TTL = 18e5,
  PL_KEY = "pl",
  PL_CAP = 8,
  PL_TTL = 9e5,
  STORAGE_SAFE_BYTES = 28e3,
  MAX_CHILD_PL_BYTES = 5e5,
  MAX_TOTAL_INLINE_BYTES = 19e5,
  MAX_ADAPTIVE_VIDEOS = 5,
  MAX_MERGED_SEG_BYTES = 2097152,
  MAX_MERGED_SEG_SECS = 30,
  MAX_SIDX_FETCH_BYTES = 262144;
function getBase() {
  var e = "https://www.youtube.com";
  if (host.info && Array.isArray(host.info.origins)) for (var t = 0; t < host.info.origins.length; t++) {
    var r = String(host.info.origins[t] || "");
    if (r && -1 === r.indexOf("*")) {
      e = r;
      break;
    }
  }
  var i = String(host.info && host.info.baseUrl || e).match(/^https:\/\/[^\/]+/i);
  return (i ? i[0] : "https://www.youtube.com").replace(/\/+$/, "");
}
function absUrl(e) {
  var t = String(e || "").trim();
  return t ? 0 === t.indexOf("//") ? "https:" + t : "/" === t.charAt(0) ? getBase() + t : t.replace(/^http:\/\//i, "https://") : "";
}
function resolveRelUrl(e, t) {
  var r = String(t || "").trim();
  if (!r) return "";
  if (/^https?:\/\//i.test(r)) return r.replace(/^http:\/\//i, "https://");
  if (0 === r.indexOf("//")) return "https:" + r;
  var i = String(e || "").match(/^(https:\/\/[^\/]+)(\/[^?#]*)?/i);
  if (!i) return absUrl(r);
  var a = i[1];
  if ("/" === r.charAt(0)) return a + r;
  var n = i[2] || "/",
    o = n.lastIndexOf("/");
  return a + (o >= 0 ? n.slice(0, o + 1) : "/") + r;
}
function utf8BytesLen(e) {
  for (var t = String(e || ""), r = 0, i = 0; i < t.length; i++) {
    var a = t.charCodeAt(i);
    a < 128 ? r += 1 : a < 2048 ? r += 2 : a >= 55296 && a <= 56319 && i + 1 < t.length ? (r += 4, i += 1) : r += 3;
  }
  return r;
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
    i = {
      clientName: r.name,
      clientVersion: r.ver,
      hl: "en",
      gl: "US"
    };
  for (var a in t && (i.visitorData = t), r.extra) Object.prototype.hasOwnProperty.call(r.extra, a) && (i[a] = r.extra[a]);
  return {
    client: i
  };
}
function apiPost(e, t, r, i) {
  var a = CLIENTS[e] || CLIENTS.web,
    n = "string" == typeof i ? i : "",
    o = {
      context: ctxOf(e, n)
    };
  for (var s in r) Object.prototype.hasOwnProperty.call(r, s) && (o[s] = r[s]);
  var l = {
    "Content-Type": "application/json",
    "User-Agent": a.ua,
    "X-YouTube-Client-Name": a.cid,
    "X-YouTube-Client-Version": a.ver
  };
  return "web" === e && (l.Accept = "application/json", l["Accept-Language"] = "en-US,en;q=0.9", l.Origin = getBase()), n && (l["X-Goog-Visitor-Id"] = n), host.fetchAsync({
    url: getBase() + "/youtubei/v1/" + t + "?prettyPrint=false",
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
function walkAll(e, t) {
  for (var r = [e]; r.length;) {
    var i = r.pop();
    if (i && "object" == typeof i) if (Array.isArray(i)) for (var a = i.length - 1; a >= 0; a--) r.push(i[a]);else for (var n in t(i), i) if (Object.prototype.hasOwnProperty.call(i, n)) {
      var o = i[n];
      o && "object" == typeof o && r.push(o);
    }
  }
}
function textOf(e) {
  if (!e) return "";
  if ("string" == typeof e) return e;
  if ("string" == typeof e.simpleText) return e.simpleText;
  if (Array.isArray(e.runs) && e.runs.length) {
    for (var t = [], r = 0; r < e.runs.length; r++) e.runs[r] && "string" == typeof e.runs[r].text && t.push(e.runs[r].text);
    return t.join("");
  }
  return "";
}
function pickThumb(e, t) {
  var r,
    i = e && Array.isArray(e.thumbnails) ? e.thumbnails : [],
    a = "";
  for (r = 0; r < i.length; r++) {
    var n = i[r] || {},
      o = Number(n.width) || 0,
      s = Number(n.height) || 0;
    if (n.url && o >= 320 && s > 0 && Math.abs(o / s - 1.7778) < .14) {
      a = n.url;
      break;
    }
  }
  if (!a) for (r = 0; r < i.length; r++) i[r] && i[r].url && (a = i[r].url);
  return absUrl(a) || (t ? "https://i.ytimg.com/vi/" + t + "/hqdefault.jpg" : "");
}
function parseDuration(e) {
  var t = String(e || "").trim();
  if (!t) return 0;
  var r = t.split(":");
  if (r.length < 2 || r.length > 3) return 0;
  for (var i = 0, a = 0; a < r.length; a++) {
    var n = parseInt(r[a], 10);
    if (isNaN(n)) return 0;
    i = 60 * i + n;
  }
  return i > 0 ? i : 0;
}
function parseDigits(e) {
  var t = String(e || "").replace(/[^0-9]/g, "");
  return t && parseInt(t, 10) || 0;
}
function isLiveNode(e) {
  var t = !1;
  return walkAll(e.badges || [], function (e) {
    var r = e && e.metadataBadgeRenderer;
    r && ("string" == typeof r.label && /live/i.test(r.label) && (t = !0), "string" == typeof r.style && /LIVE/i.test(r.style) && (t = !0));
  }), walkAll(e.thumbnailOverlays || [], function (e) {
    var r = e && e.thumbnailOverlayTimeStatusRenderer;
    r && "string" == typeof r.style && /LIVE/i.test(r.style) && (t = !0);
  }), t;
}
function collectVideoNodes(e) {
  var t = [];
  return walkAll(e, function (e) {
    e.compactVideoRenderer && t.push(e.compactVideoRenderer), e.videoRenderer && t.push(e.videoRenderer);
  }), t;
}
function collectContinuations(e) {
  var t = [];
  return walkAll(e, function (e) {
    var r = e.continuationCommand;
    r && "string" == typeof r.token && r.token && t.push(r.token);
  }), t;
}
function vidToId(e) {
  var t = String(host.crypto.sha256Hex("yt:" + e) || ""),
    r = parseInt(t.slice(0, 13), 16);
  return isSafeId(r) || (r = 1), r;
}
function bucketKey(e) {
  return "m" + e % BUCKETS;
}
function rememberBatch(e) {
  if (e && e.length) {
    var t,
      r = {};
    for (t = 0; t < e.length; t++) {
      var i = e[t];
      if (i && isSafeId(i.id) && i.vid) {
        var a = bucketKey(i.id);
        r[a] || (r[a] = []), r[a].push(i);
      }
    }
    for (var n in r) if (Object.prototype.hasOwnProperty.call(r, n)) {
      var o = {
        v: {},
        o: []
      };
      try {
        var s = host.storage.get(n);
        if (s) {
          var l = JSON.parse(s);
          l && l.v && "object" == typeof l.v && (o = l);
        }
      } catch (e) {
        o = {
          v: {},
          o: []
        };
      }
      o.v && "object" == typeof o.v || (o.v = {}), Array.isArray(o.o) || (o.o = []);
      var u = r[n];
      for (t = 0; t < u.length; t++) {
        var d = String(u[t].id);
        o.v[d] || o.o.push(d), o.v[d] = [u[t].vid, String(u[t].title || "").slice(0, 120), toInt(u[t].dur), String(u[t].author || "").slice(0, 60)];
      }
      for (; o.o.length > BUCKET_CAP;) {
        var f = o.o.shift();
        f && delete o.v[f];
      }
      for (var c = JSON.stringify(o); o.o.length > 1 && utf8BytesLen(c) > STORAGE_SAFE_BYTES;) {
        var h = o.o.shift();
        h && delete o.v[h], c = JSON.stringify(o);
      }
      host.storage.set(n, c);
    }
  }
}
function resolveMeta(e) {
  if (!isSafeId(e)) return null;
  try {
    var t = host.storage.get(bucketKey(e));
    if (!t) return null;
    var r = JSON.parse(t);
    if (!r || !r.v) return null;
    var i = r.v[String(e)];
    return i && Array.isArray(i) && "string" == typeof i[0] && 11 === i[0].length ? {
      vid: i[0],
      title: String(i[1] || ""),
      dur: toInt(i[2]),
      author: String(i[3] || "")
    } : null;
  } catch (e) {
    return null;
  }
}
function loadTokens() {
  try {
    var e = host.storage.get(TOK_KEY),
      t = e ? JSON.parse(e) : {};
    return t && "object" == typeof t ? t : {};
  } catch (e) {
    return {};
  }
}
function getToken(e) {
  var t = loadTokens()[e];
  return "string" == typeof t ? t : "";
}
function putToken(e, t) {
  if (t) {
    var r = loadTokens();
    r[e] = t;
    for (var i = Object.keys(r); i.length > TOK_CAP;) delete r[i.shift()], i = Object.keys(r);
    for (var a = JSON.stringify(r); i.length > 1 && utf8BytesLen(a) > STORAGE_SAFE_BYTES;) delete r[i.shift()], i = Object.keys(r), a = JSON.stringify(r);
    host.storage.set(TOK_KEY, a);
  }
}
function mapCard(e) {
  var t = e && "string" == typeof e.videoId ? e.videoId : "";
  if (!t || 11 !== t.length) return null;
  if (isLiveNode(e)) return null;
  var r = textOf(e.lengthText);
  if (!r) return null;
  var i = parseDuration(r),
    a = textOf(e.title).trim();
  if (!a) return null;
  var n = textOf(e.ownerText || e.longBylineText || e.shortBylineText).trim(),
    o = vidToId(t);
  return {
    card: {
      id: o,
      title: a,
      cover: pickThumb(e.thumbnail, t),
      cover_fallbacks: ["https://i.ytimg.com/vi/" + t + "/hqdefault.jpg"],
      description: n,
      tags: [],
      score: 0,
      episode_count: 1,
      total_episodes: 1,
      hot: parseDigits(textOf(e.viewCountText || e.shortViewCountText)),
      like_count: 0,
      collect_count: 0,
      comment_count: 0,
      is_finished: !0,
      is_original: 0,
      duration: i
    },
    pair: {
      id: o,
      vid: t,
      title: a,
      dur: i,
      author: n
    }
  };
}
function buildCards(e) {
  for (var t = collectVideoNodes(e), r = [], i = [], a = {}, n = 0; n < t.length; n++) {
    var o = mapCard(t[n]);
    o && (a[o.card.id] || (a[o.card.id] = !0, i.push(o.pair), r.push(o.card)));
  }
  return rememberBatch(i), r;
}
function nextToken(e) {
  var t = collectContinuations(e);
  return t.length ? String(t[0]) : "";
}
function pageSize(e) {
  return Math.min(40, Math.max(1, toInt(e, 20)));
}
function pageNo(e) {
  return Math.max(1, toInt(e, 1));
}
function emptyPage(e, t) {
  return {
    items: [],
    pagination: {
      page: e,
      pages: 0,
      size: t,
      total: 0
    }
  };
}
function isGarbageQuery(e) {
  return e.length >= 20 && -1 === e.indexOf(" ") && /^[\x21-\x7e]+$/.test(e);
}
function filterGarbage(e, t) {
  for (var r = t.toLowerCase(), i = [], a = 0; a < e.length; a++) {
    var n = String(e[a].title || "").toLowerCase(),
      o = String(e[a].description || "").toLowerCase();
    (n.indexOf(r) >= 0 || o.indexOf(r) >= 0) && i.push(e[a]);
  }
  return i;
}
function searchPage(e, t, r, i, a) {
  var n;
  if (e > 1) {
    var o = getToken(a + "|" + (e - 1));
    if (!o) return Promise.resolve({
      keyword: r,
      items: [],
      pagination: {
        page: e,
        pages: e - 1,
        size: t,
        total: 0
      }
    });
    n = {
      continuation: o
    };
  } else n = {
    query: r
  }, i && (n.params = i);
  return apiPost("vr", "search", n).then(function (i) {
    var n = buildCards(i);
    if (1 === e && isGarbageQuery(r) && (n = filterGarbage(n, r)), 1 === e && !n.length) return {
      keyword: r,
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: t,
        total: 0
      }
    };
    var o = nextToken(i);
    return o && putToken(a + "|" + e, o), {
      keyword: r,
      items: n,
      pagination: {
        page: e,
        pages: o ? e + 1 : e,
        size: t,
        total: n.length
      }
    };
  });
}
function isPlayable(e) {
  var t = e && e.playabilityStatus;
  return Boolean(t && "OK" === String(t.status || ""));
}
function reasonOf(e) {
  var t = e && e.playabilityStatus;
  return t ? String(t.reason || "") : "";
}
function urlNotExpired(e) {
  var t = String(e || "").match(/[?&\/]expire[=\/](\d{9,12})/);
  if (!t) return !0;
  var r = parseInt(t[1], 10);
  return !isFinite(r) || 1e3 * r - Date.now() > 3e5;
}
function loadPlCaches() {
  try {
    var e = host.storage.get(PL_KEY),
      t = e ? JSON.parse(e) : null;
    return t && Array.isArray(t.e) ? t : {
      s: 0,
      e: []
    };
  } catch (e) {
    return {
      s: 0,
      e: []
    };
  }
}
function savePlMeta(e, t, r, i) {
  if (e) {
    for (var a = loadPlCaches(), n = [], o = 0; o < a.e.length; o++) {
      var s = a.e[o];
      s && s.vid && s.vid !== e && n.push(s);
    }
    a.s = (a.s || 0) + 1;
    var l = "string" == typeof r && /^https:\/\//i.test(r) && r.length <= 2200 ? r : "";
    for (n.push({
      vid: e,
      hls: l,
      ua: l ? String(i || "").slice(0, 180) : "",
      t: Date.now(),
      title: String(t && t.title || "").slice(0, 160),
      dur: toInt(t && t.lengthSeconds),
      author: String(t && t.author || "").slice(0, 80),
      desc: String(t && t.shortDescription || "").replace(/\s+/g, " ").trim().slice(0, 400)
    }); n.length > PL_CAP;) n.shift();
    for (var u = JSON.stringify({
      s: a.s,
      e: n
    }); n.length > 1 && utf8BytesLen(u) > STORAGE_SAFE_BYTES;) n.shift(), u = JSON.stringify({
      s: a.s,
      e: n
    });
    try {
      host.storage.set(PL_KEY, u);
    } catch (e) {}
  }
}
function dropPlEntry(e) {
  if (e) {
    for (var t = loadPlCaches(), r = [], i = 0; i < t.e.length; i++) t.e[i] && t.e[i].vid !== e && r.push(t.e[i]);
    try {
      host.storage.set(PL_KEY, JSON.stringify({
        s: t.s || 0,
        e: r
      }));
    } catch (e) {}
  }
}
function readPlMeta(e) {
  if (!e) return null;
  for (var t = Date.now(), r = loadPlCaches(), i = r.e.length - 1; i >= 0; i--) {
    var a = r.e[i];
    if (a && a.vid === e) {
      var n = t - (Number(a.t) || 0);
      return n >= 0 && n < PL_TTL ? a : null;
    }
  }
  return null;
}
function classifyTier(e, t) {
  var r = toInt(e),
    i = toInt(t);
  if (r <= 0 && i <= 0) return {
    tier: 0,
    id: "std",
    label: "标清"
  };
  var a = r > 0 && i > 0 ? Math.min(r, i) : Math.max(r, i),
    n = Math.max(r, i);
  return a >= 2160 || n >= 3840 ? {
    tier: 2160,
    id: "2160p",
    label: "4K"
  } : a >= 1440 || n >= 2560 ? {
    tier: 1440,
    id: "1440p",
    label: "2K"
  } : a >= 1080 || n >= 1920 ? {
    tier: 1080,
    id: "1080p",
    label: "1080P"
  } : a >= 720 || n >= 1280 ? {
    tier: 720,
    id: "720p",
    label: "720P"
  } : a >= 480 || n >= 854 ? {
    tier: 480,
    id: "480p",
    label: "480P"
  } : a >= 360 || n >= 640 ? {
    tier: 360,
    id: "360p",
    label: "360P"
  } : a >= 240 || n >= 426 ? {
    tier: 240,
    id: "240p",
    label: "240P"
  } : {
    tier: 144,
    id: "144p",
    label: "144P"
  };
}
function videoCodecRank(e, t, r) {
  var i = String(e || "").toLowerCase();
  return t <= 1080 ? i.indexOf("avc1") >= 0 ? 300 : i.indexOf("vp09") >= 0 || i.indexOf("vp9") >= 0 ? 200 : i.indexOf("hvc1") >= 0 || i.indexOf("hev1") >= 0 ? 160 : i.indexOf("av01") >= 0 ? 100 : 50 : r ? i.indexOf("avc1") >= 0 ? 300 : i.indexOf("hvc1") >= 0 || i.indexOf("hev1") >= 0 ? 260 : i.indexOf("vp09") >= 0 || i.indexOf("vp9") >= 0 ? 240 : i.indexOf("av01") >= 0 ? 200 : 50 : i.indexOf("vp09") >= 0 || i.indexOf("vp9") >= 0 ? 300 : i.indexOf("hvc1") >= 0 || i.indexOf("hev1") >= 0 ? 250 : i.indexOf("avc1") >= 0 ? 220 : i.indexOf("av01") >= 0 ? 180 : 50;
}
function audioCodecRank(e) {
  var t = String(e || "").toLowerCase();
  return t.indexOf("mp4a.40.2") >= 0 ? 20 : t.indexOf("mp4a.40.5") >= 0 ? 10 : 5;
}
function qualityBadgeFor(e, t) {
  var r = String(t || "").toUpperCase();
  return r && "SDR" !== r ? "HDR" : e >= 48 ? "60fps" : "";
}
function parseHlsAttrs(e) {
  for (var t = {}, r = String(e || ""), i = 0, a = r.length; i < a;) {
    for (; i < a && ("," === r.charAt(i) || " " === r.charAt(i) || "\t" === r.charAt(i));) i++;
    for (var n = i; i < a && "=" !== r.charAt(i) && "," !== r.charAt(i);) i++;
    var o = r.slice(n, i).trim().toUpperCase();
    if (i >= a || "=" !== r.charAt(i)) for (; i < a && "," !== r.charAt(i);) i++;else {
      var s = "";
      if (++i < a && '"' === r.charAt(i)) {
        for (var l = ++i; i < a && '"' !== r.charAt(i);) i++;
        s = r.slice(l, i), i < a && '"' === r.charAt(i) && i++;
      } else {
        for (var u = i; i < a && "," !== r.charAt(i);) i++;
        s = r.slice(u, i).trim();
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
  return /DEFAULT=NO/i.test(t) ? t = t.replace(/DEFAULT=NO/gi, "DEFAULT=YES") : /DEFAULT=/i.test(t) || (t += ",DEFAULT=YES"), /AUTOSELECT=NO/i.test(t) ? t = t.replace(/AUTOSELECT=NO/gi, "AUTOSELECT=YES") : /AUTOSELECT=/i.test(t) || (t += ",AUTOSELECT=YES"), t;
}
function pickAudioLineForGroup(e, t) {
  var r,
    i = t ? e[t] : null;
  if (!i || !i.length) return "";
  for (r = 0; r < i.length; r++) if (i[r].isDefault) return i[r].line;
  for (r = 0; r < i.length; r++) if (i[r].autoSelect) return ensureDefaultAudioAttrs(i[r].line);
  return ensureDefaultAudioAttrs(i[0].line);
}
function parseOfficialHlsMaster(e, t) {
  var r,
    i = String(e || "").split(/\r?\n/),
    a = {},
    n = [];
  for (r = 0; r < i.length; r++) {
    var o = i[r].trim();
    if (o) if (0 !== o.indexOf("#EXT-X-MEDIA:")) {
      if (0 === o.indexOf("#EXT-X-STREAM-INF:")) {
        for (var s = "", l = r + 1; l < i.length; l++) {
          var u = i[l].trim();
          if (u) {
            if ("#" === u.charAt(0)) break;
            s = resolveRelUrl(t, u), r = l;
            break;
          }
        }
        if (!s || !/^https:\/\//i.test(s)) continue;
        var d = parseHlsAttrs(o.slice(18)),
          f = String(d.RESOLUTION || "").match(/^(\d+)x(\d+)$/i),
          c = f ? toInt(f[1]) : 0,
          h = f ? toInt(f[2]) : 0,
          p = toInt(d.BANDWIDTH),
          v = Math.round(parseFloat(d["FRAME-RATE"] || "0") || 0),
          g = String(d.CODECS || ""),
          m = String(d["VIDEO-RANGE"] || "SDR"),
          S = String(d.AUDIO || ""),
          y = classifyTier(c, h);
        if (y.tier <= 0) continue;
        n.push({
          tier: y.tier,
          id: y.id,
          label: y.label,
          width: c,
          height: h,
          bandwidth: p,
          fps: v,
          codecs: g,
          videoRange: m,
          audioGroup: S,
          infLine: stripSubtitlesAttr(o),
          uri: s
        });
      }
    } else {
      var E = parseHlsAttrs(o.slice(13));
      if ("AUDIO" === String(E.TYPE || "").toUpperCase() && E["GROUP-ID"]) {
        var A = E["GROUP-ID"];
        a[A] || (a[A] = []);
        var T = o;
        E.URI && !/^https?:\/\//i.test(E.URI) && (T = o.replace(/URI="[^"]*"/i, 'URI="' + resolveRelUrl(t, E.URI) + '"')), a[A].push({
          line: T,
          isDefault: "YES" === String(E.DEFAULT || "").toUpperCase(),
          autoSelect: "YES" === String(E.AUTOSELECT || "").toUpperCase()
        });
      }
    }
  }
  if (!n.length) return null;
  var b = {};
  for (r = 0; r < n.length; r++) {
    var O = n[r],
      x = b[O.tier];
    if (x) {
      var k = videoCodecRank(O.codecs, O.tier, !1) + audioCodecRank(O.codecs) + ("SDR" === O.videoRange.toUpperCase() ? 5 : 0),
        I = videoCodecRank(x.codecs, x.tier, !1) + audioCodecRank(x.codecs) + ("SDR" === x.videoRange.toUpperCase() ? 5 : 0);
      (k > I || k === I && O.fps > x.fps || k === I && O.fps === x.fps && O.bandwidth > x.bandwidth) && (b[O.tier] = O);
    } else b[O.tier] = O;
  }
  var D = [];
  for (var P in b) Object.prototype.hasOwnProperty.call(b, P) && D.push(b[P]);
  D.sort(function (e, t) {
    return t.tier - e.tier;
  });
  var _ = [];
  for (r = 0; r < D.length; r++) D[r].tier >= 360 && _.push(D[r]);
  var U = (_.length ? _ : D).slice(0, 15),
    M = [{
      id: "auto",
      label: "自动",
      badge: "Auto",
      url: t,
      isAuto: !0,
      default: !0
    }],
    N = "";
  for (r = 0; r < U.length; r++) {
    var R = U[r],
      C = pickAudioLineForGroup(a, R.audioGroup),
      L = ["#EXTM3U", "#EXT-X-INDEPENDENT-SEGMENTS"];
    C && L.push(C), L.push(R.infLine), L.push(R.uri);
    var w = L.join("\n") + "\n";
    0 === r && (N = w);
    var X = {
      id: R.id,
      label: R.label,
      playlist: w,
      playlistBaseUrl: t
    };
    R.width > 0 && (X.width = R.width), R.height > 0 && (X.height = R.height), R.bandwidth > 0 && (X.bandwidth = R.bandwidth);
    var B = qualityBadgeFor(R.fps, R.videoRange);
    B && (X.badge = B), M.push(X);
  }
  return {
    qualities: M,
    topPlaylist: N
  };
}
function buildOfficialHlsResult(e, t, r, i, a, n) {
  return host.fetchAsync({
    url: a,
    method: "GET",
    headers: {
      "User-Agent": n
    },
    timeoutMs: 8e3
  }).then(function (o) {
    var s = {
      id: e,
      ep: t,
      title: String(r || "").trim() || "第 " + t + " 集",
      duration: toInt(i),
      video_url: a,
      streams: {
        main: a
      }
    };
    n && (s.headers = {
      "User-Agent": n
    });
    var l = String(o && o.text || "");
    if (o && o.ok && 0 === l.indexOf("#EXTM3U")) {
      var u = parseOfficialHlsMaster(l, a);
      u && u.qualities && u.qualities.length >= 2 && (s.qualities = u.qualities, u.topPlaylist && (s.playlistHevc = u.topPlaylist, s.playlistBaseUrl = a));
    }
    return s;
  }, function () {
    var o = {
      id: e,
      ep: t,
      title: String(r || "").trim() || "第 " + t + " 集",
      duration: toInt(i),
      video_url: a,
      streams: {
        main: a
      }
    };
    return n && (o.headers = {
      "User-Agent": n
    }), o;
  });
}
function appendRangeParam(e, t, r) {
  var i = String(e || "");
  return /[?&]range=/i.test(i) ? i.replace(/([?&]range=)[^&]*/i, "$1" + t + "-" + r) : i + (i.indexOf("?") >= 0 ? "&" : "?") + "range=" + t + "-" + r;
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
    i = [],
    a = {};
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
            var f = toInt(n.width),
              c = toInt(n.height);
            if (f <= 0 || c <= 0) continue;
            var h = classifyTier(f, c);
            if (h.tier <= 0) continue;
            var p = toInt(n.fps),
              v = videoCodecRank(u, h.tier, !0),
              g = {
                tier: h.tier,
                id: h.id,
                label: h.label,
                itag: toInt(n.itag),
                url: String(n.url),
                codecs: u || "avc1.640028",
                width: f,
                height: c,
                fps: p,
                bitrate: d || 1e6,
                initRange: o,
                indexRange: s,
                score: v
              },
              m = a[h.tier];
            (!m || g.score > m.score || g.score === m.score && g.fps > m.fps || g.score === m.score && g.fps === m.fps && g.bitrate > m.bitrate) && (a[h.tier] = g);
          }
        } else {
          var S = n.audioTrack,
            y = (!S || !0 === S.audioIsDefault ? 1e4 : 0) + (140 === n.itag ? 500 : 139 === n.itag ? 300 : 100) + audioCodecRank(u);
          i.push({
            itag: toInt(n.itag),
            url: String(n.url),
            codecs: u || "mp4a.40.2",
            bitrate: d || 128e3,
            initRange: o,
            indexRange: s,
            score: y
          });
        }
      }
    }
  }
  if (!i.length) return null;
  i.sort(function (e, t) {
    return t.score !== e.score ? t.score - e.score : t.bitrate - e.bitrate;
  });
  var E = i[0],
    A = [];
  for (var T in a) Object.prototype.hasOwnProperty.call(a, T) && A.push(a[T]);
  if (!A.length) return null;
  A.sort(function (e, t) {
    return t.tier - e.tier;
  });
  var b = [];
  for (r = 0; r < A.length; r++) A[r].tier >= 360 && b.push(A[r]);
  var O,
    x = b.length ? b : A;
  if (x.length <= MAX_ADAPTIVE_VIDEOS) O = x;else {
    var k = {};
    for (r = 0; r < x.length; r++) k[x[r].tier] = x[r];
    var I = [x[0].tier, 1440, 1080, 720, 360, 480],
      D = {};
    for (O = [], r = 0; r < I.length && O.length < MAX_ADAPTIVE_VIDEOS; r++) {
      var P = I[r];
      !D[P] && k[P] && (D[P] = !0, O.push(k[P]));
    }
    O.sort(function (e, t) {
      return t.tier - e.tier;
    });
  }
  return {
    audio: E,
    videos: O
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
  for (var r = 0, i = e.length; r + 8 <= i;) {
    var a = readU32(e, r),
      n = e[r + 4],
      o = e[r + 5],
      s = e[r + 6],
      l = e[r + 7],
      u = 8;
    if (1 === a) {
      if (r + 16 > i) break;
      a = readU64(e, r + 8), u = 16;
    } else 0 === a && (a = i - r);
    var d = Math.min(i, r + a);
    if (115 === n && 105 === o && 100 === s && 120 === l) {
      var f = r + u;
      if (f + 20 > d) return null;
      var c = e[f];
      f += 4;
      var h,
        p = readU32(e, f += 4);
      if (f += 4, !p) return null;
      if (0 === c) {
        if (f + 12 > d) return null;
        h = readU32(e, f += 4), f += 4;
      } else {
        if (f + 20 > d) return null;
        h = readU64(e, f += 8), f += 8;
      }
      var v = e[f += 2] << 8 | e[f + 1];
      if (f += 2, !v) return null;
      for (var g = [], m = t + 1 + h, S = 0; S < v && f + 12 <= d; S++) {
        var y = readU32(e, f),
          E = readU32(e, f + 4);
        f += 12;
        var A = 2147483647 & y;
        0 === (y >>> 31 & 1) && A > 0 && E > 0 && g.push({
          start: m,
          end: m + A - 1,
          size: A,
          dur: E / p
        }), m += A;
      }
      return g.length ? g : null;
    }
    if (a < 8) break;
    r += a;
  }
  return null;
}
function compactSegmentsIfNeeded(e, t) {
  if (e.length * (String(t || "").length + 42) + 512 <= MAX_CHILD_PL_BYTES) return e;
  for (var r = [], i = null, a = 0; a < e.length; a++) {
    var n = e[a];
    i && i.end + 1 === n.start && i.size + n.size <= MAX_MERGED_SEG_BYTES && i.dur + n.dur <= MAX_MERGED_SEG_SECS ? (i.end = n.end, i.size += n.size, i.dur += n.dur) : (i = {
      start: n.start,
      end: n.end,
      size: n.size,
      dur: n.dur
    }, r.push(i));
  }
  return r;
}
function buildFmp4ChildPlaylist(e, t) {
  var r,
    i = compactSegmentsIfNeeded(t, e.url),
    a = 1;
  for (r = 0; r < i.length; r++) i[r].dur > a && (a = i[r].dur);
  var n = appendRangeParam(e.url, e.initRange.start, e.initRange.end),
    o = ["#EXTM3U", "#EXT-X-VERSION:7", "#EXT-X-TARGETDURATION:" + Math.max(1, Math.ceil(a)), "#EXT-X-MEDIA-SEQUENCE:0", "#EXT-X-PLAYLIST-TYPE:VOD", "#EXT-X-INDEPENDENT-SEGMENTS", '#EXT-X-MAP:URI="' + n + '"'];
  for (r = 0; r < i.length; r++) o.push("#EXTINF:" + i[r].dur.toFixed(3) + ","), o.push(appendRangeParam(e.url, i[r].start, i[r].end));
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
    var i = buildFmp4ChildPlaylist(e, r);
    return i ? {
      track: e,
      playlist: i,
      bytes: utf8BytesLen(i)
    } : null;
  }, function () {
    return null;
  });
}
function buildAdaptiveHlsResult(e, t, r, i, a, n) {
  var o = selectAdaptiveTracks(a);
  if (!o) return Promise.resolve(null);
  var s,
    l = [fetchTrackSidx(o.audio, n)];
  for (s = 0; s < o.videos.length; s++) l.push(fetchTrackSidx(o.videos[s], n));
  return Promise.all(l).then(function (a) {
    var o = a[0];
    if (!o || !o.playlist) return null;
    var l = [];
    for (s = 1; s < a.length; s++) a[s] && a[s].playlist && l.push(a[s]);
    if (!l.length) return null;
    var u = {
        "a.m3u8": o.playlist
      },
      d = o.bytes,
      f = [];
    for (s = 0; s < l.length; s++) {
      var c = l[s];
      if (!(f.length > 0 && d + c.bytes > MAX_TOTAL_INLINE_BYTES)) {
        if (d + c.bytes > MAX_TOTAL_INLINE_BYTES) return null;
        var h = "v_" + c.track.tier + ".m3u8";
        u[h] = c.playlist, d += c.bytes, f.push({
          key: h,
          track: c.track
        });
      }
    }
    if (!f.length) return null;
    var p = '#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="audio",NAME="Default",DEFAULT=YES,AUTOSELECT=YES,URI="a.m3u8"',
      v = ["#EXTM3U", "#EXT-X-VERSION:7", "#EXT-X-INDEPENDENT-SEGMENTS", p],
      g = [],
      m = "";
    for (s = 0; s < f.length; s++) {
      var S = f[s],
        y = S.track,
        E = y.bitrate + o.track.bitrate,
        A = "#EXT-X-STREAM-INF:BANDWIDTH=" + E + ',CODECS="' + (y.codecs + "," + o.track.codecs) + '",RESOLUTION=' + y.width + "x" + y.height + (y.fps > 0 ? ",FRAME-RATE=" + y.fps : "") + ',AUDIO="audio"';
      v.push(A), v.push(S.key);
      var T = ["#EXTM3U", "#EXT-X-VERSION:7", "#EXT-X-INDEPENDENT-SEGMENTS", p, A, S.key].join("\n") + "\n";
      0 === s && (m = T);
      var b = {
          id: y.id,
          label: y.label,
          playlist: T,
          width: y.width,
          height: y.height,
          bandwidth: E
        },
        O = qualityBadgeFor(y.fps, "SDR");
      O && (b.badge = O), g.push(b);
    }
    var x = v.join("\n") + "\n",
      k = [{
        id: "auto",
        label: "自动",
        badge: "Auto",
        playlist: x,
        isAuto: !0,
        default: !0
      }].concat(g),
      I = {
        id: e,
        ep: t,
        title: String(r || "").trim() || "第 " + t + " 集",
        duration: toInt(i),
        playlist: x,
        playlistHevc: m || x,
        inlinePlaylists: u,
        qualities: k
      };
    return n && (I.headers = {
      "User-Agent": n
    }), I;
  });
}
function pickMuxedFallback(e, t) {
  if (!e || "object" != typeof e) return null;
  var r,
    i = Array.isArray(e.formats) ? e.formats : [],
    a = [];
  for (r = 0; r < i.length; r++) {
    var n = i[r] || {};
    n.url && /^https:\/\//i.test(String(n.url)) && 0 === String(n.mimeType || "").indexOf("video/mp4") && (n.audioQuality || n.audioChannels) && a.push({
      url: String(n.url),
      h: toInt(n.height) || parseDigits(n.qualityLabel)
    });
  }
  if (a.sort(function (e, t) {
    return t.h - e.h;
  }), a.length) {
    var o = a[0],
      s = a[a.length - 1];
    return {
      main: s.url,
      hevc: o.h > s.h && o.url !== s.url ? o.url : "",
      ua: t
    };
  }
  for (r = 0; r < i.length; r++) if (i[r] && /^https:\/\//i.test(String(i[r].url || ""))) return {
    main: String(i[r].url),
    hevc: "",
    ua: t
  };
  return null;
}
function formatMp4Result(e, t, r, i, a) {
  var n = {
    main: a.main
  };
  a.hevc && a.hevc !== a.main && (n.hevc = a.hevc);
  var o = {
    id: e,
    ep: t,
    title: String(r || "").trim() || "第 " + t + " 集",
    duration: toInt(i),
    video_url: a.main,
    streams: n
  };
  return a.hevc && a.hevc !== a.main && (o.video_url_hevc = a.hevc), a.ua && (o.headers = {
    "User-Agent": a.ua
  }), o;
}
function getHlsUrl(e) {
  var t = e && e.streamingData && "string" == typeof e.streamingData.hlsManifestUrl ? e.streamingData.hlsManifestUrl.trim() : "";
  return /^https:\/\//i.test(t) ? t : "";
}
function fetchPlayerWith(e, t, r) {
  var i = CLIENTS[e];
  return apiPost(e, "player", {
    videoId: t,
    contentCheckOk: !0,
    racyCheckOk: !0
  }, r).then(function (t) {
    var r = isPlayable(t);
    return {
      kind: e,
      ua: i.ua,
      ok: r,
      data: t,
      hls: r ? getHlsUrl(t) : "",
      hasAdaptive: r && Boolean(selectAdaptiveTracks(t.streamingData)),
      muxed: r ? pickMuxedFallback(t.streamingData, i.ua) : null
    };
  }, function () {
    return {
      kind: e,
      ua: i.ua,
      ok: !1,
      data: null,
      hls: "",
      hasAdaptive: !1,
      muxed: null
    };
  });
}
function resolvePlaybackData(e) {
  function t(i, a) {
    return Promise.all([fetchPlayerWith("visionos", e, i), fetchPlayerWith("ios", e, i)]).then(function (e) {
      var n = e[0],
        o = e[1];
      if (n.hls) return {
        mode: "hls",
        primary: n,
        fallbackMuxed: o.muxed || n.muxed
      };
      if (o.hls) return {
        mode: "hls",
        primary: o,
        fallbackMuxed: n.muxed || o.muxed
      };
      if (n.hasAdaptive) return {
        mode: "adaptive",
        primary: n,
        fallbackMuxed: o.muxed || n.muxed
      };
      var s = reasonOf(n.data) || reasonOf(o.data);
      return a && /bot|sign in/i.test(s) ? (clearVisitorData(), mintVisitorData().then(function (e) {
        return e && e !== i ? t(e, !1) : r(e || i, n, o);
      })) : r(i, n, o);
    });
  }
  function r(t, r, i) {
    return Promise.all([fetchPlayerWith("vr", e, t), fetchPlayerWith("android", e, t)]).then(function (e) {
      var t = e[0],
        a = e[1],
        n = a.muxed || t.muxed || i.muxed || r.muxed;
      if (t.hls) return {
        mode: "hls",
        primary: t,
        fallbackMuxed: n
      };
      if (a.hls) return {
        mode: "hls",
        primary: a,
        fallbackMuxed: n
      };
      if (t.hasAdaptive) return {
        mode: "adaptive",
        primary: t,
        fallbackMuxed: n
      };
      if (i.hasAdaptive) return {
        mode: "adaptive",
        primary: i,
        fallbackMuxed: n
      };
      if (n) return {
        mode: "mp4",
        primary: a.muxed ? a : t.muxed ? t : i.muxed ? i : r,
        fallbackMuxed: n
      };
      var o = reasonOf(r.data) || reasonOf(t.data) || reasonOf(i.data) || reasonOf(a.data);
      return /bot|sign in/i.test(o) && clearVisitorData(), {
        mode: "none",
        primary: r.data ? r : t.data ? t : a,
        fallbackMuxed: null
      };
    });
  }
  return ensureVisitorData().then(function (e) {
    return t(e, !0);
  });
}
function finalizeResolvedPlayback(e, t, r, i, a) {
  if (!a || "none" === a.mode) {
    var n = reasonOf(a && a.primary && a.primary.data);
    if (/bot|sign in/i.test(n)) throw makeUserError("当前出口触发了 YouTube 人机验证，请切换代理节点或在「设置 → 视频源 → 站点验证与 Cookie」导入 YouTube Cookie 后重试");
    throw makeUserError(n || "未取到可用的播放直链");
  }
  var o = a.primary,
    s = o && o.data && o.data.videoDetails || {},
    l = s.title || r.title,
    u = s.lengthSeconds || r.dur;
  if ("hls" === a.mode && o.hls) return savePlMeta(i, s, o.hls, o.ua), buildOfficialHlsResult(e, t, l, u, o.hls, o.ua);
  if ("adaptive" === a.mode && o.data && o.data.streamingData) return savePlMeta(i, s, "", ""), buildAdaptiveHlsResult(e, t, l, u, o.data.streamingData, o.ua).then(function (r) {
    return r || (a.fallbackMuxed ? formatMp4Result(e, t, l, u, a.fallbackMuxed) : ensureVisitorData().then(function (r) {
      return fetchPlayerWith("android", i, r).then(function (r) {
        if (r.muxed) return formatMp4Result(e, t, l, u, r.muxed);
        throw makeUserError("未能解析自适应分段播放列表");
      });
    }));
  });
  if (a.fallbackMuxed) return savePlMeta(i, s, "", ""), Promise.resolve(formatMp4Result(e, t, l, u, a.fallbackMuxed));
  throw makeUserError("未取到可用的播放直链");
}
module.exports = {
  init: function () {
    return {
      ok: !0
    };
  },
  home: function (e) {
    var t,
      r = pageNo(e && e.page),
      i = pageSize(e && e.size);
    if (r > 1) {
      var a = getToken("home|" + (r - 1));
      if (!a) return {
        items: [],
        pagination: {
          page: r,
          pages: r - 1,
          size: i,
          total: 0
        }
      };
      t = {
        continuation: a
      };
    } else t = {
      browseId: "FEwhat_to_watch"
    };
    return apiPost("vr", "browse", t).then(function (e) {
      var t = buildCards(e);
      if (t.length) {
        var a = nextToken(e);
        return a && putToken("home|" + r, a), {
          items: t,
          pagination: {
            page: r,
            pages: a ? r + 1 : r,
            size: i,
            total: t.length
          }
        };
      }
      return r > 1 ? {
        items: [],
        pagination: {
          page: r,
          pages: r - 1,
          size: i,
          total: 0
        }
      } : searchPage(1, i, "music", "", "q|music").then(function (e) {
        return {
          items: e.items,
          pagination: e.pagination
        };
      });
    });
  },
  search: function (e) {
    var t = String(e && e.q || "").trim(),
      r = pageNo(e && e.page),
      i = pageSize(e && e.size);
    return t ? searchPage(r, i, t, "", "q|" + t).then(function (e) {
      return {
        keyword: t,
        items: e.items,
        pagination: e.pagination
      };
    }) : emptyPage(r, i);
  },
  category: function (e) {
    var t = String(e && e.cate || "music").trim() || "music",
      r = String(e && e.sort || e && e.order || "relevance").trim(),
      i = pageNo(e && e.page),
      a = pageSize(e && e.size),
      n = SORT_PARAMS[r] || "";
    return searchPage(i, a, CHANNEL_QUERY[t] || t, n, "c|" + t + "|" + r).then(function (e) {
      return {
        items: e.items,
        pagination: e.pagination
      };
    });
  },
  detail: function (e) {
    var t = Number(e && e.id);
    if (!isSafeId(t)) throw makeUserError("无效的影片编号");
    var r = resolveMeta(t);
    if (!r) throw makeUserError("该视频的索引已失效，请回到列表重新打开");
    var i = readPlMeta(r.vid),
      a = String(r.title || i && i.title || "").trim() || r.vid,
      n = r.dur || toInt(i && i.dur),
      o = i && i.desc ? String(i.desc) : "",
      s = String(i && i.author || r.author || "YouTube").trim() || "YouTube";
    return {
      id: t,
      title: a,
      description: o,
      cover: "https://i.ytimg.com/vi/" + r.vid + "/hqdefault.jpg",
      tags: [],
      score: 0,
      episode_count: 1,
      total_episodes: 1,
      episodes: [{
        ep_num: 1,
        title: a,
        duration: n,
        status: 1
      }],
      counts: {
        like: 0,
        collect: 0,
        comment: 0,
        hot: 0
      },
      author: {
        id: 1,
        name: s,
        avatar: ""
      },
      duration: n,
      is_finished: !0,
      is_original: 0
    };
  },
  playback: function (e) {
    var t = Number(e && e.id),
      r = Math.max(1, toInt(e && e.ep, 1));
    if (!isSafeId(t)) throw makeUserError("无效的影片编号");
    if (1 !== r) throw makeUserError("该视频只有 1 集");
    var i = resolveMeta(t);
    if (!i) throw makeUserError("该视频的索引已失效，请回到列表重新打开");
    var a = i.vid,
      n = readPlMeta(a);
    return n && n.hls && urlNotExpired(n.hls) ? host.fetchAsync({
      url: n.hls,
      method: "GET",
      headers: {
        "User-Agent": n.ua || VISIONOS_UA
      },
      timeoutMs: 8e3
    }).then(function (e) {
      var o = String(e && e.text || "");
      if (e && e.ok && 0 === o.indexOf("#EXTM3U")) {
        var s = {
          id: t,
          ep: r,
          title: String(n.title || i.title || "").trim() || "第 " + r + " 集",
          duration: toInt(n.dur || i.dur),
          video_url: n.hls,
          streams: {
            main: n.hls
          }
        };
        n.ua && (s.headers = {
          "User-Agent": n.ua
        });
        var l = parseOfficialHlsMaster(o, n.hls);
        return l && l.qualities && l.qualities.length >= 2 && (s.qualities = l.qualities, l.topPlaylist && (s.playlistHevc = l.topPlaylist, s.playlistBaseUrl = n.hls)), s;
      }
      return dropPlEntry(a), resolvePlaybackData(a).then(function (e) {
        return finalizeResolvedPlayback(t, r, i, a, e);
      });
    }, function () {
      return dropPlEntry(a), resolvePlaybackData(a).then(function (e) {
        return finalizeResolvedPlayback(t, r, i, a, e);
      });
    }) : resolvePlaybackData(a).then(function (e) {
      return finalizeResolvedPlayback(t, r, i, a, e);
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