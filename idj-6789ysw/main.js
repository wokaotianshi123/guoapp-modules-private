// 站源模块：小果影视（guoapp）· 由 IDJ 插件自动转换
// ===== 兼容层：把 IDJ 插件的 host API 映射到小果影视模块宿主 =====
var __idj = (function () {
  var hasOwn = Object.prototype.hasOwnProperty;

  function bytesFromLatin1(text) {
    text = String(text == null ? "" : text);
    var out = new Uint8Array(text.length);
    for (var i = 0; i < text.length; i++) out[i] = text.charCodeAt(i) & 0xff;
    return out;
  }

  function latin1FromBytes(data) {
    var text = "";
    for (var i = 0; i < data.length; i++) text += String.fromCharCode(data[i]);
    return text;
  }

  function isBytes(value) {
    return value != null && typeof value === "object" && typeof value.length === "number";
  }

  function toBytes(value, encoding) {
    var enc = String(encoding || "utf8").toLowerCase();
    if (value == null) return new Uint8Array(0);
    if (isBytes(value)) return new Uint8Array(value);
    var text = String(value);
    if (enc === "hex") {
      var hex = text.replace(/[^0-9a-fA-F]/g, "");
      if (hex.length % 2 === 1) hex = "0" + hex;
      return hex.length ? host.hexDecode(hex) : new Uint8Array(0);
    }
    if (enc === "base64" || enc === "base64url") {
      var b64 = text.replace(/[\s\r\n\t]/g, "").replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4 !== 0) b64 += "=";
      try {
        return b64.length ? host.base64Decode(b64) : new Uint8Array(0);
      } catch (e) {
        return new Uint8Array(0);
      }
    }
    if (enc === "latin1" || enc === "binary" || enc === "iso-8859-1") return bytesFromLatin1(text);
    return host.utf8Encode(text);
  }

  function fromBytes(data, encoding) {
    var enc = String(encoding || "utf8").toLowerCase();
    var bytes = isBytes(data) ? new Uint8Array(data) : toBytes(data, "utf8");
    if (enc === "hex") return host.hexEncode(bytes);
    if (enc === "base64") return host.base64Encode(bytes);
    if (enc === "latin1" || enc === "binary" || enc === "iso-8859-1") return latin1FromBytes(bytes);
    return host.utf8Decode(bytes);
  }

  function concatBytes(a, b) {
    var out = new Uint8Array(a.length + b.length);
    out.set(a, 0);
    out.set(b, a.length);
    return out;
  }

  // ---------- SHA-1（小果宿主只给了 md5/sha256/sha512） ----------
  function sha1Bytes(data) {
    var bytes = isBytes(data) ? data : host.utf8Encode(String(data));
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

  function hmacBytes(hashFn, blockSize, keyBytes, dataBytes) {
    var key = keyBytes;
    if (key.length > blockSize) key = hashFn(key);
    var ipad = new Uint8Array(blockSize), opad = new Uint8Array(blockSize);
    for (var i = 0; i < blockSize; i++) {
      var kb = i < key.length ? key[i] : 0;
      ipad[i] = kb ^ 0x36;
      opad[i] = kb ^ 0x5c;
    }
    return hashFn(concatBytes(opad, new Uint8Array(hashFn(concatBytes(ipad, dataBytes)))));
  }

  // ---------- AES ----------
  function pkcs7Pad(data, blockSize) {
    var pad = blockSize - (data.length % blockSize);
    var out = new Uint8Array(data.length + pad);
    out.set(data, 0);
    for (var i = 0; i < pad; i++) out[data.length + i] = pad;
    return out;
  }

  function pkcs7Unpad(data) {
    if (!data || !data.length) return data;
    var pad = data[data.length - 1];
    if (pad < 1 || pad > 16 || pad > data.length) return data;
    for (var i = data.length - pad; i < data.length; i++) {
      if (data[i] !== pad) return data;
    }
    return data.subarray(0, data.length - pad);
  }

  function zeroIv(size) {
    return new Uint8Array(size || 16);
  }

  // ---------- 同步 Promise ----------
  function syncResolve(value) {
    return SyncPromise(function (resolve) { resolve(value); });
  }

  function syncReject(error) {
    return SyncPromise(function (resolve, reject) { reject(error); });
  }

  function SyncPromise(executor) {
    var self = {
      __sync: true,
      __value: undefined,
      __error: null,
      __done: false
    };
    function resolve(value) {
      if (value && value.__sync) {
        self.__value = value.__value;
        self.__error = value.__error;
      } else {
        self.__value = value;
        self.__error = null;
      }
      self.__done = true;
    }
    function reject(error) {
      self.__error = error instanceof Error ? error : new Error(String(error));
      self.__done = true;
    }
    self.then = function (onValue, onError) {
      if (self.__error != null) {
        if (typeof onError === "function") {
          try { return syncResolve(onError(self.__error)); } catch (e) { return syncReject(e); }
        }
        return self;
      }
      if (typeof onValue === "function") {
        try { return syncResolve(onValue(self.__value)); } catch (e) { return syncReject(e); }
      }
      return self;
    };
    self["catch"] = function (onError) { return self.then(null, onError); };
    self["finally"] = function (fn) { try { fn(); } catch (e) {} return self; };
    try { executor(resolve, reject); } catch (e) { reject(e); }
    return self;
  }

  SyncPromise.resolve = syncResolve;
  SyncPromise.reject = syncReject;
  SyncPromise.all = function (list) {
    var out = [];
    for (var i = 0; i < list.length; i++) out.push(syncAwait(list[i]));
    return syncResolve(out);
  };
  SyncPromise.race = function (list) {
    return list && list.length ? syncResolve(syncAwait(list[0])) : syncResolve(undefined);
  };
  SyncPromise.allSettled = function (list) {
    var out = [];
    for (var i = 0; i < list.length; i++) {
      try { out.push({ status: "fulfilled", value: syncAwait(list[i]) }); }
      catch (e) { out.push({ status: "rejected", reason: e }); }
    }
    return syncResolve(out);
  };

  function syncAwait(value) {
    if (value && value.__sync) {
      if (value.__error != null) throw value.__error;
      return value.__value;
    }
    return value;
  }

  // ---------- 宿主映射 ----------
  function normalizeHeaders(raw) {
    var out = {};
    if (!raw) return out;
    for (var key in raw) {
      if (!hasOwn.call(raw, key)) continue;
      var value = raw[key];
      var text = isBytes(value) ? Array.prototype.join.call(value, ", ") : String(value);
      out[key] = text;
      var lower = String(key).toLowerCase();
      if (!hasOwn.call(out, lower)) out[lower] = text;
    }
    return out;
  }

  function request(method, url, body, options) {
    options = options || {};
    var payload = {
      url: String(url),
      method: String(method || "GET").toUpperCase(),
      headers: options.headers || {},
      timeoutMs: Number(options.timeout) > 0 ? Number(options.timeout) : 20000,
      anyStatus: true,
      followRedirects: options.followRedirects !== false,
      limit: Number(options.limit) > 0 ? Number(options.limit) : 16 * 1024 * 1024,
      binary: !!options.binary
    };
    if (body !== undefined && body !== null) payload.body = body;
    if (options.ticket) payload.ticket = options.ticket;
    var response = host.fetch(payload);
    var headers = normalizeHeaders(response.headers);
    var text = response.body;
    if (isBytes(text)) text = options.binary ? text : latin1FromBytes(text);
    return {
      status: response.status,
      body: text,
      headers: headers,
      url: response.url || String(url),
      ok: response.status >= 200 && response.status < 300
    };
  }

  function httpGet(url, options) { return syncResolve(request("GET", url, null, options)); }
  function httpPost(url, body, options) { return syncResolve(request("POST", url, body, options)); }

  function encodeForm(values) {
    var parts = [];
    for (var key in values) {
      if (!hasOwn.call(values, key)) continue;
      var value = values[key];
      if (value === undefined || value === null) continue;
      parts.push(encodeURIComponent(key) + "=" + encodeURIComponent(String(value)));
    }
    return parts.join("&");
  }

  function resolveUrl(base, ref) {
    if (!ref) return base;
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(ref)) return ref;
    try { return host.resolveUrl(String(base || ""), String(ref)); } catch (e) {}
    if (ref.indexOf("//") === 0) return "https:" + ref;
    if (ref.charAt(0) === "/") {
      var m = /^https?:\/\/[^/]+/.exec(String(base || ""));
      return m ? m[0] + ref : ref;
    }
    var cut = String(base || "").replace(/[#?].*$/, "");
    cut = cut.replace(/[^/]*$/, "");
    return cut + ref;
  }

  function syncCatch(value, fn) {
    if (value && value.__sync) return value["catch"](fn);
    return value;
  }

  function syncThen(value, fn, onError) {
    if (value && value.__sync) return value.then(fn, onError);
    return typeof fn === "function" ? fn(value) : value;
  }

  function syncCall(target, key) {
    var args = Array.prototype.slice.call(arguments, 2);
    var name = String(key);
    if (target == null) throw new TypeError("对象为空，无法调用 " + name);
    if (name === "catch") {
      if (typeof target["catch"] === "function") return target["catch"].apply(target, args);
      return target;
    }
    if (name === "then") {
      if (typeof target["then"] === "function") return target.then.apply(target, args);
      return typeof args[0] === "function" ? args[0](target) : target;
    }
    if (name === "finally") {
      if (typeof target["finally"] === "function") return target["finally"].apply(target, args);
      return target;
    }
    var fn = target[name];
    if (typeof fn !== "function") throw new TypeError("不是函数: " + name);
    return fn.apply(target, args);
  }

  function syncFinally(value, fn) {
    if (value && value.__sync) return value["finally"](fn);
    try { if (typeof fn === "function") fn(); } catch (e) {}
    return value;
  }

  var kvName = "__idj_storage";

  function kvLoad() {
    try {
      var raw = host.loadState(kvName);
      return raw ? JSON.parse(raw) || {} : {};
    } catch (e) {
      return {};
    }
  }

  function kvSave(store) {
    try { host.saveState(kvName, JSON.stringify(store)); } catch (e) {}
  }

  function storageGet(key) {
    var store = kvLoad();
    var value = store[String(key)];
    return value === undefined ? "" : value;
  }

  function storageSet(key, value) {
    var store = kvLoad();
    store[String(key)] = value == null ? "" : String(value);
    kvSave(store);
  }

  function storageRemove(key) {
    var store = kvLoad();
    delete store[String(key)];
    kvSave(store);
  }

  function aes(options) {
    options = options || {};
    var op = String(options.op || "decrypt").toLowerCase();
    var mode = String(options.mode || "cbc").toLowerCase();
    if (mode !== "cbc" && mode !== "ecb") throw new Error("不支持的 AES 模式 " + mode);
    var key = toBytes(options.key, options.keyEncoding || "utf8");
    var iv = toBytes(options.iv || zeroIv(16), options.ivEncoding || options.keyEncoding || "utf8");
    if (iv.length !== 16) iv = zeroIv(16);
    if (key.length !== 16 && key.length !== 24 && key.length !== 32) throw new Error("AES 密钥长度不对");
    var data = toBytes(options.data, options.in || "utf8");
    var padded = String(options.padding || "pkcs7").toLowerCase() !== "none";
    var result;
    if (op === "encrypt") {
      var plain = padded ? pkcs7Pad(data, 16) : data;
      if (plain.length % 16 !== 0) plain = pkcs7Pad(plain, 16);
      result = host.aesCbcEncrypt(key, iv, plain);
    } else {
      if (data.length % 16 !== 0) throw new Error("AES 密文长度不是 16 的倍数");
      result = host.aesCbcDecrypt(key, iv, data);
      if (padded) result = pkcs7Unpad(new Uint8Array(result));
    }
    return fromBytes(result, options.out || "utf8");
  }

  function digest(name, data, options) {
    options = options || {};
    var bytes = toBytes(data, options.in || "utf8");
    var alg = String(name || "sha256").toLowerCase();
    var out;
    if (alg === "md5") out = host.md5(bytes);
    else if (alg === "sha1" || alg === "sha-1") out = sha1Bytes(bytes);
    else if (alg === "sha256" || alg === "sha-256") out = host.sha256(bytes);
    else if (alg === "sha512" || alg === "sha-512") out = host.sha512(bytes);
    else throw new Error("不支持的摘要算法 " + name);
    return fromBytes(out, options.out || "hex");
  }

  function hmac(alg, key, data, options) {
    options = options || {};
    var name = String(alg || "sha256").toLowerCase();
    var keyBytes = toBytes(key, options.keyEncoding || "utf8");
    var dataBytes = toBytes(data, options.in || "utf8");
    var out;
    if (name === "sha256" || name === "sha-256") out = hmacBytes(host.sha256, 64, keyBytes, dataBytes);
    else if (name === "sha1" || name === "sha-1") out = hmacBytes(sha1Bytes, 64, keyBytes, dataBytes);
    else if (name === "md5") out = hmacBytes(host.md5, 64, keyBytes, dataBytes);
    else if (name === "sha512" || name === "sha-512") out = hmacBytes(host.sha512, 128, keyBytes, dataBytes);
    else throw new Error("不支持的 HMAC 算法 " + alg);
    return fromBytes(out, options.out || "hex");
  }

  function convert(text, from, to) {
    return fromBytes(toBytes(text, from), to);
  }

  function gunzip(text) {
    var raw;
    if (typeof text === "string" && /^[A-Za-z0-9+/=\s_-]+$/.test(text.slice(0, 64)) && text.indexOf("\u0000") < 0) {
      raw = toBytes(text, "base64");
    } else {
      raw = toBytes(text, "latin1");
    }
    return host.utf8Decode(host.gunzip(raw));
  }

  function randomHex(size) {
    return host.hexEncode(host.randomBytes(Math.max(1, Number(size) || 16)));
  }

  function makeError(code, message) {
    var error = new Error(String(message || code || "模块错误"));
    error.code = code;
    return error;
  }

  var idjHost = {
    http: {
      get: httpGet,
      post: httpPost,
      request: function (options) {
        options = options || {};
        return syncResolve(request(options.method || "GET", options.url, options.body, options));
      }
    },
    url: { resolve: resolveUrl, encodeForm: encodeForm },
    storage: { get: storageGet, set: storageSet, remove: storageRemove },
    codec: {
      base64Decode: function (text, options) { return fromBytes(toBytes(text, "base64"), (options && options.to) || "utf8"); },
      base64Encode: function (text, options) { return fromBytes(toBytes(text, (options && options.from) || "utf8"), "base64"); },
      convert: convert,
      gunzip: gunzip
    },
    crypto: {
      aes: aes,
      md5: function (data, options) { return digest("md5", data, options); },
      sha1: function (data, options) { return digest("sha1", data, options); },
      sha256: function (data, options) { return digest("sha256", data, options); },
      sha512: function (data, options) { return digest("sha512", data, options); },
      hmac: hmac,
      randomHex: randomHex
    },
    log: function () {
      try { host.log(Array.prototype.slice.call(arguments).join(" ")); } catch (e) {}
    },
    error: makeError,
    sleep: function (ms) {
      try { host.sleep(Math.min(Number(ms) || 0, 3000)); } catch (e) {}
    }
  };


  // ---------- 迷你 DOM（对齐 IDJ 的 host.doc.parse） ----------
  function domText(raw) {
    var out = raw.text ? String(raw.text) : "";
    var kids = raw.children || [];
    for (var i = 0; i < kids.length; i++) {
      var kid = kids[i];
      if (!kid) continue;
      if (!kid.tag || kid.tag.charAt(0) === "#") out += kid.text ? String(kid.text) : "";
      else out += domText(kid);
    }
    return out;
  }

  function escapeHtml(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function domOuter(raw) {
    if (!raw || !raw.tag || raw.tag.charAt(0) === "#") return raw && raw.text ? escapeHtml(raw.text) : "";
    var attrs = raw.attrs || {};
    var head = "<" + raw.tag;
    for (var key in attrs) {
      if (!hasOwn.call(attrs, key)) continue;
      head += " " + key + "=\"" + escapeHtml(attrs[key]) + "\"";
    }
    return head + ">" + domInner(raw) + "</" + raw.tag + ">";
  }

  function domInner(raw) {
    var out = raw.text ? escapeHtml(raw.text) : "";
    var kids = (raw && raw.children) || [];
    for (var i = 0; i < kids.length; i++) out += domOuter(kids[i]);
    return out;
  }

  function domMatch(raw, selector) {
    if (!raw || !raw.tag || raw.tag.charAt(0) === "#") return false;
    var text = String(selector || "").trim();
    if (!text) return false;
    var tagMatch = text.match(/^[a-zA-Z][\w-]*|^\*/);
    if (tagMatch) {
      if (tagMatch[0] !== "*" && String(raw.tag).toLowerCase() !== tagMatch[0].toLowerCase()) return false;
      text = text.slice(tagMatch[0].length);
    } else if (text.charAt(0) !== "." && text.charAt(0) !== "#" && text.charAt(0) !== "[") {
      return false;
    }
    var attrs = raw.attrs || {};
    var re = /([.#])([\w-]+)|\[([\w:-]+)(?:([~|^$*]?=)\s*["']?([^\]"']*)["']?)?\]/g;
    var m;
    while ((m = re.exec(text))) {
      if (m[1] === ".") {
        var classes = " " + String(attrs["class"] || "") + " ";
        if (classes.indexOf(" " + m[2] + " ") < 0) return false;
      } else if (m[1] === "#") {
        if (String(attrs["id"] || "") !== m[2]) return false;
      } else {
        var value = attrs[m[3]];
        if (value === undefined || value === null) return false;
        if (m[5] !== undefined && String(value) !== m[5]) return false;
      }
    }
    return true;
  }

  function domDescendants(raw, out) {
    var kids = (raw && raw.children) || [];
    for (var i = 0; i < kids.length; i++) {
      var kid = kids[i];
      if (!kid || !kid.tag || kid.tag.charAt(0) === "#") continue;
      out.push(kid);
      domDescendants(kid, out);
    }
    return out;
  }

  function domSelect(root, selector) {
    var parts = String(selector || "").split(",");
    var results = [];
    var seen = [];
    for (var p = 0; p < parts.length; p++) {
      var chain = parts[p].trim().split(/\s+/);
      if (!chain.length || !chain[0]) continue;
      var current = [root];
      for (var c = 0; c < chain.length; c++) {
        var next = [];
        for (var i = 0; i < current.length; i++) {
          var pool = domDescendants(current[i], []);
          for (var j = 0; j < pool.length; j++) {
            if (domMatch(pool[j], chain[c]) && next.indexOf(pool[j]) < 0) next.push(pool[j]);
          }
        }
        current = next;
        if (!current.length) break;
      }
      for (var k = 0; k < current.length; k++) {
        if (results.indexOf(current[k]) < 0) results.push(current[k]);
      }
    }
    var nodes = [];
    for (var n = 0; n < results.length; n++) nodes.push(domNode(results[n]));
    return nodes;
  }

  var domCache = [];

  function domNode(raw) {
    for (var i = 0; i < domCache.length; i++) {
      if (domCache[i].raw === raw) return domCache[i].node;
    }
    var node = {
      raw: raw,
      tag: raw.tag,
      attrs: raw.attrs || {},
      length: 1,
      attr: function (name) {
        var value = (raw.attrs || {})[String(name)];
        return value === undefined || value === null ? "" : String(value);
      },
      getAttribute: function (name) { return node.attr(name); },
      text: function () { return domText(raw).replace(/\s+/g, " ").trim(); },
      html: function () { return domInner(raw); },
      outerHtml: function () { return domOuter(raw); },
      find: function (selector) { return domSelect(raw, selector); },
      select: function (selector) { return domSelect(raw, selector); },
      selectFirst: function (selector) {
        var list = domSelect(raw, selector);
        return list.length ? list[0] : null;
      },
      children: function () {
        var kids = [];
        var rawKids = raw.children || [];
        for (var i = 0; i < rawKids.length; i++) {
          if (rawKids[i] && rawKids[i].tag && rawKids[i].tag.charAt(0) !== "#") kids.push(domNode(rawKids[i]));
        }
        return kids;
      },
      each: function (fn) {
        fn(0, node);
        return node;
      }
    };
    domCache.push({ raw: raw, node: node });
    return node;
  }

  function domParse(html, base) {
    var tree;
    try {
      tree = host.parseHtml(String(html == null ? "" : html));
    } catch (e) {
      throw new Error("网页无法解析");
    }
    var root = tree && tree.children ? tree : { tag: "#document", attrs: {}, text: "", children: [tree] };
    var doc = domNode(root);
    doc.baseUrl = String(base || "");
    doc.select = function (selector) { return domSelect(root, selector); };
    doc.selectFirst = function (selector) {
      var list = domSelect(root, selector);
      return list.length ? list[0] : null;
    };
    doc.find = doc.select;
    doc.text = function () { return domText(root).replace(/\s+/g, " ").trim(); };
    doc.html = function () { return domInner(root); };
    return doc;
  }

  idjHost.doc = { parse: domParse };
  idjHost.html = { parse: domParse };

  idjHost.source = host.source;
  idjHost.dramaId = function (sourceId) { return host.dramaId(String(sourceId)); };
  idjHost.chapterId = function (sourceId, key) { return host.chapterId(String(sourceId), String(key)); };
  idjHost.prepareWebMedia = function (media, name) { return host.prepareWebMedia(media, name); };
  idjHost.finishMedia = function (media) { return host.finishMedia(media); };
  idjHost.cacheGet = function (key) { return host.cacheGet(String(key)); };
  idjHost.cacheSet = function (key, value, ttl) { return host.cacheSet(String(key), value, ttl || 0); };
  idjHost.loadState = function (name) { return host.loadState(String(name)); };
  idjHost.saveState = function (name, value) { return host.saveState(String(name), value); };

  return {
    host: idjHost,
    syncCall: syncCall,
    syncCatch: syncCatch,
    syncThen: syncThen,
    syncFinally: syncFinally,
    syncAwait: syncAwait,
    SyncPromise: SyncPromise,
    bytes: { toBytes: toBytes, fromBytes: fromBytes, latin1FromBytes: latin1FromBytes }
  };
})();

function __idjSetTimeout(fn) {
  var args = Array.prototype.slice.call(arguments, 2);
  if (typeof fn === "function") fn.apply(null, args);
  return 0;
}
function __idjNoop() { return 0; }

function __idjAtob(text) {
  var bytes = __idj.bytes.toBytes(String(text == null ? "" : text), "base64");
  return __idj.bytes.latin1FromBytes(bytes);
}

function __idjBtoa(text) {
  var bytes = __idj.bytes.toBytes(String(text == null ? "" : text), "latin1");
  return host.base64Encode(bytes);
}

(function (host, Promise, __syncAwait, __syncCall, __syncCatch, __syncThen, __syncFinally, setTimeout, clearTimeout, setInterval, clearInterval, atob, btoa) {
// 6789影视 — idj1 插件（由内置 py 蜘蛛 6789ysw 改写）
// 站点：https://www.6789ysw.com，纯 HTML 正则提取（与原 py 同一套规则），
// 无登录、无付费墙、无 Cookie 依赖（仅 UA+Referer，宿主不剥）。
// 分类与原 py 1:1 写死：电视剧(2)、电影(1)、综艺(3)、动漫(4)、短剧(5)。
// 详情页按 h3 线路名 + stui-content__playlist 分组，过滤网盘链接与 heji 合集项（照搬原 py）。
// 播放页依次现取：player_aaaa / var now / "url": / player_data / iframe 参数 base64 / 裸 m3u8|mp4 / source / url:'...'，
// 取不到再跟一层 iframe（与原 py 一致）。主列表在 play() 内预解析到子列表，少一跳。
// 本机出口慢：单请求超时 60 秒、失败重试 3 次（与原 py 一致）。
// 适配（待发版，版本号由发版时按 live tags 递增）：filters()（排序 time/hits/score＋地区＋类型＋年份，走 /show/ 结构，
//   优先即时抓列表页筛选导航、失败退回静态表，12 小时缓存）；详情 drama.cast/drama.actors
//   （主演栏站内搜寻连结，slug 即演员名，无独立演员页）；badges（卡片 pic-text 原样，
//   如“更新至10集”）；tags（面包屑子类型，如“日韩剧”）；集数纯数字（"01"→"1"）；
//   封面全竖图，manifest 申报 coverAspect portrait。搜寻页无排序/筛选，故 search 不接 filters。

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
const TIMEOUT = 60000;
const BASE = "https://www.6789ysw.com";
const CLASSES = [{
  id: "2",
  name: "电视剧"
}, {
  id: "1",
  name: "电影"
}, {
  id: "3",
  name: "综艺"
}, {
  id: "4",
  name: "动漫"
}, {
  id: "5",
  name: "短剧"
}];
const PAN_HOSTS = ["pan.quark.cn", "pan.baidu.com", "pan.xunlei.com", "aliyundrive", "alipan", "115.com", "cloud.189.cn", "pan.189.cn", "drive.uc.cn", "caiyun.139.com", "pan.wo.cn"];
function str(value) {
  if (value == null) return "";
  return String(value);
}
function intValue(value, fallback) {
  const number = parseInt(value, 10);
  return isFinite(number) ? number : fallback;
}
function clean(text) {
  let out = str(text).replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  out = out.replace(/<[^>]+>/g, "");
  out = out.replace(/\s+/g, " ");
  return out.trim();
}
function absUrl(url) {
  const u = str(url).trim();
  if (!u) return "";
  if (u.startsWith("//")) return "https:" + u;
  if (u.startsWith("/")) return BASE + u;
  return u;
}

function isSiteRootUrl(u) {
  // 只有 origin、無路徑的 URL（例如站方首頁）唔係一張圖：
  // 站方缺海報時 data-original="/"，經 absUrl 會變成呢種 URL。
  if (!u) return false;
  var t = String(u).replace(/\/+$/, "");
  return /^https?:\/\/[^\/]+$/.test(t);
}

// ---------- HTTP（与原 py _fetch 一致：3 次尝试、取最长正文、见 </html> 即返回） ----------

function fetchText(url, referer) {
  const headers = {
    "User-Agent": UA,
    "Referer": referer || BASE + "/",
    "Accept": "text/html,application/xhtml+xml,*/*"
  };
  let best = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const resp = __syncAwait(host.http.get(url, {
        headers: headers,
        timeout: TIMEOUT
      }));
      const text = resp.body || "";
      if (text.length > best.length) best = text;
      if (text.indexOf("</html>") >= 0) return text;
    } catch (error) {
      // 超时 / 网络错误：换连接重试
    }
  }
  return best;
}

// ---------- 卡片（与原 py _cards 一致） ----------

function parseCards(html) {
  const vods = [];
  if (!html) return vods;
  const seen = {};
  const liRe = /<li[^>]*>([^]*?)<\/li>/g;
  let block;
  while ((block = liRe.exec(html)) !== null) {
    const b = block[1];
    const m = /href="(\/vod\/\d+\.html)"/.exec(b);
    if (!m) continue;
    const vid = m[1].replace(/^\/+|\/+$/g, "");
    if (seen[vid]) continue;
    const tm = /title="([^"]+)"/.exec(b);
    if (!tm) continue;
    let pm = /data-original="([^"]+)"/.exec(b);
    if (!pm) pm = /<img[^>]+src="([^"]+)"/.exec(b);
    const rm = /pic-text[^>]*>([^<]+)</.exec(b);
    let pic = pm ? absUrl(pm[1]) : "";
    if (pic.indexOf("load.gif") >= 0 || pic.indexOf("placeholder") >= 0) pic = "";
    if (!pic) continue;
    // 站方缺海報（data-original="/"）時 pic 係站方首頁 URL：
    // 回空封面等 app 顯示預設 placeholder，唔好將首頁 HTML 當圖片載。
    if (isSiteRootUrl(pic)) pic = "";
    seen[vid] = true;
    var remark = rm ? clean(rm[1]) : "";
    vods.push({
      id: vid,
      title: clean(tm[1]),
      cover: pic,
      remarks: remark,
      // pic-text 是站方每项的状态标记（更新至X集 / 全X集）：原样作 badges，
      // 详情/卡片都没有其它标记（无 HD/4K 之类），也不另造。
      badges: remark ? [remark] : [],
      duration: "",
      tags: []
    });
  }
  return vods;
}
function pagecount(html, cur) {
  let mx = cur;
  const re = /\/list\/\d+-(\d+)\.html/g;
  let m;
  while ((m = re.exec(html || "")) !== null) {
    const n = parseInt(m[1], 10);
    if (isFinite(n) && n > mx) mx = n;
  }
  return mx;
}
function showPagecount(html, cur) {
  // /show/ 分页链接形如 /show/2--hits------485---.html（页码在 ---.html 前）
  let mx = cur;
  const re = /-(\d+)---\.html/g;
  let m;
  while ((m = re.exec(html || "")) !== null) {
    const n = parseInt(m[1], 10);
    if (isFinite(n) && n > mx) mx = n;
  }
  return mx;
}

// ---------- 筛选（站方 /show/ 结构，2026-12-11 实测） ----------
// /show/{tid}-{area}-{by}-{class}--------{page}---{year}.html（共 12 段，
// area=段1，by=段2（time/hits/score），class=段3，page=段8，year=段11）。
// 列表页 /list/{tid}-{page}.html 自带筛选导航（按时间/按人气/按评分、
// 地区、类型、年份），filters() 优先即时抓该导航、失败退回下表静态值。
// 排序默认（空）走 /list/，与改版前行为完全一致；任一筛选非空才走 /show/。
const SORT_OPTIONS = [{
  id: "",
  name: "全部"
}, {
  id: "time",
  name: "按时间"
}, {
  id: "hits",
  name: "按人气"
}, {
  id: "score",
  name: "按评分"
}];
const FILTERS_STATIC = {
  "2": {
    area: ["大陆", "韩国", "香港", "台湾", "日本", "美国", "泰国", "英国", "新加坡", "其他"],
    cls: ["剧情", "古装", "武侠", "爱情", "喜剧", "家庭", "犯罪", "动作", "奇幻", "历史", "战争", "经典", "乡村", "情景", "商战", "网剧", "其他"],
    years: ["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019", "2018", "2017", "2016", "2015", "2014", "2013", "2012", "2011", "2010"]
  },
  "1": {
    area: ["大陆", "香港", "台湾", "美国", "法国", "英国", "日本", "韩国", "德国", "泰国", "印度", "意大利", "西班牙", "加拿大", "其他"],
    cls: ["喜剧", "爱情", "恐怖", "动作", "科幻", "剧情", "战争", "警匪", "犯罪", "动画", "奇幻", "武侠", "冒险", "枪战", "悬疑", "惊悚", "经典", "青春", "文艺", "情色", "古装", "历史", "运动", "农村", "儿童", "同性"],
    years: ["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019", "2018", "2017", "2016", "2015", "2014", "2013", "2012", "2011", "2010"]
  },
  "3": {
    area: ["大陆", "香港", "台湾", "韩国", "日本", "美国"],
    cls: ["真人秀", "音乐", "爱情", "家庭", "悬疑", "喜剧", "旅游", "访谈", "情感"],
    years: ["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019", "2018", "2017", "2016", "2015", "2014", "2013", "2012", "2011", "2010", "2009", "2008"]
  },
  "4": {
    area: ["大陆", "日本", "韩国", "美国", "其他"],
    cls: ["剧情", "奇幻", "冒险", "爱情", "同性", "肉番", "动作", "古装", "悬疑", "惊悚", "犯罪", "未知"],
    years: ["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019", "2018", "2017", "2016", "2015", "2014", "2013", "2012", "2011", "2010", "2009", "2008"]
  },
  "5": {
    area: ["大陆"],
    cls: ["剧情", "喜剧", "爱情", "穿越"],
    years: ["2026", "2025", "2024", "2023", "2022", "2021", "2020"]
  }
};
function staticFilterGroups(tid) {
  const t = FILTERS_STATIC[tid] || FILTERS_STATIC["2"];
  function opts(list) {
    const out = [{ id: "", name: "全部" }];
    for (let i = 0; i < list.length; i++) out.push({ id: list[i], name: list[i] });
    return out;
  }
  return [{
    id: "sort",
    name: "排序",
    options: SORT_OPTIONS.slice()
  }, {
    id: "area",
    name: "地区",
    options: opts(t.area)
  }, {
    id: "class",
    name: "类型",
    options: opts(t.cls)
  }, {
    id: "year",
    name: "年份",
    options: opts(t.years)
  }];
}
function scrapeFilterGroups(tid) {
  const html = fetchText(BASE + "/list/" + tid + "-1.html");
  const area = [], cls = [], years = [];
  const seenA = {}, seenC = {}, seenY = {};
  const re = /<a[^>]+href="\/show\/\d+-([^"]*)"[^>]*>([^<]*)<\/a>/g;
  let m;
  while ((m = re.exec(html || "")) !== null) {
    const segs = m[1].replace(/\.html$/, "").split("-");
    if (segs.length < 12) continue;
    let v = "";
    try { v = decodeURIComponent(segs[1] || ""); } catch (e) { v = segs[1] || ""; }
    if (v && !seenA[v]) { seenA[v] = true; area.push(v); }
    try { v = decodeURIComponent(segs[3] || ""); } catch (e) { v = segs[3] || ""; }
    if (v && !seenC[v]) { seenC[v] = true; cls.push(v); }
    v = segs[11] || "";
    if (v && !seenY[v]) { seenY[v] = true; years.push(v); }
  }
  if (!area.length || !cls.length || !years.length) return null;
  const t = { area: area, cls: cls, years: years };
  function opts(list) {
    const out = [{ id: "", name: "全部" }];
    for (let i = 0; i < list.length; i++) out.push({ id: list[i], name: list[i] });
    return out;
  }
  return [{
    id: "sort",
    name: "排序",
    options: SORT_OPTIONS.slice()
  }, {
    id: "area",
    name: "地区",
    options: opts(t.area)
  }, {
    id: "class",
    name: "类型",
    options: opts(t.cls)
  }, {
    id: "year",
    name: "年份",
    options: opts(t.years)
  }];
}
function filters(arg) {
  let tid = str(arg && (arg.id || arg.category));
  if (!FILTERS_STATIC[tid]) tid = "2";
  try {
    const cached = host.cacheGet("filters-" + tid);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.length) return parsed;
    }
  } catch (e) {}
  let groups = null;
  try { groups = scrapeFilterGroups(tid); } catch (e) { groups = null; }
  if (!groups || !groups.length) groups = staticFilterGroups(tid);
  try { host.cacheSet("filters-" + tid, JSON.stringify(groups), 12 * 3600 * 1000); } catch (e) {}
  return groups;
}
function showUrl(tid, area, by, cls, page, year) {
  const parts = [String(tid), area || "", by || "", cls || "", "", "", "", "", String(page || ""), "", "", year || ""];
  return BASE + "/show/" + parts.map(function (s) { return encodeURIComponent(s); }).join("-") + ".html";
}
function cleanFilterValue(v) {
  const s = str(v).trim();
  if (!s || s.indexOf("/") >= 0 || s.indexOf("\\") >= 0 || s.indexOf("|") >= 0) return "";
  return s;
}

// ---------- idj1 契约 ----------

function home() {
  let items = [];
  try {
    const html = __syncAwait(fetchText(BASE + "/"));
    items = parseCards(html).slice(0, 30);
  } catch (error) {
    items = [];
  }
  return {
    categories: CLASSES.map(c => ({
      id: c.id,
      name: c.name
    })),
    items: items,
    hasMore: items.length > 0
  };
}
function category(arg) {
  const page = Math.max(1, intValue(arg && arg.page, 1));
  const tid = str(arg && arg.id);
  const f = (arg && arg.filters) || {};
  let sort = cleanFilterValue(f.sort);
  if (sort !== "" && sort !== "time" && sort !== "hits" && sort !== "score") sort = "";
  const area = cleanFilterValue(f.area);
  const cls = cleanFilterValue(f.class);
  const year = cleanFilterValue(f.year);
  const useShow = !!(sort || area || cls || year);
  let vods = [];
  let total = page;
  try {
    const url = useShow ? showUrl(tid, area, sort, cls, page, year) : BASE + "/list/" + tid + "-" + page + ".html";
    const html = __syncAwait(fetchText(url));
    vods = parseCards(html);
    total = useShow ? showPagecount(html, page) : pagecount(html, page);
  } catch (error) {
    vods = [];
    total = page;
  }
  return {
    items: vods,
    hasMore: page < total,
    page: page,
    pagecount: total
  };
}
function search(arg) {
  const page = Math.max(1, intValue(arg && arg.page, 1));
  const keyword = str(arg && arg.keyword).trim();
  if (!keyword) return {
    items: [],
    hasMore: false
  };
  let vods = [];
  try {
    const url = BASE + "/search/-------------.html?wd=" + encodeURIComponent(keyword);
    const html = __syncAwait(fetchText(url));
    vods = parseCards(html);
  } catch (error) {
    vods = [];
  }
  return {
    items: vods,
    hasMore: false,
    page: page
  };
}
function detail(arg) {
  const rawId = str(arg && arg.id);
  const vid = rawId.replace(/^\/+|\/+$/g, "");
  if (!vid) throw new Error("无效的影片 ID");
  const url = BASE + "/" + vid;
  const html = __syncAwait(fetchText(url));
  if (!html) return {
    id: vid,
    title: vid,
    cover: "",
    desc: "",
    tags: [],
    lines: []
  };
  const tm = /<h1[^>]*>([^]*?)<\/h1>/.exec(html);
  let title = vid;
  if (tm) {
    const inner = tm[1].replace(/<span[^>]*>[^]*?<\/span>/g, "");
    title = clean(inner) || vid;
  }
  let pm = /property="og:image" content="([^"]+)"/.exec(html);
  if (!pm) pm = /data-original="([^"]+)"/.exec(html);
  let pic = pm ? absUrl(pm[1]) : "";
  if (isSiteRootUrl(pic)) pic = ""; // 站方缺海報：回空封面等 app 顯示預設 placeholder
  let desc = "";
  let dm = /\u5267\u60C5\u7B80\u4ECB<\/h3>[^]{0,400}?<p[^>]*>([^<]{2,})<\/p>/.exec(html);
  if (!dm) dm = /剧情简介[：:\s]*([^<]{10,})/.exec(html);
  if (!dm) dm = /class="[^"]*detail-content[^"]*"[^>]*>([^]*?)<\//.exec(html);
  if (!dm) dm = /\u5267\u60C5\u7B80\u4ECB[：:]\s*([^]*?)<\//.exec(html);
  if (dm) desc = clean(dm[1]);
  let info = "";
  const im = /class="[^"]*(?:stui|myui)-content__detail[^"]*"[^>]*>([^]*?)<\/div>\s*<\/div>/.exec(html);
  if (im) info = clean(im[1]);
  if (!info) {
    let flat = html.replace(/<script[^]*?<\/script>/g, "");
    flat = flat.replace(/<style[^]*?<\/style>/g, "");
    flat = flat.replace(/<head[^]*?<\/head>/g, "");
    info = clean(flat);
  }
  let actor = "";
  const am = /主演[：:]\s*([^导年地类状集]+)/.exec(info);
  if (am) actor = am[1].trim();
  let director = "";
  const dm2 = /导演[：:]\s*([^\s]{1,30})/.exec(info);
  if (dm2) director = dm2[1].trim();
  let year = "";
  let ym = /年份[：:]\s*(19\d{2}|20\d{2})/.exec(info);
  if (!ym) ym = /(19\d{2}|20\d{2})/.exec(info);
  if (ym) year = ym[1];
  let area = "";
  const arm = /地区[：:]\s*([^年主导类型状更\s/]{1,12})/.exec(info);
  if (arm) area = arm[1].trim();

  // 演员：主演栏的 <a href="/search/-{名}------------.html"> 是站内演员搜寻连结，
  // 无独立演员页，故 slug 即演员名本身（与 MissAV 的 addCast 同一去重规则：
  // slug 优先再按名，取首个，上限 30；drama.actors 亦一并填）。
  const cast = [];
  const castBySlug = {};
  const castByName = {};
  function addCast(name, slug) {
    if (!name) return;
    const sg = str(slug).trim();
    const skey = sg !== "" ? sg.toLowerCase() : "";
    const nkey = str(name).replace(/\s+/g, "").toLowerCase();
    if ((skey !== "" && castBySlug[skey]) || (nkey !== "" && castByName[nkey])) return;
    if (cast.length >= 30) return;
    const member = { name: name, actor: sg };
    cast.push(member);
    if (skey !== "") castBySlug[skey] = member;
    if (nkey !== "") castByName[nkey] = member;
  }
  const actorBlock = /主演[：:]<\/span>([\s\S]*?)<\/p>/.exec(html);
  if (actorBlock) {
    const linkRe = /<a[^>]+href="\/search\/-([^"]*?)-+\.html"[^>]*>([^<]+)<\/a>/g;
    let lm;
    while ((lm = linkRe.exec(actorBlock[1])) !== null) {
      const nm = clean(lm[2]);
      if (!nm) continue;
      let sg = nm;
      try { sg = decodeURIComponent(lm[1]) || nm; } catch (e) { sg = nm; }
      addCast(nm, sg);
    }
  }
  if (!cast.length && actor) {
    // 无连结时退回纯文字主演栏（以顿号/逗号/空格/斜杠分隔）
    actor.split(/[、，,／\/\s]+/).forEach(function (nm) {
      const n = nm.trim();
      if (n) addCast(n, n);
    });
  }
  const actors = cast.map(function (c) { return c.name; });
  // tags：面包屑“当前位置”的本站子类型（如“日韩剧”），是该片在站内的真实分类；
  // 详情 info 栏“类型：未知”无可用类型，故只取面包屑这一项，无则空。
  const tags = [];
  const crumb = /当前位置[\s\S]*?<a href="\/show\/\d+-*\.html">([^<]+)<\/a>/.exec(html);
  if (crumb) {
    const t = clean(crumb[1]);
    if (t && t !== "首页") tags.push(t);
  }

  // 线路：h3 线路名 + playlist ul 配对；无配对时退回裸 ul（与原 py 一致）
  const pairs = [];
  const pairRe = /<h3 class="title">([^]*?)<\/h3>[^]*?<ul class="stui-content__playlist[^"]*"[^>]*>([^]*?)<\/ul>/g;
  let pr;
  while ((pr = pairRe.exec(html)) !== null) pairs.push([pr[1], pr[2]]);
  if (!pairs.length) {
    const ulRe = /<ul class="stui-content__playlist[^"]*"[^>]*>([^]*?)<\/ul>/g;
    let ur;
    while ((ur = ulRe.exec(html)) !== null) pairs.push(["", ur[1]]);
  }
  const lines = [];
  pairs.forEach((pair, idx) => {
    const lname = pair[0];
    const blockHtml = pair[1];
    const episodes = [];
    const seen = {};
    const aRe = /href="([^"]+)"[^>]*>([^<]+)<\/a>/g;
    let em;
    while ((em = aRe.exec(blockHtml)) !== null) {
      const href = em[1].trim();
      if (PAN_HOSTS.some(d => href.indexOf(d) >= 0)) continue;
      if (!href || href.startsWith("javascript") || seen[href] || href.indexOf("heji") >= 0) continue;
      seen[href] = true;
      const nm = clean(em[2]);
      if (!nm) continue;
      episodes.push({
        id: absUrl(href),
        name: nm
      });
    }
    if (!episodes.length) return;
    const nm = clean(lname);
    lines.push({
      name: nm || "线路" + (idx + 1),
      episodes: episodes
    });
  });
  if (!lines.length) {
    lines.push({
      name: "线路1",
      episodes: [{
        id: url,
        name: "正片"
      }]
    });
  }
  return {
    id: vid,
    title: title,
    cover: pic,
    desc: desc,
    year: year,
    area: area,
    remarks: "",
    actor: actor,
    actors: actors,
    cast: cast,
    director: director,
    tags: tags,
    lines: lines
  };
}

// ---------- 播放提取（与原 py _extract_stream 一致） ----------

function b64UrlDecode(v) {
  try {
    return host.codec.base64Decode(v, {
      to: "utf8"
    });
  } catch (error) {
    return "";
  }
}
function extractStream(html) {
  if (!html) return "";
  let m = /var player_aaaa\s*=\s*(\{[^]*?\})/.exec(html);
  if (m) {
    try {
      const data = JSON.parse(m[1]);
      const u = data.url || "";
      if (u.indexOf(".m3u8") >= 0 || u.indexOf(".mp4") >= 0) return u;
    } catch (error) {}
  }
  m = /var\s+now\s*=\s*"([^"]+)"/.exec(html);
  if (m && m[1].startsWith("http")) return m[1];
  const urlRe = /"url"\s*:\s*"([^"]+)"/g;
  let cand;
  while ((cand = urlRe.exec(html)) !== null) {
    const u = cand[1].replace(/\\\//g, "/");
    if (u.indexOf(".m3u8") >= 0 || u.indexOf(".mp4") >= 0) return u;
  }
  m = /player_data\s*=\s*(\{[^]*?\})/.exec(html);
  if (m) {
    try {
      const data = JSON.parse(m[1]);
      const u = data.url || "";
      if (u.indexOf(".m3u8") >= 0 || u.indexOf(".mp4") >= 0) return u;
    } catch (error) {}
  }
  const ifRe = /<iframe[^>]+src="([^"]+)"/g;
  let ifr;
  while ((ifr = ifRe.exec(html)) !== null) {
    const src = ifr[1];
    const qi = src.indexOf("?");
    if (qi < 0) continue;
    const parts = src.slice(qi + 1).split("&");
    for (let i = 0; i < parts.length; i++) {
      const eq = parts[i].indexOf("=");
      if (eq < 0) continue;
      const k = parts[i].slice(0, eq);
      const v = parts[i].slice(eq + 1);
      if (k === "url" || k === "u" || k === "play" || k === "src") {
        let dec = b64UrlDecode(v);
        if (!dec || !dec.startsWith("http")) {
          try {
            dec = b64UrlDecode(decodeURIComponent(v));
          } catch (error) {}
        }
        if (dec && dec.startsWith("http") && (dec.indexOf(".m3u8") >= 0 || dec.indexOf(".mp4") >= 0)) return dec;
      }
    }
  }
  const flat = html.replace(/\\\//g, "/").replace(/&amp;/g, "&");
  m = /(https?:\/\/[^\s"'<>]+\.m3u8[^\s"'<>]*)/.exec(flat);
  if (m) return m[1];
  m = /(https?:\/\/[^\s"'<>]+\.mp4[^\s"'<>]*)/.exec(flat);
  if (m) return m[1];
  m = /<source[^>]+src="([^"]+)"/.exec(html);
  if (m) return absUrl(m[1]);
  m = /url:\s*'([^']+)'/.exec(html);
  if (m && (m[1].indexOf(".m3u8") >= 0 || m[1].indexOf(".mp4") >= 0)) return m[1];
  return "";
}
function play(arg) {
  let raw = str(arg && arg.episodeId || arg && arg.id).trim();
  if (raw.indexOf("$") >= 0) raw = raw.split("$")[1] || raw;
  const page = raw.startsWith("http") ? raw : absUrl(raw);
  let url = "";
  if (raw.indexOf(".m3u8") >= 0 || raw.indexOf(".mp4") >= 0) {
    url = raw.startsWith("http") ? raw : page;
  } else {
    const html = __syncAwait(fetchText(page));
    url = extractStream(html);
    if (!url) {
      const im = /<iframe[^>]+src="([^"]+)"/.exec(html || "");
      if (im) {
        const src = absUrl(im[1]);
        try {
          const html2 = __syncAwait(fetchText(src, page));
          url = extractStream(html2);
        } catch (error) {
          url = "";
        }
      }
    }
  }
  if (!url) throw new Error("未找到可用的播放地址");
  const isHls = /\.m3u8($|\?)/i.test(url);
  if (isHls) {
    // 主列表先解析到第一条子列表再返回，播放器少跳一层；
    // 解析失败就原样返回主列表，不影响播放。
    try {
      const pl = __syncAwait(fetchText(url, page));
      if (pl && pl.indexOf("#EXT-X-STREAM-INF") >= 0) {
        const segLines = pl.split(/\r?\n/).map(s => s.trim()).filter(s => s && s.charAt(0) !== "#");
        if (segLines.length) url = host.url.resolve(url, segLines[0]);
      }
    } catch (error) {
      // 保留主列表
    }
  }
  return {
    streams: [{
      url: url,
      format: isHls ? "hls" : "video",
      headers: {
        "User-Agent": UA,
        "Referer": page
      },
      name: "6789影视"
    }],
    expiresAt: Date.now() + 3600 * 1000
  };
}
var __idjExports = {
  home: home,
  category: category,
  filters: filters,
  search: search,
  detail: detail,
  play: play
};
// ===== 适配层：IDJ 契约 -> 小果影视模块契约 =====
var __idjSourceName = "6789影视";

function __idjFn(name) {
  if (typeof __idjExports === "object" && __idjExports && typeof __idjExports[name] === "function") {
    return __idjExports[name];
  }
  if (typeof __idjModule === "object" && __idjModule && typeof __idjModule[name] === "function") {
    return __idjModule[name];
  }
  var table = {
    home: typeof home !== "undefined" ? home : null,
    category: typeof category !== "undefined" ? category : null,
    filters: typeof filters !== "undefined" ? filters : null,
    search: typeof search !== "undefined" ? search : null,
    detail: typeof detail !== "undefined" ? detail : null,
    play: typeof play !== "undefined" ? play : null
  };
  return typeof table[name] === "function" ? table[name] : null;
}

function __idjCall(name, arg, soft) {
  var fn = __idjFn(name);
  if (!fn) {
    if (soft) return null;
    throw new Error("模块缺少 " + name);
  }
  try {
    return __syncAwait(fn(arg));
  } catch (error) {
    if (soft) {
      try { host.log(__idjSourceName + " " + name + " 失败: " + (error && error.message)); } catch (e) {}
      return null;
    }
    throw error;
  }
}

var __idjCategoryCache = null;

function __idjNormalizeCategory(entry) {
  if (entry == null) return null;
  if (typeof entry === "string" || typeof entry === "number") {
    return { id: String(entry), name: String(entry) };
  }
  var id = entry.id != null ? entry.id : entry.value;
  var name = entry.name != null ? entry.name : entry.title;
  if (id == null && name == null) return null;
  id = String(id != null ? id : name);
  if (!id) return null;
  return { id: id, name: String(name != null ? name : id) };
}

function __idjCategories(force) {
  if (force) {
    __idjCategoryCache = null;
    try { host.cacheSet("idj-cats", null, 0); } catch (e) {}
  }
  if (__idjCategoryCache) return __idjCategoryCache;
  if (!force) {
    try {
      var cached = host.cacheGet("idj-cats");
      if (cached) {
        var parsed = JSON.parse(cached);
        if (parsed && parsed.length) {
          __idjCategoryCache = parsed;
          return parsed;
        }
      }
    } catch (e) {}
  }
  var home = __idjCall("home", {}, true);
  var list = (home && home.categories) || [];
  var out = [];
  var seen = {};
  for (var i = 0; i < list.length; i++) {
    var item = __idjNormalizeCategory(list[i]);
    if (!item || seen[item.id]) continue;
    seen[item.id] = true;
    out.push(item);
  }
  __idjCategoryCache = out;
  if (out.length) {
    try { host.cacheSet("idj-cats", JSON.stringify(out), 12 * 3600 * 1000); } catch (e) {}
  }
  return out;
}

function __idjDrama(item) {
  if (!item) return null;
  var sourceId = item.id != null ? item.id : item.url;
  if (sourceId == null || sourceId === "") return null;
  sourceId = String(sourceId);
  var title = item.title || item.name || item.remarks || item.remark || sourceId;
  var cover = item.cover || item.coverUrl || item.pic || item.image || "";
  var drama = {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: String(title),
    name: String(title),
    cover: String(cover),
    coverUrl: String(cover)
  };
  var intro = item.desc || item.intro || item.description || "";
  if (intro) {
    drama.intro = String(intro);
    drama.desc = String(intro);
  }
  var remark = item.remarks || item.remark || item.note || "";
  if (remark) drama.remark = String(remark);
  if (item.badges && item.badges.length) drama.badges = item.badges.slice();
  if (item.tags && item.tags.length) drama.tags = item.tags.slice();
  if (item.totalEpisode) drama.totalEpisode = Number(item.totalEpisode) || 1;
  if (item.episodeCount) drama.episodeCount = Number(item.episodeCount) || 1;
  return drama;
}

function __idjPage(result) {
  var items = [];
  var raw = (result && (result.items || result.list || result.videos)) || [];
  for (var i = 0; i < raw.length; i++) {
    var drama = __idjDrama(raw[i]);
    if (drama) items.push(drama);
  }
  return { items: items, hasMore: !!(result && result.hasMore) };
}

function __idjEpisodeKey(ep) {
  // 多线路去重用的键：纯数字与“第X集”归一为集号，集号后的多余文字（如“上/下”）保留以免误删不同分段；
  // 非数字名（正片/抢先版/日期期数）用原名作键。
  var raw = String((ep && (ep.name || ep.title || ep.episodeName)) || "").trim();
  var m = /^0*(\d+)$/.exec(raw);
  if (m) return "n" + m[1];
  m = /第\s*0*(\d+)\s*集/.exec(raw);
  if (m) {
    var rest = raw.replace(/第\s*0*\d+\s*集/, "").trim();
    return "n" + m[1] + (rest ? "#" + rest : "");
  }
  return "t" + raw;
}

function __idjEpisodeName(ep, index) {
  // 集数只显示纯数字：站方多为 "01"、"02"，电影为 "正片"/"抢先版"等非数字名原样保留。
  var raw = String((ep && (ep.name || ep.title || ep.episodeName)) || "").trim();
  var m = /^0*(\d+)$/.exec(raw);
  if (m) return m[1];
  m = /第\s*0*(\d+)\s*集/.exec(raw);
  if (m) return m[1];
  if (raw) return raw;
  return String(index + 1);
}

function __idjDetail(sourceId) {
  var raw = __idjCall("detail", { id: sourceId });
  if (!raw) throw new Error("详情为空");
  var title = String(raw.title || raw.name || sourceId);
  var cover = String(raw.cover || raw.coverUrl || raw.pic || "");
  var desc = String(raw.desc || raw.intro || raw.description || "");
  var chapters = [];
  var chapterByKey = {};
  var lines = raw.lines || raw.routes || [];
  var index = 0;
  for (var li = 0; li < lines.length; li++) {
    var line = lines[li] || {};
    var lineName = String(line.name || line.title || line.line || ("线路 " + (li + 1)));
    var episodes = line.episodes || line.videos || line.list || [];
    for (var ei = 0; ei < episodes.length; ei++) {
      var episode = episodes[ei] || {};
      var key = episode.id != null ? episode.id : episode.url;
      if (key == null || key === "") continue;
      var epKey = __idjEpisodeKey(episode);
      var existing = chapterByKey[epKey];
      if (existing) {
        // 同一集的多线路来源：记为备用播放地址，不再重复成一集
        var altUrl = String(key);
        if (existing._alts.indexOf(altUrl) < 0) existing._alts.push(altUrl);
        continue;
      }
      index += 1;
      var chapter = {
        id: host.chapterId(sourceId, String(index)),
        source: host.source,
        title: __idjEpisodeName(episode, ei),
        name: __idjEpisodeName(episode, ei),
        currentEpisode: index,
        episode: index,
        videoUrl: "",
        referer: String(raw.referer || raw.pageUrl || "")
      };
      chapter._alts = [];
      chapter._primary = String(key);
      chapter._line = lineName;
      chapterByKey[epKey] = chapter;
      chapters.push(chapter);
    }
  }
  // 生成 videoUrl（首选 + 备用线路地址）
  for (var ci2 = 0; ci2 < chapters.length; ci2++) {
    var ch2 = chapters[ci2];
    var vu = { e: ch2._primary, l: ch2._line };
    if (ch2._alts.length) vu.alts = ch2._alts.slice();
    ch2.videoUrl = JSON.stringify(vu);
    delete ch2._alts;
    delete ch2._primary;
    delete ch2._line;
  }
  if (!chapters.length) {
    var single = raw.playUrl || raw.videoUrl || raw.url || sourceId;
    chapters.push({
      id: host.chapterId(sourceId, "1"),
      source: host.source,
      title: "正片",
      name: "正片",
      currentEpisode: 1,
      episode: 1,
      videoUrl: JSON.stringify({ e: String(single), l: "" }),
      referer: String(raw.referer || raw.pageUrl || "")
    });
  }
  var drama = {
    id: host.dramaId(sourceId),
    source: host.source,
    sourceId: sourceId,
    title: title,
    name: title,
    cover: cover,
    coverUrl: cover,
    intro: desc,
    desc: desc,
    totalEpisode: chapters.length,
    episodeCount: chapters.length
  };
  if (raw.year) drama.year = String(raw.year);
  if (raw.area) drama.area = String(raw.area);
  if (raw.director) drama.director = String(raw.director);
  if (raw.actors && raw.actors.length) {
    drama.actors = raw.actors.slice();
    drama.actor = raw.actors.join(" / ");
  }
  if (raw.cast && raw.cast.length) drama.cast = raw.cast;
  if (raw.tags && raw.tags.length) drama.tags = raw.tags.slice();
  return { drama: drama, chapters: chapters };
}

function __idjHeader(headers, name) {
  if (!headers) return "";
  var lower = String(name).toLowerCase();
  for (var key in headers) {
    if (!Object.prototype.hasOwnProperty.call(headers, key)) continue;
    if (String(key).toLowerCase() === lower) {
      var value = headers[key];
      if (value == null) return "";
      if (typeof value === "object" && typeof value.length === "number" && typeof value !== "string") {
        return Array.prototype.join.call(value, ", ");
      }
      return String(value);
    }
  }
  return "";
}

// 单次短超时验证播放列表是否真的取得到（不重试：死链一般立即失败，
// 挂起的 host 只等 8 秒，避免逐条线路累积超时）。
function __idjVerifyPlaylist(url, referer) {
  try {
    var resp = __syncAwait(host.http.get(url, {
      headers: { "User-Agent": UA, "Referer": referer || BASE + "/", "Accept": "*/*" },
      timeout: 8000
    }));
    var body = resp && resp.body;
    if (typeof body !== "string") return false;
    return body.indexOf("#EXTM3U") >= 0;
  } catch (e) {
    return false;
  }
}

function __idjResolve(task) {
  var sourceId = "";
  if (task && task.dramaId) {
    sourceId = String(task.dramaId);
    var prefix = host.source + ":";
    if (sourceId.indexOf(prefix) === 0) sourceId = sourceId.slice(prefix.length);
  }
  if (!sourceId && task && task.drama && task.drama.sourceId) sourceId = String(task.drama.sourceId);
  var info = {};
  if (task && task.chapter && task.chapter.videoUrl) {
    var raw = String(task.chapter.videoUrl);
    try { info = JSON.parse(raw); } catch (e) { info = { e: raw, l: "" }; }
  }
  var episodeId = info.e != null ? info.e : sourceId;
  // 多线路同一集：逐条线路试播，只接受实测可取到播放列表的线路；
  // 全部验证失败时退回首选线路的旧行为（让播放器自己再试一次）。
  var candidates = [episodeId];
  if (info.alts && info.alts.length) {
    for (var ai = 0; ai < info.alts.length; ai++) {
      var alt = String(info.alts[ai] || "");
      if (alt && candidates.indexOf(alt) < 0) candidates.push(alt);
    }
  }
  var result = null;
  var firstResult = null;
  var lastError = null;
  for (var ci = 0; ci < candidates.length; ci++) {
    var cand = candidates[ci];
    var candResult = null;
    try {
      candResult = __idjCall("play", {
        id: sourceId,
        episodeId: cand,
        episode: cand,
        line: info.l || "",
        chapter: task && task.chapter
      });
    } catch (e) { lastError = e; continue; }
    var candStreams = (candResult && (candResult.streams || candResult.urls)) || [];
    if (candResult && (candResult.url || candResult.videoUrl)) candStreams = [{ url: candResult.url || candResult.videoUrl, format: candResult.format, headers: candResult.headers }];
    if (!candStreams.length) { lastError = new Error("没有取到播放地址"); continue; }
    if (!firstResult) firstResult = candResult;
    var candUrl = String(candStreams[0].url || candStreams[0].src || candStreams[0].playUrl || "");
    if (!/\.m3u8(\?|$)/i.test(candUrl)) { result = candResult; break; }
    if (__idjVerifyPlaylist(candUrl, cand)) { result = candResult; break; }
    // 验证失败：继续试下一条线路
  }
  if (!result) {
    if (firstResult) { result = firstResult; }
    else throw lastError || new Error("没有取到播放地址");
  }
  var streams = (result && (result.streams || result.urls)) || [];
  if ((!streams || !streams.length) && result && (result.url || result.videoUrl)) {
    streams = [{ url: result.url || result.videoUrl, format: result.format, headers: result.headers }];
  }
  if (!streams.length) throw new Error("没有取到播放地址");
  var stream = null;
  for (var i = 0; i < streams.length; i++) {
    var candidate = streams[i] || {};
    var url = candidate.url || candidate.src || candidate.playUrl || "";
    if (!url) continue;
    if (!stream) stream = candidate;
    if (String(candidate.format || "").toLowerCase() === "hls" || /\.m3u8(\?|$)/i.test(String(url))) {
      stream = candidate;
      break;
    }
  }
  if (!stream) throw new Error("没有取到播放地址");
  var address = String(stream.url || stream.src || stream.playUrl || "");
  if (!/^https?:\/\//i.test(address)) throw new Error("播放地址无效");
  var referer = __idjHeader(stream.headers, "referer") || String((task && task.chapter && task.chapter.referer) || "");
  var media = { url: address, referer: referer };
  var userAgent = __idjHeader(stream.headers, "user-agent");
  var origin = __idjHeader(stream.headers, "origin");
  var cookie = __idjHeader(stream.headers, "cookie");
  if (userAgent || origin || cookie || referer) {
    media.credentials = {};
    if (userAgent) media.credentials.userAgent = userAgent;
    if (origin) media.credentials.origin = origin;
    if (cookie) media.credentials.cookie = cookie;
    if (referer) media.credentials.referer = referer;
  }
  return host.prepareWebMedia(media, __idjSourceName);
}

module.exports = {
  validCategory: function (category) {
    if (category === undefined || category === null || category === "") return true;
    var list = __idjCategories(false);
    if (!list.length) return true;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === String(category)) return true;
    }
    return false;
  },

  categories: function (force) {
    var list = __idjCategories(!!force);
    if (!list.length) return [{ id: "", name: "全部" }];
    return list;
  },

  catalogPage: function (page, category, filters) {
    var type = category === undefined || category === null ? "" : String(category);
    if (!type) {
      var list = __idjCategories(false);
      type = list.length ? list[0].id : "";
    }
    var result = __idjCall("category", { id: type, category: type, page: Number(page) || 1, filters: filters || {} });
    return __idjPage(result);
  },

  filters: function (category) {
    var type = category === undefined || category === null ? "" : String(category);
    if (!type) {
      var list = __idjCategories(false);
      type = list.length ? list[0].id : "2";
    }
    var groups = __idjCall("filters", { id: type, category: type }, true);
    return Array.isArray(groups) ? groups : [];
  },

  search: function (page, query) {
    var keyword = String(query == null ? "" : query).trim();
    if (!keyword) return { items: [], hasMore: false };
    var result = __idjCall("search", { keyword: keyword, query: keyword, page: Number(page) || 1 });
    return __idjPage(result);
  },

  detail: function (sourceId) {
    return __idjDetail(String(sourceId || ""));
  },

  resolveMedia: function (task) {
    return __idjResolve(task);
  }
};

})(__idj.host, __idj.SyncPromise, __idj.syncAwait, __idj.syncCall, __idj.syncCatch, __idj.syncThen, __idj.syncFinally, __idjSetTimeout, __idjNoop, __idjNoop, __idjNoop, __idjAtob, __idjBtoa);
