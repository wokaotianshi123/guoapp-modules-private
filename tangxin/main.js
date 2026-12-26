(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "tangxin";
var __hgInfo = {
  "name": "糖心Vlog",
  "origins": [
    "https://tangxinvlog.app"
  ],
  "mediaOrigins": [
    "https://*.5gcdn.xyz"
  ],
  "publishOrigins": [],
  "baseUrl": "https://tangxinvlog.app",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "direct"
};
var __hgChannels = [
  {
    "id": "latest",
    "label": "全站视频"
  },
  {
    "id": "featured",
    "label": "首页精选"
  },
  {
    "id": "原创",
    "label": "原创"
  },
  {
    "id": "丝袜",
    "label": "丝袜"
  },
  {
    "id": "巨乳",
    "label": "巨乳"
  },
  {
    "id": "后入",
    "label": "后入"
  },
  {
    "id": "自慰",
    "label": "自慰"
  },
  {
    "id": "内射",
    "label": "内射"
  },
  {
    "id": "调教",
    "label": "调教"
  },
  {
    "id": "御姐",
    "label": "御姐"
  },
  {
    "id": "cospaly",
    "label": "Cosplay"
  },
  {
    "id": "无码",
    "label": "无码"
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
var DEFAULT_BASE = "https://tangxinvlog.app";
var UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1";
var CHANNELS = [{
  id: "latest",
  label: "全站视频",
  kind: "index"
}, {
  id: "featured",
  label: "首页精选",
  kind: "home"
}, {
  id: "原创",
  label: "原创",
  kind: "tag",
  tag: "原创"
}, {
  id: "丝袜",
  label: "丝袜",
  kind: "tag",
  tag: "丝袜"
}, {
  id: "巨乳",
  label: "巨乳",
  kind: "tag",
  tag: "巨乳"
}, {
  id: "后入",
  label: "后入",
  kind: "tag",
  tag: "后入"
}, {
  id: "自慰",
  label: "自慰",
  kind: "tag",
  tag: "自慰"
}, {
  id: "内射",
  label: "内射",
  kind: "tag",
  tag: "内射"
}, {
  id: "调教",
  label: "调教",
  kind: "tag",
  tag: "调教"
}, {
  id: "御姐",
  label: "御姐",
  kind: "tag",
  tag: "御姐"
}, {
  id: "cospaly",
  label: "Cosplay",
  kind: "tag",
  tag: "cospaly"
}, {
  id: "无码",
  label: "无码",
  kind: "tag",
  tag: "无码"
}];
function base() {
  var b = "";
  try {
    if (host.info && host.info.baseUrl) b = String(host.info.baseUrl);
  } catch (e) {}
  b = b ? b.replace(/\/+$/, "") : DEFAULT_BASE;
  if (b.indexOf("http") !== 0) b = DEFAULT_BASE;
  return b;
}
function toInt(v, d) {
  var n = parseInt(v, 10);
  return isNaN(n) ? d === undefined ? 0 : d : n;
}
function clip(s, n) {
  s = String(s === undefined || s === null ? "" : s).replace(/\s+/g, " ").trim();
  return s.length > n ? s.slice(0, n) + "…" : s;
}
function stripTags(s) {
  return String(s === undefined || s === null ? "" : s).replace(/<[^>]*>/g, " ").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/&#x([0-9a-fA-F]+);/g, function (m, h) {
    return String.fromCharCode(parseInt(h, 16));
  }).replace(/&#(\d+);/g, function (m, d) {
    return String.fromCharCode(parseInt(d, 10));
  }).replace(/\s+/g, " ").trim();
}
function absUrl(raw) {
  var s = String(raw || "").trim();
  if (!s) return "";
  if (s.indexOf("data:") === 0) return "";
  if (s.indexOf("//") === 0) return "https:" + s;
  if (s.charAt(0) === "/") return base() + s;
  if (s.indexOf("http://") === 0) return "https://" + s.slice(7);
  return s;
}
function durSec(v) {
  var s = String(v || "").trim();
  if (!s) return 0;
  var p = s.split(":");
  var n = 0;
  for (var i = 0; i < p.length; i++) n = n * 60 + (toInt(p[i], 0) || 0);
  return n;
}
function isoDur(v) {
  var m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?/.exec(String(v || ""));
  if (!m) return 0;
  return toInt(m[1], 0) * 86400 + toInt(m[2], 0) * 3600 + toInt(m[3], 0) * 60 + Math.round(parseFloat(m[4] || "0") || 0);
}
function metricNum(v) {
  var s = String(v === undefined || v === null ? "" : v).replace(/[,\s]/g, "").trim();
  if (!s) return 0;
  var m = /^([\d.]+)([wW万]|亿)?$/.exec(s);
  if (!m) return toInt(s, 0);
  var n = parseFloat(m[1]);
  if (isNaN(n)) return 0;
  if (m[2] === "亿") return Math.round(n * 100000000);
  if (m[2]) return Math.round(n * 10000);
  return Math.round(n);
}
function sliceBetween(html, startMark, endMark, maxLen) {
  var t = String(html || "");
  var i = t.indexOf(startMark);
  if (i < 0) return "";
  var j = t.indexOf(endMark, i + startMark.length);
  if (j < 0 || j - i > (maxLen || 8000)) j = Math.min(t.length, i + (maxLen || 8000));
  return t.slice(i, j);
}
function fetchText(path, timeoutMs) {
  var url = path.charAt(0) === "/" ? base() + path : path;
  return host.fetchAsync({
    url: url,
    method: "GET",
    timeoutMs: timeoutMs || 12000,
    headers: {
      "Accept": "text/html,application/json,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9",
      "User-Agent": UA,
      "Referer": base() + "/"
    }
  }).then(function (res) {
    if (!res || res.ok !== true) throw new Error("站点返回 HTTP " + (res && res.status ? res.status : 0));
    return String(res.text || "");
  });
}
var HASH_MIN = 1000000000000;
var BUCKETS = 8;
var BUCKET_LIMIT = 300;
function isNumericSlug(s) {
  return /^\d{1,9}$/.test(String(s || ""));
}
function hashId(slug) {
  var hex = "";
  try {
    hex = String(host.crypto.sha256Hex(String(slug)));
  } catch (e) {
    hex = "";
  }
  var n = 0;
  if (/^[0-9a-fA-F]{13,}$/.test(hex)) n = parseInt(hex.slice(0, 13), 16);
  if (!n || !isFinite(n) || n < 0) {
    var h = 0x811c9dc5;
    for (var i = 0; i < slug.length; i++) {
      h = (h ^ slug.charCodeAt(i)) >>> 0;
      h = h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)) >>> 0;
    }
    n = h * 1000003;
  }
  return HASH_MIN + n % 3999999999999;
}
function idOf(slug) {
  var s = String(slug || "");
  if (isNumericSlug(s)) return parseInt(s, 10);
  return hashId(s);
}
function storeGet(key) {
  try {
    if (!host.storage) return "";
    var v = host.storage.get(key);
    return v === undefined || v === null ? "" : String(v);
  } catch (e) {
    return "";
  }
}
function storeSet(key, value) {
  try {
    if (!host.storage) return;
    host.storage.set(key, String(value));
  } catch (e) {}
}
function rememberPairs(pairs) {
  if (!pairs || !pairs.length) return;
  var byBucket = {};
  for (var i = 0; i < pairs.length; i++) {
    var id = pairs[i][0];
    var slug = pairs[i][1];
    var b = String(id % BUCKETS);
    if (!byBucket[b]) byBucket[b] = [];
    byBucket[b].push([id, slug]);
  }
  for (var k in byBucket) {
    if (!Object.prototype.hasOwnProperty.call(byBucket, k)) continue;
    var list = byBucket[k];
    var key = "sm" + k;
    var map = {};
    var raw = storeGet(key);
    if (raw) {
      try {
        map = JSON.parse(raw) || {};
      } catch (e) {
        map = {};
      }
    }
    var changed = false;
    for (var j = 0; j < list.length; j++) {
      var idKey = String(list[j][0]);
      if (map[idKey] === list[j][1]) continue;
      map[idKey] = list[j][1];
      changed = true;
    }
    if (!changed) continue;
    var keys = [];
    for (var m in map) {
      if (Object.prototype.hasOwnProperty.call(map, m)) keys.push(m);
    }
    while (keys.length > BUCKET_LIMIT) delete map[keys.shift()];
    storeSet(key, JSON.stringify(map));
  }
}
function slugFromStore(id) {
  var key = "sm" + id % BUCKETS;
  var raw = storeGet(key);
  if (!raw) return "";
  var map;
  try {
    map = JSON.parse(raw);
  } catch (e) {
    return "";
  }
  if (!map) return "";
  var v = map[String(id)];
  return v ? String(v) : "";
}
var IDX_TEXT = "";
var IDX_FAILED = false;
function indexText() {
  if (IDX_TEXT) return Promise.resolve(IDX_TEXT);
  if (IDX_FAILED) return Promise.reject(new Error("索引暂不可用"));
  return fetchText("/search-index.json", 20000).then(function (t) {
    if (!t || t.charAt(0) !== "[") {
      IDX_FAILED = true;
      throw new Error("索引格式异常");
    }
    IDX_TEXT = t;
    return t;
  }).then(null, function (e) {
    IDX_FAILED = true;
    throw e;
  });
}
function skipWs(t, i) {
  while (i < t.length) {
    var c = t.charCodeAt(i);
    if (c === 32 || c === 10 || c === 13 || c === 9) i++;else break;
  }
  return i;
}
function readStr(t, i) {
  var out = "";
  var start = i + 1;
  i++;
  while (i < t.length) {
    var c = t.charCodeAt(i);
    if (c === 92) {
      out += t.slice(start, i);
      var n = t.charAt(i + 1);
      if (n === "u") {
        out += String.fromCharCode(parseInt(t.slice(i + 2, i + 6), 16) || 0);
        i += 6;
      } else {
        out += n === "n" ? "\n" : n === "t" ? "\t" : n === "r" ? "\r" : n;
        i += 2;
      }
      start = i;
    } else if (c === 34) {
      out += t.slice(start, i);
      return {
        v: out,
        i: i + 1
      };
    } else {
      i++;
    }
  }
  return {
    v: out,
    i: i
  };
}
function readEntry(t, i) {
  var arr = [];
  i++;
  while (i < t.length) {
    i = skipWs(t, i);
    var c = t.charAt(i);
    if (c === "]") return {
      v: arr,
      i: i + 1
    };
    if (c === ",") {
      i++;
      continue;
    }
    if (c === '"') {
      var r = readStr(t, i);
      arr.push(r.v);
      i = r.i;
      continue;
    }
    if (c === "[") {
      var tags = [];
      i++;
      while (i < t.length) {
        i = skipWs(t, i);
        if (t.charAt(i) === "]") {
          i++;
          break;
        }
        if (t.charAt(i) === ",") {
          i++;
          continue;
        }
        if (t.charAt(i) === '"') {
          var x = readStr(t, i);
          tags.push(x.v);
          i = x.i;
        } else i++;
      }
      arr.push(tags);
      continue;
    }
    var j = i;
    while (j < t.length && ",]".indexOf(t.charAt(j)) < 0) j++;
    arr.push(t.slice(i, j));
    i = j;
  }
  return {
    v: arr,
    i: i
  };
}
function scanIndex(handler) {
  var t = IDX_TEXT;
  var i = skipWs(t, 0);
  if (t.charAt(i) !== "[") throw new Error("索引格式异常");
  i = skipWs(t, i + 1);
  var seq = 0;
  while (i < t.length) {
    var c = t.charAt(i);
    if (c === "]") break;
    if (c === ",") {
      i = skipWs(t, i + 1);
      continue;
    }
    if (c === "[") {
      var r = readEntry(t, i);
      i = r.i;
      seq++;
      if (handler(r.v, seq) === true) return seq;
    } else i++;
  }
  return seq;
}
function coverOf(url, slug) {
  var u = absUrl(url);
  if (!u && slug) u = "https://t.5gcdn.xyz/videos/" + slug + "/cover.jpg";
  return u;
}
function cardOf(slug, title, cover, actor, duration, tags, desc) {
  var id = idOf(slug);
  return {
    id: id,
    title: clip(title, 200) || "糖心Vlog " + slug,
    cover: cover,
    tags: tags || [],
    score: 0,
    episode_count: 1,
    total_episodes: 1,
    hot: 0,
    like_count: 0,
    collect_count: 0,
    comment_count: 0,
    is_finished: 1,
    is_original: 1,
    duration: duration || 0,
    description: clip(desc || (actor ? "作者：" + actor : ""), 220),
    created_at: "",
    author: {
      id: idOf(actor || "糖心Vlog"),
      name: actor || "糖心Vlog",
      avatar: ""
    }
  };
}
function parseCards(html) {
  var out = [];
  var pairs = [];
  if (!html) return out;
  var parts = String(html).split('<article class="card"');
  var seen = {};
  for (var i = 1; i < parts.length; i++) {
    var b = parts[i];
    var mv = /class="cover-link"\s+href="\/v\/([^"\/]+)\/"/.exec(b);
    if (!mv) mv = /href="\/v\/([^"\/]+)\/"/.exec(b);
    if (!mv) continue;
    var slug = mv[1];
    if (seen[slug]) continue;
    seen[slug] = 1;
    var mi = /<img[^>]*>/.exec(b);
    var imgTag = mi ? mi[0] : "";
    var ms = /src="([^"]+)"/.exec(imgTag);
    var ma = /alt="([^"]*)"/.exec(imgTag);
    var cover = coverOf(ms ? ms[1] : "", slug);
    var altTitle = stripTags(ma ? ma[1] : "");
    var mt = /<h3 class="title"[^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/.exec(b);
    var title = stripTags(mt ? mt[1] : "") || altTitle;
    var md = /<span class="duration"[^>]*>\s*([^<]+?)\s*<\/span>/.exec(b);
    var mu = /class="nickname"[^>]*>([\s\S]*?)<\/a>/.exec(b);
    var actor = stripTags(mu ? mu[1] : "").replace(/^@/, "");
    pairs.push([idOf(slug), slug]);
    out.push(cardOf(slug, title, cover, actor, durSec(md ? md[1] : ""), [], ""));
  }
  rememberPairs(pairs);
  return out;
}
function pageOut(items, page, size, total, pages) {
  var p = page > 0 ? page : 1;
  var sz = size > 0 ? size : items.length || 20;
  var n = total > 0 ? total : items.length;
  var pg = pages && pages > 0 ? pages : Math.max(1, Math.ceil(n / (sz || 20)));
  if (n === 0) pg = 0;
  return {
    items: items,
    pagination: {
      page: p,
      pages: pg,
      size: sz,
      total: n
    }
  };
}
function channelById(id) {
  var s = String(id || "").trim();
  if (!s) return CHANNELS[0];
  for (var i = 0; i < CHANNELS.length; i++) {
    if (CHANNELS[i].id === s || CHANNELS[i].label === s) return CHANNELS[i];
  }
  return {
    id: s,
    label: s,
    kind: "tag",
    tag: s
  };
}
function indexPage(page, size) {
  var p = page > 0 ? page : 1;
  var sz = size > 0 ? size : 20;
  var from = (p - 1) * sz;
  var to = from + sz;
  var items = [];
  var total = 0;
  var pairs = [];
  scanIndex(function (e, seq) {
    total = seq;
    if (seq > from && seq <= to && items.length < sz) {
      var slug = String(e[0] || "");
      var tags = [];
      if (e[3] && e[3].length) {
        for (var i = 0; i < e[3].length && i < 6; i++) tags.push(stripTags(e[3][i]));
      }
      pairs.push([idOf(slug), slug]);
      items.push(cardOf(slug, stripTags(e[1] || ""), coverOf("", slug), stripTags(e[2] || ""), durSec(e[4] || ""), tags, stripTags(e[5] || "")));
    }
    return false;
  });
  rememberPairs(pairs);
  return pageOut(items, p, sz, total, Math.max(1, Math.ceil(total / sz)));
}
function homePage() {
  return fetchText("/", 12000).then(function (html) {
    var items = parseCards(html);
    var seen = {};
    var uniq = [];
    for (var i = 0; i < items.length; i++) {
      if (seen[items[i].id]) continue;
      seen[items[i].id] = 1;
      uniq.push(items[i]);
    }
    if (!uniq.length) throw new Error("站点首页没有取到内容，稍后再试");
    return pageOut(uniq, 1, uniq.length, uniq.length, 1);
  });
}
function tagPage(tag, page, size) {
  var p = page > 0 ? page : 1;
  var path = "/tag/" + encodeURIComponent(String(tag)) + "/" + (p > 1 ? p + "/" : "");
  return fetchText(path, 12000).then(function (html) {
    var items = parseCards(html);
    var mt = /共\s*([\d,]+)\s*部/.exec(html);
    var mp = /第\s*(\d+)\s*\/\s*(\d+)\s*页/.exec(html);
    var total = mt ? toInt(String(mt[1]).replace(/,/g, ""), 0) : items.length;
    var pages = mp ? toInt(mp[2], 0) : Math.max(1, Math.ceil(total / (items.length || 24)));
    if (!items.length) return pageOut([], p, size || 24, 0, 0);
    return pageOut(items, p, size || items.length, total, pages);
  });
}
function channelPage(ch, page, size) {
  if (ch.kind === "index") {
    return indexText().then(function () {
      return indexPage(page, size);
    }).then(null, function () {
      return tagPage("原创", page, size);
    });
  }
  if (ch.kind === "home") {
    if (page > 1) return Promise.resolve(pageOut([], page, size || 20, 0, 0));
    return homePage();
  }
  return tagPage(ch.tag || ch.id, page, size);
}
function parseDetail(html, slug) {
  var vo = null;
  var re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  var m;
  while (m = re.exec(html)) {
    try {
      var j = JSON.parse(m[1]);
      if (j && j["@type"] === "VideoObject") {
        vo = j;
        break;
      }
    } catch (e) {}
  }
  var mh = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);
  var title = stripTags(mh ? mh[1] : "");
  if (!title && vo && vo.name) title = stripTags(vo.name);
  if (!title) title = "糖心Vlog " + slug;
  var byline = sliceBetween(html, 'class="byline"', "</div>", 2500);
  var ma = /class="nickname"[^>]*>\s*@?\s*([^<]*?)\s*</.exec(byline);
  var actor = stripTags(ma ? ma[1] : "");
  if (!actor && vo && vo.creator && vo.creator.name) actor = stripTags(vo.creator.name);
  var mdur = /class="duration"[^>]*>\s*([^<]+?)\s*</.exec(byline);
  var duration = durSec(mdur ? mdur[1] : "");
  if (!duration && vo && vo.duration) duration = isoDur(vo.duration);
  var ml = /喜欢<\/span>\s*([^<]+)</.exec(byline);
  var likes = ml ? metricNum(ml[1]) : 0;
  var mp = /播放<\/span>\s*([^<]+)</.exec(byline);
  var plays = mp ? metricNum(mp[1]) : 0;
  var tags = [];
  var tagBox = sliceBetween(html, '<ul class="tags"', "</ul>", 4000);
  if (tagBox) {
    var tr = /class="tag"[^>]*>\s*([^<]+?)\s*<\/a>/g;
    var tm;
    while (tm = tr.exec(tagBox)) {
      var tg = stripTags(tm[1]);
      if (tg && tags.indexOf(tg) < 0) tags.push(tg);
    }
  }
  if (!tags.length && vo && vo.keywords) {
    var kw = String(vo.keywords).split(",");
    for (var i = 0; i < kw.length; i++) {
      var t2 = stripTags(kw[i]);
      if (t2 && tags.indexOf(t2) < 0) tags.push(t2);
    }
  }
  var desc = "";
  if (vo && vo.description) desc = stripTags(vo.description);
  if (!desc) {
    var descBox = sliceBetween(html, 'class="description"', "</p>", 3000);
    desc = stripTags(descBox);
  }
  desc = desc.replace(/^剧情(?:详述|简介|介绍)[:：]?\s*/, "");
  var created = "";
  if (vo && vo.uploadDate) created = String(vo.uploadDate).slice(0, 10);
  if (!created) {
    var mt2 = /<time[^>]*datetime="([^"]+)"/.exec(html);
    if (mt2) created = mt2[1];
  }
  var cover = coverOf(vo && vo.thumbnailUrl || "", slug);
  var playUrl = absUrl(vo && vo.contentUrl || "");
  if (!playUrl) playUrl = "https://t.5gcdn.xyz/videos/" + slug + "/index.m3u8";
  return {
    title: title,
    cover: cover,
    duration: duration,
    likes: likes,
    plays: plays,
    actor: actor,
    tags: tags,
    created: created,
    description: desc,
    playUrl: playUrl
  };
}
function detailOf(slug) {
  return fetchText("/v/" + encodeURIComponent(slug) + "/", 12000).then(function (html) {
    if (!html || html.length < 500) throw new Error("未找到该影片");
    var d = parseDetail(html, slug);
    d.related = parseCards(html);
    d.id = idOf(slug);
    return d;
  });
}
function slugOf(id) {
  if (!(id >= HASH_MIN)) {
    var s = String(id);
    if (isNumericSlug(s)) return s;
  }
  var got = slugFromStore(id);
  if (got) return got;
  return indexText().then(function () {
    var found = "";
    scanIndex(function (e) {
      if (idOf(String(e[0] || "")) === id) {
        found = String(e[0]);
        return true;
      }
      return false;
    });
    if (!found) throw new Error("找不到这个视频，回上一页重新打开试试");
    rememberPairs([[id, found]]);
    return found;
  });
}
function parseTagCloud(html) {
  var out = [];
  var re = /<a href="\/tag\/([^"]+)\/"[^>]*>[\s\S]*?<span class="name"[^>]*>\s*([^<]+?)\s*<\/span>[\s\S]*?<span class="num"[^>]*>\s*([\d,]*)\s*<\/span>/g;
  var m;
  while (m = re.exec(html)) {
    var name = stripTags(m[2]);
    if (!name) continue;
    out.push({
      slug: m[1],
      name: name,
      count: toInt(String(m[3] || "").replace(/,/g, ""), 0)
    });
    if (out.length >= 400) break;
  }
  return out;
}
function tagCloud() {
  return fetchText("/tag/", 15000).then(parseTagCloud);
}
function parseActors(html) {
  var out = [];
  var box = sliceBetween(html, '<ul class="artist-cloud"', "</ul>", 400000);
  if (!box) box = html;
  var re = /<a href="\/a\/([^"]+)\/"[^>]*>[\s\S]*?<span class="name"[^>]*>\s*([^<]*?)\s*<\/span>[\s\S]*?<span class="num"[^>]*>\s*([\d,]*)\s*<\/span>/g;
  var m;
  while (m = re.exec(box)) {
    var name = stripTags(m[2]);
    if (!name) continue;
    out.push({
      slug: m[1],
      name: name,
      count: toInt(String(m[3] || "").replace(/,/g, ""), 0)
    });
    if (out.length >= 2000) break;
  }
  return out;
}
function actorCloud() {
  return fetchText("/a/", 20000).then(parseActors);
}
module.exports = {
  init: function () {
    return fetchText("/", 12000).then(function (html) {
      var n = parseCards(html).length;
      if (!n) throw new Error("站点首页没有取到内容，稍后再试");
      return {
        ok: true,
        sample: n
      };
    });
  },
  home: function (input) {
    input = input || {};
    var page = toInt(input.page, 1) || 1;
    var size = toInt(input.size, 20) || 20;
    var ch = channelById(input.channel || input.channelId || input.cate || "featured");
    return channelPage(ch, page, size).then(function (out) {
      out.channel = ch.id;
      return out;
    });
  },
  category: function (input) {
    input = input || {};
    var page = toInt(input.page, 1) || 1;
    var size = toInt(input.size, 20) || 20;
    var ch = channelById(input.cate || input.channel || input.channelId);
    return channelPage(ch, page, size);
  },
  search: function (input) {
    input = input || {};
    var page = toInt(input.page, 1) || 1;
    var size = toInt(input.size, 20) || 20;
    var q = String(input.q || input.keyword || "").trim();
    if (!q) return {
      keyword: "",
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: size,
        total: 0
      }
    };
    var tokens = q.toLowerCase().split(/\s+/);
    return indexText().then(function () {
      var hits = [];
      scanIndex(function (e) {
        var title = String(e[1] || "").toLowerCase();
        var actor = String(e[2] || "").toLowerCase();
        var tags = e[3] || [];
        var tagStr = tags.join(" ").toLowerCase();
        var desc = String(e[5] || "").toLowerCase();
        var score = 0;
        for (var i = 0; i < tokens.length; i++) {
          var t = tokens[i];
          if (!t) continue;
          var s = 0;
          if (title.indexOf(t) >= 0) s += 6;
          if (actor.indexOf(t) >= 0) s += 5;
          if (tagStr.indexOf(t) >= 0) s += 4;
          if (desc.indexOf(t) >= 0) s += 1;
          if (!s) {
            score = 0;
            break;
          }
          score += s;
        }
        if (!score) return false;
        hits.push({
          score: score,
          seq: hits.length,
          entry: e
        });
        return hits.length >= 3000;
      });
      if (!hits.length) {
        return {
          keyword: q,
          items: [],
          pagination: {
            page: page,
            pages: 0,
            size: size,
            total: 0
          }
        };
      }
      hits.sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return a.seq - b.seq;
      });
      var from = (page - 1) * size;
      var items = [];
      var pairs = [];
      for (var i = from; i < hits.length && items.length < size; i++) {
        var e = hits[i].entry;
        var slug = String(e[0] || "");
        var tags2 = [];
        if (e[3] && e[3].length) {
          for (var k = 0; k < e[3].length && k < 6; k++) tags2.push(stripTags(e[3][k]));
        }
        pairs.push([idOf(slug), slug]);
        items.push(cardOf(slug, stripTags(e[1] || ""), coverOf("", slug), stripTags(e[2] || ""), durSec(e[4] || ""), tags2, stripTags(e[5] || "")));
      }
      rememberPairs(pairs);
      var total = hits.length;
      return {
        keyword: q,
        items: items,
        pagination: {
          page: page,
          pages: Math.max(1, Math.ceil(total / size)),
          size: size,
          total: total
        }
      };
    }).then(null, function () {
      return fallbackSearch(q, page, size);
    });
  },
  tags: function () {
    return tagCloud().then(function (cloud) {
      var countOf = {};
      for (var c = 0; c < cloud.length; c++) countOf[cloud[c].name] = cloud[c].count;
      var chTags = [];
      for (var i = 0; i < CHANNELS.length; i++) {
        var raw = CHANNELS[i].tag || "";
        var n = CHANNELS[i].kind === "index" ? 0 : countOf[raw] || 0;
        chTags.push({
          id: 100 + i,
          name: CHANNELS[i].label,
          slug: CHANNELS[i].id,
          video_count: n
        });
      }
      var genreTags = [];
      for (var j = 0; j < cloud.length; j++) {
        genreTags.push({
          id: 200 + j,
          name: cloud[j].name,
          slug: cloud[j].name,
          video_count: cloud[j].count
        });
      }
      return {
        categories: [{
          id: 1,
          name: "频道",
          tags: chTags
        }, {
          id: 2,
          name: "题材",
          tags: genreTags
        }]
      };
    });
  },
  hotTags: function () {
    return tagCloud().then(function (cloud) {
      cloud.sort(function (a, b) {
        return b.count - a.count;
      });
      var items = [];
      for (var i = 0; i < cloud.length && i < 24; i++) {
        items.push({
          id: 200 + i,
          name: cloud[i].name,
          slug: cloud[i].name,
          hot_score: cloud[i].count
        });
      }
      return {
        items: items
      };
    });
  },
  tagVideos: function (input) {
    input = input || {};
    var page = toInt(input.page, 1) || 1;
    var size = toInt(input.size, 20) || 20;
    var tag = String(input.tag || input.slug || input.name || "").trim();
    if (!tag) throw new Error("缺少标签");
    var ch = channelById(tag);
    if (ch && ch.kind === "index") return channelPage(ch, page, size);
    if (ch && ch.kind === "home") return channelPage(ch, page, size);
    return tagPage(tag, page, size);
  },
  detail: function (input) {
    input = input || {};
    var id = toInt(input.id !== undefined ? input.id : input.video_id, 0);
    if (!id) throw new Error("缺少影片 ID");
    return Promise.resolve(slugOf(id)).then(function (slug) {
      return detailOf(slug);
    }).then(function (d) {
      return {
        id: d.id,
        title: d.title,
        cover: d.cover,
        tags: d.tags,
        score: 0,
        episode_count: 1,
        total_episodes: 1,
        hot: d.plays,
        like_count: d.likes,
        collect_count: 0,
        comment_count: 0,
        is_finished: 1,
        is_original: 1,
        duration: d.duration,
        description: clip(d.description, 1200),
        created_at: d.created,
        author: {
          id: idOf(d.actor || "糖心Vlog"),
          name: d.actor || "糖心Vlog",
          avatar: ""
        },
        counts: {
          like: d.likes,
          collect: 0,
          comment: 0,
          hot: d.plays
        },
        episodes: [{
          ep_num: 1,
          title: d.title || "正片",
          duration: d.duration,
          status: 1
        }],
        interaction: {
          collected: false,
          liked: false,
          liked_ep: 1
        }
      };
    });
  },
  playback: function (input) {
    input = input || {};
    var id = toInt(input.id !== undefined ? input.id : input.video_id, 0);
    var ep = toInt(input.ep, 1) || 1;
    if (!id) throw new Error("缺少影片 ID");
    if (ep !== 1) throw new Error("这是一部单片，没有第 " + ep + " 集");
    return Promise.resolve(slugOf(id)).then(function (slug) {
      return detailOf(slug);
    }).then(function (d) {
      var url = d.playUrl;
      if (!/^https:\/\//i.test(url)) throw new Error("未找到可用的播放地址");
      return {
        id: id,
        ep: 1,
        title: d.title,
        video_url: url,
        duration: d.duration,
        streams: {
          main: url
        },
        headers: {
          "User-Agent": UA,
          "Referer": base() + "/"
        },
        quality: 0
      };
    });
  },
  related: function (input) {
    input = input || {};
    var id = toInt(input.id !== undefined ? input.id : input.video_id, 0);
    if (!id) return {
      items: []
    };
    return Promise.resolve(slugOf(id)).then(function (slug) {
      return detailOf(slug);
    }).then(function (d) {
      var out = [];
      for (var i = 0; i < d.related.length && out.length < 12; i++) {
        if (d.related[i].id === id) continue;
        out.push(d.related[i]);
      }
      return {
        items: out
      };
    }).then(null, function () {
      return {
        items: []
      };
    });
  },
  user: function (input) {
    input = input || {};
    var id = toInt(input.id !== undefined ? input.id : input.uid, 0);
    if (!id) throw new Error("缺少作者 ID");
    return actorCloud().then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if (idOf(list[i].name) === id) {
          var a = list[i];
          return {
            id: id,
            username: a.name,
            nickname: a.name,
            avatar: "",
            avatar_color: "",
            sign: a.count ? "作品 " + a.count + " 部" : "",
            desc: a.count ? "作品 " + a.count + " 部" : "",
            user_type: "",
            counts: {
              video_count: a.count,
              like: 0,
              collect: 0
            }
          };
        }
      }
      throw new Error("作者信息暂时取不到");
    });
  },
  userStats: function (input) {
    input = input || {};
    var id = toInt(input.id !== undefined ? input.id : input.uid, 0);
    if (!id) throw new Error("缺少作者 ID");
    return actorCloud().then(function (list) {
      var count = 0;
      for (var i = 0; i < list.length; i++) {
        if (idOf(list[i].name) === id) {
          count = list[i].count;
          break;
        }
      }
      return {
        user_id: id,
        like_count: 0,
        following: 0,
        followers: 0,
        video_count: count,
        post_count: 0
      };
    });
  },
  userVideos: function (input) {
    input = input || {};
    var id = toInt(input.id !== undefined ? input.id : input.uid, 0);
    var page = toInt(input.page, 1) || 1;
    var size = toInt(input.size, 20) || 20;
    if (!id) throw new Error("缺少作者 ID");
    return actorCloud().then(function (list) {
      var hit = null;
      for (var i = 0; i < list.length; i++) {
        if (idOf(list[i].name) === id) {
          hit = list[i];
          break;
        }
      }
      if (!hit) return pageOut([], page, size, 0, 0);
      var path = "/a/" + hit.slug + "/" + (page > 1 ? page + "/" : "");
      return fetchText(path, 15000).then(function (html) {
        var items = parseCards(html);
        var mp = /第\s*(\d+)\s*\/\s*(\d+)\s*页/.exec(html);
        var mt = /共\s*([\d,]+)\s*部/.exec(html);
        var total = hit.count || (mt ? toInt(String(mt[1]).replace(/,/g, ""), 0) : items.length);
        var pages = mp ? toInt(mp[2], 0) : Math.max(1, Math.ceil(total / (items.length || 24)));
        if (!items.length) return pageOut([], page, size, 0, 0);
        return pageOut(items, page, size, total, pages);
      });
    });
  },
  popularAuthors: function (input) {
    input = input || {};
    var page = toInt(input.page, 1) || 1;
    var size = toInt(input.size, 20) || 20;
    return actorCloud().then(function (list) {
      var from = (page - 1) * size;
      var items = [];
      for (var i = from; i < list.length && items.length < size; i++) {
        items.push({
          id: idOf(list[i].name),
          nickname: list[i].name,
          name: list[i].name,
          avatar: "",
          followers: 0,
          video_count: list[i].count
        });
      }
      return {
        items: items,
        pagination: {
          page: page,
          pages: Math.max(1, Math.ceil(list.length / size)),
          size: size,
          total: list.length
        }
      };
    });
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
  comments: function (input) {
    input = input || {};
    var page = toInt(input.page, 1) || 1;
    var size = toInt(input.size, 20) || 20;
    return {
      items: [],
      pagination: {
        page: page,
        pages: 0,
        size: size,
        total: 0
      }
    };
  },
  commentReplies: function () {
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
  login: function () {
    throw new Error("这个源不用登录，直接看就行");
  },
  me: function () {
    throw new Error("这个源不用登录");
  },
  logout: function () {
    return {
      ok: true
    };
  }
};
function fallbackSearch(q, page, size) {
  var key = String(q || "").toLowerCase();
  return tagCloud().then(function (cloud) {
    for (var i = 0; i < cloud.length; i++) {
      if (cloud[i].name.toLowerCase().indexOf(key) >= 0) {
        return tagPage(cloud[i].name, page, size).then(function (out) {
          out.keyword = q;
          return out;
        });
      }
    }
    return actorCloud().then(function (actors) {
      for (var j = 0; j < actors.length; j++) {
        if (actors[j].name.toLowerCase().indexOf(key) >= 0) {
          var path = "/a/" + actors[j].slug + "/" + (page > 1 ? page + "/" : "");
          return fetchText(path, 15000).then(function (html) {
            var items = parseCards(html);
            var out = pageOut(items, page, size, actors[j].count || items.length, 0);
            out.keyword = q;
            return out;
          });
        }
      }
      return {
        keyword: q,
        items: [],
        pagination: {
          page: page,
          pages: 0,
          size: size,
          total: 0
        }
      };
    });
  });
}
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