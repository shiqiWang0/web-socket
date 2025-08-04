// build.js
const esbuild = require("esbuild");

esbuild
  .build({
    entryPoints: ["login.js"],
    bundle: true,
    outfile: "dist/aolian-logger.js",
    format: "iife",
    globalName: "AoLianLogger", // HTML 中将作为全局类名使用
    platform: "browser",
    target: ["es2015"],
  })
  .catch(() => process.exit(1));
