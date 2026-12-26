(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "youzidj";
var __hgInfo = {
  "name": "柚子短剧",
  "origins": [
    "https://youzidj.com",
    "https://yzdju.cc",
    "https://yzdju1.lol",
    "https://yzdju2.lol",
    "https://yzdju3.lol"
  ],
  "mediaOrigins": [
    "https://youzidj.com",
    "https://yzdju.cc",
    "https://yzdju1.lol",
    "https://yzdju2.lol",
    "https://yzdju3.lol",
    "https://*.youzidj.com",
    "https://hls-pilot.youzidj.com"
  ],
  "publishOrigins": [],
  "baseUrl": "https://youzidj.com",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "direct"
};
var __hgChannels = [
  {
    "id": "dramas",
    "label": "AI短剧"
  },
  {
    "id": "hot",
    "label": "柚子热播"
  },
  {
    "id": "ai-face-swap",
    "label": "AI换脸"
  },
  {
    "id": "ai-adult",
    "label": "AI成人视频"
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
  BUCKETS = 4,
  LIMIT = 350,
  GUEST_KEY = "g_ck",
  GUEST_TTL = 216e5,
  TAGS = [["母子", "mu-zi"], ["熟女", "shu-nu"], ["后入", "hou-ru"], ["逆袭", "ni-xi"], ["后宫", "hou-gong"], ["口交", "kou-jiao"], ["情感", "romance"], ["御姐", "yu-jie"], ["悬疑", "xuan-yi"], ["强奸", "qiang-jian"], ["调教", "tiao-jiao"], ["偷情", "tou-qing"], ["绿帽", "lu-mao"], ["人妻", "ren-qi"], ["穿越", "chuan-yue"], ["系统", "xi-tong"], ["群交", "qun-jiao"], ["师生", "shi-sheng"], ["姐弟", "jie-di"], ["女仆", "nu-pu"], ["异能", "yi-neng"], ["巨乳", "ju-ru"], ["教师", "jiao-shi"], ["兄妹", "xiong-mei"], ["奇幻", "qi-huan"], ["重生", "chong-sheng"], ["萝莉", "luo-li"], ["明星", "ming-xing"], ["丰满", "feng-man"], ["乡村", "xiang-cun"], ["乳交", "ru-jiao"], ["复仇", "fu-chou"], ["媚黑", "mei-hei"], ["护士", "hu-shi"], ["父女", "fu-nu"], ["白虎", "bai-hu"], ["秘书", "mi-shu"], ["空姐", "kong-jie"], ["网红", "wang-hong"], ["肛交", "gang-jiao"], ["蕾丝", "lei-si"], ["足交", "zu-jiao"], ["颜射", "yan-she"]],
  DRAMA_GENRES = {
    cultivation: 1,
    "wealthy-family": 1,
    urban: 1,
    costume: 1,
    "family-ethics": 1,
    "martial-arts": 1,
    campus: 1
  },
  ADULT_SUBS = {
    real: 1,
    anime: 1,
    remix: 1
  },
  LINES = [["https://youzidj.com", "永久主站"], ["https://yzdju.cc", "永久地址"], ["https://yzdju1.lol", "备用线路一"], ["https://yzdju2.lol", "备用线路二"], ["https://yzdju3.lol", "备用线路三"]],
  GUEST_CK = {};
function base() {
  var t = "https://youzidj.com",
    e = host.info || {};
  e.origins && e.origins.length && (t = e.origins[0]);
  var r = e.baseUrl || t;
  return String(r).replace(/\/+$/, "");
}
function abs(t) {
  var e = String(t || "").trim();
  return e ? 0 === e.indexOf("//") ? "https:" + e : "/" === e.charAt(0) ? base() + e : e.replace(/^http:\/\//i, "https://") : "";
}
function dirOf(t) {
  var e = String(t || ""),
    r = e.lastIndexOf("/");
  return r > 8 ? e.slice(0, r + 1) : e;
}
function err(t) {
  var e = new Error(String(t));
  return e.code = "APP_ERROR", e;
}
function toInt(t, e) {
  var r = parseInt(t, 10);
  return isNaN(r) ? e || 0 : r;
}
function textOf(t) {
  return t && t.length ? String(t[0].text || "").trim() : "";
}
function stripSynopsisPrefix(t) {
  return String(t || "").replace(/^剧情(?:详述|简介|介绍)[:：]?\s*/, "").trim();
}
function hash52(t) {
  var e,
    r,
    a = 5381,
    i = 52711;
  for (e = 0; e < t.length; e++) a = (33 * a + (r = t.charCodeAt(e))) % 2147483647, i = (31 * i + r) % 2147483629;
  var n = a % 2097143 * 2097143 + i % 2097143;
  return n > 0 ? Math.floor(n) : 1;
}
function slugId(t) {
  var e = String(t || "");
  return e ? hash52(e) : 1;
}
function parseWorkHref(t) {
  var e = String(t || "").trim().replace(/^https?:\/\/[^\/?#]+/i, "").split(/[?#]/)[0],
    r = e.match(/^\/dramas\/([a-z0-9][a-z0-9-]*)\/?$/i);
  return r && "category" !== r[1] && "page" !== r[1] ? r[1] : (r = e.match(/^\/ai-face-swap\/([a-z0-9][a-z0-9-]*)\/?$/i)) && "page" !== r[1] ? "fs:" + r[1] : (r = e.match(/^\/ai-adult\/([a-z0-9][a-z0-9-]*)\/?$/i)) && "real" !== r[1] && "anime" !== r[1] && "remix" !== r[1] && "page" !== r[1] ? "aa:" + r[1] : "";
}
function pathOfKey(t) {
  var e = String(t || "");
  return 0 === e.indexOf("fs:") ? "/ai-face-swap/" + e.slice(3) + "/" : 0 === e.indexOf("aa:") ? "/ai-adult/" + e.slice(3) + "/" : "/dramas/" + e + "/";
}
function rememberBatch(t) {
  if (t && t.length) {
    var e,
      r = {},
      a = {};
    for (e = 0; e < t.length; e++) {
      var i = String(t[e] || "").trim();
      if (i && !a[i]) {
        a[i] = 1;
        var n = slugId(i),
          o = n % BUCKETS;
        r[o] || (r[o] = []), r[o].push([String(n), i]);
      }
    }
    for (var s in r) if (Object.prototype.hasOwnProperty.call(r, s)) try {
      var u = "sm_" + s,
        l = host.storage.get(u),
        h = l ? JSON.parse(l) : {},
        c = r[s],
        f = 0;
      for (e = 0; e < c.length; e++) {
        var p = c[e][0],
          g = c[e][1];
        h[p] !== g && (delete h[p], h[p] = g, f = 1);
      }
      if (f) {
        for (var m = Object.keys(h); m.length > LIMIT;) delete h[m.shift()];
        for (var d = JSON.stringify(h); d.length > 3e4 && m.length > 1;) delete h[m.shift()], d = JSON.stringify(h);
        host.storage.set(u, d);
      }
    } catch (t) {}
  }
}
function remember(t) {
  var e = String(t || "").trim(),
    r = slugId(e);
  return e && rememberBatch([e]), r;
}
function slugOf(t) {
  try {
    var e = "sm_" + Number(t) % BUCKETS,
      r = host.storage.get(e);
    return r && JSON.parse(r)[String(t)] || "";
  } catch (t) {
    return "";
  }
}
function tagSlug(t) {
  var e,
    r = String(t || "").trim();
  if (!r) return "";
  for (e = 0; e < TAGS.length; e++) if (TAGS[e][0] === r) return TAGS[e][1];
  return /^[a-z0-9][a-z0-9-]*$/.test(r) ? r : "";
}
function getHtml(t) {
  var e = /^https?:/i.test(t) ? t : base() + t;
  return host.fetchAsync({
    url: e,
    method: "GET",
    timeoutMs: 12e3,
    headers: {
      "User-Agent": UA,
      Accept: "text/html,application/xhtml+xml,*/*",
      Referer: base() + "/"
    }
  }).then(function (t) {
    if (404 === t.status) {
      var e = err("作品不存在或已下架");
      throw e.httpStatus = 404, e;
    }
    if (!t.ok) throw new Error("HTTP " + t.status);
    return String(t.text || "");
  });
}
function fetchList(t, e, r) {
  return getHtml(t).then(function (t) {
    return parseList(t, e, r);
  }, function (t) {
    if (t && 404 === t.httpStatus) return {
      items: [],
      pagination: {
        page: e,
        pages: e > 1 ? e - 1 : 0,
        size: r,
        total: 0
      }
    };
    throw t;
  });
}
function splitCookieStr(t) {
  return t ? t instanceof Array ? t : String(t).split(/;\s*/) : [];
}
function cookiePairs(t) {
  var e,
    r = [];
  if (!t) return r;
  try {
    var a = t.cookies;
    if (a && "object" == typeof a) for (e in a) Object.prototype.hasOwnProperty.call(a, e) && null != a[e] && "" !== String(a[e]) && r.push(e + "=" + String(a[e]));
    if (!r.length && t.cookieHeader) {
      var i = splitCookieStr(t.cookieHeader);
      for (e = 0; e < i.length; e++) {
        var n = String(i[e]).trim();
        n && n.indexOf("=") > 0 && r.push(n);
      }
    }
  } catch (t) {}
  return r;
}
function mergeCookies(t, e) {
  var r,
    a = {},
    i = [],
    n = splitCookieStr(t).concat(splitCookieStr(e));
  for (r = 0; r < n.length; r++) {
    var o = String(n[r] || "");
    if (o && !(o.indexOf("=") < 1)) {
      var s = o.split("=")[0];
      s in a || i.push(s), a[s] = o;
    }
  }
  var u = [];
  for (r = 0; r < i.length; r++) u.push(a[i[r]]);
  return u.join("; ");
}
function validImgUrl(t) {
  var e = String(t || "").trim();
  return !e || /^data:/i.test(e) || -1 !== e.indexOf("/placeholder/") ? "" : abs(e);
}
function pickCover(t) {
  var e = host.htmlQuery(t, "img.drama-poster-image")[0] || host.htmlQuery(t, "img")[0];
  if (!e) return {
    cover: "",
    fallbacks: []
  };
  var r = validImgUrl(e.attrs.src || e.attrs["data-src"]),
    a = String(e.attrs.srcset || e.attrs["data-srcset"] || "").trim(),
    i = [],
    n = [];
  if (a) {
    var o,
      s = a.split(",");
    for (o = 0; o < s.length; o++) {
      var u = s[o].trim().split(/\s+/),
        l = validImgUrl(u[0]);
      if (l) {
        var h = u[1] ? toInt(u[1].replace(/[^0-9]/g, ""), 0) : 0;
        i.push({
          url: l,
          w: h
        });
      }
    }
  }
  var c = "";
  if (i.length) {
    var f = 1e9,
      p = "";
    for (o = 0; o < i.length; o++) {
      var g = i[o].w;
      if (g >= 360 && g <= 720) {
        var m = Math.abs(g - 480);
        m < f && (f = m, p = i[o].url);
      }
    }
    if (!p) {
      for (i.sort(function (t, e) {
        return e.w - t.w;
      }), o = i.length - 1; o >= 0; o--) if (i[o].w >= 360) {
        p = i[o].url;
        break;
      }
      p || (p = i[0].url);
    }
    c = p;
  }
  return c || (c = r), !c && i.length && (c = i[0].url), r && r !== c && n.push(r), {
    cover: c,
    fallbacks: n
  };
}
function cardItem(t, e) {
  try {
    var r = host.htmlQuery(t, "a")[0],
      a = parseWorkHref(r && r.attrs.href);
    if (!a) return null;
    var i = host.htmlQuery(t, "p.drama-card-title")[0],
      n = String(i && (i.attrs.title || i.text) || "").trim();
    if (!n) return null;
    var o,
      s = host.htmlQuery(t, "a.drama-card-tag span"),
      u = [];
    for (o = 0; o < s.length && u.length < 6; o++) {
      var l = String(s[o].text || "").trim();
      l && u.push(l);
    }
    var h = 0 === a.indexOf("fs:") || 0 === a.indexOf("aa:"),
      c = textOf(host.htmlQuery(t, "span.home-card-episodes-long")).match(/\d+/),
      f = h ? 1 : c ? toInt(c[0], 1) : 1,
      p = pickCover(t),
      g = host.htmlQuery(t, "time")[0],
      m = slugId(a);
    e && e.push(a);
    var d = {
      id: m,
      title: n,
      cover: p.cover,
      description: "",
      tags: u,
      score: 0,
      episode_count: f,
      total_episodes: f,
      hot: 0,
      like_count: 0,
      collect_count: 0,
      comment_count: 0,
      is_finished: !!h || /全\s*\d+\s*集|已完结/.test(t),
      is_original: 0
    };
    return p.fallbacks.length && (d.cover_fallbacks = p.fallbacks), g && g.attrs.datetime && (d.updated_at = String(g.attrs.datetime)), d;
  } catch (t) {
    return null;
  }
}
function parseList(t, e, r) {
  var a = [],
    i = 0,
    n = 0,
    o = [];
  try {
    var s,
      u = host.htmlQuery(t, "article.drama-card"),
      l = {};
    for (s = 0; s < u.length; s++) {
      var h = cardItem(u[s].html, o);
      h && !l[h.id] && (l[h.id] = 1, a.push(h));
    }
    rememberBatch(o);
    var c = textOf(host.htmlQuery(t, ".search-experience-count")).match(/(\d[\d,]*)\s*个/);
    c && (i = toInt(c[1].replace(/,/g, ""), 0));
    var f = host.htmlQuery(t, ".pagination-page");
    for (s = 0; s < f.length; s++) {
      var p = String(f[s].attrs["aria-label"] || "").match(/第\s*(\d+)\s*页/),
        g = toInt(p ? p[1] : f[s].text, 0);
      g > n && (n = g);
    }
    a.length ? (!n && i && (n = Math.ceil(i / r)), n || (n = e), n && e > n && (a = [])) : 1 === e && (n = 0, i = 0);
  } catch (t) {}
  return i || (i = a.length ? n > e ? n * Math.max(r, a.length) : (e - 1) * Math.max(r, 24) + a.length : n ? n * r : 0), {
    items: a,
    pagination: {
      page: e,
      pages: n,
      size: r,
      total: i
    }
  };
}
function sortKey(t) {
  return "popular" === String(t && (t.order || t.sort) || "").trim() ? "popular" : "updated";
}
function pagePath(t, e, r) {
  var a = r ? "?sort=" + r : "";
  return e <= 1 ? t + a : t + "page/" + e + "/" + a;
}
function parseEpisodes(t, e) {
  var r = [];
  try {
    var a,
      i = host.htmlQuery(t, "a.series-episode-link");
    for (a = 0; a < i.length; a++) {
      var n = String(i[a].attrs.href || "").match(/\/season-(\d+)\/episode-(\d+)\/?/),
        o = toInt(i[a].attrs["data-episode-number"], n ? toInt(n[2], 0) : 0);
      o && r.push({
        num: o,
        season: n ? Number(n[1]) : e,
        video: String(i[a].attrs["data-detail-episode"] || ""),
        title: String(i[a].attrs.title || "").trim()
      });
    }
  } catch (t) {}
  return r.sort(function (t, e) {
    return t.season !== e.season ? t.season - e.season : t.num - e.num;
  }), r;
}
function collectEpisodes(t, e) {
  var r = parseEpisodes(e, 1),
    a = [];
  try {
    for (var i, n, o = /"seasonNumber"\s*:\s*(\d+)/g; i = o.exec(e);) {
      var s = Number(i[1]);
      s > 0 && -1 === a.indexOf(s) && a.push(s);
    }
    var u = String(t || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      l = new RegExp("/dramas/" + u + "/season-(\\d+)/?$"),
      h = host.htmlQuery(e, "a");
    for (n = 0; n < h.length; n++) {
      var c = String(h[n].attrs.href || "").replace(/^https?:\/\/[^\/?#]+/i, "").split(/[?#]/)[0].match(l);
      if (c) {
        var f = Number(c[1]);
        f > 0 && -1 === a.indexOf(f) && a.push(f);
      }
    }
  } catch (t) {}
  if (r.length && a.length <= 1) return Promise.resolve(r);
  if (!a.length) return Promise.resolve(r);
  a.sort(function (t, e) {
    return t - e;
  });
  var p = a.map(function (e) {
    return getHtml("/dramas/" + t + "/season-" + e + "/").then(function (t) {
      return parseEpisodes(t, e);
    }).catch(function () {
      return [];
    });
  });
  return Promise.all(p).then(function (t) {
    var e,
      a,
      i = [];
    for (e = 0; e < t.length; e++) for (a = 0; a < t[e].length; a++) i.push(t[e][a]);
    return i.length ? i : r;
  });
}
function parseIsoDuration(t) {
  var e = String(t || "").match(/"duration"\s*:\s*"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?"/i);
  return e ? 3600 * toInt(e[1], 0) + 60 * toInt(e[2], 0) + toInt(e[3], 0) : 0;
}
function detailOf(t, e) {
  return getHtml(pathOfKey(e)).then(function (r) {
    var a = host.htmlQuery(r, "section.watch-player")[0];
    if (a && a.attrs["data-video"]) {
      var i = textOf(host.htmlQuery(r, "h1.p-watch-heading")) || textOf(host.htmlQuery(r, "h1"));
      if (!i) throw err("未找到该影片");
      var n = host.htmlQuery(r, 'meta[property="og:image"]')[0],
        o = host.htmlQuery(r, "#responsive-player-poster img")[0],
        s = validImgUrl(n && n.attrs.content),
        u = validImgUrl(o && o.attrs.src),
        l = s || u,
        h = [],
        c = stripSynopsisPrefix(textOf(host.htmlQuery(r, ".watch-episode-synopsis p")) || textOf(host.htmlQuery(r, ".watch-episode-synopsis"))),
        f = host.htmlQuery(r, ".p-watch-tags a span"),
        p = [];
      f.length || (f = host.htmlQuery(r, ".film-metadata span"));
      for (var g = 0; g < f.length && p.length < 6; g++) {
        var m = String(f[g].text || "").trim();
        m && p.push(m);
      }
      var d = parseIsoDuration(r),
        v = textOf(host.htmlQuery(r, ".film-metadata span")) || "柚子短剧",
        y = {
          id: t,
          title: i,
          description: c,
          cover: l,
          tags: p,
          score: 0,
          episode_count: 1,
          total_episodes: 1,
          episodes: [{
            ep_num: 1,
            title: "正片",
            duration: d,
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
            name: v,
            avatar: ""
          },
          duration: d,
          is_finished: !0,
          is_original: 0
        };
      return u && u !== l && h.push(u), h.length && (y.cover_fallbacks = h), y;
    }
    var S = textOf(host.htmlQuery(r, "h1.series-title"));
    if (!S) throw err("未找到该影片");
    var x = host.htmlQuery(r, "img.series-poster-image")[0],
      T = x ? abs(x.attrs.src || "") : "",
      b = stripSynopsisPrefix(textOf(host.htmlQuery(r, "#drama-synopsis-text p"))),
      O = host.htmlQuery(r, "div.series-context a span"),
      I = [];
    for (g = 0; g < O.length && I.length < 6; g++) {
      var k = String(O[g].text || "").trim();
      k && I.push(k);
    }
    var w = textOf(host.htmlQuery(r, "p.series-status")),
      E = textOf(host.htmlQuery(r, ".series-studio-name")) || textOf(host.htmlQuery(r, ".drama-overview-studio-link span")) || "柚子短剧";
    return collectEpisodes(e, r).then(function (e) {
      if (!e.length) throw err("该作品暂无可播放选集");
      var r,
        a = [];
      for (r = 0; r < e.length; r++) a.push({
        ep_num: r + 1,
        title: e[r].title || "第 " + (r + 1) + " 集",
        duration: 0,
        status: 1
      });
      return {
        id: t,
        title: S,
        description: b,
        cover: T,
        tags: I,
        score: 0,
        episode_count: a.length,
        total_episodes: a.length,
        episodes: a,
        counts: {
          like: 0,
          collect: 0,
          comment: 0,
          hot: 0
        },
        author: {
          id: 1,
          name: E,
          avatar: ""
        },
        duration: 0,
        is_finished: /已完结/.test(w),
        is_original: 0
      };
    });
  });
}
function loadGuestCookie(t) {
  if (GUEST_CK[t]) return GUEST_CK[t];
  try {
    var e = host.storage.get(GUEST_KEY);
    if (!e) return "";
    var r = JSON.parse(e),
      a = r && r[t];
    if (a && a.ck && a.ts && Date.now() - Number(a.ts) < GUEST_TTL) return GUEST_CK[t] = String(a.ck), GUEST_CK[t];
  } catch (t) {}
  return "";
}
function saveGuestCookie(t, e) {
  if (e) {
    GUEST_CK[t] = e;
    try {
      var r = host.storage.get(GUEST_KEY),
        a = r ? JSON.parse(r) : {};
      a && "object" == typeof a && !Array.isArray(a) || (a = {}), delete a[t], a[t] = {
        ck: e,
        ts: Date.now()
      };
      for (var i = Object.keys(a); i.length > 8;) delete a[i.shift()];
      host.storage.set(GUEST_KEY, JSON.stringify(a));
    } catch (t) {}
  }
}
function clearGuestCookie(t) {
  delete GUEST_CK[t];
  try {
    var e = host.storage.get(GUEST_KEY);
    if (!e) return;
    var r = JSON.parse(e);
    r && r[t] && (delete r[t], host.storage.set(GUEST_KEY, JSON.stringify(r)));
  } catch (t) {}
}
function bootstrapSession(t, e) {
  var r = base();
  return host.fetchAsync({
    url: r + "/api/account/bootstrap",
    method: "POST",
    timeoutMs: 1e4,
    cookies: e || "",
    headers: {
      "User-Agent": UA,
      Accept: "application/json, text/plain, */*",
      "Content-Type": "application/json",
      Origin: r,
      Referer: t
    },
    body: "{}"
  }).then(function (t) {
    if (429 === t.status) throw err("访客会话请求过于频繁，请稍后重试（HTTP 429）");
    if (!t.ok) throw new Error("HTTP " + t.status);
    var a = mergeCookies(e || "", cookiePairs(t));
    return a && saveGuestCookie(r, a), a;
  });
}
function ensureGuestCookie(t, e) {
  if (!e) {
    var r = loadGuestCookie(base());
    if (r) return Promise.resolve(r);
  }
  return bootstrapSession(t, "");
}
function pilotOf(t, e) {
  var r = t && t.variants;
  if (!r || "object" != typeof r) return null;
  var a = String(r[e] || "").trim(),
    i = a.indexOf("?");
  return !/^https:\/\/[^\/?#]+\/.*\/$/.test(i > 0 ? a.slice(0, i) : a) || i < 0 ? null : {
    dir: a.slice(0, i),
    query: a.slice(i)
  };
}
function validVariantKeys(t) {
  var e = t && t.variants,
    r = [];
  if (!e || "object" != typeof e || e instanceof Array) return r;
  for (var a in e) Object.prototype.hasOwnProperty.call(e, a) && pilotOf(t, a) && r.push(a);
  return r.sort(function (t, e) {
    return toInt(String(e).replace(/[^0-9]/g, ""), 0) - toInt(String(t).replace(/[^0-9]/g, ""), 0);
  }), r;
}
function startupMap(t) {
  var e,
    r = {},
    a = t && t.startup;
  if (a && a instanceof Array) for (e = 0; e < a.length; e++) {
    var i = a[e];
    i && "object" == typeof i && i.url && "string" == typeof i.text && -1 !== i.text.indexOf("#EXTM3U") && (r[abs(i.url)] = i.text);
  }
  return r;
}
function fetchPlaylist(t, e, r, a, i) {
  return a[t] ? Promise.resolve(a[t]) : host.fetchAsync({
    url: t,
    method: "GET",
    timeoutMs: i || 8e3,
    cookies: r,
    headers: {
      "User-Agent": UA,
      Accept: "*/*",
      Referer: e,
      Origin: base()
    }
  }).then(function (t) {
    var e = String(t.text || "");
    if (!t.ok || -1 === e.indexOf("#EXTM3U")) throw err("播放清单获取失败（HTTP " + t.status + "）");
    return e;
  });
}
function rewriteMedia(t, e) {
  function r(t) {
    var r = String(t || "").trim();
    return !r || /^[a-z]+:/i.test(r) || -1 !== r.indexOf("/") || -1 !== r.indexOf("?") ? "" : e.dir + r + e.query;
  }
  var a,
    i = String(t).split(/\r?\n/),
    n = [],
    o = 0;
  for (a = 0; a < i.length; a++) {
    var s = i[a];
    if (/^#EXT-X-(MAP|KEY|PART|PRELOAD-HINT)/i.test(s) && /URI="([^"]*)"/.test(s)) {
      var u = s.match(/URI="([^"]*)"/)[1],
        l = r(u);
      if (!l) return "";
      s = s.replace('URI="' + u + '"', 'URI="' + l + '"');
    } else if (s && "#" !== s.charAt(0)) {
      var h = r(s);
      if (!h) return "";
      s = h, o++;
    }
    n.push(s);
  }
  return o ? n.join("\n") : "";
}
function sumDuration(t) {
  for (var e, r = /#EXTINF:([0-9]+(?:\.[0-9]+)?)/g, a = 0; e = r.exec(String(t || ""));) a += parseFloat(e[1]) || 0;
  return Math.round(a);
}
function resOfInf(t) {
  var e = String(t || "").match(/RESOLUTION=\d+x(\d+)/i);
  if (e) return toInt(e[1], 0);
  var r = String(t || "").match(/BANDWIDTH=(\d+)/i);
  return r ? toInt(r[1], 0) : 0;
}
function synthInf(t) {
  var e = toInt(String(t || "").replace(/[^0-9]/g, ""), 1080);
  return "#EXT-X-STREAM-INF:BANDWIDTH=" + (e >= 1920 ? 6e6 : e >= 1280 ? 35e5 : 2e6) + ",RESOLUTION=" + (Math.round(9 * e / 16) || 720) + "x" + e;
}
function resolveStream(t, e, r) {
  var a = t && t.directDelivery || {},
    i = abs(t && t.url || ""),
    n = String(a.mediaPath || "");
  if (!/^https:\/\//i.test(i)) throw err("未找到可用的播放地址");
  !n && (n = dirOf(i).replace(/^https?:\/\/[^\/]+/, ""));
  var o = validVariantKeys(a);
  if (!o.length) throw err("该集暂未同步至直连播放节点，暂无法在客户端播放");
  var s = startupMap(t),
    u = dirOf(i);
  return fetchPlaylist(i, e, r, s, 8e3).then(function (t) {
    var l,
      h = String(t).split(/\r?\n/),
      c = [];
    if (-1 === t.indexOf("#EXT-X-STREAM-INF")) {
      var f = pilotOf(a, "") || pilotOf(a, o[0]);
      if (!f) throw err("该集暂未同步至直连播放节点，暂无法在客户端播放");
      var p = rewriteMedia(t, f);
      if (!p) throw err("播放清单格式无法识别");
      return {
        url: i,
        playlist: p,
        base: f.dir,
        inline: null,
        duration: sumDuration(t)
      };
    }
    for (l = 0; l < h.length; l++) if (/^#EXT-X-STREAM-INF/i.test(h[l])) {
      for (var g = l + 1; g < h.length && (!h[g] || "#" === h[g].charAt(0));) g++;
      if (g >= h.length) break;
      var m = String(h[g]).trim(),
        d = /^https?:/i.test(m) || "/" === m.charAt(0) ? abs(m) : u + m,
        v = 0 === d.indexOf(base() + n) && n ? d.slice((base() + n).length) : "",
        y = v.lastIndexOf("/"),
        S = y >= 0 ? v.slice(0, y + 1) : "",
        x = pilotOf(a, S);
      x && c.push({
        inf: h[l],
        url: d,
        pilot: x,
        key: S
      });
    }
    var T = Promise.resolve(c);
    return c.length || (T = 1 === o.length ? Promise.resolve([{
      inf: synthInf(o[0]),
      url: base() + n + o[0] + "playlist.m3u8",
      pilot: pilotOf(a, o[0]),
      key: o[0]
    }]) : fetchPlaylist(base() + n + "master.m3u8", e, r, s, 8e3).then(function (t) {
      var e,
        r = {},
        a = String(t).split(/\r?\n/);
      for (e = 0; e < a.length; e++) if (/^#EXT-X-STREAM-INF/i.test(a[e])) {
        for (var i = e + 1; i < a.length && (!a[i] || "#" === a[i].charAt(0));) i++;
        if (i < a.length) {
          var n = String(a[i]).trim(),
            o = n.lastIndexOf("/");
          o >= 0 && (r[n.slice(0, o + 1)] = a[e]);
        }
      }
      return r;
    }).catch(function () {
      return {};
    }).then(function (t) {
      var e,
        r = [];
      for (e = 0; e < o.length; e++) r.push({
        inf: t[o[e]] || synthInf(o[e]),
        url: base() + n + o[e] + "playlist.m3u8",
        pilot: pilotOf(a, o[e]),
        key: o[e]
      });
      return r;
    })), T.then(function (t) {
      return Promise.all(t.map(function (t) {
        return fetchPlaylist(t.url, e, r, s, 8e3).then(function (e) {
          var r = rewriteMedia(e, t.pilot);
          return r ? {
            text: r,
            dur: sumDuration(e)
          } : null;
        }).catch(function () {
          return null;
        });
      })).then(function (e) {
        var r,
          a = [],
          n = {};
        for (r = 0; r < t.length; r++) e[r] && (t[r].text = e[r].text, t[r].dur = e[r].dur, a.push(t[r]));
        if (!a.length) throw err("播放清单获取失败");
        if (a.sort(function (t, e) {
          return resOfInf(e.inf) - resOfInf(t.inf);
        }), 1 === a.length) return {
          url: i,
          playlist: a[0].text,
          base: a[0].pilot.dir,
          inline: null,
          duration: a[0].dur
        };
        var o = ["#EXTM3U", "#EXT-X-INDEPENDENT-SEGMENTS"];
        for (r = 0; r < a.length; r++) {
          var s = "v" + r + ".m3u8";
          n[s] = a[r].text, o.push(a[r].inf, s);
        }
        return {
          url: i,
          playlist: o.join("\n"),
          base: a[0].pilot.dir,
          inline: n,
          duration: a[0].dur
        };
      });
    });
  });
}
function ticket(t, e, r, a, i) {
  var n = String(a || ""),
    o = base();
  return host.fetchAsync({
    url: o + "/api/playback/" + t + "?mode=" + e + "&startup=1",
    method: "POST",
    timeoutMs: 1e4,
    cookies: n,
    headers: {
      "User-Agent": UA,
      Accept: "application/json, text/plain, */*",
      "Content-Type": "application/json",
      Origin: o,
      Referer: r,
      "X-Requested-With": "XMLHttpRequest"
    },
    body: "{}"
  }).then(function (a) {
    var s,
      u = cookiePairs(a),
      l = mergeCookies(n, u);
    if (402 === a.status) throw err("本集需要付费解锁");
    if (429 === a.status) throw err("播放请求过于频繁，请稍后重试（HTTP 429）");
    if (401 === a.status) {
      if (clearGuestCookie(o), !i && u.length) return ticket(t, e, r, l, 1);
      var h = err("播放凭证获取失败（HTTP 401）");
      throw h.code = "E401", h;
    }
    if (403 === a.status) {
      if (!i && u.length) return ticket(t, e, r, l, 1);
      throw err("播放凭证被拒绝（HTTP 403）");
    }
    if (405 === a.status) {
      var c = err("播放模式不被接受");
      throw c.code = "E405", c;
    }
    if (!a.ok) throw new Error("HTTP " + a.status);
    try {
      s = JSON.parse(String(a.text || "{}"));
    } catch (t) {
      throw err("播放接口返回格式异常");
    }
    var f = s && s.directDelivery || null,
      p = toInt(s && s.expires_at, 0);
    !p && f && (p = Math.floor(toInt(f.expiresAt, 0) / 1e3)), f && f.expiresAt && (p = Math.min(p || 1e13, Math.floor(toInt(f.expiresAt, 0) / 1e3)));
    var g = "";
    try {
      g = String(s && (s.playback_receipt || s.playbackReceipt) || "");
    } catch (t) {}
    return resolveStream(s, r, l).then(function (t) {
      var e = {
        url: t.url,
        cookies: l,
        expires: p,
        playlist: t.playlist,
        base: t.base,
        duration: t.duration || 0
      };
      return g && (e.receipt = g), t.inline && (e.inline = t.inline), e;
    });
  });
}
function playWithTicket(t, e, r, a, i, n) {
  return ensureGuestCookie(e, !1).then(function (n) {
    return ticket(t, "mse", e, n, 0).catch(function (r) {
      if (r && "E405" === r.code) return ticket(t, "native", e, n, 0);
      throw r;
    }).catch(function (r) {
      if (r && "E401" === r.code) return clearGuestCookie(base()), ensureGuestCookie(e, !0).then(function (r) {
        return ticket(t, "mse", e, r, 1);
      });
      throw r;
    }).then(function (t) {
      var n = {
        id: r,
        ep: a,
        title: i,
        duration: t.duration || 0,
        video_url: t.url,
        streams: {
          main: t.url
        },
        headers: {
          "User-Agent": UA,
          Referer: e,
          Origin: base()
        }
      };
      return t.expires && (n.expires_at = t.expires), t.receipt && (n.playback_receipt = t.receipt), t.playlist && (n.playlist = t.playlist, n.playlistBaseUrl = t.base), t.inline && (n.inlinePlaylists = t.inline), n;
    });
  });
}
module.exports = {
  discoverMirrors: function () {
    var t,
      e = [];
    for (t = 0; t < LINES.length; t++) e.push({
      url: LINES[t][0],
      name: LINES[t][1]
    });
    return {
      items: e,
      source: "builtin"
    };
  },
  probeLine: function (t) {
    var e = String(t && t.baseUrl || base()).replace(/\/+$/, "");
    if (!/^https:\/\/[^\/?#]+$/i.test(e)) throw err("无效线路地址");
    return host.fetchAsync({
      url: e + "/dramas/",
      method: "GET",
      timeoutMs: 5e3,
      headers: {
        "User-Agent": UA,
        Accept: "text/html,application/xhtml+xml,*/*",
        Referer: e + "/"
      }
    }).then(function (t) {
      if (!t.ok) throw new Error("HTTP " + t.status);
      var e = parseList(String(t.text || ""), 1, 20);
      if (!e.items.length) throw err("线路返回空列表");
      return e;
    });
  },
  init: function () {
    return {
      ok: !0
    };
  },
  home: function (t) {
    var e = Math.max(1, toInt(t && t.page, 1)),
      r = Math.min(40, Math.max(1, toInt(t && t.size, 20)));
    return fetchList(pagePath("/dramas/", e, ""), e, r);
  },
  search: function (t) {
    var e = String(t && t.q || "").trim(),
      r = Math.max(1, toInt(t && t.page, 1)),
      a = Math.min(40, Math.max(1, toInt(t && t.size, 20)));
    if (!e) return {
      keyword: "",
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: a,
        total: 0
      }
    };
    var i = "/search/?q=" + encodeURIComponent(e);
    return r > 1 && (i += "&page=" + r), fetchList(i, r, a).then(function (t) {
      return {
        keyword: e,
        items: t.items,
        pagination: t.pagination
      };
    });
  },
  categories: function () {
    var t,
      e = [["dramas", "AI短剧"], ["hot", "柚子热播"], ["ai-face-swap", "AI换脸"], ["ai-adult", "AI成人视频"], ["ai-adult-real", "AI真人"], ["ai-adult-anime", "AI动漫"], ["ai-adult-remix", "AI魔改"], ["cultivation", "修仙"], ["wealthy-family", "豪门"], ["urban", "都市"], ["costume", "古装"], ["family-ethics", "家庭伦理"], ["martial-arts", "武侠"], ["campus", "校园"]],
      r = [];
    for (t = 0; t < e.length; t++) r.push({
      id: e[t][0],
      name: e[t][1]
    });
    return {
      items: r
    };
  },
  category: function (t) {
    var e = String(t && t.cate || "dramas").trim().replace(/[^a-z0-9-]/g, ""),
      r = Math.max(1, toInt(t && t.page, 1)),
      a = Math.min(40, Math.max(1, toInt(t && t.size, 20))),
      i = String(t && t.sort || "").trim().replace(/[^a-z0-9-]/g, ""),
      n = "popular" === String(t && t.order || "").trim() || "dramas" !== e && "ai-adult" !== e && "popular" === i ? "popular" : "updated";
    return fetchList("hot" === e ? "/api/catalogue/browse?sort=popular&page=" + r : "dramas" === e ? DRAMA_GENRES[i] ? "popular" === n ? "/api/catalogue/browse?sort=popular&page=" + r + "&category=" + i : pagePath("/dramas/category/" + i + "/", r, "") : "popular" === n || "popular" === i ? "/api/catalogue/browse?sort=popular&page=" + r : pagePath("/dramas/", r, "") : "ai-face-swap" === e ? pagePath("/ai-face-swap/", r, "") : "ai-adult" === e ? ADULT_SUBS[i] ? pagePath("/ai-adult/" + i + "/", r, "") : pagePath("/ai-adult/", r, "") : "ai-adult-real" === e ? pagePath("/ai-adult/real/", r, "") : "ai-adult-anime" === e ? pagePath("/ai-adult/anime/", r, "") : "ai-adult-remix" === e ? pagePath("/ai-adult/remix/", r, "") : DRAMA_GENRES[e] ? "popular" === n ? "/api/catalogue/browse?sort=popular&page=" + r + "&category=" + e : pagePath("/dramas/category/" + e + "/", r, "") :
     pagePath("/dramas/", r, ""), r, a);
  },
  tags: function () {
    var t,
      e = [];
    for (t = 0; t < TAGS.length; t++) e.push({
      id: t + 1,
      name: TAGS[t][0],
      slug: TAGS[t][1],
      video_count: 0
    });
    return {
      categories: [{
        id: 1,
        name: "全部标签",
        sort: 1,
        tags: e
      }]
    };
  },
  hotTags: function () {
    var t,
      e = [];
    for (t = 0; t < 10 && t < TAGS.length; t++) e.push({
      name: TAGS[t][0],
      slug: TAGS[t][1]
    });
    return {
      items: e
    };
  },
  tagVideos: function (t) {
    var e = tagSlug(t && t.tag),
      r = Math.max(1, toInt(t && t.page, 1)),
      a = Math.min(40, Math.max(1, toInt(t && t.size, 20))),
      i = sortKey(t);
    return e ? fetchList("popular" === i ? "/api/catalogue/browse?sort=popular&page=" + r + "&tag=" + encodeURIComponent(e) : pagePath("/tags/" + e + "/", r, ""), r, a) : {
      items: [],
      pagination: {
        page: 1,
        pages: 0,
        size: a,
        total: 0
      }
    };
  },
  detail: function (t) {
    var e = Number(t && t.id);
    if (!isFinite(e) || e <= 0) throw err("无效影片编号");
    var r = slugOf(e);
    if (!r) throw err("影片映射已失效，请从列表重新进入");
    return detailOf(e, r);
  },
  related: function (t) {
    var e = Number(t && t.id),
      r = slugOf(e);
    return r ? getHtml(pathOfKey(r)).then(function (t) {
      var r,
        a = host.htmlQuery(t, "div.series-recommendations article.drama-card"),
        i = [],
        n = {},
        o = [];
      for (r = 0; r < a.length; r++) {
        var s = cardItem(a[r].html, o);
        s && s.id !== e && !n[s.id] && (n[s.id] = 1, i.push(s));
      }
      return rememberBatch(o), {
        items: i.slice(0, 18)
      };
    }) : {
      items: []
    };
  },
  playback: function (t) {
    var e = Number(t && t.id),
      r = Math.max(1, toInt(t && t.ep, 1));
    if (!isFinite(e) || e <= 0) throw err("无效影片编号");
    var a = slugOf(e);
    if (!a) throw err("影片映射已失效，请从列表重新进入");
    var i = pathOfKey(a);
    return getHtml(i).then(function (t) {
      var n = host.htmlQuery(t, "section.watch-player")[0];
      if (n && n.attrs["data-video"]) {
        if (r > 1) throw err("集号超出范围，共 1 集");
        var o = textOf(host.htmlQuery(t, "h1.p-watch-heading")) || textOf(host.htmlQuery(t, "h1")) || "正片",
          s = base() + i;
        return playWithTicket(String(n.attrs["data-video"]), s, e, r, o);
      }
      return collectEpisodes(a, t).then(function (t) {
        if (!t.length) throw err("未找到该影片的选集");
        if (r > t.length) throw err("集号超出范围，共 " + t.length + " 集");
        var i = t[r - 1],
          n = "/dramas/" + a + "/season-" + i.season + "/episode-" + i.num + "/",
          o = base() + n,
          s = i.title || "第 " + r + " 集";
        return i.video ? playWithTicket(i.video, o, e, r, s) : getHtml(n).then(function (t) {
          var a = host.htmlQuery(t, "section.watch-player")[0],
            i = a && a.attrs["data-video"] ? String(a.attrs["data-video"]) : "";
          if (!i) throw err("该集缺少视频编号");
          return playWithTicket(i, o, e, r, s);
        });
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