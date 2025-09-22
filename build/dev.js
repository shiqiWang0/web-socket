import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

// 指定 dist 目录为静态资源目录
console.log(path.join(__dirname, "../dist"));
app.use(express.static(path.join(__dirname, "../dist")));

// 监听 5000 端口
const PORT = 5000;
app.listen(PORT, "127.0.0.1", () => {
  console.log(`✅ 前端静态资源服务已启动: http://127.0.0.1:${PORT}/login.html`);
});
