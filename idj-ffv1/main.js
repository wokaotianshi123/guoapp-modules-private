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
// 星空影院 — idj1 插件（由内置 py 蜘蛛 ffv1 改写）
// 站点：https://www.882nnn.com，纯 HTML 正则解析，与原 py 同一套规则，无登录、无付费墙。
// 分类与原 py 1:1：电视剧 tv / 电影 movie / 综艺 variety / 动漫 cartoon。
// 本机出口慢：单请求超时 60 秒、失败重试 3 次（对齐原 py 的 3 次取页）。

const HOST = "https://www.882nnn.com";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";
const TIMEOUT = 60000;
const CLASSES = [{
  id: "tv",
  name: "电视剧"
}, {
  id: "movie",
  name: "电影"
}, {
  id: "variety",
  name: "综艺"
}, {
  id: "cartoon",
  name: "动漫"
}];
const PAN_DOMAINS = ["pan.quark.cn", "pan.baidu.com", "pan.xunlei.com", "aliyundrive", "alipan", "115.com", "cloud.189.cn", "pan.189.cn", "drive.uc.cn", "caiyun.139.com", "pan.wo.cn"];
function str(v) {
  return v == null ? "" : String(v);
}
function intVal(v, fb) {
  const n = parseInt(v, 10);
  return isFinite(n) ? n : fb;
}
function clean(text) {
  let t = str(text).replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  t = t.replace(/<[^>]+>/g, "");
  t = t.replace(/\s+/g, " ");
  return t.trim();
}
function absUrl(url) {
  const u = str(url).trim();
  if (!u) return "";
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.charAt(0) === "/") return HOST + u;
  return u;
}
function fetchText(url, referer) {
  const headers = {
    "User-Agent": UA,
    "Referer": referer || HOST + "/",
    "Accept": "text/html,application/xhtml+xml,*/*"
  };
  let best = "";
  for (let i = 0; i < 3; i++) {
    try {
      const resp = __syncAwait(host.http.get(url, {
        headers: headers,
        timeout: TIMEOUT
      }));
      const text = resp && resp.body ? String(resp.body) : "";
      if (text.length > best.length) best = text;
      if (text.indexOf("</html>") >= 0) return text;
    } catch (e) {
      // 超时/网络抖动：换连接重试（对齐原 py）
    }
  }
  return best;
}
function parseCards(html) {
  const vods = [];
  if (!html) return vods;
  const seen = {};
  const liRe = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  let block;
  while ((block = liRe.exec(html)) !== null) {
    const inner = block[1];
    const m = /href="(\/detail\/\d+\/)"/.exec(inner);
    if (!m) continue;
    const vid = m[1].replace(/^\/+|\/+$/g, "");
    if (seen[vid]) continue;
    const tm = /title="([^"]+)"/.exec(inner);
    if (!tm) continue;
    let pm = /data-original="([^"]+)"/.exec(inner);
    if (!pm) pm = /<img[^>]+src="([^"]+)"/.exec(inner);
    const rm = /<p>([^<]+)<\/p>/.exec(inner);
    let pic = pm ? absUrl(pm[1]) : "";
    if (pic.indexOf("load.gif") >= 0 || pic.indexOf("placeholder") >= 0) pic = "";
    if (!pic) continue;
    seen[vid] = true;
    vods.push({
      id: vid,
      title: clean(tm[1]),
      cover: pic,
      remarks: rm ? clean(rm[1]) : "",
      duration: "",
      tags: []
    });
  }
  return vods;
}
function pagecount(html, cur) {
  let mx = cur;
  // 分页链接可能是 /type/tv/1062/ 或 /type/tv/guochan/346/（带子分类段）
  const re = /\/type\/(?:[^\/]+\/)+(\d+)\//g;
  let m;
  while ((m = re.exec(html || "")) !== null) {
    const n = parseInt(m[1], 10);
    if (isFinite(n) && n > mx) mx = n;
  }
  return mx;
}
function home() {
  const html = __syncAwait(fetchText(HOST + "/"));
  const items = parseCards(html).slice(0, 30);
  return {
    categories: CLASSES.slice(),
    items: items,
    hasMore: items.length > 0
  };
}
function category(arg) {
  const pg = Math.max(1, intVal(arg && arg.page, 1));
  const tid = str(arg && arg.id) || "tv";
  // 子分类（filters cate）：/type/tv/guochan/2/；无则 /type/tv/2/
  const sub = str(arg && arg.sub).replace(/[^a-z0-9-]/gi, "");
  const url = sub ? HOST + "/type/" + tid + "/" + sub + "/" + pg + "/" : HOST + "/type/" + tid + "/" + pg + "/";
  const html = __syncAwait(fetchText(url));
  const items = parseCards(html);
  const total = pagecount(html, pg);
  return {
    items: items,
    hasMore: pg < total && items.length > 0
  };
}
function search(arg) {
  const keyword = str(arg && arg.keyword).trim();
  if (!keyword) throw host.error("E_PARSE", "搜索关键词为空");
  const url = HOST + "/search/?wd=" + encodeURIComponent(keyword);
  const html = __syncAwait(fetchText(url));
  const items = parseCards(html);
  return {
    items: items,
    hasMore: false
  };
}
function detail(arg) {
  const raw = str(arg && arg.id);
  const vid = raw.replace(/^\/+|\/+$/g, "");
  if (!vid) throw host.error("E_PARSE", "详情 id 为空");
  const url = HOST + "/" + vid + "/";
  const html = __syncAwait(fetchText(url));
  if (!html) throw host.error("E_NETWORK", "详情页取不到内容");
  let title = vid;
  const tm = /<h2[^>]*>([\s\S]*?)<\/h2>/i.exec(html);
  if (tm) title = clean(tm[1].replace(/<span[^>]*>[\s\S]*?<\/span>/g, ""));
  let pic = "";
  const pm = /data-original="([^"]+)"/.exec(html);
  if (pm) pic = absUrl(pm[1]);
  if (pic.indexOf("load.gif") >= 0) pic = "";
  let desc = "";
  let dm = /剧情简介<\/h3>[\s\S]{0,400}?<p[^>]*>([^<]{10,})<\/p>/i.exec(html);
  if (!dm) dm = /剧情简介[：:\s]*([^<]{10,})/.exec(html);
  if (!dm) dm = /<span>简介：<\/span>([\s\S]*?)<\/li>/i.exec(html);
  if (dm) desc = clean(dm[1]);
  let actors = [];
  const am = /<span>主演：<\/span>([\s\S]*?)<\/li>/i.exec(html);
  if (am) {
    actors = clean(am[1]).split(/[,，、]/).map(function (s) { return s.trim(); }).filter(function (s) { return !!s; });
  }
  // 演员只有纯文本、无演员页链接：cast 的 actor 直接用名字（前端撳演员时退回以名搜寻）
  const cast = [];
  const seenCast = {};
  for (let i = 0; i < actors.length && cast.length < 30; i++) {
    const nm = actors[i];
    if (seenCast[nm]) continue;
    seenCast[nm] = true;
    cast.push({ name: nm, actor: nm });
  }
  let genres = [];
  const gm = /<span>类型：<\/span>([^<]+)<\/li>/i.exec(html);
  if (gm) {
    genres = clean(gm[1]).split(/[,，、]/).map(function (s) { return s.trim(); }).filter(function (s) { return !!s; });
  }
  let remarks = "";
  const sm = /<span>状态：<\/span><em>([^<]+)<\/em>/.exec(html);
  if (sm) remarks = clean(sm[1]);
  let year = "";
  const ym = /<span>年份：<\/span>\s*(\d{4})/.exec(html);
  if (ym) year = ym[1];
  let area = "";
  const arm = /<span>地区：<\/span>\s*([^<]+)/.exec(html);
  if (arm) area = clean(arm[1]);
  const tabNames = [];
  const tbm = /<div class="tabs">([\s\S]*?)<\/div>/i.exec(html);
  if (tbm) {
    const are = /<a[^>]*>(?:<i[^>]*><\/i>)?([^<]+)<\/a>/g;
    let a;
    while ((a = are.exec(tbm[1])) !== null) tabNames.push(clean(a[1]));
  }
  const lines = [];
  const blockRe = /<div class="row"[^>]*>([\s\S]*?)<\/div>/gi;
  let block;
  let idx = 0;
  while ((block = blockRe.exec(html)) !== null) {
    const inner = block[1];
    const eps = [];
    const seen = {};
    const linkRe = /href="([^"]+)"[^>]*>([^<]+)<\/a>/g;
    let lm;
    while ((lm = linkRe.exec(inner)) !== null) {
      let href = str(lm[1]).trim();
      let isPan = false;
      for (let i = 0; i < PAN_DOMAINS.length; i++) {
        if (href.indexOf(PAN_DOMAINS[i]) >= 0) {
          isPan = true;
          break;
        }
      }
      if (isPan) continue;
      if (!href || href.indexOf("javascript") === 0 || seen[href] || href.indexOf("heji") >= 0) continue;
      if (href === "/" || href.indexOf("/type/") === 0 || href.indexOf("/detail/") === 0) continue;
      seen[href] = true;
      const nm = clean(lm[2]);
      if (!nm) continue;
      eps.push({
        id: absUrl(href),
        name: nm
      });
    }
    if (eps.length) {
      const name = idx < tabNames.length && tabNames[idx] ? tabNames[idx] : "线路" + (idx + 1);
      lines.push({
        name: name,
        episodes: eps
      });
    }
    idx++;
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
  const tags = genres.slice();
  return {
    id: vid,
    title: title,
    cover: pic,
    desc: desc,
    year: year,
    area: area,
    remarks: remarks,
    tags: tags,
    actors: actors,
    cast: cast,
    lines: lines
  };
}
function b64DecodeLoose(v) {
  try {
    return host.codec.base64Decode(str(v));
  } catch (e) {
    return "";
  }
}
function extractStream(html) {
  if (!html) return "";
  let m = /var player_aaaa\s*=\s*(\{[\s\S]*?\})/.exec(html);
  if (m) {
    try {
      const data = JSON.parse(m[1]);
      const u = str(data.url || "");
      if (u.indexOf(".m3u8") >= 0 || u.indexOf(".mp4") >= 0) return u;
    } catch (e) {}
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
    } catch (e) {}
  }
  const iframeRe = /<iframe[^>]+src="([^"]+)"/g;
  let im;
  while ((im = iframeRe.exec(html)) !== null) {
    const src = im[1];
    const qi = src.indexOf("?");
    if (qi < 0) continue;
    const pairs = src.slice(qi + 1).split("&");
    for (let i = 0; i < pairs.length; i++) {
      const eq = pairs[i].indexOf("=");
      if (eq < 0) continue;
      const k = pairs[i].slice(0, eq);
      const v = pairs[i].slice(eq + 1);
      if (k === "url" || k === "u" || k === "play" || k === "src") {
        const dec = b64DecodeLoose(v);
        if (dec.indexOf("http") === 0 && (dec.indexOf(".m3u8") >= 0 || dec.indexOf(".mp4") >= 0)) return dec;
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
  const raw = str(arg && arg.episodeId || arg && arg.id).trim();
  if (!raw) throw host.error("E_PARSE", "播放 id 为空");
  const page = raw.indexOf("http") === 0 ? raw : absUrl(raw);
  let url = "";
  if (raw.indexOf(".m3u8") >= 0 || raw.indexOf(".mp4") >= 0) {
    url = raw;
  } else {
    const html = __syncAwait(fetchText(page));
    url = extractStream(html);
    if (!url && html) {
      const im = /<iframe[^>]+src="([^"]+)"/.exec(html);
      if (im) {
        const src = absUrl(im[1]);
        const html2 = __syncAwait(fetchText(src, page));
        url = extractStream(html2);
      }
    }
  }
  if (!url) throw host.error("E_PARSE", "播放页未提取到流地址");
  if (url.indexOf("http://") === 0) url = "https://" + url.slice(7);
  const isHls = url.indexOf(".m3u8") >= 0;
  // 主列表先解析到第一条子列表再返回，播放器少跳一层、避开多跳超时；失败保留主列表。
  if (isHls) {
    try {
      const pl = __syncAwait(fetchText(url, page));
      if (pl && pl.indexOf("#EXT-X-STREAM-INF") >= 0) {
        const ls = pl.split(/\r?\n/).map(function (s) {
          return s.trim();
        }).filter(function (s) {
          return s && s.charAt(0) !== "#";
        });
        if (ls.length) url = host.url.resolve(url, ls[0]);
      }
    } catch (e) {}
  }
  return {
    streams: [{
      url: url,
      format: isHls ? "hls" : "video",
      headers: {
        "User-Agent": UA,
        "Referer": page
      },
      name: "星空影院"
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
var __idjSourceName = "星空影院";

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
  // 集数只显示纯数字：第01集 -> "1"；正片/HD中字等非数字名原样保留
  var raw = String((ep && (ep.name || ep.title || ep.episodeName)) || "");
  var m = /^第\s*0*(\d+)\s*集$/.exec(raw);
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
  var lines = raw.lines || raw.routes || [];
  var index = 0;
  // 多线路同一集去重：各线路是同一批集数的不同播放源（如 /play/140685-1-N/、-2-N/、-3-N/、-4-N/），
  // 全部摊平成一个列表会把同一集重复 3-4 次，总集数虚增（如 55 集变 220 集）。
  // 以归一化后的集数标题去重，同一标题只保留首次出现的线路，集数与站方单线路一致。
  var seenTitle = {};
  for (var li = 0; li < lines.length; li++) {
    var line = lines[li] || {};
    var lineName = String(line.name || line.title || line.line || ("线路 " + (li + 1)));
    var episodes = line.episodes || line.videos || line.list || [];
    for (var ei = 0; ei < episodes.length; ei++) {
      var episode = episodes[ei] || {};
      var key = episode.id != null ? episode.id : episode.url;
      if (key == null || key === "") continue;
      var epTitle = __idjEpisodeName(episode, index);
      if (seenTitle[epTitle]) continue;
      seenTitle[epTitle] = true;
      index += 1;
      chapters.push({
        id: host.chapterId(sourceId, String(index)),
        source: host.source,
        title: epTitle,
        name: epTitle,
        currentEpisode: index,
        episode: index,
        videoUrl: JSON.stringify({ e: String(key), l: lineName }),
        referer: String(raw.referer || raw.pageUrl || "")
      });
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
  if (raw.remarks) drama.remark = String(raw.remarks);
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

// —— 筛选：站方分类页只有一个「类别」筛选组（路径段子分类），无排序参数 ——
// tv/variety/cartoon 是地区向，movie 是题材向；选项与 2026-12-11 实测站方链接 1:1。
// 子分类分页形如 /type/tv/guochan/2/；搜寻页无筛选，不接 filters。
var __idjCateOptions = {
  tv: [
    { id: "", name: "全部" },
    { id: "guochan", name: "国产" },
    { id: "xianggang", name: "香港" },
    { id: "taiwan", name: "台湾" },
    { id: "oumei", name: "欧美" },
    { id: "hanguo", name: "韩国" },
    { id: "riben", name: "日本" },
    { id: "taiguo", name: "泰国" },
    { id: "haiwai", name: "海外" }
  ],
  movie: [
    { id: "", name: "全部" },
    { id: "dongzuo", name: "动作" },
    { id: "xiju", name: "喜剧" },
    { id: "kehuan", name: "科幻" },
    { id: "kongbu", name: "恐怖" },
    { id: "aiqing", name: "爱情" },
    { id: "juqing", name: "剧情" },
    { id: "zhanzheng", name: "战争" },
    { id: "jilu", name: "记录片" },
    { id: "fanzui", name: "犯罪" },
    { id: "maoxian", name: "冒险" },
    { id: "xuanyi", name: "悬疑" }
  ],
  variety: [
    { id: "", name: "全部" },
    { id: "dalu", name: "大陆" },
    { id: "gangtai", name: "港台" },
    { id: "rihan", name: "日韩" },
    { id: "oumei", name: "欧美" }
  ],
  cartoon: [
    { id: "", name: "全部" },
    { id: "guochan", name: "国产" },
    { id: "riben", name: "日本" },
    { id: "oumei", name: "欧美" },
    { id: "dianying", name: "电影" }
  ]
};

function __idjFilters(category) {
  var table = __idjCateOptions[String(category || "")];
  if (!table) return [];
  return [{ id: "cate", name: "类别", options: table.slice() }];
}

function __idjPickedCate(category, filtersObj) {
  if (!filtersObj || typeof filtersObj !== "object") return "";
  var table = __idjCateOptions[String(category || "")];
  if (!table) return "";
  var value = filtersObj.cate;
  if (typeof value !== "string" || value === "") return "";
  for (var i = 0; i < table.length; i++) {
    if (table[i].id === value) return value;
  }
  return "";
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

  catalogPage: function (page, category, filtersObj) {
    var type = category === undefined || category === null ? "" : String(category);
    if (!type) {
      var list = __idjCategories(false);
      type = list.length ? list[0].id : "";
    }
    var sub = __idjPickedCate(type, filtersObj);
    var arg = { id: type, category: type, page: Number(page) || 1 };
    if (sub) arg.sub = sub;
    var result = __idjCall("category", arg);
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
  },

  filters: __idjFilters
};

})(__idj.host, __idj.SyncPromise, __idj.syncAwait, __idj.syncCall, __idj.syncCatch, __idj.syncThen, __idj.syncFinally, __idjSetTimeout, __idjNoop, __idjNoop, __idjNoop, __idjAtob, __idjBtoa);
