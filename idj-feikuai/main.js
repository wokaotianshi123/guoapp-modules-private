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
// 飞快TV — idj1 插件（由内置 py 蜘蛛 feikuai 改写）
// 站点：https://feikuai.in，纯 HTML 正则提取（与原 py 同一套规则），无登录、无付费墙。
// 分类与原 py 1:1：写死 4 个（电影 1 / 剧集 2 / 综艺 3 / 动漫 4），原 py 无额外旗标过滤，照搬不删减。
// 列表/详情/搜索/播放提取顺序全部按原 py：player_aaaa → var now → "url" 候选 →
// player_data → iframe 参数 base64 → 裸 m3u8/mp4 → source → url:'...'。
// 本机出口慢：单请求超时 60 秒、失败重试 3 次（与原 py 一致）。

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
const TIMEOUT = 60000;
const BASE = "https://feikuai.in";
const CLASSES = [{
  id: "1",
  name: "电影"
}, {
  id: "2",
  name: "剧集"
}, {
  id: "3",
  name: "综艺"
}, {
  id: "4",
  name: "动漫"
}];
function str(value) {
  if (value == null) return "";
  return String(value);
}
function intValue(value, fallback) {
  const n = parseInt(value, 10);
  return isFinite(n) ? n : fallback;
}
function clean(text) {
  let t = str(text).replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  t = t.replace(/<[^>]+>/g, "");
  t = t.replace(/\s+/g, " ");
  return t.trim();
}
function absUrl(url) {
  let u = str(url).trim();
  if (!u) return "";
  if (u.startsWith("//")) u = "https:" + u;else if (u.startsWith("/")) u = BASE + u;
  return u;
}

// ---------- 集名归一化：站方 "第01集" -> "1"；综艺 "第20261022期上" -> "20261022期上" ----------

function normalizeEpisodeName(name) {
  let t = clean(name);
  if (!t) return "";
  let m = /^第?0*(\d+)集(完结|全集|更新.*)?$/.exec(t);
  if (m) return String(parseInt(m[1], 10));
  let m2 = /^第(\d+)期(.*)$/.exec(t);
  if (m2) return m2[1] + "期" + clean(m2[2]);
  if (t.charAt(0) === "第") return t.slice(1);
  return t;
}

// ---------- 备注 -> badges（只取备注原文里有的标记，不编造） ----------

function badgesFromRemark(remark) {
  const text = str(remark || "");
  if (!text) return [];
  const out = [];
  const add = flag => { if (out.indexOf(flag) < 0) out.push(flag); };
  if (text.indexOf("HD") >= 0) add("HD");
  if (text.indexOf("超清") >= 0) add("超清");
  if (text.indexOf("TC") >= 0) add("TC");
  if (text.indexOf("DVD") >= 0) add("DVD");
  if (text.indexOf("中字") >= 0) add("中字");
  if (text.indexOf("国语") >= 0) add("国语");
  if (/完结|全集|全\d+集/.test(text)) add("完结");
  return out;
}

// ---------- 详情页 JSON-LD（VideoObject：演员/导演/类型/上映日） ----------

function parseLdJson(html) {
  const m = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i.exec(html || "");
  if (!m) return null;
  let data = null;
  try { data = JSON.parse(m[1]); } catch (e) { return null; }
  const list = Array.isArray(data) ? data : [data];
  for (let i = 0; i < list.length; i++) {
    if (list[i] && list[i]["@type"] === "VideoObject") return list[i];
  }
  return null;
}
function ldNames(value) {
  const out = [];
  const list = Array.isArray(value) ? value : [];
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    const name = typeof item === "string" ? item : (item && item.name);
    const t = clean(name);
    if (t && t !== "未知" && out.indexOf(t) < 0) out.push(t);
  }
  return out;
}

// ---------- 详情页 info 行：<span>标签：</span><div class="module-info-item-content">... ----------

function infoBlock(html, label) {
  const re = new RegExp(label + "[：:]<\\/span>\\s*<div[^>]*class=\"module-info-item-content\"[^>]*>([\\s\\S]*?)<\\/div>", "i");
  const m = re.exec(html || "");
  return m ? m[1] : "";
}
function namesFromBlock(block) {
  const out = [];
  const text = str(block || "");
  const re = /<a[^>]*>([^<]+)<\/a>/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const t = clean(m[1]);
    if (t && t !== "未知" && out.indexOf(t) < 0) out.push(t);
  }
  if (!out.length) {
    const plain = clean(text).split(/[\s\/、,，]+/).filter(Boolean);
    for (let i = 0; i < plain.length; i++) {
      if (plain[i] !== "未知" && out.indexOf(plain[i]) < 0) out.push(plain[i]);
    }
  }
  return out;
}
function castFromNames(names) {
  const cast = [];
  const bySlug = {};
  const byName = {};
  for (let i = 0; i < names.length; i++) {
    const name = clean(names[i]);
    if (!name) continue;
    // 本站无演员主页，链接只是按名搜索；slug 即人名本身。
    const slug = name;
    const skey = slug.toLowerCase();
    const nkey = name.replace(/\s+/g, "").toLowerCase();
    if (bySlug[skey] || byName[nkey]) continue;
    if (cast.length >= 30) break;
    const member = { name: name, actor: slug };
    cast.push(member);
    bySlug[skey] = member;
    byName[nkey] = member;
  }
  return cast;
}

// ---------- HTTP（原 py _fetch：重试 3 次、取最长、见 </html> 即返回） ----------

function fetchText(url, referer) {
  const headers = {
    "User-Agent": UA,
    "Referer": referer || BASE + "/",
    "Accept": "text/html,application/xhtml+xml,*/*"
  };
  let best = "";
  let lastErr = null;
  for (let i = 0; i < 3; i++) {
    try {
      const resp = __syncAwait(host.http.get(url, {
        headers: headers,
        timeout: TIMEOUT
      }));
      const text = resp.body || "";
      if (text.length > best.length) best = text;
      if (text.indexOf("</html>") >= 0) return text;
    } catch (e) {
      lastErr = e;
    }
  }
  if (best) return best;
  if (lastErr) throw lastErr;
  return best;
}
function fetchOnce(url, referer) {
  const headers = {
    "User-Agent": UA,
    "Referer": referer || BASE + "/"
  };
  const resp = __syncAwait(host.http.get(url, {
    headers: headers,
    timeout: TIMEOUT
  }));
  return resp.body || "";
}

// ---------- 列表卡片（原 py _cards） ----------

function parseCards(html) {
  const vods = [];
  const seen = {};
  html = html || "";
  const re = /<a\s[^>]*href="(\/voddetail\/\d+\.html)"[^>]*>/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    const tag = m[0];
    const tm = /title="([^"]+)"/.exec(tag);
    if (!tm) continue;
    const vid = m[1].replace(/^\/+|\/+$/g, "");
    if (seen[vid]) continue;
    let end = html.indexOf("</a>", re.lastIndex);
    if (end < 0) end = re.lastIndex + 1500;
    const win = html.slice(re.lastIndex, Math.min(end, re.lastIndex + 1500));
    let pm = /data-original="([^"]+)"/.exec(win);
    if (!pm) pm = /data-local="([^"]+)"/.exec(win);
    let rm = /module-item-note">([^<]+)</.exec(win);
    if (!rm) rm = /pic-text[^>]*>([^<]+)</.exec(win);
    let pic = pm ? absUrl(pm[1]) : "";
    if (pic.indexOf("load.gif") >= 0 || pic.indexOf("placeholder") >= 0) pic = "";
    if (!pic) continue;
    seen[vid] = true;
    const remarkText = rm ? clean(rm[1]) : "";
    const card = {
      id: vid,
      title: clean(tm[1]),
      cover: pic,
      remarks: remarkText,
      duration: "",
      tags: []
    };
    const flags = badgesFromRemark(remarkText);
    if (flags.length) card.badges = flags;
    vods.push(card);
  }
  return vods;
}
function parseSearchCards(html) {
  const vods = [];
  const seen = {};
  const parts = str(html).split("module-card-item module-item");
  for (let i = 1; i < parts.length; i++) {
    const block = parts[i];
    const hm = /href="(\/voddetail\/\d+\.html)"/.exec(block);
    if (!hm) continue;
    const vid = hm[1].replace(/^\/+|\/+$/g, "");
    if (seen[vid]) continue;
    let tm = /<strong>([^<]+)<\/strong>/.exec(block);
    if (!tm) tm = /alt="([^"]+)"/.exec(block);
    const pm = /data-original="([^"]+)"/.exec(block);
    const rm = /module-item-note[^>]*>([^<]+)</.exec(block);
    const pic = pm ? absUrl(pm[1]) : "";
    if (!tm || !pic) continue;
    seen[vid] = true;
    const remarkText = rm ? clean(rm[1]) : "";
    const card = {
      id: vid,
      title: clean(tm[1]),
      cover: pic,
      remarks: remarkText,
      duration: "",
      tags: []
    };
    const flags = badgesFromRemark(remarkText);
    if (flags.length) card.badges = flags;
    vods.push(card);
  }
  return vods;
}
function pagecount(html, cur) {
  const re = /\/vodtype\/\d+-(\d+)\.html/g;
  let m,
    mx = 0;
  while ((m = re.exec(html || "")) !== null) {
    const n = parseInt(m[1], 10);
    if (n > mx) mx = n;
  }
  if (mx > 0) return Math.max(mx, cur);
  return cur;
}

// ---------- idj1 契约 ----------

function home() {
  let items = [];
  try {
    const html = __syncAwait(fetchText(BASE + "/"));
    items = parseCards(html).slice(0, 30);
  } catch (e) {
    items = [];
  }
  return {
    categories: CLASSES,
    items: items,
    hasMore: items.length > 0
  };
}
function category(arg) {
  const pg = Math.max(1, intValue(arg && arg.page, 1));
  const tid = str(arg && arg.id);
  const f = (arg && arg.filters) || {};
  // vodshow 段位（站方 filter 面板实测）：0 类型 1 地区 2 排序(time/hits/score)
  // 3 剧情 4 语言 5 字母 8 页码 11 年份；其余段留空。
  // 子类型（filter subtype）改段 0，例如电影 1 -> 喜剧片 6。
  let typeId = tid;
  const sub = str(f.subtype || "");
  if (/^[0-9]+$/.test(sub)) typeId = sub;
  const enc = v => encodeURIComponent(str(v || ""));
  const segs = [typeId, enc(f.area), enc(f.sort), enc(f["class"]), enc(f.lang), enc(f.letter), "", "", String(pg), "", "", enc(f.year)];
  let vods = [],
    total = pg;
  try {
    const url = BASE + "/vodshow/" + segs.join("-") + ".html";
    const html = __syncAwait(fetchText(url));
    vods = parseCards(html);
    total = pagecount(html, pg);
  } catch (e) {
    vods = [];
    total = pg;
  }
  return {
    items: vods,
    hasMore: pg < total && vods.length > 0,
    page: pg,
    pagecount: total
  };
}
function search(arg) {
  const pg = Math.max(1, intValue(arg && arg.page, 1));
  const key = str(arg && arg.keyword).trim();
  if (!key) return {
    items: [],
    hasMore: false
  };
  let vods = [];
  try {
    const url = BASE + "/vodsearch/-------------.html?wd=" + encodeURIComponent(key);
    const html = __syncAwait(fetchText(url));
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
  const rawId = str(arg && arg.id);
  const vid = rawId.replace(/^\/+|\/+$/g, "");
  const url = BASE + "/" + vid;
  const html = __syncAwait(fetchText(url));
  if (!html) throw host.error("E_NETWORK", "详情页拉取失败");
  let title = "";
  const tm = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  if (tm) {
    title = clean(tm[1].replace(/<span[^>]*>[\s\S]*?<\/span>/g, ""));
    if (!title) {
      const am = /alt="([^"]+)"/.exec(tm[1]);
      title = am ? am[1].trim() : "";
    }
  }
  if (!title) {
    const tt = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
    title = tt ? clean(tt[1]).split(" ")[0] : vid;
  }
  let pm = /class="[^"]*fk-vod-poster[^"]*"[^>]*data-original="([^"]+)"/.exec(html);
  if (!pm) pm = /property="og:image" content="([^"]+)"/.exec(html);
  if (!pm) pm = /data-original="([^"]+)"/.exec(html);
  const pic = pm ? absUrl(pm[1]) : "";
  let dm = /module-info-introduction-content[^>]*>\s*<p>([^<]{10,})<\/p>/i.exec(html);
  if (!dm) dm = /剧情简介<\/h3>.{0,400}?<p[^>]*>([^<]{10,})<\/p>/i.exec(html);
  if (!dm) dm = /剧情简介[：:\s]*([^<]{10,})/.exec(html);
  if (!dm) dm = /剧情简介[：:]\s*([\s\S]*?)<\//i.exec(html);
  if (!dm) dm = /class="[^"]*detail-content[^"]*"[^>]*>([\s\S]*?)<\//i.exec(html);
  const desc = dm ? clean(dm[1]) : "";
  // 演员/导演：优先 info 行里的链接名，其次 JSON-LD，最后沿用旧的全文正则兜底。
  const ld = parseLdJson(html);
  let actorNames = namesFromBlock(infoBlock(html, "主演"));
  if (!actorNames.length) actorNames = ld ? ldNames(ld.actor) : [];
  if (!actorNames.length) {
    let fb = html.replace(/<script[\s\S]*?<\/script>/gi, "");
    fb = fb.replace(/<style[\s\S]*?<\/style>/gi, "");
    fb = fb.replace(/<head[\s\S]*?<\/head>/gi, "");
    const flat = clean(fb);
    const am2 = /主演[：:]\s*([^导年地类状集]{1,120})/.exec(flat);
    if (am2) actorNames = am2[1].trim().split(/[\s\/、,，]+/).filter(Boolean);
  }
  let directorNames = namesFromBlock(infoBlock(html, "导演"));
  if (!directorNames.length) directorNames = ld ? ldNames(ld.director) : [];
  if (!directorNames.length) {
    let fb = html.replace(/<script[\s\S]*?<\/script>/gi, "");
    fb = fb.replace(/<style[\s\S]*?<\/style>/gi, "");
    fb = fb.replace(/<head[\s\S]*?<\/head>/gi, "");
    const flat = clean(fb);
    const dm2 = /导演[：:]\s*([^\s]{1,30})/.exec(flat);
    if (dm2) directorNames = [dm2[1].trim()];
  }
  const actor = actorNames.join("、");
  const director = directorNames.join("、");
  // 类型：JSON-LD genre（如 "内地剧"）；上映年：JSON-LD datePublished，兜底 <title>。
  const genres = ld && ld.genre ? (Array.isArray(ld.genre) ? ld.genre : [ld.genre]).map(g => clean(g)).filter(Boolean) : [];
  const tt2 = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const ttitle = tt2 ? clean(tt2[1]) : "";
  let year = "";
  if (ld && ld.datePublished) {
    const ym0 = /(19\d{2}|20\d{2})/.exec(str(ld.datePublished));
    if (ym0) year = ym0[1];
  }
  if (!year) {
    const ym = /(19\d{2}|20\d{2})/.exec(ttitle);
    if (ym) year = ym[1];
  }
  if (!year) {
    const rel = clean(infoBlock(html, "上映"));
    const ym2 = /(19\d{2}|20\d{2})/.exec(rel);
    if (ym2) year = ym2[1];
  }
  let area = "";
  const arm = /(内地|大陆|香港|台湾|美国|韩国|日本|英国|法国|泰国|印度)/.exec(ttitle);
  if (arm) area = arm[1];
  // 状态（"第36集完结" / "更新至20261211期"）作 remarks，供 badges 用。
  const status = clean(infoBlock(html, "状态"));
  const tags = [];
  for (let i = 0; i < actorNames.length; i++) if (tags.indexOf(actorNames[i]) < 0) tags.push(actorNames[i]);
  for (let i = 0; i < genres.length; i++) if (tags.indexOf(genres[i]) < 0) tags.push(genres[i]);
  const groups = {};
  const order = [];
  const are = /<a\s([^>]*?)>([\s\S]*?)<\/a>/gi;
  let tagm;
  while ((tagm = are.exec(html)) !== null) {
    const attrs = tagm[1],
      name = tagm[2];
    if (attrs.indexOf("module-play-list-link") < 0) continue;
    const hm = /href="(\/vodplay\/\d+-(\d+)-\d+\.html)"/.exec(attrs);
    if (!hm) continue;
    const href = hm[1],
      fid = hm[2];
    let nm = normalizeEpisodeName(clean(name));
    if (!nm) nm = "正片";
    if (!groups[fid]) {
      groups[fid] = [];
      order.push(fid);
    }
    const item = nm + "$" + absUrl(href);
    if (groups[fid].indexOf(item) < 0) groups[fid].push(item);
  }
  const lines = [];
  for (let idx = 0; idx < order.length; idx++) {
    const fid = order[idx];
    const episodes = groups[fid].map(it => {
      const p = it.split("$");
      return {
        id: p[1],
        name: p[0]
      };
    });
    lines.push({
      name: "线路" + (idx + 1),
      episodes: episodes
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
  const cast = castFromNames(actorNames);
  const actors = actorNames.slice(0, 12);
  const remarkFlags = badgesFromRemark(status);
  const detailOut = {
    id: vid,
    title: title,
    cover: pic,
    desc: desc,
    year: year,
    area: area,
    remarks: status,
    actor: actor,
    director: director,
    actors: actors,
    cast: cast,
    tags: tags,
    lines: lines
  };
  if (remarkFlags.length) detailOut.badges = remarkFlags;
  return detailOut;
}

// ---------- 播放（原 py _extract_stream，顺序照搬） ----------

function tryJsonObject(s) {
  try {
    return JSON.parse(s);
  } catch (e) {
    return null;
  }
}
function extractStream(html) {
  if (!html) return "";
  let m = /var player_aaaa\s*=\s*(\{[\s\S]*?\})/.exec(html);
  if (m) {
    const data = tryJsonObject(m[1]);
    if (data) {
      const u = data.url || "";
      if (u.indexOf(".m3u8") >= 0 || u.indexOf(".mp4") >= 0) return u;
    }
  }
  m = /var\s+now\s*=\s*"([^"]+)"/.exec(html);
  if (m && m[1].startsWith("http")) return m[1];
  const urlRe = /"url"\s*:\s*"([^"]+)"/g;
  let cand;
  while ((cand = urlRe.exec(html)) !== null) {
    const c = cand[1].replace(/\\\//g, "/");
    if (c.indexOf(".m3u8") >= 0 || c.indexOf(".mp4") >= 0) return c;
  }
  m = /player_data\s*=\s*(\{[\s\S]*?\})/.exec(html);
  if (m) {
    const data = tryJsonObject(m[1]);
    if (data) {
      const u = data.url || "";
      if (u.indexOf(".m3u8") >= 0 || u.indexOf(".mp4") >= 0) return u;
    }
  }
  const ifRe = /<iframe[^>]+src="([^"]+)"/g;
  let im;
  while ((im = ifRe.exec(html)) !== null) {
    const src = im[1];
    const qi = src.indexOf("?");
    if (qi < 0) continue;
    const pairs = src.slice(qi + 1).split("&");
    for (let i = 0; i < pairs.length; i++) {
      const eq = pairs[i].indexOf("=");
      if (eq < 0) continue;
      const k = pairs[i].slice(0, eq);
      const v = pairs[i].slice(eq + 1);
      if (["url", "u", "play", "src"].indexOf(k) < 0) continue;
      let dec = "";
      try {
        dec = host.codec.base64Decode(v);
      } catch (e) {
        dec = "";
      }
      if (dec.startsWith("http") && (dec.indexOf(".m3u8") >= 0 || dec.indexOf(".mp4") >= 0)) return dec;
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
  const raw = str(arg && arg.episodeId || arg && arg.id).trim();
  const page = raw.startsWith("http") ? raw : absUrl(raw);
  let url = "";
  try {
    if (raw.indexOf(".m3u8") >= 0 || raw.indexOf(".mp4") >= 0) {
      url = raw;
    } else {
      const html = __syncAwait(fetchText(page));
      url = extractStream(html);
      if (!url) {
        const im = /<iframe[^>]+src="([^"]+)"/.exec(html);
        if (im) {
          const src = absUrl(im[1]);
          try {
            const html2 = __syncAwait(fetchText(src, page));
            url = extractStream(html2);
          } catch (e) {
            url = "";
          }
        }
      }
    }
  } catch (e) {
    url = "";
  }
  if (!url) throw host.error("E_PARSE", "播放页未提取到流地址");
  if (url.startsWith("http://")) url = "https://" + url.slice("http://".length);
  const isHls = /\.m3u8($|\?)/i.test(url);
  if (isHls) {
    // master 主清单预解析到第一条子清单，播放器少跳一层；失败原样返回。
    try {
      const pl = __syncAwait(fetchOnce(url, page));
      if (pl && pl.indexOf("#EXT-X-STREAM-INF") >= 0) {
        const lines = pl.split(/\r?\n/).map(s => s.trim()).filter(s => s && s.charAt(0) !== "#");
        if (lines.length) url = host.url.resolve(url, lines[0]);
      }
    } catch (e) {
      // 保留主清单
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
      name: "飞快TV"
    }],
    expiresAt: Date.now() + 3600 * 1000
  };
}
var __idjExports = {
  home: home,
  category: category,
  search: search,
  detail: detail,
  play: play
};
// ===== 适配层：IDJ 契约 -> 小果影视模块契约 =====
var __idjSourceName = "飞快TV";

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

function __idjEpisodeName(ep, index) {
  return String((ep && (ep.name || ep.title || ep.episodeName)) || String(index + 1));
}

// 纯清晰度／语言标记的集名（HD国语、TC中字、HDTSV2、正片……）：电影单集在每条
// 线路下各有一个标记，属同一正片而非多集；有编号集时这类标记项亦为重复项。
function __idjIsQualityLabel(t) {
  return /^(?:正片|HD|TC|DVD|BD|超清|高清|蓝光|标清|流畅|国语|粤语|中字|中英|英字|无字|抢先版|抢先|正版|HDTSV?\d*|TS|CAM|2K|4K|1080P|720P)(?:[·・\s\-_]*(?:HD|TC|DVD|BD|超清|高清|蓝光|标清|流畅|国语|粤语|中字|中英|英字|无字|抢先版|抢先|正版|HDTSV?\d*|TS|CAM|2K|4K|1080P|720P))*$/i.test(String(t || ""));
}

// 编号集名：纯数字（1、2、3……）或日期（20261022期上、20250819）。
function __idjIsNumberedTitle(t) {
  var s = String(t || "");
  return /^\d+$/.test(s) || /^\d{8}/.test(s);
}

function __idjDetail(sourceId) {
  var raw = __idjCall("detail", { id: sourceId });
  if (!raw) throw new Error("详情为空");
  var title = String(raw.title || raw.name || sourceId);
  var cover = String(raw.cover || raw.coverUrl || raw.pic || "");
  var desc = String(raw.desc || raw.intro || raw.description || "");
  // 多线路同一集会重复：按集名去重（首次出现为准），否则集数会按线路数膨胀
  //（如冬至 5 线路 x 36 集会被算成 180 集；综艺阿姐万岁 1877 章 vs 806 期）。
  // 有编号集时去掉“正片”等纯标记项；若集名全是清晰度标记（电影单集），
  // 只留一集“正片”。App 的 detail 只认扁平 chapters，无线路分组概念。
  var seenTitles = {};
  var picked = [];
  var lines = raw.lines || raw.routes || [];
  for (var li = 0; li < lines.length; li++) {
    var line = lines[li] || {};
    var lineName = String(line.name || line.title || line.line || ("线路 " + (li + 1)));
    var episodes = line.episodes || line.videos || line.list || [];
    for (var ei = 0; ei < episodes.length; ei++) {
      var episode = episodes[ei] || {};
      var key = episode.id != null ? episode.id : episode.url;
      if (key == null || key === "") continue;
      var epName = __idjEpisodeName(episode, ei);
      if (seenTitles[epName]) continue;
      seenTitles[epName] = true;
      picked.push({
        title: epName,
        videoUrl: JSON.stringify({ e: String(key), l: lineName }),
        referer: String(raw.referer || raw.pageUrl || "")
      });
    }
  }
  var hasNumbered = false;
  for (var pi = 0; pi < picked.length; pi++) {
    if (__idjIsNumberedTitle(picked[pi].title)) { hasNumbered = true; break; }
  }
  if (hasNumbered) {
    var kept = picked.filter(function (p) { return !__idjIsQualityLabel(p.title); });
    if (kept.length) picked = kept;
  } else if (picked.length >= 1 && picked.every(function (p) { return __idjIsQualityLabel(p.title); })) {
    picked = [picked[0]];
    picked[0].title = "正片";
  }
  var chapters = [];
  for (var ci = 0; ci < picked.length; ci++) {
    var index = ci + 1;
    chapters.push({
      id: host.chapterId(sourceId, String(index)),
      source: host.source,
      title: picked[ci].title,
      name: picked[ci].title,
      currentEpisode: index,
      episode: index,
      videoUrl: picked[ci].videoUrl,
      referer: picked[ci].referer
    });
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
  if (raw.actor) drama.actor = String(raw.actor);
  if (raw.remarks) drama.remark = String(raw.remarks);
  if (raw.tags && raw.tags.length) drama.tags = raw.tags.slice();
  if (raw.actors && raw.actors.length) drama.actors = raw.actors.slice();
  if (raw.cast && raw.cast.length) drama.cast = raw.cast.slice();
  if (raw.badges && raw.badges.length) drama.badges = raw.badges.slice();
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
  var result = __idjCall("play", {
    id: sourceId,
    episodeId: episodeId,
    episode: episodeId,
    line: info.l || "",
    chapter: task && task.chapter
  });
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

// ---------- 筛选：段位由站方 vodshow filter 面板实测（2026-12-11） ----------
// seg0 类型（子类型） 1 地区 2 排序 3 剧情 4 语言 5 字母 8 页码 11 年份
var __idjYearOptions = ["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019", "2018", "2017", "20年代", "10年代", "00年代", "90年代", "80年代", "70年代", "更早"];
var __idjLetterOptions = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "0-9"];
var __idjSortOptions = [
  { id: "", name: "默认" },
  { id: "time", name: "更新时间" },
  { id: "hits", name: "人气排序" },
  { id: "score", name: "豆瓣评分" }
];

function __idjOptList(values) {
  var out = [{ id: "", name: "全部" }];
  for (var i = 0; i < values.length; i++) out.push({ id: values[i], name: values[i] });
  return out;
}

var __idjFilterTable = {
  "1": {
    subtype: [["6", "喜剧片"], ["7", "动作片"], ["8", "科幻片"], ["9", "爱情片"], ["10", "战争片"], ["11", "恐怖片"], ["12", "剧情片"], ["30", "其它"]],
    "class": ["喜剧", "爱情", "恐怖", "动作", "科幻", "剧情", "战争", "警匪", "犯罪", "动画", "奇幻", "武侠", "冒险", "枪战", "悬疑", "惊悚", "经典", "青春", "文艺", "微电影", "古装", "历史", "运动", "农村", "儿童", "网络电影"],
    area: ["大陆", "香港", "台湾", "美国", "法国", "英国", "日本", "韩国", "德国", "泰国", "印度", "意大利", "西班牙", "加拿大", "其他"],
    lang: ["国语", "英语", "粤语", "闽南语", "韩语", "日语", "法语", "德语", "其它"]
  },
  "2": {
    subtype: [["13", "内地剧"], ["14", "港台剧"], ["15", "日韩剧"], ["16", "欧美剧"], ["32", "短剧"], ["31", "其它剧"]],
    "class": ["古装", "战争", "青春偶像", "喜剧", "家庭", "犯罪", "动作", "奇幻", "剧情", "历史", "经典", "乡村", "情景", "商战", "网剧", "其他"],
    area: ["内地", "韩国", "香港", "台湾", "日本", "美国", "泰国", "英国", "新加坡", "其他"],
    lang: ["国语", "英语", "粤语", "闽南语", "韩语", "日语", "其它"]
  },
  "3": {
    subtype: [["20", "大陆综艺"], ["21", "港台综艺"], ["23", "日韩综艺"], ["22", "欧美综艺"], ["24", "其它综艺"], ["34", "记录"]],
    "class": ["选秀", "情感", "访谈", "播报", "旅游", "音乐", "美食", "纪实", "曲艺", "生活", "游戏互动", "财经", "求职"],
    area: ["内地", "港台", "日韩", "欧美"],
    lang: ["国语", "英语", "粤语", "闽南语", "韩语", "日语", "其它"]
  },
  "4": {
    subtype: [["25", "大陆动漫"], ["26", "港台动漫"], ["27", "日韩动漫"], ["28", "欧美动漫"], ["29", "其它动漫"]],
    "class": ["情感", "科幻", "热血", "推理", "搞笑", "冒险", "萝莉", "校园", "动作", "机战", "运动", "战争", "少年", "少女", "社会", "原创", "亲子", "益智", "励志", "其他"],
    area: ["国产", "日本", "欧美", "其他"],
    lang: ["国语", "英语", "粤语", "闽南语", "韩语", "日语", "其它"]
  }
};

function __idjSubtypeOptions(cat) {
  var out = [{ id: "", name: "全部" }];
  var list = (__idjFilterTable[cat] || {}).subtype || [];
  for (var i = 0; i < list.length; i++) out.push({ id: list[i][0], name: list[i][1] });
  return out;
}

function __idjFiltersFor(category) {
  var cat = String(category == null ? "" : category);
  if (!cat) cat = "1";
  var table = __idjFilterTable[cat];
  if (!table) return [];
  return [
    { id: "subtype", name: "类型", options: __idjSubtypeOptions(cat) },
    { id: "class", name: "剧情", options: __idjOptList(table["class"]) },
    { id: "area", name: "地区", options: __idjOptList(table.area) },
    { id: "lang", name: "语言", options: __idjOptList(table.lang) },
    { id: "year", name: "年份", options: __idjOptList(__idjYearOptions) },
    { id: "letter", name: "字母", options: __idjOptList(__idjLetterOptions) },
    { id: "sort", name: "排序", options: __idjSortOptions }
  ];
}

function __idjFilterPick(filters, id, allowed) {
  if (!filters || typeof filters !== "object") return "";
  var value = filters[id];
  if (value === undefined || value === null) return "";
  var text = String(value).trim();
  if (!text) return "";
  if (allowed && allowed.indexOf(text) < 0) return "";
  return text;
}

function __idjPickedFilters(category, filters) {
  var cat = String(category == null ? "" : category);
  if (!cat) cat = "1";
  var table = __idjFilterTable[cat];
  if (!table) return {};
  var subtypeIds = [];
  for (var i = 0; i < table.subtype.length; i++) subtypeIds.push(table.subtype[i][0]);
  var sortIds = [];
  for (var j = 0; j < __idjSortOptions.length; j++) sortIds.push(__idjSortOptions[j].id);
  return {
    subtype: __idjFilterPick(filters, "subtype", subtypeIds),
    area: __idjFilterPick(filters, "area", table.area),
    sort: __idjFilterPick(filters, "sort", sortIds),
    "class": __idjFilterPick(filters, "class", table["class"]),
    lang: __idjFilterPick(filters, "lang", table.lang),
    letter: __idjFilterPick(filters, "letter", __idjLetterOptions),
    year: __idjFilterPick(filters, "year", __idjYearOptions)
  };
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
    var picked = __idjPickedFilters(type, filters);
    var result = __idjCall("category", { id: type, category: type, page: Number(page) || 1, filters: picked });
    return __idjPage(result);
  },

  filters: function (category) {
    return __idjFiltersFor(category);
  },

  search: function (page, query, filters) {
    var keyword = String(query == null ? "" : query).trim();
    if (!keyword) return { items: [], hasMore: false };
    // 站内搜索无排序/筛选参数，filters 忽略。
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
