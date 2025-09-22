双因子认证 项目

本项目用于模拟 AoLian 数字证书登录流程，包括：

前端页面：编译后的 login.html（React/Vue/原生均可）。

本地插件 WebSocket 服务：ws://127.0.0.1:31212/（由 AoLian 插件提供，必须安装并运行， 本项目起了一个 webSocket 服务 mock 的）。

Mock Node API 服务：提供 /aolian/server/login 和 /aolian/server/loginVerify 接口。

通过一键启动脚本，可以完整跑通 证书登录认证流程，方便开发调试。

登录流程说明

前端通过 WebSocket 连接 AoLian 插件服务：

ws://127.0.0.1:31212/

执行证书登录流程（SOF_Login → SOF_GetUserList → SOF_ExportUserCert）。

调用 Mock API /aolian/server/login 获取签名挑战。

插件签名挑战 → 前端调用 /aolian/server/loginVerify 验证签名。

Mock Server 返回用户信息，登录完成。

注意事项

AoLian 插件必须安装并运行，否则 WebSocket 无法连接。

本项目中的 server.js 仅为 mock，用于本地开发调试，不具备真实认证能力。

生产环境需替换为实际后端 API。
