(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "101movies";
var __hgInfo = {
  "name": "101Movies",
  "origins": [
    "https://101movies.pages.dev",
    "https://101movies.cc",
    "https://101movies-backup.pages.dev",
    "https://*.bfvvs.com",
    "https://*.maowushi.com",
    "https://*.ppqrrs.com"
  ],
  "mediaOrigins": [
    "https://image.tmdb.org",
    "https://*.bfvvs.com",
    "https://*.ymuuy.com",
    "https://bfikuncdn.com",
    "https://*.kkzycdn.com",
    "https://*.maowushi.com",
    "https://*.ppqrrs.com"
  ],
  "publishOrigins": [],
  "baseUrl": "https://101movies.pages.dev",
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
    "id": "cn",
    "label": "华语"
  },
  {
    "id": "anime",
    "label": "动漫"
  },
  {
    "id": "variety",
    "label": "综艺纪录"
  },
  {
    "id": "years",
    "label": "年度片单"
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

var DEFAULT_ORIGIN = "https://101movies.pages.dev",
  MIRRORS = [{
    url: "https://101movies.pages.dev",
    name: "主线路 (pages.dev)"
  }, {
    url: "https://101movies.cc",
    name: "国际镜像 (101movies.cc)"
  }, {
    url: "https://101movies-backup.pages.dev",
    name: "备用线路 (backup)"
  }],
  UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  TMDB_IMG_W500 = "https://image.tmdb.org/t/p/w500",
  TMDB_IMG_W342 = "https://image.tmdb.org/t/p/w342",
  TMDB_IMG_W780 = "https://image.tmdb.org/t/p/w780",
  DIRECT_PROBE_SUFFIXES = [".bfvvs.com", ".maowushi.com", ".ppqrrs.com"],
  MAX_INLINE_PLAYLIST_BYTES = 921600,
  AD_URL_PATTERNS = [/adjump/i, /guanggao/i, /adplayer/i, /\/cms\/ad\//i, /redtraffic/i],
  DISCOVER_YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015],
  GENRE_ID_TO_NAME = {
    28: "动作",
    12: "冒险",
    16: "动画",
    35: "喜剧",
    80: "犯罪",
    99: "纪录",
    18: "剧情",
    10751: "家庭",
    14: "奇幻",
    36: "历史",
    27: "恐怖",
    10402: "音乐",
    9648: "悬疑",
    10749: "爱情",
    878: "科幻",
    10770: "电视电影",
    53: "惊悚",
    10752: "战争",
    37: "西部",
    10759: "动作冒险",
    10762: "儿童",
    10763: "新闻",
    10764: "综艺",
    10765: "科幻奇幻",
    10766: "肥皂剧",
    10767: "脱口秀",
    10768: "战争政治"
  },
  TAG_GROUPS = [{
    code: "genre",
    id: 1,
    name: "题材类型",
    sort: 1,
    tags: [{
      id: 101,
      name: "华语",
      slug: "cn",
      is_hot: !0,
      video_count: 200,
      movieGenre: "cn",
      tvGenre: "cn"
    }, {
      id: 102,
      name: "动作",
      slug: "action",
      is_hot: !0,
      video_count: 180,
      movieGenre: "28",
      tvGenre: "10759"
    }, {
      id: 103,
      name: "科幻",
      slug: "scifi",
      is_hot: !0,
      video_count: 180,
      movieGenre: "878",
      tvGenre: "10765"
    }, {
      id: 104,
      name: "喜剧",
      slug: "comedy",
      is_hot: !0,
      video_count: 160,
      movieGenre: "35",
      tvGenre: "35"
    }, {
      id: 105,
      name: "剧情",
      slug: "drama",
      is_hot: !0,
      video_count: 200,
      movieGenre: "18",
      tvGenre: "18"
    }, {
      id: 106,
      name: "悬疑",
      slug: "mystery",
      is_hot: !0,
      video_count: 160,
      movieGenre: "9648",
      tvGenre: "9648"
    }, {
      id: 107,
      name: "犯罪",
      slug: "crime",
      is_hot: !0,
      video_count: 160,
      movieGenre: "80",
      tvGenre: "80"
    }, {
      id: 108,
      name: "惊悚",
      slug: "thriller",
      is_hot: !1,
      video_count: 140,
      movieGenre: "53",
      tvGenre: "9648"
    }, {
      id: 109,
      name: "恐怖",
      slug: "horror",
      is_hot: !1,
      video_count: 140,
      movieGenre: "27",
      tvGenre: "27"
    }, {
      id: 110,
      name: "爱情",
      slug: "romance",
      is_hot: !1,
      video_count: 160,
      movieGenre: "10749",
      tvGenre: "10749"
    }, {
      id: 111,
      name: "动画",
      slug: "animation",
      is_hot: !0,
      video_count: 180,
      movieGenre: "16",
      tvGenre: "16"
    }, {
      id: 112,
      name: "奇幻",
      slug: "fantasy",
      is_hot: !1,
      video_count: 140,
      movieGenre: "14",
      tvGenre: "10765"
    }, {
      id: 113,
      name: "冒险",
      slug: "adventure",
      is_hot: !1,
      video_count: 140,
      movieGenre: "12",
      tvGenre: "10759"
    }, {
      id: 114,
      name: "战争",
      slug: "war",
      is_hot: !1,
      video_count: 100,
      movieGenre: "10752",
      tvGenre: null
    }, {
      id: 115,
      name: "纪录",
      slug: "documentary",
      is_hot: !1,
      video_count: 80,
      movieGenre: "99",
      tvGenre: "99"
    }, {
      id: 116,
      name: "综艺",
      slug: "variety",
      is_hot: !0,
      video_count: 80,
      movieGenre: null,
      tvGenre: "10764"
    }, {
      id: 117,
      name: "家庭",
      slug: "family",
      is_hot: !1,
      video_count: 100,
      movieGenre: "10751",
      tvGenre: "10751"
    }, {
      id: 118,
      name: "历史",
      slug: "history",
      is_hot: !1,
      video_count: 80,
      movieGenre: "36",
      tvGenre: "36"
    }, {
      id: 119,
      name: "动作冒险",
      slug: "action-adventure",
      is_hot: !1,
      video_count: 140,
      movieGenre: "28",
      tvGenre: "10759"
    }, {
      id: 120,
      name: "科幻奇幻",
      slug: "scifi-fantasy",
      is_hot: !1,
      video_count: 140,
      movieGenre: "878",
      tvGenre: "10765"
    }]
  }, {
    code: "year",
    id: 2,
    name: "精选年份",
    sort: 2,
    tags: [{
      id: 201,
      name: "2026",
      slug: "2026",
      is_hot: !0,
      video_count: 40,
      year: 2026
    }, {
      id: 202,
      name: "2025",
      slug: "2025",
      is_hot: !0,
      video_count: 40,
      year: 2025
    }, {
      id: 203,
      name: "2024",
      slug: "2024",
      is_hot: !1,
      video_count: 38,
      year: 2024
    }, {
      id: 204,
      name: "2023",
      slug: "2023",
      is_hot: !1,
      video_count: 40,
      year: 2023
    }, {
      id: 205,
      name: "2022",
      slug: "2022",
      is_hot: !1,
      video_count: 40,
      year: 2022
    }, {
      id: 206,
      name: "2021",
      slug: "2021",
      is_hot: !1,
      video_count: 40,
      year: 2021
    }, {
      id: 207,
      name: "2020",
      slug: "2020",
      is_hot: !1,
      video_count: 40,
      year: 2020
    }, {
      id: 208,
      name: "2019",
      slug: "2019",
      is_hot: !1,
      video_count: 38,
      year: 2019
    }]
  }, {
    code: "channel",
    id: 3,
    name: "特色精选",
    sort: 3,
    tags: [{
      id: 301,
      name: "热门电影",
      slug: "trending-movie",
      is_hot: !0,
      video_count: 160,
      movieGenre: "all",
      tvGenre: null
    }, {
      id: 302,
      name: "热播剧集",
      slug: "trending-tv",
      is_hot: !0,
      video_count: 160,
      movieGenre: null,
      tvGenre: "all"
    }, {
      id: 303,
      name: "港台精选",
      slug: "hk",
      is_hot: !1,
      video_count: 160,
      movieGenre: "hk",
      tvGenre: "hk"
    }]
  }];
function trimOrigin(e) {
  var t = String(e || "").trim().replace(/\/+$/, "");
  return /^https:\/\/[^/\s]+$/i.test(t) ? t : DEFAULT_ORIGIN;
}
function getBaseUrl(e) {
  var t = e || host;
  return trimOrigin(t && t.info && t.info.baseUrl ? t.info.baseUrl : DEFAULT_ORIGIN);
}
function apiHeaders(e) {
  var t = trimOrigin(e);
  return {
    "User-Agent": UA,
    Accept: "application/json, text/plain, */*",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    Referer: t + "/",
    Origin: t
  };
}
function extractUrlOrigin(e) {
  var t = String(e || "").match(/^(https?:\/\/[^/?#]+)/i);
  return t ? t[1] : "";
}
function extractHostname(e) {
  var t = String(e || "").match(/^https?:\/\/([^/?#:]+)/i);
  return t ? t[1].toLowerCase() : "";
}
function canDirectProbe(e) {
  if (!/^https:\/\//i.test(String(e || ""))) return !1;
  var t = extractHostname(e);
  if (!t) return !1;
  for (var r = 0; r < DIRECT_PROBE_SUFFIXES.length; r++) {
    var i = DIRECT_PROBE_SUFFIXES[r];
    if (t.length > i.length && t.slice(-i.length) === i) return !0;
  }
  return !1;
}
function resolveRelativeUrl(e, t) {
  var r = String(e || "").trim();
  if (!r) return "";
  if (/^https?:\/\//i.test(r)) return r;
  var i = String(t || "").trim();
  if ("//" === r.slice(0, 2)) {
    var a = i.match(/^(https?:)/i);
    return (a ? a[1] : "https:") + r;
  }
  var n = extractUrlOrigin(i);
  if (!n) return r;
  if ("/" === r.charAt(0)) return n + r;
  for (var s = i.split("#")[0].split("?")[0], o = s.lastIndexOf("/"), l = ((o > n.length ? s.slice(0, o + 1) : n + "/").slice(n.length) + r).split("/"), c = [], u = 0; u < l.length; u++) {
    var d = l[u];
    d && "." !== d && (".." === d ? c.length > 0 && c.pop() : c.push(d));
  }
  return n + "/" + c.join("/");
}
function urlDirPrefix(e) {
  var t = String(e || "").split("#")[0].split("?")[0],
    r = t.lastIndexOf("/");
  return r > 8 ? t.slice(0, r + 1) : t;
}
function encodeId(e, t) {
  var r = Math.floor(Number(t));
  return !Number.isFinite(r) || r <= 0 ? 0 : "tv" === e ? 2 * r + 1 : 2 * r;
}
function decodeId(e) {
  var t = Math.floor(Number(e));
  if (!Number.isFinite(t) || t < 2) throw new Error("无效的影片编号");
  return {
    mediaType: t % 2 == 1 ? "tv" : "movie",
    tmdbId: Math.floor(t / 2)
  };
}
function cleanStr(e) {
  return String(e || "").replace(/[\u200e\u200f\u202a-\u202e]/g, "").trim();
}
function pickTitle(e) {
  var t = cleanStr(e && e.zh_title);
  if (t) return t;
  var r = cleanStr(e && (e.title || e.name) || "");
  return r || cleanStr(e && (e.original_title || e.original_name || e.en_title) || "") || "未命名影片";
}
function pickCover(e, t) {
  var r = cleanStr(e && e.poster_path),
    i = cleanStr(e && e.backdrop_path),
    a = "",
    n = [];
  if (r && (a = /^https?:\/\//i.test(r) ? r : TMDB_IMG_W500 + ("/" === r.charAt(0) ? r : "/" + r), /^https?:\/\//i.test(r) || n.push(TMDB_IMG_W342 + ("/" === r.charAt(0) ? r : "/" + r))), i) {
    var s = /^https?:\/\//i.test(i) ? i : TMDB_IMG_W780 + ("/" === i.charAt(0) ? i : "/" + i);
    a ? n.push(s) : a = s;
  }
  var o = cleanStr(t);
  return o && /^https:\/\//i.test(o) && (a ? -1 === n.indexOf(o) && o !== a && n.push(o) : a = o), {
    cover: a,
    cover_fallbacks: n
  };
}
function mapGenres(e, t) {
  var r = [],
    i = {};
  function a(e) {
    var t = cleanStr(e);
    t && !i[t] && r.length < 5 && (i[t] = !0, r.push(t));
  }
  if (e && e.is_chinese_origin && a("华语"), e && Array.isArray(e.genres)) for (var n = 0; n < e.genres.length; n++) {
    var s = e.genres[n],
      o = Number(s && "object" == typeof s ? s.id : s);
    GENRE_ID_TO_NAME[o] ? a(GENRE_ID_TO_NAME[o]) : s && s.name && a(s.name);
  } else if (e && Array.isArray(e.genre_ids)) for (var l = 0; l < e.genre_ids.length; l++) {
    var c = Number(e.genre_ids[l]);
    GENRE_ID_TO_NAME[c] && a(GENRE_ID_TO_NAME[c]);
  }
  return 0 === r.length && a("tv" === t ? "热播剧集" : "热门电影"), r;
}
function parseScore(e) {
  var t = Number(e && e.vote_average);
  return !Number.isFinite(t) || t <= 0 ? 0 : Math.round(10 * t) / 10;
}
function parseDateStr(e) {
  return cleanStr(e && (e.release_date || e.first_air_date) || "");
}
function parseYearNum(e) {
  var t = String(e || "").match(/^(\d{4})/);
  return t ? parseInt(t[1], 10) : 0;
}
function estimateHot(e, t) {
  var r = Number(e && e.popularity);
  if (Number.isFinite(r) && r > 0) return Math.max(100, Math.round(100 * r));
  var i = parseScore(e),
    a = i > 0 ? Math.round(1e3 * i) : 5e3;
  return Math.max(100, a - 50 * (t || 0));
}
function toVideoCard(e, t, r) {
  var i = e && "tv" === e.media_type ? "tv" : e && "movie" === e.media_type ? "movie" : "tv" === t || e && e.first_air_date && !e.release_date ? "tv" : "movie",
    a = encodeId(i, Number(e && e.id));
  if (!a) return null;
  var n = pickTitle(e),
    s = pickCover(e),
    o = parseScore(e),
    l = parseDateStr(e),
    c = parseYearNum(l),
    u = mapGenres(e, i),
    d = cleanStr(e && (e.zh_overview || e.overview) || ""),
    v = "tv" === i ? Math.max(1, Number(e && e.number_of_episodes) || 1) : 1,
    m = "tv" === i ? c ? c + " · 剧集" : "剧集" : c ? c + " · 电影" : "电影",
    h = {
      id: a,
      title: n,
      cover: s.cover,
      tags: u,
      score: o,
      episode_count: v,
      total_episodes: v,
      duration: m,
      hot: estimateHot(e, r),
      like_count: Math.round(120 * o),
      collect_count: Math.round(80 * o),
      comment_count: 0,
      is_finished: "movie" === i,
      is_original: 0,
      is_hot: (r || 0) < 6 ? 1 : 0,
      created_at: l || ""
    };
  return s.cover_fallbacks.length > 0 && (h.cover_fallbacks = s.cover_fallbacks), d && (h.description = d), h;
}
function fetchApiJson(e, t, r, i) {
  try {
    var a,
      n = e || host,
      s = i ? trimOrigin(i) : getBaseUrl(n),
      o = s + t,
      l = __hgAwait(n.fetchAsync({
        url: o,
        method: "GET",
        headers: apiHeaders(s),
        timeoutMs: r || 8e3
      }));
    if (!l || !l.ok) throw new Error("请求失败 (HTTP " + (l ? l.status : 0) + ")");
    try {
      a = JSON.parse(l.text || "");
    } catch (e) {
      throw new Error("上游返回非 JSON 数据");
    }
    return __hgSyncPromise.resolve(a);
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function fetchApiJsonSafe(e, t, r) {
  try {
    try {
      return __hgSyncPromise.resolve(__hgAwait(fetchApiJson(e, t, r)));
    } catch (e) {
      return __hgSyncPromise.resolve(null);
    }
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function dedupeCards(e) {
  for (var t = {}, r = [], i = 0; i < e.length; i++) {
    var a = e[i];
    a && a.id && !t[a.id] && (t[a.id] = !0, r.push(a));
  }
  return r;
}
function interleave(e, t) {
  for (var r = [], i = Math.max(e.length, t.length), a = 0; a < i; a++) a < e.length && r.push(e[a]), a < t.length && r.push(t[a]);
  return r;
}
function applyOrder(e, t) {
  var r = String(t || "hot").toLowerCase();
  if ("score" !== r && "latest" !== r) return e;
  var i = e.slice();
  return "score" === r ? i.sort(function (e, t) {
    return (t.score || 0) - (e.score || 0) || (t.hot || 0) - (e.hot || 0);
  }) : "latest" === r && i.sort(function (e, t) {
    var r = String(e.created_at || ""),
      i = String(t.created_at || "");
    return i !== r ? i > r ? 1 : -1 : (t.score || 0) - (e.score || 0);
  }), i;
}
function mapListResults(e, t) {
  for (var r = e && Array.isArray(e.results) ? e.results : [], i = [], a = 0; a < r.length; a++) {
    var n = r[a];
    if (n && n.id && (!n.media_type || "movie" === n.media_type || "tv" === n.media_type)) {
      var s = toVideoCard(n, t, a);
      s && i.push(s);
    }
  }
  return i;
}
function buildTrendingPath(e, t) {
  var r = cleanStr(t);
  return r && "all" !== r ? "/api/tmdb/trending/" + e + "?genre=" + encodeURIComponent(r) + "&v=7" : "/api/tmdb/trending/" + e + "?v=7";
}
function buildDiscoverPath(e, t, r) {
  var i = cleanStr(r),
    a = "?year=" + encodeURIComponent(String(t));
  return i && "all" !== i && (a += "&genre=" + encodeURIComponent(i)), "/api/tmdb/discover/" + e + a + "&v=7";
}
function qualityBonus(e) {
  var t = String(e || "").toUpperCase();
  return -1 !== t.indexOf("4K") ? 8 : -1 !== t.indexOf("2K") ? 6 : -1 !== t.indexOf("1080") ? 5 : -1 !== t.indexOf("720") || -1 !== t.indexOf("HD") ? 3 : -1 !== t.indexOf("CAM") || -1 !== t.indexOf("TS") || -1 !== t.indexOf("TC") || -1 !== t.indexOf("抢先") ? -45 : 0;
}
function isReliableDirectServer(e) {
  var t = String(e || "").toLowerCase().split("_")[0];
  return "server7" === t || "server10" === t || "server9" === t || "server5" === t || "server2" === t;
}
function scoreSource(e, t) {
  var r = String(e && e.sourceId || "").toLowerCase(),
    i = r.split("_")[0],
    a = Array.isArray(e && e.episodes) ? e.episodes.length : 0;
  if (0 === a) return -999;
  var n = 10;
  return "server7" === i ? n = 100 : "server10" === i ? n = 90 : "server9" === i ? n = 88 : "server5" === i ? n = 82 : "server2" === i ? n = 74 : "server8" === i ? n = 30 : "server6" === i ? n = 24 : "server4" === i ? n = 16 : "server3" === i ? n = 14 : "server1" === i && (n = 12), n += qualityBonus(e && e.quality), -1 !== r.indexOf("_guo") ? n += 3 : -1 !== r.indexOf("_yue") && (n -= 1), t >= 4 && a < Math.ceil(.5 * t) ? n -= 35 : t >= 2 && a >= t && (n += 4), n;
}
function rankVodSources(e) {
  if (!Array.isArray(e) || 0 === e.length) return [];
  for (var t = 0, r = 0, i = 0; i < e.length; i++) {
    var a = e[i],
      n = Array.isArray(a && a.episodes) ? a.episodes.length : 0;
    n > r && (r = n), isReliableDirectServer(a && a.sourceId) && n > t && (t = n);
  }
  for (var s = t > 0 ? t : r, o = [], l = 0; l < e.length; l++) {
    var c = e[l];
    c && Array.isArray(c.episodes) && 0 !== c.episodes.length && o.push({
      src: c,
      score: scoreSource(c, s),
      idx: l
    });
  }
  return o.sort(function (e, t) {
    return t.score - e.score || e.idx - t.idx;
  }), o.map(function (e) {
    return e.src;
  });
}
function pickEpisodeFromSource(e, t) {
  var r = Array.isArray(e && e.episodes) ? e.episodes : [];
  if (0 === r.length) return null;
  var i = Math.max(1, Math.floor(Number(t) || 1));
  if (i <= r.length) {
    var a = r[i - 1];
    if (a && cleanStr(a.url)) return a;
  }
  for (var n = new RegExp("(?:第|^|\\D)0*" + i + "(?:集|话|期|$|\\D)"), s = 0; s < r.length; s++) {
    var o = r[s];
    if (o && cleanStr(o.url) && n.test(cleanStr(o.name))) return o;
  }
  return 1 === i && r[0] && cleanStr(r[0].url) ? r[0] : null;
}
function isAdSegmentUrl(e) {
  for (var t = String(e || ""), r = 0; r < AD_URL_PATTERNS.length; r++) if (AD_URL_PATTERNS[r].test(t)) return !0;
  return !1;
}
function stripSplicedAds(e, t) {
  if (!e || -1 === e.indexOf("#EXTM3U")) return null;
  if (-1 !== e.indexOf("#EXT-X-STREAM-INF")) return null;
  if (e.length > MAX_INLINE_PLAYLIST_BYTES) return null;
  for (var r = e.split(/\r?\n/), i = [], a = [], n = {
      hasLeadingDisc: !1,
      segments: [],
      duration: 0,
      singleDir: null
    }, s = [], o = 0, l = "", c = !1, u = !1, d = 0; d < r.length; d++) {
    var v = r[d].trim();
    if (v) if ("#EXT-X-ENDLIST" !== v) {
      if ("#EXT-X-DISCONTINUITY" !== v) {
        if ("#" !== v.charAt(0)) {
          c = !0;
          var m = resolveRelativeUrl(v, t),
            h = urlDirPrefix(m);
          n.segments.push({
            rawUri: v,
            absUrl: m,
            dirPrefix: h,
            duration: o,
            activeKey: l,
            preTags: s
          }), n.duration += o, s = [], o = 0;
        } else if (0 === v.indexOf("#EXT-X-KEY:") && (l = v), c || 0 === v.indexOf("#EXTINF:") || 0 === v.indexOf("#EXT-X-BYTERANGE") || 0 === v.indexOf("#EXT-X-KEY:")) {
          if (0 === v.indexOf("#EXTINF:")) {
            var f = v.match(/^#EXTINF:([0-9.]+)/);
            o = f ? parseFloat(f[1]) : 0, (!Number.isFinite(o) || o < 0) && (o = 0);
          }
          s.push(v);
        } else i.push(v);
      } else n.segments.length > 0 && a.push(n), n = {
        hasLeadingDisc: !0,
        segments: [],
        duration: 0,
        singleDir: null
      }, s = [], o = 0;
    } else u = !0;
  }
  if (n.segments.length > 0 && a.push(n), a.length < 2) return null;
  for (var p = {}, g = 0, _ = 0, S = 0; S < a.length; S++) {
    for (var A = a[S], y = A.segments[0].dirPrefix, b = 0; b < A.segments.length; b++) {
      var M = A.segments[b];
      _++, g += M.duration, p[M.dirPrefix] = (p[M.dirPrefix] || 0) + M.duration, M.dirPrefix !== y && (y = null);
    }
    A.singleDir = y;
  }
  if (_ < 12 || g <= 0) return null;
  for (var T = "", R = -1, E = Object.keys(p), G = 0; G < E.length; G++) p[E[G]] > R && (R = p[E[G]], T = E[G]);
  if (!T || R / g < .72) return null;
  for (var I = 0, N = 0, w = 0; w < a.length; w++) {
    for (var x = a[w], D = x.segments.length <= 15 && x.duration <= 45, P = !0, O = 0; O < x.segments.length; O++) if (!isAdSegmentUrl(x.segments[O].absUrl)) {
      P = !1;
      break;
    }
    var k = null !== x.singleDir && x.singleDir !== T,
      U = w > 0 && a[w - 1].singleDir === T,
      L = w + 1 < a.length && a[w + 1].singleDir === T,
      C = !1;
    (P || k && D && (U || L) && (x.hasLeadingDisc || 0 === w)) && (C = !0), x.dropped = C, C ? I++ : N += x.segments.length;
  }
  if (0 === I || N < 5) return null;
  for (var J = i.length > 0 ? i.slice() : ["#EXTM3U", "#EXT-X-VERSION:3"], X = "", F = !1, B = 0; B < a.length; B++) {
    var V = a[B];
    if (!V.dropped) {
      F && V.hasLeadingDisc && V.singleDir !== T && J.push("#EXT-X-DISCONTINUITY");
      for (var Y = 0; Y < V.segments.length; Y++) {
        for (var z = V.segments[Y], H = !1, W = 0; W < z.preTags.length; W++) 0 === z.preTags[W].indexOf("#EXT-X-KEY:") && (H = !0);
        z.activeKey && z.activeKey !== X && !H && (J.push(z.activeKey), X = z.activeKey);
        for (var K = 0; K < z.preTags.length; K++) {
          var j = z.preTags[K];
          J.push(j), 0 === j.indexOf("#EXT-X-KEY:") && (X = j);
        }
        J.push(z.rawUri), F = !0;
      }
    }
  }
  u && J.push("#EXT-X-ENDLIST");
  var q = J.join("\n") + "\n";
  return q.length > MAX_INLINE_PLAYLIST_BYTES ? null : q;
}
function pickBestVariantFromMaster(e, t) {
  for (var r = e.split(/\r?\n/), i = "", a = -1, n = 0, s = 0; s < r.length; s++) {
    var o = r[s].trim();
    if (o) if (0 !== o.indexOf("#EXT-X-STREAM-INF:")) {
      if ("#" !== o.charAt(0)) {
        var l = resolveRelativeUrl(o, t);
        l && n >= a && (a = n, i = l), n = 0;
      }
    } else {
      var c = o.match(/BANDWIDTH=(\d+)/i);
      n = c ? parseInt(c[1], 10) : 0;
    }
  }
  return i;
}
function probeCandidateStream(e, t, r) {
  try {
    var i = e || host,
      a = r.url;
    try {
      if (canDirectProbe(a)) {
        var n = __hgAwait(i.fetchAsync({
          url: a,
          method: "GET",
          headers: {
            "User-Agent": UA,
            Accept: "*/*"
          },
          timeoutMs: 4500
        }));
        if (!n || !n.ok || !n.text || -1 === n.text.indexOf("#EXTM3U")) return __hgSyncPromise.resolve({
          ok: !1,
          cand: r
        });
        var s = n.url || a,
          o = n.text;
        if (-1 !== o.indexOf("#EXT-X-STREAM-INF")) {
          var l = pickBestVariantFromMaster(o, s);
          if (l && canDirectProbe(l)) try {
            var c = __hgAwait(i.fetchAsync({
              url: l,
              method: "GET",
              headers: {
                "User-Agent": UA,
                Accept: "*/*"
              },
              timeoutMs: 4500
            }));
            if (c && c.ok && c.text && -1 !== c.text.indexOf("#EXTM3U")) {
              var u = c.url || l,
                d = stripSplicedAds(c.text, u);
              if (d) return __hgSyncPromise.resolve({
                ok: !0,
                cand: r,
                videoUrl: u,
                playlist: d,
                playlistBaseUrl: u
              });
            }
          } catch (e) {}
          return __hgSyncPromise.resolve({
            ok: !0,
            cand: r,
            videoUrl: a
          });
        }
        var v = stripSplicedAds(o, s);
        return __hgSyncPromise.resolve(v ? {
          ok: !0,
          cand: r,
          videoUrl: s,
          playlist: v,
          playlistBaseUrl: s
        } : {
          ok: !0,
          cand: r,
          videoUrl: a
        });
      }
      var m = t + "/api/vod/proxy?mode=manifest&url=" + encodeURIComponent(a),
        h = __hgAwait(i.fetchAsync({
          url: m,
          method: "GET",
          headers: apiHeaders(t),
          timeoutMs: 4500
        }));
      return __hgSyncPromise.resolve(h && h.ok && h.text && -1 !== h.text.indexOf("#EXTM3U") ? {
        ok: !0,
        cand: r,
        videoUrl: a
      } : {
        ok: !1,
        cand: r
      });
    } catch (e) {
      return __hgSyncPromise.resolve({
        ok: !1,
        cand: r
      });
    }
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function resolveVodWithFallback(e, t, r, i) {
  try {
    var a = "/api/vod/resolve?type=" + encodeURIComponent(t) + "&id=" + encodeURIComponent(String(r)) + "&v=15",
      n = __hgAwait(fetchApiJsonSafe(e, a, 9e3));
    if (n && Array.isArray(n.sources) && n.sources.length > 0) return __hgSyncPromise.resolve(n);
    if ("tv" === t) {
      var s = __hgAwait(fetchApiJsonSafe(e, a + "&season=1", 8e3));
      if (s && Array.isArray(s.sources) && s.sources.length > 0) return __hgSyncPromise.resolve(s);
    }
    var o = cleanStr(i);
    if (o) {
      var l = __hgAwait(fetchApiJsonSafe(e, a + "&wd=" + encodeURIComponent(o), 8e3));
      if (l && Array.isArray(l.sources) && l.sources.length > 0) return __hgSyncPromise.resolve(l);
    }
    return __hgSyncPromise.resolve(n || {
      sources: []
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function findTagDef(e) {
  for (var t = cleanStr(e), r = t.toLowerCase(), i = 0; i < TAG_GROUPS.length; i++) for (var a = TAG_GROUPS[i].tags, n = 0; n < a.length; n++) {
    var s = a[n];
    if (s.name === t || s.slug === r) return s;
  }
  return null;
}
function fetchMediaSlice(e, t, r, i) {
  try {
    var a = Math.max(1, Math.floor(Number(i) || 1));
    if (1 === a) return __hgSyncPromise.resolve(mapListResults(__hgAwait(fetchApiJsonSafe(e, buildTrendingPath(t, r), 7500)), t));
    var n = a - 2;
    if (n >= 0 && n < DISCOVER_YEARS.length) {
      var s = DISCOVER_YEARS[n];
      return __hgSyncPromise.resolve(mapListResults(__hgAwait(fetchApiJsonSafe(e, buildDiscoverPath(t, s, r), 7500)), t));
    }
    return __hgSyncPromise.resolve([]);
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function init(e, t) {
  try {
    return __hgSyncPromise.resolve({
      ok: !0,
      origin: getBaseUrl(t)
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function home(e, t) {
  try {
    var r,
      i = Math.max(1, Math.floor(Number(e && e.page) || 1)),
      a = Math.max(1, Math.min(40, Math.floor(Number(e && e.size) || 24))),
      n = 10;
    if (1 === i) return __hgSyncPromise.resolve({
      items: dedupeCards(interleave(mapListResults((r = __hgAwait(Promise.all([fetchApiJsonSafe(t, buildTrendingPath("movie", "all"), 8e3), fetchApiJsonSafe(t, buildTrendingPath("movie", "cn"), 8e3)])))[0], "movie"), mapListResults(r[1], "movie"))).slice(0, a),
      pagination: {
        page: i,
        size: a,
        pages: n,
        total: n * a
      }
    });
    if (2 === i) return __hgSyncPromise.resolve({
      items: dedupeCards(interleave(mapListResults((r = __hgAwait(Promise.all([fetchApiJsonSafe(t, buildTrendingPath("tv", "cn"), 8e3), fetchApiJsonSafe(t, buildTrendingPath("tv", "all"), 8e3)])))[0], "tv"), mapListResults(r[1], "tv"))).slice(0, a),
      pagination: {
        page: i,
        size: a,
        pages: n,
        total: n * a
      }
    });
    var s = i - 3;
    if (s >= 0 && s < DISCOVER_YEARS.length) {
      var o = DISCOVER_YEARS[s];
      return __hgSyncPromise.resolve({
        items: dedupeCards(interleave(mapListResults((r = __hgAwait(Promise.all([fetchApiJsonSafe(t, buildDiscoverPath("movie", o, "all"), 8e3), fetchApiJsonSafe(t, buildDiscoverPath("tv", o, "all"), 8e3)])))[0], "movie"), mapListResults(r[1], "tv"))).slice(0, a),
        pagination: {
          page: i,
          size: a,
          pages: n,
          total: n * a
        }
      });
    }
    return __hgSyncPromise.resolve({
      items: [],
      pagination: {
        page: i,
        size: a,
        pages: n,
        total: n * a
      }
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function category(e, t) {
  try {
    var r = cleanStr(e && e.cate || "movie").toLowerCase(),
      i = cleanStr(e && e.sort || "all"),
      a = cleanStr(e && e.order || "hot"),
      n = Math.max(1, Math.floor(Number(e && e.page) || 1)),
      s = Math.max(1, Math.min(40, Math.floor(Number(e && e.size) || 20))),
      o = [],
      l = DISCOVER_YEARS.length + 1;
    if ("movie" === r) {
      var c = i && "all" !== i ? i : "all";
      o = __hgAwait(fetchMediaSlice(t, "movie", c, n));
    } else if ("tv" === r) {
      var u = i && "all" !== i ? i : "all";
      o = __hgAwait(fetchMediaSlice(t, "tv", u, n));
    } else if ("cn" === r) {
      if ("movie" === i) o = __hgAwait(fetchMediaSlice(t, "movie", "cn", n));else if ("tv" === i) o = __hgAwait(fetchMediaSlice(t, "tv", "cn", n));else {
        var d = __hgAwait(Promise.all([fetchMediaSlice(t, "movie", "cn", n), fetchMediaSlice(t, "tv", "cn", n)]));
        o = dedupeCards(interleave(d[0], d[1]));
      }
    } else if ("anime" === r) {
      if ("movie" === i) o = __hgAwait(fetchMediaSlice(t, "movie", "16", n));else if ("tv" === i) o = __hgAwait(fetchMediaSlice(t, "tv", "16", n));else {
        var v = __hgAwait(Promise.all([fetchMediaSlice(t, "tv", "16", n), fetchMediaSlice(t, "movie", "16", n)]));
        o = dedupeCards(interleave(v[0], v[1]));
      }
    } else if ("variety" === r) o = "99_m" === i ? __hgAwait(fetchMediaSlice(t, "movie", "99", n)) : "99_t" === i ? __hgAwait(fetchMediaSlice(t, "tv", "99", n)) : __hgAwait(fetchMediaSlice(t, "tv", "10764", n));else if ("years" === r) {
      var m = /^\d{4}$/.test(i) ? parseInt(i, 10) : 2026;
      if (l = 2, 1 === n) {
        var h = __hgAwait(Promise.all([fetchApiJsonSafe(t, buildDiscoverPath("movie", m, "all"), 8e3), fetchApiJsonSafe(t, buildDiscoverPath("tv", m, "all"), 8e3)]));
        o = dedupeCards(interleave(mapListResults(h[0], "movie"), mapListResults(h[1], "tv")));
      } else if (2 === n) {
        var f = __hgAwait(Promise.all([fetchApiJsonSafe(t, buildDiscoverPath("movie", m, "cn"), 8e3), fetchApiJsonSafe(t, buildDiscoverPath("tv", m, "cn"), 8e3)]));
        o = dedupeCards(interleave(mapListResults(f[0], "movie"), mapListResults(f[1], "tv")));
      }
    } else o = __hgAwait(fetchMediaSlice(t, "movie", "all", n));
    return __hgSyncPromise.resolve({
      items: o = applyOrder(dedupeCards(o), a).slice(0, s),
      pagination: {
        page: n,
        size: s,
        pages: l,
        total: l * s
      }
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function search(e, t) {
  try {
    var r = cleanStr(e && e.q),
      i = Math.max(1, Math.floor(Number(e && e.page) || 1)),
      a = Math.max(1, Math.min(40, Math.floor(Number(e && e.size) || 20)));
    if (!r) return __hgSyncPromise.resolve({
      keyword: "",
      items: [],
      pagination: {
        page: i,
        size: a,
        pages: 0,
        total: 0
      }
    });
    var n = dedupeCards(mapListResults(__hgAwait(fetchApiJsonSafe(t, "/api/tmdb/search?q=" + encodeURIComponent(r) + "&v=16", 9e3)), "movie")),
      s = n.length,
      o = s > 0 ? Math.ceil(s / a) : 0,
      l = (i - 1) * a;
    return __hgSyncPromise.resolve({
      keyword: r,
      items: l < s ? n.slice(l, l + a) : [],
      pagination: {
        page: i,
        size: a,
        pages: o,
        total: s
      }
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function tags() {
  try {
    for (var e = [], t = 0; t < TAG_GROUPS.length; t++) {
      for (var r = TAG_GROUPS[t], i = [], a = 0; a < r.tags.length; a++) {
        var n = r.tags[a];
        i.push({
          id: n.id,
          name: n.name,
          slug: n.slug,
          cate_id: r.id,
          cate_name: r.name,
          hot_score: n.is_hot ? 100 - a : 50 - a,
          is_hot: !!n.is_hot,
          sort: a + 1,
          video_count: n.video_count
        });
      }
      e.push({
        code: r.code,
        id: r.id,
        name: r.name,
        sort: r.sort,
        tags: i
      });
    }
    return __hgSyncPromise.resolve({
      categories: e
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function hotTags() {
  try {
    for (var e = [], t = 0; t < TAG_GROUPS.length; t++) for (var r = TAG_GROUPS[t].tags, i = 0; i < r.length; i++) r[i].is_hot && e.push({
      name: r[i].name,
      slug: r[i].slug
    });
    return __hgSyncPromise.resolve({
      items: e.slice(0, 14)
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function tagVideos(e, t) {
  try {
    var r = cleanStr(e && e.tag),
      i = cleanStr(e && e.sort || "hot"),
      a = Math.max(1, Math.floor(Number(e && e.page) || 1)),
      n = Math.max(1, Math.min(40, Math.floor(Number(e && e.size) || 20))),
      s = findTagDef(r),
      o = [],
      l = 1;
    if (s && s.year) {
      if (l = 2, 1 === a) {
        var c = __hgAwait(Promise.all([fetchApiJsonSafe(t, buildDiscoverPath("movie", s.year, "all"), 8e3), fetchApiJsonSafe(t, buildDiscoverPath("tv", s.year, "all"), 8e3)]));
        o = dedupeCards(interleave(mapListResults(c[0], "movie"), mapListResults(c[1], "tv")));
      } else if (2 === a) {
        var u = __hgAwait(Promise.all([fetchApiJsonSafe(t, buildDiscoverPath("movie", s.year, "cn"), 8e3), fetchApiJsonSafe(t, buildDiscoverPath("tv", s.year, "cn"), 8e3)]));
        o = dedupeCards(interleave(mapListResults(u[0], "movie"), mapListResults(u[1], "tv")));
      }
    } else if (s) {
      if (l = DISCOVER_YEARS.length + 1, s.movieGenre && s.tvGenre) {
        var d = __hgAwait(Promise.all([fetchMediaSlice(t, "movie", s.movieGenre, a), fetchMediaSlice(t, "tv", s.tvGenre, a)]));
        o = dedupeCards(interleave(d[0], d[1]));
      } else s.movieGenre ? o = __hgAwait(fetchMediaSlice(t, "movie", s.movieGenre, a)) : s.tvGenre && (o = __hgAwait(fetchMediaSlice(t, "tv", s.tvGenre, a)));
    } else if (r) {
      var v = dedupeCards(mapListResults(__hgAwait(fetchApiJsonSafe(t, "/api/tmdb/search?q=" + encodeURIComponent(r) + "&v=16", 8500)), "movie"));
      l = v.length > 0 ? Math.ceil(v.length / n) : 0;
      var m = (a - 1) * n;
      o = m < v.length ? v.slice(m, m + n) : [];
    }
    return __hgSyncPromise.resolve({
      items: o = applyOrder(dedupeCards(o), i).slice(0, n),
      pagination: {
        page: a,
        size: n,
        pages: l,
        total: l * n
      }
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function rank(e, t) {
  try {
    var r = cleanStr(e && e.kind || "hot").toLowerCase(),
      i = [],
      a = "热度";
    if ("recommend" === r) {
      a = "评分";
      var n = __hgAwait(Promise.all([fetchApiJsonSafe(t, buildTrendingPath("movie", "all"), 8e3), fetchApiJsonSafe(t, buildTrendingPath("tv", "all"), 8e3), fetchApiJsonSafe(t, buildTrendingPath("movie", "cn"), 8e3)]));
      (i = dedupeCards(mapListResults(n[0], "movie").concat(mapListResults(n[1], "tv")).concat(mapListResults(n[2], "movie")))).sort(function (e, t) {
        return (t.score || 0) - (e.score || 0) || (t.hot || 0) - (e.hot || 0);
      });
    } else if ("potential" === r) {
      a = "新片";
      var s = __hgAwait(Promise.all([fetchApiJsonSafe(t, buildDiscoverPath("movie", 2026, "all"), 8e3), fetchApiJsonSafe(t, buildDiscoverPath("tv", 2026, "all"), 8e3)]));
      i = dedupeCards(interleave(mapListResults(s[0], "movie"), mapListResults(s[1], "tv")));
    } else {
      r = "hot", a = "热度";
      var o = __hgAwait(Promise.all([fetchApiJsonSafe(t, buildTrendingPath("movie", "all"), 8e3), fetchApiJsonSafe(t, buildTrendingPath("tv", "all"), 8e3)]));
      i = dedupeCards(interleave(mapListResults(o[0], "movie"), mapListResults(o[1], "tv")));
    }
    for (var l = [], c = Math.min(20, i.length), u = 0; u < c; u++) {
      var d = i[u],
        v = "recommend" === r ? Math.round(10 * (d.score || 0)) : Math.max(100, (d.hot || 5e3) - 80 * u),
        m = d.id % 2 == 1,
        h = {
          rank: u + 1,
          video_id: d.id,
          title: d.title,
          cover: d.cover,
          tags: d.tags || [],
          score: d.score || 0,
          cate_name: m ? "剧集" : "电影",
          episode_count: d.episode_count || 1,
          is_finished: !!d.is_finished,
          metric_label: a,
          metric_value: v,
          metrics: {
            collect: d.collect_count || 0,
            comment: d.comment_count || 0,
            like: d.like_count || 0,
            play: d.hot || v
          }
        };
      d.cover_fallbacks && d.cover_fallbacks.length > 0 && (h.cover_fallbacks = d.cover_fallbacks), l.push(h);
    }
    return __hgSyncPromise.resolve({
      type: r,
      items: l
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function searchHot(e, t) {
  try {
    for (var r = __hgAwait(Promise.all([fetchApiJsonSafe(t, buildTrendingPath("movie", "cn"), 7500), fetchApiJsonSafe(t, buildTrendingPath("tv", "cn"), 7500), fetchApiJsonSafe(t, buildTrendingPath("movie", "all"), 7500)])), i = dedupeCards(interleave(mapListResults(r[0], "movie"), mapListResults(r[1], "tv")).concat(mapListResults(r[2], "movie"))), a = [], n = 0; n < Math.min(12, i.length); n++) {
      var s = i[n];
      a.push({
        video_id: s.id,
        title: s.title,
        plays: s.score > 0 ? s.score.toFixed(1) + "分" : "热播"
      });
    }
    return __hgSyncPromise.resolve({
      items: a
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function detail(e, t) {
  try {
    var r = decodeId(e && e.id),
      i = r.mediaType,
      a = r.tmdbId,
      n = __hgAwait(Promise.all([fetchApiJsonSafe(t, "/api/tmdb/" + i + "/" + encodeURIComponent(String(a)) + "?v=8", 8500), resolveVodWithFallback(t, i, a, "")])),
      s = n[0],
      o = n[1];
    if (!(s || o && Array.isArray(o.sources) && 0 !== o.sources.length)) throw new Error("未找到该影片详情");
    var l = pickTitle(s = s || {
        id: a,
        media_type: i
      }),
      c = rankVodSources(o && o.sources);
    if (0 === c.length && l) {
      var u = __hgAwait(resolveVodWithFallback(t, i, a, l));
      c = rankVodSources(u && u.sources);
    }
    var d = c.length > 0 ? c[0] : null,
      v = pickCover(s, d ? cleanStr(d.vodPic) : ""),
      m = mapGenres(s, i),
      h = parseScore(s),
      f = parseDateStr(s),
      p = [],
      g = [],
      _ = parseYearNum(f);
    if (_ && g.push(String(_)), Array.isArray(s.production_countries) && s.production_countries.length > 0) {
      for (var S = [], A = 0; A < Math.min(2, s.production_countries.length); A++) {
        var y = cleanStr(s.production_countries[A] && (s.production_countries[A].name || s.production_countries[A].iso_3166_1));
        y && S.push(y);
      }
      S.length > 0 && g.push(S.join(" / "));
    }
    if ("movie" === i && Number(s.runtime) > 0 ? g.push(Math.round(Number(s.runtime)) + " 分钟") : "tv" === i && Number(s.number_of_seasons) > 0 && g.push("共 " + Number(s.number_of_seasons) + " 季"), d && cleanStr(d.vodRemarks) && g.push(cleanStr(d.vodRemarks)), g.length > 0 && p.push(g.join(" · ")), Array.isArray(s.cast) && s.cast.length > 0) {
      for (var b = [], M = 0; M < Math.min(5, s.cast.length); M++) {
        var T = s.cast[M],
          R = cleanStr("string" == typeof T ? T : T && T.name);
        R && b.push(R);
      }
      b.length > 0 && p.push("主演：" + b.join(" / "));
    }
    var E = cleanStr(s.zh_overview || s.overview);
    E && p.push(E);
    var G = [],
      I = "movie" === i && Number(s.runtime) > 0 ? Math.round(60 * Number(s.runtime)) : 0;
    if (d && Array.isArray(d.episodes) && d.episodes.length > 0) for (var N = 0; N < d.episodes.length; N++) {
      var w = d.episodes[N],
        x = cleanStr(w && w.name) || ("movie" === i ? "正片" : "第" + (N + 1) + "集");
      G.push({
        ep_num: N + 1,
        title: x,
        duration: I,
        status: 1
      });
    } else G.push({
      ep_num: 1,
      title: "movie" === i ? "正片" : "第1集",
      duration: I,
      status: 1
    });
    var D = "101Movies";
    if (Array.isArray(s.cast) && s.cast.length > 0) {
      var P = s.cast[0],
        O = cleanStr("string" == typeof P ? P : P && P.name);
      O && (D = O);
    }
    var k = estimateHot(s, 0),
      U = {
        id: encodeId(i, a),
        title: l,
        description: p.join("\n"),
        cover: v.cover,
        tags: m,
        score: h,
        episode_count: G.length,
        total_episodes: "tv" === i ? Math.max(G.length, Number(s.number_of_episodes) || G.length) : G.length,
        episodes: G,
        counts: {
          collect: Math.round(80 * h),
          comment: 0,
          hot: k,
          like: Math.round(120 * h)
        },
        author: {
          id: 1,
          name: D,
          avatar: ""
        },
        is_finished: "movie" === i || !(o && o.isOngoing),
        is_original: 0,
        duration: I,
        created_at: f || ""
      };
    return __hgSyncPromise.resolve((v.cover_fallbacks.length > 0 && (U.cover_fallbacks = v.cover_fallbacks), U));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function related(e, t) {
  try {
    var r = decodeId(e && e.id),
      i = r.mediaType,
      a = r.tmdbId,
      n = encodeId(i, a),
      s = __hgAwait(fetchApiJsonSafe(t, "/api/tmdb/" + i + "/" + encodeURIComponent(String(a)) + "?v=8", 6500)),
      o = "all";
    if (s && s.is_chinese_origin) o = "cn";else if (s && Array.isArray(s.genres) && s.genres.length > 0) {
      var l = s.genres[0],
        c = l && "object" == typeof l ? l.id : l;
      c && (o = String(c));
    }
    var u = mapListResults(__hgAwait(fetchApiJsonSafe(t, buildTrendingPath(i, o), 7500)), i);
    if (u.length < 6 && "all" !== o) {
      var d = __hgAwait(fetchApiJsonSafe(t, buildTrendingPath(i, "all"), 7500));
      u = u.concat(mapListResults(d, i));
    }
    return __hgSyncPromise.resolve({
      items: dedupeCards(u).filter(function (e) {
        return e.id !== n;
      }).slice(0, 16)
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function playback(e, t) {
  try {
    for (var r = decodeId(e && e.id), i = r.mediaType, a = r.tmdbId, n = Math.max(1, Math.floor(Number(e && e.ep) || 1)), s = getBaseUrl(t), o = __hgAwait(resolveVodWithFallback(t, i, a, "")), l = rankVodSources(o && o.sources), c = [], u = {}, d = 0; d < l.length; d++) {
      var v = l[d],
        m = pickEpisodeFromSource(v, n);
      if (m) {
        var h = cleanStr(m.url);
        h && /^https?:\/\//i.test(h) && !u[h] && (u[h] = !0, c.push({
          sourceId: v.sourceId || "",
          sourceName: v.sourceName || "",
          vodName: cleanStr(v.vodName),
          epName: cleanStr(m.name),
          url: h
        }));
      }
    }
    if (0 === c.length) throw new Error("当前影片暂无可用播放线路");
    var f = __hgAwait(probeCandidateStream(t, s, c[0])),
      p = f.ok ? f : null;
    if (!p && c.length > 1) for (var g = c.slice(1, 5), _ = __hgAwait(Promise.all(g.map(function (e) {
        return probeCandidateStream(t, s, e);
      }))), S = 0; S < _.length; S++) if (_[S] && _[S].ok) {
      p = _[S];
      break;
    }
    var A = p ? p.cand : c[0],
      y = p ? p.videoUrl : A.url,
      b = A.epName || ("movie" === i ? "正片" : "第" + n + "集"),
      M = A.vodName ? A.vodName + " - " + b : b,
      T = {
        id: encodeId(i, a),
        ep: n,
        ep_num: n,
        duration: 0,
        title: M,
        video_url: y,
        streams: {
          main: y
        }
      };
    return __hgSyncPromise.resolve((p && p.playlist && (T.playlist = p.playlist, T.playlistBaseUrl = p.playlistBaseUrl || y), T));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function discoverMirrors() {
  try {
    return __hgSyncPromise.resolve({
      items: MIRRORS.slice(),
      source: "official-mirrors"
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function probeLine(e, t) {
  try {
    var r = trimOrigin(e && e.baseUrl),
      i = __hgAwait(fetchApiJson(t, "/api/tmdb/trending/movie?v=7", 3e3, r));
    return __hgSyncPromise.resolve({
      ok: !!(i && Array.isArray(i.results) && i.results.length > 0)
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
module.exports = {
  init,
  home,
  category,
  search,
  tags,
  hotTags,
  tagVideos,
  rank,
  searchHot,
  detail,
  related,
  playback,
  discoverMirrors,
  probeLine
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