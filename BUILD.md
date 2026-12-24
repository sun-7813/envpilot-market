# 编译与发布

在 Windows x64 上使用 Node.js 22.22.2 或更高版本。仅开发者中心站点依赖 VitePress，桌面和插件包均不包含该站点。

```powershell
npm ci --prefix v3/sdk --ignore-scripts
npm test
npm ci
npm run build
```

`v3/verify.mjs` 重新编译所有 `plugins/*/App.tsx`，检查源码、SDK、规范化声明的摘要与签名域。旧网页、旧签名和旧包已经退役，原发布记录可在历史提交 `9e9ad31` 查阅。禁止使用历史发布密钥签发新版插件。

## 开发与验证

使用 Node.js 22.22.2 以上的开发工具，在 v3 目录运行以下命令。桌面运行时无需 Node.js。

```powershell
npm ci --prefix sdk --ignore-scripts
node verify.mjs
node sdk/pack.mjs check plugins/http-codes
```

[review.json](review.json) 固定了编译工具、源码和声明正文的 SHA-256。源码按 UTF-8 和 LF 核对。修改后审查 diff，再执行 `node verify.mjs --record`，同时在桌面仓库重建并复核 `native/catalog.json`。未经审查不要替换记录。SDK 源码来自桌面工程 `native/sdk` 的同名文件。更新时按清单同步六个文件。

[verify.mjs](verify.mjs) 用临时 Ed25519 密钥逐包验证可复现签名、签名域隔离、命名空间和 HTTP 状态码速查的搜索与空结果。临时签名只在内存里生成。使用桌面仓库的 `native/scripts/verify-market.ps1 -Plugins <本目录绝对路径>\plugins` 可以进一步验证真实 HTTPS、离线目录、撤回、损坏和拒绝回退。

## 新一代发布

1. 仅在批准的发布环境中从受保护的文件注入 `ENVPILOT_SIGNING_KEY_V3`。它指向专用 Ed25519 PKCS#8 私钥。对应的 32 字节公钥按小写十六进制写入桌面发布环境的 `ENVPILOT_MARKET_KEY_V3`。
2. 先完成源码与内容校验，选用高于当前目录的 generation。撤回清单是所有历史撤回的 `content` 摘要数组。运行 `node sdk/pack.mjs market plugins <新空输出目录> <代次> <撤回清单文件>`。
3. 复核包摘要、内容摘要、发布者与版本。在独立的 `v3/releases/` 下先交付按摘要命名的不可变 `.epp`，验证可读取后最后更新 `index.epm`。记录构建提交、审核人、索引摘要、代次和撤回范围。不可复用已发布版本或删除旧撤回记录。正式发布走单独的发布审批。
4. 旧包不可直接安装。用户从新目录重新选择并授权，绑定现有安装位置时不迁移旧授权。Maven 需要 Java。HTTP 速查不要求网络权限，可选的目录标题贡献允许单独撤销。
