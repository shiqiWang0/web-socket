var AoLianLogger = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
  var __async = (__this, __arguments, generator) => {
    return new Promise((resolve, reject) => {
      var fulfilled = (value) => {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      };
      var rejected = (value) => {
        try {
          step(generator.throw(value));
        } catch (e) {
          reject(e);
        }
      };
      var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
      step((generator = generator.apply(__this, __arguments)).next());
    });
  };

  // web/login.js
  var login_exports = {};
  __export(login_exports, {
    default: () => AoLianLogger
  });

  // web/http.js
  var http = {
    post: function(_0) {
      return __async(this, arguments, function* (url, data = {}, options = {}) {
        try {
          const res = yield fetch(url, {
            method: "POST",
            headers: __spreadValues({
              "Content-Type": "application/json"
            }, options.headers || {}),
            body: JSON.stringify(data)
          });
          const json = yield res.json();
          if (!res.ok) {
            throw new Error(json.message || "\u8BF7\u6C42\u5931\u8D25");
          }
          return json;
        } catch (err) {
          console.error("HTTP POST \u9519\u8BEF:", err);
          throw err;
        }
      });
    }
  };
  var http_default = http;

  // web/login.js
  var AoLianLogger = class {
    constructor() {
      __publicField(this, "socket", null);
      __publicField(this, "pluginRequestID", 0);
      __publicField(this, "pluginResponseValue", "");
      __publicField(this, "hex16", "");
      __publicField(this, "sign", "");
      __publicField(this, "resolveAuth");
      __publicField(this, "rejectAuth");
    }
    login() {
      return __async(this, null, function* () {
        return new Promise((resolve, reject) => {
          this.resolveAuth = resolve;
          this.rejectAuth = reject;
          this.connect();
        });
      });
    }
    connect() {
      var _a;
      if (this.socket) {
        (_a = this.rejectAuth) == null ? void 0 : _a.call(this, "\u5DF2\u6709\u8FDE\u63A5\u5B58\u5728");
        return;
      }
      const wsUrl = "ws://127.0.0.1:31212/";
      this.socket = new WebSocket(wsUrl);
      this.socket.onopen = () => {
        this.sendRequest("SOF_Login", { CertID: "", PassWd: "" });
      };
      this.socket.onmessage = (msg) => {
        if (typeof msg.data === "string") {
          this.handleMessage(JSON.parse(msg.data));
        }
      };
      this.socket.onclose = () => {
        this.socket = null;
      };
      this.socket.onerror = (err) => {
        var _a2;
        (_a2 = this.rejectAuth) == null ? void 0 : _a2.call(this, "WebSocket \u8FDE\u63A5\u9519\u8BEF");
      };
    }
    sendRequest(requestType, payload = {}) {
      var _a;
      this.pluginRequestID++;
      const request = __spreadValues({
        PluginRequestID: this.pluginRequestID,
        PluginRequest: requestType
      }, payload);
      (_a = this.socket) == null ? void 0 : _a.send(JSON.stringify(request));
    }
    handleMessage(resp) {
      return __async(this, null, function* () {
        var _a, _b, _c, _d, _e, _f;
        const { PluginRequest, PluginResponse, PluginResponseValue } = resp;
        if (!PluginResponseValue && PluginResponse !== "\u6210\u529F") {
          (_a = this.rejectAuth) == null ? void 0 : _a.call(this, PluginResponse || "\u63D2\u4EF6\u54CD\u5E94\u5931\u8D25");
          return;
        }
        if (PluginRequest === "SOF_Login") {
          this.sendRequest("SOF_GetUserList");
        } else if (PluginRequest === "SOF_GetUserList") {
          const value = PluginResponseValue || "";
          const len = value.length;
          const userKey = len > 38 ? value.substring(len - 38) : value;
          this.pluginResponseValue = userKey;
          this.sendRequest("SOF_ExportUserCert", { CertID: userKey });
        } else if (PluginRequest === "SOF_ExportUserCert" || PluginRequest === "SOF_ExportExChangeUserCert") {
          const hex = PluginResponseValue.replace(/(\r\n)+/g, "").replace(
            /\s+/g,
            ""
          );
          this.hex16 = encodeURIComponent(hex);
          try {
            const res = yield http_default.post(
              `http://127.0.0.1:3000/aolian/server/login?userKey=${this.hex16}`
            );
            if (res.code === 200) {
              console.log("step1: login \u2192 challenge", res);
              this.sign = res.result;
              this.sendRequest("Batch_SignData", { InData: this.sign });
            } else {
              (_b = this.rejectAuth) == null ? void 0 : _b.call(this, res.message);
            }
          } catch (err) {
            (_c = this.rejectAuth) == null ? void 0 : _c.call(this, "\u7B7E\u540D\u6311\u6218\u5931\u8D25");
          }
        } else if (PluginRequest === "Batch_SignData") {
          const str = PluginResponseValue || "";
          const pos = str.indexOf("||");
          const signChallenge = str.substring(0, pos).replace(/(\r\n)+/g, "").replace(/\s+/g, "");
          try {
            const res = yield http_default.post(
              `http://127.0.0.1:3000/aolian/server/loginVerify?userKey=${this.hex16}&challenge=${encodeURIComponent(
                this.sign
              )}&signChallenge=${encodeURIComponent(signChallenge)}`
            );
            if (res.code === 200) {
              const userInfo = res.result[0];
              (_d = this.resolveAuth) == null ? void 0 : _d.call(this, userInfo);
            } else {
              (_e = this.rejectAuth) == null ? void 0 : _e.call(this, res.message);
            }
          } catch (err) {
            (_f = this.rejectAuth) == null ? void 0 : _f.call(this, "\u8BA4\u8BC1\u8BF7\u6C42\u5931\u8D25");
          }
        }
      });
    }
    disconnect() {
      var _a;
      try {
        (_a = this.socket) == null ? void 0 : _a.close();
        this.socket = null;
      } catch (e) {
      }
    }
  };
  return __toCommonJS(login_exports);
})();
