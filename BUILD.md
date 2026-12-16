# 可重复构建

SDK 2 运行时 1.0.2 将 ui/bundle.nshc 替换为 ui/page.json，其余文件结构相同。运行 node build.mjs 可以重建所有版本。runtime-src/1.0.2/page.mjs 提供页面声明 API。标准模板由 EnvPilot 0.3.10 及以上客户端渲染，无需本地 NSH 编译器。

检出 index.json 对应条目中的 commit。在该提交的根目录运行 node build.mjs（Node.js 22.15 或更高版本，无第三方依赖）。脚本将 source 下各版本的三个文件或 software 下各版本的 manifest.json 和 native.json（2.0 版另含 nsh/bundle.nshc、rules.json） 原样存为 ZIP，输出到 packages 并打印 SHA-256。结果应与索引 digest 完全一致。宿主解释清单和 JSON，HTML 为静态说明，无外部代码。

2.1 起软件包还包含 signature.json，签名覆盖其余四个文件。核验提交时直接封装已签名文件，不在市场仓库保存私钥。

SDK 2 运行时插件 1.0.1 使用 NSH 0.9.0。每个 software/<id>/1.0.1 目录包含六个原始包文件。运行 node build.mjs 会按路径排序原样封装，保留签名。对照 index.json 的 digest 验证输出。

共享页面和桥接源码见 runtime-src/1.0.1。各插件的定义、任务、业务代码分别见包内的 assets/native.json、assets/rules.json、worker/main.js。编译流程和原始输入见 [客户端固定提交](https://github.com/sun-7813/mihu_devPilot/tree/14db0d5fc470b72d2763bf42944ea0cb940d482774bef9fe93c8a16ec7bdc9b6/scripts/runtime-package.mjs)。独立重签会改变包摘要。

## 插件图标

新版本可在 manifest.json 的可选 icon 字段提供 PNG 或 SVG 的 Base64 Data URL，含前缀最多 65536 字符。请使用有权分发的静态图形。市场生成脚本优先采用清单图标，其次使用 icons/<插件完整 ID>.svg。客户端以图片展示，缺失时使用内置品牌或分类图标。已发布包保持原样。旧客户端严格校验字段，请在支持 icon 的客户端上线后再发布新版索引。
