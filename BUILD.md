# 可重复构建

检出 index.json 对应条目中的 commit。在该提交的根目录运行 node build.mjs（Node.js 22.15 或更高版本，无第三方依赖）。脚本将 source 下各版本的三个文件原样存为 ZIP，输出到 packages 并打印 SHA-256。结果应与索引 digest 完全一致。宿主解释清单和 JSON，HTML 为静态说明，无外部代码。
