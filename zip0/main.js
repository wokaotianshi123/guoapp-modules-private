(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "zip0";
var __hgInfo = {
  "name": "ZIP0 影视",
  "origins": [
    "https://zip0.com"
  ],
  "mediaOrigins": [
    "https://zip0.com",
    "https://*.zuidapic.com",
    "https://*.zuidazym3u8.com",
    "https://*.tscjzy.com",
    "https://*.imgzy360.com",
    "https://*.wujintupian.com",
    "https://*.maowushi.com",
    "https://ynztctv.com",
    "https://bfikuncdn.com",
    "https://*.bfikuncdn.com",
    "https://kkzycdn.com",
    "https://*.kkzycdn.com",
    "https://*.mdzypic.com",
    "https://*.modujx14.com",
    "https://*.modujx17.com",
    "https://*.ry-pic.com",
    "https://ry-pic.com",
    "https://*.ryzypics.com",
    "https://*.ryplay1.com",
    "https://*.ryplay4.com",
    "https://*.ryplay7.com",
    "https://*.ryplay10.com",
    "https://*.ryplay14.com",
    "https://*.ryiplay18.com",
    "https://*.dytt-tupian.com",
    "https://*.dytt-film.com",
    "https://*.dytt-kan.com",
    "https://*.dyttzyv.com",
    "https://*.feifeixiang.com",
    "https://*.feifei-play.com",
    "https://*.ffzy-bofang.com",
    "https://*.jisuimage.com",
    "https://*.jisuzyv.com",
    "https://*.bfp261112.com",
    "https://*.bvvvvvvvvv1f.com",
    "https://*.fengbao14.com",
    "https://*.fengbao15.com",
    "https://*.lzipic.com",
    "https://*.lzp261118.com",
    "https://*.lzcdn2.com",
    "https://*.lfthirtytwo.com",
    "https://*.iyf.tv",
    "https://*.googleusercontent.com",
    "https://gravatar.com"
  ],
  "publishOrigins": [],
  "baseUrl": "https://zip0.com",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "direct"
};
var __hgChannels = [
  {
    "id": "movie",
    "label": "电影"
  },
  {
    "id": "tv",
    "label": "电视剧"
  },
  {
    "id": "short",
    "label": "短剧"
  },
  {
    "id": "variety",
    "label": "综艺"
  },
  {
    "id": "anime",
    "label": "动漫"
  },
  {
    "id": "documentary",
    "label": "纪录片"
  },
  {
    "id": "sports",
    "label": "体育"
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

var SITE_BASE = "https://zip0.com",
  UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36",
  SOURCE_CODES = {
    dyttzy: 1,
    ruyi: 2,
    bfzy: 3,
    ffzy: 4,
    zy360: 5,
    jisu: 6,
    mdzy: 7,
    zuid: 8,
    ikun: 9,
    lzi: 10
  },
  CODE_TO_SOURCE = {
    1: "dyttzy",
    2: "ruyi",
    3: "bfzy",
    4: "ffzy",
    5: "zy360",
    6: "jisu",
    7: "mdzy",
    8: "zuid",
    9: "ikun",
    10: "lzi"
  },
  SOURCE_LABELS = {
    dyttzy: "线路 1",
    ruyi: "线路 2",
    bfzy: "线路 3",
    ffzy: "线路 4",
    zy360: "线路 5",
    jisu: "线路 6",
    mdzy: "线路 7",
    zuid: "线路 8",
    ikun: "线路 9",
    lzi: "线路 10"
  },
  SOURCE_PRIORITY = {
    zy360: 1,
    zuid: 2,
    mdzy: 3,
    ikun: 4,
    ruyi: 5,
    ffzy: 6,
    dyttzy: 7,
    jisu: 8,
    bfzy: 9,
    lzi: 10
  },
  RELIABLE_SOURCES = ["zy360", "zuid", "mdzy", "ikun"],
  RELIABLE_SOURCE_SET = {
    zy360: !0,
    zuid: !0,
    mdzy: !0,
    ikun: !0
  },
  SEARCH_SOURCES = ["zy360", "mdzy", "ikun", "zuid", "ruyi", "ffzy"],
  AREA_MATCHERS = {
    mainland: /大陆|内地|中国(?!香港|台湾|澳门)/,
    "hong-kong": /香港|港台/,
    taiwan: /台湾|港台/,
    japan: /日本|日韩/,
    korea: /韩国|南韩|日韩/,
    western: /美国|英国|法国|德国|加拿大|澳大利亚|西班牙|意大利|俄罗斯|欧美|欧洲|巴西|墨西哥|瑞典|丹麦|挪威|荷兰|比利时|波兰|瑞士|奥地利|爱尔兰|新西兰/,
    thailand: /泰国/,
    india: /印度/
  };
function matchesAreaFilter(e, r) {
  if (!r || "all" === r) return !0;
  var t = String(e && e.area || "") + " " + String(e && e.category || "");
  if ("other" === r) {
    for (var a = Object.keys(AREA_MATCHERS), n = 0; n < a.length; n++) if (AREA_MATCHERS[a[n]].test(t)) return !1;
    return !0;
  }
  var i = AREA_MATCHERS[r];
  return !i || i.test(t);
}
function isProblematicStreamUrl(e, source) {
  var r = String(source || "").toLowerCase();
  if ("bfzy" === r || "lzi" === r || "jisu" === r || "dyttzy" === r) return !0;
  var t = String(e || "").toLowerCase();
  return t.indexOf("dyttzyv.com") >= 0 || t.indexOf("dytt-kan.com") >= 0 || t.indexOf("dytt-film.com") >= 0 || t.indexOf("svip.ryplay") >= 0 || t.indexOf("feifei-play.com") >= 0 || t.indexOf("ffzy-play.com") >= 0 || t.indexOf("fengbao") >= 0 || t.indexOf("bvvvvvvvvv") >= 0 || t.indexOf("lzcdn") >= 0 || t.indexOf("lfthirtytwo") >= 0 || t.indexOf("jisuzyv.com") >= 0;
}
var ID_STRIDE = 1e9,
  HASH_ID_BASE = 1e11,
  ID_BUCKETS = 4,
  MAX_IDS_PER_BUCKET = 250,
  _idBucketCache = {},
  _idBucketDirty = {},
  AVATAR_COLORS = ["#f97316", "#ec4899", "#8b5cf6", "#06b6d4", "#10b981", "#eab308", "#ef4444", "#3b82f6"],
  DEFAULT_SF_HASHES = {
    sourceCatalog: "8fa43bc249007c84c4782b4237f5181449e18cd1723d5656f5f3c45c42e2daab",
    searchSource: "924908a6328d92c97055b1d048defe7b4f8102dee6907ac36be30470204c7535",
    categorySource: "7e1a065dd0c4f105c2195db3af705adf30b75b211920223f5e3f9e62024916a0",
    recentUpdates: "b42ee085174093515a801f91174a8e544266b579c62db3cecc6d13f99a17dd1d",
    videoDetail: "75b7f04db7f68591c58cd4cbf1a827b99ed16ccbe2e203c1af2d34358cab97df",
    altRelated: "a406c5547c83f4497d0bfc2c25bba7383721c724b5b695d7fe56f3f6e22e7710"
  },
  SSR_CATEGORIES = {
    movie: !0,
    tv: !0,
    short: !0,
    variety: !0,
    documentary: !0,
    sports: !0
  },
  VALID_AREAS = {
    mainland: !0,
    "hong-kong": !0,
    taiwan: !0,
    japan: !0,
    korea: !0,
    western: !0,
    thailand: !0,
    india: !0,
    other: !0
  },
  TAG_GROUPS = [{
    code: "genre",
    name: "电影题材",
    items: [["科幻片", "scifi", 600], ["动作片", "action", 800], ["剧情片", "drama", 1200], ["喜剧片", "comedy", 700], ["爱情片", "romance", 500], ["恐怖片", "horror", 500], ["战争片", "war", 300], ["动画片", "animation", 400]]
  }, {
    code: "series",
    name: "剧集与动漫",
    items: [["国产剧", "cn-tv", 1e3], ["欧美剧", "us-tv", 900], ["日本剧", "jp-tv", 500], ["韩国剧", "kr-tv", 500], ["泰国剧", "th-tv", 400], ["国产动漫", "cn-anime", 500], ["日本动漫", "jp-anime", 600], ["短剧", "short-drama", 1200]]
  }, {
    code: "area",
    name: "热门地区",
    items: [["大陆", "mainland", 1500], ["香港", "hong-kong", 600], ["台湾", "taiwan", 400], ["日本", "japan", 800], ["韩国", "korea", 700], ["欧美", "western", 1200], ["泰国", "thailand", 400], ["印度", "india", 300]]
  }],
  AREA_TAG_MAP = {
    大陆: "mainland",
    中国大陆: "mainland",
    香港: "hong-kong",
    中国香港: "hong-kong",
    台湾: "taiwan",
    中国台湾: "taiwan",
    日本: "japan",
    韩国: "korea",
    欧美: "western",
    美国: "western",
    泰国: "thailand",
    印度: "india"
  },
  GENRE_TO_CATEGORY = {
    科幻片: {
      cate: "movie",
      filter: "科幻"
    },
    动作片: {
      cate: "movie",
      filter: "动作"
    },
    剧情片: {
      cate: "movie",
      filter: "剧情"
    },
    喜剧片: {
      cate: "movie",
      filter: "喜剧"
    },
    爱情片: {
      cate: "movie",
      filter: "爱情"
    },
    恐怖片: {
      cate: "movie",
      filter: "恐怖"
    },
    战争片: {
      cate: "movie",
      filter: "战争"
    },
    动画片: {
      cate: "movie",
      filter: "动画"
    },
    国产剧: {
      cate: "tv",
      area: "mainland"
    },
    欧美剧: {
      cate: "tv",
      area: "western"
    },
    日本剧: {
      cate: "tv",
      area: "japan"
    },
    韩国剧: {
      cate: "tv",
      area: "korea"
    },
    泰国剧: {
      cate: "tv",
      area: "thailand"
    },
    香港剧: {
      cate: "tv",
      area: "hong-kong"
    },
    台湾剧: {
      cate: "tv",
      area: "taiwan"
    },
    国产动漫: {
      cate: "anime",
      filter: "国"
    },
    日本动漫: {
      cate: "anime",
      filter: "日"
    },
    短剧: {
      cate: "short"
    },
    大陆综艺: {
      cate: "variety",
      area: "mainland"
    },
    港台综艺: {
      cate: "variety",
      area: "hong-kong"
    },
    日韩综艺: {
      cate: "variety",
      area: "japan"
    },
    纪录片: {
      cate: "documentary"
    },
    体育: {
      cate: "sports"
    }
  };
function siteOrigin() {
  var e = String(host.info && host.info.baseUrl || SITE_BASE).replace(/\/+$/, "");
  return /^https:\/\/zip0\.com$/i.test(e) ? e : SITE_BASE;
}
function absHttpsUrl(e) {
  var r = String(e || "").trim();
  return r ? 0 === r.indexOf("//") ? "https:" + r : "/" === r.charAt(0) ? siteOrigin() + r : r.replace(/^http:\/\//i, "https://") : "";
}
function hashSafeInt(e) {
  for (var r = String(e || ""), t = 2166136261, a = 3735928559, n = 0; n < r.length; n++) {
    var i = r.charCodeAt(n);
    t = Math.imul(t ^ i, 16777619) >>> 0, a = Math.imul(a ^ i + 31 * n, 2246822519) >>> 0;
  }
  return HASH_ID_BASE + 4194304 * (4194303 & t) + (4194303 & a);
}
function loadIdBucket(e) {
  if (_idBucketCache[e]) return _idBucketCache[e];
  var r = [],
    t = {};
  try {
    var a = host.storage.get("z0:ids:" + e);
    if (a) for (var n = a.split("\n"), i = 0; i < n.length; i++) {
      var o = n[i].indexOf("=");
      if (o > 0) {
        var s = n[i].slice(0, o),
          c = n[i].slice(o + 1);
        s && c && !t[s] && (t[s] = c, r.push([s, c]));
      }
    }
  } catch (e) {}
  return _idBucketCache[e] = {
    map: t,
    list: r
  }, _idBucketCache[e];
}
function flushIdBuckets() {
  for (var e = 0; e < ID_BUCKETS; e++) if (_idBucketDirty[e]) {
    var r = _idBucketCache[e];
    if (r) {
      for (var t = [], a = 0; a < r.list.length; a++) t.push(r.list[a][0] + "=" + r.list[a][1]);
      try {
        host.storage.set("z0:ids:" + e, t.join("\n"));
      } catch (e) {}
      _idBucketDirty[e] = !1;
    }
  }
}
function encodeVideoId(source, e) {
  var r = String(source || "").trim().toLowerCase(),
    t = String(e || "").trim().replace(/^"+|"+$/g, "");
  if (!r || !t) return 0;
  var a = SOURCE_CODES[r];
  if (a && /^[1-9]\d{0,8}$/.test(t)) return a * ID_STRIDE + Number(t);
  var n = r + ":" + t,
    i = hashSafeInt(n),
    o = i % ID_BUCKETS,
    s = loadIdBucket(o),
    c = String(i);
  if (s.map[c] !== n) {
    if (s.map[c] = n, s.list.push([c, n]), s.list.length > MAX_IDS_PER_BUCKET) {
      var u = s.list.shift();
      u && s.map[u[0]] === u[1] && delete s.map[u[0]];
    }
    _idBucketDirty[o] = !0;
  }
  return i;
}
function decodeVideoId(e) {
  var r = String(e || "").trim();
  if (!r) throw new Error("无效影片编号");
  var t = r.indexOf(":");
  if (t > 0 && /^[a-z0-9_-]+$/i.test(r.slice(0, t))) return {
    source: r.slice(0, t).toLowerCase(),
    id: r.slice(t + 1)
  };
  var a = Number(r);
  if (!Number.isSafeInteger(a) || a <= 0) throw new Error("无效影片编号");
  if (a >= ID_STRIDE && a < HASH_ID_BASE) {
    var n = Math.floor(a / ID_STRIDE),
      i = a % ID_STRIDE,
      o = CODE_TO_SOURCE[n];
    if (o && i > 0) return {
      source: o,
      id: String(i)
    };
  }
  var s = loadIdBucket(a % ID_BUCKETS).map[String(a)];
  if (s) {
    var c = s.indexOf(":");
    if (c > 0) return {
      source: s.slice(0, c),
      id: s.slice(c + 1)
    };
  }
  throw new Error("未找到影片来源映射，请从列表或搜索重新进入");
}
function parseWatchUrl(e) {
  var r = String(e || "").trim();
  if (!r) return null;
  var t = r.indexOf("?");
  if (t < 0) return null;
  for (var a = r.slice(t + 1).split("#")[0].split("&"), source = "", n = "", i = 0; i < a.length; i++) {
    var o = a[i].indexOf("=");
    if (!(o <= 0)) {
      var s = decodeURIComponent(a[i].slice(0, o)),
        c = decodeURIComponent(a[i].slice(o + 1));
      "source" === s ? source = c.trim() : "id" === s && (n = c.trim().replace(/^"+|"+$/g, ""));
    }
  }
  return source && n ? {
    source,
    id: n
  } : null;
}
function readDetailCache() {
  try {
    var e = host.storage.get("z0:det");
    if (e) {
      var r = JSON.parse(e);
      if (Array.isArray(r)) return r;
    }
  } catch (e) {}
  return [];
}
function getCachedDetailMeta(e) {
  for (var r = readDetailCache(), t = Date.now(), a = 0; a < r.length; a++) {
    var n = r[a];
    if (n && n.k === e && (!n.at || t - n.at < 3e5)) return n;
  }
  return null;
}
function saveCachedDetailMeta(e, r, t, a) {
  if (e) {
    var n = readDetailCache(),
      i = [];
    if (Array.isArray(a) && a.length <= 200) for (var o = 0; o < a.length; o++) {
      var s = a[o];
      s && s.url && i.push([String(s.name || ""), String(s.url)]);
    }
    for (var c = [{
        k: e,
        t: String(r || ""),
        y: String(t || ""),
        e: i,
        at: Date.now()
      }], u = 0; u < n.length && c.length < 5; u++) n[u] && n[u].k && n[u].k !== e && c.push(n[u]);
    try {
      host.storage.set("z0:det", JSON.stringify(c));
    } catch (s) {}
  }
}
function normalizeTitleForKey(e) {
  var r = String(e || "");
  return "function" == typeof r.normalize && (r = r.normalize("NFKC")), r.trim().toLowerCase().replace(/\s+/g, "").replace(/[·:：\-—_《》【】()[\]]/g, "").slice(0, 80);
}
function buildCommentMediaId(e, r, t) {
  return "vod:" + (normalizeTitleForKey(e) || "unknown") + ":" + (/^\d{4}$/.test(String(r || "").trim()) ? String(r).trim() : "unknown") + ":" + Math.max(1, parseInt(t, 10) || 1);
}
function parseScore(e) {
  var r = parseFloat(e);
  return !isFinite(r) || r <= 0 ? 0 : Math.round(10 * r) / 10;
}
function parseDateMs(e) {
  var r = String(e || "").trim();
  if (!r) return 0;
  var t = Date.parse(r.indexOf("T") >= 0 ? r : r.replace(" ", "T") + "+08:00");
  return isFinite(t) ? t : 0;
}
function isFinishedRemarks(e, r) {
  var t = String(e || "").trim();
  return t ? !(/更新至|连载|预告|第\d+集\s*$|期$/.test(t) && !/完结|全\d+|HD|正片|TC|抢先|BD|1080|4K/i.test(t)) && (!!/完结|全\d+|全集|HD|BD|DVD|正片|国语|中字|英语|粤语|日语|韩语|超清|高清|蓝光/i.test(t) || r <= 1) : r <= 1;
}
function cleanTags(e) {
  for (var r = [], t = {}, a = 0; a < e.length; a++) {
    var n = String(e[a] || "").trim();
    if (n && "未知" !== n && "0.0" !== n) for (var i = n.split(/[/,，、·|]/), o = 0; o < i.length; o++) {
      var s = i[o].trim();
      if (!(!s || "未知" === s || s.length > 14 || t[s]) && (t[s] = !0, r.push(s), r.length >= 6)) return r;
    }
  }
  return r;
}
function emptyPage(e, r, t, a) {
  return {
    items: [],
    pagination: {
      page: e,
      pages: t || 0,
      size: r,
      total: a || 0
    }
  };
}
function parseTsrRouter(e) {
  var r = String(e || ""),
    t = r.indexOf("$_TSR.router=");
  if (t < 0) return null;
  var a = r.indexOf("$R[0]=", t);
  if (a < 0) return null;
  var n = r.indexOf("<\/script>", a),
    i = n > a ? r.slice(a, n) : r.slice(a),
    o = 0,
    s = i.length,
    c = {};
  function u() {
    for (; o < s;) {
      var e = i.charCodeAt(o);
      if (32 !== e && 9 !== e && 10 !== e && 13 !== e) break;
      o++;
    }
  }
  function l() {
    for (var e = i.charAt(o++), r = ""; o < s;) {
      var t = i.charAt(o++);
      if (t === e) return r;
      if ("\\" === t) {
        if (o >= s) break;
        var a = i.charAt(o++);
        if ("n" === a) r += "\n";else if ("r" === a) r += "\r";else if ("t" === a) r += "\t";else if ("b" === a) r += "\b";else if ("f" === a) r += "\f";else if ("u" === a) {
          var n = i.slice(o, o + 4);
          /^[0-9a-fA-F]{4}$/.test(n) && (r += String.fromCharCode(parseInt(n, 16)), o += 4);
        } else if ("x" === a) {
          var c = i.slice(o, o + 2);
          /^[0-9a-fA-F]{2}$/.test(c) && (r += String.fromCharCode(parseInt(c, 16)), o += 2);
        } else r += a;
      } else r += t;
    }
    return r;
  }
  function f() {
    u();
    var e = i.charAt(o);
    if ('"' === e || "'" === e) return l();
    for (var r = o; o < s;) {
      var t = i.charCodeAt(o);
      if (!(t >= 48 && t <= 57 || t >= 65 && t <= 90 || t >= 97 && t <= 122 || 95 === t || 36 === t)) break;
      o++;
    }
    return i.slice(r, o);
  }
  function h(e) {
    o++;
    var r = [];
    if (null !== e && (c[e] = r), u(), o < s && "]" === i.charAt(o)) return o++, r;
    for (; o < s;) {
      if (u(), "]" === i.charAt(o)) {
        o++;
        break;
      }
      if ("," !== i.charAt(o)) {
        if (r.push(m()), u(), "," !== i.charAt(o)) {
          if ("]" === i.charAt(o)) {
            o++;
            break;
          }
          break;
        }
        o++;
      } else r.push(void 0), o++;
    }
    return r;
  }
  function d(e) {
    o++;
    var r = {};
    if (null !== e && (c[e] = r), u(), o < s && "}" === i.charAt(o)) return o++, r;
    for (; o < s;) {
      if (u(), "}" === i.charAt(o)) {
        o++;
        break;
      }
      var t = f();
      if (u(), ":" !== i.charAt(o)) break;
      if (o++, r[t] = m(), u(), "," !== i.charAt(o)) {
        if ("}" === i.charAt(o)) {
          o++;
          break;
        }
        break;
      }
      o++;
    }
    return r;
  }
  function m() {
    if (u(), !(o >= s)) {
      if ("$R[" === i.slice(o, o + 3)) {
        for (var e = o += 3; o < s && i.charCodeAt(o) >= 48 && i.charCodeAt(o) <= 57;) o++;
        var r = i.slice(e, o);
        if ("]" === i.charAt(o) && o++, u(), "=" === i.charAt(o)) {
          o++, u();
          var t = i.charAt(o);
          if ("{" === t) return d(r);
          if ("[" === t) return h(r);
          var a = m();
          return c[r] = a, a;
        }
        return c[r];
      }
      var n = i.charAt(o);
      if ("{" === n) return d(null);
      if ("[" === n) return h(null);
      if ('"' === n || "'" === n) return l();
      if ("!" === n) return o++, "0" === i.charAt(o++);
      if ("-" === n || n >= "0" && n <= "9") return function () {
        var e = o;
        for ("-" === i.charAt(o) && o++; o < s;) {
          var r = i.charCodeAt(o);
          if (!(r >= 48 && r <= 57 || 46 === r || 101 === r || 69 === r || 43 === r || 45 === r)) break;
          o++;
        }
        var t = Number(i.slice(e, o));
        return isFinite(t) ? t : 0;
      }();
      if ("true" === i.slice(o, o + 4)) return o += 4, !0;
      if ("false" === i.slice(o, o + 5)) return o += 5, !1;
      if ("null" === i.slice(o, o + 4)) return o += 4, null;
      if ("undefined" !== i.slice(o, o + 9)) {
        if ("void 0" !== i.slice(o, o + 6)) {
          if ("new " === i.slice(o, o + 4)) {
            for (var f = o += 4; o < s && /[A-Za-z0-9_$]/.test(i.charAt(o));) o++;
            var p = i.slice(f, o);
            if (u(), "(" === i.charAt(o)) {
              o++;
              var v = m();
              return u(), ")" === i.charAt(o) && o++, "Date" === p ? String(v || "") : v;
            }
            return null;
          }
          for (; o < s && !/[,}\])]/.test(i.charAt(o));) o++;
        } else o += 6;
      } else o += 9;
    }
  }
  try {
    return m();
  } catch (e) {
    return null;
  }
}
function serovalEncodePayload(e) {
  var r = 0;
  return JSON.stringify({
    t: function e(t) {
      if (null === t) return {
        t: 2,
        s: 0
      };
      if (void 0 === t) return {
        t: 2,
        s: 1
      };
      if (!0 === t) return {
        t: 2,
        s: 2
      };
      if (!1 === t) return {
        t: 2,
        s: 3
      };
      if ("number" == typeof t) return {
        t: 0,
        s: t
      };
      if ("string" == typeof t) return {
        t: 1,
        s: t
      };
      if (Array.isArray(t)) {
        for (var a = r++, n = [], i = 0; i < t.length; i++) n.push(e(t[i]));
        return {
          t: 9,
          i: a,
          a: n,
          o: 0
        };
      }
      if ("object" == typeof t) {
        for (var o = r++, s = Object.keys(t), c = [], u = [], l = 0; l < s.length; l++) {
          var f = s[l];
          void 0 !== t[f] && (c.push(f), u.push(e(t[f])));
        }
        return {
          t: 10,
          i: o,
          p: {
            k: c,
            v: u
          },
          o: 0
        };
      }
      return {
        t: 2,
        s: 1
      };
    }(e),
    f: 63,
    m: []
  });
}
function serovalDecode(e) {
  var r = {};
  return function e(t) {
    if (!t || "object" != typeof t) return t;
    var a = t.t;
    if (0 === a || 1 === a) return t.s;
    if (2 === a) return 0 === t.s ? null : 2 === t.s || 3 !== t.s && void 0;
    if (4 === a) return r[t.i];
    if (9 === a) {
      var n = [];
      null != t.i && (r[t.i] = n);
      for (var i = t.a || [], o = 0; o < i.length; o++) n.push(e(i[o]));
      return n;
    }
    if (10 === a) {
      var s = {};
      null != t.i && (r[t.i] = s);
      for (var c = t.p && t.p.k || [], u = t.p && t.p.v || [], l = 0; l < c.length; l++) s[c[l]] = e(u[l]);
      return s;
    }
    return 25 === a && t.s ? new Error(String(t.s.message && t.s.message.s || "SERVER_FN_ERROR")) : void 0 !== t.s ? t.s : null;
  }(e);
}
function htmlHeaders() {
  return {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9"
  };
}
function jsonHeaders() {
  return {
    "User-Agent": UA,
    Accept: "application/json",
    "Accept-Language": "zh-CN,zh;q=0.9",
    Referer: siteOrigin() + "/"
  };
}
function sfHeaders() {
  var e = siteOrigin();
  return {
    "User-Agent": UA,
    Accept: "application/json",
    "Accept-Language": "zh-CN,zh;q=0.9",
    Referer: e + "/",
    Origin: e,
    "x-tsr-serverFn": "true",
    "Sec-Fetch-Site": "same-origin",
    "Sec-Fetch-Mode": "cors",
    "Sec-Fetch-Dest": "empty"
  };
}
function fetchAsyncCompat(e) {
  return "function" == typeof host.fetchAsync ? host.fetchAsync(e) : new Promise(function (r, t) {
    try {
      r(host.fetch(e));
    } catch (e) {
      t(e);
    }
  });
}
function fetchHtml(e) {
  var r = host.fetch({
    url: siteOrigin() + e,
    method: "GET",
    headers: htmlHeaders(),
    timeoutMs: 12e3
  });
  if (!r.ok) throw new Error("HTTP " + r.status);
  return String(r.text || "");
}
function fetchHtmlAsync(e) {
  return fetchAsyncCompat({
    url: siteOrigin() + e,
    method: "GET",
    headers: htmlHeaders(),
    timeoutMs: 12e3
  }).then(function (e) {
    if (!e.ok) throw new Error("HTTP " + e.status);
    return String(e.text || "");
  });
}
function fetchJson(e) {
  var r = host.fetch({
    url: siteOrigin() + e,
    method: "GET",
    headers: jsonHeaders(),
    timeoutMs: 1e4
  });
  if (!r.ok) throw new Error("HTTP " + r.status);
  return JSON.parse(String(r.text || "{}"));
}
function fetchJsonAsync(e) {
  return fetchAsyncCompat({
    url: siteOrigin() + e,
    method: "GET",
    headers: jsonHeaders(),
    timeoutMs: 1e4
  }).then(function (e) {
    if (!e.ok) throw new Error("HTTP " + e.status);
    return JSON.parse(String(e.text || "{}"));
  });
}
var _sfHashesCache = null;
function loadSfHashes() {
  if (_sfHashesCache) return _sfHashesCache;
  var e = Object.assign({}, DEFAULT_SF_HASHES);
  try {
    var r = host.storage.get("z0:sf");
    if (r) {
      var t = JSON.parse(r);
      if (t && "object" == typeof t) for (var a = Object.keys(DEFAULT_SF_HASHES), n = 0; n < a.length; n++) "string" == typeof t[a[n]] && /^[0-9a-f]{32,128}$/i.test(t[a[n]]) && (e[a[n]] = t[a[n]]);
    }
  } catch (e) {}
  return _sfHashesCache = e, e;
}
function refreshSfHashes() {
  try {
    var e = fetchHtml("/").match(/(\/assets\/video\.functions-[^"'<>]+\.js)/);
    if (!e) return loadSfHashes();
    var r = host.fetch({
      url: siteOrigin() + e[1],
      method: "GET",
      headers: {
        "User-Agent": UA,
        Accept: "*/*",
        Referer: siteOrigin() + "/"
      },
      timeoutMs: 8e3
    });
    if (!r.ok || !r.text) return loadSfHashes();
    for (var t, a = String(r.text), n = /method:[`"']GET[`"']\}\)\.handler\([a-zA-Z0-9_$]+\([`"']([0-9a-f]{32,128})[`"']\)\)/g, i = []; null !== (t = n.exec(a));) i.push(t[1]);
    if (i.length >= 7) {
      var o = {
        sourceCatalog: i[1],
        searchSource: i[2],
        categorySource: i[3],
        recentUpdates: i[4],
        videoDetail: i[5],
        altRelated: i[6]
      };
      _sfHashesCache = o;
      try {
        host.storage.set("z0:sf", JSON.stringify(o));
      } catch (e) {}
      return o;
    }
  } catch (e) {}
  return loadSfHashes();
}
function parseServerFnText(e) {
  var r = serovalDecode(JSON.parse(String(e || "")));
  if (r instanceof Error) throw r;
  if (r && r.error instanceof Error) throw r.error;
  if (r && r.error && "object" == typeof r.error) throw new Error(String(r.error.message || "SERVER_FN_ERROR"));
  return r && void 0 !== r.result ? r.result : r;
}
function callServerFn(e, r) {
  var t = loadSfHashes()[e];
  if (!t) throw new Error("UNKNOWN_SERVER_FN:" + e);
  var a = void 0 !== r ? "?payload=" + encodeURIComponent(serovalEncodePayload({
      data: r
    })) : "",
    n = host.fetch({
      url: siteOrigin() + "/_serverFn/" + t + a,
      method: "GET",
      headers: sfHeaders(),
      timeoutMs: 1e4
    });
  if (n.ok && n.text) try {
    return parseServerFnText(n.text);
  } catch (e) {}
  if (404 === n.status || 400 === n.status || 500 === n.status) {
    var i = refreshSfHashes();
    if (i[e] && i[e] !== t) {
      var o = host.fetch({
        url: siteOrigin() + "/_serverFn/" + i[e] + a,
        method: "GET",
        headers: sfHeaders(),
        timeoutMs: 1e4
      });
      if (o.ok && o.text) return parseServerFnText(o.text);
    }
  }
  throw new Error("HTTP " + n.status);
}
function refreshSfHashesAsync() {
  return fetchHtmlAsync("/").then(function (e) {
    var r = e.match(/(\/assets\/video\.functions-[^"'<>]+\.js)/);
    return r ? fetchAsyncCompat({
      url: siteOrigin() + r[1],
      method: "GET",
      headers: {
        "User-Agent": UA,
        Accept: "*/*",
        Referer: siteOrigin() + "/"
      },
      timeoutMs: 8e3
    }).then(function (e) {
      if (!e.ok || !e.text) return loadSfHashes();
      for (var r, t = String(e.text), a = /method:[`"']GET[`"']\}\)\.handler\([a-zA-Z0-9_$]+\([`"']([0-9a-f]{32,128})[`"']\)\)/g, n = []; null !== (r = a.exec(t));) n.push(r[1]);
      if (n.length >= 7) {
        var i = {
          sourceCatalog: n[1],
          searchSource: n[2],
          categorySource: n[3],
          recentUpdates: n[4],
          videoDetail: n[5],
          altRelated: n[6]
        };
        _sfHashesCache = i;
        try {
          host.storage.set("z0:sf", JSON.stringify(i));
        } catch (e) {}
        return i;
      }
      return loadSfHashes();
    }) : loadSfHashes();
  }).catch(function () {
    return loadSfHashes();
  });
}
var _sfRefreshPromise = null;
function refreshSfHashesOnceAsync() {
  return _sfRefreshPromise || (_sfRefreshPromise = refreshSfHashesAsync().then(function (e) {
    return _sfRefreshPromise = null, e;
  }, function () {
    return _sfRefreshPromise = null, loadSfHashes();
  })), _sfRefreshPromise;
}
function callServerFnAsync(e, r) {
  var t = loadSfHashes()[e];
  if (!t) return Promise.reject(new Error("UNKNOWN_SERVER_FN:" + e));
  var a = void 0 !== r ? "?payload=" + encodeURIComponent(serovalEncodePayload({
    data: r
  })) : "";
  return fetchAsyncCompat({
    url: siteOrigin() + "/_serverFn/" + t + a,
    method: "GET",
    headers: sfHeaders(),
    timeoutMs: 1e4
  }).then(function (r) {
    if (r.ok && r.text) try {
      return parseServerFnText(r.text);
    } catch (e) {}
    if (404 === r.status || 400 === r.status || 500 === r.status) return refreshSfHashesOnceAsync().then(function (n) {
      if (n[e] && n[e] !== t) return fetchAsyncCompat({
        url: siteOrigin() + "/_serverFn/" + n[e] + a,
        method: "GET",
        headers: sfHeaders(),
        timeoutMs: 1e4
      }).then(function (e) {
        if (!e.ok || !e.text) throw new Error("HTTP " + e.status);
        return parseServerFnText(e.text);
      });
      throw new Error("HTTP " + r.status);
    });
    throw new Error("HTTP " + r.status);
  });
}
function sourceRank(e) {
  var r = SOURCE_PRIORITY[String(e || "").toLowerCase()];
  return null != r ? r : 99;
}
function mergeVideoItems(e, r) {
  var t = sourceRank(e.source) <= sourceRank(r.source) ? e : r,
    a = t === e ? r : e,
    n = [],
    i = {},
    o = function (e) {
      var r = absHttpsUrl(e);
      r && !i[r] && (i[r] = !0, n.push(r));
    };
  if (o(t.poster || t.image), Array.isArray(t._coverFallbacks)) for (var s = 0; s < t._coverFallbacks.length; s++) o(t._coverFallbacks[s]);
  if (o(a.poster || a.image), Array.isArray(a._coverFallbacks)) for (var c = 0; c < a._coverFallbacks.length; c++) o(a._coverFallbacks[c]);
  var u = parseScore(t.score) >= parseScore(a.score) && t.score || a.score,
    l = parseDateMs(t.updatedAt),
    f = parseDateMs(a.updatedAt) > l ? a.updatedAt : t.updatedAt || a.updatedAt,
    h = Math.max(0, parseInt(t.episodeCount, 10) || 0),
    d = Math.max(0, parseInt(a.episodeCount, 10) || 0),
    m = Math.max(1, parseInt(t.sourceCount, 10) || 1),
    p = Math.max(1, parseInt(a.sourceCount, 10) || 1),
    v = t.year && "未知" !== t.year ? t.year : a.year || "";
  return {
    id: t.id,
    source: t.source,
    sourceName: t.sourceName || SOURCE_LABELS[t.source] || t.source,
    title: t.title || a.title,
    poster: n[0] || "",
    _coverFallbacks: n.slice(1, 4),
    year: v,
    remarks: t.remarks || a.remarks || "",
    category: t.category || a.category || "",
    area: t.area || a.area || "",
    language: t.language || a.language || "",
    score: u || "0.0",
    episodeCount: Math.max(h, d),
    updatedAt: f || "",
    description: t.description || a.description || "",
    sourceCount: Math.max(m, p) + (t.source !== a.source ? 1 : 0),
    _viewerCount: Math.max(parseInt(t._viewerCount, 10) || 0, parseInt(a._viewerCount, 10) || 0)
  };
}
function dedupeRawItems(e) {
  for (var r = {}, t = {}, a = [], n = 0; n < e.length; n++) {
    var i = e[n];
    if (i && "object" == typeof i) {
      var o = String(i.title || "").trim();
      if (o) {
        var source = String(i.source || "").trim().toLowerCase(),
          s = String(i.id || "").trim();
        if ((!source || !s) && i.url) {
          var c = parseWatchUrl(i.url);
          c && (source = c.source.toLowerCase(), s = c.id);
        }
        if (source && s) {
          var u = Object.assign({}, i, {
              source,
              id: s,
              title: o
            }),
            l = normalizeTitleForKey(o),
            f = String(u.year || "").trim(),
            h = /^\d{4}$/.test(f) ? parseInt(f, 10) : 0,
            d = null,
            m = t[l];
          if (m) for (var p = 0; p < m.length; p++) {
            var v = r[m[p]],
              g = /^\d{4}$/.test(String(v.year || "").trim()) ? parseInt(String(v.year).trim(), 10) : 0;
            if (!h || !g || Math.abs(h - g) <= 1) {
              d = m[p];
              break;
            }
          }
          if (d) r[d] = mergeVideoItems(r[d], u);else {
            var y = l + ":" + (h || "");
            r[y] = u, a.push(y), t[l] || (t[l] = []), t[l].push(y);
          }
        }
      }
    }
  }
  for (var S = [], A = 0; A < a.length; A++) S.push(r[a[A]]);
  return S;
}
function sortRawItems(e, r) {
  var t = e.slice(),
    a = "score" === r;
  return t.sort(function (e, r) {
    if (a) {
      var t = parseScore(r.score) - parseScore(e.score);
      if (0 !== t) return t;
    }
    var n = parseDateMs(r.updatedAt) - parseDateMs(e.updatedAt);
    if (0 !== n) return n;
    var i = (parseInt(r._viewerCount, 10) || 0) - (parseInt(e._viewerCount, 10) || 0);
    if (0 !== i) return i;
    var o = (parseInt(r.year, 10) || 0) - (parseInt(e.year, 10) || 0);
    return 0 !== o ? o : String(e.title || "").localeCompare(String(r.title || ""));
  }), t;
}
function mapVideoCard(e) {
  if (!(e && e.source && e.id && e.title)) return null;
  var r = encodeVideoId(e.source, e.id);
  if (!r) return null;
  var t = Math.max(1, parseInt(e.episodeCount, 10) || 1),
    a = parseScore(e.score),
    n = cleanTags([e.category, e.area, e.year, e.remarks]),
    i = parseInt(e._viewerCount, 10) || 0,
    o = Math.max(1, parseInt(e.sourceCount, 10) || 1),
    s = i > 0 ? 100 * i : o > 1 ? 100 * o : Math.round(10 * a),
    c = absHttpsUrl(e.poster || e.image || ""),
    u = {
      id: r,
      title: String(e.title).trim(),
      cover: c,
      description: String(e.description || "").trim(),
      tags: n,
      score: a,
      episode_count: t,
      total_episodes: t,
      hot: s,
      like_count: 0,
      collect_count: 0,
      comment_count: 0,
      is_finished: isFinishedRemarks(e.remarks, t),
      is_original: 0
    };
  return Array.isArray(e._coverFallbacks) && e._coverFallbacks.length && (u.cover_fallbacks = e._coverFallbacks), e.updatedAt && (u.created_at = String(e.updatedAt)), u;
}
function mapCardList(e, r) {
  var t = dedupeRawItems(e);
  r && (t = sortRawItems(t, r));
  for (var a = [], n = 0; n < t.length; n++) {
    var i = mapVideoCard(t[n]);
    i && a.push(i);
  }
  return flushIdBuckets(), a;
}
function fetchReliableCategoryAsync(e, r, t) {
  var a = t || RELIABLE_SOURCES;
  return Promise.all(a.map(function (t) {
    return callServerFnAsync("categorySource", {
      category: e,
      page: r,
      source: t
    }).then(function (e) {
      return {
        items: e && Array.isArray(e.items) ? e.items : [],
        hasMore: Boolean(e && e.hasMore)
      };
    }).catch(function () {
      return {
        items: [],
        hasMore: !1
      };
    });
  })).then(function (e) {
    for (var r = [], t = !1, a = 0; a < e.length; a++) {
      e[a].hasMore && (t = !0);
      for (var n = 0; n < e[a].items.length; n++) r.push(e[a].items[n]);
    }
    return {
      items: r,
      hasMore: t
    };
  });
}
function fetchSsrCategoryAsync(e, r, t, a) {
  var n = [];
  return r && VALID_AREAS[r] && n.push("area=" + encodeURIComponent(r)), "score" === t && n.push("sort=score"), a > 1 && n.push("page=" + a), fetchHtmlAsync("/category/" + encodeURIComponent(e) + (n.length ? "?" + n.join("&") : "")).then(function (e) {
    for (var r = parseTsrRouter(e), t = r && Array.isArray(r.matches) ? r.matches : [], a = null, n = t.length - 1; n >= 0; n--) {
      var i = t[n] && t[n].l;
      if (i && i.initialResponse && Array.isArray(i.initialResponse.items)) {
        a = i.initialResponse;
        break;
      }
    }
    if (!a) throw new Error("分类页面解析失败");
    return {
      items: Array.isArray(a.items) ? a.items : [],
      hasMore: Boolean(a.hasMore)
    };
  });
}
function fetchVideoDetailRaw(source, e) {
  try {
    var r = callServerFn("videoDetail", {
      source,
      id: e
    });
    if (r && "object" == typeof r && (r.title || Array.isArray(r.episodes))) return r;
  } catch (e) {}
  for (var t = parseTsrRouter(fetchHtml("/watch?source=" + encodeURIComponent(source) + "&id=" + encodeURIComponent(e) + "&episode=1")), a = t && Array.isArray(t.matches) ? t.matches : [], n = a.length - 1; n >= 0; n--) {
    var i = a[n] && a[n].l;
    if (i && (i.title || Array.isArray(i.episodes))) return i;
  }
  throw new Error("未获取到影片详情");
}
function fetchVideoDetailRawAsync(source, e) {
  return callServerFnAsync("videoDetail", {
    source,
    id: e
  }).then(function (e) {
    if (e && "object" == typeof e && (e.title || Array.isArray(e.episodes))) return e;
    throw new Error("EMPTY_DETAIL");
  }).catch(function () {
    return fetchHtmlAsync("/watch?source=" + encodeURIComponent(source) + "&id=" + encodeURIComponent(e) + "&episode=1").then(function (e) {
      for (var r = parseTsrRouter(e), t = r && Array.isArray(r.matches) ? r.matches : [], a = t.length - 1; a >= 0; a--) {
        var n = t[a] && t[a].l;
        if (n && (n.title || Array.isArray(n.episodes))) return n;
      }
      throw new Error("未获取到影片详情");
    });
  });
}
function fetchDanmakuRoomsAsync() {
  return fetchJsonAsync("/api/danmaku-rooms").then(function (e) {
    for (var r = e && Array.isArray(e.rooms) ? e.rooms : [], t = [], a = 0; a < r.length; a++) {
      var n = r[a];
      if (n && "vod" === n.kind && n.href) {
        var i = parseWatchUrl(n.href);
        if (i) {
          var o = String(n.subtitle || "").match(/\b((?:19|20)\d{2})\b/);
          t.push({
            id: i.id,
            source: i.source.toLowerCase(),
            sourceName: SOURCE_LABELS[i.source.toLowerCase()] || i.source,
            title: String(n.title || "").trim(),
            poster: absHttpsUrl(n.image || ""),
            year: o ? o[1] : "",
            remarks: String(n.subtitle || "").trim(),
            category: "热播",
            area: "",
            score: "0.0",
            episodeCount: 1,
            updatedAt: "",
            _viewerCount: Math.max(1, parseInt(n.viewerCount, 10) || 1)
          });
        }
      }
    }
    return t;
  }).catch(function () {
    return [];
  });
}
function fetchRecentUpdatesAsync() {
  return callServerFnAsync("recentUpdates").catch(function () {
    return new Promise(function (e, r) {
      try {
        e(callServerFn("recentUpdates"));
      } catch (e) {
        r(e);
      }
    });
  });
}
function flattenRecentSections(e, r) {
  for (var t = e && e.sections && "object" == typeof e.sections ? e.sections : {}, a = r ? [r] : ["tv", "movie", "anime", "short", "variety"], n = [], i = 0; i < a.length; i++) {
    var o = t[a[i]];
    if (Array.isArray(o)) for (var s = 0; s < o.length; s++) n.push(o[s]);
  }
  return n;
}
function searchRelevanceScore(e, r) {
  var t = normalizeTitleForKey(r);
  if (!t) return 0;
  var a = normalizeTitleForKey(e && e.title);
  if (!a) return 0;
  if (a === t) return 100;
  if (0 === a.indexOf(t)) return 80;
  if (a.indexOf(t) >= 0) return 60;
  var n = String(r || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (n.length > 1) {
    for (var i = !0, o = !1, s = 0; s < n.length; s++) {
      var c = normalizeTitleForKey(n[s]);
      c && (a.indexOf(c) >= 0 ? o = !0 : i = !1);
    }
    if (i && o) return 45;
    if (o) return 25;
  }
  var u = normalizeTitleForKey([e.actors, e.director, e.category, e.description].filter(Boolean).join(" "));
  return u && u.indexOf(t) >= 0 ? 15 : 0;
}
function searchSourcesConcurrent(e, r, t) {
  var a = t || SEARCH_SOURCES;
  return Promise.all(a.map(function (r) {
    return callServerFnAsync("searchSource", {
      query: e,
      source: r
    }).then(function (e) {
      return e && Array.isArray(e.items) ? e.items : [];
    }).catch(function () {
      return [];
    });
  })).then(function (e) {
    for (var t = [], a = 0; a < e.length; a++) for (var n = 0; n < e[a].length; n++) {
      var i = e[a][n];
      r && !r(i) || t.push(i);
    }
    return t;
  });
}
function mapCommentsResponse(e, r, t, a) {
  for (var n = Array.isArray(e) ? e : [], i = {}, o = [], s = 0; s < n.length; s++) {
    var c = n[s];
    if (c && "object" == typeof c) if (c.parentId) {
      var u = String(c.parentId);
      i[u] = (i[u] || 0) + 1;
    } else o.push(c);
  }
  for (var l = o.length, f = l > 0 ? Math.ceil(l / t) : 0, h = (r - 1) * t, d = h < l ? o.slice(h, h + t) : [], m = [], p = 0; p < d.length; p++) {
    var v = d[p];
    if (!v.deleted) {
      var g = String(v.content || "").trim();
      if (g) {
        var y = v.author && "object" == typeof v.author ? v.author : {},
          S = String(y.nickname || "观众").trim() || "观众",
          A = String(v.id || h + p),
          C = hashSafeInt("cmt:" + A),
          _ = hashSafeInt("usr:" + S),
          R = String(v.createdAt || "").trim(),
          I = {
            id: C,
            user_id: _,
            nickname: S,
            avatar: absHttpsUrl(y.avatar || y.gravatar || ""),
            avatar_color: AVATAR_COLORS[_ % AVATAR_COLORS.length],
            text: g,
            time: R,
            created_at: R,
            like_count: 0,
            liked: !1,
            reply_count: i[A] || 0,
            reply_id: 0
          };
        v.countryCode && (I.ip_region = String(v.countryCode)), m.push(I);
      }
    }
  }
  return {
    ep: a,
    items: m,
    pagination: {
      page: r,
      pages: f,
      size: t,
      total: l
    }
  };
}
function extractFeaturedCollectionsFromHome(e) {
  for (var r = parseTsrRouter(e), t = r && Array.isArray(r.matches) ? r.matches : [], a = t.length - 1; a >= 0; a--) {
    var n = t[a] && t[a].l;
    if (Array.isArray(n) && n.length && n[0] && n[0].folder) return n;
  }
  return [];
}
function isPlayableUrl(e) {
  var r = String(e || "").trim();
  return /^https?:\/\/[^/\s]+/i.test(r);
}
module.exports = {
  init: function () {
    return {
      ok: !0
    };
  },
  home: function (e) {
    var r = Math.max(1, parseInt(e && e.page || 1, 10) || 1),
      t = Math.min(40, Math.max(1, parseInt(e && e.size || 20, 10) || 20));
    if (1 === r) return Promise.all([callServerFnAsync("categorySource", {
      category: "tv",
      page: 1,
      source: "zy360"
    }).catch(function () {
      return null;
    }), callServerFnAsync("categorySource", {
      category: "tv",
      page: 1,
      source: "mdzy"
    }).catch(function () {
      return null;
    }), callServerFnAsync("categorySource", {
      category: "movie",
      page: 1,
      source: "zy360"
    }).catch(function () {
      return null;
    }), callServerFnAsync("categorySource", {
      category: "movie",
      page: 1,
      source: "zuid"
    }).catch(function () {
      return null;
    }), callServerFnAsync("categorySource", {
      category: "movie",
      page: 1,
      source: "mdzy"
    }).catch(function () {
      return null;
    }), callServerFnAsync("categorySource", {
      category: "short",
      page: 1,
      source: "zuid"
    }).catch(function () {
      return null;
    }), callServerFnAsync("categorySource", {
      category: "variety",
      page: 1,
      source: "zy360"
    }).catch(function () {
      return null;
    })]).then(function (e) {
      for (var r = [], a = 0; a < e.length; a++) {
        var n = e[a] && Array.isArray(e[a].items) ? e[a].items : [];
        n.length && r.push(n);
      }
      for (var i = [], o = 0; o < 20; o++) for (var s = 0; s < r.length; s++) o < r[s].length && i.push(r[s][o]);
      var c = function (e) {
        var r = mapCardList(e, null);
        return {
          items: r,
          pagination: {
            page: 1,
            pages: 30,
            size: r.length || t,
            total: Math.max(r.length, 600)
          }
        };
      };
      return i.length ? c(i) : fetchSsrCategoryAsync("tv", "", "updated", 1).then(function (e) {
        return c(e.items);
      });
    });
    var a = Math.floor((r - 2) / 2) + 1,
      n = r % 2 == 0 ? "tv" : "movie";
    return fetchReliableCategoryAsync(n, a).then(function (e) {
      var i = function (e, a) {
        var n = mapCardList(e, "updated"),
          i = a && n.length ? Math.max(r + 1, 30) : n.length ? r : Math.max(1, r - 1);
        return {
          items: n,
          pagination: {
            page: r,
            pages: i,
            size: n.length || t,
            total: i * (n.length || t)
          }
        };
      };
      return e.items.length ? i(e.items, e.hasMore) : fetchSsrCategoryAsync(n, "", "updated", a).then(function (e) {
        return i(e.items, e.hasMore);
      }, function () {
        return i([], !1);
      });
    });
  },
  category: function (e) {
    var r = String(e && e.cate || "movie").trim().toLowerCase(),
      t = e && e.sort ? String(e.sort).trim().toLowerCase() : "all",
      a = e && e.order ? String(e.order).trim().toLowerCase() : "updated",
      n = Math.max(1, parseInt(e && e.page || 1, 10) || 1),
      i = Math.min(60, Math.max(1, parseInt(e && e.size || 24, 10) || 24));
    if ("anime" === r) {
      if (n > 2) return emptyPage(n, i, 2, 36);
      var o = function (e) {
          return /动漫|动画|番剧/.test(String(e && e.category || "")) || /剧场版|第\d+季|动画/.test(String(e && e.title || ""));
        },
        s = 1 === n ? [searchSourcesConcurrent("动漫", o, RELIABLE_SOURCES), searchSourcesConcurrent("动画", o, ["zy360", "mdzy", "zuid"]), fetchRecentUpdatesAsync().catch(function () {
          return null;
        })] : [searchSourcesConcurrent("剧场版", o, RELIABLE_SOURCES), searchSourcesConcurrent("第", o, ["zy360", "mdzy", "zuid"]), Promise.resolve(null)];
      return Promise.all(s).then(function (e) {
        var r = (e[0] || []).concat(e[1] || []),
          t = [];
        if (e[2]) for (var o = flattenRecentSections(e[2], "anime"), s = 0; s < o.length; s++) {
          var c = String(o[s] && o[s].source || "").toLowerCase();
          RELIABLE_SOURCE_SET[c] ? r.push(o[s]) : "ruyi" !== c && "ffzy" !== c || t.push(o[s]);
        }
        var u = mapCardList(r.length >= 12 ? r : r.concat(t), a);
        return {
          items: u,
          pagination: {
            page: n,
            pages: u.length ? 2 : n > 1 ? 1 : 0,
            size: u.length || i,
            total: Math.max(u.length, 36)
          }
        };
      });
    }
    var c = SSR_CATEGORIES[r] ? r : "movie",
      u = t && "all" !== t && VALID_AREAS[t] ? t : "";
    return fetchReliableCategoryAsync(c, n).then(function (e) {
      var r = function (e, r) {
          var t = mapCardList(e, a);
          if (!t.length && !r) return emptyPage(n, i, Math.max(0, n - 1), Math.max(0, (n - 1) * i));
          var o = r && t.length ? Math.max(n + 1, n + 4) : t.length ? n : 0;
          return {
            items: t,
            pagination: {
              page: n,
              pages: o,
              size: t.length || i,
              total: r && t.length ? o * (t.length || i) : (n - 1) * i + t.length
            }
          };
        },
        t = e.items,
        o = e.hasMore;
      if (u) {
        for (var s = [], l = 0; l < t.length; l++) matchesAreaFilter(t[l], u) && s.push(t[l]);
        return s.length >= 6 ? r(s, o) : fetchSsrCategoryAsync(c, u, a, n).then(function (e) {
          return r(e.items.length ? s.concat(e.items) : s, o || e.hasMore);
        }, function () {
          return r(s, o);
        });
      }
      return t.length ? r(t, o) : fetchSsrCategoryAsync(c, "", a, n).then(function (e) {
        return r(e.items, e.hasMore);
      });
    });
  },
  search: function (e) {
    var r = String(e && e.q || "").trim(),
      t = Math.max(1, parseInt(e && e.page || 1, 10) || 1),
      a = Math.min(50, Math.max(1, parseInt(e && e.size || 20, 10) || 20));
    return r ? searchSourcesConcurrent(r, function (e) {
      return searchRelevanceScore(e, r) > 0;
    }).then(function (e) {
      var n = dedupeRawItems(e);
      n.sort(function (e, t) {
        var a = searchRelevanceScore(t, r) - searchRelevanceScore(e, r);
        if (0 !== a) return a;
        var n = (parseInt(t.sourceCount, 10) || 1) - (parseInt(e.sourceCount, 10) || 1);
        if (0 !== n) return n;
        var i = parseScore(t.score) - parseScore(e.score);
        return 0 !== i ? i : parseDateMs(t.updatedAt) - parseDateMs(e.updatedAt);
      });
      for (var i = [], o = 0; o < n.length; o++) {
        var s = mapVideoCard(n[o]);
        s && i.push(s);
      }
      if (flushIdBuckets(), i.length > 0) {
        var c = i.length,
          u = Math.ceil(c / a),
          l = (t - 1) * a,
          f = l < c ? i.slice(l, l + a) : [];
        return {
          keyword: r,
          items: f,
          pagination: {
            page: t,
            pages: u,
            size: a,
            total: c
          }
        };
      }
      return fetchJsonAsync("/api/videos/search?query=" + encodeURIComponent(r) + "&page=" + t + "&limit=" + a).then(function (e) {
        for (var n = e && Array.isArray(e.data) ? e.data : [], i = [], o = 0; o < n.length; o++) searchRelevanceScore(n[o], r) > 0 && i.push(n[o]);
        var s = mapCardList(i.length ? i : n, null),
          c = e && e.pagination || {},
          u = i.length ? Math.max(parseInt(c.total, 10) || 0, s.length) : s.length,
          l = parseInt(c.pages, 10) || (s.length ? t : 0);
        return {
          keyword: r,
          items: s,
          pagination: {
            page: t,
            pages: l,
            size: a,
            total: u
          }
        };
      });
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
  detail: function (e) {
    var r = decodeVideoId(e && e.id),
      t = encodeVideoId(r.source, r.id);
    return flushIdBuckets(), fetchVideoDetailRawAsync(r.source, r.id).then(function (e) {
      for (var a = String(e.title || "").trim() || String(t), n = String(e.year || "").trim(), i = Array.isArray(e.episodes) ? e.episodes : [], o = [], s = 0; s < i.length; s++) {
        var c = i[s] || {};
        isPlayableUrl(c.url) && o.push({
          ep_num: o.length + 1,
          title: String(c.name || "第" + (o.length + 1) + "集").trim(),
          duration: 0,
          status: 1
        });
      }
      saveCachedDetailMeta(r.source + ":" + r.id, a, n, i);
      var u = buildCommentMediaId(a, n, 1);
      return fetchJsonAsync("/api/comments?mediaId=" + encodeURIComponent(u)).then(function (e) {
        for (var r = e && Array.isArray(e.comments) ? e.comments : [], t = 0, a = 0; a < r.length; a++) !r[a] || r[a].parentId || r[a].deleted || t++;
        return t;
      }).catch(function () {
        return 0;
      }).then(function (i) {
        var s = String(e.director || "").trim(),
          c = s && "未知" !== s ? s.split(/[,，/]/)[0].trim() : String(e.sourceName || SOURCE_LABELS[r.source] || "ZIP0").trim(),
          u = hashSafeInt("author:" + c),
          l = cleanTags([e.category, e.area, n, e.language, e.remarks]),
          f = parseScore(e.score),
          h = [];
        return e.description && h.push(String(e.description).trim()), e.actors && String(e.actors).trim() && "未知" !== String(e.actors).trim() && h.push("主演：" + String(e.actors).trim()), {
          id: t,
          title: a,
          description: h.join("\n"),
          cover: absHttpsUrl(e.poster || ""),
          tags: l,
          score: f,
          episode_count: o.length,
          total_episodes: Math.max(o.length, parseInt(e.episodeCount, 10) || o.length),
          episodes: o,
          counts: {
            collect: 0,
            comment: i,
            hot: Math.max(Math.round(100 * f), 10 * o.length),
            like: 0
          },
          comment_count: i,
          author: {
            id: u,
            name: c,
            nickname: c,
            avatar: "",
            avatar_color: AVATAR_COLORS[u % AVATAR_COLORS.length]
          },
          duration: 0,
          is_finished: isFinishedRemarks(e.remarks, o.length),
          is_original: 0,
          created_at: e.updatedAt ? String(e.updatedAt) : void 0
        };
      });
    });
  },
  playback: function (e) {
    var r = decodeVideoId(e && e.id),
      t = encodeVideoId(r.source, r.id),
      a = Math.max(1, parseInt(e && e.ep || 1, 10) || 1),
      n = r.source + ":" + r.id,
      i = getCachedDetailMeta(n),
      o = function (e, r) {
        for (var n = [], i = 0; i < r.length; i++) {
          var o = r[i],
            s = Array.isArray(o) ? o[0] : o && o.name,
            c = Array.isArray(o) ? o[1] : o && o.url;
          isPlayableUrl(c) && n.push({
            name: String(s || ""),
            url: absHttpsUrl(c)
          });
        }
        if (!n.length) return null;
        var u = n[a - 1] || (1 === a ? n[0] : null);
        return u ? {
          id: t,
          ep: a,
          title: (e ? e + " " : "") + (u.name || "第" + a + "集"),
          duration: 0,
          video_url: u.url,
          streams: {
            main: u.url
          }
        } : null;
      },
      s = function (e, t) {
        return callServerFnAsync("altRelated", {
          source: r.source,
          id: r.id
        }).then(function (r) {
          var n = r && Array.isArray(r.alternatives) ? r.alternatives.slice() : [];
          n.sort(function (e, r) {
            return sourceRank(e.source) - sourceRank(r.source);
          });
          for (var i = [], s = 0; s < n.length && i.length < 4; s++) {
            var c = n[s];
            if (c && c.source && c.id && !((parseInt(c.episodeCount, 10) || 1) < a)) {
              var u = String(c.source).toLowerCase();
              (!t || "bfzy" !== u && "lzi" !== u && "jisu" !== u && "dyttzy" !== u) && i.push(c);
            }
          }
          var l = function (r) {
            if (r >= i.length) return function () {
              var r = normalizeTitleForKey(e);
              if (!r) {
                if (t) return t;
                throw new Error("未找到第 " + a + " 集的可用播放地址");
              }
              return searchSourcesConcurrent(e, function (e) {
                return e && normalizeTitleForKey(e.title) === r && (parseInt(e.episodeCount, 10) || 1) >= a;
              }, ["zy360", "mdzy", "zuid"]).then(function (r) {
                r.sort(function (e, r) {
                  return sourceRank(e.source) - sourceRank(r.source);
                });
                var n = function (i) {
                  if (i >= r.length || i >= 2) {
                    if (t) return t;
                    throw new Error("未找到第 " + a + " 集的可用播放地址");
                  }
                  return fetchVideoDetailRawAsync(r[i].source, r[i].id).then(function (t) {
                    var a = o(e || t.title, t.episodes || []);
                    return a && !isProblematicStreamUrl(a.video_url, r[i].source) ? a : n(i + 1);
                  }).catch(function () {
                    return n(i + 1);
                  });
                };
                return n(0);
              }).catch(function () {
                if (t) return t;
                throw new Error("未找到第 " + a + " 集的可用播放地址");
              });
            }();
            var n = i[r];
            return fetchVideoDetailRawAsync(n.source, n.id).then(function (a) {
              var i = o(e || a.title, a.episodes || []);
              return !i || t && isProblematicStreamUrl(i.video_url, n.source) ? l(r + 1) : i;
            }).catch(function () {
              return l(r + 1);
            });
          };
          return l(0);
        }).catch(function (e) {
          if (t) return t;
          throw e;
        });
      };
    if (i && Array.isArray(i.e) && i.e.length >= a) {
      var c = o(i.t, i.e);
      if (c && !isProblematicStreamUrl(c.video_url, r.source)) return c;
    }
    return fetchVideoDetailRawAsync(r.source, r.id).then(function (e) {
      var t = String(e.title || "").trim(),
        a = Array.isArray(e.episodes) ? e.episodes : [];
      saveCachedDetailMeta(n, t, e.year || "", a);
      var i = o(t, a);
      return i && !isProblematicStreamUrl(i.video_url, r.source) ? i : s(t, i);
    });
  },
  related: function (e) {
    var r = decodeVideoId(e && e.id);
    return Promise.all([callServerFnAsync("altRelated", {
      source: r.source,
      id: r.id
    }).catch(function () {
      return null;
    }), fetchReliableCategoryAsync("movie", 1, ["zy360", "mdzy"]).catch(function () {
      return {
        items: []
      };
    })]).then(function (e) {
      for (var r = e[0] && Array.isArray(e[0].relatedVideos) ? e[0].relatedVideos : [], t = [], a = 0; a < r.length; a++) {
        var n = r[a];
        n && RELIABLE_SOURCE_SET[String(n.source || "").toLowerCase()] && t.push(n);
      }
      return {
        items: mapCardList(t.length >= 6 ? t : t.concat(e[1].items || [], r), null).slice(0, 12)
      };
    });
  },
  comments: function (e) {
    var r = decodeVideoId(e && e.id),
      t = Math.max(1, parseInt(e && e.ep || 1, 10) || 1),
      a = Math.max(1, parseInt(e && e.page || 1, 10) || 1),
      n = Math.min(50, Math.max(1, parseInt(e && e.size || 20, 10) || 20)),
      i = r.source + ":" + r.id,
      o = getCachedDetailMeta(i);
    return (o && o.t ? Promise.resolve({
      title: o.t,
      year: o.y
    }) : fetchVideoDetailRawAsync(r.source, r.id).then(function (e) {
      return saveCachedDetailMeta(i, e.title || "", e.year || "", e.episodes || []), {
        title: String(e.title || ""),
        year: String(e.year || "")
      };
    })).then(function (e) {
      var r = buildCommentMediaId(e.title, e.year, t);
      return fetchJsonAsync("/api/comments?mediaId=" + encodeURIComponent(r)).then(function (e) {
        return mapCommentsResponse(e && e.comments, a, n, t);
      });
    });
  },
  topics: function () {
    return Promise.all([fetchHtmlAsync("/").then(extractFeaturedCollectionsFromHome).catch(function () {
      return [];
    }), fetchJsonAsync("/api/collections?page=1&limit=30").catch(function () {
      return {
        data: []
      };
    })]).then(function (e) {
      for (var r = e[0] || [], t = e[1] && Array.isArray(e[1].data) ? e[1].data : [], a = {}, n = [], i = 0; i < r.length; i++) {
        var o = r[i] && r[i].folder,
          s = r[i] && Array.isArray(r[i].covers) ? r[i].covers : [];
        if (o && o.id && !o.containsSensitiveContent && parseInt(o.itemCount, 10) > 0) {
          a[o.id] = !0;
          for (var c = [], u = 0; u < s.length; u++) {
            var l = absHttpsUrl(s[u] && s[u].image);
            l && c.push(l);
          }
          var f = {
            id: hashSafeInt("topic:" + o.id),
            slug: String(o.id),
            title: String(o.name || "精选片单").trim(),
            cover: c[0] || absHttpsUrl(o.owner && o.owner.avatar),
            intro: String(o.description || "").trim(),
            video_count: parseInt(o.itemCount, 10) || 0
          };
          c.length > 1 && (f.cover_fallbacks = c.slice(1, 3)), n.push(f);
        }
      }
      for (var h = 0; h < t.length; h++) {
        var d = t[h];
        if (d && d.id && !a[d.id] && !d.containsSensitiveContent) {
          var m = parseInt(d.itemCount, 10) || 0;
          m <= 0 || /音乐|歌单|电台|广播/.test(String(d.name || "")) || (a[d.id] = !0, n.push({
            id: hashSafeInt("topic:" + d.id),
            slug: String(d.id),
            title: String(d.name || "公开片单").trim(),
            cover: absHttpsUrl(d.owner && d.owner.avatar),
            intro: String(d.description || "").trim(),
            video_count: m
          }));
        }
      }
      return {
        items: n
      };
    });
  },
  topic: function (e) {
    var r = String(e && e.slug || "").trim(),
      t = Math.max(1, parseInt(e && e.page || 1, 10) || 1),
      a = Math.min(50, Math.max(1, parseInt(e && e.size || 20, 10) || 20));
    if (!r || !/^[a-z0-9_-]{4,64}$/i.test(r)) throw new Error("无效专题编号");
    return fetchJsonAsync("/api/collections/" + encodeURIComponent(r)).then(function (e) {
      for (var n = e && e.data || {}, i = n.collection || {}, o = Array.isArray(n.items) ? n.items : [], s = [], c = 0; c < o.length; c++) {
        var u = o[c];
        if (u && (!u.type || "video" === u.type)) {
          var l = parseWatchUrl(u.url);
          l && s.push({
            id: l.id,
            source: l.source,
            title: u.title,
            poster: u.image,
            year: u.year,
            category: u.category,
            area: u.area,
            language: u.language,
            score: u.score,
            description: u.description,
            updatedAt: u.createdAt,
            episodeCount: 1
          });
        }
      }
      var f = mapCardList(s, null),
        h = f.length,
        d = h > 0 ? Math.ceil(h / a) : 0,
        m = (t - 1) * a,
        p = m < h ? f.slice(m, m + a) : [],
        v = f[0] && f[0].cover || absHttpsUrl(i.owner && i.owner.avatar);
      return {
        topic: {
          id: hashSafeInt("topic:" + r),
          slug: r,
          title: String(i.name || "精选专题").trim(),
          cover: v,
          intro: String(i.description || "").trim(),
          video_count: h
        },
        videos: {
          items: p,
          pagination: {
            page: t,
            pages: d,
            size: a,
            total: h
          }
        }
      };
    });
  },
  tags: function () {
    for (var e = [], r = 1, t = 0; t < TAG_GROUPS.length; t++) {
      for (var a = TAG_GROUPS[t], n = [], i = 0; i < a.items.length; i++) n.push({
        id: r++,
        name: a.items[i][0],
        slug: a.items[i][1],
        video_count: a.items[i][2]
      });
      e.push({
        code: a.code,
        name: a.name,
        sort: t + 1,
        tags: n
      });
    }
    return {
      categories: e
    };
  },
  hotTags: function () {
    for (var e = [["科幻片", "scifi"], ["动作片", "action"], ["国产剧", "cn-tv"], ["欧美剧", "us-tv"], ["日本动漫", "jp-anime"], ["短剧", "short-drama"], ["悬疑", "suspense"], ["大陆", "mainland"], ["日本", "japan"], ["韩国", "korea"]], r = [], t = 0; t < e.length; t++) r.push({
      name: e[t][0],
      slug: e[t][1]
    });
    return {
      items: r
    };
  },
  tagVideos: function (e) {
    var r = String(e && e.tag || "").trim(),
      t = Math.max(1, parseInt(e && e.page || 1, 10) || 1),
      a = Math.min(50, Math.max(1, parseInt(e && e.size || 24, 10) || 24)),
      n = "score" === String(e && e.sort || "updated").trim().toLowerCase() ? "score" : "updated";
    if (!r) return emptyPage(t, a, 0, 0);
    var i = AREA_TAG_MAP[r];
    if (i) return this.category({
      cate: "movie",
      sort: i,
      order: n,
      page: t,
      size: a
    });
    var o = GENRE_TO_CATEGORY[r];
    return o ? "anime" === o.cate ? this.category({
      cate: "anime",
      sort: "all",
      order: n,
      page: t,
      size: a
    }) : o.area || !o.filter ? this.category({
      cate: o.cate,
      sort: o.area || "all",
      order: n,
      page: t,
      size: a
    }) : fetchReliableCategoryAsync(o.cate, t).then(function (e) {
      for (var r = [], i = 0; i < e.items.length; i++) {
        var s = e.items[i];
        s && String(s.category || "").indexOf(o.filter) >= 0 && r.push(s);
      }
      var c = mapCardList(r.length ? r : e.items, n),
        u = e.hasMore && c.length > 0 ? Math.max(t + 1, t + 3) : c.length ? t : 0;
      return {
        items: c,
        pagination: {
          page: t,
          pages: u,
          size: c.length || a,
          total: u * (c.length || a)
        }
      };
    }) : this.search({
      q: r,
      page: t,
      size: a,
      kind: "video"
    }).then(function (e) {
      return {
        items: "score" === n ? e.items.slice().sort(function (e, r) {
          return (r.score || 0) - (e.score || 0);
        }) : e.items,
        pagination: e.pagination
      };
    });
  },
  rank: function (e) {
    var r = String(e && e.kind || "hot").trim();
    return Promise.all([fetchDanmakuRoomsAsync(), fetchReliableCategoryAsync("movie", 1, ["zy360", "mdzy"]), fetchReliableCategoryAsync("tv", 1, ["zy360", "mdzy"])]).then(function (e) {
      for (var t = [], a = 0; a < e[0].length; a++) {
        var n = e[0][a];
        n && "bfzy" !== n.source && "lzi" !== n.source && "jisu" !== n.source && t.push(n);
      }
      var i = dedupeRawItems(t.concat(e[1].items || [], e[2].items || [])),
        o = function (e) {
          "recommend" === r ? e.sort(function (e, r) {
            var t = parseScore(r.score) - parseScore(e.score);
            return 0 !== t ? t : (parseInt(r.sourceCount, 10) || 1) - (parseInt(e.sourceCount, 10) || 1);
          }) : "potential" === r ? e.sort(function (e, r) {
            var t = parseDateMs(r.updatedAt) - parseDateMs(e.updatedAt);
            return 0 !== t ? t : (parseInt(r.sourceCount, 10) || 1) - (parseInt(e.sourceCount, 10) || 1);
          }) : e.sort(function (e, r) {
            var t = (parseInt(r._viewerCount, 10) || 0) - (parseInt(e._viewerCount, 10) || 0);
            if (0 !== t) return t;
            var a = (parseInt(r.sourceCount, 10) || 1) - (parseInt(e.sourceCount, 10) || 1);
            return 0 !== a ? a : parseScore(r.score) - parseScore(e.score);
          });
          for (var t = [], a = 0; a < e.length && t.length < 30; a++) {
            var n = e[a],
              i = encodeVideoId(n.source, n.id);
            if (i) {
              var o = Math.max(1, parseInt(n.episodeCount, 10) || 1),
                s = parseScore(n.score),
                c = parseInt(n._viewerCount, 10) || 0,
                u = Math.max(1, parseInt(n.sourceCount, 10) || 1),
                l = "recommend" === r ? "评分" : c > 0 ? "在看" : "多源热度",
                f = "recommend" === r ? Math.round(10 * s) : c > 0 ? c : 100 * u,
                h = {
                  rank: t.length + 1,
                  video_id: i,
                  title: n.title,
                  cover: absHttpsUrl(n.poster || n.image || ""),
                  tags: cleanTags([n.category, n.area, n.year, n.remarks]),
                  score: s,
                  cate_name: String(n.category || "影视").trim(),
                  episode_count: o,
                  is_finished: isFinishedRemarks(n.remarks, o),
                  metric_label: l,
                  metric_value: f,
                  metrics: {
                    collect: 0,
                    comment: 0,
                    like: 0,
                    play: f
                  }
                };
              Array.isArray(n._coverFallbacks) && n._coverFallbacks.length && (h.cover_fallbacks = n._coverFallbacks), t.push(h);
            }
          }
          return flushIdBuckets(), {
            type: r,
            items: t
          };
        };
      return i.length ? o(i) : fetchSsrCategoryAsync("movie", "", "updated", 1).then(function (e) {
        return o(dedupeRawItems(e.items));
      });
    });
  },
  searchHot: function () {
    return Promise.all([fetchDanmakuRoomsAsync(), fetchReliableCategoryAsync("tv", 1, ["zy360", "mdzy"]), fetchReliableCategoryAsync("movie", 1, ["zy360", "mdzy"])]).then(function (e) {
      for (var r = [], t = 0; t < e[0].length; t++) {
        var a = e[0][t];
        a && "bfzy" !== a.source && "lzi" !== a.source && "jisu" !== a.source && r.push(a);
      }
      var n = dedupeRawItems(r.concat(e[1].items || [], e[2].items || []));
      n.sort(function (e, r) {
        var t = (parseInt(r._viewerCount, 10) || 0) - (parseInt(e._viewerCount, 10) || 0);
        if (0 !== t) return t;
        var a = (parseInt(r.sourceCount, 10) || 1) - (parseInt(e.sourceCount, 10) || 1);
        return 0 !== a ? a : parseScore(r.score) - parseScore(e.score);
      });
      for (var i = [], o = 0; o < n.length && i.length < 20; o++) {
        var s = n[o],
          c = encodeVideoId(s.source, s.id);
        if (c) {
          var u = parseInt(s._viewerCount, 10) || 0,
            l = Math.max(1, parseInt(s.sourceCount, 10) || 1);
          i.push({
            video_id: c,
            title: s.title,
            plays: u > 0 ? u + " 人在看" : l > 1 ? l + " 源同步" : s.remarks || "热播"
          });
        }
      }
      return flushIdBuckets(), {
        items: i
      };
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