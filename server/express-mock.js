// mock-server-post.js
const express = require("express");
const cors = require("cors");

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json()); // 支持 application/json 请求体

// POST /aolian/server/login
app.post("/aolian/server/login", (req, res) => {
  const { userKey } = req.query;
  console.log("req", req);

  if (!userKey) {
    return res.status(400).json({ code: 400, message: "缺少 userKey 参数" });
  }

  // 返回一个模拟 challenge 字符串
  return res.json({
    code: 200,
    result: "mock-challenge-xyz123456",
  });
});

// POST /aolian/server/loginVerify
app.post("/aolian/server/loginVerify", (req, res) => {
  const { userKey, challenge, signChallenge } = req.query;

  if (!userKey || !challenge || !signChallenge) {
    return res.status(400).json({ code: 400, message: "参数不完整" });
  }

  // 模拟成功返回用户信息
  return res.json({
    code: 200,
    result: [
      {
        userName: "张三（模拟用户）",
        userPhone: "13888888888",
        userId: "MOCK123456",
      },
    ],
  });
});

app.listen(port, () => {
  console.log(`🚀 AoLian POST 接口 Mock 服务已启动：http://localhost:${port}`);
});
