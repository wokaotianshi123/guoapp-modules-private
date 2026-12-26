(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "aigodj";
var __hgInfo = {
  "name": "爱果短剧",
  "origins": [
    "https://aigo.me"
  ],
  "mediaOrigins": [
    "https://bucket.usemarkt.xyz",
    "https://worker.aigo.me"
  ],
  "publishOrigins": [],
  "baseUrl": "https://aigo.me",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "direct"
};
var __hgChannels = [
  {
    "id": "huangguo",
    "label": "黄果短剧"
  },
  {
    "id": "aigo-original",
    "label": "爱果原创"
  },
  {
    "id": "mogai",
    "label": "魔改短剧"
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

const DEFAULT_BASE = "https://aigo.me",
  UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148",
  ID_SHARDS = 16,
  MAX_SHARD_BYTES = 28e3,
  MAX_COMMENT_MAP_ENTRIES = 120,
  MAX_PAGE_SIZE = 50,
  EMAIL_RE = /^[^\s@]{1,64}@(?!\.)[^\s@]*\.[^\s@]*[^\s@.]$/,
  INVITE_RE = /^[2-9A-HJ-NP-Z]{8}$/,
  CHANNELS = {
    huangguo: "黄果短剧",
    "aigo-original": "爱果原创",
    mogai: "魔改短剧"
  },
  PLAYBACK_ERRORS = {
    PLAYBACK_ACCESS_DENIED: "暂无此集的播放权限",
    PLAYBACK_NOT_OWNED_CONTENT: "暂无此集的播放权限",
    PLAYBACK_NOT_FOUND: "该分集不存在或已下架",
    PLAYBACK_NO_CURRENT_ASSET: "该集暂不可播放",
    PLAYBACK_ASSET_NOT_READY: "该集正在转码处理中，请稍后再试",
    PLAYBACK_RATE_LIMITED: "播放请求过于频繁，请稍后再试"
  };
function appError(e) {
  const t = new Error(String(e || "操作失败"));
  return t.code = "APP_ERROR", t;
}
function authExpiredError(e) {
  return new Error(`HTTP 401: ${String(e || "登录状态已失效，请重新登录")}`);
}
function cleanUpstreamMsg(e) {
  if (!e || "object" != typeof e) return "";
  const t = e.error || e.message || e.msg || "";
  return String(t).replace(/^输入信息无效:\s*/, "").trim();
}
function baseUrlOf(host) {
  return ((host && host.info && host.info.baseUrl ? String(host.info.baseUrl).trim() : "") || DEFAULT_BASE).replace(/\/+$/, "");
}
function clampInt(e, t, r, o) {
  const i = Math.floor(Number(e));
  return Number.isFinite(i) ? Math.min(o, Math.max(r, i)) : t;
}
function encodeQuery(e) {
  const t = [],
    r = Object.keys(e || {});
  for (let o = 0; o < r.length; o += 1) {
    const i = r[o],
      n = e[i];
    null != n && "" !== n && t.push(`${i}=${encodeURIComponent(String(n))}`);
  }
  return t.join("&");
}
function hasCookies(e) {
  if (!e || "object" != typeof e) return !1;
  const t = Object.keys(e);
  for (let r = 0; r < t.length; r += 1) if (e[t[r]]) return !0;
  return !1;
}
function cloneCookies(e) {
  const t = {};
  if (!e || "object" != typeof e) return t;
  const r = Object.keys(e);
  for (let o = 0; o < r.length; o += 1) {
    const i = r[o],
      n = e[i];
    i && "string" == typeof n && "" !== n && (t[i] = n);
  }
  return t;
}
function mergeCookiesFromResponse(e, t) {
  if (!t) return e;
  const r = t.cookies;
  let o = !1;
  if (r && "object" == typeof r) {
    const t = Object.keys(r);
    for (let i = 0; i < t.length; i += 1) {
      const n = String(t[i] || "").trim();
      if (!n) continue;
      o = !0;
      const s = r[t[i]];
      "" === s || null == s ? delete e[n] : e[n] = String(s);
    }
  }
  if (!o && "string" == typeof t.cookieHeader && t.cookieHeader.trim()) {
    const r = t.cookieHeader.split(";");
    for (let t = 0; t < r.length; t += 1) {
      const o = r[t].trim(),
        i = o.indexOf("=");
      if (i <= 0) continue;
      const n = o.slice(0, i).trim(),
        s = o.slice(i + 1).trim();
      n && s && (e[n] = s);
    }
  }
  return e;
}
function rawFetchJson(e, host, t) {
  const r = t || {},
    o = baseUrlOf(host),
    i = {
      Accept: "application/json",
      Referer: r.referer || `${o}/`,
      "User-Agent": UA
    };
  if (r.origin && (i.Origin = r.origin), r.headers) {
    const e = Object.keys(r.headers);
    for (let t = 0; t < e.length; t += 1) i[e[t]] = r.headers[e[t]];
  }
  const n = {
    url: o + e,
    method: r.method || "GET",
    headers: i,
    timeoutMs: r.timeoutMs || 1e4
  };
  void 0 !== r.body && (n.body = r.body), hasCookies(r.cookies) && (n.cookies = cloneCookies(r.cookies));
  const s = host.fetch(n),
    a = s && Number(s.status) || 0,
    c = String(s && s.text || "");
  let d = null;
  if (c) try {
    d = JSON.parse(c);
  } catch (e) {
    d = null;
  }
  return {
    ok: Boolean(s && s.ok),
    status: a,
    headers: s && s.headers || {},
    cookies: s && s.cookies || {},
    cookieHeader: s && s.cookieHeader || "",
    text: c,
    body: d
  };
}
function requestJson(e, host, t) {
  const r = rawFetchJson(e, host, t);
  if (!r.ok) {
    const t = cleanUpstreamMsg(r.body);
    if (401 === r.status) throw authExpiredError(t || "登录状态已失效，请重新登录");
    throw new Error(t || `请求失败（${r.status}）：${e}`);
  }
  if (null === r.body) {
    if (!r.text.trim()) return {};
    throw new Error("接口返回内容异常");
  }
  if (r.body && ("CATALOG_INVALID_REQUEST" === r.body.code || r.body.error && 1 !== r.body.status && !r.body.data)) throw appError(cleanUpstreamMsg(r.body) || "接口参数无效");
  return r.body;
}
function randomUuid(host) {
  let e = "";
  if (host && host.crypto && "function" == typeof host.crypto.randomBytes) try {
    const t = host.crypto.randomBytes(16);
    t && "string" == typeof t.hex && t.hex.length >= 32 && (e = t.hex.slice(0, 32).toLowerCase());
  } catch (e) {}
  if (e.length < 32) {
    e = "";
    for (let t = 0; t < 32; t += 1) e += Math.floor(16 * Math.random()).toString(16);
  }
  const t = e.split("");
  t[12] = "4", t[16] = (3 & parseInt(t[16], 16) | 8).toString(16);
  const r = t.join("");
  return `${r.slice(0, 8)}-${r.slice(8, 12)}-${r.slice(12, 16)}-${r.slice(16, 20)}-${r.slice(20, 32)}`;
}
function numForItemId(e) {
  const t = String(e || "").replace(/^admin-(drama|episode)-/i, "").replace(/-/g, ""),
    r = /^[0-9a-f]{13}$/i.test(t.slice(0, 13)) ? t.slice(0, 13) : "",
    o = r ? parseInt(r, 16) : 0;
  return Number.isFinite(o) && o > 0 ? o : 1;
}
function shardKey(e) {
  return "idmap" + e % 16;
}
function readShard(e, host) {
  const t = host.storage.get(shardKey(e));
  if (!t) return {};
  try {
    const e = JSON.parse(t);
    return e && "object" == typeof e && !Array.isArray(e) ? e : {};
  } catch (e) {
    return {};
  }
}
function writeShard(e, t, host) {
  let r = JSON.stringify(t);
  if (r.length > 28e3) {
    const e = Object.keys(t),
      o = {};
    for (let r = Math.max(0, e.length - Math.floor(.75 * e.length)); r < e.length; r += 1) o[e[r]] = t[e[r]];
    r = JSON.stringify(o);
  }
  if (r.length <= 31500) try {
    host.storage.set(e, r);
  } catch (e) {}
}
function remember(e, host) {
  if (!Array.isArray(e) || !e.length) return;
  const t = {};
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r],
      i = o && o.id ? String(o.id) : "";
    if (!i) continue;
    const n = numForItemId(i),
      s = shardKey(n);
    t[s] || (t[s] = readShard(n, host)), t[s][String(n)] = i;
  }
  const r = Object.keys(t);
  for (let e = 0; e < r.length; e += 1) writeShard(r[e], t[r[e]], host);
}
function readCommentMap(host) {
  const e = host.storage.get("cmap");
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return t && "object" == typeof t && !Array.isArray(t) ? t : {};
  } catch (e) {
    return {};
  }
}
function rememberComments(e, host) {
  if (!Array.isArray(e) || !e.length) return;
  const t = readCommentMap(host);
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    if (!o || !o.id) continue;
    const i = numForItemId(o.id);
    t[String(i)] = String(o.id);
  }
  const r = Object.keys(t);
  if (r.length > 120) {
    const o = {};
    for (let e = r.length - 120; e < r.length; e += 1) o[r[e]] = t[r[e]];
    try {
      host.storage.set("cmap", JSON.stringify(o));
    } catch (e) {}
    return;
  }
  try {
    host.storage.set("cmap", JSON.stringify(t));
  } catch (e) {}
}
function tokenOf(host) {
  const e = host && host.auth && host.auth.token;
  return e ? String(e) : "";
}
function parseSession(host) {
  const e = tokenOf(host);
  if (!e) return null;
  try {
    const t = JSON.parse(e);
    if (t && 1 === t.v && t.cookies && "object" == typeof t.cookies) {
      const e = cloneCookies(t.cookies);
      if (hasCookies(e)) return {
        v: 1,
        viewerId: String(t.viewerId || ""),
        cookies: e,
        legacy: !1
      };
    }
  } catch (e) {}
  return {
    legacy: !0,
    raw: e
  };
}
function parseValidSession(host) {
  const e = parseSession(host);
  return e && !e.legacy ? e : null;
}
function requireSession(host) {
  const e = parseSession(host);
  if (!e) throw authExpiredError("请先登录爱果短剧账号");
  if (e.legacy) throw authExpiredError("登录方式已升级，请重新登录");
  return e;
}
function readPbSessions(host) {
  const e = host.storage.get("pbs");
  if (!e) return {};
  try {
    const t = JSON.parse(e);
    return t && "object" == typeof t && !Array.isArray(t) ? t : {};
  } catch (e) {
    return {};
  }
}
function savePbSession(e, t, r, host) {
  if (!r) return;
  const o = readPbSessions(host);
  o[`${e}:${t}`] = {
    sid: String(r),
    seq: 0
  };
  const i = Object.keys(o);
  if (i.length > 20) {
    const t = {};
    for (let e = i.length - 20; e < i.length; e += 1) t[i[e]] = o[i[e]];
    try {
      host.storage.set("pbs", JSON.stringify(t));
    } catch (e) {}
    return;
  }
  try {
    host.storage.set("pbs", JSON.stringify(o));
  } catch (e) {}
}
function clearPbSessions(host) {
  try {
    host && host.storage && null !== host.storage.get("pbs") && host.storage.set("pbs", null);
  } catch (e) {}
}
function clearLegacyProfile(host) {
  try {
    host && host.storage && null !== host.storage.get("account_profile") && host.storage.set("account_profile", null);
  } catch (e) {}
}
function resolveItemId(e, host) {
  const t = String(e),
    r = readShard(e, host)[t];
  if (r) return r;
  const o = parseValidSession(host);
  if (o) {
    const r = ["/api/ui/favorites?page=1&pageSize=50", "/api/ui/watch-history?page=1&pageSize=50"];
    for (let i = 0; i < r.length; i += 1) try {
      const n = rawFetchJson(r[i], host, {
        cookies: o.cookies,
        timeoutMs: 5e3
      });
      if (n.ok && n.body && Array.isArray(n.body.data)) {
        remember(n.body.data, host);
        const r = readShard(e, host)[t];
        if (r) return r;
      }
    } catch (e) {}
  }
  const i = ["heat", "updated"];
  for (let r = 0; r < i.length; r += 1) {
    let o = 1;
    for (let n = 1; n <= o && n <= 5; n += 1) {
      const s = requestJson(`/api/ui/catalog/dramas?${encodeQuery({
        page: n,
        pageSize: 50,
        sort: i[r]
      })}`, host);
      remember(Array.isArray(s.data) ? s.data : [], host), o = Number(s.totalPages) || 1;
      const a = readShard(e, host)[t];
      if (a) return a;
    }
  }
  throw appError("找不到对应影片，请从列表重新打开");
}
function isFinished(e) {
  return "completed" === String(e && e.releaseStatus || "").toLowerCase();
}
function coverFallbacksOf(e) {
  const t = String(e && e.coverUrl || ""),
    r = String(e && e.coverThumbUrl || "");
  return r && r !== t ? [r] : [];
}
function tagNamesOf(e) {
  if (!e || !Array.isArray(e.tags)) return [];
  const t = [];
  for (let r = 0; r < e.tags.length; r += 1) {
    const o = String(e.tags[r] && e.tags[r].name || "").trim();
    o && t.push(o);
  }
  return t;
}
function toCard(e) {
  const t = Number(e.publishedEpisodeCount || e.latestEpisodeNumber || e.episodeCount) || 0,
    r = Number(e.episodeCount) || t;
  return {
    id: numForItemId(e.id),
    title: String(e.title || ""),
    cover: String(e.coverUrl || ""),
    cover_fallbacks: coverFallbacksOf(e),
    description: String(e.description || ""),
    tags: tagNamesOf(e),
    score: Number(e.averageRating) || 0,
    episode_count: t,
    total_episodes: r,
    duration: "",
    hot: Number(e.heat || e.playCount) || 0,
    like_count: Number(e.likeCount) || 0,
    collect_count: Number(e.favoriteCount) || 0,
    comment_count: Number(e.commentCount) || 0,
    is_finished: isFinished(e),
    is_original: e.isOfficial ? 1 : 0,
    created_at: String(e.updatedAt || "")
  };
}
function toPagination(e, t) {
  const r = Math.max(0, Number(e && e.total) || 0),
    o = Math.max(1, Number(e && e.pageSize || t) || 20),
    i = Math.max(1, Number(e && e.page) || 1),
    n = Number(e && e.totalPages);
  return {
    page: i,
    pages: Number.isFinite(n) && n >= 0 ? n : Math.ceil(r / o),
    size: o,
    total: r
  };
}
function listDramas(e, host) {
  const t = Math.min(50, clampInt(e.size, 20, 1, 50)),
    r = requestJson(`/api/ui/catalog/dramas?${encodeQuery({
      page: e.page,
      pageSize: t,
      sort: e.sort,
      category: e.category,
      tagId: e.tagId,
      q: e.q
    })}`, host),
    o = Array.isArray(r.data) ? r.data : [];
  return remember(o, host), {
    items: o.map(toCard),
    pagination: toPagination(r, t)
  };
}
function normalizeSort(e, t) {
  const r = String(e || "").trim();
  return "latest" === r || "uploaded" === r ? "uploaded" : "hot" === r || "heat" === r ? "heat" : "updated" === r ? "updated" : t;
}
function fetchEpisodes(e, host, t) {
  const r = t && hasCookies(t.cookies) ? {
      cookies: t.cookies
    } : void 0,
    o = requestJson(`/api/ui/catalog/dramas/${encodeURIComponent(e)}/episodes`, host, r);
  return (Array.isArray(o.data) ? o.data : []).filter(e => e && e.id).sort((e, t) => (Number(e.episodeNumber) || 0) - (Number(t.episodeNumber) || 0));
}
function episodeNumOf(e, t) {
  const r = Math.floor(Number(e && e.episodeNumber));
  return Number.isFinite(r) && r > 0 ? r : t + 1;
}
function formatEpisodeTitle(e, t) {
  const r = String(e || "").trim();
  return !r || /^\d+$/.test(r) ? `第${t}集` : /^第\s*\d+\s*集/.test(r) ? r : `第${t}集 ${r}`;
}
function findEpisode(e, t) {
  for (let r = 0; r < e.length; r += 1) {
    const o = Math.floor(Number(e[r].episodeNumber));
    if (Number.isFinite(o) && o === t) return e[r];
  }
  return e[t - 1] || null;
}
function resolveTagId(e, host) {
  const t = String(e || "").trim();
  if (!t) return "";
  const r = requestJson("/api/ui/catalog/tags", host),
    o = Array.isArray(r.data) ? r.data : [];
  for (let e = 0; e < o.length; e += 1) {
    const r = String(o[e] && o[e].id || ""),
      i = String(o[e] && o[e].name || "").trim();
    if (r === t || i === t) return r;
  }
  return /^[0-9a-f-]{16,}$/i.test(t) ? t : "";
}
function numericUserId(e) {
  const t = String(e || "aigodj");
  let r = 7;
  for (let e = 0; e < t.length; e += 1) r = (31 * r + t.charCodeAt(e)) % 2147483647;
  return r > 0 ? r : 1;
}
function buildUser(e, t, r) {
  const o = e && (e.account || e.user) || e || {},
    i = String(o.email || e && e.email || t || "").trim(),
    n = String(o.username || i || "").trim(),
    s = String(o.nickname || o.name || o.username || (i ? i.split("@")[0] : "爱果用户")).trim() || "爱果用户";
  return {
    id: numericUserId(o.id || e && e.id || r || i || s),
    username: n || i || s,
    nickname: s,
    avatar: String(o.avatarUrl || o.avatar || ""),
    avatar_color: "#d9a94f",
    sign: String(o.sign || ""),
    desc: String(o.desc || ""),
    user_type: o.isVip ? "VIP" : "",
    counts: {
      points: Number(o.points || o.balance || 0) || 0
    }
  };
}
function formatIsoToCst(e) {
  const t = String(e || "").trim();
  if (!t) return "";
  const r = Date.parse(t);
  if (!Number.isFinite(r)) return t.slice(0, 16).replace("T", " ");
  const o = new Date(r + 288e5),
    i = e => e < 10 ? "0" + e : String(e);
  return `${o.getUTCFullYear()}-${i(o.getUTCMonth() + 1)}-${i(o.getUTCDate())} ${i(o.getUTCHours())}:${i(o.getUTCMinutes())}`;
}
function formatHeatText(e) {
  const t = Number(e) || 0;
  return t >= 1e8 ? `${(t / 1e8).toFixed(1)}亿` : t >= 1e4 ? `${(t / 1e4).toFixed(1)}万` : String(Math.max(0, Math.round(t)));
}
function bootstrapViewer(host, e) {
  const t = rawFetchJson("/api/ui/viewer", host, {
    method: "GET",
    cookies: e
  });
  if (mergeCookiesFromResponse(e, t), t.body && "account_banned" === t.body.code) throw appError(cleanUpstreamMsg(t.body) || "当前账号已被封禁");
  if (t.ok && t.body && t.body.ready && t.body.id) return t.body;
  const r = rawFetchJson("/api/ui/viewer?confirm=1", host, {
    method: "GET",
    cookies: e
  });
  if (mergeCookiesFromResponse(e, r), r.body && "account_banned" === r.body.code) throw appError(cleanUpstreamMsg(r.body) || "当前账号已被封禁");
  if (!(r.ok && r.body && r.body.ready && r.body.id)) throw appError(cleanUpstreamMsg(r.body) || "无法初始化站点会话，请稍后重试");
  return r.body;
}
function verifyAuthenticatedViewer(host, e) {
  let t = rawFetchJson("/api/ui/viewer", host, {
    method: "GET",
    cookies: e
  });
  return mergeCookiesFromResponse(e, t), t.ok && t.body && !1 === t.body.ready && (t = rawFetchJson("/api/ui/viewer?confirm=1", host, {
    method: "GET",
    cookies: e
  }), mergeCookiesFromResponse(e, t)), t;
}
function applyInteractionCounts(e, t) {
  e && t && (e.counts || (e.counts = {}), "number" == typeof t._collectCount && (e.counts.collect = t._collectCount), "number" == typeof t._likeCount && (e.counts.like = t._likeCount));
}
function stripInteractionMeta(e) {
  if (!e) return null;
  const t = {};
  return Array.isArray(e.favorite_video_ids) && (t.favorite_video_ids = e.favorite_video_ids), Array.isArray(e.like_video_episodes) && (t.like_video_episodes = e.like_video_episodes), Array.isArray(e.like_video_ids) && (t.like_video_ids = e.like_video_ids), Object.keys(t).length ? t : null;
}
function loadInteractions(host, e, t) {
  if (!hasCookies(e)) return null;
  const r = {},
    o = t ? {
      "X-Juku-Viewer": String(t)
    } : void 0;
  let i = !1;
  try {
    const t = [],
      n = {},
      s = [];
    let a = 1,
      c = !0,
      d = null;
    for (let r = 1; r <= a && r <= 4; r += 1) {
      const i = rawFetchJson(`/api/ui/favorites?${encodeQuery({
        page: r,
        pageSize: 50
      })}`, host, {
        cookies: e,
        headers: o,
        timeoutMs: 1e4
      });
      if (401 === i.status) throw authExpiredError(cleanUpstreamMsg(i.body) || "登录状态已失效，请重新登录");
      if (!i.ok || !i.body || !Array.isArray(i.body.data)) {
        c = !1;
        break;
      }
      const u = Number(i.body.total);
      Number.isFinite(u) && u >= 0 && (d = u);
      const l = i.body.data;
      for (let e = 0; e < l.length; e += 1) {
        const r = l[e];
        if (!r || !r.id) continue;
        s.push(r);
        const o = numForItemId(r.id);
        n[o] || (n[o] = !0, t.push(o));
      }
      a = Number(i.body.totalPages) || 1;
    }
    c && (remember(s, host), r.favorite_video_ids = t, r._collectCount = null !== d && d >= t.length ? d : t.length, i = !0);
  } catch (e) {
    if (e && /^HTTP 401\b/.test(String(e.message || ""))) throw e;
  }
  try {
    const t = [],
      n = [],
      s = {},
      a = {},
      c = [];
    let d = 1,
      u = !0,
      l = null;
    for (let r = 1; r <= d && r <= 4; r += 1) {
      const i = rawFetchJson(`/api/ui/likes?${encodeQuery({
        page: r,
        pageSize: 50
      })}`, host, {
        cookies: e,
        headers: o,
        timeoutMs: 1e4
      });
      if (401 === i.status) throw authExpiredError(cleanUpstreamMsg(i.body) || "登录状态已失效，请重新登录");
      if (!i.ok || !i.body || !Array.isArray(i.body.data)) {
        u = !1;
        break;
      }
      const p = Number(i.body.total);
      Number.isFinite(p) && p >= 0 && (l = p);
      const m = i.body.data;
      for (let e = 0; e < m.length; e += 1) {
        const r = m[e];
        if (!r) continue;
        const o = r.drama && "object" == typeof r.drama ? r.drama : null,
          i = o && o.id || r.dramaId;
        if (!i) continue;
        c.push(o && o.id ? o : {
          id: i
        });
        const d = numForItemId(i),
          u = clampInt(r.episodeNumber, 1, 1, 1e5),
          l = `${d}:${u}`;
        s[l] || (s[l] = !0, t.push({
          video_id: d,
          ep: u
        })), a[d] || (a[d] = !0, n.push(d));
      }
      d = Number(i.body.totalPages) || 1;
    }
    u && (remember(c, host), r.like_video_episodes = t, r.like_video_ids = n, r._likeCount = null !== l && l >= t.length ? l : t.length, i = !0);
  } catch (e) {
    if (e && /^HTTP 401\b/.test(String(e.message || ""))) throw e;
  }
  return i ? r : null;
}
function finishAuth(host, e, t, r, o) {
  const i = verifyAuthenticatedViewer(host, e);
  if (i.body && "account_banned" === i.body.code) throw appError(cleanUpstreamMsg(i.body) || "账号已被封禁");
  const n = Object.assign({}, t.body || {}, i.ok && i.body || {});
  if (t.body && t.body.account && !n.account && (n.account = t.body.account), !hasCookies(e)) throw appError("未能获取登录会话 Cookie，请更新客户端后重试");
  if (!n.account || !0 === n.accountExpired) throw appError("登录未建立有效会话，请重试");
  const s = String(n.id || r || ""),
    a = JSON.stringify({
      v: 1,
      viewerId: s,
      cookies: e
    });
  clearLegacyProfile(host);
  const c = buildUser(n, o, s),
    d = loadInteractions(host, e, s),
    u = {
      token: a,
      user: c
    };
  applyInteractionCounts(c, d);
  const l = stripInteractionMeta(d);
  return l && (u.interactions = l), u;
}
function authedMutation(e, host, t, r) {
  const o = r || {},
    i = baseUrlOf(host),
    n = Object.assign({}, o.headers || {});
  t.viewerId && !n["X-Juku-Viewer"] && (n["X-Juku-Viewer"] = t.viewerId);
  const s = rawFetchJson(e, host, {
    method: o.method || "POST",
    body: o.body,
    headers: n,
    origin: i,
    referer: o.referer || `${i}/`,
    cookies: t.cookies,
    timeoutMs: o.timeoutMs || 1e4
  });
  if (401 === s.status) throw authExpiredError(cleanUpstreamMsg(s.body) || "登录状态已失效，请重新登录");
  if (!s.ok) {
    const e = cleanUpstreamMsg(s.body);
    if (s.status >= 400 && s.status < 500 && e) throw appError(e);
    throw new Error(e || `请求失败（${s.status}）`);
  }
  return s.body || {};
}
function mapComment(e) {
  const t = e && e.user || {},
    r = String(t.username || t.nickname || "爱果观众").trim() || "爱果观众",
    o = e && e.replyTo && "object" == typeof e.replyTo ? e.replyTo : null,
    i = String(e && e.content || ""),
    n = o && o.username ? `回复 @${o.username}：${i}` : i,
    s = Array.isArray(e && e.replies) ? e.replies : [];
  return {
    id: numForItemId(e && e.id),
    user_id: numericUserId(t.id || r),
    nickname: r,
    avatar: String(t.avatarUrl || t.avatar || ""),
    avatar_color: t.isAuthor ? "#e05a47" : "#d9a94f",
    text: n,
    time: formatIsoToCst(e && e.createdAt),
    created_at: String(e && e.createdAt || ""),
    like_count: Number(e && e.likeCount) || 0,
    liked: Boolean(e && e.liked),
    reply_count: Number(e && e.replyCount) || s.length,
    reply_id: e && e.rootId ? numForItemId(e.rootId) : 0,
    reply_list: s.map(mapComment)
  };
}
module.exports = {
  init: () => ({
    ok: !0
  }),
  home: ({
    page: e = 1,
    size: t = 20
  } = {}, host) => listDramas({
    page: clampInt(e, 1, 1, 1e5),
    size: t,
    sort: "updated"
  }, host),
  category({
    cate: e = "",
    page: t = 1,
    size: r = 20,
    sort: o = "",
    order: i = ""
  } = {}, host) {
    const n = clampInt(t, 1, 1, 1e5),
      s = clampInt(r, 20, 1, 50);
    if ("latest" === e) return listDramas({
      page: n,
      size: s,
      sort: "uploaded"
    }, host);
    if ("hot" === e) return listDramas({
      page: n,
      size: s,
      sort: "heat"
    }, host);
    const a = Object.keys(CHANNELS);
    let c = CHANNELS[e] || "";
    if (!c) for (let t = 0; t < a.length; t += 1) if (CHANNELS[a[t]] === e) {
      c = e;
      break;
    }
    if (!c) throw appError("未知分类");
    return listDramas({
      page: n,
      size: s,
      sort: normalizeSort(i || o, "heat"),
      category: c
    }, host);
  },
  tags(e, host) {
    const t = requestJson("/api/ui/catalog/tags", host),
      r = (Array.isArray(t.data) ? t.data : []).map((e, t) => ({
        id: t + 1,
        name: String(e && e.name || "").trim(),
        slug: String(e && e.id || ""),
        video_count: Number(e && e.dramaCount) || 0,
        hot_score: Number(e && e.heat) || 0
      })).filter(e => e.name && e.slug);
    if (!r.length) throw new Error("标签列表为空");
    return {
      categories: [{
        id: 1,
        name: "题材标签",
        sort: 1,
        tags: r
      }]
    };
  },
  hotTags(e, host) {
    const t = requestJson("/api/ui/catalog/tags", host);
    return {
      items: (Array.isArray(t.data) ? t.data : []).slice().sort((e, t) => (Number(t && (t.heat || t.dramaCount)) || 0) - (Number(e && (e.heat || e.dramaCount)) || 0)).map(e => ({
        name: String(e && e.name || "").trim(),
        slug: String(e && e.id || "").trim()
      })).filter(e => e.name && e.slug).slice(0, 24)
    };
  },
  tagVideos({
    tag: e = "",
    page: t = 1,
    size: r = 20,
    sort: o = ""
  } = {}, host) {
    const i = resolveTagId(e, host);
    if (!i) throw appError("未知标签");
    return listDramas({
      page: clampInt(t, 1, 1, 1e5),
      size: r,
      sort: normalizeSort(o, "heat"),
      tagId: i
    }, host);
  },
  topics(e, host) {
    const t = requestJson("/api/ui/catalog/topics", host),
      r = (Array.isArray(t.data) ? t.data : []).map((e, t) => ({
        id: t + 1,
        title: String(e && e.title || "").trim(),
        slug: String(e && e.slug || "").trim(),
        cover: String(e && e.coverUrl || ""),
        intro: String(e && e.description || ""),
        video_count: Number(e && e.dramaCount) || 0
      })).filter(e => e.slug && e.title);
    if (!r.length) throw new Error("专题列表为空");
    return {
      items: r
    };
  },
  topic({
    slug: e = "",
    page: t = 1,
    size: r = 20
  } = {}, host) {
    const o = String(e || "").trim();
    if (!/^[a-z0-9-]+$/.test(o)) throw appError("专题标识无效");
    const i = requestJson(`/api/ui/catalog/topics/${encodeURIComponent(o)}`, host).data || {},
      n = Array.isArray(i.dramas) ? i.dramas : [];
    remember(n, host);
    const s = clampInt(t, 1, 1, 1e5),
      a = clampInt(r, 20, 1, 50),
      c = (s - 1) * a;
    return {
      topic: {
        id: 1,
        title: String(i.title || o),
        slug: o,
        cover: String(i.coverUrl || ""),
        intro: String(i.description || ""),
        video_count: n.length
      },
      videos: {
        items: n.slice(c, c + a).map(toCard),
        pagination: {
          page: s,
          pages: n.length ? Math.ceil(n.length / a) : 0,
          size: a,
          total: n.length
        }
      }
    };
  },
  search({
    q: e = "",
    page: t = 1,
    size: r = 20
  } = {}, host) {
    const o = String(e || "").trim(),
      i = clampInt(t, 1, 1, 1e5),
      n = clampInt(r, 20, 1, 50);
    if (!o) return {
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: n,
        total: 0
      },
      keyword: ""
    };
    const s = listDramas({
      page: i,
      size: n,
      q: o
    }, host);
    return Object.assign({}, s, {
      keyword: o
    });
  },
  searchHot: (e, host) => ({
    items: listDramas({
      page: 1,
      size: 10,
      sort: "heat"
    }, host).items.map(e => ({
      video_id: Number(e.id) || 0,
      title: String(e.title || ""),
      plays: formatHeatText(e.hot || e.like_count)
    })).filter(e => e.video_id > 0 && e.title)
  }),
  rank({
    kind: e = "hot"
  } = {}, host) {
    const t = "recommend" === e || "potential" === e ? e : "hot",
      r = "recommend" === t ? "推荐" : "potential" === t ? "潜力" : "热播";
    return {
      type: t,
      items: listDramas({
        page: 1,
        size: 50,
        sort: "recommend" === t ? "updated" : "potential" === t ? "uploaded" : "heat"
      }, host).items.filter(e => Number(e.id) > 0).map((e, t) => {
        const o = Number(e.hot) || Number(e.like_count) || 0;
        return {
          rank: t + 1,
          video_id: Number(e.id),
          title: String(e.title || ""),
          cover: String(e.cover || ""),
          cover_fallbacks: Array.isArray(e.cover_fallbacks) ? e.cover_fallbacks : [],
          tags: Array.isArray(e.tags) ? e.tags : [],
          score: Number(e.score) || 0,
          cate_name: r,
          episode_count: Number(e.episode_count || e.total_episodes) || 0,
          is_finished: Boolean(e.is_finished),
          metric_label: "热度",
          metric_value: o,
          metrics: {
            collect: Number(e.collect_count) || 0,
            comment: Number(e.comment_count) || 0,
            like: Number(e.like_count) || 0,
            play: o
          }
        };
      })
    };
  },
  detail({
    id: e
  } = {}, host) {
    const t = Number(e);
    if (!Number.isFinite(t) || t <= 0) throw appError("影片 ID 无效");
    const r = resolveItemId(t, host),
      o = parseValidSession(host),
      i = o ? {
        cookies: o.cookies
      } : void 0,
      n = requestJson(`/api/ui/catalog/dramas/${encodeURIComponent(r)}`, host, i),
      s = fetchEpisodes(r, host, o),
      a = s.map((e, t) => {
        const r = episodeNumOf(e, t);
        return {
          ep_num: r,
          title: formatEpisodeTitle(e.title, r),
          duration: Number(e.duration || e.durationSeconds) || 0,
          status: 1
        };
      });
    let c = 0,
      d = 0;
    for (let e = 0; e < s.length; e += 1) c += Number(s[e].commentCount) || 0, !d && s[e].liked && (d = episodeNumOf(s[e], e));
    const u = String(n.authorName || (n.isOfficial ? "爱果官方" : "")).trim() || "爱果短剧",
      l = {
        id: t,
        title: String(n.title || ""),
        description: String(n.description || ""),
        cover: String(n.coverUrl || ""),
        cover_fallbacks: coverFallbacksOf(n),
        tags: tagNamesOf(n),
        tag_links: [],
        score: Number(n.averageRating) || 0,
        episode_count: a.length,
        total_episodes: Number(n.episodeCount) || a.length,
        episodes: a,
        counts: {
          collect: Number(n.favoriteCount) || 0,
          comment: c,
          hot: Number(n.heat || n.playCount) || 0,
          like: Number(n.likeCount) || 0
        },
        author: {
          id: n.authorId ? numericUserId(n.authorId) : 1,
          name: u,
          avatar: ""
        },
        is_finished: isFinished(n),
        is_original: n.isOfficial ? 1 : 0,
        comment_count: c,
        updated_at: String(n.updatedAt || "")
      };
    return d && (l.interaction = {
      liked: !0,
      liked_ep: d
    }), l;
  },
  playback({
    id: e,
    ep: t
  } = {}, host) {
    const r = Number(e),
      o = Math.floor(Number(t));
    if (!Number.isFinite(r) || r <= 0 || !Number.isFinite(o) || o < 1) throw appError("播放参数无效");
    const i = resolveItemId(r, host),
      n = parseSession(host),
      s = n && !n.legacy ? n : null,
      a = findEpisode(fetchEpisodes(i, host, s), o);
    if (!a) throw appError(`找不到第 ${o} 集`);
    const c = episodeNumOf(a, o - 1),
      d = baseUrlOf(host),
      u = s ? cloneCookies(s.cookies) : {},
      l = e => {
        const t = {
          "Content-Type": "application/json",
          "Idempotency-Key": randomUuid(host)
        };
        return s && s.viewerId && (t["X-Juku-Viewer"] = s.viewerId), e && (t["X-Playback-Guest-Cookie-Retry"] = "1"), rawFetchJson(`/api/ui/episodes/${encodeURIComponent(a.id)}/playback`, host, {
          method: "POST",
          body: "{}",
          headers: t,
          origin: d,
          referer: `${d}/play/${i}?ep=${c}`,
          cookies: u
        });
      };
    let p = l(!1);
    if (mergeCookiesFromResponse(u, p), !p.ok && p.body && "PLAYBACK_GUEST_COOKIE_REQUIRED" === p.body.code && hasCookies(u) && (p = l(!0)), !p.ok) {
      const e = String(p.body && p.body.code || ""),
        t = cleanUpstreamMsg(p.body);
      if (401 === p.status || "PLAYBACK_IDENTITY_REQUIRED" === e) {
        if (s || n && n.legacy) throw authExpiredError("登录状态已失效，请重新登录后观看");
        throw appError(`第 ${c} 集需登录后观看，请先登录爱果短剧账号`);
      }
      if (402 === p.status) throw appError(t || `第 ${c} 集需要积分或会员解锁后观看`);
      if (e && PLAYBACK_ERRORS[e]) throw appError(PLAYBACK_ERRORS[e]);
      if (p.status >= 400 && p.status < 500 && t) throw appError(t);
      throw new Error(t || `获取播放地址失败（${p.status}）`);
    }
    const m = String(p.body && p.body.playUrl || "");
    if (!/^https?:\/\//i.test(m)) throw appError("该集暂无可播放地址");
    const g = String(p.body && (p.body.playbackSessionId || p.body.sessionId || p.body.id) || "").trim();
    s && g && savePbSession(r, c, g, host);
    const f = Number(p.body && (p.body.duration || p.body.durationSeconds) || a.duration || 0) || 0;
    return {
      id: r,
      ep: c,
      title: formatEpisodeTitle(a.title, c),
      duration: f,
      video_url: m,
      video_url_hevc: "",
      streams: {
        main: m
      },
      headers: {
        Referer: `${d}/`,
        "User-Agent": UA
      }
    };
  },
  comments({
    id: e,
    ep: t = 1,
    page: r = 1,
    size: o = 20
  } = {}, host) {
    const i = Number(e),
      n = clampInt(t, 1, 1, 1e5),
      s = clampInt(r, 1, 1, 1e5),
      a = clampInt(o, 20, 1, 50);
    if (!Number.isFinite(i) || i <= 0) throw appError("影片 ID 无效");
    const c = resolveItemId(i, host),
      d = parseValidSession(host),
      u = findEpisode(fetchEpisodes(c, host, d), n);
    if (!u) return {
      ep: n,
      items: [],
      pagination: {
        page: s,
        pages: 0,
        size: a,
        total: 0
      }
    };
    const l = requestJson(`/api/ui/episodes/${encodeURIComponent(u.id)}/comments?${encodeQuery({
        page: s,
        pageSize: a
      })}`, host, d ? {
        cookies: d.cookies
      } : void 0),
      p = Array.isArray(l.data) ? l.data : [];
    return rememberComments(p, host), {
      ep: n,
      items: p.map(mapComment),
      pagination: toPagination(l, a)
    };
  },
  commentSend({
    id: e,
    ep: t = 1,
    text: r = "",
    replyId: o = null
  } = {}, host) {
    const i = requireSession(host),
      n = String(r || "").trim();
    if (!n) throw appError("评论内容不能为空");
    const s = baseUrlOf(host);
    if (null != o && Number(o) > 0) {
      const e = readCommentMap(host)[String(Math.floor(Number(o)))];
      if (!e) throw appError("未找到要回复的评论，请刷新评论列表后重试");
      return authedMutation(`/api/ui/comments/${encodeURIComponent(e)}/replies`, host, i, {
        method: "POST",
        body: JSON.stringify({
          content: n
        }),
        headers: {
          "Content-Type": "application/json"
        },
        referer: `${s}/`
      }), {
        ok: !0
      };
    }
    const a = Number(e);
    if (!Number.isFinite(a) || a <= 0) throw appError("影片 ID 无效");
    const c = clampInt(t, 1, 1, 1e5),
      d = resolveItemId(a, host),
      u = findEpisode(fetchEpisodes(d, host, i), c);
    if (!u) throw appError(`找不到第 ${c} 集`);
    return authedMutation(`/api/ui/episodes/${encodeURIComponent(u.id)}/comments`, host, i, {
      method: "POST",
      body: JSON.stringify({
        content: n
      }),
      headers: {
        "Content-Type": "application/json"
      },
      referer: `${s}/play/${d}?ep=${c}`
    }), {
      ok: !0
    };
  },
  login(e = {}, host) {
    const t = e && e.fields && "object" == typeof e.fields ? e.fields : {},
      r = String(e.email || t.email || e.username || "").trim(),
      o = String(e.password || t.password || "");
    if (!r || r.length > 254 || !EMAIL_RE.test(r)) throw appError("请输入有效邮箱");
    if (!o) throw appError("请输入密码");
    const i = baseUrlOf(host),
      n = {},
      s = bootstrapViewer(host, n),
      a = rawFetchJson("/api/ui/account/login", host, {
        method: "POST",
        body: JSON.stringify({
          email: r,
          password: o
        }),
        headers: {
          "Content-Type": "application/json",
          "X-Juku-Viewer": String(s.id)
        },
        origin: i,
        referer: `${i}/login`,
        cookies: n
      });
    if (mergeCookiesFromResponse(n, a), !a.ok) throw appError(cleanUpstreamMsg(a.body) || `登录失败（${a.status}）`);
    return finishAuth(host, n, a, s.id, r);
  },
  authSendCode(e = {}, host) {
    const t = e && e.fields && "object" == typeof e.fields ? e.fields : {},
      r = String(e.target || t.email || "").trim();
    if (!r || r.length > 254 || !EMAIL_RE.test(r)) throw appError("请输入有效邮箱");
    const o = baseUrlOf(host),
      i = {},
      n = bootstrapViewer(host, i);
    if (!1 === n.allowRegistration) throw appError("当前站点暂未开放新用户注册");
    const s = rawFetchJson("/api/ui/account/register/code", host, {
      method: "POST",
      body: JSON.stringify({
        email: r
      }),
      headers: {
        "Content-Type": "application/json",
        "X-Juku-Viewer": String(n.id)
      },
      origin: o,
      referer: `${o}/login?mode=register`,
      cookies: i
    });
    if (!s.ok) throw appError(cleanUpstreamMsg(s.body) || `验证码发送失败（${s.status}）`);
    return {
      ok: !0,
      cooldownSecs: clampInt(s.body && s.body.resendAfter, 60, 10, 600),
      message: "验证码已发送，如未收到请检查垃圾邮件箱"
    };
  },
  register(e = {}, host) {
    const t = e && e.fields && "object" == typeof e.fields ? e.fields : {},
      r = String(e.email || t.email || e.username || "").trim(),
      o = String(e.password || t.password || ""),
      i = String(t.confirmPassword || e.confirmPassword || ""),
      n = String(t.emailCode || e.emailCode || "").trim().replace(/[０-９]/g, e => String.fromCharCode(e.charCodeAt(0) - 65248)).replace(/\D/g, ""),
      s = String(t.inviteCode || e.inviteCode || "").replace(/\s+/g, "").toUpperCase();
    if (!r || r.length > 254 || !EMAIL_RE.test(r)) throw appError("请输入有效邮箱");
    const a = Array.from(o).length;
    if (a < 10 || a > 128) throw appError("密码需为 10–128 个字符");
    if (i && i !== o) throw appError("两次输入的密码不一致");
    if (!/^\d{6}$/.test(n)) throw appError("请输入 6 位数字邮箱验证码");
    if (s && !INVITE_RE.test(s)) throw appError("邀请码格式无效，应为 8 位字母数字");
    const c = baseUrlOf(host),
      d = {},
      u = bootstrapViewer(host, d);
    if (!1 === u.allowRegistration) throw appError("当前站点暂未开放新用户注册");
    const l = s ? {
        email: r,
        password: o,
        emailCode: n,
        inviteCode: s
      } : {
        email: r,
        password: o,
        emailCode: n
      },
      p = rawFetchJson("/api/ui/account/register", host, {
        method: "POST",
        body: JSON.stringify(l),
        headers: {
          "Content-Type": "application/json",
          "X-Juku-Viewer": String(u.id)
        },
        origin: c,
        referer: `${c}/login?mode=register`,
        cookies: d
      });
    if (mergeCookiesFromResponse(d, p), !p.ok) throw appError(cleanUpstreamMsg(p.body) || `注册失败（${p.status}）`);
    return finishAuth(host, d, p, u.id, r);
  },
  logout(e, host) {
    const t = parseValidSession(host);
    if (t) {
      const r = baseUrlOf(host);
      try {
        const e = {
          "Content-Type": "application/json"
        };
        t.viewerId && (e["X-Juku-Viewer"] = t.viewerId), rawFetchJson("/api/ui/account/logout", host, {
          method: "POST",
          body: "{}",
          headers: e,
          origin: r,
          referer: `${r}/`,
          cookies: t.cookies,
          timeoutMs: 6e3
        });
      } catch (e) {}
    }
    return clearLegacyProfile(host), clearPbSessions(host), {
      ok: !0
    };
  },
  me(e, host) {
    const t = requireSession(host);
    clearLegacyProfile(host);
    const r = t.viewerId ? {
        "X-Juku-Viewer": t.viewerId
      } : void 0,
      o = rawFetchJson("/api/ui/viewer", host, {
        method: "GET",
        cookies: t.cookies,
        headers: r
      });
    if (401 === o.status || 403 === o.status) throw authExpiredError(cleanUpstreamMsg(o.body) || "登录状态已失效，请重新登录");
    if (o.body && "account_banned" === o.body.code) throw authExpiredError(cleanUpstreamMsg(o.body) || "账号已被封禁");
    if (!o.ok || !o.body) throw new Error(`获取账号状态失败（${o.status}）`);
    if (!0 === o.body.accountExpired || !o.body.account) throw authExpiredError("登录状态已失效，请重新登录");
    const i = String(o.body.id || t.viewerId || ""),
      n = buildUser(o.body, o.body.account && o.body.account.email || "", i),
      s = loadInteractions(host, t.cookies, i),
      a = {
        user: n
      };
    applyInteractionCounts(n, s);
    const c = stripInteractionMeta(s);
    return c && (a.interactions = c), a;
  },
  collect({
    id: e,
    on: t
  } = {}, host) {
    const r = requireSession(host),
      o = Number(e);
    if (!Number.isFinite(o) || o <= 0) throw appError("影片 ID 无效");
    const i = resolveItemId(o, host),
      n = baseUrlOf(host);
    return authedMutation(`/api/ui/favorites/${encodeURIComponent(i)}`, host, r, {
      method: t ? "PUT" : "DELETE",
      body: t ? "" : void 0,
      referer: `${n}/play/${i}`
    }), {
      ok: !0
    };
  },
  like({
    id: e,
    ep: t = 1,
    on: r
  } = {}, host) {
    const o = requireSession(host),
      i = Number(e);
    if (!Number.isFinite(i) || i <= 0) throw appError("影片 ID 无效");
    const n = clampInt(t, 1, 1, 1e5),
      s = resolveItemId(i, host),
      a = findEpisode(fetchEpisodes(s, host, o), n);
    if (!a) throw appError(`找不到第 ${n} 集`);
    const c = baseUrlOf(host);
    return authedMutation(`/api/ui/likes/${encodeURIComponent(a.id)}`, host, o, {
      method: r ? "PUT" : "DELETE",
      body: r ? "" : void 0,
      referer: `${c}/play/${s}?ep=${n}`
    }), {
      ok: !0
    };
  },
  accountHistory({
    page: e = 1,
    size: t = 20
  } = {}, host) {
    const r = requireSession(host),
      o = clampInt(e, 1, 1, 1e5),
      i = clampInt(t, 20, 1, 50),
      n = requestJson(`/api/ui/watch-history?${encodeQuery({
        page: o,
        pageSize: i
      })}`, host, {
        cookies: r.cookies,
        headers: r.viewerId ? {
          "X-Juku-Viewer": r.viewerId
        } : void 0
      }),
      s = Array.isArray(n.data) ? n.data : Array.isArray(n.items) ? n.items : [];
    return remember(s, host), {
      items: s.map(e => {
        const t = numForItemId(e && e.id),
          r = e && e.lastWatched || {};
        return {
          id: t,
          video_id: t,
          target_type: "video",
          last_ep: clampInt(r.episodeNumber, 1, 1, 1e5),
          updated_at: String(r.watchedAt || e && e.updatedAt || "")
        };
      }).filter(e => e.id > 0),
      pagination: toPagination(n, i)
    };
  },
  accountHistoryRecord({
    videoId: e,
    ep: t = 1
  } = {}, host) {
    const r = requireSession(host),
      o = Number(e),
      i = clampInt(t, 1, 1, 1e5);
    if (!Number.isFinite(o) || o <= 0) throw appError("影片 ID 无效");
    const n = readPbSessions(host),
      s = `${o}:${i}`,
      a = n[s];
    if (!a || !a.sid) return {
      ok: !0
    };
    const c = (Number(a.seq) || 0) + 1;
    n[s] = {
      sid: a.sid,
      seq: c
    };
    try {
      host.storage.set("pbs", JSON.stringify(n));
    } catch (e) {}
    const d = baseUrlOf(host),
      u = {
        "Content-Type": "application/json"
      };
    r.viewerId && (u["X-Juku-Viewer"] = r.viewerId);
    const l = rawFetchJson(`/api/ui/playback-sessions/${encodeURIComponent(a.sid)}/progress`, host, {
      method: "POST",
      body: JSON.stringify({
        sequence: c,
        position: 3 * c,
        completed: !1
      }),
      headers: u,
      origin: d,
      referer: `${d}/`,
      cookies: r.cookies,
      timeoutMs: 6e3
    });
    if (401 === l.status) throw authExpiredError(cleanUpstreamMsg(l.body) || "登录状态已失效，请重新登录");
    return {
      ok: !0
    };
  },
  accountHistoryDelete({
    ids: e
  } = {}, host) {
    const t = requireSession(host),
      r = Array.isArray(e) ? e.slice(0, 200) : [];
    for (let e = 0; e < r.length; e += 1) {
      const o = Number(r[e]);
      if (!Number.isFinite(o) || o <= 0) continue;
      const i = resolveItemId(o, host);
      authedMutation(`/api/ui/watch-history/${encodeURIComponent(i)}`, host, t, {
        method: "DELETE"
      });
    }
    return {
      ok: !0
    };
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