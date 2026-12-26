# 维护市场

请先读 [开发](docs/start.md) 和 [发布](docs/release.md)。从根目录执行 `npm ci --prefix v3/sdk --ignore-scripts` 和 `npm test`。文档另用 `npm ci`、`npm run build`。桌面仓库的 `native/scripts/verify-market.ps1 -Plugins <市场绝对路径>\v3\plugins` 使用临时身份测试两代市场和 HTTPS。

## 发布身份

GitHub 环境 market-production 仅允许 main 分支。MARKET_SIGNING_KEY 保存 Ed25519 PKCS#8 PEM。生产私钥只在签名步骤通过环境变量注入，不交给插件构建、PR、制品或日志。公钥原始字节的十六进制记录在 v3/publisher.hex 和桌面 native/publisher.hex。维护者必须审核工作流、签名脚本、SDK、上游软件来源和权限变动。限制 main 和 market-v3 的写入权限，不给未审核的代码发布权限。

交接时移交仓库、环境和离线备份的管理权，移除离任成员权限。普通发布无需重新录入密钥。私钥丢失或泄露时暂停发布，协调新信任根、已安装签名历史与缓存迁移，再更新客户端和发布环境。不要直接覆盖公钥或重置代次。仓库迁移需要保持旧下载地址可用或提前更新客户端地址。

## 故障处理

保留 market-v3 的全部历史、版本记录和已发布文件。首次创建分支后禁止删除重建。失败时检查 Actions 的编译、摘要、版本和签名错误，修复后从最新 main 重跑。包与索引使用同一个 Git 提交，缓存刷新期间可稍后重试。用发布提交中的源 SHA 和工作流输出的代次、索引摘要核对发布记录。不得使用旧版或测试密钥代替正式身份。
