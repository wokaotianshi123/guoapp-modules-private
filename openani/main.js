(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "openani";
var __hgInfo = {
  "name": "ANi Open",
  "origins": [
    "https://openani.an-i.workers.dev",
    "https://api.bgm.tv",
    "https://api.ani.rip",
    "https://graphql.anilist.co",
    "https://www.yinhuadm.xyz",
    "https://www.agedm.io",
    "https://dm84.tv",
    "https://bfzyapi.com"
  ],
  "mediaOrigins": [
    "https://resources.ani.rip",
    "https://*.ani.rip",
    "https://lain.bgm.tv",
    "https://*.bgm.tv",
    "https://openani.an-i.workers.dev",
    "https://cdn.jsdelivr.net",
    "https://*.workers.dev",
    "https://*.googleusercontent.com",
    "https://*.googleapis.com",
    "https://*.r2.cloudflarestorage.com",
    "https://*.r2.dev",
    "https://*.anilist.co",
    "https://*.j-il.cn",
    "https://*.l-il.cn",
    "https://*.baidu.com",
    "https://*.aqdstatic.com",
    "https://*.qpic.cn",
    "https://*.bfp261211.com"
  ],
  "publishOrigins": [],
  "baseUrl": "https://openani.an-i.workers.dev",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "browser"
};
var __hgChannels = [
  {
    "id": "2026",
    "label": "2026 年"
  },
  {
    "id": "2025",
    "label": "2025 年"
  },
  {
    "id": "2024",
    "label": "2024 年"
  },
  {
    "id": "2023",
    "label": "2023 年"
  },
  {
    "id": "2022",
    "label": "2022 年"
  },
  {
    "id": "2021",
    "label": "2021 年"
  },
  {
    "id": "2020",
    "label": "2020 年"
  },
  {
    "id": "2019",
    "label": "2019 年"
  },
  {
    "id": "ANi",
    "label": "ANi"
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

var BASE_URL = "https://openani.an-i.workers.dev";
var MEDIA_BASE_URL = "https://resources.ani.rip";
var BGM_SEARCH_URL = "https://api.bgm.tv/v0/search/subjects?limit=5";
var ANILIST_URL = "https://graphql.anilist.co";
var YINHUA_BASE = "https://www.yinhuadm.xyz";
var AGEDM_BASE = "https://www.agedm.io";
var DM84_BASE = "https://dm84.tv";
var BFZY_API = "https://bfzyapi.com/api.php/provide/vod/";
var COVER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36";
var COV_BUCKET_PREFIX = "ani_cov6_";
var MISS_CACHE = {};
var DEFAULT_COVER = "https://cdn.jsdelivr.net/gh/RyanL-29/aniopen/aniopen.png";
var FALLBACK_COVER = "https://cdn.jsdelivr.net/gh/RyanL-29/aniopen/blue_anime.jpg";
var VIDEO_EXT_RE = /\.(mp4|mkv|webm|avi|mov|flv|ts|m4v|mpg|mpeg)$/i;
var BUCKET_COUNT = 4;
var BUCKET_LIMIT = 250;
var STATIC_COVERS = {};
var T2S_TRAD = "鑽亞薔羅陸絕門傳劍聖龍國萬無與為對學園實體動畫機戰神靈魂界轉變開關間時歲歸來說話語記錄經結續終總級線網邊進過還這個們裏後發現當從將應該點題號數種類樣樂愛戀惡魔鬼妖獸鳳凰龜鳥魚馬風雲電雷飛殺獵破滅極巔尊皇王主師徒弟妹姐兄義俠醫藥術道仙佛紅藍綠黃黑白金銀鐵鋼銅寶華夏東西南北長短高低大小多少雙單獨億幾誰麼嗎呢吧啊喔醬桑君殿姬娘妻夫婚嫁娶產死活夢幻影音響聲音歌曲舞劇戲場館校院社團會組隊軍警探偵案謎詭異奇怪談聞報誌書卷篇章集季番外史紀元代朝家族派宗教宮城鎮村島山海河江湖星辰宇宙空天地人世寵職則裝紋債頂淵橫掃嚴嶺災驚禦困屠斬測試別盃決賽條輩滸祕製鄰犧備縱媽讓螢蟲許嬌驅盡癒貴憑鑑鴨橋論譯廳廣慶莊廠廟廚廢庫偽優儲價儀僅兒兩興養內冊寫農準涼減擊剛創勞勝勳勵勸區協賣卻壓參葉聽啟員嘆圖圓堅執塗塵墮墳壯壽夠奪奮奧妝婦寧審寬專尋導爾層屬岡峽嵐嶽幣帶幫幹張強彈復徵徹恆悅惱態慘慣慮憂憐憲憶懷懶擴揚拋搶護擔據擠擬擺擾攝敵斷於晝曆曉雜權傑構標檢棄樓樹檔欄歐歷殘氣沒濟瀏覽湧淺溫滿漢漲漸潔潛澤濃濕濤濫濱燈烏燒熱營爐爭獻猶獄獅獎獲環療監盤眾確碼禮離稱積穩窮競筆節範簡簽約純細給統絲綜維緊緣編緩練縣縫縮績織繪習聯聰腦脫臉舉舊艦藝蘇蓮蘭處虛虧補複見規視親覺觀觸訂計訊討訓設訴診註證評詞詢詩詳認誕誘誠誤課調請諒諸諾謀謂講謝識議譽讀讚貝負財貧貨買費貼賀資賓賜賞賠賢賦質賴賺購贈贊贏趕趙趨跡躍車軌軒軟較載輕輛輝輪輸轟辭辦達違遙遞遠適遲遷選遺邁連週遊運陰陳陽階際隱隻雞霧靜頁項順須預頑頓領頭額顏願顧顯飄飯飲飽飾驗鮮鳴齊齒齡";
var T2S_SIMP = "钻亚蔷罗陆绝门传剑圣龙国万无与为对学园实体动画机战神灵魂界转变开关间时岁归来说话语记录经结续终总级线网边进过还这个们里后发现当从将应该点题号数种类样乐爱恋恶魔鬼妖兽凤凰龟鸟鱼马风云电雷飞杀猎破灭极巅尊皇王主师徒弟妹姐兄义侠医药术道仙佛红蓝绿黄黑白金银铁钢铜宝华夏东西南北长短高低大小多少双单独亿几谁么吗呢吧啊喔酱桑君殿姬娘妻夫婚嫁娶产死活梦幻影音响声音歌曲舞剧戏场馆校院社团会组队军警探侦案谜诡异奇怪谈闻报志书卷篇章集季番外史纪元代朝家族派宗教宫城镇村岛山海河江湖星辰宇宙空天地人世宠职则装纹债顶渊横扫严岭灾惊御困屠斩测试别杯决赛条辈浒秘制邻牺备纵妈让萤虫许娇驱尽愈贵凭鉴鸭桥论译厅广庆庄厂庙厨废库伪优储价仪仅儿两兴养内册写农准凉减击刚创劳胜勋励劝区协卖却压参叶听启员叹图圆坚执涂尘堕坟壮寿够夺奋奥妆妇宁审宽专寻导尔层属冈峡岚岳币带帮干张强弹复征彻恒悦恼态惨惯虑忧怜宪忆怀懒扩扬抛抢护担据挤拟摆扰摄敌断于昼历晓杂权杰构标检弃楼树档栏欧历残气没济浏览涌浅温满汉涨渐洁潜泽浓湿涛滥滨灯乌烧热营炉争献犹狱狮奖获环疗监盘众确码礼离称积稳穷竞笔节范简签约纯细给统丝综维紧缘编缓练县缝缩绩织绘习联聪脑脱脸举旧舰艺苏莲兰处虚亏补复见规视亲觉观触订计讯讨训设诉诊注证评词询诗详认诞诱诚误课调请谅诸诺谋谓讲谢识议誉读赞贝负财贫货买费贴贺资宾赐赏赔贤赋质赖赚购赠赞赢赶赵趋迹跃车轨轩软较载轻辆辉轮输轰辞办达违遥递远适迟迁选遗迈连周游运阴陈阳阶际隐只鸡雾静页项顺须预顽顿领头额颜愿顾显飘饭饮饱饰验鲜鸣齐齿龄";
var T2S_MAP = null;
var YEAR_CHANNELS = {
  "2026": ["2026-10", "2026-7", "2026-4", "2026-1"],
  "2025": ["2025-10", "2025-7", "2025-4", "2025-1"],
  "2024": ["2024-10", "2024-7", "2024-4", "2024-1"],
  "2023": ["2023-10", "2023-7", "2023-4", "2023-1"],
  "2022": ["2022-10", "2022-7", "2022-4", "2022-1"],
  "2021": ["2021-10", "2021-7", "2021-4", "2021-1"],
  "2020": ["2020-10", "2020-7", "2020-4", "2020-1"],
  "2019": ["2019-10", "2019-7", "2019-1"],
  "ANi": ["ANi"]
};
function getBaseUrl() {
  return BASE_URL;
}
function toInt(val, fallback) {
  var n = parseInt(val, 10);
  if (isNaN(n) || !isFinite(n)) {
    return fallback;
  }
  return n;
}
function makeUserError(code, message) {
  return new Error(code + ": " + message);
}
function absHttpsUrl(rawUrl) {
  var u = String(rawUrl || "").trim();
  if (!u) {
    return "";
  }
  if (u.indexOf("https://") === 0) {
    return u;
  }
  if (u.indexOf("http://") === 0) {
    return "https://" + u.slice(7);
  }
  if (u.indexOf("//") === 0) {
    return "https:" + u;
  }
  if (u.charAt(0) === "/") {
    return getBaseUrl() + u;
  }
  return getBaseUrl() + "/" + u;
}
function toRelPath(rawUrl) {
  var u = String(rawUrl || "").trim();
  if (!u) {
    return "/";
  }
  if (u.indexOf("https://") === 0 || u.indexOf("http://") === 0) {
    var idx = u.indexOf("/", 8);
    u = idx >= 0 ? u.slice(idx) : "/";
  }
  var qIdx = u.indexOf("?");
  if (qIdx >= 0) {
    u = u.slice(0, qIdx);
  }
  if (u.charAt(0) !== "/") {
    u = "/" + u;
  }
  return u;
}
function encodePathSegments(path) {
  var clean = toRelPath(path);
  var parts = clean.split("/");
  var out = [];
  for (var i = 0; i < parts.length; i++) {
    var seg = parts[i];
    if (!seg) {
      out.push("");
      continue;
    }
    try {
      seg = decodeURIComponent(seg);
    } catch (e) {}
    out.push(encodeURIComponent(seg));
  }
  return out.join("/");
}
function stripQuery(url) {
  var s = String(url || "");
  var idx = s.indexOf("?");
  return idx >= 0 ? s.slice(0, idx) : s;
}
function toResourcesMediaUrl(rawUrl) {
  var relPath = toRelPath(rawUrl);
  var m = relPath.match(VIDEO_EXT_RE);
  var ext = m && m[1] ? m[1].toLowerCase() : "mp4";
  var pathNoExt = relPath.replace(VIDEO_EXT_RE, "");
  return MEDIA_BASE_URL + encodePathSegments(pathNoExt) + "?d=" + ext;
}
function isChallengeResponse(status, text) {
  if (status !== 403 && status !== 503 && status !== 429 && status !== 200) {
    return false;
  }
  var body = String(text || "");
  if (!body) {
    return status === 403 || status === 503;
  }
  if (body.indexOf("Just a moment") >= 0 || body.indexOf("cf-mitigated") >= 0 || body.indexOf("challenge-platform") >= 0 || body.indexOf("Verify you are human") >= 0 || body.indexOf("正在執行安全驗證") >= 0 || body.indexOf("正在进行安全验证") >= 0) {
    return true;
  }
  return false;
}
function hashId52(key) {
  var hex = host.crypto.sha256Hex(String(key || ""));
  var num = parseInt(hex.slice(0, 13), 16);
  if (!num || num < 1 || !isFinite(num)) {
    return 1;
  }
  return num;
}
function readBucket(prefix, bucketIdx) {
  var raw = host.storage.get(prefix + bucketIdx);
  if (!raw || typeof raw !== "string") {
    return {};
  }
  try {
    var parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (e) {
    return {};
  }
}
function saveBucketEntry(prefix, id, entry) {
  var bucketIdx = Math.abs(toInt(id, 0)) % BUCKET_COUNT;
  var bucket = readBucket(prefix, bucketIdx);
  var key = String(id);
  var keys = Object.keys(bucket);
  if (!bucket[key] && keys.length >= BUCKET_LIMIT) {
    delete bucket[keys[0]];
  }
  bucket[key] = entry;
  host.storage.set(prefix + bucketIdx, JSON.stringify(bucket));
}
function loadBucketEntry(prefix, id) {
  var key = String(id);
  var primary = Math.abs(toInt(id, 0)) % BUCKET_COUNT;
  var bucket = readBucket(prefix, primary);
  if (bucket[key]) {
    return bucket[key];
  }
  for (var i = 0; i < BUCKET_COUNT; i++) {
    if (i === primary) {
      continue;
    }
    var b = readBucket(prefix, i);
    if (b[key]) {
      return b[key];
    }
  }
  return null;
}
function saveIdMapping(id, entry) {
  saveBucketEntry("ani_map_", id, entry);
}
function loadIdMapping(id) {
  return loadBucketEntry("ani_map_", id);
}
function toSimp(str) {
  if (!T2S_MAP) {
    T2S_MAP = {};
    for (var i = 0; i < T2S_TRAD.length; i++) {
      var tc = T2S_TRAD.charAt(i);
      var sc = T2S_SIMP.charAt(i);
      if (tc && sc && tc !== sc) {
        T2S_MAP[tc] = sc;
      }
    }
  }
  var s = String(str || "");
  if (/[\u3040-\u30ff]/.test(s)) {
    return s;
  }
  var out = "";
  for (var j = 0; j < s.length; j++) {
    var ch = s.charAt(j);
    out += T2S_MAP[ch] || ch;
  }
  return out;
}
function cleanAnimeTitle(raw) {
  var s = toSimp(raw || "");
  s = s.replace(/\[[^\]]*\]|【[^】]*】|（[^）]*）|\([^)]*\)/g, " ");
  s = s.replace(/\b(?:The\s+Anime|TV\s+Animation)\b/gi, " ");
  s = s.replace(/第\s*[0-9一二三四五六七八九十]+\s*[季期部]/g, " ");
  s = s.replace(/\s+(?:\d+(?:st|nd|rd|th)\s+Season|Season\s*\d+|Part\s*\d+|S\d+)/gi, " ");
  s = s.replace(/\.{2,}$/g, " ");
  s = s.replace(/[☆★♥♡♪:：·•\-–—~～!！?？,，.。…×「」『』/／\\]+/g, " ");
  return s.replace(/\s+/g, " ").trim();
}
function normMatch(s) {
  return cleanAnimeTitle(s).toLowerCase().replace(/\s+/g, "");
}
function bigramDice(a, b) {
  if (!a || !b) {
    return 0;
  }
  if (a === b) {
    return 1;
  }
  if (a.length < 2 || b.length < 2) {
    return 0;
  }
  var mapA = {};
  for (var i = 0; i < a.length - 1; i++) {
    var bg = a.slice(i, i + 2);
    mapA[bg] = (mapA[bg] || 0) + 1;
  }
  var hits = 0;
  for (var j = 0; j < b.length - 1; j++) {
    var bg2 = b.slice(j, j + 2);
    if (mapA[bg2] > 0) {
      hits++;
      mapA[bg2]--;
    }
  }
  return 2 * hits / (a.length - 1 + (b.length - 1));
}
function scoreCandidate(qNorm, candRaw, targetYear, candYear) {
  var cNorm = normMatch(candRaw);
  if (!qNorm || !cNorm) {
    return 0;
  }
  if (qNorm === cNorm) {
    return 1;
  }
  if (targetYear >= 2000 && candYear >= 1980 && Math.abs(candYear - targetYear) > 3) {
    return 0;
  }
  var shorter = qNorm.length <= cNorm.length ? qNorm : cNorm;
  var longer = qNorm.length <= cNorm.length ? cNorm : qNorm;
  if (shorter.length >= 2 && longer.indexOf(shorter) >= 0) {
    var ratio = shorter.length / longer.length;
    if (ratio >= 0.55) {
      return 0.85 + 0.1 * ratio;
    }
    if (shorter === qNorm && shorter.length >= 4 && longer.indexOf(shorter) === 0 && ratio >= 0.35) {
      return 0.78 + 0.1 * ratio;
    }
  }
  var dice = bigramDice(qNorm, cNorm);
  return dice >= 0.62 ? dice : 0;
}
function buildCoverQueries(title) {
  var out = [];
  var seen = {};
  function add(q) {
    var c = cleanAnimeTitle(q);
    if (c && !seen[c]) {
      seen[c] = true;
      out.push(c);
    }
  }
  var raw = String(title || "").trim();
  var bracketMatch = raw.match(/[「『]([^」』]{2,})[」』]/);
  add(raw);
  if (bracketMatch && bracketMatch[1]) {
    add(bracketMatch[1]);
  }
  var stripped = toSimp(raw.replace(/\[[^\]]*\]/g, " ").trim());
  var parts = stripped.split(/[:：,，!！]/);
  if (parts.length > 1) {
    var head = cleanAnimeTitle(parts[0]);
    if (head.length >= 2) add(head);
  }
  var mainC = cleanAnimeTitle(raw);
  if (/篇$/.test(mainC) && mainC.length >= 6) {
    for (var cut = 5; cut >= 3; cut--) {
      if (mainC.length - cut >= 3) add(mainC.slice(0, mainC.length - cut).trim());
    }
  }
  var numStripped = mainC.replace(/\s*\d{1,2}$/, "").trim();
  if (numStripped.length >= 3 && numStripped !== mainC) add(numStripped);
  return out;
}
function getCachedCover(titleKey, id) {
  if (STATIC_COVERS[String(id)]) {
    return STATIC_COVERS[String(id)];
  }
  if (STATIC_COVERS[titleKey]) {
    return STATIC_COVERS[titleKey];
  }
  var coverHash = hashId52("cov:" + titleKey);
  var cached = loadBucketEntry(COV_BUCKET_PREFIX, coverHash);
  return cached && typeof cached === "string" ? cached : "";
}
function setCachedCover(titleKey, url) {
  if (!url) {
    return;
  }
  var coverHash = hashId52("cov:" + titleKey);
  saveBucketEntry(COV_BUCKET_PREFIX, coverHash, url);
}
function stripHtmlTags(s) {
  return String(s || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
}
function absCoverUrl(raw, baseOrigin) {
  var s = stripHtmlTags(raw);
  if (!s) return "";
  if (s.indexOf("//") === 0) return "https:" + s;
  if (s.charAt(0) === "/" && baseOrigin) return baseOrigin + s;
  return s.replace(/^http:\/\//i, "https://");
}
function searchBangumiOnce(queries, targetYear) {
  try {
    var q = queries[0];
    if (!q) return __hgSyncPromise.resolve("");
    try {
      var res = __hgAwait(host.fetchAsync({
        url: BGM_SEARCH_URL,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "User-Agent": "HGhubX-CoverBuilder/1.0 (https://github.com/zxsos/HGhubX)"
        },
        body: JSON.stringify({
          keyword: q,
          filter: {
            type: [2]
          }
        }),
        timeoutMs: 3800
      }));
      if (!res || !res.ok || !res.text) return __hgSyncPromise.resolve("");
      var data = JSON.parse(res.text);
      var items = data && Array.isArray(data.data) ? data.data : [];
      var bestScore = 0;
      var bestUrl = "";
      for (var qi = 0; qi < queries.length; qi++) {
        var qNorm = normMatch(queries[qi]);
        if (!qNorm) continue;
        for (var i = 0; i < items.length; i++) {
          var it = items[i];
          var imgs = it && it.images ? it.images : {};
          var imgUrl = absCoverUrl(imgs.common || imgs.large || imgs.medium || "");
          if (!/^https:\/\//i.test(imgUrl)) continue;
          var ym = String(it.date || "").match(/^(\d{4})/);
          var cy = ym ? toInt(ym[1], 0) : 0;
          var s1 = scoreCandidate(qNorm, it.name_cn || "", targetYear, cy);
          var s2 = scoreCandidate(qNorm, it.name || "", targetYear, cy);
          var s = s1 > s2 ? s1 : s2;
          if (s > bestScore) {
            bestScore = s;
            bestUrl = imgUrl;
          }
        }
      }
      return __hgSyncPromise.resolve(bestUrl);
    } catch (e) {
      return __hgSyncPromise.resolve("");
    }
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function searchAniListOnce(queries, targetYear) {
  try {
    var q = queries[0];
    if (!q) return __hgSyncPromise.resolve("");
    var gql = "query ($search: String) { Page(page: 1, perPage: 5) { media(search: $search, type: ANIME) { title { romaji english native } synonyms startDate { year } coverImage { large medium } } } }";
    try {
      var res = __hgAwait(host.fetchAsync({
        url: ANILIST_URL,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "User-Agent": "HGhubX-CoverBuilder/1.0 (https://github.com/zxsos/HGhubX)"
        },
        body: JSON.stringify({
          query: gql,
          variables: {
            search: q
          }
        }),
        timeoutMs: 3800
      }));
      if (!res || !res.ok || !res.text) return __hgSyncPromise.resolve("");
      var j = JSON.parse(res.text);
      var arr = j && j.data && j.data.Page && Array.isArray(j.data.Page.media) ? j.data.Page.media : [];
      var bestScore = 0;
      var bestUrl = "";
      for (var qi = 0; qi < queries.length; qi++) {
        var qNorm = normMatch(queries[qi]);
        if (!qNorm) continue;
        for (var i = 0; i < arr.length; i++) {
          var m = arr[i];
          if (!m || !m.coverImage) continue;
          var u = absCoverUrl(m.coverImage.large || m.coverImage.medium);
          if (!/^https:\/\//i.test(u)) continue;
          var cy = m.startDate && m.startDate.year ? toInt(m.startDate.year, 0) : 0;
          var titles = [];
          if (m.title) {
            if (m.title.native) titles.push(m.title.native);
            if (m.title.english) titles.push(m.title.english);
            if (m.title.romaji) titles.push(m.title.romaji);
          }
          if (Array.isArray(m.synonyms)) {
            for (var k = 0; k < m.synonyms.length; k++) titles.push(m.synonyms[k]);
          }
          for (var ti = 0; ti < titles.length; ti++) {
            var s = scoreCandidate(qNorm, titles[ti], targetYear, cy);
            if (s > bestScore) {
              bestScore = s;
              bestUrl = u;
            }
          }
        }
      }
      return __hgSyncPromise.resolve(bestUrl);
    } catch (e) {
      return __hgSyncPromise.resolve("");
    }
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function searchYinhuaOnce(queries) {
  try {
    var q = queries[0] && queries[0].length > 8 && queries[1] ? queries[1] : queries[0];
    if (!q) return __hgSyncPromise.resolve("");
    try {
      var res = __hgAwait(host.fetchAsync({
        url: YINHUA_BASE + "/vch/" + encodeURIComponent(q) + ".html",
        method: "GET",
        headers: {
          "User-Agent": COVER_UA,
          "Accept": "text/html,*/*",
          "Referer": YINHUA_BASE + "/"
        },
        timeoutMs: 3800
      }));
      if (!res || !res.ok || !res.text) return __hgSyncPromise.resolve("");
      var blocks = String(res.text).split(/class=["'][^"']*module-card-item\b/i);
      var bestScore = 0;
      var bestUrl = "";
      for (var i = 1; i < blocks.length; i++) {
        var blk = blocks[i];
        var imgMatch = blk.match(/data-original=["']([^"']+)["']/i) || blk.match(/<img[^>]+src=["']([^"']+)["']/i);
        if (!imgMatch) continue;
        var u = absCoverUrl(imgMatch[1], YINHUA_BASE);
        if (!/^https:\/\//i.test(u) || /lazyload|placeholder|default/i.test(u)) continue;
        var titleMatch = blk.match(/class=["'][^"']*module-card-item-title[^"']*["'][^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i);
        var altMatch = blk.match(/alt=["']([^"']+)["']/i);
        var candTitle = stripHtmlTags(titleMatch ? titleMatch[1] : altMatch ? altMatch[1] : "");
        if (!candTitle) continue;
        for (var qi = 0; qi < queries.length; qi++) {
          var qNorm = normMatch(queries[qi]);
          if (!qNorm) continue;
          var s = scoreCandidate(qNorm, candTitle, 0, 0);
          if (s > bestScore) {
            bestScore = s;
            bestUrl = u;
          }
        }
      }
      return __hgSyncPromise.resolve(bestUrl);
    } catch (e) {
      return __hgSyncPromise.resolve("");
    }
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function searchAgedmOnce(queries) {
  try {
    var q = queries[0] && queries[0].length > 8 && queries[1] ? queries[1] : queries[0];
    if (!q) return __hgSyncPromise.resolve("");
    try {
      var res = __hgAwait(host.fetchAsync({
        url: AGEDM_BASE + "/search?query=" + encodeURIComponent(q),
        method: "GET",
        headers: {
          "User-Agent": COVER_UA,
          "Accept": "text/html,*/*",
          "Referer": AGEDM_BASE + "/"
        },
        timeoutMs: 3800
      }));
      if (!res || !res.ok || !res.text) return __hgSyncPromise.resolve("");
      var blocks = String(res.text).split(/class=["'][^"']*cata_video_item\b/i);
      var bestScore = 0;
      var bestUrl = "";
      for (var i = 1; i < blocks.length; i++) {
        var blk = blocks[i];
        var imgMatch = blk.match(/data-original=["']([^"']+)["']/i) || blk.match(/<img[^>]+src=["']([^"']+)["']/i);
        if (!imgMatch) continue;
        var u = absCoverUrl(imgMatch[1], AGEDM_BASE);
        if (!/^https:\/\//i.test(u) || /lazyload|placeholder|default/i.test(u)) continue;
        var titleMatch = blk.match(/class=["'][^"']*card-title[^"']*["'][^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i);
        var altMatch = blk.match(/alt=["']([^"']+)["']/i);
        var candTitle = stripHtmlTags(titleMatch ? titleMatch[1] : altMatch ? altMatch[1] : "");
        if (!candTitle) continue;
        for (var qi = 0; qi < queries.length; qi++) {
          var qNorm = normMatch(queries[qi]);
          if (!qNorm) continue;
          var s = scoreCandidate(qNorm, candTitle, 0, 0);
          if (s > bestScore) {
            bestScore = s;
            bestUrl = u;
          }
        }
      }
      return __hgSyncPromise.resolve(bestUrl);
    } catch (e) {
      return __hgSyncPromise.resolve("");
    }
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function searchDm84Once(queries) {
  try {
    var q = queries[0] && queries[0].length > 8 && queries[1] ? queries[1] : queries[0];
    if (!q) return __hgSyncPromise.resolve("");
    try {
      var res = __hgAwait(host.fetchAsync({
        url: DM84_BASE + "/s----------.html?wd=" + encodeURIComponent(q),
        method: "GET",
        headers: {
          "User-Agent": COVER_UA,
          "Accept": "text/html,*/*",
          "Referer": DM84_BASE + "/"
        },
        timeoutMs: 3800
      }));
      if (!res || !res.ok || !res.text) return __hgSyncPromise.resolve("");
      var html = String(res.text);
      var listIdx = html.indexOf("v_list");
      var scope = listIdx >= 0 ? html.slice(listIdx) : html;
      var blocks = scope.split(/class=["'][^"']*\bitem\b[^"']*["']/i);
      var bestScore = 0;
      var bestUrl = "";
      for (var i = 1; i < blocks.length; i++) {
        var blk = blocks[i];
        var imgMatch = blk.match(/data-(?:bg|original|src)=["']([^"']+)["']/i) || blk.match(/background-image\s*:\s*url\(\s*(?:&quot;|["'])?([^"')&\s]+)(?:&quot;|["'])?\s*\)/i) || blk.match(/<img[^>]+src=["']([^"']+)["']/i);
        if (!imgMatch) continue;
        var u = absCoverUrl(imgMatch[1], DM84_BASE);
        if (!/^https:\/\//i.test(u) || /lazyload|placeholder|default/i.test(u)) continue;
        var titleMatch = blk.match(/class=["'][^"']*\btitle\b[^"']*["'][^>]*>([\s\S]*?)<\/a>/i) || blk.match(/title=["']([^"']+)["']/i);
        var candTitle = stripHtmlTags(titleMatch ? titleMatch[1] : "");
        if (!candTitle) continue;
        for (var qi = 0; qi < queries.length; qi++) {
          var qNorm = normMatch(queries[qi]);
          if (!qNorm) continue;
          var s = scoreCandidate(qNorm, candTitle, 0, 0);
          if (s > bestScore) {
            bestScore = s;
            bestUrl = u;
          }
        }
      }
      return __hgSyncPromise.resolve(bestUrl);
    } catch (e) {
      return __hgSyncPromise.resolve("");
    }
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function searchBfzyOnce(queries, targetYear) {
  try {
    var q = queries[0];
    if (!q) return __hgSyncPromise.resolve("");
    try {
      var res = __hgAwait(host.fetchAsync({
        url: BFZY_API + "?ac=detail&wd=" + encodeURIComponent(q),
        method: "GET",
        headers: {
          "User-Agent": COVER_UA,
          "Accept": "application/json,*/*"
        },
        timeoutMs: 3200
      }));
      if (!res || !res.ok || !res.text) return __hgSyncPromise.resolve("");
      var j = JSON.parse(res.text);
      var arr = j && Array.isArray(j.list) ? j.list : [];
      var bestScore = 0;
      var bestUrl = "";
      for (var i = 0; i < arr.length; i++) {
        var it = arr[i];
        if (!it || !it.vod_pic) continue;
        if (/电影解说/.test(it.vod_name || "") || /电影解说/.test(it.type_name || "")) continue;
        var u = absCoverUrl(it.vod_pic);
        if (!/^https:\/\//i.test(u)) continue;
        var cy = toInt(it.vod_year, 0);
        if (cy < 1980) cy = 0;
        var cands = [it.vod_name || ""];
        if (it.vod_sub) {
          var subs = String(it.vod_sub).split("/");
          for (var si = 0; si < subs.length; si++) cands.push(subs[si]);
        }
        for (var qi = 0; qi < queries.length; qi++) {
          var qNorm = normMatch(queries[qi]);
          if (!qNorm) continue;
          for (var ci = 0; ci < cands.length; ci++) {
            var s = scoreCandidate(qNorm, cands[ci], targetYear, cy);
            if (s > bestScore) {
              bestScore = s;
              bestUrl = u;
            }
          }
        }
      }
      return __hgSyncPromise.resolve(bestUrl);
    } catch (e) {
      return __hgSyncPromise.resolve("");
    }
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function firstNonEmpty(promises) {
  return new Promise(function (resolve) {
    var pending = promises.length;
    if (!pending) {
      resolve("");
      return;
    }
    var settled = false;
    for (var i = 0; i < promises.length; i++) {
      Promise.resolve(promises[i]).then(function (val) {
        if (!settled && val) {
          settled = true;
          resolve(val);
        } else {
          pending--;
          if (!settled && pending === 0) resolve("");
        }
      }, function () {
        pending--;
        if (!settled && pending === 0) resolve("");
      });
    }
  });
}
function fetchBangumiCover(title, targetYear) {
  try {
    var titleKey = cleanAnimeTitle(title) || String(title || "");
    if (!titleKey || MISS_CACHE[titleKey]) return __hgSyncPromise.resolve("");
    var queries = buildCoverQueries(title);
    if (!queries.length) return __hgSyncPromise.resolve("");
    var u = __hgAwait(firstNonEmpty([searchBangumiOnce(queries, targetYear), searchAniListOnce(queries, targetYear)]));
    if (!u && queries.length > 1) {
      u = __hgAwait(firstNonEmpty([searchBangumiOnce(queries.slice(1), targetYear), searchAniListOnce(queries.slice(1), targetYear)]));
    }
    if (!u) {
      u = __hgAwait(firstNonEmpty([searchBfzyOnce(queries, targetYear), searchAgedmOnce(queries), searchDm84Once(queries)]));
    }
    if (u) {
      setCachedCover(titleKey, u);
      return __hgSyncPromise.resolve(u);
    }
    return __hgSyncPromise.resolve("");
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function enrichCardsWithCovers(cards, targetYear) {
  try {
    if (!cards || !cards.length) {
      return __hgSyncPromise.resolve(cards);
    }
    var pending = [];
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var titleKey = cleanAnimeTitle(c.title) || c.title;
      var cached = getCachedCover(titleKey, c.id);
      if (cached) {
        c.cover = cached;
        if (c.cover_fallbacks && c.cover_fallbacks.indexOf(DEFAULT_COVER) < 0) {
          c.cover_fallbacks.unshift(DEFAULT_COVER);
        }
      } else if (!MISS_CACHE[titleKey]) {
        pending.push(c);
      }
    }
    if (!pending.length) {
      return __hgSyncPromise.resolve(cards);
    }
    var idx = 0;
    var deadline = Date.now() + 14000;
    var concurrency = Math.min(5, pending.length);
    function worker() {
      try {
        while (idx < pending.length && Date.now() < deadline) {
          var item = pending[idx++];
          try {
            var u = __hgAwait(fetchBangumiCover(item.title, targetYear));
            if (u) {
              item.cover = u;
              if (item.cover_fallbacks && item.cover_fallbacks.indexOf(DEFAULT_COVER) < 0) {
                item.cover_fallbacks.unshift(DEFAULT_COVER);
              }
            }
          } catch (e) {}
        }
      } catch (__hgError) {
        return __hgSyncPromise.reject(__hgError);
      }
      return __hgSyncPromise.resolve(undefined);
    }
    var workers = [];
    for (var w = 0; w < concurrency; w++) {
      workers.push(worker());
    }
    __hgAwait(Promise.all(workers));
    return __hgSyncPromise.resolve(cards);
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function extractYearFromPath(path) {
  var m = String(path || "").match(/\/(\d{4})-/);
  return m ? toInt(m[1], 0) : 0;
}
function fetchDirectoryRaw(path) {
  try {
    var url = absHttpsUrl(encodePathSegments(path));
    try {
      var postRes = __hgAwait(host.fetchAsync({
        url: url,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json, text/plain, */*"
        },
        body: JSON.stringify({
          password: ""
        }),
        timeoutMs: 10000
      }));
      var postText = postRes && postRes.text ? String(postRes.text).trim() : "";
      if (postRes && postRes.ok && postText.charAt(0) === "{") {
        return __hgSyncPromise.resolve(postText);
      }
    } catch (e) {}
    var res = host.browserFetch({
      url: url,
      render: true,
      waitForSelector: "li.mdui-list-item.mdui-ripple",
      timeoutMs: 18000
    });
    var status = res ? res.status : 0;
    var text = res && res.text ? String(res.text) : "";
    if (isChallengeResponse(status, text)) {
      throw new Error("SRC_SITE_VERIFY: 請先完成 Cloudflare 人機驗證");
    }
    if (!res || !res.ok) {
      if (status === 403 || status === 503) {
        throw new Error("SRC_SITE_VERIFY: 請先完成 Cloudflare 人機驗證 (HTTP " + status + ")");
      }
      throw new Error("HTTP " + status + ": 請求失敗");
    }
    if (text.indexOf("mdui-list-item") < 0 && text.charAt(0) !== "{") {
      throw new Error("SRC_SITE_VERIFY: 頁面未載入目錄，請先完成 Cloudflare 人機驗證");
    }
    return __hgSyncPromise.resolve(text);
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function fetchJsonPost(path, payloadObj) {
  try {
    var url = absHttpsUrl(encodePathSegments(path));
    var res = __hgAwait(host.fetchAsync({
      url: url,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json, text/plain, */*"
      },
      body: JSON.stringify(payloadObj || {}),
      timeoutMs: 38000
    }));
    var status = res ? res.status : 0;
    var text = res && res.text ? String(res.text) : "";
    if (isChallengeResponse(status, text)) {
      throw new Error("SRC_SITE_VERIFY: 請先完成 Cloudflare 人機驗證");
    }
    if (!res || !res.ok) {
      if (status === 403 || status === 503) {
        throw new Error("SRC_SITE_VERIFY: 請先完成 Cloudflare 人機驗證 (HTTP " + status + ")");
      }
      throw new Error("HTTP " + status + ": 搜尋請求失敗");
    }
    try {
      return __hgSyncPromise.resolve(JSON.parse(text));
    } catch (e) {
      throw new Error("SRC_SITE_VERIFY: 搜尋回傳非 JSON，請先完成 Cloudflare 人機驗證");
    }
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function cleanItemName(rawName) {
  var name = String(rawName || "").replace(/\s+/g, " ").trim();
  name = name.replace(/^(folder_open|ondemand_video|insert_drive_file|videocam|movie)\s+/i, "");
  return name.trim();
}
function parseDirectoryEntries(rawText, currentPath) {
  var text = String(rawText || "").trim();
  if (!text) {
    return [];
  }
  if (text.charAt(0) === "{") {
    try {
      var json = JSON.parse(text);
      if (json && Array.isArray(json.files)) {
        return parseJsonFiles(json.files, json.foldername || currentPath);
      }
    } catch (e) {}
  }
  var listItems = host.htmlQuery(text, "ul.mdui-list li.mdui-list-item");
  if (!listItems || !listItems.length) {
    listItems = host.htmlQuery(text, "li.mdui-list-item");
  }
  var entries = [];
  var seen = {};
  for (var i = 0; i < listItems.length; i++) {
    var li = listItems[i];
    var liClass = li.attrs && li.attrs["class"] ? String(li.attrs["class"]) : "";
    if (liClass.indexOf("th") >= 0) {
      continue;
    }
    var anchors = host.htmlQuery(li.html, "a");
    if (!anchors || !anchors.length) {
      continue;
    }
    var mainA = null;
    for (var j = 0; j < anchors.length; j++) {
      var href = anchors[j].attrs && anchors[j].attrs.href ? String(anchors[j].attrs.href).trim() : "";
      if (href && href !== "#") {
        mainA = anchors[j];
        break;
      }
    }
    if (!mainA) {
      continue;
    }
    var rawHref = String(mainA.attrs.href || "").trim();
    var aClass = mainA.attrs && mainA.attrs["class"] ? String(mainA.attrs["class"]) : "";
    var isFolder = aClass.indexOf("folder") >= 0 || rawHref.charAt(rawHref.length - 1) === "/";
    var nameNodes = host.htmlQuery(li.html, ".sortname");
    var tipNodes = host.htmlQuery(li.html, ".tool_tip");
    var dateNodes = host.htmlQuery(li.html, ".sortdate");
    var rawName = "";
    if (tipNodes && tipNodes.length && tipNodes[0].text) {
      rawName = tipNodes[0].text;
    } else if (nameNodes && nameNodes.length && nameNodes[0].text) {
      rawName = nameNodes[0].text;
    } else {
      rawName = mainA.text || "";
    }
    var name = cleanItemName(rawName);
    if (!name || name === ".." || name === ".") {
      continue;
    }
    var cleanUrl = absHttpsUrl(stripQuery(rawHref));
    var relPath = toRelPath(cleanUrl);
    if (isFolder && relPath.charAt(relPath.length - 1) !== "/") {
      relPath += "/";
    }
    var isVideo = !isFolder && VIDEO_EXT_RE.test(name);
    if (!isFolder && !isVideo) {
      continue;
    }
    var dedupeKey = relPath;
    if (seen[dedupeKey]) {
      continue;
    }
    seen[dedupeKey] = true;
    entries.push({
      name: name,
      path: relPath,
      url: absHttpsUrl(encodePathSegments(relPath)),
      isFolder: isFolder,
      updatedAt: dateNodes && dateNodes.length ? String(dateNodes[0].text || "").trim() : ""
    });
  }
  return entries;
}
function parseJsonFiles(files, folderNameOrArr) {
  var entries = [];
  var isArrFolder = Array.isArray(folderNameOrArr);
  var baseFolder = isArrFolder ? "/" : toRelPath(folderNameOrArr || "/");
  if (baseFolder.charAt(baseFolder.length - 1) !== "/") {
    baseFolder += "/";
  }
  for (var i = 0; i < files.length; i++) {
    var f = files[i];
    if (!f || !f.name) {
      continue;
    }
    var name = String(f.name).trim();
    var isFolder = f.mimeType === "application/vnd.google-apps.folder";
    var isVideo = !isFolder && VIDEO_EXT_RE.test(name);
    if (!isFolder && !isVideo) {
      continue;
    }
    var prefix = isArrFolder ? String(folderNameOrArr[i] || "/") : baseFolder;
    if (prefix.charAt(0) !== "/") {
      prefix = "/" + prefix;
    }
    if (prefix.charAt(prefix.length - 1) !== "/") {
      prefix += "/";
    }
    var relPath = prefix + name + (isFolder ? "/" : "");
    entries.push({
      name: name,
      path: relPath,
      url: absHttpsUrl(encodePathSegments(relPath)),
      isFolder: isFolder,
      updatedAt: f.createdTime || f.modifiedTime || ""
    });
  }
  return entries;
}
function extractSeriesTitle(fileName) {
  var s = String(fileName || "").replace(VIDEO_EXT_RE, "").trim();
  var m = s.match(/^(.*?)(?:\s+-\s+|\s+EP?|\s+第)(\d{1,4}(?:\.\d+)?)(?:v\d+)?(?:\s|\[|$)/i);
  if (m && m[1]) {
    return m[1].trim();
  }
  var bIdx = s.indexOf("[", 5);
  if (bIdx > 0) {
    return s.slice(0, bIdx).trim();
  }
  return s;
}
function extractEpisodeNumber(fileName, fallbackIdx) {
  var s = String(fileName || "").replace(VIDEO_EXT_RE, "");
  var m = s.match(/(?:\s+-\s+|\s+EP?|\s+第)(\d{1,4})(?:\.\d+)?(?:\s|\[|$)/i);
  if (m && m[1]) {
    var n = toInt(m[1], 0);
    if (n > 0) {
      return n;
    }
  }
  return fallbackIdx;
}
function buildCardsFromEntries(entries, folderPath) {
  var cards = [];
  var seriesMap = {};
  var seriesOrder = [];
  for (var i = 0; i < entries.length; i++) {
    var item = entries[i];
    if (item.isFolder) {
      var fid = hashId52("folder:" + item.path);
      saveIdMapping(fid, {
        kind: "folder",
        path: item.path,
        folderPath: folderPath,
        title: item.name,
        updatedAt: item.updatedAt
      });
      cards.push({
        id: fid,
        title: item.name,
        cover: DEFAULT_COVER,
        cover_fallbacks: [FALLBACK_COVER],
        tags: [],
        episode_count: 1,
        total_episodes: 1,
        score: 0,
        hot: 0,
        like_count: 0,
        collect_count: 0,
        comment_count: 0,
        is_finished: false,
        is_original: true,
        description: item.updatedAt ? "更新時間：" + item.updatedAt : "ANi Open 動畫目錄"
      });
    } else {
      var seriesTitle = extractSeriesTitle(item.name);
      var parentPath = item.path.slice(0, item.path.lastIndexOf("/") + 1);
      var groupKey = parentPath + "::" + seriesTitle;
      if (!seriesMap[groupKey]) {
        seriesMap[groupKey] = {
          title: seriesTitle,
          folderPath: parentPath,
          files: [],
          updatedAt: item.updatedAt
        };
        seriesOrder.push(groupKey);
      }
      seriesMap[groupKey].files.push(item);
    }
  }
  for (var j = 0; j < seriesOrder.length; j++) {
    var gKey = seriesOrder[j];
    var grp = seriesMap[gKey];
    var sid = hashId52("series:" + gKey);
    saveIdMapping(sid, {
      kind: "series",
      path: grp.folderPath,
      folderPath: grp.folderPath,
      title: grp.title,
      updatedAt: grp.updatedAt
    });
    var epCount = grp.files.length;
    cards.push({
      id: sid,
      title: grp.title,
      cover: DEFAULT_COVER,
      cover_fallbacks: [FALLBACK_COVER],
      tags: [],
      episode_count: epCount,
      total_episodes: epCount,
      score: 0,
      hot: 0,
      like_count: 0,
      collect_count: 0,
      comment_count: 0,
      is_finished: false,
      is_original: true,
      description: grp.updatedAt ? "更新時間：" + grp.updatedAt : "ANi Open 動畫資源"
    });
  }
  return cards;
}
function buildPage(items, page, size) {
  var safeSize = Math.max(1, toInt(size, 20));
  var safePage = Math.max(1, toInt(page, 1));
  var total = items.length;
  var pages = total > 0 ? Math.ceil(total / safeSize) : 0;
  if (safePage > pages) {
    return {
      items: [],
      pagination: {
        page: safePage,
        pages: pages,
        size: safeSize,
        total: total
      }
    };
  }
  var start = (safePage - 1) * safeSize;
  var slice = items.slice(start, start + safeSize);
  return {
    items: slice,
    pagination: {
      page: safePage,
      pages: pages,
      size: safeSize,
      total: total
    }
  };
}
function resolveDefaultHomeFolder() {
  try {
    var raw = __hgAwait(fetchDirectoryRaw("/"));
    var entries = parseDirectoryEntries(raw, "/");
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].isFolder && /^\d{4}-\d{1,2}$/.test(entries[i].name)) {
        return __hgSyncPromise.resolve(entries[i].path);
      }
    }
    return __hgSyncPromise.resolve("/2026-10/");
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function init() {
  try {
    return __hgSyncPromise.resolve({
      ok: true
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function home(params) {
  try {
    var p = params || {};
    var page = Math.max(1, toInt(p.page, 1));
    var size = Math.max(1, toInt(p.size, 20));
    var folderPath = __hgAwait(resolveDefaultHomeFolder());
    var raw = __hgAwait(fetchDirectoryRaw(folderPath));
    var entries = parseDirectoryEntries(raw, folderPath);
    var cards = buildCardsFromEntries(entries, folderPath);
    var paged = buildPage(cards, page, size);
    __hgAwait(enrichCardsWithCovers(paged.items, extractYearFromPath(folderPath)));
    return __hgSyncPromise.resolve(paged);
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function categories() {
  try {
    var raw = __hgAwait(fetchDirectoryRaw("/"));
    var entries = parseDirectoryEntries(raw, "/");
    var yearSeen = {};
    var items = [];
    for (var i = 0; i < entries.length; i++) {
      var name = entries[i].name;
      var m = name.match(/^(\d{4})-\d{1,2}$/);
      if (m && m[1]) {
        var y = m[1];
        if (!yearSeen[y]) {
          yearSeen[y] = true;
          items.push({
            id: y,
            name: y + " 年"
          });
        }
      } else if (entries[i].isFolder && name === "ANi" && !yearSeen["ANi"]) {
        yearSeen["ANi"] = true;
        items.push({
          id: "ANi",
          name: "ANi"
        });
      }
    }
    if (!items.length) {
      var fallbackKeys = Object.keys(YEAR_CHANNELS);
      for (var j = 0; j < fallbackKeys.length; j++) {
        var k = fallbackKeys[j];
        items.push({
          id: k,
          name: k === "ANi" ? "ANi" : k + " 年"
        });
      }
    }
    return __hgSyncPromise.resolve({
      items: items
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function category(params) {
  try {
    var p = params || {};
    var cate = String(p.cate || "2026").trim();
    var sort = p.sort ? String(p.sort).trim() : "";
    var page = Math.max(1, toInt(p.page, 1));
    var size = Math.max(1, toInt(p.size, 20));
    var targetFolder = sort;
    if (!targetFolder) {
      var months = YEAR_CHANNELS[cate];
      if (months && months.length) {
        targetFolder = months[0];
      } else if (/^\d{4}-\d{1,2}$/.test(cate) || cate === "ANi") {
        targetFolder = cate;
      } else {
        targetFolder = cate + "-10";
      }
    }
    var folderPath = "/" + targetFolder.replace(/^\/+|\/+$/g, "") + "/";
    var raw = __hgAwait(fetchDirectoryRaw(folderPath));
    var entries = parseDirectoryEntries(raw, folderPath);
    var cards = buildCardsFromEntries(entries, folderPath);
    var paged = buildPage(cards, page, size);
    __hgAwait(enrichCardsWithCovers(paged.items, extractYearFromPath(folderPath)));
    return __hgSyncPromise.resolve(paged);
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function search(params) {
  try {
    var p = params || {};
    var q = String(p.keyword || p.q || "").trim();
    var page = Math.max(1, toInt(p.page, 1));
    var size = Math.max(1, toInt(p.size, 20));
    var kind = p.kind || "video";
    if (!q || kind === "post") {
      return __hgSyncPromise.resolve({
        items: [],
        pagination: {
          page: page,
          pages: 0,
          size: size,
          total: 0
        },
        keyword: q
      });
    }
    var data = __hgAwait(fetchJsonPost("/", {
      inputvalue: q
    }));
    var files = data && Array.isArray(data.files) ? data.files : [];
    if (!files.length) {
      return __hgSyncPromise.resolve({
        items: [],
        pagination: {
          page: page,
          pages: 0,
          size: size,
          total: 0
        },
        keyword: q
      });
    }
    var entries = parseJsonFiles(files, data.foldername || "/");
    var cards = buildCardsFromEntries(entries, "/");
    var paged = buildPage(cards, page, size);
    __hgAwait(enrichCardsWithCovers(paged.items, 0));
    paged.keyword = q;
    return __hgSyncPromise.resolve(paged);
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function resolveEpisodesForMapping(mapping) {
  try {
    var raw = __hgAwait(fetchDirectoryRaw(mapping.path));
    var entries = parseDirectoryEntries(raw, mapping.path);
    var videoEntries = [];
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (e.isFolder) {
        continue;
      }
      if (mapping.kind === "folder") {
        videoEntries.push(e);
      } else {
        var t = extractSeriesTitle(e.name);
        if (t === mapping.title) {
          videoEntries.push(e);
        }
      }
    }
    videoEntries.sort(function (a, b) {
      var ea = extractEpisodeNumber(a.name, 9999);
      var eb = extractEpisodeNumber(b.name, 9999);
      if (ea !== eb) {
        return ea - eb;
      }
      return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
    });
    var episodes = [];
    for (var j = 0; j < videoEntries.length; j++) {
      episodes.push({
        ep_num: j + 1,
        title: videoEntries[j].name.replace(VIDEO_EXT_RE, ""),
        duration: 0,
        status: "ready",
        url: videoEntries[j].url
      });
    }
    return __hgSyncPromise.resolve(episodes);
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function detail(params) {
  try {
    var p = params || {};
    var id = toInt(p.id, 0);
    if (id <= 0) {
      throw makeUserError("INVALID_ID", "無效的影片 ID");
    }
    var mapping = loadIdMapping(id);
    if (!mapping) {
      throw makeUserError("NOT_FOUND", "找不到對應的動畫資料");
    }
    var episodes = __hgAwait(resolveEpisodesForMapping(mapping));
    if (!episodes.length) {
      throw makeUserError("EMPTY_EPISODES", "此目錄目前沒有可播放的影片檔案");
    }
    var cleanEps = [];
    for (var i = 0; i < episodes.length; i++) {
      cleanEps.push({
        ep_num: episodes[i].ep_num,
        title: episodes[i].title,
        duration: episodes[i].duration,
        status: episodes[i].status
      });
    }
    var titleKey = cleanAnimeTitle(mapping.title) || mapping.title;
    var cover = getCachedCover(titleKey, id);
    if (!cover) {
      cover = __hgAwait(fetchBangumiCover(mapping.title, extractYearFromPath(mapping.path)));
    }
    var finalCover = cover || DEFAULT_COVER;
    var fallbacks = cover ? [DEFAULT_COVER, FALLBACK_COVER] : [FALLBACK_COVER];
    return __hgSyncPromise.resolve({
      id: id,
      title: mapping.title,
      cover: finalCover,
      cover_fallbacks: fallbacks,
      tags: [],
      episode_count: cleanEps.length,
      total_episodes: cleanEps.length,
      score: 0,
      hot: 0,
      like_count: 0,
      collect_count: 0,
      comment_count: 0,
      is_finished: false,
      is_original: true,
      description: mapping.updatedAt ? "來源目錄：" + mapping.path + "（更新時間：" + mapping.updatedAt + "）" : "來源目錄：" + mapping.path,
      author: {
        id: 1,
        name: "ANi Open",
        avatar: DEFAULT_COVER
      },
      counts: {
        collect: 0,
        comment: 0,
        hot: 0,
        like: 0
      },
      duration: 0,
      episodes: cleanEps
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function playback(params) {
  try {
    var p = params || {};
    var id = toInt(p.id, 0);
    var ep = toInt(p.ep, 0);
    if (id <= 0) {
      throw makeUserError("INVALID_ID", "無效的影片 ID");
    }
    if (ep <= 0) {
      throw makeUserError("INVALID_EP", "集數必須為大於 0 的整數");
    }
    var mapping = loadIdMapping(id);
    if (!mapping) {
      throw makeUserError("NOT_FOUND", "找不到對應的動畫資料");
    }
    var episodes = __hgAwait(resolveEpisodesForMapping(mapping));
    var target = null;
    for (var i = 0; i < episodes.length; i++) {
      if (episodes[i].ep_num === ep) {
        target = episodes[i];
        break;
      }
    }
    if (!target || !target.url) {
      throw makeUserError("EP_OUT_OF_RANGE", "找不到第 " + ep + " 集");
    }
    var mediaUrl = toResourcesMediaUrl(target.url);
    return __hgSyncPromise.resolve({
      id: id,
      ep: ep,
      title: target.title,
      duration: 0,
      video_url: mediaUrl,
      streams: {
        main: mediaUrl
      }
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
module.exports = {
  init: init,
  home: home,
  categories: categories,
  category: category,
  search: search,
  detail: detail,
  playback: playback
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