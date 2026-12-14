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
// 咕咚影院 — idj1 插件（由内置 py 蜘蛛 anet88 改写）
// 站点：https://www.anet88.com，MacCMS 风格 HTML 站：
// 列表卡在 <li> 里（/anevod/<id>.html + title + data-original 封面），
// 详情页 myui-content__list 分集，播放页 player_aaaa / var now / iframe 提取流地址。
// 与原 py 同一套正则与过滤（网盘链接、heji、javascript 全部照搬剔除）。

const HOST = "https://www.anet88.com";
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const TIMEOUT = 60000;
// 播放清单验证超时：单条线路取不到清单就换线，不等满 60 秒。
const VERIFY_TIMEOUT = 10000;

// 与原 py 完全一致的 6 个分类
const CATS = [{
  id: "1",
  name: "电影"
}, {
  id: "2",
  name: "电视剧"
}, {
  id: "3",
  name: "综艺"
}, {
  id: "4",
  name: "动漫"
}, {
  id: "30",
  name: "短剧"
}, {
  id: "55",
  name: "预告"
}];
const PAN_HOSTS = ["pan.quark.cn", "pan.baidu.com", "pan.xunlei.com", "aliyundrive", "alipan", "115.com", "cloud.189.cn", "pan.189.cn", "drive.uc.cn", "caiyun.139.com", "pan.wo.cn"];
function str(v) {
  return v == null ? "" : String(v);
}
function intValue(v, fb) {
  const n = parseInt(v, 10);
  return isFinite(n) ? n : fb;
}
function absUrl(url) {
  let u = str(url).trim();
  if (!u) return "";
  if (u.indexOf("//") === 0) u = "https:" + u;else if (u.charAt(0) === "/") u = HOST + u;
  return u;
}
function clean(text) {
  let t = str(text).replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  t = t.replace(/<[^>]+>/g, "");
  t = t.replace(/\s+/g, " ");
  return t.trim();
}

// 原 py _fetch：3 次重试，取到含 </html> 的完整页即返回，否则返回最长的一次
function fetchHtml(url, referer) {
  let best = "";
  let lastErr = null;
  for (let i = 0; i < 3; i++) {
    try {
      const resp = __syncAwait(host.http.get(url, {
        headers: {
          "User-Agent": UA,
          "Referer": referer || HOST + "/",
          "Accept": "text/html,application/xhtml+xml,*/*"
        },
        timeout: TIMEOUT
      }));
      const text = str(resp.body);
      if (text.length > best.length) best = text;
      if (text.indexOf("</html>") >= 0) return text;
      if (resp.status !== 200) lastErr = new Error("HTTP " + resp.status);
    } catch (e) {
      lastErr = e;
    }
  }
  if (best) return best;
  if (lastErr) throw lastErr;
  return best;
}

// 卡片徽标/标签：pic-text（清晰度/完结）+ pic-tag（评分）+ 主演 <p>
function cardBadges(block, remarks) {
  var badges = [];
  var r = remarks || "";
  var q = "";
  if (/4K|2160/i.test(r)) q = "4K";
  else if (/HD|高清/i.test(r)) q = "HD";
  if (q) badges.push(q);
  if (/完结|已完结/.test(r)) badges.push("完结");
  var sm = /pic-tag[^>]*>(\d+(?:\.\d+)?)\s*分</.exec(block);
  if (sm) badges.push(sm[1] + "分");
  return badges;
}
function cardTags(block) {
  var tags = [];
  // 链接形式：<p>主演：</span><a>名</a>&nbsp;<a>名</a>…（搜索页卡片）
  var pm = /主演[：:]([\s\S]{0,1200}?)<\/p>/i.exec(block);
  if (pm) {
    var linkRe = /<a[^>]*>([^<]+)<\/a>/g, lm;
    while ((lm = linkRe.exec(pm[1])) !== null && tags.length < 4) {
      var n = lm[1].trim().replace(/\.+$/, "");
      if (n && n !== "内详" && n !== "未知" && n !== "暂无" && tags.indexOf(n) < 0) tags.push(n);
    }
    if (tags.length) return tags;
  }
  // 纯文本形式：主演：姜武,石兆琪,…（列表页卡片）
  var am = /主演[：:]\s*([^<]+)/.exec(block);
  if (am) {
    // 只按 , ， 、 / 切分：外文名含空格（Christopher Mulvin），按空白切会拆散人名
    var parts = am[1].split(/[,，、\/]+/);
    for (var i = 0; i < parts.length && tags.length < 4; i++) {
      var t = parts[i].trim().replace(/\.+$/, "");
      if (t && t !== "内详" && t !== "未知" && t !== "暂无" && tags.indexOf(t) < 0) tags.push(t);
    }
    return tags;
  }
  var ym = />(\d{4})\/([^\/<]+)\/([^<]+)</.exec(block);
  if (ym) tags.push(ym[1], ym[2].trim(), ym[3].trim());
  return tags;
}

// 集数只显示数字：
// “第36集”→“36”；单集电影的画质词（HD/高清/正片…）→“正片”；
// 无法编号的（上/下、日期期数、命名分集）保留站方原文。
function epName(raw) {
  var t = clean(raw);
  var m = /第\s*(\d+)\s*[集话期]/i.exec(t);
  if (m) return m[1];
  if (/^\d+$/.test(t)) return t;
  // 画质/语言后缀组合（HD中字、HD国语…）先剥掉语言后缀再判断
  var base = t.replace(/(中字|国语|粤语|英语|日语|韩语|字幕|配音)$/i, "");
  if (/^(HD|高清|正片|预告|抢先|TC|TS|枪版|蓝光|4K|完结|全集)$/i.test(base)) return "正片";
  return t;
}

// 原 py _cards：<li> 块里 /anevod/\d+.html + title + data-original/img src + pic-text
function parseCards(html) {
  const vods = [];
  const seen = {};
  const liRe = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  let m;
  while ((m = liRe.exec(str(html))) !== null) {
    const block = m[1];
    const hm = /href="(\/anevod\/\d+\.html)"/.exec(block);
    if (!hm) continue;
    const vid = hm[1].replace(/^\/+|\/+$/g, "");
    if (seen[vid]) continue;
    const tm = /title="([^"]+)"/.exec(block);
    if (!tm) continue;
    let pm = /data-original="([^"]+)"/.exec(block);
    if (!pm) pm = /<img[^>]+src="([^"]+)"/.exec(block);
    const rm = /pic-text[^>]*>([^<]+)</.exec(block);
    let pic = pm ? absUrl(pm[1]) : "";
    if (pic.indexOf("load.gif") >= 0 || pic.indexOf("placeholder") >= 0) pic = "";
    if (!pic) continue;
    seen[vid] = true;
    var remark = rm ? clean(rm[1]) : "";
    vods.push({
      id: vid,
      title: clean(tm[1]),
      cover: pic,
      remarks: remark,
      tags: cardTags(block),
      badges: cardBadges(block, remark)
    });
  }
  return vods;
}
function categories() {
  return CATS.map(c => ({
    id: c.id,
    name: c.name
  }));
}
function home() {
  let items = [];
  try {
    const html = __syncAwait(fetchHtml(HOST + "/"));
    items = parseCards(html).slice(0, 30);
  } catch (e) {
    items = [];
  }
  return {
    categories: categories(),
    items: items,
    hasMore: items.length > 0
  };
}
function pagecount(html, cur) {
  const re = /\/anelist\/\d+-(\d+)\.html/g;
  let m,
    mx = 0;
  while ((m = re.exec(str(html))) !== null) {
    const n = parseInt(m[1], 10);
    if (isFinite(n) && n > mx) mx = n;
  }
  return mx ? Math.max(mx, cur) : cur;
}
// 筛选：站内筛选走 search.php?searchtype=5（anelist 页的筛选链接即指向它），
// 参数与站方一致：order（time/hit/commend）、jq（剧情）、area（地区）、
// year（年份）、yuyan（语言）、letter（字母）；类型用子分类 tid。
// 选项值全部取自站方 anelist/search.php 筛选行实测（2026-12-11）。
const FILTER_JQ = ["解密", "乡村", "都市", "少儿", "对话", "搞笑", "恐怖", "宫廷", "剧情", "言情", "家庭", "励志", "偶像", "时装", "年代", "悬疑", "古装", "热血", "同人", "耽美"];
const FILTER_AREA = ["大陆", "香港", "台湾", "日本", "韩国", "欧美", "泰国", "其他"];
const FILTER_YEARS = ["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019", "2018", "2017", "2016", "2015", "2014", "2013"];
const FILTER_LANG = ["国语", "粤语", "英语", "日语", "韩语", "泰语", "法语", "其他"];
const FILTER_LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "0-9"];
// 类型 = 子分类 tid（anelist 页「类型」行实测；预告 55 无类型行）
const FILTER_TYPES = {
  "1": [["动作片", "5"], ["爱情片", "6"], ["科幻片", "7"], ["恐怖片", "8"], ["战争片", "9"], ["喜剧片", "10"], ["纪录片", "11"], ["剧情片", "12"], ["悬疑片", "28"], ["犯罪片", "29"]],
  "2": [["国产剧", "13"], ["港剧", "14"], ["欧美剧", "15"], ["韩剧", "16"], ["台湾剧", "32"], ["日本剧", "33"], ["海外剧", "34"], ["泰剧", "42"], ["亚洲剧", "60"]],
  "3": [["国产综艺", "45"], ["日韩综艺", "46"], ["港台综艺", "47"], ["欧美综艺", "48"]],
  "4": [["国产动漫", "49"], ["日韩动漫", "50"], ["欧美动漫", "51"], ["动漫电影", "52"], ["港台动漫", "53"], ["海外动漫", "54"]],
  "30": [["有声动漫", "61"], ["女频恋爱", "62"], ["反转爽剧", "63"], ["脑洞悬疑", "64"], ["年代穿越", "65"], ["古装仙侠", "66"], ["现代都市", "67"], ["爽文短剧", "69"]]
};
function optList(values) {
  var out = [{ id: "", name: "全部" }];
  for (var i = 0; i < values.length; i++) out.push({ id: values[i], name: values[i] });
  return out;
}
function filters(category) {
  var cid = str(category && category.id != null ? category.id : category).trim();
  var groups = [
    { id: "sort", name: "排序", options: [{ id: "", name: "时间" }, { id: "hit", name: "人气" }, { id: "commend", name: "评分" }] }
  ];
  var subs = FILTER_TYPES[cid];
  if (subs) {
    var typeOpts = [{ id: "", name: "全部" }];
    for (var i = 0; i < subs.length; i++) typeOpts.push({ id: subs[i][1], name: subs[i][0] });
    groups.push({ id: "type", name: "类型", options: typeOpts });
  }
  groups.push(
    { id: "genre", name: "剧情", options: optList(FILTER_JQ) },
    { id: "area", name: "地区", options: optList(FILTER_AREA) },
    { id: "year", name: "年份", options: optList(FILTER_YEARS).concat([{ id: "more", name: "更早" }]) },
    { id: "lang", name: "语言", options: optList(FILTER_LANG) },
    { id: "letter", name: "字母", options: optList(FILTER_LETTERS) }
  );
  return groups;
}
function searchPageTotal(html, cur) {
  var h = str(html);
  var pi = h.indexOf("myui-page");
  var seg = pi >= 0 ? h.slice(pi, pi + 4000) : h;
  var m = />(\d+)\s*\/\s*(\d+)</.exec(seg);
  if (m) {
    var total = parseInt(m[2], 10);
    if (isFinite(total) && total > 0) return Math.max(total, cur);
  }
  return -1;
}
function category(arg) {
  const pg = Math.max(1, intValue(arg && arg.page, 1));
  const tid = str(arg && arg.id).trim();
  if (!tid) return {
    items: [],
    hasMore: false
  };
  const f = (arg && arg.filters) || {};
  const hasFilter = !!(str(f.sort) || str(f.type) || str(f.genre) || str(f.area) || str(f.year) || str(f.lang) || str(f.letter));
  let vods = [],
    hasMore = false;
  try {
    if (hasFilter) {
      const effTid = str(f.type).trim() || tid;
      var q = HOST + "/search.php?page=" + pg + "&searchtype=5&tid=" + encodeURIComponent(effTid) + "&order=" + encodeURIComponent(str(f.sort).trim() || "time");
      if (str(f.genre).trim()) q += "&jq=" + encodeURIComponent(str(f.genre).trim());
      if (str(f.area).trim()) q += "&area=" + encodeURIComponent(str(f.area).trim());
      if (str(f.year).trim()) q += "&year=" + encodeURIComponent(str(f.year).trim());
      if (str(f.lang).trim()) q += "&yuyan=" + encodeURIComponent(str(f.lang).trim());
      if (str(f.letter).trim()) q += "&letter=" + encodeURIComponent(str(f.letter).trim());
      const fhtml = __syncAwait(fetchHtml(q));
      vods = parseCards(fhtml);
      const total = searchPageTotal(fhtml, pg);
      hasMore = total > 0 ? pg < total : />下一页</.test(fhtml);
    } else {
      const url = HOST + "/anelist/" + tid + "-" + pg + ".html";
      const html = __syncAwait(fetchHtml(url));
      vods = parseCards(html);
      const total = pagecount(html, pg);
      hasMore = pg < total;
    }
  } catch (e) {
    vods = [];
    hasMore = false;
  }
  return {
    items: vods,
    hasMore: hasMore
  };
}

// 原 py _search_cards：<li class="active..."> + searchkey + data-original + pic-text
function parseSearchCards(html) {
  const vods = [];
  const seen = {};
  const liRe = /<li class="active[^>]*>([\s\S]*?)<\/li>/gi;
  let m;
  while ((m = liRe.exec(str(html))) !== null) {
    const block = m[1];
    const hm = /href="(\/anevod\/\d+\.html)"/.exec(block);
    if (!hm) continue;
    const vid = hm[1].replace(/^\/+|\/+$/g, "");
    if (seen[vid]) continue;
    const sm = /class="searchkey">([^<]+)</.exec(block);
    if (!sm) continue;
    const pm = /data-original="([^"]+)"/.exec(block);
    const rm = /pic-text[^>]*>([^<]+)</.exec(block);
    const pic = pm ? absUrl(pm[1]) : "";
    if (!pic) continue;
    seen[vid] = true;
    var sremark = rm ? clean(rm[1]) : "";
    vods.push({
      id: vid,
      title: clean(sm[1]),
      cover: pic,
      remarks: sremark,
      tags: cardTags(block),
      badges: cardBadges(block, sremark)
    });
  }
  return vods;
}
function search(arg) {
  const keyword = str(arg && arg.keyword).trim();
  if (!keyword) return {
    items: [],
    hasMore: false
  };
  let vods = [];
  try {
    const url = HOST + "/search.php?searchword=" + encodeURIComponent(keyword);
    const html = __syncAwait(fetchHtml(url));
    vods = parseSearchCards(html);
  } catch (e) {
    vods = [];
  }
  return {
    items: vods,
    hasMore: false
  };
}
function detail(arg) {
  let vid = str(arg && arg.id);
  if (vid.indexOf(",") >= 0) vid = vid.split(",")[0];
  vid = vid.replace(/^\/+|\/+$/g, "");
  const url = HOST + "/" + vid;
  const html = __syncAwait(fetchHtml(url));
  const tm = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  const title = tm ? clean(tm[1].replace(/<span[^>]*>[\s\S]*?<\/span>/g, "")) : vid;
  let pm = /property="og:image" content="([^"]+)"/.exec(html);
  if (!pm) pm = /data-original="([^"]+)"/.exec(html);
  const pic = pm ? absUrl(pm[1]) : "";
  let dm = /剧情简介<\/h3>.{0,400}?<p[^>]*>([^<]{10,})<\/p>/i.exec(html);
  if (!dm) dm = /剧情简介[：:\s]*([^<]{10,})/.exec(html);
  if (!dm) dm = /sketch content">([\s\S]*?)<\/span>/i.exec(html);
  if (!dm) dm = /剧情简介[：:]\s*([\s\S]*?)<\//i.exec(html);
  const desc = dm ? clean(dm[1]) : "";
  let info = "";
  const im = /class="[^"]*(?:stui|myui)-content__detail[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/i.exec(html);
  if (im) info = clean(im[1]);
  if (!info) {
    let flat = html.replace(/<script[\s\S]*?<\/script>/gi, "");
    flat = flat.replace(/<style[\s\S]*?<\/style>/gi, "");
    flat = flat.replace(/<head[\s\S]*?<\/head>/gi, "");
    info = clean(flat);
  }
  // 主演：优先取「主演：」段内的演员链接（/search.php?searchword=<名>），
  // 站内无演员专页，actor 沿用名字本身（同 MissAV 无 slug 时的 fallback）。
  // 去重 slug-first 再 name、保留首次出现、最多 30 个。
  var actorNames = [];
  var cast = [];
  var castSeen = {};
  function addCast(name) {
    var nm = clean(name);
    if (!nm || nm === "内详" || nm === "未知") return;
    var key = nm.replace(/\s+/g, "").toLowerCase();
    if (castSeen[key] || cast.length >= 30) return;
    castSeen[key] = true;
    actorNames.push(nm);
    cast.push({ name: nm, actor: nm });
  }
  var castBlock = /主演[：:]([\s\S]*?)<\/p>/i.exec(html);
  if (castBlock) {
    var linkRe = /<a[^>]*>([^<]+)<\/a>/g;
    var lm;
    while ((lm = linkRe.exec(castBlock[1])) !== null) addCast(lm[1]);
  }
  if (!actorNames.length) {
    const am = /主演[：:]\s*([^导年地类状集]+)/.exec(info);
    if (am) {
      var aparts = am[1].split(/[,，、\/\s]+/);
      for (var pi = 0; pi < aparts.length; pi++) addCast(aparts[pi]);
    }
  }
  let director = "";
  var dirBlock = /导演[：:]([\s\S]*?)<\/p>/i.exec(html);
  if (dirBlock) {
    var dm0 = /<a[^>]*>([^<]+)<\/a>/.exec(dirBlock[1]);
    if (dm0) director = clean(dm0[1]);
  }
  if (!director) {
    const dm2 = /导演[：:]\s*([^\s]{1,30})/.exec(info);
    if (dm2) director = dm2[1].trim();
  }
  let year = "";
  let ym = /年份[：:]\s*(19\d{2}|20\d{2})/.exec(info);
  if (!ym) ym = /(19\d{2}|20\d{2})/.exec(info);
  if (ym) year = ym[1];
  let area = "";
  const arm = /地区[：:]\s*([^年主导类型状更\s\/]{1,12})/.exec(info);
  if (arm) area = arm[1].trim();

  // 线路：<h3 class="title">名</h3> ... <ul ...myui-content__list...>分集</ul>
  const pairs = [];
  const pairRe = /<h3 class="title">([\s\S]*?)<\/h3>[\s\S]*?<ul[^>]*myui-content__list[^>]*>([\s\S]*?)<\/ul>/gi;
  let pmatch;
  while ((pmatch = pairRe.exec(html)) !== null) pairs.push([pmatch[1], pmatch[2]]);
  if (!pairs.length) {
    const ulRe = /<ul[^>]*myui-content__list[^>]*>([\s\S]*?)<\/ul>/gi;
    let um;
    while ((um = ulRe.exec(html)) !== null) pairs.push(["", um[1]]);
  }
  const lines = [];
  for (let idx = 0; idx < pairs.length; idx++) {
    const lname = pairs[idx][0],
      block = pairs[idx][1];
    const eps = [];
    const seen = {};
    const aRe = /href="([^"]+)"[^>]*>([^<]+)<\/a>/g;
    let am2;
    while ((am2 = aRe.exec(block)) !== null) {
      const href = am2[1].trim();
      let isPan = false;
      for (const d of PAN_HOSTS) if (href.indexOf(d) >= 0) {
        isPan = true;
        break;
      }
      if (isPan) continue;
      if (!href || href.indexOf("javascript") === 0 || seen[href] || href.indexOf("heji") >= 0) continue;
      seen[href] = true;
      const nm = clean(am2[2]);
      if (!nm) continue;
      eps.push({
        id: absUrl(href),
        name: epName(nm)
      });
    }
    if (!eps.length) continue;
    const nm = clean(lname);
    lines.push({
      name: nm ? nm : "线路" + (idx + 1),
      episodes: eps
    });
  }
  if (!lines.length) {
    lines.push({
      name: "线路1",
      episodes: [{
        id: url,
        name: "正片"
      }]
    });
  }
  const tags = [];
  if (year) tags.push(year);
  if (area) tags.push(area);
  for (var ti = 0; ti < actorNames.length && ti < 6; ti++) tags.push(actorNames[ti]);
  if (director) tags.push("导演：" + director);
  return {
    id: vid,
    title: title,
    cover: pic,
    desc: desc,
    tags: tags,
    actors: actorNames,
    cast: cast,
    remarks: "",
    lines: lines
  };
}

// 原 py _extract_stream 的完整移植
function extractStream(html) {
  if (!html) return "";
  let m = /var player_aaaa\s*=\s*(\{[\s\S]*?\})/.exec(html);
  if (m) {
    try {
      const data = JSON.parse(m[1]);
      const u = str(data.url || "");
      if (u.indexOf(".m3u8") >= 0 || u.indexOf(".mp4") >= 0) return u;
    } catch (e) {/* 继续往下找 */}
  }
  m = /var\s+now\s*=\s*"([^"]+)"/.exec(html);
  if (m && m[1].indexOf("http") === 0) return m[1];
  const urlRe = /"url"\s*:\s*"([^"]+)"/g;
  let cm;
  while ((cm = urlRe.exec(html)) !== null) {
    const cand = cm[1].replace(/\\\//g, "/");
    if (cand.indexOf(".m3u8") >= 0 || cand.indexOf(".mp4") >= 0) return cand;
  }
  m = /player_data\s*=\s*(\{[\s\S]*?\})/.exec(html);
  if (m) {
    try {
      const data = JSON.parse(m[1]);
      const u = str(data.url || "");
      if (u.indexOf(".m3u8") >= 0 || u.indexOf(".mp4") >= 0) return u;
    } catch (e) {/* 继续往下找 */}
  }
  const ifRe = /<iframe[^>]+src="([^"]+)"/g;
  let im;
  while ((im = ifRe.exec(html)) !== null) {
    const src = im[1];
    const qi = src.indexOf("?");
    if (qi < 0) continue;
    const pairs = src.slice(qi + 1).split("&");
    for (const pair of pairs) {
      const eq = pair.indexOf("=");
      if (eq < 0) continue;
      const k = pair.slice(0, eq),
        v = pair.slice(eq + 1);
      if (["url", "u", "play", "src"].indexOf(k) < 0) continue;
      let dec = "";
      try {
        dec = host.codec.base64Decode(v);
      } catch (e) {
        dec = "";
      }
      if (dec.indexOf("http") === 0 && (dec.indexOf(".m3u8") >= 0 || dec.indexOf(".mp4") >= 0)) return dec;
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
  const page = raw.indexOf("http") === 0 ? raw : absUrl(raw);
  let url = "";
  if (raw.indexOf(".m3u8") >= 0 || raw.indexOf(".mp4") >= 0) {
    url = raw;
  } else {
    const html = __syncAwait(fetchHtml(page));
    url = extractStream(html);
    if (!url) {
      const im = /<iframe[^>]+src="([^"]+)"/.exec(html);
      if (im) {
        const src = absUrl(im[1]);
        try {
          const html2 = __syncAwait(fetchHtml(src, page));
          url = extractStream(html2);
        } catch (e) {
          url = "";
        }
      }
    }
  }
  if (!url) throw new Error("未提取到播放地址");
  if (url.indexOf("https://") !== 0 && url.indexOf("http://") === 0) {
    // 宿主 play 只收 https；http 直链尝试升 https（同 py 直出逻辑之外的宿主适配）
    url = "https://" + url.slice("http://".length);
  }
  const isHls = /\.m3u8($|\?)/i.test(url);
  // verified：这条线路的播放清单在本机网络下是否真实取得到。
  // 只有验证通过的线路才适合做主线路——prepareWebMedia 会在本机
  // 再取一次主线路清单，取不到就整个 resolveMedia 失败
  // （用户 Windows 上 yddsha2 被 DNS 指向 127.0.0.1 就是这样）。
  // 验证失败不抛错，由 resolveMedia 决定换线或退回原地址。
  var verified = !isHls;
  if (isHls) {
    // master 主清单先在插件内解析到子清单，避免播放器多跳超时。
    // 若主清单明确不存在（404/410，或 200 却不是 m3u8），说明该源已死，
    // 抛错让 resolveMedia 换下一条线路；其它失败（网络/区域限制/DNS）
    // 说明这条线路在本机播不了，记为未验证，resolveMedia 会换线。
    try {
      const resp = __syncAwait(host.http.get(url, {
        headers: {
          "User-Agent": UA,
          "Referer": page
        },
        timeout: VERIFY_TIMEOUT
      }));
      if (resp.status === 404 || resp.status === 410) throw new Error("STREAM_DEAD:" + resp.status);
      if (resp.status !== 200) throw new Error("LINE_UNREACHABLE:" + resp.status);
      if (resp.body && resp.body.indexOf("#EXTM3U") < 0) throw new Error("STREAM_DEAD:not-playlist");
      if (resp.body && resp.body.indexOf("#EXT-X-STREAM-INF") >= 0) {
        const lines = resp.body.split(/\r?\n/).map(s => s.trim()).filter(s => s && s.charAt(0) !== "#");
        if (lines.length) url = host.url.resolve(url, lines[0]);
      }
      verified = true;
    } catch (e) {
      if (e && /STREAM_DEAD/.test(String(e && e.message))) throw e;
      /* 验证失败：这条线路在本机取不到清单，记未验证，不抛错 */
    }
  }
  return {
    streams: [{
      url: url,
      format: isHls ? "hls" : "mp4",
      headers: {
        "User-Agent": UA,
        "Referer": page
      },
      name: "咕咚影院"
    }],
    expiresAt: Date.now() + 3600 * 1000,
    verified: verified
  };
}
var __idjExports = {
  home,
  category,
  search,
  detail,
  play,
  filters
};
// ===== 适配层：IDJ 契约 -> 小果影视模块契约 =====
var __idjSourceName = "咕咚影院";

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
  if (item.tags && item.tags.length) drama.tags = item.tags.slice();
  if (item.badges && item.badges.length) drama.badges = item.badges.slice();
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

function __idjEpisodeName(ep, index) {
  return String((ep && (ep.name || ep.title || ep.episodeName)) || String(index + 1));
}

function __idjEpKey(title) {
  // 集数去重键：纯数字标题按数值归一（"01" 与 "1" 是同一集），其它按原标题。
  // 详情页多条线路会重复列出同一集，靠此键合并为一集（取各线路集数的并集）。
  var t = String(title == null ? "" : title).trim();
  if (/^\d+$/.test(t)) return "n:" + String(parseInt(t, 10));
  return "t:" + t;
}

function __idjDetail(sourceId) {
  var raw = __idjCall("detail", { id: sourceId });
  if (!raw) throw new Error("详情为空");
  var title = String(raw.title || raw.name || sourceId);
  var cover = String(raw.cover || raw.coverUrl || raw.pic || "");
  var desc = String(raw.desc || raw.intro || raw.description || "");
  var chapters = [];
  var chaptersByKey = {};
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
      var epTitle = __idjEpisodeName(episode, ei);
      var epKey = __idjEpKey(epTitle);
      if (Object.prototype.hasOwnProperty.call(chaptersByKey, epKey)) {
        // 同一集在另一条线路：记为备用播放地址，供 resolveMedia 在主源失效时换源。
        var prev = chaptersByKey[epKey];
        try {
          var prevInfo = JSON.parse(String(prev.videoUrl || "{}"));
          var altList = prevInfo.alts || [];
          var altUrl = String(key);
          if (altUrl !== String(prevInfo.e) && altList.indexOf(altUrl) < 0) altList.push(altUrl);
          prevInfo.alts = altList;
          prev.videoUrl = JSON.stringify(prevInfo);
        } catch (e) {}
        continue;
      }
      index += 1;
      var ch = {
        id: host.chapterId(sourceId, String(index)),
        source: host.source,
        title: epTitle,
        name: epTitle,
        currentEpisode: index,
        episode: index,
        videoUrl: JSON.stringify({ e: String(key), l: lineName, alts: [] }),
        referer: String(raw.referer || raw.pageUrl || "")
      };
      chapters.push(ch);
      chaptersByKey[epKey] = ch;
    }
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
  if (raw.tags && raw.tags.length) drama.tags = raw.tags.slice();
  if (raw.actors && raw.actors.length) drama.actors = raw.actors.slice();
  if (raw.cast && raw.cast.length) drama.cast = raw.cast.slice();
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
  // 同一集可能有多条线路的播放页（detail 已把备用地址记在 alts）：
  // 主源失效（死链/提取不到）时按顺序换源；全部失败才抛错。
  var attempts = [episodeId];
  var alts = info.alts || [];
  for (var ai = 0; ai < alts.length; ai++) {
    var alt = String(alts[ai] || "");
    if (alt && attempts.indexOf(alt) < 0) attempts.push(alt);
  }
  // 同一集可能有多条线路的播放页（detail 已把备用地址记在 alts）：
  // 全部线路都解析一遍，验证通过的线路做主线路＋variants，
  // 播放器在本机按顺序逐条尝试——单条 CDN 在用户网络被挡
  // （如 yddsha2 在用户 Windows 上被 DNS 指向 127.0.0.1）
  // 也不会直接导致整集播不了。验证在本机跑，结论就是本机的结论，
  // 不依赖 InstaBox 的网络视角。
  var options = []; // {url, referer, userAgent, origin, cookie, verified}
  var seenUrl = {};
  var lastErr = null;
  for (var ti = 0; ti < attempts.length; ti++) {
    var result = null;
    try {
      result = __idjCall("play", {
        id: sourceId,
        episodeId: attempts[ti],
        episode: attempts[ti],
        line: info.l || "",
        chapter: task && task.chapter
      });
    } catch (e) {
      lastErr = e;
      continue;
    }
    var streams = (result && (result.streams || result.urls)) || [];
    if ((!streams || !streams.length) && result && (result.url || result.videoUrl)) {
      streams = [{ url: result.url || result.videoUrl, format: result.format, headers: result.headers }];
    }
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
    if (!stream) {
      lastErr = lastErr || new Error("没有取到播放地址");
      continue;
    }
    var address = String(stream.url || stream.src || stream.playUrl || "");
    if (!/^https?:\/\//i.test(address)) {
      lastErr = new Error("播放地址无效");
      continue;
    }
    if (seenUrl[address]) continue;
    seenUrl[address] = true;
    options.push({
      url: address,
      referer: __idjHeader(stream.headers, "referer") || String((task && task.chapter && task.chapter.referer) || ""),
      userAgent: __idjHeader(stream.headers, "user-agent"),
      origin: __idjHeader(stream.headers, "origin"),
      cookie: __idjHeader(stream.headers, "cookie"),
      verified: !!(result && result.verified === true)
    });
  }
  if (!options.length) throw lastErr || new Error("没有取到播放地址");
  // 优先用验证通过的线路；全部未验证时退回旧行为（只用首条原地址，
  // prepareWebMedia 会按原样报错，不比之前差）。
  var verifiedList = [];
  var unverifiedList = [];
  for (var oi = 0; oi < options.length; oi++) {
    if (options[oi].verified) verifiedList.push(options[oi]);
    else unverifiedList.push(options[oi]);
  }
  var candidates = verifiedList.length ? verifiedList : [unverifiedList[0]];
  // 逐条过 prepareWebMedia：它只取主线路的清单，取不到就整个
  // resolveMedia 失败，所以主线路必须是本机能取到清单的那条。
  // 其余验证通过的线路挂为 variants，播放器在本机按顺序尝试
  // （nativePlaybackChoices：主线路＋variants 组成线路列表，
  // 播放失败自动切下一条；仿 maccms/kkys 的 fresh root object，
  // variants 不能挂在 options[0] 本身，否则 host 序列化失败）。
  var firstErr = null;
  for (var ci = 0; ci < candidates.length; ci++) {
    var primary = candidates[ci];
    var media = { url: primary.url, referer: primary.referer, quality: 0, label: "" };
    if (primary.userAgent || primary.origin || primary.cookie || primary.referer) {
      media.credentials = {};
      if (primary.userAgent) media.credentials.userAgent = primary.userAgent;
      if (primary.origin) media.credentials.origin = primary.origin;
      if (primary.cookie) media.credentials.cookie = primary.cookie;
      if (primary.referer) media.credentials.referer = primary.referer;
    }
    var rest = [];
    for (var vi = ci + 1; vi < candidates.length; vi++) {
      var v = candidates[vi];
      var vo = { url: v.url, referer: v.referer, quality: 0, label: "" };
      if (v.userAgent || v.origin || v.cookie || v.referer) {
        vo.credentials = {};
        if (v.userAgent) vo.credentials.userAgent = v.userAgent;
        if (v.origin) vo.credentials.origin = v.origin;
        if (v.cookie) vo.credentials.cookie = v.cookie;
        if (v.referer) vo.credentials.referer = v.referer;
      }
      rest.push(vo);
    }
    if (rest.length) media.variants = rest;
    try {
      return host.prepareWebMedia(media, __idjSourceName);
    } catch (e) {
      if (!firstErr) firstErr = e;
    }
  }
  throw firstErr || new Error("没有取到播放地址");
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

  filters: function (category) {
    var fn = __idjFn("filters");
    if (!fn) return [];
    try {
      var groups = __syncAwait(fn(category));
      return groups || [];
    } catch (e) {
      try { host.log(__idjSourceName + " filters 失败: " + (e && e.message)); } catch (e2) {}
      return [];
    }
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
