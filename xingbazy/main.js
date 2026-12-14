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
// 杏吧资源 — idj1 plugin (ported 1:1 from the builtin py spider xingbazy)
// Site API: https://xingba111.com/api.php/provide/vod/at/json (MacCMS resource
// API, JSON first, XML fallback exactly like the py _fetch).
// List responses may lack vod_pic; missing covers are enriched through one
// detail call, exactly like the py _enrich.
// Play: detail vod_play_url entries are direct streams (s8m3u8 -> .m3u8 on
// *.xbv2608.com); playerContent in the py just passes the URL through. The
// handed-out index.m3u8 is a master playlist, pre-resolved to its variant
// sub-playlist inside play (fallback to the original URL on any failure).
// The site is slow (~26-40s per API call), so the timeout is 60s like the py.

const BASE = "https://xingba111.com";
const API_JSON = BASE + "/api.php/provide/vod/at/json";
const API_XML = BASE + "/api.php/provide/vod/at/xml";
const KEY = "xingbazy";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";
const TIMEOUT = 60000;
const FALLBACK_CATS = [["1", "视频一区"], ["54", "日韩无码"], ["55", "国产主播"], ["56", "视频三区"], ["57", "日韩精品"], ["58", "欧美劲爆"], ["59", "成人动漫"], ["60", "自拍偷拍"], ["61", "伦理影片"], ["62", "中文字幕"], ["63", "人妻系列"], ["64", "制服诱惑"], ["65", "强奸乱伦"], ["66", "AV明星"], ["68", "SM重味"], ["69", "视频二区"], ["70", "巨乳尤物"], ["71", "颜射系列"], ["72", "口交视频"], ["73", "自慰系列"], ["74", "教师学生"], ["75", "群P换妻"], ["76", "AI换脸"], ["78", "AV解说"], ["79", "视频四区"], ["80", "吃瓜黑料"], ["81", "酒店探花"], ["82", "直播裸聊"], ["83", "反差母狗"], ["84", "颜值正义"], ["85", "熟女少妇"], ["86", "人兽乱交"], ["89", "国产传媒"], ["90", "视频五区"], ["91", "野战车震"], ["92", "SM调教"], ["93", "家庭乱伦"], ["94", "百合女同"], ["95", "学生空姐"], ["96", "撸管必看"], ["97", "偷情少妇"]];
// 內容圍欄已取消（2026-12-10 用戶批准加返）：1.0.442 曾圍 60/76/80/81/82/86
//（AI 換臉／吃瓜黑料／偷拍／探花／人獸），用戶同日批准全部加返；
// EXCLUDED_IDS 同 DROP_WORDS 恢復原作者版本（只擋博彩類名）。
const EXCLUDED_IDS = [];
// 空容器分類（2026-12-10 實測 live API：total 皆為 0，站方本身無片）：
// 「视频一区／二区／三区／四区／五区」只係分區容器，片全部喺子分類；
// 剔走佢哋，目錄預設先會落喺有片嘅分類（54 日韩无码），唔會一入嚟就空白頁。
const EMPTY_ZONE_IDS = ["1", "56", "69", "79", "90"];
const DROP_WORDS = ["游戏", "棋牌", "博彩", "彩票", "赌"];
function str(value) {
  if (value == null) return "";
  return String(value).trim();
}
function intValue(value, fallback) {
  const n = parseInt(value, 10);
  return isFinite(n) ? n : fallback;
}
function normPg(pg) {
  const n = intValue(pg, 1);
  return n >= 1 ? n : 1;
}
function headers() {
  return {
    "User-Agent": UA,
    "Accept": "application/json,text/xml,text/html,*/*",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
    "Referer": BASE + "/"
  };
}
function getText(url) {
  let lastError = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const resp = __syncAwait(host.http.get(url, {
        headers: headers(),
        timeout: TIMEOUT
      }));
      if (resp.status === 200 || resp.status === 206) return resp.body || "";
      lastError = new Error("HTTP " + resp.status);
    } catch (error) {
      lastError = error;
    }
  }
  if (lastError) host.log("xingbazy getText failed", url, String(lastError && lastError.message));
  return "";
}

// ---------- record normalization (py _norm_json_record / _norm_xml_record) ----------

function normJsonRecord(item) {
  return {
    vod_id: str(item.vod_id),
    vod_name: str(item.vod_name),
    vod_pic: str(item.vod_pic),
    vod_remarks: str(item.vod_remarks),
    type_id: str(item.type_id),
    type_name: str(item.type_name),
    vod_actor: str(item.vod_actor),
    vod_director: str(item.vod_director),
    vod_year: str(item.vod_year),
    vod_area: str(item.vod_area),
    vod_content: str(item.vod_content || item.vod_blurb),
    vod_class: str(item.vod_class),
    vod_play_from: str(item.vod_play_from),
    vod_play_url: str(item.vod_play_url)
  };
}
function parseJson(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    return null;
  }
  if (!data || typeof data !== "object" || !("list" in data)) return null;
  const records = [];
  for (const item of data.list || []) {
    if (item && typeof item === "object") records.push(normJsonRecord(item));
  }
  const cats = [];
  for (const item of data.class || []) {
    if (!item || typeof item !== "object") continue;
    const tid = str(item.type_id);
    const name = str(item.type_name);
    if (tid && name) cats.push([tid, name]);
  }
  return {
    list: records,
    "class": cats,
    page: intValue(data.page, 1),
    pagecount: intValue(data.pagecount, 0),
    total: intValue(data.total, 0)
  };
}

// ---------- minimal MacCMS XML parsing (py _parse_xml equivalent) ----------

function xmlUnescape(s) {
  return String(s || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (m, n) => String.fromCharCode(parseInt(n, 10))).replace(/&amp;/g, "&").trim();
}
function xmlTag(block, tag) {
  const m = new RegExp("<" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + tag + ">").exec(block);
  return m ? xmlUnescape(m[1]) : "";
}
function xmlAttr(tagText, name) {
  const m = new RegExp(name + "\\s*=\\s*\"([^\"]*)\"").exec(tagText || "");
  return m ? m[1].trim() : "";
}
function parseXml(text) {
  if (!text || !/<rss[\s>]/.test(text)) return null;
  const cats = [];
  const classMatch = /<class(?:\s[^>]*)?>([\s\S]*?)<\/class>/.exec(text);
  if (classMatch) {
    const tyRe = /<ty\s+([^>]*)>([\s\S]*?)<\/ty>/g;
    let m;
    while ((m = tyRe.exec(classMatch[1])) !== null) {
      const tid = xmlAttr(m[1], "id");
      const name = xmlUnescape(m[2]);
      if (tid && name) cats.push([tid, name]);
    }
  }
  let page = 1,
    pagecount = 0,
    total = 0;
  const records = [];
  const listMatch = /<list\s+([^>]*)>([\s\S]*?)<\/list>/.exec(text);
  if (listMatch) {
    page = intValue(xmlAttr(listMatch[1], "page"), 1);
    pagecount = intValue(xmlAttr(listMatch[1], "pagecount"), 0);
    total = intValue(xmlAttr(listMatch[1], "recordcount"), 0);
    const videoRe = /<video(?:\s[^>]*)?>([\s\S]*?)<\/video>/g;
    let vm;
    while ((vm = videoRe.exec(listMatch[2])) !== null) {
      const block = vm[1];
      const playFrom = [];
      const playUrl = [];
      const dlMatch = /<dl(?:\s[^>]*)?>([\s\S]*?)<\/dl>/.exec(block);
      if (dlMatch) {
        const ddRe = /<dd\s+([^>]*)>([\s\S]*?)<\/dd>/g;
        let dm;
        while ((dm = ddRe.exec(dlMatch[1])) !== null) {
          playFrom.push(xmlAttr(dm[1], "flag"));
          playUrl.push(xmlUnescape(dm[2]));
        }
      }
      records.push({
        vod_id: xmlTag(block, "id"),
        vod_name: xmlTag(block, "name"),
        vod_pic: xmlTag(block, "pic"),
        vod_remarks: xmlTag(block, "note") || xmlTag(block, "state"),
        type_id: xmlTag(block, "tid"),
        type_name: xmlTag(block, "type"),
        vod_actor: xmlTag(block, "actor"),
        vod_director: xmlTag(block, "director"),
        vod_year: xmlTag(block, "year"),
        vod_area: xmlTag(block, "area"),
        vod_content: xmlTag(block, "des"),
        vod_class: xmlTag(block, "type"),
        vod_play_from: playFrom.join("$$$"),
        vod_play_url: playUrl.join("$$$")
      });
    }
  }
  return {
    list: records,
    "class": cats,
    page: page,
    pagecount: pagecount,
    total: total
  };
}

// ---------- data loading (py _fetch equivalent: JSON first, XML fallback) ----------

function fetchData(params) {
  const qs = host.url.encodeForm(params);
  const text = __syncAwait(getText(API_JSON + "?" + qs));
  const parsed = text ? parseJson(text) : null;
  if (parsed !== null && (parsed.list.length || parsed["class"].length)) return parsed;
  if (parsed !== null && params.ac === "detail") return parsed;
  const xmlText = __syncAwait(getText(API_XML + "?" + qs));
  const xmlParsed = xmlText ? parseXml(xmlText) : null;
  if (xmlParsed !== null) return xmlParsed;
  return {
    list: [],
    "class": [],
    page: 1,
    pagecount: 0,
    total: 0
  };
}

// ---------- categories (py _keep_cat / _classes, flag filter copied as-is) ----------

function keepCat(tid, name) {
  if (EXCLUDED_IDS.indexOf(tid) >= 0) return false;
  if (EMPTY_ZONE_IDS.indexOf(tid) >= 0) return false;
  for (const word of DROP_WORDS) {
    if (name.indexOf(word) >= 0) return false;
  }
  return true;
}
function classes(live) {
  const out = [];
  const seen = new Set();
  for (const pair of live || []) {
    const tid = pair[0],
      name = pair[1];
    if (seen.has(tid)) continue;
    if (!keepCat(tid, name)) continue;
    seen.add(tid);
    out.push({
      id: tid,
      name: name
    });
  }
  if (out.length) return out;
  for (const pair of FALLBACK_CATS) {
    const tid = pair[0],
      name = pair[1];
    if (seen.has(tid)) continue;
    if (!keepCat(tid, name)) continue;
    seen.add(tid);
    out.push({
      id: tid,
      name: name
    });
  }
  return out;
}

// ---------- enrich (py _enrich: fill missing covers via one detail call) ----------

function enrich(records) {
  const need = records.filter(r => r.vod_id && !r.vod_pic);
  if (!need.length) return records;
  const ids = need.map(r => r.vod_id).join(",");
  const data = __syncAwait(fetchData({
    ac: "detail",
    ids: ids
  }));
  const byId = {};
  for (const item of data.list || []) {
    if (item.vod_id) byId[item.vod_id] = item;
  }
  for (const record of records) {
    const extra = byId[record.vod_id || ""];
    if (extra) {
      if (!record.vod_pic && extra.vod_pic) record.vod_pic = extra.vod_pic;
      if (!record.vod_remarks && extra.vod_remarks) record.vod_remarks = extra.vod_remarks;
    }
  }
  return records;
}

// ---------- cards (py _card / _cards) ----------

function card(record) {
  const vid = str(record.vod_id);
  const name = str(record.vod_name);
  if (!vid || !name) return null;
  // 空容器／博彩分類嘅片唔出（目錄／搜尋／首頁共用 choke point）。
  if (!keepCat(str(record.type_id), str(record.type_name))) return null;
  // tag（2026-12-10 補）：原版 tags 係空陣列，IDJ 適配層又漏咗傳 tags，
  // App 內乜 tag 都見唔到。宜家用分類名做 tag（vod_class 唔同先再加）。
  const tags = [];
  const typeName = str(record.type_name);
  if (typeName) tags.push(typeName);
  const vodClass = str(record.vod_class);
  if (vodClass && vodClass !== typeName) tags.push(vodClass);
  const item = {
    id: vid,
    title: name,
    remarks: str(record.vod_remarks),
    tags: tags
  };
  const pic = str(record.vod_pic);
  if (pic) item.cover = pic;
  return item;
}
function cards(records) {
  const out = [];
  for (const record of records || []) {
    const c = card(record);
    if (c) out.push(c);
  }
  return out;
}
function stripHtml(text) {
  let t = String(text || "").replace(/<[^>]*>/g, " ");
  t = t.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ");
  t = t.replace(/&#(\d+);/g, (m, n) => String.fromCharCode(parseInt(n, 10)));
  return t.replace(/\s+/g, " ").trim();
}

// ---------- master playlist pre-resolve ----------

// The s8m3u8 line hands out a master playlist (#EXT-X-STREAM-INF pointing at
// a variant sub-playlist). Resolve it to the first variant here so the host
// player receives a media playlist directly. Any failure falls back to the
// original URL.
function resolveMaster(url, streamHeaders) {
  try {
    const resp = __syncAwait(host.http.get(url, {
      headers: streamHeaders,
      timeout: TIMEOUT
    }));
    if (resp.status !== 200 && resp.status !== 206) return url;
    const text = resp.body || "";
    if (text.indexOf("#EXT-X-STREAM-INF") < 0) return url;
    const lines = text.split(/\r?\n/).map(s => s.trim());
    for (const line of lines) {
      if (line && line.charAt(0) !== "#") {
        return host.url.resolve(url, line);
      }
    }
    return url;
  } catch (error) {
    host.log("xingbazy resolveMaster failed", url, String(error && error.message));
    return url;
  }
}

// ---------- idj1 contract ----------

function home() {
  const data = __syncAwait(fetchData({
    ac: "list",
    pg: 1
  }));
  const cats = classes(data["class"] || []);
  const records = __syncAwait(enrich(data.list || []));
  return {
    categories: cats,
    items: cards(records),
    hasMore: (data.pagecount || 0) > 1
  };
}
function category(arg) {
  const pg = normPg(arg && arg.page);
  const tid = str(arg && arg.id);
  const params = {
    ac: "list",
    pg: pg
  };
  if (tid) params.t = tid;
  const data = __syncAwait(fetchData(params));
  const records = __syncAwait(enrich(data.list || []));
  return {
    items: cards(records),
    hasMore: pg < (data.pagecount || 0)
  };
}
function search(arg) {
  const pg = normPg(arg && arg.page);
  const keyword = str(arg && arg.keyword);
  const data = __syncAwait(fetchData({
    ac: "list",
    wd: keyword,
    pg: pg
  }));
  const records = __syncAwait(enrich(data.list || []));
  return {
    items: cards(records),
    hasMore: pg < (data.pagecount || 0)
  };
}
function detail(arg) {
  const vid = str(arg && arg.id);
  if (!vid) throw host.error("E_PARSE", "missing id");
  const data = __syncAwait(fetchData({
    ac: "detail",
    ids: vid
  }));
  const records = data.list || [];
  if (!records.length) throw host.error("E_PARSE", "detail not found");
  const record = records[0];
  // 守門：直入詳情（例如同名劇／歷史）都要驗分類，空容器／博彩分類拒絕。
  if (!keepCat(str(record.type_id), str(record.type_name))) throw host.error("E_PARSE", "该内容不在收录范围");
  const name = str(record.vod_name);
  if (!name) throw host.error("E_PARSE", "detail has no title");
  const froms = str(record.vod_play_from).split("$$$");
  const urls = str(record.vod_play_url).split("$$$");
  const lines = [];
  for (let i = 0; i < urls.length; i++) {
    const group = urls[i];
    if (!group) continue;
    const episodes = [];
    for (const part of group.split("#")) {
      if (!part) continue;
      let epName = "";
      let epUrl = part;
      const idx = part.indexOf("$");
      if (idx >= 0) {
        epName = part.slice(0, idx);
        epUrl = part.slice(idx + 1);
      }
      epUrl = epUrl.trim();
      if (!epUrl) continue;
      episodes.push({
        id: epUrl,
        name: epName || "第" + (episodes.length + 1) + "集"
      });
    }
    if (episodes.length) {
      lines.push({
        name: (froms[i] || "").trim() || "线路" + (lines.length + 1),
        episodes: episodes
      });
    }
  }
  const tags = [];
  const typeName = str(record.type_name);
  if (typeName) tags.push(typeName);
  const vodClass = str(record.vod_class);
  if (vodClass && vodClass !== typeName) tags.push(vodClass);
  const parts = [];
  const content = stripHtml(record.vod_content);
  if (content) parts.push(content);
  const actor = str(record.vod_actor);
  if (actor) parts.push("演员：" + actor);
  const director = str(record.vod_director);
  if (director) parts.push("导演：" + director);
  const year = str(record.vod_year);
  if (year) parts.push("年份：" + year);
  const area = str(record.vod_area);
  if (area) parts.push("地区：" + area);
  const remarks = str(record.vod_remarks);
  if (remarks) parts.push("备注：" + remarks);
  const out = {
    id: vid,
    title: name,
    desc: parts.join("\n"),
    tags: tags,
    lines: lines
  };
  const pic = str(record.vod_pic);
  if (pic) out.cover = pic;
  return out;
}
function play(arg) {
  let raw = str(arg && arg.episodeId || arg && arg.id);
  // py playerContent: if the id carries "name$url", keep only the part
  // after the last "$".
  if (raw.indexOf("$") >= 0) raw = raw.slice(raw.lastIndexOf("$") + 1).trim();
  if (raw.indexOf("http") !== 0) throw host.error("E_PARSE", "no stream url");
  // py only hands https streams to the host; a non-https URL would be
  // dropped by the host, so surface it as an error instead.
  if (raw.indexOf("https://") !== 0) throw host.error("E_PARSE", "stream is not https");
  const streamHeaders = {
    "User-Agent": UA,
    "Referer": BASE + "/"
  };
  const isHls = /\.m3u8($|\?)/i.test(raw);
  let url = raw;
  if (isHls) url = __syncAwait(resolveMaster(raw, streamHeaders));
  return {
    streams: [{
      url: url,
      format: isHls ? "hls" : "video",
      headers: streamHeaders,
      name: "杏吧资源"
    }]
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
var __idjSourceName = "杏吧资源";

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
  // tag（2026-12-10 補）：原版 card() tags 係空陣列，呢度又冇傳 tags，
  // 目錄／搜尋卡片乜 tag 都見唔到；宜家原樣傳返畀 App（List<String>）。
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
  return String((ep && (ep.name || ep.title || ep.episodeName)) || ("第 " + (index + 1) + " 集"));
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
  // tag（2026-12-10 補）：detail() 本身有 tags（分類名＋vod_class），
  // 但呢度之前漏咗傳，詳情頁見唔到 tag；宜家傳返畀 App。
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

  catalogPage: function (page, category) {
    var type = category === undefined || category === null ? "" : String(category);
    if (!type) {
      var list = __idjCategories(false);
      type = list.length ? list[0].id : "";
    }
    var result = __idjCall("category", { id: type, category: type, page: Number(page) || 1 });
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
