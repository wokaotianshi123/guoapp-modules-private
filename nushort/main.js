(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "nushort";
var __hgInfo = {
  "name": "NUShort 短剧",
  "origins": [
    "https://nushort.net",
    "https://nushort.cc"
  ],
  "mediaOrigins": [
    "https://nushort.net",
    "https://*.nushort.net",
    "https://nushort.cc",
    "https://*.nushort.cc"
  ],
  "publishOrigins": [],
  "baseUrl": "https://nushort.net",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "http"
};
var __hgChannels = [
  {
    "id": "all",
    "label": "全部剧集"
  },
  {
    "id": "new",
    "label": "新剧速递"
  },
  {
    "id": "upd",
    "label": "每日更新"
  },
  {
    "id": "push",
    "label": "站长推荐"
  },
  {
    "id": "ai_real",
    "label": "AI真人"
  },
  {
    "id": "ai_comic",
    "label": "AI漫剧"
  },
  {
    "id": "real_person",
    "label": "真人短剧"
  },
  {
    "id": "real_movie",
    "label": "真人影剧"
  },
  {
    "id": "gem",
    "label": "精选高能"
  },
  {
    "id": "tiktok",
    "label": "TikTok新晋"
  },
  {
    "id": "r18",
    "label": "18+专区"
  },
  {
    "id": "special",
    "label": "特别企划"
  },
  {
    "id": "status",
    "label": "完结状态"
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

var STORAGE_BUCKET_COUNT = 16,
  STORAGE_BUCKET_MAX_CHARS = 28e3,
  DEFAULT_BASE_URL = "https://nushort.net",
  FALLBACK_ORIGINS = ["https://nushort.net", "https://nushort.cc"],
  VALID_ORDERS = {
    name: "name",
    hot: "hot",
    score: "score",
    new: "new",
    push: "push",
    likes: "likes",
    created: "created"
  },
  CATEGORIES = [{
    id: "all",
    name: "全部剧集"
  }, {
    id: "new",
    name: "新剧速递"
  }, {
    id: "upd",
    name: "每日更新"
  }, {
    id: "push",
    name: "站长推荐"
  }, {
    id: "ai_real",
    name: "AI真人"
  }, {
    id: "ai_comic",
    name: "AI漫剧"
  }, {
    id: "real_person",
    name: "真人短剧"
  }, {
    id: "real_movie",
    name: "真人影剧"
  }, {
    id: "gem",
    name: "精选高能"
  }, {
    id: "tiktok",
    name: "TikTok新晋"
  }, {
    id: "r18",
    name: "18+专区"
  }, {
    id: "special",
    name: "特别企划"
  }, {
    id: "status",
    name: "完结状态"
  }],
  CHANNEL_FILTERS = {
    all: {
      params: {},
      defaultOrder: "hot"
    },
    new: {
      params: {
        new: "true"
      },
      defaultOrder: "created"
    },
    upd: {
      params: {
        upd: "true"
      },
      defaultOrder: "new"
    },
    push: {
      params: {},
      fixedOrder: "push",
      defaultOrder: "push"
    },
    ai_real: {
      params: {
        type: "AI真人"
      },
      defaultOrder: "hot"
    },
    ai_comic: {
      params: {
        type: "AI漫剧"
      },
      defaultOrder: "hot"
    },
    real_person: {
      params: {
        type: "真人"
      },
      defaultOrder: "hot"
    },
    real_movie: {
      params: {
        type: "真人影剧"
      },
      defaultOrder: "hot"
    },
    gem: {
      params: {
        mod: "m_gem"
      },
      defaultOrder: "created"
    },
    tiktok: {
      params: {
        badge: "TikTok新晋"
      },
      defaultOrder: "created"
    },
    r18: {
      params: {
        badge: "18+"
      },
      defaultOrder: "hot"
    },
    special: {
      params: {
        special: "true"
      },
      defaultOrder: "new"
    },
    status: {
      params: {},
      statusTabs: !0,
      defaultOrder: "hot"
    }
  };
function appError(e) {
  var r = new Error(String(e || "操作失败"));
  return r.code = "APP_ERROR", r.userFacing = !0, r;
}
function http401Error(e) {
  return new Error("HTTP 401: " + String(e || "登录已失效，请重新登录"));
}
function str(e, r) {
  return null == e ? r || "" : String(e);
}
function intNum(e, r) {
  var t = Number(e);
  return !isFinite(t) || t < 0 ? r || 0 : Math.floor(t);
}
function numVal(e, r) {
  var t = Number(e);
  return isFinite(t) ? t : r || 0;
}
function clamp(e, r, t) {
  return e < r ? r : e > t ? t : e;
}
function normPage(e) {
  var r = Math.floor(Number(e));
  return isFinite(r) && r >= 1 ? r : 1;
}
function normSize(e, r, t) {
  var a = Math.floor(Number(e));
  return !isFinite(a) || a < 1 ? r || 20 : a > (t || 60) ? t || 60 : a;
}
function getBaseUrl(e) {
  var r = e || "undefined" != typeof host && host && host.info && host.info.baseUrl || DEFAULT_BASE_URL,
    t = String(r || DEFAULT_BASE_URL).trim().replace(/\/+$/, "");
  return /^https:\/\//i.test(t) ? t : DEFAULT_BASE_URL;
}
function getToken() {
  return "undefined" != typeof host && host && host.auth && host.auth.token ? String(host.auth.token || "").trim() : "";
}
function splitUrlParts(e) {
  var r = String(e || "").trim();
  if (!r) return null;
  var t = /^(https?:\/\/[^/?#]+)(\/.*)?$/i.exec(r);
  return t ? {
    origin: t[1].toLowerCase(),
    path: t[2] || "/"
  } : 0 === r.indexOf("//") ? null : {
    origin: "",
    path: "/" === r.charAt(0) ? r : "/" + r
  };
}
function absUrl(e, r) {
  var t = String(e || "").trim();
  if (!t) return "";
  var a = getBaseUrl(r);
  return /^https:\/\//i.test(t) || /^http:\/\//i.test(t) ? t : 0 === t.indexOf("//") ? "https:" + t : "/" === t.charAt(0) ? a + t : a + "/" + t;
}
function resolveCover(e, r) {
  var t = String(e || "").trim();
  if (!t) return {
    cover: "",
    fallbacks: []
  };
  var a = splitUrlParts(t);
  if (a && (!a.origin || /^https:\/\/(?:www\.)?nushort\.(?:net|cc)$/i.test(a.origin))) {
    var i = /^\/covers\/(?!t\d*\/)([^/?#]+)\.(png|jpe?g|webp)(\?.*)?$/i.exec(a.path);
    if (i) {
      var n = "/covers/t/" + i[1] + ".webp" + (i[3] || ""),
        o = a.origin ? a.origin + a.path : absUrl(a.path, r);
      return {
        cover: a.origin ? a.origin + n : absUrl(n, r),
        fallbacks: [o]
      };
    }
  }
  return {
    cover: absUrl(t, r),
    fallbacks: []
  };
}
function buildQs(e) {
  for (var r = [], t = Object.keys(e || {}), a = 0; a < t.length; a++) {
    var i = t[a],
      n = e[i];
    null != n && "" !== n && r.push(encodeURIComponent(i) + "=" + encodeURIComponent(String(n)));
  }
  return r.length ? "?" + r.join("&") : "";
}
function hashSlugToInt(e) {
  for (var r = String(e || ""), t = 2166136261, a = 84696351, i = 0; i < r.length; i++) {
    var n = r.charCodeAt(i);
    t ^= n, t = Math.imul(t, 16777619) >>> 0, a = Math.imul(a ^ n + i + 1, 2246822507) >>> 0;
  }
  return (67108864 * (67108863 & t) + (67108863 & a)) % 4503599626e6 + 1e6;
}
function bucketOfId(e) {
  return Math.floor(Math.abs(Number(e))) % STORAGE_BUCKET_COUNT;
}
function createIdCtx() {
  return {
    buckets: Object.create(null),
    dirty: Object.create(null)
  };
}
function loadBucket(e, r) {
  var t = "idmap_" + r;
  if (Object.prototype.hasOwnProperty.call(e.buckets, t)) return e.buckets[t];
  var a = [];
  try {
    var i = host.storage.get(t);
    if (i) {
      var n = JSON.parse(i);
      if (Array.isArray(n)) for (var o = 0; o < n.length; o++) {
        var s = n[o];
        Array.isArray(s) && s.length >= 2 && Number(s[0]) > 0 && "string" == typeof s[1] && s[1] && a.push([Math.floor(Number(s[0])), s[1]]);
      }
    }
  } catch (e) {}
  return e.buckets[t] = a, a;
}
function rememberSlug(e, r) {
  var t = String(r || "").trim();
  if (!t) return 0;
  for (var a = hashSlugToInt(t), i = 0; i < 8; i++) {
    for (var n = a + i, o = bucketOfId(n), s = loadBucket(e, o), l = !1, u = 0; u < s.length; u++) {
      if (s[u][1] === t) return s[u][0];
      if (s[u][0] === n && s[u][1] !== t) {
        l = !0;
        break;
      }
    }
    if (!l) return s.push([n, t]), e.dirty["idmap_" + o] = !0, n;
  }
  return a;
}
function flushIdMap(e) {
  for (var r = Object.keys(e.dirty), t = 0; t < r.length; t++) {
    var a = r[t];
    if (e.dirty[a]) {
      for (var i = e.buckets[a] || [], n = JSON.stringify(i); n.length > STORAGE_BUCKET_MAX_CHARS && i.length > 1;) {
        var o = Math.max(1, Math.floor(.15 * i.length));
        i = i.slice(o), e.buckets[a] = i, n = JSON.stringify(i);
      }
      try {
        host.storage.set(a, n);
      } catch (r) {
        for (; i.length > 8;) {
          i = i.slice(Math.max(1, Math.floor(i.length / 2))), e.buckets[a] = i;
          try {
            host.storage.set(a, JSON.stringify(i));
            break;
          } catch (e) {}
        }
      }
      e.dirty[a] = !1;
    }
  }
}
function resolveSlug(e, r) {
  var t = Math.floor(Number(r));
  if (!isFinite(t) || t <= 0) throw appError("无效的影片编号");
  for (var a = loadBucket(e, bucketOfId(t)), i = a.length - 1; i >= 0; i--) if (a[i][0] === t) return a[i][1];
  throw new Error("未找到影片标识，请从列表或搜索刷新后再试");
}
function parseJsonResponse(e, r) {
  var t = null;
  if (e && e.text) try {
    t = JSON.parse(e.text);
  } catch (e) {}
  if (!e) throw new Error(r || "网络请求无响应");
  if (401 === e.status) throw http401Error(t && (t.error || t.message) || "登录状态已失效");
  if (!e.ok) {
    var a = t && (t.error || t.message) || "HTTP " + e.status;
    throw new Error("HTTP " + e.status + ": " + a);
  }
  if (null === t) throw new Error(r || "站点返回非 JSON 响应");
  return t;
}
function apiGet(e, r) {
  try {
    var t = r || {},
      a = {
        url: getBaseUrl(t.baseUrl) + e,
        method: "GET",
        headers: {
          Accept: "application/json"
        },
        timeoutMs: t.timeoutMs || 12e3
      },
      i = void 0 !== t.token ? t.token : getToken();
    return __hgSyncPromise.resolve((i && (a.cookies = i), parseJsonResponse(__hgAwait(host.fetchAsync(a)), "接口返回无效数据")));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function apiWrite(e, r, t, a) {
  try {
    var i = a || {},
      n = {
        url: getBaseUrl(i.baseUrl) + r,
        method: e,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify(void 0 === t ? {} : t),
        timeoutMs: i.timeoutMs || 12e3
      },
      o = void 0 !== i.token ? i.token : getToken();
    return __hgSyncPromise.resolve((o && (n.cookies = o), __hgAwait(host.fetchAsync(n))));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function buildCookieHeader(e, r) {
  if (e && "object" == typeof e) {
    for (var t = [], a = Object.keys(e), i = 0; i < a.length; i++) {
      var n = a[i],
        o = e[n];
      null != o && "" !== String(o) && t.push(n + "=" + String(o));
    }
    if (t.length > 0) return t.join("; ");
  }
  return String(r || "").trim();
}
function mergeCookies(e, r) {
  var t,
    a = Object.create(null);
  if (e) for (var i = Object.keys(e), n = 0; n < i.length; n++) e[t = i[n]] && (a[t] = e[t]);
  if (r) for (var o = Object.keys(r), s = 0; s < o.length; s++) "" === r[t = o[s]] ? delete a[t] : r[t] && (a[t] = r[t]);
  return a;
}
function normalizeTagStrings(e) {
  if (!Array.isArray(e)) return [];
  for (var r = [], t = Object.create(null), a = 0; a < e.length; a++) {
    var i = "string" == typeof e[a] ? e[a].trim() : e[a] && e[a].name ? String(e[a].name).trim() : "";
    i && !t[i] && (t[i] = !0, r.push(i));
  }
  return r;
}
function toCard(e, r, t) {
  var a = str(r && r.id).trim(),
    i = rememberSlug(e, a),
    n = resolveCover(r && r.cover, t),
    o = r && r.rating && void 0 !== r.rating.avg ? r.rating.avg : r && r.score,
    s = [];
  r && r.tagline && s.push(str(r.tagline).trim()), r && r.enName && -1 === s.indexOf(str(r.enName).trim()) && s.push(str(r.enName).trim());
  var l = intNum(r && (void 0 !== r.eps ? r.eps : r.episode_count) || 0, 0),
    u = {
      id: i,
      title: str(r && (r.name || r.enName) || a || "未命名").trim(),
      cover: n.cover,
      tags: normalizeTagStrings(r && r.tags),
      score: Math.round(100 * numVal(o, 0)) / 100,
      episode_count: l,
      total_episodes: l,
      hot: intNum(r && (void 0 !== r.views ? r.views : r.pv) || 0, 0),
      like_count: intNum(r && r.likes, 0),
      collect_count: intNum(r && r.favs, 0),
      comment_count: intNum(r && (void 0 !== r.commentCount ? r.commentCount : r.comments), 0),
      is_finished: Boolean(r && r.finished),
      is_original: 0
    };
  return n.fallbacks.length && (u.cover_fallbacks = n.fallbacks), s.length && (u.description = s.join(" · ")), r && (r.updated || r.year) && (u.created_at = str(r.updated || r.year)), u;
}
function toPage(e, r, t, a) {
  var i = intNum(a, e.length);
  return {
    items: e,
    pagination: {
      page: r,
      pages: i > 0 ? Math.ceil(i / t) : 0,
      size: t,
      total: i
    }
  };
}
function isTrailerEpisode(e) {
  if (!e || "object" != typeof e) return !1;
  var r = Number(e.no),
    t = str(e.name).trim();
  return !!(isFinite(r) && r < 0) || !(0 !== r || !/预告|預告|trailer|preview/i.test(t));
}
function normalizeEpisodes(e) {
  if (!Array.isArray(e) || !e.length) return [];
  for (var r = [], t = !1, a = 0; a < e.length; a++) {
    var i = e[a];
    i && "object" == typeof i && (r.push({
      raw: i,
      idx: a
    }), isTrailerEpisode(i) || (t = !0));
  }
  for (var n = [], o = 0; o < r.length; o++) t && isTrailerEpisode(r[o].raw) || n.push(r[o]);
  n.sort(function (e, r) {
    var t = Number(e.raw.no),
      a = Number(r.raw.no);
    return isFinite(t) && isFinite(a) && t !== a ? t - a : e.idx - r.idx;
  });
  for (var s = [], l = 0; l < n.length; l++) {
    var u = n[l].raw,
      c = l + 1,
      p = str(u.name).trim() || "第 " + c + " 集";
    s.push({
      ep_num: c,
      rawNo: isFinite(Number(u.no)) ? Number(u.no) : c,
      title: p,
      duration: intNum(u.dur || u.duration, 0),
      status: 1,
      raw: u
    });
  }
  return s;
}
function parseQualityHeight(e) {
  var r = /(\d{3,4})\s*[pP]/.exec(String(e || ""));
  return r ? intNum(r[1], 0) : /4\s*k/i.test(String(e || "")) ? 2160 : /2\s*k/i.test(String(e || "")) ? 1440 : 0;
}
function sanitizeQualityId(e, r) {
  var t = String(e || "").replace(/[^A-Za-z0-9._-]+/g, "_").replace(/^_+|_+$/g, "");
  return t || (t = "q_" + (r + 1)), t.slice(0, 48);
}
function sanitizeQualityLabel(e, r) {
  return (String(e || r || "原画").replace(/[<>]/g, "").replace(/[\u0000-\u001f]/g, " ").trim() || r || "原画").slice(0, 32);
}
function formatTimeDisplay(e) {
  if ("number" == typeof e && isFinite(e) && e > 1e9) {
    var r = new Date(e > 1e12 ? e : 1e3 * e);
    if (!isNaN(r.getTime())) return r.toISOString();
  }
  return "string" == typeof e && e.trim() ? e.trim() : "";
}
function extractCommentsList(e, r) {
  var t = [];
  if (!Array.isArray(r)) return t;
  for (var a = 0; a < r.length; a++) {
    var i = r[a];
    if (i && "object" == typeof i) {
      var n = rememberSlug(e, "cm:" + str(i.id || a)),
        o = hashSlugToInt("uid:" + str(i.uid || i.nick || "guest")),
        s = Array.isArray(i.replies) ? extractCommentsList(e, i.replies) : [],
        l = {
          id: n,
          user_id: o,
          nickname: str(i.nick || "匿名剧友").trim() || "匿名剧友",
          avatar: i.av ? absUrl(i.av) : "",
          avatar_color: "#6366f1",
          text: str(i.text || ""),
          time: formatTimeDisplay(i.at),
          like_count: intNum(i.likes, 0),
          liked: Boolean(i.liked),
          reply_count: s.length,
          reply_id: i.replyTo ? rememberSlug(e, "cm:" + str(i.replyTo)) : 0,
          reply_list: s
        };
      l.time && (l.created_at = l.time), t.push(l);
    }
  }
  return t;
}
function extractShelfFavSlugs(e) {
  for (var r = e && Array.isArray(e.fav) ? e.fav : [], t = [], a = 0; a < r.length; a++) {
    var i = r[a],
      n = "string" == typeof i ? i : i && i.id ? String(i.id) : "";
    n && t.push(n);
  }
  return t;
}
function extractShelfEpLikes(e, r) {
  var t = r && r.epfav,
    a = [];
  if (Array.isArray(t)) for (var i = 0; i < t.length; i++) {
    var n = t[i];
    if (n) if ("string" == typeof n) {
      var o = n.lastIndexOf(":");
      if (o > 0) {
        var s = n.slice(0, o).trim(),
          l = Number(n.slice(o + 1));
        if (s && isFinite(l)) {
          var u = Math.floor(l);
          a.push({
            video_id: rememberSlug(e, s),
            ep: u >= 1 ? u : 1,
            rawNo: u
          });
        }
      }
    } else if ("object" == typeof n) {
      var c = str(n.id).trim(),
        p = c.lastIndexOf(":"),
        d = str(n.film).trim() || (p > 0 ? c.slice(0, p).trim() : c),
        f = void 0 !== n.no ? Number(n.no) : void 0 !== n.ep ? Number(n.ep) : p > 0 ? Number(c.slice(p + 1)) : NaN;
      if (d && isFinite(f)) {
        var m = Math.floor(f);
        a.push({
          video_id: rememberSlug(e, d),
          ep: m >= 1 ? m : 1,
          rawNo: m
        });
      }
    }
  } else if (t && "object" == typeof t) for (var h = Object.keys(t), g = 0; g < h.length; g++) {
    var v = h[g],
      y = t[v];
    if (Array.isArray(y) && y.length) for (var k = rememberSlug(e, v), b = 0; b < y.length; b++) {
      var w = Number(y[b]);
      if (isFinite(w)) {
        var A = Math.floor(w);
        a.push({
          video_id: k,
          ep: A >= 1 ? A : 1,
          rawNo: A
        });
      }
    }
  }
  return a;
}
function buildAccountSnapshot(e, r, t) {
  for (var a = r || {}, i = extractShelfFavSlugs(t), n = [], o = 0; o < i.length; o++) n.push(rememberSlug(e, i[o]));
  for (var s = t && Array.isArray(t.history) ? t.history : [], l = 0; l < s.length; l++) {
    var u = s[l] && s[l].id ? str(s[l].id) : "";
    u && rememberSlug(e, u);
  }
  for (var c = extractShelfEpLikes(e, t), p = [], d = 0; d < c.length; d++) p.push({
    video_id: c[d].video_id,
    ep: c[d].ep
  });
  flushIdMap(e);
  var f = str(a.account || a.username || "").trim(),
    m = str(a.nick || a.nickname || f || "会员").trim();
  return {
    id: hashSlugToInt("user:" + str(a.id || f || m)),
    username: f,
    nickname: m,
    avatar: a.avatar ? absUrl(a.avatar) : "",
    avatar_color: "#6366f1",
    sign: str(a.bio || a.sign || ""),
    desc: str(a.bio || ""),
    user_type: str(a.role || "member"),
    counts: {
      collect: n.length,
      favorites: n.length,
      history: s.length
    },
    interactions: {
      like_video_ids: [],
      favorite_video_ids: n,
      follow_user_ids: [],
      like_video_episodes: p
    }
  };
}
function buildFilmBrief(e, r) {
  var t = e || {};
  return {
    id: str(t.id),
    name: str(t.name || t.enName || t.id),
    cover: str(t.cover || ""),
    type: str(t.type || ""),
    group: str(t.group || ""),
    tagInfo: Array.isArray(t.tagInfo) ? t.tagInfo : [],
    tags: normalizeTagStrings(t.tags).slice(0, 3),
    badges: Array.isArray(t.badges) ? t.badges : [],
    enName: str(t.enName || ""),
    tagline: str(t.tagline || ""),
    eps: intNum(t.eps, r || 0),
    finished: Boolean(t.finished),
    score: numVal(t.score, 0),
    views: intNum(t.views, 0),
    updated: str(t.updated || "")
  };
}
function buildShelfBase(e) {
  var r,
    t = [],
    a = [],
    i = [],
    n = [],
    o = e && Array.isArray(e.fav) ? e.fav : [],
    s = e && Array.isArray(e.history) ? e.history : [],
    l = e && Array.isArray(e.later) ? e.later : [],
    u = e && e.epfav;
  for (r = 0; r < o.length; r++) {
    var c = "string" == typeof o[r] ? o[r] : o[r] && o[r].id;
    c && t.push(String(c));
  }
  for (r = 0; r < s.length; r++) {
    var p = s[r];
    if (!p || "object" != typeof p || !p.hidden) {
      var d = "string" == typeof p ? p : p && p.id;
      d && a.push(String(d));
    }
  }
  for (r = 0; r < l.length; r++) {
    var f = "string" == typeof l[r] ? l[r] : l[r] && l[r].id;
    f && i.push(String(f));
  }
  if (Array.isArray(u)) for (r = 0; r < u.length; r++) {
    var m = "string" == typeof u[r] ? u[r] : u[r] && u[r].id;
    m && n.push(String(m));
  } else u && "object" == typeof u && (n = Object.keys(u));
  return {
    fav: t,
    history: a,
    later: i,
    epfav: n
  };
}
function extractAge(e) {
  var r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(e || "").trim());
  if (!r) return -1;
  var t = Number(r[1]),
    a = Number(r[2]),
    i = Number(r[3]);
  if (a < 1 || a > 12 || i < 1 || i > 31) return -1;
  var n = new Date(Date.UTC(t, a - 1, i));
  if (n.getUTCFullYear() !== t || n.getUTCMonth() !== a - 1 || n.getUTCDate() !== i) return -1;
  var o = new Date(),
    s = o.getUTCFullYear() - t,
    l = o.getUTCMonth() + 1;
  return (l < a || l === a && o.getUTCDate() < i) && (s -= 1), s;
}
function pickUpstreamError(e, r) {
  if (e && "object" == typeof e) {
    var t = e.error || e.message || e.msg;
    if ("string" == typeof t && t.trim()) return t.trim();
  }
  return r;
}
function init() {
  try {
    return __hgSyncPromise.resolve({
      ok: !0
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function home(e) {
  try {
    for (var r = normPage(e && e.page), t = normSize(e && e.size, 20, 60), a = __hgAwait(apiGet("/api/films" + buildQs({
        page: r,
        size: t,
        order: "hot"
      }))), i = createIdCtx(), n = Array.isArray(a && a.items) ? a.items : [], o = [], s = 0; s < n.length; s++) o.push(toCard(i, n[s]));
    return __hgSyncPromise.resolve((flushIdMap(i), toPage(o, r, t, a && void 0 !== a.total ? a.total : o.length)));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function search(e) {
  try {
    var r = str(e && e.q).trim(),
      t = e && e.kind ? String(e.kind) : "video",
      a = normPage(e && e.page),
      i = normSize(e && e.size, 20, 60);
    if ("post" === t) return __hgSyncPromise.resolve({
      items: [],
      pagination: {
        page: a,
        pages: 0,
        size: i,
        total: 0
      },
      keyword: r
    });
    for (var n = __hgAwait(apiGet("/api/films" + buildQs({
        q: r,
        page: a,
        size: i
      }))), o = createIdCtx(), s = Array.isArray(n && n.items) ? n.items : [], l = [], u = 0; u < s.length; u++) l.push(toCard(o, s[u]));
    flushIdMap(o);
    var c = toPage(l, a, i, n && void 0 !== n.total ? n.total : l.length);
    return __hgSyncPromise.resolve((c.keyword = r, c));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function categories() {
  try {
    return __hgSyncPromise.resolve({
      items: CATEGORIES.slice(),
      supported: !0
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function category(e) {
  try {
    for (var r = str(e && e.cate, "all").trim() || "all", t = e && e.sort ? String(e.sort).trim() : "", a = e && e.order ? String(e.order).trim() : "", i = normPage(e && e.page), n = normSize(e && e.size, 20, 60), o = CHANNEL_FILTERS[r] || {
        params: {
          type: r
        },
        defaultOrder: "hot"
      }, s = {
        page: i,
        size: n
      }, l = Object.keys(o.params), u = 0; u < l.length; u++) s[l[u]] = o.params[l[u]];
    if (o.statusTabs && (s.finished = "ongoing" === t ? "false" : "true"), o.fixedOrder) s.order = o.fixedOrder;else {
      var c = VALID_ORDERS[a] || !o.statusTabs && VALID_ORDERS[t] || o.defaultOrder || "hot";
      s.order = c;
    }
    for (var p = __hgAwait(apiGet("/api/films" + buildQs(s))), d = createIdCtx(), f = Array.isArray(p && p.items) ? p.items : [], m = [], h = 0; h < f.length; h++) m.push(toCard(d, f[h]));
    return __hgSyncPromise.resolve((flushIdMap(d), toPage(m, i, n, p && void 0 !== p.total ? p.total : m.length)));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function tags() {
  try {
    for (var e = __hgAwait(apiGet("/api/site")), r = Object.create(null), t = Array.isArray(e && e.tags) ? e.tags : [], a = [], i = 0; i < t.length; i++) {
      var n = t[i];
      if (n && n.t) {
        var o = String(n.t).trim(),
          s = intNum(n.n, 0);
        r[o] = s, a.push({
          t: o,
          n: s
        });
      }
    }
    a.sort(function (e, r) {
      return r.n - e.n;
    });
    for (var l = Object.create(null), u = 0; u < a.length && u < 24; u++) l[a[u].t] = !0;
    for (var c = Array.isArray(e && e.tagGroups) ? e.tagGroups : [], p = Object.create(null), d = [], f = 0; f < c.length; f++) {
      var m = c[f];
      if (m && m.name) {
        for (var h = Array.isArray(m.tags) ? m.tags : [], g = [], v = 0; v < h.length; v++) {
          var y = str(h[v]).trim();
          if (y) {
            p[y] = !0;
            var k = void 0 !== r[y] ? r[y] : 0;
            g.push({
              id: hashSlugToInt("tag:" + y),
              name: y,
              slug: y,
              cate_id: f + 1,
              cate_name: str(m.name).trim(),
              hot_score: k,
              is_hot: Boolean(l[y]),
              sort: v + 1,
              video_count: k
            });
          }
        }
        d.push({
          id: f + 1,
          code: "g_" + (f + 1),
          name: str(m.name).trim(),
          sort: f + 1,
          tags: g
        });
      }
    }
    for (var b = [], w = 0; w < a.length; w++) {
      var A = a[w].t;
      p[A] || b.push({
        id: hashSlugToInt("tag:" + A),
        name: A,
        slug: A,
        cate_id: d.length + 1,
        cate_name: "更多标签",
        hot_score: a[w].n,
        is_hot: Boolean(l[A]),
        sort: b.length + 1,
        video_count: a[w].n
      });
    }
    return __hgSyncPromise.resolve((b.length && d.push({
      id: d.length + 1,
      code: "g_extra",
      name: "更多标签",
      sort: d.length + 1,
      tags: b
    }), {
      categories: d
    }));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function hotTags() {
  try {
    var e = __hgAwait(apiGet("/api/site")),
      r = (Array.isArray(e && e.tags) ? e.tags : []).filter(function (e) {
        return e && e.t;
      }).map(function (e) {
        return {
          t: String(e.t).trim(),
          n: intNum(e.n, 0)
        };
      });
    r.sort(function (e, r) {
      return r.n - e.n;
    });
    for (var t = [], a = 0; a < r.length && a < 24; a++) t.push({
      name: r[a].t,
      slug: r[a].t
    });
    return __hgSyncPromise.resolve({
      items: t
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function tagVideos(e) {
  try {
    for (var r = str(e && e.tag).trim(), t = normPage(e && e.page), a = normSize(e && e.size, 20, 60), i = e && e.sort ? String(e.sort).trim() : "", n = VALID_ORDERS[i] || "hot", o = __hgAwait(apiGet("/api/films" + buildQs({
        tag: r,
        page: t,
        size: a,
        order: n
      }))), s = createIdCtx(), l = Array.isArray(o && o.items) ? o.items : [], u = [], c = 0; c < l.length; c++) u.push(toCard(s, l[c]));
    return __hgSyncPromise.resolve((flushIdMap(s), toPage(u, t, a, o && void 0 !== o.total ? o.total : u.length)));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function rank(e) {
  try {
    for (var r = str(e && e.kind, "hot").trim(), t = "recommend" === r ? "week" : "potential" === r ? "live" : "day", a = __hgAwait(apiGet("/api/rank" + buildQs({
        period: t
      }))), i = createIdCtx(), n = Array.isArray(a && a.items) ? a.items : [], o = [], s = 0; s < n.length; s++) {
      var l = n[s];
      if (l && l.id) {
        var u = rememberSlug(i, str(l.id).trim()),
          c = resolveCover(l.cover),
          p = intNum(void 0 !== l.views ? l.views : l.pv, 0),
          d = intNum(l.favs, 0),
          f = intNum(l.likes, 0),
          m = intNum(void 0 !== l.commentCount ? l.commentCount : l.comments, 0),
          h = l.rating && void 0 !== l.rating.avg ? l.rating.avg : l.score,
          g = "recommend" === r ? "收藏" : "potential" === r ? "互动" : "热度",
          v = "recommend" === r ? d : "potential" === r ? d + f + p : p,
          y = {
            rank: s + 1,
            video_id: u,
            title: str(l.name || l.enName || l.id).trim(),
            cover: c.cover,
            tags: normalizeTagStrings(l.tags),
            score: Math.round(100 * numVal(h, 0)) / 100,
            cate_name: str(l.type || "短剧").trim() || "短剧",
            episode_count: intNum(l.eps, 0),
            is_finished: Boolean(l.finished),
            metric_label: g,
            metric_value: v,
            metrics: {
              collect: d,
              comment: m,
              like: f,
              play: p
            }
          };
        c.fallbacks.length && (y.cover_fallbacks = c.fallbacks), o.push(y);
      }
    }
    return __hgSyncPromise.resolve((flushIdMap(i), {
      items: o,
      type: r
    }));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function searchHot() {
  try {
    for (var e = __hgAwait(apiGet("/api/rank" + buildQs({
        period: "day"
      }))), r = createIdCtx(), t = Array.isArray(e && e.items) ? e.items : [], a = [], i = 0; i < t.length && i < 15; i++) {
      var n = t[i];
      if (n && n.id) {
        var o = rememberSlug(r, str(n.id).trim());
        a.push({
          video_id: o,
          title: str(n.name || n.enName || n.id).trim(),
          plays: String(intNum(void 0 !== n.views ? n.views : n.pv, 0))
        });
      }
    }
    return __hgSyncPromise.resolve((flushIdMap(r), {
      items: a
    }));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function detail(e) {
  try {
    var r = createIdCtx(),
      t = resolveSlug(r, e && e.id),
      a = getToken(),
      i = [apiGet("/api/film/" + encodeURIComponent(t))];
    a && i.push(apiGet("/api/me/shelf").catch(function () {
      return null;
    }));
    var n = __hgAwait(Promise.all(i)),
      o = n[0],
      s = n[1] || null;
    if (!o || !o.id) throw new Error("未找到该影片详情");
    for (var l = rememberSlug(r, str(o.id)), u = normalizeEpisodes(o.episodes), c = [], p = 0, d = 0; d < u.length; d++) c.push({
      ep_num: u[d].ep_num,
      title: u[d].title,
      duration: u[d].duration,
      status: u[d].status
    }), p += u[d].duration;
    var f = resolveCover(o.cover),
      m = o.rating && void 0 !== o.rating.avg ? o.rating.avg : o.score,
      h = {
        collect: intNum(o.favs, 0),
        comment: intNum(void 0 !== o.commentCount ? o.commentCount : o.comments, 0),
        hot: intNum(void 0 !== o.views ? o.views : o.pv, 0),
        like: intNum(o.likes, 0)
      },
      g = str(o.group || o.type || "NUShort").trim() || "NUShort",
      v = str(o.desc || o.tagline || "").trim();
    o.enName && -1 === v.indexOf(str(o.enName).trim()) && (v = v ? str(o.enName).trim() + "\n" + v : str(o.enName).trim());
    var y = {
      id: l,
      title: str(o.name || o.enName || o.id).trim(),
      description: v,
      cover: f.cover,
      tags: normalizeTagStrings(o.tags),
      score: Math.round(100 * numVal(m, 0)) / 100,
      episode_count: c.length || intNum(o.eps, 0),
      total_episodes: intNum(o.eps, c.length) || c.length,
      episodes: c,
      counts: h,
      comment_count: h.comment,
      author: {
        id: hashSlugToInt("group:" + g),
        name: g,
        avatar: ""
      },
      duration: p > 0 && c.length > 0 ? Math.round(p / c.length) : 0,
      is_finished: Boolean(o.finished),
      is_original: 0
    };
    if (f.fallbacks.length && (y.cover_fallbacks = f.fallbacks), o.created && (y.created_at = formatTimeDisplay(o.created)), o.updated && (y.updated_at = formatTimeDisplay(o.updated)), a && s) {
      for (var k = -1 !== extractShelfFavSlugs(s).indexOf(str(o.id)), b = extractShelfEpLikes(r, s), w = !1, A = 0, S = 0; S < b.length; S++) if (b[S].video_id === l) {
        w = !0;
        var _ = void 0 !== b[S].rawNo ? b[S].rawNo : b[S].ep,
          N = u.filter(function (e) {
            return e.rawNo === _;
          })[0];
        A = N ? N.ep_num : b[S].ep;
        break;
      }
      y.interaction = {
        collected: k,
        liked: w,
        liked_ep: A || void 0
      };
    }
    return __hgSyncPromise.resolve((flushIdMap(r), y));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function readLocationHeader(e) {
  if (!e || "object" != typeof e) return "";
  if (e.location) return str(e.location).trim();
  if (e.Location) return str(e.Location).trim();
  for (var r = Object.keys(e), t = 0; t < r.length; t++) if ("location" === r[t].toLowerCase()) return str(e[r[t]]).trim();
  return "";
}
function resolveLocationUrl(e, r, t) {
  if (/^https?:\/\//i.test(r)) return r;
  if (0 === r.indexOf("//")) return "https:" + r;
  var a = splitUrlParts(e),
    i = a && a.origin || t;
  return "/" === r.charAt(0) ? i + r : t + "/" + r;
}
function resolveMediaRedirect(e, r, t) {
  try {
    if (!e || !/^https:\/\/(?:www\.)?nushort\.(?:net|cc)\/r2\//i.test(e)) return __hgSyncPromise.resolve(e);
    var a = {
      url: e,
      method: "GET",
      headers: {
        Referer: t + "/",
        Range: "bytes=0-0"
      },
      redirect: "manual",
      timeoutMs: 1e4
    };
    r && (a.cookies = r);
    var i = __hgAwait(host.fetchAsync(a));
    if (!i) return __hgSyncPromise.resolve(e);
    if (401 === i.status) throw http401Error("登录状态已失效，请重新登录");
    if (403 === i.status && !r) throw appError("该集需要登录后才能观看，请先登录账号");
    if (i.status >= 300 && i.status < 400) {
      var n = readLocationHeader(i.headers);
      if (n) return __hgSyncPromise.resolve(resolveLocationUrl(e, n, t));
    }
    return __hgSyncPromise.resolve(e);
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function playback(e) {
  try {
    var r = createIdCtx(),
      t = resolveSlug(r, e && e.id),
      a = intNum(e && e.ep, 0);
    if (a <= 0) throw appError("集号参数无效");
    var i = getToken(),
      n = __hgAwait(apiGet("/api/film/" + encodeURIComponent(t), {
        token: i
      }));
    if (!n || !n.id) throw new Error("未找到影片信息");
    for (var o = normalizeEpisodes(n.episodes), s = null, l = 0; l < o.length; l++) if (o[l].ep_num === a) {
      s = o[l];
      break;
    }
    if (!s) throw new Error("未找到第 " + a + " 集");
    var u = s.raw,
      c = getBaseUrl(),
      p = u.src ? absUrl(u.src, c) : "",
      d = str(u.res || n.res || n.spec && n.spec.res || "原画").trim() || "原画",
      f = Array.isArray(u.alts) ? u.alts : [],
      m = [],
      h = Object.create(null);
    if (p) {
      h[p] = !0;
      var g = sanitizeQualityLabel(d, "原画");
      m.push({
        id: sanitizeQualityId(d, 0),
        label: g,
        url: p,
        default: !0,
        height: parseQualityHeight(d) || void 0,
        badge: u.vip ? "VIP" : void 0
      });
    }
    for (var v = 0; v < f.length && m.length < 16; v++) {
      var y = f[v];
      if (y && "object" == typeof y) {
        var k = y.src || y.url ? absUrl(y.src || y.url, c) : "";
        if (k && !h[k]) {
          h[k] = !0;
          var b = str(y.q || y.label || y.name || "备选 " + (v + 1)),
            w = b.trim().split(/\s+/),
            A = w[0] || b,
            S = w.slice(1).join(" ").trim(),
            _ = {
              id: sanitizeQualityId(A + "_" + (v + 1), m.length),
              label: sanitizeQualityLabel(A, "备选"),
              url: k,
              default: !p && 0 === m.length,
              height: parseQualityHeight(A) || void 0
            };
          S && (_.badge = S.slice(0, 16)), m.push(_);
        }
      }
    }
    if (!p && 0 === m.length) {
      if (!i && (u.loginLock || u.locked || 0 === u.guestLimit || n.loginRequired)) throw appError("该集需要登录后才能观看，请先登录账号");
      if (u.vip || u.locked) throw appError("该集暂无播放权限，请确认账号权限后重试");
      throw new Error("第 " + a + " 集暂无可用播放地址");
    }
    if (m.length > 0) {
      for (var N = __hgAwait(Promise.all(m.map(function (e) {
          return resolveMediaRedirect(e.url, i, c);
        }))), T = 0; T < m.length; T++) m[T].url = N[T];
      p = (m.filter(function (e) {
        return e.default;
      })[0] || m[0]).url;
    } else p = __hgAwait(resolveMediaRedirect(p, i, c));
    flushIdMap(r);
    var E = str(n.name || n.id).trim() + " " + s.title,
      I = {
        id: intNum(e && e.id, 0),
        ep: s.ep_num,
        title: E,
        duration: s.duration,
        video_url: p,
        streams: {
          main: p
        },
        headers: {
          Referer: c + "/",
          Origin: c
        }
      };
    return __hgSyncPromise.resolve((m.length > 0 && (I.qualities = m), I));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function related(e) {
  try {
    var r = createIdCtx(),
      t = resolveSlug(r, e && e.id),
      a = __hgAwait(apiGet("/api/film/" + encodeURIComponent(t))),
      i = Array.isArray(a && a.related) ? a.related : [];
    if (!i.length) {
      var n = normalizeTagStrings(a && a.tags),
        o = n.length ? {
          tag: n[0],
          size: 12,
          order: "hot"
        } : {
          type: a && a.type ? a.type : "",
          size: 12,
          order: "hot"
        },
        s = __hgAwait(apiGet("/api/films" + buildQs(o)));
      i = Array.isArray(s && s.items) ? s.items : [];
    }
    for (var l = [], u = 0; u < i.length; u++) {
      var c = i[u];
      c && c.id && str(c.id).trim() !== t && l.push(toCard(r, c));
    }
    return __hgSyncPromise.resolve((flushIdMap(r), {
      items: l
    }));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function comments(e) {
  try {
    var r = createIdCtx(),
      t = resolveSlug(r, e && e.id),
      a = intNum(e && e.ep, 1) || 1,
      i = normPage(e && e.page),
      n = normSize(e && e.size, 20, 60),
      o = __hgAwait(apiGet("/api/comments/" + encodeURIComponent(t) + "?sort=hot")),
      s = extractCommentsList(r, Array.isArray(o && o.items) ? o.items : []);
    flushIdMap(r);
    var l = intNum(o && void 0 !== o.total ? o.total : s.length, s.length),
      u = (i - 1) * n;
    return __hgSyncPromise.resolve({
      items: u < s.length ? s.slice(u, u + n) : [],
      pagination: {
        page: i,
        pages: l > 0 ? Math.ceil(l / n) : 0,
        size: n,
        total: l
      },
      ep: a
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function commentSend(e) {
  try {
    var r = getToken();
    if (!r) throw http401Error("请先登录后再发表评论");
    var t = createIdCtx(),
      a = resolveSlug(t, e && e.id),
      i = str(e && e.text).trim();
    if (!i) throw appError("评论内容不能为空");
    var n = null;
    if (e && e.replyId) try {
      var o = resolveSlug(t, e.replyId);
      0 === o.indexOf("cm:") && (n = o.slice(3));
    } catch (e) {}
    var s = parseJsonResponse(__hgAwait(apiWrite("POST", "/api/comments/" + encodeURIComponent(a), {
      text: i,
      image: "",
      parent: n,
      mentions: []
    }, {
      token: r
    })), "发送评论失败");
    return __hgSyncPromise.resolve((flushIdMap(t), {
      ok: !0,
      id: s && s.id ? str(s.id) : void 0
    }));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function login(e) {
  try {
    var r = str(e && (e.username || e.account) || "").trim(),
      t = str(e && e.password);
    if (!r || !t) throw appError("请输入账号和密码");
    var a = __hgAwait(apiWrite("POST", "/api/auth/login", {
        account: r,
        password: t
      }, {
        token: ""
      })),
      i = null;
    if (a && a.text) try {
      i = JSON.parse(a.text);
    } catch (e) {}
    if (!(a && a.ok && i && i.user)) {
      if (i && "device_limit" === i.code) throw appError("该账号登录设备数已达上限，请先清理旧设备后重试");
      throw appError(pickUpstreamError(i, "账号或密码错误"));
    }
    var n = buildCookieHeader(a.cookies, a.cookieHeader);
    if (!n) throw new Error("登录成功但未收到会话 Cookie");
    var o = __hgAwait(apiGet("/api/me/shelf", {
        token: n
      }).catch(function () {
        return null;
      })),
      s = buildAccountSnapshot(createIdCtx(), i.user, o);
    return __hgSyncPromise.resolve((s.token = n, s));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function register(e) {
  try {
    var r = str(e && (e.username || e.account) || "").trim(),
      t = str(e && e.birthday).trim(),
      a = str(e && e.password),
      i = str(e && (void 0 !== e.confirmPassword ? e.confirmPassword : e.password2) || a);
    if (!/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])[A-Za-z0-9_]{6,24}$/.test(r)) throw appError("账号须为 6 至 24 位字母、数字或下划线，且同时包含大小写字母和数字");
    if (extractAge(t) < 18) throw appError("请填写年满 18 周岁的有效出生日期（YYYY-MM-DD）");
    if (a.length < 8 || a.length > 128) throw appError("密码长度须为 8 至 128 位");
    if (i !== a) throw appError("两次输入的密码不一致");
    var n = __hgAwait(apiWrite("POST", "/api/auth/register", {
        account: r,
        birthday: t,
        password: a,
        password2: i,
        ref: "",
        website: "",
        turnstileToken: ""
      }, {
        token: ""
      })),
      o = null;
    if (n && n.text) try {
      o = JSON.parse(n.text);
    } catch (e) {}
    var s = o && o.user ? o.user : null,
      l = n && n.cookies ? mergeCookies(null, n.cookies) : null,
      u = n ? n.cookieHeader : "";
    if (!n || !n.ok || !s) {
      var c = pickUpstreamError(o, "");
      if (!(n && /turnstile/i.test(c))) throw appError(c || "注册失败，请检查账号或输入信息");
      var p = __hgAwait(apiWrite("POST", "/api/auth/quick", {
          adult: !0,
          ref: ""
        }, {
          token: ""
        })),
        d = null;
      if (p && p.text) try {
        d = JSON.parse(p.text);
      } catch (e) {}
      if (!p || !p.ok) throw appError(pickUpstreamError(d, c || "注册失败，站点暂需要人机验证"));
      var f = buildCookieHeader(l = mergeCookies(null, p.cookies), p.cookieHeader),
        m = __hgAwait(apiWrite("POST", "/api/me/quick-setup", {
          account: r,
          password: a,
          password2: i
        }, {
          token: f
        })),
        h = null;
      if (m && m.text) try {
        h = JSON.parse(m.text);
      } catch (e) {}
      if (!m || !m.ok) throw appError(pickUpstreamError(h, "设置注册账号密码失败"));
      l = mergeCookies(l, m.cookies), u = m.cookieHeader || p.cookieHeader, s = h && h.user || d && d.user;
    }
    var g = buildCookieHeader(l, u);
    if (!g) throw new Error("注册成功但未收到会话 Cookie");
    if (!s) {
      var v = __hgAwait(apiGet("/api/me", {
        token: g
      }));
      s = v && v.user;
    }
    if (!s) throw appError("注册后读取账号信息失败");
    var y = __hgAwait(apiGet("/api/me/shelf", {
        token: g
      }).catch(function () {
        return null;
      })),
      k = buildAccountSnapshot(createIdCtx(), s, y);
    return __hgSyncPromise.resolve((k.token = g, k));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function me() {
  try {
    var e = getToken();
    if (!e) throw http401Error("未登录");
    var r = __hgAwait(Promise.all([apiGet("/api/me", {
        token: e
      }), apiGet("/api/me/shelf", {
        token: e
      }).catch(function () {
        return null;
      })])),
      t = r[0],
      a = r[1];
    if (!t || !t.user) throw http401Error("登录状态已失效，请重新登录");
    return __hgSyncPromise.resolve(buildAccountSnapshot(createIdCtx(), t.user, a));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function logout() {
  try {
    var e = getToken();
    return __hgSyncPromise.resolve((e && __hgAwait(apiWrite("POST", "/api/auth/logout", {}, {
      token: e
    }).catch(function () {
      return null;
    })), {
      ok: !0
    }));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function collect(e) {
  try {
    var r = getToken();
    if (!r) throw http401Error("请先登录");
    var t = resolveSlug(createIdCtx(), e && e.id),
      a = Boolean(e && e.on),
      i = [apiGet("/api/me/shelf", {
        token: r
      })];
    a && i.push(apiGet("/api/film/" + encodeURIComponent(t), {
      token: r
    }));
    var n = __hgAwait(Promise.all(i)),
      o = n[0] || {},
      s = n[1] || null;
    if (a && (!s || !s.id)) throw new Error("未找到影片信息");
    for (var l = Array.isArray(o.fav) ? o.fav : [], u = [], c = 0; c < l.length; c++) {
      var p = l[c],
        d = "string" == typeof p ? p : p && p.id ? str(p.id).trim() : "";
      d && d !== t && u.push(p);
    }
    if (a) {
      var f = buildFilmBrief(s, Array.isArray(s.episodes) ? s.episodes.length : 0);
      f.at = Date.now(), u.unshift(f), u.length > 2e3 && (u = u.slice(0, 2e3));
    }
    return __hgSyncPromise.resolve((parseJsonResponse(__hgAwait(Promise.all([apiWrite("PUT", "/api/me/shelf", {
      fav: u,
      history: Array.isArray(o.history) ? o.history : [],
      later: Array.isArray(o.later) ? o.later : [],
      epfav: void 0 !== o.epfav ? o.epfav : [],
      base: buildShelfBase(o)
    }, {
      token: r
    }), apiWrite("POST", "/api/fav/" + encodeURIComponent(t), {
      on: a
    }, {
      token: r
    }).catch(function () {
      return null;
    })]))[0], "更新收藏失败"), {
      ok: !0,
      collected: a
    }));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function like(e) {
  try {
    var r = getToken();
    if (!r) throw http401Error("请先登录");
    var t = resolveSlug(createIdCtx(), e && e.id),
      a = intNum(e && e.ep, 1) || 1,
      i = Boolean(e && e.on),
      n = __hgAwait(Promise.all([apiGet("/api/film/" + encodeURIComponent(t), {
        token: r
      }), apiGet("/api/me/shelf", {
        token: r
      })])),
      o = n[0],
      s = n[1] || {};
    if (!o || !o.id) throw new Error("未找到影片信息");
    for (var l = normalizeEpisodes(o.episodes), u = null, c = 0; c < l.length; c++) if (l[c].ep_num === a) {
      u = l[c];
      break;
    }
    for (var p = u ? u.rawNo : a, d = t + ":" + p, f = Array.isArray(s.epfav) ? s.epfav : [], m = [], h = 0; h < f.length; h++) {
      var g = f[h];
      if (g) {
        var v = "string" == typeof g ? g : str(g.id).trim(),
          y = "object" == typeof g && str(g.film).trim() === t && Number(g.no) === p;
        v === d || y || m.push(g);
      }
    }
    i && (m.unshift({
      id: d,
      film: t,
      no: p,
      name: str(o.name || o.id),
      cover: str(o.cover || ""),
      eps: intNum(o.eps, l.length),
      t: 0,
      at: Date.now()
    }), m.length > 500 && (m = m.slice(0, 500)));
    var k,
      b = __hgAwait(Promise.all([apiWrite("PUT", "/api/me/shelf", {
        fav: Array.isArray(s.fav) ? s.fav : [],
        history: Array.isArray(s.history) ? s.history : [],
        later: Array.isArray(s.later) ? s.later : [],
        epfav: m,
        base: buildShelfBase(s)
      }, {
        token: r
      }), apiWrite("POST", "/api/eplike/" + encodeURIComponent(t) + "/" + encodeURIComponent(String(p)), {
        on: i
      }, {
        token: r
      }).catch(function () {
        return null;
      })]));
    parseJsonResponse(b[0], "点赞操作失败");
    var w = b[1];
    if (w && w.ok && w.text) try {
      var A = JSON.parse(w.text);
      A && void 0 !== A.likes && (k = intNum(A.likes, 0));
    } catch (e) {}
    return __hgSyncPromise.resolve({
      ok: !0,
      liked: i,
      likes: k
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function accountHistory(e) {
  try {
    var r = getToken();
    if (!r) throw http401Error("请先登录");
    for (var t = normPage(e && e.page), a = normSize(e && e.size, 20, 60), i = __hgAwait(apiGet("/api/me/shelf", {
        token: r
      })), n = Array.isArray(i && i.history) ? i.history : [], o = createIdCtx(), s = [], l = 0; l < n.length; l++) {
      var u = n[l];
      if (u && u.id) {
        var c = rememberSlug(o, str(u.id).trim()),
          p = intNum(void 0 !== u.ep ? u.ep : u.no, 1) || 1,
          d = formatTimeDisplay(u.at || u.updated || u.updated_at);
        s.push({
          id: c,
          video_id: c,
          target_type: "video",
          last_ep: p,
          updated_at: d || new Date().toISOString()
        });
      }
    }
    flushIdMap(o);
    var f = (t - 1) * a;
    return __hgSyncPromise.resolve(toPage(f < s.length ? s.slice(f, f + a) : [], t, a, s.length));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function accountHistoryRecord(e) {
  try {
    var r = getToken();
    if (!r) throw http401Error("请先登录");
    var t = resolveSlug(createIdCtx(), e && (void 0 !== e.videoId ? e.videoId : e.id)),
      a = intNum(e && e.ep, 1) || 1,
      i = __hgAwait(Promise.all([apiGet("/api/film/" + encodeURIComponent(t), {
        token: r
      }), apiGet("/api/me/shelf", {
        token: r
      })])),
      n = i[0],
      o = i[1] || {};
    if (!n || !n.id) throw new Error("未找到影片信息");
    for (var s = normalizeEpisodes(n.episodes), l = null, u = 0; u < s.length; u++) if (s[u].ep_num === a) {
      l = s[u];
      break;
    }
    for (var c = l ? l.rawNo : a, p = Array.isArray(o.history) ? o.history : [], d = null, f = [], m = 0; m < p.length; m++) {
      var h = p[m];
      h && h.id && (str(h.id).trim() === str(n.id) ? d = h : f.push(h));
    }
    var g = d && Array.isArray(d.seen) ? d.seen.slice() : [];
    -1 === g.indexOf(c) && g.push(c);
    var v = buildFilmBrief(n, s.length);
    v.ep = c, v.at = Date.now(), v.seen = g;
    var y = [v].concat(f);
    return __hgSyncPromise.resolve((parseJsonResponse(__hgAwait(apiWrite("PUT", "/api/me/shelf", {
      fav: Array.isArray(o.fav) ? o.fav : [],
      history: y,
      later: Array.isArray(o.later) ? o.later : [],
      epfav: void 0 !== o.epfav ? o.epfav : [],
      base: buildShelfBase(o)
    }, {
      token: r
    })), "保存观看历史失败"), {
      ok: !0
    }));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function accountHistoryDelete(e) {
  try {
    var r = getToken();
    if (!r) throw http401Error("请先登录");
    for (var t = e && Array.isArray(e.ids) ? e.ids : [], a = createIdCtx(), i = Object.create(null), n = 0; n < t.length; n++) try {
      i[resolveSlug(a, t[n])] = !0;
    } catch (e) {}
    for (var o = __hgAwait(apiGet("/api/me/shelf", {
        token: r
      })), s = Array.isArray(o && o.history) ? o.history : [], l = [], u = 0; u < s.length; u++) {
      var c = s[u];
      c && c.id && (i[str(c.id).trim()] || l.push(c));
    }
    return __hgSyncPromise.resolve((parseJsonResponse(__hgAwait(apiWrite("PUT", "/api/me/shelf", {
      fav: Array.isArray(o.fav) ? o.fav : [],
      history: l,
      later: Array.isArray(o.later) ? o.later : [],
      epfav: void 0 !== o.epfav ? o.epfav : [],
      base: buildShelfBase(o)
    }, {
      token: r
    })), "删除观看历史失败"), {
      ok: !0
    }));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function discoverMirrors() {
  try {
    for (var e = [getBaseUrl()].concat(FALLBACK_ORIGINS), r = Object.create(null), t = null, a = "", i = 0; i < e.length; i++) {
      var n = String(e[i] || "").replace(/\/+$/, "");
      if (n && !r[n]) {
        r[n] = !0;
        try {
          t = __hgAwait(apiGet("/api/site", {
            baseUrl: n,
            timeoutMs: 8e3,
            token: ""
          })), a = n;
          break;
        } catch (e) {}
      }
    }
    var o = [];
    t && t.links && (t.links.latest && o.push(String(t.links.latest)), Array.isArray(t.links.addresses) && (o = o.concat(t.links.addresses))), o = o.concat(FALLBACK_ORIGINS);
    for (var s = Object.create(null), l = [], u = 0; u < o.length; u++) {
      var c = String(o[u] || "").trim().replace(/\/+$/, "");
      /^https:\/\//i.test(c) && !s[c] && (s[c] = !0, l.push({
        url: c,
        name: 0 === l.length ? "主线路" : "备用线路 " + l.length
      }));
    }
    return __hgSyncPromise.resolve({
      items: l,
      source: a || void 0
    });
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
function probeLine(e) {
  try {
    for (var r = getBaseUrl(e && e.baseUrl), t = __hgAwait(apiGet("/api/films?page=1&size=5&order=hot", {
        baseUrl: r,
        timeoutMs: 7e3,
        token: ""
      })), a = createIdCtx(), i = Array.isArray(t && t.items) ? t.items : [], n = [], o = 0; o < i.length; o++) n.push(toCard(a, i[o], r));
    if (flushIdMap(a), !n.length) throw new Error("线路返回空列表");
    return __hgSyncPromise.resolve(toPage(n, 1, 5, t && void 0 !== t.total ? t.total : n.length));
  } catch (__hgError) {
    return __hgSyncPromise.reject(__hgError);
  }
  return __hgSyncPromise.resolve(undefined);
}
module.exports = {
  init,
  home,
  search,
  categories,
  category,
  tags,
  hotTags,
  tagVideos,
  rank,
  searchHot,
  detail,
  playback,
  related,
  comments,
  commentSend,
  login,
  register,
  me,
  logout,
  collect,
  like,
  accountHistory,
  accountHistoryRecord,
  accountHistoryDelete,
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