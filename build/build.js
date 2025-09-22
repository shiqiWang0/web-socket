// build.js
import esbuild from "esbuild";
import path from "path";
import fs from "fs";

esbuild
  .build({
    entryPoints: ["web/login.js"],
    bundle: true,
    outfile: "dist/aolian-logger.js",
    format: "iife",
    globalName: "AoLianLogger", // HTML 中将作为全局类名使用
    platform: "browser",
    target: ["es2015"],
  })
  .then(() => {
    const srcHtml = path.resolve("web/index.html");
    const destHtml = path.resolve("dist/login.html");

    fs.copyFile(srcHtml, destHtml, (err) => {
      if (err) {
        console.error("❌ HTML 复制失败:", err);
        process.exit(1);
      } else {
        console.log("✅ login.html 复制到 dist/ 完成");
      }
    });
  });
// .catch(() => process.exit(1));
