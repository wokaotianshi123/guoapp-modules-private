(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "hddj";
var __hgInfo = {
  "name": "黄豆短剧",
  "origins": [
    "https://hddj.tv"
  ],
  "mediaOrigins": [
    "https://hddj.tv",
    "https://*.hddj.tv",
    "https://*.cloudfront.net"
  ],
  "publishOrigins": [],
  "baseUrl": "https://hddj.tv",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "direct"
};
var __hgChannels = [
  {
    "id": "yuandou",
    "label": "独家原创"
  },
  {
    "id": "up-zhubo",
    "label": "博主专区"
  },
  {
    "id": "mgdj",
    "label": "魔改短剧"
  },
  {
    "id": "ai",
    "label": "AI漫剧"
  },
  {
    "id": "erciyuan",
    "label": "二次元"
  },
  {
    "id": "real",
    "label": "真人短剧"
  },
  {
    "id": "heiliao",
    "label": "黑料"
  },
  {
    "id": "brand",
    "label": "厂牌专区"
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

var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36",
  DEFAULT_BASE = "https://hddj.tv",
  DEFAULT_PAGE_SIZE = 20,
  BUCKET_COUNT = 4,
  BUCKET_LIMIT = 250,
  VIP_CACHE_KEY = "vipset_v1",
  VIP_CACHE_TTL = 432e5,
  VIP_PAGES = 20;
function getBaseUrl() {
  var t = host.info && Array.isArray(host.info.origins) && host.info.origins[0] || DEFAULT_BASE;
  return String(host.info && host.info.baseUrl || t).replace(/\/+$/, "");
}
function absHttpsUrl(t) {
  var e = String(t || "").trim();
  return e ? 0 === e.indexOf("//") ? "https:" + e : "/" === e.charAt(0) ? getBaseUrl() + e : e.replace(/^http:\/\//i, "https://") : "";
}
function splitCover(t) {
  var e = String(t || "").trim();
  if (!e) return {
    cover: "",
    fallbacks: []
  };
  var r = e.indexOf("#");
  if (-1 === r) return {
    cover: absHttpsUrl(e),
    fallbacks: []
  };
  var n = [];
  if ("fb=" === e.slice(r + 1, r + 4)) try {
    n.push(absHttpsUrl(decodeURIComponent(e.slice(r + 4))));
  } catch (t) {}
  return {
    cover: absHttpsUrl(e.slice(0, r)),
    fallbacks: n.filter(Boolean)
  };
}
function toInt(t, e) {
  var r = parseInt(t, 10);
  return isNaN(r) ? e || 0 : r;
}
function makeUserError(t) {
  var e = new Error(String(t || "请求失败"));
  return e.code = "APP_ERROR", e;
}
function pickText(t) {
  return t ? String(t.text || "").trim() : "";
}
function pickAttr(t, e) {
  if (!t || !t.attrs) return "";
  var r = t.attrs[e];
  return null == r ? "" : String(r).trim();
}
function parseCountText(t) {
  var e = String(t || "").trim();
  if (!e) return 0;
  var r = e.match(/([0-9]+(?:\.[0-9]+)?)\s*(亿|万|千)?/);
  if (!r) return 0;
  var n = parseFloat(r[1]);
  if (isNaN(n)) return 0;
  var a = r[2] || "",
    i = 1;
  return "千" === a ? i = 1e3 : "万" === a ? i = 1e4 : "亿" === a && (i = 1e8), Math.round(n * i);
}
var _idToSlug = Object.create(null),
  _slugToId = Object.create(null);
function slugToId(t) {
  var e = String(t || "").trim();
  if (!e) return 0;
  var r = host.crypto.sha256Hex(e),
    n = parseInt(r.slice(0, 13), 16);
  return (!Number.isSafeInteger(n) || n <= 0) && (n = parseInt(r.slice(13, 26), 16)), (!Number.isSafeInteger(n) || n <= 0) && (n = 1), n;
}
function bucketKey(t) {
  var e = t % BUCKET_COUNT;
  return e < 0 && (e = -e), "idmap_" + e;
}
function loadBucket(t) {
  try {
    var e = host.storage.get(t);
    if (!e) return [];
    var r = JSON.parse(String(e));
    return Array.isArray(r) ? r : [];
  } catch (t) {
    return [];
  }
}
function saveBucket(t, e) {
  try {
    host.storage.set(t, JSON.stringify(e.slice(-BUCKET_LIMIT)));
  } catch (t) {}
}
function rememberMapping(t, e) {
  var r = String(t),
    n = String(e || "").trim();
  if (n && Number.isSafeInteger(Number(r)) && !(Number(r) <= 0)) {
    _idToSlug[r] = n, _slugToId[n] = Number(r);
    for (var a = bucketKey(Number(r)), i = loadBucket(a), o = !1, s = 0; s < i.length; s++) if (i[s] && Number(i[s][0]) === Number(r)) {
      i[s] = [Number(r), n], o = !0;
      break;
    }
    o || i.push([Number(r), n]), saveBucket(a, i);
  }
}
function lookupSlugById(t) {
  var e = String(t);
  if (_idToSlug[e]) return _idToSlug[e];
  for (var r = loadBucket(bucketKey(Number(e))), n = 0; n < r.length; n++) if (r[n] && Number(r[n][0]) === Number(e) && r[n][1]) {
    var a = String(r[n][1]);
    return _idToSlug[e] = a, _slugToId[a] = Number(e), a;
  }
  return "";
}
function resolveIdForSlug(t) {
  var e = String(t || "").trim();
  if (!e) return 0;
  if (_slugToId[e]) return _slugToId[e];
  var r = slugToId(e);
  return rememberMapping(r, e), r;
}
function ensureValidId(t) {
  var e = Number(t);
  if (!Number.isSafeInteger(e) || e <= 0) throw makeUserError("无效影片编号");
  return e;
}
function fetchHtmlAsync(t) {
  var e = absHttpsUrl(t);
  return e ? host.fetchAsync({
    url: e,
    method: "GET",
    timeoutMs: 12e3,
    headers: {
      "User-Agent": UA,
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.6",
      Referer: getBaseUrl() + "/"
    }
  }).then(function (t) {
    if (!t || !t.ok) throw new Error("HTTP " + (t ? t.status : "0"));
    return String(t.text || "");
  }) : Promise.reject(new Error("缺少请求地址"));
}
var _vipSet = null;
function collectSlugsFromHtml(t) {
  for (var e, r = [], n = Object.create(null), a = /\/series\/details\/([A-Za-z0-9_-]+)\.html/g; e = a.exec(String(t || ""));) {
    var i = e[1];
    n[i] || (n[i] = 1, r.push(i));
  }
  return r;
}
function readVipCache() {
  try {
    var t = host.storage.get(VIP_CACHE_KEY);
    if (!t) return null;
    var e = JSON.parse(String(t));
    if (!e || !Array.isArray(e.slugs)) return null;
    if (Date.now() - Number(e.ts || 0) > VIP_CACHE_TTL) return null;
    for (var r = Object.create(null), n = 0; n < e.slugs.length; n++) r[String(e.slugs[n])] = 1;
    return r;
  } catch (t) {
    return null;
  }
}
function writeVipCache(t) {
  try {
    host.storage.set(VIP_CACHE_KEY, JSON.stringify({
      ts: Date.now(),
      slugs: t
    }));
  } catch (t) {}
}
function loadVipSet() {
  if (_vipSet) return Promise.resolve(_vipSet);
  var t = readVipCache();
  if (t) return _vipSet = t, Promise.resolve(t);
  for (var e = [], r = 1; r <= VIP_PAGES; r++) e.push(r);
  return Promise.all(e.map(function (t) {
    return fetchHtmlAsync(t > 1 ? "/category/vip-zone/page/" + t + "/" : "/category/vip-zone/").then(function (t) {
      return collectSlugsFromHtml(t);
    }).catch(function () {
      return [];
    });
  })).then(function (t) {
    for (var e = Object.create(null), r = [], n = 0; n < t.length; n++) for (var a = 0; a < t[n].length; a++) {
      var i = t[n][a];
      e[i] || (e[i] = 1, r.push(i));
    }
    return _vipSet = e, r.length && writeVipCache(r), _vipSet;
  });
}
function isVipSlug(t) {
  return !(!_vipSet || !_vipSet[String(t || "")]);
}
var CATEGORIES = [{
    id: "yuandou",
    name: "独家原创"
  }, {
    id: "up-zhubo",
    name: "博主专区"
  }, {
    id: "mgdj",
    name: "魔改短剧"
  }, {
    id: "ai",
    name: "AI漫剧"
  }, {
    id: "erciyuan",
    name: "二次元"
  }, {
    id: "real",
    name: "真人短剧"
  }, {
    id: "heiliao",
    name: "黑料"
  }, {
    id: "brand",
    name: "厂牌专区"
  }],
  VIDEO_TAGS = [{
    name: "都市",
    slug: "doushi"
  }, {
    name: "系统",
    slug: "xitong"
  }, {
    name: "重生",
    slug: "chongsheng"
  }, {
    name: "穿越",
    slug: "chuanyue"
  }, {
    name: "逆袭",
    slug: "nixi"
  }, {
    name: "玄幻",
    slug: "xuanhuan"
  }, {
    name: "修仙",
    slug: "xiuxian"
  }, {
    name: "古装",
    slug: "guzhuang"
  }, {
    name: "校园",
    slug: "xiaoyuan"
  }, {
    name: "豪门恩怨",
    slug: "haomenenyuan"
  }, {
    name: "虐恋",
    slug: "nuelian"
  }, {
    name: "调教",
    slug: "tiaojiao"
  }, {
    name: "禁忌乱伦",
    slug: "jinji-luanlun"
  }, {
    name: "强制爱",
    slug: "t16fdf75"
  }, {
    name: "角色扮演",
    slug: "t409c5546"
  }, {
    name: "女仆",
    slug: "nvpu"
  }, {
    name: "老师",
    slug: "laoshi"
  }, {
    name: "明星",
    slug: "mingxing"
  }, {
    name: "巨乳",
    slug: "juru"
  }, {
    name: "少妇",
    slug: "tb7f96"
  }, {
    name: "单体",
    slug: "danti"
  }, {
    name: "合集",
    slug: "heji"
  }, {
    name: "魔改",
    slug: "mogai"
  }, {
    name: "游戏同人",
    slug: "youxi-tongren"
  }, {
    name: "乡村",
    slug: "xiangcun"
  }, {
    name: "职场",
    slug: "zhichang"
  }, {
    name: "同居",
    slug: "tongju"
  }, {
    name: "按摩",
    slug: "anmo"
  }, {
    name: "SM",
    slug: "sm"
  }],
  STORY_TAGS = [{
    name: "复婚",
    slug: "fuhun"
  }, {
    name: "大佬",
    slug: "dalao"
  }, {
    name: "太子",
    slug: "taizi"
  }, {
    name: "失忆",
    slug: "shiyi"
  }, {
    name: "夺舍",
    slug: "duoshe"
  }, {
    name: "契约",
    slug: "qiyue"
  }, {
    name: "婚姻",
    slug: "hunyin"
  }, {
    name: "学生",
    slug: "xuesheng"
  }, {
    name: "宫斗",
    slug: "gongdou"
  }, {
    name: "密室",
    slug: "mishi"
  }, {
    name: "寡妇",
    slug: "guafu"
  }, {
    name: "师妹",
    slug: "shimei"
  }, {
    name: "影后",
    slug: "yinghou"
  }, {
    name: "婆婆",
    slug: "popo"
  }, {
    name: "女仆",
    slug: "nvpu"
  }];
function allTagEntries() {
  var t = [],
    e = Object.create(null);
  function r(r, n) {
    for (var a = 0; a < r.length; a++) {
      var i = r[a],
        o = n + ":" + String(i.slug || "");
      i.name && i.slug && !e[o] && (e[o] = 1, t.push({
        name: String(i.name),
        slug: String(i.slug),
        kind: n,
        video_count: 0
      }));
    }
  }
  return r(VIDEO_TAGS, "video"), r(STORY_TAGS, "story"), t;
}
function findTagEntryByName(t) {
  var e = String(t || "").trim();
  if (!e) return null;
  for (var r = allTagEntries(), n = 0; n < r.length; n++) if (r[n].name === e) return r[n];
  for (var a = e.toLowerCase(), i = 0; i < r.length; i++) if (String(r[i].slug).toLowerCase() === a || String(r[i].name).toLowerCase() === a) return r[i];
  return null;
}
function buildTagPath(t, e) {
  var r = encodeURIComponent(t.slug);
  return "story" === t.kind ? e > 1 ? "/tag/" + r + "/page/" + e + "/" : "/tag/" + r + "/" : e > 1 ? "/video-tag/" + r + "/page/" + e + "/" : "/video-tag/" + r + "/";
}
function fetchTagPage(t, e) {
  return fetchHtmlAsync(buildTagPath(t, e)).then(function (r) {
    var n = parseCardsFromHtml(r);
    return !n.length && e > 1 ? fetchHtmlAsync(buildTagPath(t, 1)).then(function (t) {
      return {
        html: t,
        items: parseCardsFromHtml(t),
        fallback: !0
      };
    }) : n.length || 1 !== e || "video" !== t.kind ? {
      html: r,
      items: n,
      fallback: !1
    } : fetchHtmlAsync(buildTagPath({
      name: t.name,
      slug: t.slug,
      kind: "story"
    }, 1)).then(function (t) {
      return {
        html: t,
        items: parseCardsFromHtml(t),
        fallback: !1
      };
    }).catch(function () {
      return {
        html: r,
        items: n,
        fallback: !1
      };
    });
  });
}
function normalizeCate(t) {
  var e = String(t || "").trim().toLowerCase();
  if (!e) return CATEGORIES[0].id;
  for (var r = 0; r < CATEGORIES.length; r++) if (CATEGORIES[r].id === e || CATEGORIES[r].name === String(t || "").trim()) return CATEGORIES[r].id;
  return /^[a-z0-9_-]{1,40}$/.test(e) ? e : CATEGORIES[0].id;
}
function extractVideoSlugFromHref(t) {
  var e = String(t || "").trim();
  if (!e) return "";
  var r = e.match(/\/series\/details\/([A-Za-z0-9_-]+)(?:\.html)?/i);
  return r ? r[1] : "";
}
function dedupeById(t) {
  for (var e = [], r = Object.create(null), n = 0; n < t.length; n++) {
    var a = t[n];
    a && a.id && !r[String(a.id)] && (r[String(a.id)] = 1, e.push(a));
  }
  return e;
}
function parseTagNames(t) {
  for (var e = [], r = host.htmlQuery(String(t || ""), "a[href^='/video-tag/']"), n = 0; n < r.length; n++) {
    var a = pickText(r[n]);
    if (a && (-1 === e.indexOf(a) && e.push(a), e.length >= 6)) break;
  }
  return e;
}
function parseCardFromAnchor(t, e) {
  var r = extractVideoSlugFromHref(pickAttr(t, "href"));
  if (!r) return null;
  if (e && e[r]) return null;
  var n = resolveIdForSlug(r);
  if (!n) return null;
  var a = String(t.html || ""),
    i = pickText(t) || pickAttr(t, "title") || pickAttr(t, "aria-label"),
    o = host.htmlQuery(a, "img")[0],
    s = "";
  (o && (s = pickAttr(o, "data-original") || pickAttr(o, "data-src") || pickAttr(o, "data-lazy") || pickAttr(o, "src") || pickAttr(o, "data-url")), i) || (i = pickText(host.htmlQuery(a, "h3, h4, .title, .name, .video-title, .card-title")[0]));
  (i = String(i || "").replace(/\s+/g, " ").trim()) || (i = "短剧 " + r.slice(-6));
  var u = String(t.text || "").replace(/\s+/g, " "),
    l = 0,
    c = u.match(/([0-9]+(?:\.[0-9]+)?\s*(?:亿|万|千)?)\s*热度/);
  c && (l = parseCountText(c[1]));
  var g = 1,
    m = u.match(/更新至\s*(\d+)\s*集/);
  m && (g = Math.max(1, toInt(m[1], 1)));
  var h = splitCover(s),
    f = {
      id: n,
      title: i,
      cover: h.cover,
      description: "",
      tags: [],
      score: 0,
      episode_count: g,
      total_episodes: g,
      hot: l,
      like_count: 0,
      collect_count: 0,
      comment_count: 0,
      is_finished: !1,
      is_original: 0
    };
  return h.fallbacks.length && (f.cover_fallbacks = h.fallbacks), f;
}
function parseCardsFromHtml(t, e) {
  for (var r = host.htmlQuery(String(t || ""), "a[href*='/series/details/']"), n = [], a = 0; a < r.length; a++) {
    var i = parseCardFromAnchor(r[a], e);
    i && n.push(i);
  }
  return dedupeById(n);
}
function parseArticleCards(t, e) {
  for (var r = host.htmlQuery(String(t || ""), "article.dm-card"), n = [], a = 0; a < r.length; a++) {
    var i = String(r[a].html || ""),
      o = host.htmlQuery(i, "a.dm-card-cover")[0] || host.htmlQuery(i, "h3.dm-card-title a")[0];
    if (o) {
      var s = extractVideoSlugFromHref(pickAttr(o, "href"));
      if (s && (!e || !e[s])) {
        var u = resolveIdForSlug(s);
        if (u) {
          var l = host.htmlQuery(i, "img.dm-card-img")[0] || host.htmlQuery(i, "img")[0],
            c = "";
          l && (c = pickAttr(l, "data-src") || pickAttr(l, "src") || pickAttr(l, "data-original"));
          var g = pickText(host.htmlQuery(i, "h3.dm-card-title a")[0] || host.htmlQuery(i, "h3 a")[0]) || pickAttr(o, "aria-label") || "短剧 " + s.slice(-6);
          g = String(g).replace(/\s+/g, " ").trim();
          var m = host.htmlQuery(i, ".dm-card-heat-text")[0],
            h = parseCountText(pickText(m) || pickAttr(m, "title"));
          if (!h) {
            var f = String(r[a].text || "").match(/([0-9]+(?:\.[0-9]+)?\s*(?:亿|万|千)?)\s*热度/);
            f && (h = parseCountText(f[1]));
          }
          var p = 1,
            d = (pickText(host.htmlQuery(i, ".dm-ep-badge")[0]) || String(r[a].text || "")).match(/(?:更新至|全)\s*(\d+)\s*集/);
          d && (p = Math.max(1, toInt(d[1], 1)));
          var v = splitCover(c),
            S = {
              id: u,
              video_id: u,
              title: g,
              cover: v.cover,
              description: "",
              tags: [],
              score: 0,
              episode_count: p,
              total_episodes: p,
              hot: h,
              like_count: 0,
              collect_count: 0,
              comment_count: 0,
              is_finished: !1,
              is_original: 0,
              _slug: s
            };
          v.fallbacks.length && (S.cover_fallbacks = v.fallbacks), n.push(S);
        }
      }
    }
  }
  return dedupeById(n);
}
function extractMetaContent(t, e) {
  for (var r = host.htmlQuery(String(t || ""), "meta[property='" + e + "'], meta[name='" + e + "']"), n = 0; n < r.length; n++) {
    var a = pickAttr(r[n], "content");
    if (a) return a;
  }
  return "";
}
function extractTitleFromDetail(t) {
  var e = pickText(host.htmlQuery(String(t || ""), "h1")[0]);
  if (e) return e.replace(/\s*[-_|｜].*$/, "").trim() || e;
  var r = extractMetaContent(t, "og:title");
  if (r) return String(r).replace(/\s*[-_|｜].*$/, "").trim() || r;
  var n = String(t || "").match(/<title>([^<]+)<\/title>/i);
  return n ? String(n[1]).replace(/\s*[-_|｜].*$/, "").trim() : "";
}
function extractDescription(t) {
  var e = extractMetaContent(t, "og:description") || extractMetaContent(t, "description");
  if (e) return String(e).trim();
  for (var r = host.htmlQuery(String(t || ""), ".description, .desc, .intro, .summary, .video-desc, [class*='desc']"), n = 0; n < r.length; n++) {
    var a = pickText(r[n]);
    if (a && a.length > 8) return a;
  }
  return "";
}
function extractCoverFromDetail(t) {
  var e = extractMetaContent(t, "og:image") || extractMetaContent(t, "twitter:image");
  if (e) return absHttpsUrl(e);
  for (var r = host.htmlQuery(String(t || ""), "img[src], img[data-src], img[data-original]"), n = 0; n < r.length; n++) {
    var a = pickAttr(r[n], "data-original") || pickAttr(r[n], "data-src") || pickAttr(r[n], "src");
    if (a && !/logo|icon|avatar|favicon|qrcode/i.test(a)) return absHttpsUrl(a);
  }
  return "";
}
function extractHot(t) {
  var e = String(t || "").match(/([0-9]+(?:\.[0-9]+)?\s*(?:亿|万|千)?)\s*热度/);
  return e ? parseCountText(e[1]) : 0;
}
function extractDurationSeconds(t) {
  var e = String(t || ""),
    r = e.match(/"duration"\s*:\s*(\d+)/i);
  return r ? Math.max(0, toInt(r[1], 0)) : (r = e.match(/时长[^0-9]{0,6}(\d+)\s*分(?:钟)?/)) ? Math.max(0, 60 * toInt(r[1], 0)) : (r = e.match(/时长[^0-9]{0,6}(\d+)\s*秒/)) ? Math.max(0, toInt(r[1], 0)) : 0;
}
function parseEpisodePayInfo(t) {
  for (var e, r = String(t || ""), n = /<a\b[^>]*class="[^"]*dm-ep[^"]*"[^>]*>/gi, a = [], i = Object.create(null), o = !1; e = n.exec(r);) {
    var s = e[0],
      u = s.match(/data-ep="(\d+)"/i);
    if (u) {
      var l = toInt(u[1], 0);
      if (!(l <= 0 || i[l])) {
        i[l] = 1;
        var c = s.match(/data-ep-free="([01])"/i),
          g = s.match(/data-pay-method="([^"]*)"/i),
          m = s.match(/title="([^"]*)"/i),
          h = g ? String(g[1] || "") : "";
        "vip" !== h && -1 === s.indexOf("dm-ep-vip") || (o = !0), a.push({
          ep: l,
          free: !!c && "1" === String(c[1]),
          pay: h,
          title: m ? String(m[1] || "").trim() : ""
        });
      }
    }
  }
  if (a.sort(function (t, e) {
    return t.ep - e.ep;
  }), !a.length) {
    var f = r.match(/更新至\s*(\d+)\s*集/);
    if (f) for (var p = Math.max(1, toInt(f[1], 1)), d = 1; d <= p; d++) a.push({
      ep: d,
      free: 1 === d,
      pay: "",
      title: ""
    });
  }
  return {
    episodes: a,
    hasVip: o
  };
}
function buildEpisodesFromInfo(t) {
  for (var e = [], r = 0; r < t.episodes.length; r++) {
    var n = t.episodes[r];
    "vip" !== n.pay && e.push({
      ep_num: n.ep,
      title: "第" + n.ep + "集" + ("coin" === n.pay ? "（金币）" : ""),
      duration: 0,
      status: 1
    });
  }
  return e.length || e.push({
    ep_num: 1,
    title: "第1集",
    duration: 0,
    status: 1
  }), e;
}
function hasNextPageHint(t, e) {
  var r = String(t || "");
  return !!r && (-1 !== r.indexOf("/page/" + (e + 1)) || -1 !== r.indexOf("page=" + (e + 1)) || !!/下一页|下一頁|Next|&raquo;|››/.test(r));
}
function buildPagination(t, e, r, n) {
  var a = hasNextPageHint(n, t) && r.length > 0;
  return {
    page: t,
    pages: a ? t + 1 : t,
    size: e,
    total: (t - 1) * e + r.length + (a ? 1 : 0)
  };
}
function normalizeKeyword(t) {
  return String(t || "").replace(/\s+/g, " ").trim();
}
function filterItemsByKeyword(t, e) {
  var r = normalizeKeyword(e).toLowerCase();
  if (!r) return t || [];
  for (var n = [], a = 0; a < (t || []).length; a++) {
    var i = t[a];
    -1 !== (String(i.title || "") + " " + String(i.description || "") + " " + (i.tags || []).join(" ")).toLowerCase().indexOf(r) && n.push(i);
  }
  return n;
}
function fetchHomePage(t) {
  var e = t > 1 ? "/page/" + t : "/";
  return loadVipSet().then(function (r) {
    return fetchHtmlAsync(e).then(function (e) {
      var n = parseCardsFromHtml(e, r);
      return !n.length && t > 1 ? fetchHtmlAsync("/").then(function (t) {
        return {
          html: t,
          items: parseCardsFromHtml(t, r),
          fallback: !0
        };
      }) : {
        html: e,
        items: n,
        fallback: !1
      };
    });
  });
}
function fetchCategoryPage(t, e) {
  var r = "/category/" + encodeURIComponent(t) + "/",
    n = e > 1 ? r + "page/" + e + "/" : r;
  return loadVipSet().then(function (t) {
    return fetchHtmlAsync(n).then(function (n) {
      var a = parseCardsFromHtml(n, t);
      return !a.length && e > 1 ? fetchHtmlAsync(r).then(function (e) {
        return {
          html: e,
          items: parseCardsFromHtml(e, t),
          fallback: !0
        };
      }) : {
        html: n,
        items: a,
        fallback: !1
      };
    });
  });
}
var _hotCache = null;
function fetchHotPool() {
  if (_hotCache) return Promise.resolve(_hotCache);
  var t = [fetchHtmlAsync("/"), fetchHtmlAsync("/category/yuandou/"), fetchHtmlAsync("/category/mgdj/"), fetchHtmlAsync("/category/real/"), fetchHtmlAsync("/category/ai/")];
  return loadVipSet().then(function (e) {
    return Promise.all(t.map(function (t) {
      return t.then(function (t) {
        return parseArticleCards(t, e);
      }).catch(function () {
        return [];
      });
    })).then(function (t) {
      for (var e = [], r = Object.create(null), n = 0; n < t.length; n++) for (var a = 0; a < t[n].length; a++) {
        var i = t[n][a],
          o = String(i._slug || i.id);
        r[o] || (r[o] = 1, e.push(i));
      }
      return e.sort(function (t, e) {
        return (e.hot || 0) - (t.hot || 0);
      }), _hotCache = e, e;
    });
  });
}
module.exports = {
  init: function () {
    return {
      ok: !0
    };
  },
  home: function (t) {
    var e = Math.max(1, toInt(t && t.page, 1)),
      r = Math.min(40, Math.max(1, toInt(t && t.size, DEFAULT_PAGE_SIZE)));
    return fetchHomePage(e).then(function (t) {
      var n = Array.isArray(t.items) ? t.items : [];
      return t.fallback && e > 1 ? {
        items: [],
        pagination: {
          page: e,
          pages: e - 1,
          size: r,
          total: (e - 1) * r
        }
      } : (n.length > r && (n = n.slice(0, r)), {
        items: n,
        pagination: buildPagination(e, r, n, t.html)
      });
    });
  },
  search: function (t) {
    var e = normalizeKeyword(t && t.q),
      r = Math.max(1, toInt(t && t.page, 1)),
      n = Math.min(40, Math.max(1, toInt(t && t.size, DEFAULT_PAGE_SIZE)));
    return e ? loadVipSet().then(function (t) {
      return fetchHtmlAsync("/search/?keyword=" + encodeURIComponent(e) + "&page=" + r).then(function (a) {
        var i = parseCardsFromHtml(a, t),
          o = filterItemsByKeyword(i, e);
        (i = o.length > 0 ? o : []).length > n && (i = i.slice(0, n));
        var s = buildPagination(r, n, i, a);
        return r > 1 && 0 === i.length && (s = {
          page: r,
          pages: r - 1,
          size: n,
          total: (r - 1) * n
        }), {
          keyword: e,
          items: i,
          pagination: s
        };
      });
    }) : {
      keyword: "",
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: n,
        total: 0
      }
    };
  },
  category: function (t) {
    var e = normalizeCate(t && t.cate),
      r = Math.max(1, toInt(t && t.page, 1)),
      n = Math.min(40, Math.max(1, toInt(t && t.size, DEFAULT_PAGE_SIZE)));
    return fetchCategoryPage(e, r).then(function (t) {
      var e = Array.isArray(t.items) ? t.items : [];
      return t.fallback && r > 1 ? {
        items: [],
        pagination: {
          page: r,
          pages: r - 1,
          size: n,
          total: (r - 1) * n
        }
      } : (e.length > n && (e = e.slice(0, n)), {
        items: e,
        pagination: buildPagination(r, n, e, t.html)
      });
    });
  },
  tags: function () {
    for (var t = [], e = 0; e < VIDEO_TAGS.length; e++) t.push({
      name: VIDEO_TAGS[e].name,
      slug: VIDEO_TAGS[e].slug,
      video_count: 0
    });
    for (var r = [], n = 0; n < STORY_TAGS.length; n++) r.push({
      name: STORY_TAGS[n].name,
      slug: STORY_TAGS[n].slug,
      video_count: 0
    });
    return {
      categories: [{
        id: "video-tag",
        name: "题材标签",
        tags: t
      }, {
        id: "story-tag",
        name: "剧情标签",
        tags: r
      }]
    };
  },
  hotTags: function () {
    for (var t = ["都市", "重生", "系统", "穿越", "玄幻", "校园", "虐恋", "豪门恩怨", "禁忌乱伦", "明星", "复婚", "大佬"], e = [], r = 0; r < t.length; r++) {
      var n = findTagEntryByName(t[r]);
      n && e.push({
        name: n.name,
        slug: n.slug,
        video_count: 0
      });
    }
    return {
      items: e
    };
  },
  tagVideos: function (t) {
    var e = String(t && t.tag || "").trim(),
      r = Math.max(1, toInt(t && t.page, 1)),
      n = Math.min(40, Math.max(1, toInt(t && t.size, DEFAULT_PAGE_SIZE))),
      a = findTagEntryByName(e);
    if (!a) {
      if (!e) return {
        items: [],
        pagination: {
          page: 1,
          pages: 0,
          size: n,
          total: 0
        }
      };
      a = {
        name: e,
        slug: e,
        kind: "video"
      };
    }
    return loadVipSet().then(function (t) {
      return fetchTagPage(a, r).then(function (e) {
        for (var i = Array.isArray(e.items) ? e.items : [], o = [], s = 0; s < i.length; s++) {
          var u = lookupSlugById(i[s].id);
          t && u && t[u] || o.push(i[s]);
        }
        return i = o, e.fallback && r > 1 ? {
          items: [],
          pagination: {
            page: r,
            pages: r - 1,
            size: n,
            total: (r - 1) * n
          }
        } : (i.length > n && (i = i.slice(0, n)), {
          tag: {
            name: a.name,
            slug: a.slug
          },
          items: i,
          pagination: buildPagination(r, n, i, e.html)
        });
      });
    });
  },
  rank: function (t) {
    var e = String(t && t.kind || "hot").trim() || "hot";
    return fetchHotPool().then(function (t) {
      var r = t.slice(0);
      "new" === e ? r = t.slice(0) : r.sort(function (t, e) {
        return (e.hot || 0) - (t.hot || 0);
      }), r.length > 20 && (r = r.slice(0, 20));
      for (var n = [], a = 0; a < r.length; a++) {
        var i = r[a],
          o = {
            video_id: i.id,
            id: i.id,
            title: i.title,
            cover: i.cover,
            description: i.description || "",
            tags: i.tags || [],
            hot: i.hot || 0,
            episode_count: i.episode_count || 1
          };
        i.cover_fallbacks && i.cover_fallbacks.length && (o.cover_fallbacks = i.cover_fallbacks), n.push(o);
      }
      return {
        type: e,
        items: n
      };
    });
  },
  searchHot: function () {
    return fetchHotPool().then(function (t) {
      for (var e = [], r = 0; r < t.length && e.length < 10; r++) {
        var n = t[r];
        e.push({
          video_id: n.id,
          title: n.title,
          plays: n.hot || 0
        });
      }
      return {
        items: e
      };
    });
  },
  detail: function (t) {
    var e = ensureValidId(t && t.id),
      r = lookupSlugById(e);
    if (!r) throw makeUserError("未找到该影片（请先从列表或搜索进入）");
    return fetchHtmlAsync("/series/details/" + r + ".html").then(function (t) {
      var r = parseEpisodePayInfo(t);
      if (r.hasVip) throw makeUserError("该短剧为会员专享内容，已按设置屏蔽");
      var n = extractTitleFromDetail(t);
      if (!n) throw makeUserError("未找到该影片");
      var a = extractDescription(t),
        i = extractCoverFromDetail(t),
        o = parseTagNames(t),
        s = extractHot(t),
        u = buildEpisodesFromInfo(r);
      return {
        id: e,
        title: n,
        description: a,
        cover: i,
        tags: o,
        score: 0,
        episode_count: u.length,
        total_episodes: u.length,
        episodes: u,
        counts: {
          like: 0,
          collect: 0,
          comment: 0,
          hot: s
        },
        author: {
          id: 1,
          name: "官方",
          avatar: ""
        },
        duration: extractDurationSeconds(t),
        is_finished: /完结|已完结/.test(String(t || "")),
        is_original: 0
      };
    });
  },
  playback: function (t) {
    var e = ensureValidId(t && t.id),
      r = Math.max(1, toInt(t && t.ep, 1)),
      n = lookupSlugById(e);
    if (!n) throw makeUserError("未找到该影片（请先从列表或搜索进入）");
    return fetchHtmlAsync("/series/details/" + n + ".html").then(function (t) {
      var a = parseEpisodePayInfo(t);
      if (a.hasVip) throw makeUserError("该短剧为会员专享内容，已按设置屏蔽");
      for (var i = null, o = 0; o < a.episodes.length; o++) if (a.episodes[o].ep === r) {
        i = a.episodes[o];
        break;
      }
      if (!i) throw makeUserError("该集不存在或暂未更新");
      if ("vip" === i.pay) throw makeUserError("该集为会员专享内容，已按设置屏蔽");
      if ("coin" === i.pay) throw makeUserError("该集需要金币解锁，当前源暂不支持付费购买");
      var s = getBaseUrl() + "/play/" + n + "/" + r + ".m3u8";
      return host.fetchAsync({
        url: s,
        method: "GET",
        timeoutMs: 12e3,
        headers: {
          "User-Agent": UA,
          Accept: "application/vnd.apple.mpegurl,application/x-mpegURL,*/*",
          Referer: getBaseUrl() + "/series/details/" + n + ".html"
        }
      }).then(function (t) {
        var n = t ? t.status : 0,
          a = String(t && t.text || "");
        if (401 === n || 402 === n || 403 === n) throw makeUserError("该剧集需要会员或金币解锁，暂不支持播放");
        if (!t || !t.ok) throw makeUserError("播放地址获取失败（HTTP " + n + "）");
        if (-1 === a.indexOf("#EXTM3U")) throw makeUserError("未获取到有效播放流（可能需要会员或金币解锁）");
        return {
          id: e,
          ep: r,
          title: "第" + r + "集",
          duration: 0,
          video_url: s,
          streams: {
            main: s
          },
          headers: {
            Referer: getBaseUrl() + "/",
            "User-Agent": UA
          }
        };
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