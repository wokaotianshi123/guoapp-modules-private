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
// yaguo - idj1 plugin (rewritten from built-in py spider yaguo)
// API app: BASE https://app.whjzjx.cn, login https://u.shytkjgs.com/user/v1/account/login
// Flow mirrors the py spider 1:1: device login -> token (cached 6h) ->
// classes / home_page / ranking / detail / search; detail episodes already
// carry direct media URLs, play returns them as-is (master m3u8 pre-resolved).

const BASE_URL = "https://app.whjzjx.cn";
const LOGIN_URL = "https://u.shytkjgs.com/user/v1/account/login";
const DEVICE = "24250683a3bdb3f118dff25ba4b1cba1a";
const VERSION_NAME = "3.8.3.1";
const TOKEN_TTL_MS = 6 * 3600 * 1000;
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const TIMEOUT = 58000;
const RETRIES = 3;
const FALLBACK_CATS = [{
  id: "1",
  name: "剧场"
}, {
  id: "9",
  name: "榜单"
}];
let memToken = "";
let memTokenExp = 0;
function str(value) {
  if (value == null) return "";
  return String(value);
}
function txt(value) {
  if (value == null) return "";
  if (typeof value === "string") return value.trim();
  return String(value).trim();
}
function intValue(value) {
  const n = parseInt(value, 10);
  return isFinite(n) ? n : 0;
}
function firstText(obj, keys) {
  if (!obj || typeof obj !== "object") return "";
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number" && isFinite(v)) return String(v);
  }
  return "";
}
function httpJson(url, opts) {
  opts = opts || {};
  const method = opts.method || "GET";
  const headers = {
    "User-Agent": UA,
    "Accept": "application/json, */*"
  };
  if (opts.headers) {
    for (const k of Object.keys(opts.headers)) headers[k] = opts.headers[k];
  }
  let body = "";
  if (opts.data != null) {
    body = JSON.stringify(opts.data);
    headers["Content-Type"] = "application/json";
  }
  for (let attempt = 0; attempt < RETRIES; attempt++) {
    try {
      const resp = __syncAwait(host.http.request({
        url: url,
        method: method,
        headers: headers,
        body: body,
        timeout: TIMEOUT
      }));
      if (resp.status === 200 && resp.body) {
        try {
          const obj = JSON.parse(resp.body);
          if (obj && typeof obj === "object") return obj;
        } catch (e) {
          return null;
        }
      }
    } catch (e) {
      // retry below
    }
    // immediate retry; the host sandbox has no timers
  }
  return null;
}
function extractToken(body) {
  if (!body || typeof body !== "object") return "";
  let t = firstText(body, ["token", "access_token", "accessToken"]);
  if (t) return t;
  const data = body.data;
  if (data && typeof data === "object") {
    t = firstText(data, ["token", "access_token", "accessToken"]);
  }
  return t;
}
function getToken() {
  const now = Date.now();
  if (memToken && now < memTokenExp) return memToken;
  try {
    const saved = host.storage.get("yaguo_token");
    const savedExp = parseInt(host.storage.get("yaguo_token_exp") || "0", 10);
    if (saved && isFinite(savedExp) && now < savedExp) {
      memToken = saved;
      memTokenExp = savedExp;
      return memToken;
    }
  } catch (e) {
    // storage optional
  }
  const body = __syncAwait(httpJson(LOGIN_URL, {
    method: "POST",
    headers: {
      "platform": "1"
    },
    data: {
      device: DEVICE
    }
  }));
  const token = extractToken(body);
  if (token) {
    memToken = token;
    memTokenExp = now + TOKEN_TTL_MS;
    try {
      host.storage.set("yaguo_token", token);
      host.storage.set("yaguo_token_exp", String(memTokenExp));
    } catch (e) {
      // ignore
    }
  }
  return token;
}
function apiHeaders(token) {
  return {
    "Referer": BASE_URL + "/",
    "authorization": token,
    "platform": "1",
    "version_name": VERSION_NAME
  };
}
function apiGet(path, query) {
  const token = __syncAwait(getToken());
  if (!token) return null;
  let url = BASE_URL + path;
  if (query) {
    const qs = host.url.encodeForm(query);
    if (qs) url += "?" + qs;
  }
  return httpJson(url, {
    headers: apiHeaders(token)
  });
}
function apiSearch(keyword) {
  const token = __syncAwait(getToken());
  if (!token) return null;
  return httpJson(BASE_URL + "/v3/search", {
    method: "POST",
    headers: apiHeaders(token),
    data: {
      text: keyword
    }
  });
}
function catalogItems(rows) {
  const out = [];
  if (!Array.isArray(rows)) return out;
  for (const entry of rows) {
    if (!entry || typeof entry !== "object") continue;
    let target = entry;
    if (entry.theater && typeof entry.theater === "object" && Object.keys(entry.theater).length) {
      target = entry.theater;
    }
    const vid = firstText(target, ["id", "theater_id", "theater_parent_id"]);
    if (!vid) continue;
    const title = firstText(target, ["title", "name"]);
    if (!title) continue;
    let count = 0;
    for (const k of ["total", "total_num", "current_num"]) {
      count = intValue(target[k]);
      if (count > 0) break;
    }
    const cover = firstText(target, ["cover_url", "son_cover_url", "cover"]);
    const tagNames = [];
    const pushTag = (v) => { const s = txt(v); if (s && tagNames.indexOf(s) < 0) tagNames.push(s); };
    if (Array.isArray(target.tags)) for (const t of target.tags) if (t && typeof t === "object") pushTag(t.tag_name);
    const theme = target.theme;
    if (typeof theme === "string") pushTag(theme);
    else if (Array.isArray(theme)) for (const t of theme) pushTag(t);
    if (Array.isArray(target.classes)) for (const c of target.classes) pushTag(c);
    const badgeNames = [];
    if (Array.isArray(target.tags)) for (const t of target.tags) if (t && typeof t === "object") { const s = txt(t.tag_name); if (s && badgeNames.indexOf(s) < 0) badgeNames.push(s); }
    out.push({
      id: vid,
      title: title,
      cover: cover,
      remarks: count > 0 ? "共" + count + "集" : "",
      duration: "",
      tags: tagNames,
      badges: badgeNames
    });
  }
  return out;
}
const FALLBACK_GENRES = [{ id: "5", name: "古装" }, { id: "4", name: "都市" }, { id: "41", name: "亲情" }, { id: "7", name: "逆袭" }, { id: "15", name: "现代言情" }, { id: "37", name: "古代言情" }, { id: "25", name: "神医" }, { id: "24", name: "战神" }, { id: "40", name: "历史" }, { id: "6", name: "重生" }, { id: "8", name: "虐恋" }, { id: "17", name: "穿越" }, { id: "33", name: "甜宠" }, { id: "26", name: "赘婿" }, { id: "9", name: "萌宝" }, { id: "32", name: "脑洞" }, { id: "35", name: "玄幻" }];
let memCats = null;
function fetchCats() {
  if (memCats) return memCats;
  const resp = __syncAwait(apiGet("/cloud/v2/theater/classes"));
  const out = [];
  const seen = {};
  const pushCat = (cid, name, type, groups) => {
    if (!cid || !name || name.length > 24 || seen[cid]) return;
    seen[cid] = true;
    out.push({ id: cid, name: name, type: type || "", groups: groups || [] });
  };
  // Live shape (2026-12-11): data.list = top classes, each with
  // da_class sub-filter groups (e.g. 剧场: 频道 / 类型).
  if (resp && typeof resp === "object" && resp.data && typeof resp.data === "object" && Array.isArray(resp.data.list)) {
    for (const top of resp.data.list) {
      if (!top || typeof top !== "object") continue;
      const groups = [];
      if (Array.isArray(top.da_class)) {
        for (const g of top.da_class) {
          if (!g || typeof g !== "object" || !Array.isArray(g.list)) continue;
          const opts = [{ id: "", name: "全部" }];
          const oseen = { "": true };
          for (const entry of g.list) {
            if (!entry || typeof entry !== "object") continue;
            const oid = txt(entry.id);
            const oname = firstText(entry, ["class_name", "name"]);
            if (!oid || !oname || oseen[oid]) continue;
            oseen[oid] = true;
            opts.push({ id: oid, name: oname });
          }
          const title = txt(g.title);
          groups.push({
            id: title === "频道" ? "channel" : title === "类型" ? "genre" : title,
            name: title || "筛选",
            options: opts
          });
        }
      }
      pushCat(txt(top.id), firstText(top, ["class_name", "name"]), txt(top.type), groups);
    }
  } else if (resp && typeof resp === "object" && Array.isArray(resp.data)) {
    // Old shape: data = groups with alg_class entries.
    for (const group of resp.data) {
      if (!group || typeof group !== "object") continue;
      const classes = group.alg_class;
      if (!Array.isArray(classes)) continue;
      for (const entry of classes) {
        if (!entry || typeof entry !== "object") continue;
        pushCat(txt(entry.id), firstText(entry, ["class_name", "name"]), "1", []);
      }
    }
  }
  if (!out.length) {
    memCats = FALLBACK_CATS.map(c => ({ id: c.id, name: c.name, type: c.id === "9" ? "" : "1", groups: [] }));
    return memCats;
  }
  memCats = out;
  return out;
}
function catType(tid) {
  const cats = memCats || [];
  for (const c of cats) if (c.id === String(tid) && c.type) return String(c.type);
  const m = { "1": "1", "2": "2", "3": "3", "7": "7" };
  return m[String(tid)] || "1";
}
function fetchCatalog(tid, pg, class2) {
  if (tid === "9") {
    const resp = __syncAwait(apiGet("/cloud/v1/first_level_ranking/detail", {
      id: "1"
    }));
    if (resp && typeof resp === "object" && resp.data && typeof resp.data === "object" && Array.isArray(resp.data.list)) {
      return catalogItems(resp.data.list);
    }
    return [];
  }
  const classId = /^-?\d+$/.test(tid) ? tid : "";
  const resp = __syncAwait(apiGet("/cloud/v2/theater/home_page", {
    theater_class_id: classId,
    type: catType(tid),
    class2_ids: class2 || "0",
    page_num: String(pg),
    page_size: "24"
  }));
  if (resp && typeof resp === "object" && resp.data && typeof resp.data === "object" && Array.isArray(resp.data.list)) {
    return catalogItems(resp.data.list);
  }
  return [];
}
function normPage(pg) {
  const n = parseInt(pg, 10);
  return isFinite(n) && n >= 1 ? n : 1;
}
function normId(ids) {
  if (Array.isArray(ids)) return ids.length ? str(ids[0]) : "";
  return str(ids || "");
}
function home() {
  const cats = __syncAwait(fetchCats());
  let items = [];
  if (cats.length) items = __syncAwait(fetchCatalog(cats[0].id, 1));
  return {
    categories: cats,
    items: items,
    hasMore: false
  };
}
function category(arg) {
  const tid = normId(arg && arg.id);
  const pg = normPage(arg && arg.page);
  const cats = __syncAwait(fetchCats());
  // Only the 类型 group is wired: class2_ids takes a single id, and the
  // 频道 options (11 男生 / 12 女生) return identical sets live, so they
  // are not offered as a choice (see filters()).
  let class2 = "";
  const f = arg && arg.filters;
  if (f && typeof f === "object") {
    const v = txt(f.genre);
    if (v) {
      let ok = false;
      for (const c of cats) {
        if (c.id !== tid) continue;
        for (const g of (c.groups || [])) {
          if (g.id !== "genre") continue;
          for (const o of (g.options || [])) if (o.id === v) ok = true;
        }
      }
      if (ok) class2 = v;
    }
  }
  if (!class2 && arg && arg.class2) class2 = txt(arg.class2);
  const items = __syncAwait(fetchCatalog(tid, pg, class2));
  return {
    items: items,
    hasMore: items.length > 0
  };
}
// Filters: only 剧场 (id 1) has verified sub-filters. The 类型 group maps
// to home_page class2_ids (single id; verified live: 重生/古装 change the
// result set). No sort group: sort=/order=/order_by=/sort_type= params
// return sets indistinguishable from the unfiltered baseline (the list
// order itself shuffles between identical calls), and the top categories
// 新剧/热播剧/排行榜 are the server's sort views. The 频道 group is not
// offered: class2_ids=11 (男生) and =12 (女生) return identical 24-item
// sets live, so offering them as a choice would be dishonest.
function filters(arg) {
  const tid = normId(arg && arg.id);
  const cats = __syncAwait(fetchCats());
  let cat = null;
  if (tid) for (const c of cats) if (c.id === tid) cat = c;
  if (!cat) cat = cats.length ? cats[0] : null;
  if (!cat || cat.id !== "1") return [];
  for (const g of (cat.groups || [])) {
    if (g.id === "genre" && g.options && g.options.length > 1) {
      return [{ id: "genre", name: "类型", options: g.options.slice() }];
    }
  }
  return [{ id: "genre", name: "类型", options: [{ id: "", name: "全部" }].concat(FALLBACK_GENRES) }];
}
function search(arg) {
  const keyword = str(arg && arg.keyword);
  const resp = __syncAwait(apiSearch(keyword));
  let items = [];
  if (resp && typeof resp === "object") {
    const data = resp.data;
    let rows = null;
    if (data && typeof data === "object") {
      if (Array.isArray(data.list)) {
        rows = data.list;
      } else if (data.theater && typeof data.theater === "object" && Array.isArray(data.theater.search_data)) {
        rows = data.theater.search_data;
      }
    }
    if (Array.isArray(rows)) items = catalogItems(rows);
  }
  return {
    items: items,
    hasMore: false
  };
}
function detail(arg) {
  const sid = normId(arg && arg.id);
  if (!sid) return {
    id: "",
    title: "",
    cover: "",
    desc: "",
    tags: [],
    lines: []
  };
  const resp = __syncAwait(apiGet("/v2/theater_parent/detail", {
    theater_parent_id: sid
  }));
  let data = null;
  if (resp && typeof resp === "object" && resp.data && typeof resp.data === "object" && Object.keys(resp.data).length) {
    data = resp.data;
  }
  if (!data) return {
    id: sid,
    title: sid,
    cover: "",
    desc: "",
    tags: [],
    lines: []
  };
  const title = firstText(data, ["title", "share_title"]);
  const cover = firstText(data, ["cover_url", "share_cover"]);
  const desc = firstText(data, ["introduction", "descrip"]);
  const detailTags = [];
  const pushDetailTag = (v) => { const s = txt(v); if (s && detailTags.indexOf(s) < 0) detailTags.push(s); };
  if (Array.isArray(data.class_two)) for (const c of data.class_two) if (c && typeof c === "object") pushDetailTag(c.class_name);
  if (Array.isArray(data.tags)) for (const t of data.tags) if (t && typeof t === "object") pushDetailTag(t.tag_name);
  if (Array.isArray(data.desc_tags)) for (const t of data.desc_tags) pushDetailTag(t);
  const detailBadges = [];
  if (Array.isArray(data.tags)) for (const t of data.tags) if (t && typeof t === "object") { const s = txt(t.tag_name); if (s && detailBadges.indexOf(s) < 0) detailBadges.push(s); }
  if (Array.isArray(data.desc_tags)) for (const t of data.desc_tags) { const s = txt(t); if (s && detailBadges.indexOf(s) < 0) detailBadges.push(s); }
  const rawList = data.theaters;
  if (!Array.isArray(rawList)) {
    return {
      id: sid,
      title: title || sid,
      cover: cover,
      desc: desc,
      tags: detailTags,
      badges: detailBadges,
      lines: []
    };
  }
  const indexed = [];
  for (let i = 0; i < rawList.length; i++) {
    const entry = rawList[i];
    if (!entry || typeof entry !== "object") continue;
    const url = firstText(entry, ["son_video_url", "video_url"]);
    if (!url) continue;
    let number = 0;
    for (const k of ["num", "sort"]) {
      number = intValue(entry[k]);
      if (number > 0) break;
    }
    if (number <= 0) number = i + 1;
    // son_title is the drama title itself on every episode, so episode
    // names are plain numbers (1, 2, 3...), per the module convention.
    const epTitle = String(number);
    indexed.push({
      n: number,
      name: epTitle,
      url: url
    });
  }
  if (!indexed.length) {
    return {
      id: sid,
      title: title || sid,
      cover: cover,
      desc: desc,
      tags: detailTags,
      badges: detailBadges,
      lines: []
    };
  }
  indexed.sort((a, b) => a.n - b.n);
  return {
    id: sid,
    title: title,
    cover: cover,
    desc: desc,
    tags: detailTags,
    badges: detailBadges,
    lines: [{
      name: "在线播放",
      episodes: indexed.map(e => ({
        id: e.url,
        name: e.name
      }))
    }]
  };
}
function resolveMaster(url, headers) {
  try {
    const resp = __syncAwait(host.http.get(url, {
      headers: headers,
      timeout: TIMEOUT
    }));
    if (resp.status !== 200 || !resp.body) return url;
    const text = resp.body;
    if (text.indexOf("#EXT-X-STREAM-INF") < 0) return url;
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.indexOf("#EXT-X-STREAM-INF") === 0) {
        for (let j = i + 1; j < lines.length; j++) {
          const cand = lines[j].trim();
          if (cand && cand.charAt(0) !== "#") {
            return host.url.resolve(url, cand);
          }
        }
      }
    }
  } catch (e) {
    // fall back to the master url itself
  }
  return url;
}
function play(arg) {
  let raw = str(arg && arg.episodeId || arg && arg.id);
  if (raw.indexOf("$") >= 0) raw = raw.split("$")[1] || "";
  raw = raw.trim();
  const headers = {
    "User-Agent": UA,
    "Referer": BASE_URL + "/"
  };
  if (!/^https?:\/\//i.test(raw)) {
    throw new Error("无效的播放地址");
  }
  let url = raw;
  let format = "";
  if (/\.m3u8($|\?)/i.test(url)) {
    format = "hls";
    url = __syncAwait(resolveMaster(url, headers));
  } else if (/\.mp4($|\?)/i.test(url)) {
    format = "mp4";
  } else {
    const clean = url.split("?")[0];
    const parts = clean.split(".");
    format = parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "";
  }
  return {
    streams: [{
      url: url,
      format: format,
      headers: headers,
      name: "在线播放"
    }],
    expiresAt: Date.now() + 30 * 60 * 1000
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
var __idjSourceName = "芽果";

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
    try { host.cacheSet("idj-cats-v2", null, 0); } catch (e) {}
  }
  if (__idjCategoryCache) return __idjCategoryCache;
  if (!force) {
    try {
      var cached = host.cacheGet("idj-cats-v2");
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
    try { host.cacheSet("idj-cats-v2", JSON.stringify(out), 12 * 3600 * 1000); } catch (e) {}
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

function __idjDetail(sourceId) {
  var raw = __idjCall("detail", { id: sourceId });
  if (!raw) throw new Error("详情为空");
  var title = String(raw.title || raw.name || sourceId);
  var cover = String(raw.cover || raw.coverUrl || raw.pic || "");
  var desc = String(raw.desc || raw.intro || raw.description || "");
  var chapters = [];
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
      index += 1;
      chapters.push({
        id: host.chapterId(sourceId, String(index)),
        source: host.source,
        title: __idjEpisodeName(episode, ei),
        name: __idjEpisodeName(episode, ei),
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
  if (raw.tags && raw.tags.length) drama.tags = raw.tags.slice();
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
    var result = __idjCall("category", { id: type, category: type, page: Number(page) || 1, filters: filtersObj || null });
    return __idjPage(result);
  },

  filters: function (category) {
    var list = __idjCall("filters", { id: category == null ? "" : String(category) }, true);
    return list || [];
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
