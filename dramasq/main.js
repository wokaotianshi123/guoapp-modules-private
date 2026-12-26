(function(module, exports, host) {
"use strict";
var __hgRawHost = host;
"use strict";
var __hgSourceId = "dramasq";
var __hgInfo = {
  "name": "DramasQ 韓劇",
  "origins": [
    "https://dramasq.io"
  ],
  "mediaOrigins": [
    "https://dramasq.io",
    "https://*.dramasq.io",
    "https://*.ffzy-bofang.com",
    "https://vod.ffzy-bofang.com",
    "https://*.lfthirtytwo.com",
    "https://v.lfthirtytwo.com",
    "https://*.ukubf8.com",
    "https://ukzy.ukubf8.com",
    "https://*.bfvvs.com",
    "https://hn.bfvvs.com",
    "https://*.xluuss.com",
    "https://play.xluuss.com",
    "https://*.gsuus.com",
    "https://v.gsuus.com",
    "https://*.ppqrrs.com",
    "https://v11.ppqrrs.com",
    "https://*.modujx17.com",
    "https://play.modujx17.com",
    "https://*.rstu6.com",
    "https://v15.rstu6.com",
    "https://*.jisuzyv.com",
    "https://vv.jisuzyv.com",
    "https://*.kuktxu.com",
    "https://hd.kuktxu.com",
    "https://*.wgslsw.com",
    "https://vod12.wgslsw.com"
  ],
  "publishOrigins": [],
  "baseUrl": "https://dramasq.io",
  "limits": {
    "timeoutMs": 15000
  },
  "networkMode": "direct"
};
var __hgChannels = [
  {
    "id": "latest",
    "label": "最近更新"
  },
  {
    "id": "new",
    "label": "最近上架"
  },
  {
    "id": "all",
    "label": "全部戲劇"
  },
  {
    "id": "tw",
    "label": "台劇"
  },
  {
    "id": "cn",
    "label": "陸劇"
  },
  {
    "id": "kr",
    "label": "韓劇"
  },
  {
    "id": "jp",
    "label": "日劇"
  },
  {
    "id": "us",
    "label": "美劇"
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
  DETAIL_COVER_CONCURRENCY = 6,
  DETAIL_CACHE_LIMIT = 500;
function getBaseUrl() {
  var t = host.info && Array.isArray(host.info.origins) && host.info.origins[0] || "https://dramasq.io";
  return String(host.info && host.info.baseUrl || t).replace(/\/+$/, "");
}
function absHttpsUrl(t) {
  var e = String(t || "").trim();
  return e ? 0 === e.indexOf("//") ? "https:" + e : "/" === e.charAt(0) ? getBaseUrl() + e : e.replace(/^http:\/\//i, "https://") : "";
}
function toInt(t, e) {
  var r = parseInt(t, 10);
  return isNaN(r) ? e || 0 : r;
}
function makeUserError(t) {
  var e = new Error(String(t));
  return e.code = "APP_ERROR", e;
}
function fetchHtmlAsync(t) {
  return host.fetchAsync({
    url: absHttpsUrl(t),
    method: "GET",
    timeoutMs: 12e3,
    headers: {
      "User-Agent": UA,
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      Referer: getBaseUrl() + "/",
      "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8"
    }
  }).then(function (t) {
    if (!t.ok) throw new Error("HTTP " + t.status);
    return String(t.text || "");
  });
}
function fetchJsonAsync(t) {
  return host.fetchAsync({
    url: absHttpsUrl(t),
    method: "GET",
    timeoutMs: 12e3,
    headers: {
      "User-Agent": UA,
      Accept: "application/json,*/*",
      Referer: getBaseUrl() + "/",
      "X-Requested-With": "XMLHttpRequest"
    }
  }).then(function (t) {
    if (!t.ok) throw new Error("HTTP " + t.status);
    var e;
    try {
      e = JSON.parse(String(t.text || "{}"));
    } catch (t) {
      throw new Error("上游返回非有效 JSON");
    }
    return e;
  });
}
function extractIdFromHref(t) {
  var e = String(t || "").match(/\/detail\/(\d+)\.html/);
  return e || (e = String(t || "").match(/\/vodplay\/(\d+)\//)), e ? Number(e[1]) : 0;
}
function decodeEntities(t) {
  return String(t || "").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;/gi, "'").replace(/&#(\d+);/g, function (t, e) {
    return String.fromCharCode(parseInt(e, 10));
  });
}
function stripTags(t) {
  return decodeEntities(String(t || "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}
function rawAnchors(t) {
  for (var e, r = [], n = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi; null !== (e = n.exec(String(t || "")));) {
    var i = e[1],
      a = i.match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    if (a) {
      var s = decodeEntities(void 0 !== a[1] ? a[1] : void 0 !== a[2] ? a[2] : a[3]),
        l = i.match(/title\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      r.push({
        href: s.trim(),
        text: stripTags(e[2]),
        title: l ? decodeEntities(void 0 !== l[1] ? l[1] : l[2]) : ""
      });
    }
  }
  return r;
}
function parseCardList(t) {
  for (var e = host.htmlQuery(t, "div.card"), r = [], n = Object.create(null), i = 0; i < e.length; i++) {
    var a = e[i].html,
      s = host.htmlQuery(a, "a[href*='/detail/']")[0];
    if (s) {
      var l = extractIdFromHref(s.attrs.href);
      if (!(!Number.isSafeInteger(l) || l <= 0 || n[l])) {
        n[l] = !0;
        var o = host.htmlQuery(a, "img")[0],
          c = o && (o.attrs["data-original"] || o.attrs["data-src"] || o.attrs.src) || "",
          h = host.htmlQuery(a, "div.title")[0],
          f = String(h && h.text || o && o.attrs.alt || s.attrs.title || l).trim(),
          u = host.htmlQuery(a, "span.content")[0],
          g = [];
        u && u.text && (g = String(u.text).split(/[\/,，\s]+/).map(function (t) {
          return t.trim();
        }).filter(Boolean).slice(0, 6));
        for (var m = host.htmlQuery(a, "span.icon-other")[0], d = m ? String(m.text || "").trim() : "", p = 0, v = host.htmlQuery(a, "a[href*='/vodplay/']"), _ = 0; _ < v.length; _++) {
          var E = String(v[_].attrs.href || "").match(/\/ep(\d+)\.html/i);
          if (E || (E = String(v[_].text || "").match(/(?:EP|第)\s*(\d+)/i)), E) {
            var C = toInt(E[1], 0);
            C > p && (p = C);
          }
        }
        r.push({
          id: l,
          title: f,
          cover: absHttpsUrl(c),
          description: d ? "年份 " + d : "",
          tags: g,
          score: 0,
          episode_count: p,
          total_episodes: p,
          hot: 0,
          like_count: 0,
          collect_count: 0,
          comment_count: 0,
          is_finished: !1,
          is_original: 0
        });
      }
    }
  }
  return r;
}
function parseLinkList(t) {
  for (var e = Array.isArray(t) ? t : rawAnchors(t), r = [], n = Object.create(null), i = 0; i < e.length; i++) {
    var a = e[i];
    if (!(a.href.indexOf("/detail/") < 0)) {
      var s = extractIdFromHref(a.href);
      if (!(!Number.isSafeInteger(s) || s <= 0 || n[s])) {
        var l = String(a.text || a.title || "").replace(/\s+/g, " ").trim();
        if (l) {
          n[s] = !0;
          var o = "",
            c = "",
            h = l,
            f = 0,
            u = l.match(/\s*第\s*(\d+)\s*集\s*$/);
          if (u) f = toInt(u[1], 0), h = l.replace(/\s*第\s*\d+\s*集\s*$/, "").trim() || l;else {
            var g = l.match(/^\(([^)]*)\)\s*\((\d{4})\)\s*(.*)$/) || l.match(/^（([^）]*)）\s*（(\d{4})）\s*(.*)$/);
            if (g) o = g[1].trim(), c = g[2], h = g[3].trim() || l;else {
              var m = l.match(/^\(([^)]*)\)\s*(.*)$/) || l.match(/^（([^）]*)）\s*(.*)$/);
              m && (o = m[1].trim(), h = m[2].trim() || l);
            }
          }
          r.push({
            id: s,
            title: h,
            cover: "",
            description: [o, c].filter(Boolean).join(" · "),
            tags: o ? [o] : [],
            score: 0,
            episode_count: f,
            total_episodes: f,
            hot: 0,
            like_count: 0,
            collect_count: 0,
            comment_count: 0,
            is_finished: !1,
            is_original: 0
          });
        }
      }
    }
  }
  return r;
}
function parseListPage(t) {
  var e = parseCardList(t);
  return e.length || (e = parseLinkList(t)), e;
}
function splitTypeTvSections(t) {
  var e,
    r = String(t || ""),
    n = r.indexOf("/detail/"),
    i = n >= 0 ? n : 0,
    a = /最近\s*更新/g;
  a.lastIndex = i;
  for (var s = -1; null !== (e = a.exec(r));) {
    var l = e.index,
      o = r.slice(0, l);
    if (!(o.lastIndexOf("<") > o.lastIndexOf(">"))) if (!(o.toLowerCase().lastIndexOf("<a") > o.toLowerCase().lastIndexOf("</a>"))) {
      var c = r.slice(l);
      (c.indexOf("/detail/") >= 0 || c.indexOf("/vodplay/") >= 0) && (s = l);
    }
  }
  return s < 0 ? {
    mainHtml: r,
    recentHtml: ""
  } : {
    mainHtml: r.slice(0, s),
    recentHtml: r.slice(s + 4)
  };
}
function parseRecentList(t) {
  var e = parseCardList(t);
  if (e.length) return e;
  for (var r = rawAnchors(t), n = [], i = Object.create(null), a = 0; a < r.length; a++) {
    var s = r[a];
    if (!(s.href.indexOf("/detail/") < 0 && s.href.indexOf("/vodplay/") < 0)) {
      var l = extractIdFromHref(s.href);
      if (!(!Number.isSafeInteger(l) || l <= 0 || i[l])) {
        var o = String(s.text || s.title || "").replace(/\s+/g, " ").trim();
        if (o) {
          i[l] = !0;
          var c,
            h = 0,
            f = o.match(/\s*第\s*(\d+)\s*集\s*$/) || String(s.href || "").match(/\/ep(\d+)\.html/i);
          f && (h = toInt(f[1], 0)), c = o.replace(/\s*第\s*\d+\s*集\s*$/, "").trim() || o, n.push({
            id: l,
            title: c,
            cover: "",
            description: "",
            tags: [],
            score: 0,
            episode_count: h,
            total_episodes: h,
            hot: 0,
            like_count: 0,
            collect_count: 0,
            comment_count: 0,
            is_finished: !1,
            is_original: 0
          });
        }
      }
    }
  }
  return n;
}
function parseSearchList(t) {
  for (var e = host.htmlQuery(t, "div.list a.drama, div.list li a, div.list a[href*='/detail/']"), r = [], n = Object.create(null), i = 0; i < e.length; i++) {
    var a = e[i],
      s = extractIdFromHref(a.attrs.href);
    if (!(!Number.isSafeInteger(s) || s <= 0 || n[s])) {
      n[s] = !0;
      var l = String(a.text || "").trim(),
        o = l.match(/第\s*(\d+)\s*集/),
        c = o ? toInt(o[1], 0) : 0,
        h = l.replace(/\s*第\s*\d+\s*集.*$/, "").trim() || String(s);
      r.push({
        id: s,
        title: h,
        cover: "",
        description: "",
        tags: [],
        score: 0,
        episode_count: c,
        total_episodes: c,
        hot: 0,
        like_count: 0,
        collect_count: 0,
        comment_count: 0,
        is_finished: !1,
        is_original: 0
      });
    }
  }
  return r.length || (r = parseCardList(t)), r;
}
function pickImgUrl(t) {
  if (!t || !t.attrs) return {
    cover: "",
    fallbacks: []
  };
  var e = t.attrs,
    r = e["data-original"] || e["data-src"] || e["data-lazy-src"] || e.src || "",
    n = [],
    i = String(e.srcset || "").trim();
  if (i) {
    var a = i.split(",").map(function (t) {
      var e = t.trim().split(/\s+/);
      return {
        url: absHttpsUrl(e[0] || ""),
        w: toInt((e[1] || "").replace(/[^\d]/g, ""), 0)
      };
    }).filter(function (t) {
      return Boolean(t.url);
    });
    if (a.length) {
      a.sort(function (t, e) {
        return t.w - e.w;
      });
      for (var s = a[0].url, l = 0; l < a.length; l++) if (a[l].w >= 300 && a[l].w <= 800) {
        s = a[l].url;
        break;
      }
      if (r) {
        var o = absHttpsUrl(r);
        o && o !== s && n.push(o);
      }
      return {
        cover: s,
        fallbacks: n
      };
    }
  }
  return {
    cover: absHttpsUrl(r),
    fallbacks: []
  };
}
function isLikelyCoverUrl(t) {
  var e = String(t || "").toLowerCase();
  return !(!e || 0 === e.indexOf("data:image")) && !/\.(svg|ico)(\?|$)/i.test(e) && !/\/(logo|favicon|avatar|icon|loading|placeholder)\b/i.test(e) && /^https?:\/\//i.test(e);
}
function extractCoverFromDetailHtml(t, e) {
  for (var r = ["div.pinfo img", "div.poster img", "div.thumb img", "div.cover img", "img[src*='uuimg']", "img[src*='ssimg']", "img[data-src*='uuimg']", "img[data-src*='ssimg']", "img[data-original*='uuimg']", "img[data-original*='ssimg']"], n = "", i = [], a = 0; a < r.length; a++) {
    for (var s = host.htmlQuery(t, r[a]), l = 0; l < s.length; l++) {
      var o = pickImgUrl(s[l]);
      if (isLikelyCoverUrl(o.cover)) {
        n = o.cover, i = o.fallbacks;
        break;
      }
    }
    if (n) break;
  }
  if (!n) for (var c = host.htmlQuery(t, "meta[property='og:image'], meta[name='twitter:image']"), h = 0; h < c.length; h++) {
    var f = absHttpsUrl(c[h].attrs && c[h].attrs.content);
    if (isLikelyCoverUrl(f)) {
      n = f;
      break;
    }
  }
  if (!n) for (var u = host.htmlQuery(t, "img"), g = 0; g < u.length; g++) {
    var m = pickImgUrl(u[g]);
    if (isLikelyCoverUrl(m.cover)) {
      n = m.cover, i = m.fallbacks;
      break;
    }
  }
  var d = absHttpsUrl("/ssimg/" + e + ".jpg");
  return n ? d && d !== n && i.indexOf(d) < 0 && i.push(d) : n = d, {
    cover: n,
    fallbacks: i
  };
}
function parseDetail(t, e) {
  var r = host.htmlQuery(t, "div.title h1, h1")[0],
    n = String(r && r.text || e).trim();
  n = n.replace(/\([^)]*\)\s*$/, "").trim();
  for (var i = host.htmlQuery(t, "div.intro"), a = "", s = [], l = "", o = "", c = "", h = 0, f = 0; f < i.length; f++) {
    var u = String(i[f].text || "");
    if (u.indexOf("【類型】") >= 0 || u.indexOf("【类型】") >= 0) {
      var g = u.match(/【類型】\s*([^\n【]+)/) || u.match(/【类型】\s*([^\n【]+)/);
      g && (s = g[1].split(/[,，、\/\s]+/).map(function (t) {
        return t.trim();
      }).filter(Boolean).slice(0, 8));
    }
    if (u.indexOf("【年份】") >= 0) {
      var m = u.match(/【年份】\s*(\d{4})/);
      m && (l = m[1]);
    }
    if (u.indexOf("【地域】") >= 0) {
      var d = u.match(/【地域】\s*([^\n【]+)/);
      d && (o = d[1].trim());
    }
    if (u.indexOf("【主演】") >= 0) {
      var p = u.match(/【主演】\s*([^\n【]+)/);
      p && (c = p[1].trim());
    }
    if (u.indexOf("【集數】") >= 0 || u.indexOf("【集数】") >= 0) {
      var v = u.match(/【集[數数]】\s*(\d+)/);
      v && (h = toInt(v[1], 0));
    }
  }
  var _ = host.htmlQuery(t, "div.pinfo")[0];
  if (_) {
    var E = String(_.text || "").replace(/<[^>]+>/g, " ").trim();
    E && E.length > 20 && (a = E);
  }
  !a && i.length && (a = String(i[0].text || "").replace(/【[^】]+】/g, " ").replace(/\s+/g, " ").trim()), c && (a = (a ? a + "\n" : "") + "主演：" + c), (o || l) && (a = (a ? a + "\n" : "") + [o, l].filter(Boolean).join(" · "));
  for (var C = host.htmlQuery(t, "div.eps a[href*='/vodplay/']"), I = [], x = Object.create(null), A = 0; A < C.length; A++) {
    var S = String(C[A].attrs.href || "").match(/\/vodplay\/\d+\/ep(\d+)\.html/);
    if (S) {
      var L = toInt(S[1], 0);
      L <= 0 || x[L] || (x[L] = !0, I.push({
        ep_num: L,
        title: String(C[A].text || "第" + L + "集").trim()
      }));
    }
  }
  I.sort(function (t, e) {
    return t.ep_num - e.ep_num;
  }), h <= 0 && I.length && (h = I.length), h <= 0 && (h = 1), I.length || I.push({
    ep_num: 1,
    title: "第1集"
  });
  var y = extractCoverFromDetailHtml(t, e),
    H = {
      id: e,
      title: n,
      cover: y.cover,
      description: a,
      tags: s,
      score: 0,
      episode_count: I.length,
      total_episodes: Math.max(h, I.length),
      hot: 0,
      like_count: 0,
      collect_count: 0,
      comment_count: 0,
      is_finished: !1,
      is_original: 0,
      episodes: I
    };
  return y.fallbacks.length && (H.cover_fallbacks = y.fallbacks), H;
}
var DETAIL_CACHE = Object.create(null),
  DETAIL_CACHE_KEYS = [];
function cacheDetailMeta(t, e) {
  var r = String(t);
  if (!DETAIL_CACHE[r]) for (DETAIL_CACHE_KEYS.push(r); DETAIL_CACHE_KEYS.length > DETAIL_CACHE_LIMIT;) {
    var n = DETAIL_CACHE_KEYS.shift();
    delete DETAIL_CACHE[n];
  }
  DETAIL_CACHE[r] = e;
}
function mergeDetailIntoCard(t, e) {
  var r = {};
  for (var n in t) Object.prototype.hasOwnProperty.call(t, n) && (r[n] = t[n]);
  return e.cover ? r.cover = e.cover : r.cover || (r.cover = absHttpsUrl("/ssimg/" + r.id + ".jpg")), e.fallbacks && e.fallbacks.length && (r.cover_fallbacks = e.fallbacks.slice()), !r.description && e.description && (r.description = e.description), r.tags && r.tags.length || !e.tags || !e.tags.length || (r.tags = e.tags.slice()), !r.episode_count && e.episode_count && (r.episode_count = e.episode_count), !r.total_episodes && e.total_episodes && (r.total_episodes = e.total_episodes), r;
}
function enrichItemsFromDetail(t) {
  if (!t || !t.length) return Promise.resolve([]);
  for (var e = new Array(t.length), r = [], n = 0; n < t.length; n++) {
    var i = t[n],
      a = DETAIL_CACHE[String(i.id)];
    a && a.cover ? e[n] = mergeDetailIntoCard(i, a) : r.push({
      idx: n,
      item: i
    });
  }
  if (!r.length) return Promise.resolve(e);
  var s = 0,
    l = Math.min(DETAIL_COVER_CONCURRENCY, r.length);
  function o() {
    if (s >= r.length) return Promise.resolve();
    var t = r[s++],
      n = t.item;
    return fetchHtmlAsync("/detail/" + n.id + ".html").then(function (r) {
      var i = parseDetail(r, n.id),
        a = {
          cover: i.cover,
          fallbacks: i.cover_fallbacks || [],
          description: i.description || "",
          tags: i.tags || [],
          episode_count: i.episode_count || 0,
          total_episodes: i.total_episodes || 0
        };
      cacheDetailMeta(n.id, a), e[t.idx] = mergeDetailIntoCard(n, a);
    }).catch(function () {
      var r = n.cover || absHttpsUrl("/ssimg/" + n.id + ".jpg");
      e[t.idx] = mergeDetailIntoCard(n, {
        cover: r,
        fallbacks: []
      });
    }).then(o);
  }
  for (var c = [], h = 0; h < l; h++) c.push(o());
  return Promise.all(c).then(function () {
    return e;
  });
}
var ALL_REGIONS = {
    tw: ["台灣", "台湾"],
    kr: ["韓國", "韩国"],
    cn: ["大陸", "大陆"],
    jp: ["日本"],
    hk: ["香港"],
    us: ["美國", "美国"]
  },
  TYPE_TV_CATE = {
    tw: !0,
    cn: !0,
    kr: !0,
    jp: !0,
    us: !0
  };
function regionOfCate(t) {
  var e = String(t || "").toLowerCase().match(/^all[_:-]([a-z]{2})$/);
  return e && ALL_REGIONS[e[1]] ? e[1] : "";
}
function filterByRegion(t, e) {
  var r = ALL_REGIONS[e] || [];
  return t.filter(function (t) {
    var e = t.tags && t.tags[0] || "";
    return r.indexOf(e) >= 0;
  });
}
function resolveHealthyStreams(list) {
  var items = list.slice(0, 12);
  if (!items.length) return Promise.resolve([]);
  if (items.length === 1) {
    return Promise.resolve([{
      url: items[0].url,
      label: items[0].label,
      key: items[0].key,
      streamType: items[0].streamType,
      ok: true,
      latencyMs: 0,
      origIdx: 0
    }]);
  }
  return Promise.all(items.map(function (it, idx) {
    var st = Date.now();
    return host.fetchAsync({
      url: it.url,
      method: "GET",
      headers: {
        "User-Agent": UA,
        Referer: getBaseUrl() + "/"
      },
      timeoutMs: 5e3
    }).then(function (res) {
      var txt = String(res && res.text || "");
      var isOk = Boolean(res && res.ok && (it.streamType === "mp4" || txt.indexOf("#EXTM3U") !== -1));
      return {
        url: it.url,
        label: it.label,
        key: it.key,
        streamType: it.streamType,
        ok: isOk,
        latencyMs: Math.max(0, Date.now() - st),
        origIdx: idx
      };
    }).catch(function () {
      return {
        url: it.url,
        label: it.label,
        key: it.key,
        streamType: it.streamType,
        ok: false,
        latencyMs: 5e3,
        origIdx: idx
      };
    });
  })).then(function (results) {
    results.sort(function (a, b) {
      var sa = (a.ok ? 2e4 : 0) + (a.streamType === "mp4" ? 500 : 0) - Math.min(a.latencyMs, 5e3) / 10 - a.origIdx * 20;
      var sb = (b.ok ? 2e4 : 0) + (b.streamType === "mp4" ? 500 : 0) - Math.min(b.latencyMs, 5e3) / 10 - b.origIdx * 20;
      return sb !== sa ? sb - sa : a.origIdx - b.origIdx;
    });
    return results;
  });
}
var NEXT_RE = /^(下一頁|下一页|下頁|下页|下一頁»|下一页»|»|›|>|>>|next)$/i,
  LIST_CACHE = Object.create(null),
  REGION_HREF = Object.create(null);
function scanListHtml(t) {
  for (var e = rawAnchors(t), r = "", n = {}, i = 0; i < e.length; i++) {
    var a = e[i].href;
    if (!(!a || "#" === a.charAt(0) || /^javascript:/i.test(a) || a.indexOf("/detail/") >= 0)) {
      var s = e[i].text.replace(/\s+/g, "");
      for (var l in !r && NEXT_RE.test(s) && (r = a), ALL_REGIONS) !n[l] && ALL_REGIONS[l].indexOf(s) >= 0 && (n[l] = a);
    }
  }
  var o = parseCardList(t);
  return o.length || (o = parseLinkList(e)), {
    items: o,
    next: r,
    regionLinks: n
  };
}
function newEntry(t) {
  return {
    items: [],
    seen: Object.create(null),
    next: t,
    done: !1
  };
}
function addScan(t, e, r) {
  for (var n = 0, i = 0; i < e.items.length; i++) {
    var a = e.items[i];
    t.seen[a.id] || (t.seen[a.id] = !0, t.items.push(a), n++);
  }
  return t.next = e.next && e.next !== r && n > 0 ? e.next : "", t.next || (t.done = !0), n;
}
function ensureLoaded(t, e, r, n) {
  if ((e ? filterByRegion(t.items, e).length : t.items.length) >= r || t.done || !t.next || n <= 0) return Promise.resolve(t);
  var i = t.next;
  return t.next = "", fetchHtmlAsync(i).then(function (a) {
    return addScan(t, scanListHtml(a), i), ensureLoaded(t, e, r, n - 1);
  });
}
function fetchChannelPaged(t, e, r, n, i) {
  var a = LIST_CACHE[t] || (LIST_CACHE[t] = newEntry(e));
  return ensureLoaded(a, r, n * i + 1, 40).then(function () {
    var e = r ? filterByRegion(a.items, r) : a.items;
    if (!e.length && r && "all" !== t && 1 === n) return REGION_HREF[r] = "", delete LIST_CACHE[t], fetchChannelPaged("all", "/all/", r, n, i);
    var s = e.slice((n - 1) * i, n * i),
      l = e.length > n * i || !a.done,
      o = 0 === e.length ? 0 : l ? n + 1 : Math.ceil(e.length / i);
    return enrichItemsFromDetail(s).then(function (t) {
      return {
        items: t,
        pagination: {
          page: n,
          pages: o,
          size: i,
          total: e.length
        }
      };
    });
  });
}
function fetchTypeTvPaged(t, e, r, n) {
  var i = "/type-tv/" + t + "/",
    a = LIST_CACHE["tv:" + t + ":" + e];
  if (a) {
    var s = a.items.slice((r - 1) * n, r * n),
      l = 0 === a.items.length ? 0 : Math.ceil(a.items.length / n);
    return enrichItemsFromDetail(s).then(function (t) {
      return {
        items: t,
        pagination: {
          page: r,
          pages: l,
          size: n,
          total: a.items.length
        }
      };
    });
  }
  return fetchHtmlAsync(i).then(function (a) {
    var s = splitTypeTvSections(a),
      l = parseListPage(s.mainHtml),
      o = s.recentHtml ? parseRecentList(s.recentHtml) : [],
      c = newEntry(i);
    if (addScan(c, {
      items: l,
      next: ""
    }, i), LIST_CACHE["tv:" + t + ":main"] = c, o.length) {
      var h = newEntry(i);
      addScan(h, {
        items: o,
        next: ""
      }, i), LIST_CACHE["tv:" + t + ":latest"] = h;
    }
    if ("latest" === e) {
      if (!o.length) return {
        items: [],
        pagination: {
          page: r,
          pages: 0,
          size: n,
          total: 0
        }
      };
      var f = o.slice((r - 1) * n, r * n),
        u = Math.ceil(o.length / n);
      return enrichItemsFromDetail(f).then(function (t) {
        return {
          items: t,
          pagination: {
            page: r,
            pages: u,
            size: n,
            total: o.length
          }
        };
      });
    }
    var g = l.slice((r - 1) * n, r * n),
      m = 0 === l.length ? 0 : Math.ceil(l.length / n);
    return enrichItemsFromDetail(g).then(function (t) {
      return {
        items: t,
        pagination: {
          page: r,
          pages: m,
          size: n,
          total: l.length
        }
      };
    });
  });
}
function fetchAllPaged(t, e, r) {
  return t ? void 0 !== REGION_HREF[t] ? REGION_HREF[t] ? fetchChannelPaged("r:" + t, REGION_HREF[t], "", e, r) : fetchChannelPaged("all", "/all/", t, e, r) : fetchHtmlAsync("/all/").then(function (n) {
    var i = scanListHtml(n);
    for (var a in ALL_REGIONS) REGION_HREF[a] = i.regionLinks[a] || "";
    return LIST_CACHE.all || (LIST_CACHE.all = newEntry("/all/"), addScan(LIST_CACHE.all, i, "/all/")), REGION_HREF[t] ? fetchChannelPaged("r:" + t, REGION_HREF[t], "", e, r) : fetchChannelPaged("all", "/all/", t, e, r);
  }) : fetchChannelPaged("all", "/all/", "", e, r);
}
function channelPath(t) {
  var e = String(t || "kr").toLowerCase();
  return TYPE_TV_CATE[e] ? "/type-tv/" + e + "/" : "latest" === e ? "/latest/" : "new" === e ? "/new/" : "all" === e ? "/all/" : "/type-tv/kr/";
}
module.exports = {
  init: function () {
    return {
      ok: !0
    };
  },
  home: function (t) {
    return fetchChannelPaged("ch:latest", "/latest/", "", Math.max(1, toInt(t && t.page, 1)), Math.min(40, Math.max(1, toInt(t && t.size, 24))));
  },
  search: function (t) {
    var e = String(t && t.q || "").trim(),
      r = Math.max(1, toInt(t && t.page, 1)),
      n = Math.min(40, Math.max(1, toInt(t && t.size, 24)));
    return e ? fetchHtmlAsync("/search?q=" + encodeURIComponent(e)).then(function (t) {
      var i = parseSearchList(t),
        a = i.length,
        s = a > 0 ? Math.ceil(a / n) : 0;
      return !a || r > s ? {
        keyword: e,
        items: [],
        pagination: {
          page: r,
          pages: s,
          size: n,
          total: a
        }
      } : enrichItemsFromDetail(i.slice((r - 1) * n, r * n)).then(function (t) {
        return {
          keyword: e,
          items: t,
          pagination: {
            page: r,
            pages: s,
            size: n,
            total: a
          }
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
    var e = String(t && t.cate || "kr").trim(),
      r = e.toLowerCase(),
      n = Math.max(1, toInt(t && t.page, 1)),
      i = Math.min(40, Math.max(1, toInt(t && t.size, 24)));
    if (TYPE_TV_CATE[r]) {
      var a = String(t && t.sort || "main").trim().toLowerCase();
      return fetchTypeTvPaged(r, "latest" === a || "recent" === a || "最近更新" === a ? "latest" : "main", n, i);
    }
    var s = regionOfCate(e);
    if (!s && "all" === r && t) {
      var l = String(t.sort || "").toLowerCase().replace(/^reg:/, "").replace(/\s+/g, "");
      for (var o in ALL_REGIONS) if (o === l || ALL_REGIONS[o].indexOf(l) >= 0) {
        s = o;
        break;
      }
    }
    return s || "all" === r ? fetchAllPaged(s, n, i) : fetchChannelPaged("ch:" + r, channelPath(e), "", n, i);
  },
  detail: function (t) {
    var e = Number(t && t.id);
    if (!Number.isSafeInteger(e) || e <= 0) throw makeUserError("無效影片編號");
    return fetchHtmlAsync("/detail/" + e + ".html").then(function (t) {
      var r = parseDetail(t, e);
      if (!r.title || r.title === String(e)) throw makeUserError("未找到該影片");
      return r;
    });
  },
  playback: function (t) {
    var e = Number(t && t.id);
    if (!Number.isSafeInteger(e) || e <= 0) throw makeUserError("無效影片編號");
    var r = 1;
    if (t && void 0 !== t.ep && null !== t.ep && "" !== t.ep && (r = toInt(t.ep, 0)) <= 0) throw makeUserError("無效集數");
    return fetchJsonAsync("/drq/" + e + "/ep" + r).then(function (res) {
      var n = res && res.video_plays || [];
      if (!n.length) throw makeUserError("未找到可用的播放地址");
      var cands = [],
        seenUrls = Object.create(null),
        keyCounts = Object.create(null),
        streams = {};
      for (var s = 0; s < n.length; s++) {
        var u = absHttpsUrl(n[s].v_data || n[s].url || "");
        if (!/^https:\/\//i.test(u) || seenUrls[u]) continue;
        seenUrls[u] = true;
        var rawSite = String(n[s].src_site || "").trim();
        var baseKey = rawSite || "line" + (cands.length + 1);
        keyCounts[baseKey] = (keyCounts[baseKey] || 0) + 1;
        var uniqKey = keyCounts[baseKey] > 1 ? baseKey + "_" + keyCounts[baseKey] : baseKey;
        var label = rawSite ? "片源" + (cands.length + 1) + " (" + rawSite + ")" : "片源" + (cands.length + 1);
        var stype = /\.mp4(?:\?|$)/i.test(u) ? "mp4" : "m3u8";
        streams[uniqKey] = u;
        cands.push({
          url: u,
          key: uniqKey,
          label: label,
          streamType: stype
        });
      }
      if (!cands.length) throw makeUserError("未找到可用的播放地址");
      return resolveHealthyStreams(cands).then(function (sorted) {
        if (!sorted.length) throw makeUserError("未找到可用的播放地址");
        var bestUrl = sorted[0].url;
        streams.main = bestUrl;
        var qualities = [];
        for (var q = 0; q < sorted.length && q < 12; q++) {
          var item = sorted[q];
          var qObj = {
            id: "line-" + (q + 1) + "-" + item.key,
            label: item.label,
            url: item.url
          };
          if (q === 0) {
            qObj["default"] = true;
            if (sorted.length >= 2) qObj.badge = "優選";
          } else {
            qObj.badge = item.streamType === "mp4" ? "MP4" : "HLS";
          }
          qualities.push(qObj);
        }
        var out = {
          id: e,
          ep: r,
          title: "第 " + r + " 集",
          duration: 0,
          video_url: bestUrl,
          streams: streams
        };
        if (qualities.length >= 2) out.qualities = qualities;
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