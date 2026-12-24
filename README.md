# EnvPilot 免费插件目录

NSH 原生桌面的新包、独立验证和发布流程见 [v3 目录](v3/README.md)。以下内容适用于原发行通道。

[开发者中心](https://sun-7813.github.io/envpilot-market/) · [分类与标签](docs/plugin-categories.md)

运行环境分类提供 Bun、Node.js、Python、Miniconda、Java、Maven、Go、Rust、PHP、Flutter 和 Erlang。请先升级到 EnvPilot 0.3.10 再安装 1.0.2，版本管理使用[应用内标准模板](docs/tutorials/runtime-pages.md)。使用 Maven 时请同时启用 Java。运行项目和安装依赖前请核对项目路径与命令。

HTTP 状态码速查是一个离线数据表。安装时核对读取数据和注册视图权限，启用后在工具页打开速查表。1.1.0 补充状态码并可选公开目录标题，不访问网络。0.9.0 仅供撤回测试。

速查表源码位于 source 下，软件插件源码位于 software 下，打包方法见 [BUILD.md](BUILD.md)。所有文件使用 MIT 许可。目录只记录来源和摘要，不授予官方信任。问题和撤回请求可提交到 [Issues](https://github.com/sun-7813/envpilot-market/issues)，请附插件 ID、版本和摘要，不要上传个人数据。

发布时先提交源码和包，再在 index.json 中引用不可变提交。版本只追加，撤回时移除对应条目并将 SHA-256 永久加入 withdrawn，同时递增 generation。不得复用旧版本号。
