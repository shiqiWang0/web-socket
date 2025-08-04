import http from "./http";

export default class AoLianLogger {
  socket = null;
  pluginRequestID = 0;
  pluginResponseValue = "";
  hex16 = "";
  sign = "";
  resolveAuth;
  rejectAuth;

  async login() {
    return new Promise((resolve, reject) => {
      this.resolveAuth = resolve;
      this.rejectAuth = reject;
      this.connect();
    });
  }

  connect() {
    if (this.socket) {
      this.rejectAuth?.("已有连接存在");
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
      this.rejectAuth?.("WebSocket 连接错误");
    };
  }

  sendRequest(requestType, payload = {}) {
    this.pluginRequestID++;
    const request = {
      PluginRequestID: this.pluginRequestID,
      PluginRequest: requestType,
      ...payload,
    };
    this.socket?.send(JSON.stringify(request));
  }

  async handleMessage(resp) {
    const { PluginRequest, PluginResponse, PluginResponseValue } = resp;

    if (!PluginResponseValue && PluginResponse !== "成功") {
      this.rejectAuth?.(PluginResponse || "插件响应失败");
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
    } else if (
      PluginRequest === "SOF_ExportUserCert" ||
      PluginRequest === "SOF_ExportExChangeUserCert"
    ) {
      const hex = PluginResponseValue.replace(/(\r\n)+/g, "").replace(
        /\s+/g,
        ""
      );
      this.hex16 = encodeURIComponent(hex);

      try {
        const res = await http.post(
          `http://127.0.0.1:3000/aolian/server/login?userKey=${this.hex16}`
        );
        if (res.code === 200) {
          console.log("step1: login → challenge", res);
          this.sign = res.result;
          this.sendRequest("Batch_SignData", { InData: this.sign });
        } else {
          this.rejectAuth?.(res.message);
        }
      } catch (err) {
        this.rejectAuth?.("签名挑战失败");
      }
    } else if (PluginRequest === "Batch_SignData") {
      const str = PluginResponseValue || "";
      const pos = str.indexOf("||");
      const signChallenge = str
        .substring(0, pos)
        .replace(/(\r\n)+/g, "")
        .replace(/\s+/g, "");

      try {
        const res = await http.post(
          `http://127.0.0.1:3000/aolian/server/loginVerify?userKey=${
            this.hex16
          }&challenge=${encodeURIComponent(
            this.sign
          )}&signChallenge=${encodeURIComponent(signChallenge)}`
        );
        if (res.code === 200) {
          const userInfo = res.result[0];
          this.resolveAuth?.(userInfo);
        } else {
          this.rejectAuth?.(res.message);
        }
      } catch (err) {
        this.rejectAuth?.("认证请求失败");
      }
    }
  }

  disconnect() {
    try {
      this.socket?.close();
      this.socket = null;
    } catch (e) {}
  }
}
