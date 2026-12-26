(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "anime1";
var __hgInfo = {
  "name": "Anime1.cc 動畫線上看",
  "origins": [
    "https://anime1.cc",
    "https://api.bgm.tv",
    "https://graphql.anilist.co",
    "https://www.yinhuadm.xyz",
    "https://www.agedm.io",
    "https://dm84.tv",
    "https://ac.qq.com",
    "https://rokuhentai.com",
    "https://bfzyapi.com"
  ],
  "mediaOrigins": [
    "https://lain.bgm.tv",
    "https://*.bgm.tv",
    "https://*.anilist.co",
    "https://*.j-il.cn",
    "https://*.l-il.cn",
    "https://*.baidu.com",
    "https://*.aqdstatic.com",
    "https://*.qpic.cn",
    "https://*.acimg.cn",
    "https://*.lzv40.com",
    "https://*.feifei-play.com",
    "https://*.jisuzyv.com",
    "https://*.bfvvs.com",
    "https://*.xluuss.com",
    "https://*.modujx17.com",
    "https://bfikuncdn.com",
    "https://*.bfikuncdn.com",
    "https://rokuhentai.com",
    "https://*.bfp261211.com"
  ],
  "publishOrigins": [],
  "baseUrl": "https://anime1.cc",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "direct"
};
var __hgChannels = [
  {
    "id": "all",
    "label": "動畫列表"
  },
  {
    "id": "hot",
    "label": "近期熱門"
  },
  {
    "id": "ongoing",
    "label": "連載中"
  },
  {
    "id": "src",
    "label": "依來源"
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

var BASE = "https://anime1.cc";
var BGM_API = "https://api.bgm.tv/v0/search/subjects?limit=5";
var ANILIST_API = "https://graphql.anilist.co";
var YINHUA_BASE = "https://www.yinhuadm.xyz";
var AGEDM_BASE = "https://www.agedm.io";
var DM84_BASE = "https://dm84.tv";
var ACQQ_BASE = "https://ac.qq.com";
var ROKUHENTAI_BASE = "https://rokuhentai.com";
var BFZY_API = "https://bfzyapi.com/api.php/provide/vod/";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36";
var BGM_UA = "HGhubX/1.0 (https://github.com/zxsos/HGhubX)";
var LIST_CACHE = null;
var GROUP_CACHE = null;
var GROUP_BY_ID = Object.create(null);
var GROUP_BY_KEY = Object.create(null);
var SERIES_CACHE = Object.create(null);
var SERIES_CACHE_COUNT = 0;
var HOT_CACHE = [];
var MISS_CACHE = Object.create(null);
var STATIC_COVERS = {};
var COVER_PREFIX = "cv15_";
var COVER_BUCKETS = 4;
var COVER_BUCKET_LIMIT = 250;
var MAX_GROUP_SOURCES = 8;
var ROW_HREF = /href=["'](?:https?:\/\/anime1\.cc)?\/(\d+)-(\d+)-(\d+)["']/i;
var T2S_TRAD = "羅陸絕門傳劍聖龍國萬無與為對學園實體動畫機戰靈轉變開關間時歲歸來說話語記錄經結續終總級線網邊進過還這個們裏後發現當從將應該點題號數種類樣樂愛戀惡獸鳳龜鳥魚馬風雲電飛殺獵滅極巔師義俠醫藥術紅藍綠黃銀鐵鋼銅寶華東長雙單獨億幾誰麼嗎醬產夢響聲劇戲場館團會組隊軍偵謎詭異談聞報誌書紀宮鎮島寵職則裝紋債頂淵橫掃嚴嶺災驚禦斬煉氣簽蒼輕燈復爭豬競螢難覺強敵調擇祕製鄰犧備縱媽讓貴憑鑒鑑鑽亞齒薔遠麗櫻廚藝衛護議證試設請課論譯質費買賣賽贈贏趕輪載輸辭達違適選遺釋鎖錯鏡鐘閃閉陽陰階際隨隱離靜頁項順須預領頭頻顆額顏願顧顯飄飯飲飾驗髮鬧鬥鳴騎險賢棄爺僕執懸艦歷統掛廢襲鍊喚墮賞盜療癒廳溫煙葉節畢業禮聯廠圖遊診車碼嶼脈濕跡墳獄晝憶甦鍛導腦虛擬編優員攝計築農礦縫馴陣貓繼養純婦兒淚燒鬱營釣運籃徑擊撲衝潛圍";
var T2S_SIMP = "罗陆绝门传剑圣龙国万无与为对学园实体动画机战灵转变开关间时岁归来说话语记录经结续终总级线网边进过还这个们里后发现当从将应该点题号数种类样乐爱恋恶兽凤龟鸟鱼马风云电飞杀猎灭极巅师义侠医药术红蓝绿黄银铁钢铜宝华东长双单独亿几谁么吗酱产梦响声剧戏场馆团会组队军侦谜诡异谈闻报志书纪宫镇岛宠职则装纹债顶渊横扫严岭灾惊御斩炼气签苍轻灯复争猪竞萤难觉强敌调择秘制邻牺备纵妈让贵凭鉴鉴钻亚齿蔷远丽樱厨艺卫护议证试设请课论译质费买卖赛赠赢赶轮载输辞达违适选遗释锁错镜钟闪闭阳阴阶际随隐离静页项顺须预领头频颗额颜愿顾显飘饭饮饰验发闹斗鸣骑险贤弃爷仆执悬舰历统挂废袭炼唤堕赏盗疗愈厅温烟叶节毕业礼联厂图游诊车码屿脉湿迹坟狱昼忆苏锻导脑虚拟编优员摄计筑农矿缝驯阵猫继养纯妇儿泪烧郁营钓运篮径击扑冲潜围";
var T2S_MAP = null;
var ALL_CATEGORIES = [{
  id: "all",
  name: "動畫列表"
}, {
  id: "hot",
  name: "近期熱門"
}, {
  id: "ongoing",
  name: "連載中"
}, {
  id: "src",
  name: "依來源"
}];
function toSimp(str) {
  if (!T2S_MAP) {
    T2S_MAP = Object.create(null);
    for (var i = 0; i < T2S_TRAD.length; i++) {
      var tc = T2S_TRAD.charAt(i);
      var sc = T2S_SIMP.charAt(i);
      if (tc && sc && tc !== sc) T2S_MAP[tc] = sc;
    }
  }
  var s = String(str || "");
  var out = "";
  for (var j = 0; j < s.length; j++) {
    var ch = s.charAt(j);
    out += T2S_MAP[ch] || ch;
  }
  return out;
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
function decodeEntities(s) {
  return String(s || "").replace(/&#(\d+);/g, function (_, n) {
    return String.fromCharCode(parseInt(n, 10));
  }).replace(/&#x([0-9a-f]+);/gi, function (_, h) {
    return String.fromCharCode(parseInt(h, 16));
  }).replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}
function stripTags(s) {
  return decodeEntities(String(s || "").replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ")).replace(/[\u200b-\u200f\ufeff]/g, "").replace(/\s+/g, " ").trim();
}
function absUrl(raw) {
  var s = decodeEntities(String(raw || "").trim());
  if (!s) return "";
  if (s.indexOf("//") === 0) return "https:" + s;
  if (s.charAt(0) === "/") return BASE + s;
  return s.replace(/^http:\/\//i, "https://");
}
function absCdnUrl(raw, baseOrigin) {
  var s = decodeEntities(String(raw || "").trim());
  if (!s) return "";
  if (s.indexOf("//") === 0) return "https:" + s;
  if (s.charAt(0) === "/" && baseOrigin) return baseOrigin + s;
  return s.replace(/^http:\/\//i, "https://");
}
function fetchHtmlAsync(url) {
  return host.fetchAsync({
    url: url,
    method: "GET",
    timeoutMs: 15000,
    headers: {
      "User-Agent": UA,
      "Accept": "text/html,application/xhtml+xml,*/*",
      "Referer": BASE + "/"
    }
  }).then(function (res) {
    if (!res.ok) throw new Error("HTTP " + res.status);
    return String(res.text || "");
  });
}
function readCachedCover(id) {
  var sid = String(id);
  if (STATIC_COVERS && typeof STATIC_COVERS[sid] === "string" && STATIC_COVERS[sid]) {
    return STATIC_COVERS[sid];
  }
  if (!host || !host.storage || typeof host.storage.get !== "function") return "";
  try {
    var raw = host.storage.get(COVER_PREFIX + Number(id) % COVER_BUCKETS);
    if (!raw) return "";
    var map = JSON.parse(raw);
    return map && typeof map[sid] === "string" ? map[sid] : "";
  } catch (e) {
    return "";
  }
}
function readGroupCachedCover(group) {
  if (!group) return "";
  var u = readCachedCover(group.id);
  if (u) return u;
  var srcs = group.sources || [];
  for (var i = 0; i < srcs.length; i++) {
    u = readCachedCover(srcs[i].id);
    if (u) return u;
  }
  return "";
}
function writeCachedCover(id, url) {
  if (!url || !host || !host.storage || typeof host.storage.get !== "function" || typeof host.storage.set !== "function") return;
  var key = COVER_PREFIX + Number(id) % COVER_BUCKETS;
  var map = {};
  try {
    map = JSON.parse(host.storage.get(key) || "{}");
  } catch (e) {
    map = {};
  }
  if (!map || typeof map !== "object" || Array.isArray(map)) map = {};
  var idKey = String(id);
  if (map[idKey] === url) return;
  delete map[idKey];
  map[idKey] = url;
  var keys = Object.keys(map);
  while (keys.length > COVER_BUCKET_LIMIT) {
    delete map[keys.shift()];
  }
  try {
    host.storage.set(key, JSON.stringify(map));
  } catch (e) {}
}
function cleanAnimeTitle(t) {
  var raw = String(t || "");
  var s = /[\u3040-\u30ff]/.test(raw) ? raw : toSimp(raw);
  return s.replace(/\[[^\]]*\]/g, " ").replace(/【[^】]*】/g, " ").replace(/（[^）]*）/g, " ").replace(/\([^)]*\)/g, " ").replace(/第\s*[0-9一二三四五六七八九十]+\s*[季期部]/g, " ").replace(/动态漫|動態漫/g, " ").replace(/\s+(?:Season|Part|S)\s*\d+/gi, " ").replace(/[☆★♥♡♪]+/g, " ").replace(/[:：·•\-–—~～!！?？,，.。…×/／\\]+/g, " ").replace(/\s+/g, " ").trim();
}
function extractFallbackPrefixes(t) {
  var out = [];
  var s = toSimp(String(t || "")).replace(/\[[^\]]*\]/g, " ").replace(/【[^】]*】/g, " ").replace(/第\s*[0-9一二三四五六七八九十]+\s*[季期部]/g, " ").trim();
  var m = s.split(/[:：,，!！]/);
  if (m.length > 1) {
    var head = cleanAnimeTitle(m[0]);
    if (head.length >= 2) out.push(head);
  }
  var cleaned = cleanAnimeTitle(s);
  if (/篇$/.test(cleaned) && cleaned.length >= 6) {
    for (var cut = 5; cut >= 3; cut--) {
      if (cleaned.length - cut >= 3) out.push(cleaned.slice(0, cleaned.length - cut).trim());
    }
  }
  var numStripped = cleaned.replace(/\s*\d{1,2}$/, "").trim();
  if (numStripped.length >= 3 && numStripped !== cleaned) {
    out.push(numStripped);
  }
  return out;
}
function buildSearchQueries(rawQueries) {
  var list = [];
  var seen = Object.create(null);
  function add(q) {
    var c = cleanAnimeTitle(q);
    if (c && !seen[c]) {
      seen[c] = true;
      list.push(c);
    }
  }
  for (var i = 0; i < rawQueries.length; i++) {
    var raw = String(rawQueries[i] || "").trim();
    if (!raw) continue;
    add(raw);
    var prefixes = extractFallbackPrefixes(raw);
    for (var j = 0; j < prefixes.length; j++) add(prefixes[j]);
  }
  return list;
}
function normForMatch(s) {
  return cleanAnimeTitle(s).toLowerCase().replace(/\s+/g, "");
}
function bigramDice(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;
  var map = Object.create(null);
  for (var i = 0; i < a.length - 1; i++) {
    var bg = a.slice(i, i + 2);
    map[bg] = (map[bg] || 0) + 1;
  }
  var hits = 0;
  for (var j = 0; j < b.length - 1; j++) {
    var bg2 = b.slice(j, j + 2);
    if (map[bg2] > 0) {
      hits++;
      map[bg2]--;
    }
  }
  return 2 * hits / (a.length - 1 + (b.length - 1));
}
function scoreCandidateMatch(queryNorm, candRaw, targetYear, candYear) {
  var candNorm = normForMatch(candRaw);
  if (!queryNorm || !candNorm) return 0;
  if (queryNorm === candNorm) return 1.0;
  if (targetYear >= 2000 && candYear >= 1980 && Math.abs(candYear - targetYear) > 3) {
    return 0;
  }
  var shorter = queryNorm.length <= candNorm.length ? queryNorm : candNorm;
  var longer = queryNorm.length > candNorm.length ? queryNorm : candNorm;
  if (shorter.length >= 2 && longer.indexOf(shorter) !== -1) {
    var ratio = shorter.length / longer.length;
    if (ratio >= 0.55) return 0.85 + 0.1 * ratio;
    if (shorter === queryNorm && shorter.length >= 4 && longer.indexOf(shorter) === 0 && ratio >= 0.35) {
      return 0.80 + 0.1 * ratio;
    }
  }
  var dice = bigramDice(queryNorm, candNorm);
  return dice >= 0.62 ? dice : 0;
}
function extractYear(v) {
  var m = String(v || "").match(/(19\d{2}|20\d{2})/);
  return m ? toInt(m[1], 0) : 0;
}
function searchBangumiCoverAsync(queries, targetYear) {
  var q = queries[0];
  if (!q) return Promise.resolve("");
  return host.fetchAsync({
    url: BGM_API,
    method: "POST",
    timeoutMs: 2500,
    headers: {
      "User-Agent": BGM_UA,
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify({
      keyword: q,
      filter: {
        type: [2]
      }
    })
  }).then(function (res) {
    if (!res || !res.ok) return "";
    var j = JSON.parse(String(res.text || "{}"));
    var arr = j && Array.isArray(j.data) ? j.data : [];
    var bestScore = 0;
    var bestUrl = "";
    for (var qi = 0; qi < queries.length; qi++) {
      var qNorm = normForMatch(queries[qi]);
      if (!qNorm) continue;
      for (var si = 0; si < arr.length; si++) {
        var sub = arr[si];
        if (!sub || !sub.images) continue;
        var u = absCdnUrl(sub.images.common || sub.images.large || sub.images.medium || sub.images.small);
        if (!/^https:\/\//i.test(u)) continue;
        var cy = extractYear(sub.date);
        var s = Math.max(scoreCandidateMatch(qNorm, sub.name_cn, targetYear, cy), scoreCandidateMatch(qNorm, sub.name, targetYear, cy));
        if (s > bestScore) {
          bestScore = s;
          bestUrl = u;
        }
      }
    }
    return bestUrl;
  }).catch(function () {
    return "";
  });
}
function searchAniListCoverAsync(queries, targetYear) {
  var q = queries[0];
  if (!q) return Promise.resolve("");
  var gql = "query ($search: String) { Page(page: 1, perPage: 5) { media(search: $search, type: ANIME) { title { romaji english native } synonyms startDate { year } coverImage { large medium } } } }";
  return host.fetchAsync({
    url: ANILIST_API,
    method: "POST",
    timeoutMs: 2500,
    headers: {
      "User-Agent": BGM_UA,
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify({
      query: gql,
      variables: {
        search: q
      }
    })
  }).then(function (res) {
    if (!res || !res.ok) return "";
    var j = JSON.parse(String(res.text || "{}"));
    var arr = j && j.data && j.data.Page && Array.isArray(j.data.Page.media) ? j.data.Page.media : [];
    var bestScore = 0;
    var bestUrl = "";
    for (var qi = 0; qi < queries.length; qi++) {
      var qNorm = normForMatch(queries[qi]);
      if (!qNorm) continue;
      for (var i = 0; i < arr.length; i++) {
        var m = arr[i];
        if (!m || !m.coverImage) continue;
        var u = absCdnUrl(m.coverImage.large || m.coverImage.medium);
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
          var s = scoreCandidateMatch(qNorm, titles[ti], targetYear, cy);
          if (s > bestScore) {
            bestScore = s;
            bestUrl = u;
          }
        }
      }
    }
    return bestUrl;
  }).catch(function () {
    return "";
  });
}
function searchYinhuadmCoverAsync(queries) {
  var q = queries[0] && queries[0].length > 8 && queries[1] ? queries[1] : queries[0];
  if (!q) return Promise.resolve("");
  return host.fetchAsync({
    url: YINHUA_BASE + "/vch/" + encodeURIComponent(q) + ".html",
    method: "GET",
    timeoutMs: 2800,
    headers: {
      "User-Agent": UA,
      "Accept": "text/html,application/xhtml+xml,*/*",
      "Referer": YINHUA_BASE + "/"
    }
  }).then(function (res) {
    if (!res || !res.ok) return "";
    var html = String(res.text || "");
    var blocks = html.split(/class=["'][^"']*module-card-item\b/i);
    var bestScore = 0;
    var bestUrl = "";
    for (var i = 1; i < blocks.length; i++) {
      var blk = blocks[i];
      var imgMatch = blk.match(/data-original=["']([^"']+)["']/i) || blk.match(/<img[^>]+src=["']([^"']+)["']/i);
      if (!imgMatch) continue;
      var u = absCdnUrl(imgMatch[1], YINHUA_BASE);
      if (!/^https:\/\//i.test(u) || /lazyload|placeholder|default/i.test(u)) continue;
      var titleMatch = blk.match(/class=["'][^"']*module-card-item-title[^"']*["'][^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i);
      var altMatch = blk.match(/alt=["']([^"']+)["']/i);
      var candTitle = stripTags(titleMatch ? titleMatch[1] : altMatch ? altMatch[1] : "");
      if (!candTitle) continue;
      for (var qi = 0; qi < queries.length; qi++) {
        var qNorm = normForMatch(queries[qi]);
        if (!qNorm) continue;
        var s = scoreCandidateMatch(qNorm, candTitle, 0, 0);
        if (s > bestScore) {
          bestScore = s;
          bestUrl = u;
        }
      }
    }
    return bestUrl;
  }).catch(function () {
    return "";
  });
}
function searchAgedmCoverAsync(queries) {
  var q = queries[0] && queries[0].length > 8 && queries[1] ? queries[1] : queries[0];
  if (!q) return Promise.resolve("");
  return host.fetchAsync({
    url: AGEDM_BASE + "/search?query=" + encodeURIComponent(q),
    method: "GET",
    timeoutMs: 2800,
    headers: {
      "User-Agent": UA,
      "Accept": "text/html,application/xhtml+xml,*/*",
      "Referer": AGEDM_BASE + "/"
    }
  }).then(function (res) {
    if (!res || !res.ok) return "";
    var html = String(res.text || "");
    var blocks = html.split(/class=["'][^"']*cata_video_item\b/i);
    var bestScore = 0;
    var bestUrl = "";
    for (var i = 1; i < blocks.length; i++) {
      var blk = blocks[i];
      var imgMatch = blk.match(/data-original=["']([^"']+)["']/i) || blk.match(/<img[^>]+src=["']([^"']+)["']/i);
      if (!imgMatch) continue;
      var u = absCdnUrl(imgMatch[1], AGEDM_BASE);
      if (!/^https:\/\//i.test(u) || /lazyload|placeholder|default/i.test(u)) continue;
      var titleMatch = blk.match(/class=["'][^"']*card-title[^"']*["'][^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i);
      var altMatch = blk.match(/alt=["']([^"']+)["']/i);
      var candTitle = stripTags(titleMatch ? titleMatch[1] : altMatch ? altMatch[1] : "");
      if (!candTitle) continue;
      for (var qi = 0; qi < queries.length; qi++) {
        var qNorm = normForMatch(queries[qi]);
        if (!qNorm) continue;
        var s = scoreCandidateMatch(qNorm, candTitle, 0, 0);
        if (s > bestScore) {
          bestScore = s;
          bestUrl = u;
        }
      }
    }
    return bestUrl;
  }).catch(function () {
    return "";
  });
}
function searchDm84CoverAsync(queries) {
  var q = queries[0] && queries[0].length > 8 && queries[1] ? queries[1] : queries[0];
  if (!q) return Promise.resolve("");
  return host.fetchAsync({
    url: DM84_BASE + "/s----------.html?wd=" + encodeURIComponent(q),
    method: "GET",
    timeoutMs: 2800,
    headers: {
      "User-Agent": UA,
      "Accept": "text/html,application/xhtml+xml,*/*",
      "Referer": DM84_BASE + "/"
    }
  }).then(function (res) {
    if (!res || !res.ok) return "";
    var html = String(res.text || "");
    var listIdx = html.indexOf("v_list");
    var scope = listIdx >= 0 ? html.slice(listIdx) : html;
    var blocks = scope.split(/class=["'][^"']*\bitem\b[^"']*["']/i);
    var bestScore = 0;
    var bestUrl = "";
    for (var i = 1; i < blocks.length; i++) {
      var blk = blocks[i];
      var imgMatch = blk.match(/data-(?:bg|original|src)=["']([^"']+)["']/i) || blk.match(/background-image\s*:\s*url\(\s*(?:&quot;|["'])?([^"')&\s]+)(?:&quot;|["'])?\s*\)/i) || blk.match(/<img[^>]+src=["']([^"']+)["']/i);
      if (!imgMatch) continue;
      var u = absCdnUrl(imgMatch[1], DM84_BASE);
      if (!/^https:\/\//i.test(u) || /lazyload|placeholder|default/i.test(u)) continue;
      var titleMatch = blk.match(/class=["'][^"']*\btitle\b[^"']*["'][^>]*>([\s\S]*?)<\/a>/i) || blk.match(/title=["']([^"']+)["']/i);
      var candTitle = stripTags(titleMatch ? titleMatch[1] : "");
      if (!candTitle) continue;
      for (var qi = 0; qi < queries.length; qi++) {
        var qNorm = normForMatch(queries[qi]);
        if (!qNorm) continue;
        var s = scoreCandidateMatch(qNorm, candTitle, 0, 0);
        if (s > bestScore) {
          bestScore = s;
          bestUrl = u;
        }
      }
    }
    return bestUrl;
  }).catch(function () {
    return "";
  });
}
function searchAcqqCoverAsync(queries) {
  var q = queries[0] && queries[0].length > 8 && queries[1] ? queries[1] : queries[0];
  if (!q) return Promise.resolve("");
  return host.fetchAsync({
    url: ACQQ_BASE + "/Comic/searchList?search=" + encodeURIComponent(q),
    method: "GET",
    timeoutMs: 2800,
    headers: {
      "User-Agent": UA,
      "Accept": "text/html,application/xhtml+xml,*/*",
      "Referer": ACQQ_BASE + "/"
    }
  }).then(function (res) {
    if (!res || !res.ok) return "";
    var html = String(res.text || "");
    var listIdx = html.indexOf("mod_book_list");
    var scope = listIdx >= 0 ? html.slice(listIdx) : html;
    var endIdx = scope.indexOf("</ul>");
    if (endIdx >= 0) scope = scope.slice(0, endIdx);
    var blocks = scope.split(/<li\b[^>]*>/i);
    var bestScore = 0;
    var bestUrl = "";
    for (var i = 1; i < blocks.length; i++) {
      var blk = blocks[i];
      var imgMatch = blk.match(/data-original=["']([^"']+)["']/i) || blk.match(/<img[^>]+src=["']([^"']+)["']/i);
      if (!imgMatch) continue;
      var u = absCdnUrl(imgMatch[1], ACQQ_BASE);
      if (!/^https:\/\//i.test(u) || /lazyload|placeholder|default|blank/i.test(u)) continue;
      var titleMatch = blk.match(/class=["'][^"']*mod_book_name[^"']*["'][^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i) || blk.match(/class=["'][^"']*mod_book_cover[^"']*["'][^>]*title=["']([^"']+)["']/i) || blk.match(/<a[^>]+title=["']([^"']+)["']/i);
      var candTitle = stripTags(titleMatch ? titleMatch[1] : "");
      if (!candTitle) continue;
      for (var qi = 0; qi < queries.length; qi++) {
        var qNorm = normForMatch(queries[qi]);
        if (!qNorm) continue;
        var s = scoreCandidateMatch(qNorm, candTitle, 0, 0);
        if (s > bestScore) {
          bestScore = s;
          bestUrl = u;
        }
      }
    }
    return bestUrl;
  }).catch(function () {
    return "";
  });
}
function searchRokuhentaiCoverAsync(queries) {
  var q = queries[0] && queries[0].length > 8 && queries[1] ? queries[1] : queries[0];
  if (!q) return Promise.resolve("");
  return host.fetchAsync({
    url: ROKUHENTAI_BASE + "/?q=" + encodeURIComponent(q),
    method: "GET",
    timeoutMs: 2800,
    headers: {
      "User-Agent": UA,
      "Accept": "text/html,application/xhtml+xml,*/*",
      "Referer": ROKUHENTAI_BASE + "/"
    }
  }).then(function (res) {
    if (!res || !res.ok) return "";
    var html = String(res.text || "");
    var blocks = html.split(/class=["'][^"']*\bsite-manga-card\b/i);
    var bestScore = 0;
    var bestUrl = "";
    for (var i = 1; i < blocks.length; i++) {
      var blk = blocks[i];
      var bgMatch = blk.match(/background-image\s*:\s*url\(\s*(?:&quot;|["'])?([^"')&\s]+)(?:&quot;|["'])?\s*\)/i) || blk.match(/data-(?:src|bg|original)=["']([^"']+)["']/i) || blk.match(/<img[^>]+src=["']([^"']+)["']/i);
      var idMatch = !bgMatch ? blk.match(/id=["']site-manga-card-([a-z0-9]+)["']/i) : null;
      var rawImg = bgMatch ? bgMatch[1] : idMatch ? ROKUHENTAI_BASE + "/_images/cover-thumbnails/" + idMatch[1] + ".jpg" : "";
      if (!rawImg) continue;
      var u = absCdnUrl(rawImg, ROKUHENTAI_BASE);
      if (!/^https:\/\//i.test(u) || /lazyload|placeholder|default|blank/i.test(u)) continue;
      var titleMatch = blk.match(/class=["'][^"']*site-manga-card__title--primary[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
      var rawTitle = stripTags(titleMatch ? titleMatch[1] : "");
      if (!rawTitle) continue;
      var parts = rawTitle.split("|");
      for (var pi = 0; pi < parts.length; pi++) {
        var candTitle = parts[pi].replace(/^[\uD83C][\uDDE6-\uDDFF][\uD83C][\uDDE6-\uDDFF]\s*/g, "").trim();
        if (!candTitle) continue;
        for (var qi = 0; qi < queries.length; qi++) {
          var qNorm = normForMatch(queries[qi]);
          if (!qNorm) continue;
          var s = scoreCandidateMatch(qNorm, candTitle, 0, 0);
          if (s > bestScore) {
            bestScore = s;
            bestUrl = u;
          }
        }
      }
    }
    return bestUrl;
  }).catch(function () {
    return "";
  });
}
function searchBfzyCoverAsync(queries, targetYear) {
  var q = queries[0];
  if (!q) return Promise.resolve("");
  return host.fetchAsync({
    url: BFZY_API + "?ac=detail&wd=" + encodeURIComponent(q),
    method: "GET",
    timeoutMs: 2800,
    headers: {
      "User-Agent": UA,
      "Accept": "application/json,*/*"
    }
  }).then(function (res) {
    if (!res || !res.ok) return "";
    var j = JSON.parse(String(res.text || "{}"));
    var arr = j && Array.isArray(j.list) ? j.list : [];
    var bestScore = 0;
    var bestUrl = "";
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i];
      if (!it || !it.vod_pic) continue;
      if (/电影解说/.test(it.vod_name || "") || /电影解说/.test(it.type_name || "")) continue;
      var u = absCdnUrl(it.vod_pic);
      if (!/^https:\/\//i.test(u)) continue;
      var cy = toInt(it.vod_year, 0);
      if (cy < 1980) cy = 0;
      var cands = [it.vod_name || ""];
      if (it.vod_sub) {
        var subs = String(it.vod_sub).split("/");
        for (var si = 0; si < subs.length; si++) cands.push(subs[si]);
      }
      for (var qi = 0; qi < queries.length; qi++) {
        var qNorm = normForMatch(queries[qi]);
        if (!qNorm) continue;
        for (var ci = 0; ci < cands.length; ci++) {
          var s = scoreCandidateMatch(qNorm, cands[ci], targetYear, cy);
          if (s > bestScore) {
            bestScore = s;
            bestUrl = u;
          }
        }
      }
    }
    return bestUrl;
  }).catch(function () {
    return "";
  });
}
function fetchSeriesOrigMetaAsync(id) {
  if (!Number.isSafeInteger(id) || id <= 0) return Promise.resolve(null);
  return fetchHtmlAsync(BASE + "/" + id + "/").then(function (html) {
    var text = stripTags(html.replace(/<title[\s\S]*?<\/title>/i, ""));
    var yearMatch = text.match(/年份\s*[:：]\s*(\d{4})/);
    var origMatch = text.match(/原始名字\s*[:：]\s*(.*?)(?:\s+其他名字\s*[:：]|\s+簡介\s*[:：]|\s+全部劇集|$)/);
    var aliasMatch = text.match(/其他名字\s*[:：]\s*(.*?)(?:\s+簡介\s*[:：]|\s+全部劇集|$)/);
    var orig = origMatch ? origMatch[1].trim() : "";
    if (/^其他名字|^簡介|^無/.test(orig)) orig = "";
    var alias = aliasMatch ? aliasMatch[1].trim() : "";
    if (/^簡介|^原始名字|^無/.test(alias)) alias = "";
    return {
      orig: orig,
      alias: alias,
      year: yearMatch ? toInt(yearMatch[1], 0) : 0
    };
  }).catch(function () {
    return null;
  });
}
function fetchFastCoverAsync(id, rawQueries, targetYear, allowDetailFallback) {
  var cached = readCachedCover(id);
  if (cached) return Promise.resolve(cached);
  if (MISS_CACHE[id]) return Promise.resolve("");
  var queries = buildSearchQueries(rawQueries);
  if (!queries.length) return Promise.resolve("");
  function tryPair(qList, yr) {
    return Promise.all([searchBangumiCoverAsync(qList, yr), searchAniListCoverAsync(qList, yr)]).then(function (res) {
      return res[0] || res[1] || "";
    });
  }
  return tryPair(queries, targetYear).then(function (u) {
    if (!u && queries.length > 1) return tryPair(queries.slice(1), targetYear);
    return u;
  }).then(function (u) {
    if (u) return u;
    return Promise.all([searchBfzyCoverAsync(queries, targetYear), searchYinhuadmCoverAsync(queries), searchAgedmCoverAsync(queries), searchDm84CoverAsync(queries), searchAcqqCoverAsync(queries), searchRokuhentaiCoverAsync(queries)]).then(function (res) {
      return res[0] || res[1] || res[2] || res[3] || res[4] || res[5] || "";
    });
  }).then(function (u) {
    if (u || !allowDetailFallback) return u;
    return fetchSeriesOrigMetaAsync(id).then(function (meta) {
      if (!meta || !meta.orig && !meta.alias) return "";
      var extraQueries = buildSearchQueries([meta.orig, meta.alias]);
      if (!extraQueries.length) return "";
      return tryPair(extraQueries, meta.year || targetYear);
    });
  }).then(function (u) {
    if (u) {
      writeCachedCover(id, u);
      return u;
    }
    MISS_CACHE[id] = true;
    return "";
  }).catch(function () {
    return "";
  });
}
function enrichPageCoversAsync(items, yearById) {
  if (!items || !items.length) return Promise.resolve(items);
  var queue = [];
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    if (!it.cover) {
      var cached = readCachedCover(it.id);
      if (cached) {
        it.cover = cached;
      } else if (!MISS_CACHE[it.id]) {
        queue.push(it);
      }
    }
  }
  if (!queue.length) return Promise.resolve(items);
  var idx = 0;
  var concurrency = Math.min(6, queue.length);
  function worker() {
    if (idx >= queue.length) return Promise.resolve();
    var item = queue[idx++];
    var yr = yearById ? yearById[item.id] || 0 : 0;
    return fetchFastCoverAsync(item.id, [item.title, item.description], yr, true).then(function (u) {
      if (u) item.cover = u;
      return worker();
    });
  }
  var workers = [];
  for (var w = 0; w < concurrency; w++) workers.push(worker());
  return Promise.all(workers).then(function () {
    return items;
  }).catch(function () {
    return items;
  });
}
function parseListHtml(html) {
  var rows = String(html || "").split(/<tr[\s>]/i);
  var out = [];
  var seen = Object.create(null);
  for (var i = 1; i < rows.length; i++) {
    var row = rows[i];
    var m = row.match(ROW_HREF);
    if (!m) continue;
    var id = Number(m[1]);
    if (!Number.isSafeInteger(id) || id <= 0 || seen[id]) continue;
    var tds = [];
    var tdRe = /<td[^>]*>([\s\S]*?)<\/td>/gi;
    var td;
    while ((td = tdRe.exec(row)) !== null) tds.push(td[1]);
    if (tds.length < 2) continue;
    var a = tds[0].match(/<a[^>]*>([\s\S]*?)<\/a>/i);
    var title = stripTags(a ? a[1] : tds[0]);
    if (!title) continue;
    var full = stripTags(tds[0]);
    var aliases = full.indexOf(title) === 0 ? full.slice(title.length).trim() : "";
    var status = stripTags(tds[1]);
    var epsMatch = status.match(/\((\d+)\)/);
    var eps = toInt(epsMatch ? epsMatch[1] : m[3]);
    var yearMatch = stripTags(tds[2] || "").match(/(\d{4})/);
    seen[id] = true;
    out.push({
      id: id,
      title: title,
      aliases: aliases,
      status: status,
      eps: Math.max(1, eps),
      year: yearMatch ? toInt(yearMatch[1]) : 0,
      updated: stripTags(tds[3] || ""),
      src: stripTags(tds[4] || ""),
      order: out.length
    });
  }
  return out;
}
function normalizeGroupKey(title) {
  return String(title || "").replace(/[\u200b-\u200f\ufeff]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
}
function buildGroupedList(rawList) {
  var groups = [];
  var byKey = Object.create(null);
  var byId = Object.create(null);
  for (var i = 0; i < rawList.length; i++) {
    var r = rawList[i];
    var key = normalizeGroupKey(r.title);
    if (!key) continue;
    var g = byKey[key];
    if (!g) {
      g = {
        id: r.id,
        title: r.title,
        aliases: r.aliases || "",
        aliasMap: Object.create(null),
        status: r.status || "",
        eps: r.eps,
        year: r.year || 0,
        updated: r.updated || "",
        src: r.src || "",
        order: r.order,
        sources: []
      };
      if (r.aliases) g.aliasMap[r.aliases] = true;
      byKey[key] = g;
      groups.push(g);
    } else {
      if (r.id < g.id) g.id = r.id;
      if (r.eps > g.eps) {
        g.eps = r.eps;
        g.status = r.status || g.status;
      }
      if (!g.year && r.year) g.year = r.year;
      if (r.updated && (!g.updated || r.updated > g.updated)) g.updated = r.updated;
      if (r.order < g.order) g.order = r.order;
      if (r.aliases && !g.aliasMap[r.aliases]) {
        g.aliasMap[r.aliases] = true;
        g.aliases = g.aliases ? g.aliases + " " + r.aliases : r.aliases;
      }
      if (/連載|连载/.test(r.status) && !/連載|连载/.test(g.status)) {
        g.status = r.status;
      }
    }
    g.sources.push({
      id: r.id,
      src: r.src || "",
      eps: r.eps,
      updated: r.updated || "",
      status: r.status || "",
      order: r.order
    });
  }
  for (var j = 0; j < groups.length; j++) {
    var grp = groups[j];
    delete grp.aliasMap;
    grp.sources.sort(function (a, b) {
      return b.eps - a.eps || a.order - b.order || a.id - b.id;
    });
    for (var s = 0; s < grp.sources.length; s++) {
      byId[grp.sources[s].id] = grp;
    }
  }
  return {
    groups: groups,
    byId: byId,
    byKey: byKey
  };
}
function parseHotHtml(html) {
  var s = String(html || "");
  var idx = s.indexOf("近期熱門");
  if (idx < 0) return [];
  var seg = s.slice(idx);
  var end = seg.indexOf("</ul>");
  if (end > 0) seg = seg.slice(0, end);
  var re = /<a[^>]*href=["'](?:https?:\/\/anime1\.cc)?\/(\d+)\/?["'][^>]*>([\s\S]*?)<\/a>/gi;
  var out = [];
  var seen = Object.create(null);
  var m;
  while ((m = re.exec(seg)) !== null) {
    var id = Number(m[1]);
    if (!Number.isSafeInteger(id) || id <= 0 || seen[id]) continue;
    var info = stripTags(m[2]).match(/^(.*?)\s*\((\d+)\)\s*$/);
    if (info && info[1]) {
      seen[id] = true;
      out.push({
        id: id,
        title: info[1].trim(),
        hot: toInt(info[2])
      });
    }
  }
  out.sort(function (a, b) {
    return b.hot - a.hot;
  });
  return out;
}
function toCard(r) {
  var finished = /完結|完结/.test(r.status);
  var tags = [];
  if (r.sources && r.sources.length > 1) {
    tags.push("多線路 " + r.sources.length);
  }
  if (r.updated) tags.push("更新日期 " + r.updated);
  return {
    id: r.id,
    title: r.title,
    cover: readGroupCachedCover(r),
    description: r.aliases || "",
    tags: tags,
    score: 0,
    episode_count: r.eps,
    total_episodes: r.eps,
    hot: 0,
    like_count: 0,
    collect_count: 0,
    comment_count: 0,
    is_finished: finished,
    is_original: 0
  };
}
function buildYearMap(list) {
  var m = Object.create(null);
  for (var i = 0; i < list.length; i++) m[list[i].id] = list[i].year || 0;
  return m;
}
function hotCards(groups) {
  var seen = Object.create(null);
  var out = [];
  for (var i = 0; i < HOT_CACHE.length; i++) {
    var h = HOT_CACHE[i];
    var g = GROUP_BY_ID[h.id] || GROUP_BY_KEY[normalizeGroupKey(h.title)];
    var target = g || {
      id: h.id,
      title: h.title,
      aliases: "",
      status: "",
      eps: 1,
      updated: "",
      sources: [{
        id: h.id,
        src: ""
      }]
    };
    if (seen[target.id]) continue;
    seen[target.id] = true;
    var card = toCard(target);
    card.tags = ["熱度 " + h.hot].concat(card.tags);
    card.hot = h.hot;
    out.push(card);
  }
  return out;
}
function loadListAsync() {
  if (GROUP_CACHE && GROUP_CACHE.length) return Promise.resolve(GROUP_CACHE);
  return fetchHtmlAsync(BASE + "/").then(function (html) {
    var list = parseListHtml(html);
    if (!list.length) throw makeUserError("無法解析動畫列表（站點結構可能已變更）");
    LIST_CACHE = list;
    var built = buildGroupedList(list);
    GROUP_CACHE = built.groups;
    GROUP_BY_ID = built.byId;
    GROUP_BY_KEY = built.byKey;
    HOT_CACHE = parseHotHtml(html);
    return GROUP_CACHE;
  });
}
function resolveGroupForIdAsync(id) {
  if (GROUP_BY_ID[id]) return Promise.resolve(GROUP_BY_ID[id]);
  return loadListAsync().then(function () {
    return GROUP_BY_ID[id] || {
      id: id,
      title: "",
      aliases: "",
      status: "",
      eps: 0,
      year: 0,
      updated: "",
      sources: [{
        id: id,
        src: "",
        eps: 0,
        updated: "",
        status: "",
        order: 0
      }]
    };
  }).catch(function () {
    return {
      id: id,
      title: "",
      aliases: "",
      status: "",
      eps: 0,
      year: 0,
      updated: "",
      sources: [{
        id: id,
        src: "",
        eps: 0,
        updated: "",
        status: "",
        order: 0
      }]
    };
  });
}
function cmpStr(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}
function sortList(list, sortKey) {
  var arr = list.slice();
  if (sortKey === "title") return arr.sort(function (a, b) {
    return cmpStr(a.title, b.title) || a.order - b.order;
  });
  if (sortKey === "year") return arr.sort(function (a, b) {
    return b.year - a.year || a.order - b.order;
  });
  if (sortKey === "episodes") return arr.sort(function (a, b) {
    return b.eps - a.eps || a.order - b.order;
  });
  return arr.sort(function (a, b) {
    return a.order - b.order;
  });
}
function filterByChannel(list, cate, sortKey) {
  return list.filter(function (it) {
    if (cate === "ongoing") return /連載|连载/.test(it.status);
    if (cate === "src") {
      if (!sortKey || sortKey === "all") return true;
      var srcs = it.sources || [];
      for (var i = 0; i < srcs.length; i++) {
        if (srcs[i].src === sortKey) return true;
      }
      return false;
    }
    return true;
  });
}
function pageOf(list, page, size) {
  var total = list.length;
  var pages = total > 0 ? Math.ceil(total / size) : 0;
  var items = pages > 0 && page <= pages ? list.slice((page - 1) * size, page * size).map(toCard) : [];
  return {
    items: items,
    pagination: {
      page: page,
      pages: pages,
      size: size,
      total: total
    }
  };
}
function pageArgs(input) {
  return {
    page: Math.max(1, toInt(input && input.page, 1)),
    size: Math.min(60, Math.max(1, toInt(input && input.size, 20)))
  };
}
function parseEpisodesFromHtml(html, id, map, arr) {
  var re = /<a[^>]*href=["'](?:https?:\/\/anime1\.cc)?\/(\d+)-(\d+)-(\d+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  var m;
  while ((m = re.exec(html)) !== null) {
    if (Number(m[1]) !== id) continue;
    var key = m[2] + "-" + m[3];
    var text = stripTags(m[4]);
    var item = map[key];
    if (!item) {
      item = {
        season: toInt(m[2], 1),
        ep: toInt(m[3], 0),
        path: "/" + m[1] + "-" + m[2] + "-" + m[3],
        label: ""
      };
      map[key] = item;
      arr.push(item);
    }
    var epMatch = text.match(/第\s*([0-9]+)\s*[集話话]/);
    if (epMatch && !item.label) item.label = "第 " + toInt(epMatch[1]) + " 集";
  }
}
function finalizeEpisodes(arr) {
  if (!arr.length) return [];
  var seasons = Object.create(null);
  var seasonCount = 0;
  var maxEp = 0;
  arr.forEach(function (it) {
    if (!seasons[it.season]) {
      seasons[it.season] = 1;
      seasonCount++;
    }
    if (it.ep > maxEp) maxEp = it.ep;
  });
  var multiSeason = seasonCount > 1;
  var out = arr.map(function (it) {
    var ep = it.ep;
    var label = it.label;
    if (ep === 0) {
      ep = arr.length === 1 ? 1 : maxEp + 1;
      label = "全集";
    }
    var epNum = multiSeason ? 100 * it.season + ep : ep;
    var title = label || "第 " + ep + " 集";
    if (multiSeason) title = "第 " + it.season + " 季 " + title;
    return {
      ep_num: epNum,
      title: title,
      path: it.path
    };
  });
  out.sort(function (a, b) {
    return a.ep_num - b.ep_num;
  });
  return out;
}
function parseDetailPages(html, id) {
  var re = new RegExp("href=[\"'](?:https?:\\/\\/anime1\\.cc)?\\/" + id + "\\/(\\d+)\\/?[\"']", "gi");
  var maxPage = 1;
  var m;
  while ((m = re.exec(html)) !== null) {
    var p = toInt(m[1], 1);
    if (p > maxPage && p <= 20) maxPage = p;
  }
  return maxPage;
}
function seriesTitle(html) {
  var m = String(html || "").match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return (m ? stripTags(m[1]) : "").replace(/\s*[-–—|]\s*Anime1\.cc.*$/i, "").trim();
}
function cacheSeries(id, value) {
  if (SERIES_CACHE_COUNT > 100) {
    SERIES_CACHE = Object.create(null);
    SERIES_CACHE_COUNT = 0;
  }
  if (!SERIES_CACHE[id]) SERIES_CACHE_COUNT++;
  SERIES_CACHE[id] = value;
}
function fetchSeriesAsync(id) {
  if (!Number.isSafeInteger(id) || id <= 0) return Promise.reject(makeUserError("無效影片編號"));
  if (SERIES_CACHE[id]) return Promise.resolve(SERIES_CACHE[id]);
  return fetchHtmlAsync(BASE + "/" + id + "/").catch(function (err) {
    if (/HTTP 404/.test(String(err && err.message))) throw makeUserError("未找到該影片");
    throw err;
  }).then(function (firstHtml) {
    var map = Object.create(null);
    var rawEps = [];
    parseEpisodesFromHtml(firstHtml, id, map, rawEps);
    var maxPage = parseDetailPages(firstHtml, id);
    if (maxPage <= 1) {
      var eps = finalizeEpisodes(rawEps);
      if (!eps.length) throw makeUserError("未找到該影片");
      var out = {
        html: firstHtml,
        eps: eps
      };
      cacheSeries(id, out);
      return out;
    }
    var pagePromises = [];
    for (var p = 2; p <= maxPage; p++) {
      pagePromises.push(fetchHtmlAsync(BASE + "/" + id + "/" + p).catch(function () {
        return "";
      }));
    }
    return Promise.all(pagePromises).then(function (htmls) {
      htmls.forEach(function (h) {
        if (h) parseEpisodesFromHtml(h, id, map, rawEps);
      });
      var eps = finalizeEpisodes(rawEps);
      if (!eps.length) throw makeUserError("未找到該影片");
      var out = {
        html: firstHtml,
        eps: eps
      };
      cacheSeries(id, out);
      return out;
    });
  });
}
function extractPlayUrl(html) {
  var decoded = decodeEntities(html).replace(/\\\//g, "/");
  var playerMatch = decoded.match(/_player\?url=([^&"'\s<>]+)/i);
  if (playerMatch) {
    var u = playerMatch[1];
    try {
      u = decodeURIComponent(u);
    } catch (e) {}
    u = absUrl(u);
    if (/^https:\/\//i.test(u)) return u;
  }
  var direct = decoded.match(/https?:\/\/[^"'\\\s<>]+\.(?:m3u8|mp4)(?:\?[^"'\\\s<>]*)?/i);
  return direct ? absUrl(direct[0]) : "";
}
function scoreStreamEntry(entry) {
  var isMp4 = entry.streamType === "mp4" ? 500 : 0;
  var latencyPenalty = Math.min(Math.max(0, entry.latencyMs || 0), 5000) / 10;
  return 10000 + isMp4 - latencyPenalty - entry.origIdx * 20;
}
module.exports = {
  init: function () {
    return {
      ok: true
    };
  },
  categories: function () {
    return {
      items: ALL_CATEGORIES.slice()
    };
  },
  home: function (input) {
    var args = pageArgs(input);
    return loadListAsync().then(function (list) {
      var page = pageOf(sortList(list, "updated"), args.page, args.size);
      return enrichPageCoversAsync(page.items, buildYearMap(list)).then(function () {
        return page;
      });
    });
  },
  search: function (input) {
    var q = String(input && (input.keyword || input.q) || "").trim();
    var args = pageArgs(input);
    if (!q) return {
      keyword: "",
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: args.size,
        total: 0
      }
    };
    var tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
    return loadListAsync().then(function (list) {
      var filtered = list.filter(function (it) {
        var hay = (it.title + " " + it.aliases).toLowerCase();
        for (var i = 0; i < tokens.length; i++) {
          if (hay.indexOf(tokens[i]) === -1) return false;
        }
        return true;
      });
      var page = pageOf(filtered, args.page, args.size);
      return enrichPageCoversAsync(page.items, buildYearMap(list)).then(function () {
        return {
          keyword: q,
          items: page.items,
          pagination: page.pagination
        };
      });
    });
  },
  category: function (input) {
    var cate = String(input && input.cate || "all").trim() || "all";
    var sort = String(input && input.sort || "").trim();
    var args = pageArgs(input);
    return loadListAsync().then(function (list) {
      var yearMap = buildYearMap(list);
      if (cate === "hot") {
        var hot = hotCards(list);
        var total = hot.length;
        var pages = total > 0 ? Math.ceil(total / args.size) : 0;
        var items = pages > 0 && args.page <= pages ? hot.slice((args.page - 1) * args.size, args.page * args.size) : [];
        return enrichPageCoversAsync(items, yearMap).then(function () {
          return {
            items: items,
            pagination: {
              page: args.page,
              pages: pages,
              size: args.size,
              total: total
            }
          };
        });
      }
      var page = pageOf(sortList(filterByChannel(list, cate, sort), cate === "src" ? "updated" : sort), args.page, args.size);
      return enrichPageCoversAsync(page.items, yearMap).then(function () {
        return page;
      });
    });
  },
  detail: function (input) {
    var id = Number(input && input.id);
    if (!Number.isSafeInteger(id) || id <= 0) throw makeUserError("無效影片編號");
    return resolveGroupForIdAsync(id).then(function (group) {
      var sources = (group.sources && group.sources.length ? group.sources : [{
        id: id,
        src: ""
      }]).slice(0, MAX_GROUP_SOURCES);
      return Promise.all(sources.map(function (s) {
        return fetchSeriesAsync(s.id).then(function (res) {
          return {
            src: s.src,
            srcId: s.id,
            res: res
          };
        }).catch(function () {
          return null;
        });
      })).then(function (results) {
        var okList = [];
        for (var i = 0; i < results.length; i++) {
          if (results[i]) okList.push(results[i]);
        }
        if (!okList.length) throw makeUserError("未找到該影片");
        var primary = okList[0];
        var html = primary.res.html;
        var text = stripTags(html.replace(/<title[\s\S]*?<\/title>/i, ""));
        var yearMatch = text.match(/年份\s*[:：]\s*(\d{4})/);
        var year = yearMatch ? toInt(yearMatch[1], 0) : group.year || 0;
        var origMatch = text.match(/原始名字\s*[:：]\s*(.*?)(?:\s+其他名字\s*[:：]|\s+簡介\s*[:：]|\s+全部劇集|$)/);
        var aliasMatch = text.match(/其他名字\s*[:：]\s*(.*?)(?:\s+簡介\s*[:：]|\s+全部劇集|$)/);
        var descMatch = text.match(/簡介\s*[:：]\s*(.*?)(?:\s+全部劇集|$)/);
        var orig = origMatch ? origMatch[1].trim() : "";
        if (/^其他名字|^簡介|^無/.test(orig)) orig = "";
        var alias = aliasMatch ? aliasMatch[1].trim() : "";
        if (/^簡介|^原始名字|^無/.test(alias)) alias = "";
        var desc = descMatch ? descMatch[1].trim() : "";
        if (/^\.{2,}$|^…+$/.test(desc)) desc = "";
        var epMap = Object.create(null);
        var mergedEps = [];
        for (var k = 0; k < okList.length; k++) {
          var srcEps = okList[k].res.eps;
          for (var e = 0; e < srcEps.length; e++) {
            var epObj = srcEps[e];
            if (!epMap[epObj.ep_num]) {
              epMap[epObj.ep_num] = {
                ep_num: epObj.ep_num,
                title: epObj.title,
                duration: 0,
                status: 1
              };
              mergedEps.push(epMap[epObj.ep_num]);
            }
          }
        }
        mergedEps.sort(function (a, b) {
          return a.ep_num - b.ep_num;
        });
        var title = group.title || seriesTitle(html) || String(id);
        var srcNames = [];
        for (var sn = 0; sn < okList.length; sn++) {
          if (okList[sn].src) srcNames.push(okList[sn].src);
        }
        var lineHint = srcNames.length > 1 ? "可用來源：" + srcNames.join(" / ") : "";
        var fullDesc = [orig ? "原名：" + orig : "", alias ? "別名：" + alias : "", lineHint, desc].filter(Boolean).join("\n");
        var finished = /完結|完结/.test(text) || /完結|完结/.test(group.status || "");
        var tags = [];
        if (yearMatch) tags.push(yearMatch[1]);else if (group.year) tags.push(String(group.year));
        if (okList.length > 1) tags.push("多線路 " + okList.length);
        var coverId = group.id || id;
        delete MISS_CACHE[coverId];
        delete MISS_CACHE[id];
        return fetchFastCoverAsync(coverId, [orig, title, alias], year, false).then(function (cover) {
          return {
            id: id,
            title: title,
            description: fullDesc,
            cover: cover || readGroupCachedCover(group),
            tags: tags,
            score: 0,
            episode_count: mergedEps.length,
            total_episodes: mergedEps.length,
            episodes: mergedEps,
            counts: {
              like: 0,
              collect: 0,
              comment: 0,
              hot: 0
            },
            author: {
              id: 1,
              name: "Anime1.cc",
              avatar: ""
            },
            duration: 0,
            is_finished: finished,
            is_original: 0
          };
        });
      });
    });
  },
  playback: function (input) {
    var id = Number(input && input.id);
    var ep = toInt(input && input.ep, 0);
    if (!Number.isSafeInteger(id) || id <= 0) throw makeUserError("無效影片編號");
    if (ep <= 0) throw makeUserError("無效集數（ep=" + ep + "）");
    return resolveGroupForIdAsync(id).then(function (group) {
      var sources = (group.sources && group.sources.length ? group.sources : [{
        id: id,
        src: ""
      }]).slice(0, MAX_GROUP_SOURCES);
      return Promise.all(sources.map(function (s, idx) {
        return fetchSeriesAsync(s.id).then(function (res) {
          var target = null;
          for (var i = 0; i < res.eps.length; i++) {
            if (res.eps[i].ep_num === ep) {
              target = res.eps[i];
              break;
            }
          }
          if (!target) return null;
          var startedAt = Date.now();
          return fetchHtmlAsync(BASE + target.path).then(function (html) {
            var playUrl = extractPlayUrl(html);
            if (!/^https:\/\//i.test(playUrl)) return null;
            return {
              src: s.src || "",
              srcId: s.id,
              title: target.title,
              playUrl: playUrl,
              streamType: /\.mp4(?:\?|$)/i.test(playUrl) ? "mp4" : "m3u8",
              latencyMs: Math.max(0, Date.now() - startedAt),
              origIdx: idx
            };
          }).catch(function () {
            return null;
          });
        }).catch(function () {
          return null;
        });
      })).then(function (results) {
        var resolved = [];
        for (var i = 0; i < results.length; i++) {
          if (results[i]) resolved.push(results[i]);
        }
        if (!resolved.length) throw makeUserError("找不到第 " + ep + " 集或未取得可用的播放地址");
        resolved.sort(function (a, b) {
          var diff = scoreStreamEntry(b) - scoreStreamEntry(a);
          return diff !== 0 ? diff : a.origIdx - b.origIdx;
        });
        var deduped = [];
        var seenUrls = Object.create(null);
        for (var d = 0; d < resolved.length; d++) {
          if (seenUrls[resolved[d].playUrl]) continue;
          seenUrls[resolved[d].playUrl] = true;
          deduped.push(resolved[d]);
        }
        var qualities = [];
        var seenIds = Object.create(null);
        var labelCounts = Object.create(null);
        for (var j = 0; j < deduped.length && qualities.length < 12; j++) {
          var entry = deduped[j];
          var baseLabel = entry.src ? "來源 " + entry.src : "線路 " + (j + 1);
          labelCounts[baseLabel] = (labelCounts[baseLabel] || 0) + 1;
          var finalLabel = labelCounts[baseLabel] > 1 ? baseLabel + " " + labelCounts[baseLabel] : baseLabel;
          var qId = "src-" + (entry.src || entry.srcId || j + 1);
          if (seenIds[qId]) qId = qId + "-" + (j + 1);
          seenIds[qId] = true;
          var qItem = {
            id: qId,
            label: finalLabel,
            url: entry.playUrl
          };
          if (j === 0) {
            qItem["default"] = true;
            if (deduped.length >= 2) {
              qItem.badge = "優選";
            }
          } else {
            qItem.badge = entry.streamType === "mp4" ? "MP4" : "HLS";
          }
          qualities.push(qItem);
        }
        var bestUrl = deduped[0].playUrl;
        var out = {
          id: id,
          ep: ep,
          title: deduped[0].title,
          duration: 0,
          video_url: bestUrl,
          streams: {
            main: bestUrl
          },
          headers: {
            Referer: BASE + "/",
            "User-Agent": UA
          }
        };
        if (qualities.length >= 2) {
          out.qualities = qualities;
        }
        return out;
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