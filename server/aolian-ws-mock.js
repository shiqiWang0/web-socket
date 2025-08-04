// aolian-ws-mock.js
const WebSocket = require("ws");

const DEFAULT_AOLIAN_DATA = require("../defualtData");

const server = new WebSocket.Server({ port: 31212 });

console.log("WebSocket 服务已启动 ws://127.0.0.1:31212/");

server.on("connection", (socket) => {
  console.log("客户端已连接");

  socket.on("message", (data) => {
    try {
      const msg = JSON.parse(data);
      console.log("收到请求：", msg);

      const { PluginRequest, PluginRequestID } = msg;

      // 模拟响应结构
      const baseResp = {
        PluginRequestID,
        PluginRequest,
        PluginResponse: "成功",
      };

      if (PluginRequest === "SOF_Login") {
        socket.send(
          JSON.stringify({
            ...baseResp,
            PluginResponseValue: "1",
          })
        );
      } else if (PluginRequest === "SOF_GetUserList") {
        // 模拟返回证书 ID（最后 38 位）
        socket.send(
          JSON.stringify({
            ...baseResp,
            PluginResponseValue:
              "CERT-USER-KEY-EXAMPLE-12345678901234567890ABCDE",
          })
        );
      } else if (PluginRequest === "SOF_ExportUserCert") {
        socket.send(
          JSON.stringify({
            ...baseResp,
            PluginResponseValue: DEFAULT_AOLIAN_DATA.HEX16, // 模拟 cert hex
          })
        );
      } else if (PluginRequest === "Batch_SignData") {
        const challenge = msg.InData || "mocked-challenge";
        const signed = `signed-${challenge}||附加信息`;
        socket.send(
          JSON.stringify({
            ...baseResp,
            PluginResponseValue: signed,
          })
        );
      } else {
        socket.send(
          JSON.stringify({
            ...baseResp,
            PluginResponse: "未知请求类型",
            PluginResponseValue: "",
          })
        );
      }
    } catch (e) {
      console.error("解析错误", e);
      socket.send(
        JSON.stringify({
          PluginRequest: "Unknown",
          PluginRequestID: 0,
          PluginResponse: "解析失败",
          PluginResponseValue: "",
        })
      );
    }
  });

  socket.on("close", () => {
    console.log("客户端断开连接");
  });
});
