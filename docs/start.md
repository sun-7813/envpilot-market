# 编写和检查第一个插件

从仓库的 `v3` 目录开始。安装编译工具后，先读取已审核的示例。

```powershell
npm ci --prefix sdk --ignore-scripts
node verify.mjs
node sdk/pack.mjs check plugins/http-codes
```

下例声明一个离线表，另存为独立目录中的 `App.tsx`。选择自己的反向域名标识。

```tsx
import { Lookup, Entry } from "@envpilot/nsh"

export default <Lookup id="dev.example.status" version="1.0.0" title="状态表"
  summary="查找本地记录的状态含义。">
  <Entry code="200" label="成功" hint="核对响应内容。"/>
</Lookup>
```

用 `node sdk/pack.mjs check <目录>` 查看编译结果。公开包入口只接受声明中的字面量，任意脚本、网页标签、动态导入不能通过编译。桌面提供查询、筛选、空状态、主题和返回行为。

本地开发时，使用 `node sdk/pack.mjs dev-key <私钥路径>` 生成一次性开发身份。将密钥留在源码目录之外，用环境变量 `ENVPILOT_SIGNING_KEY_V3` 指向它。运行 `node sdk/pack.mjs pack <目录> <输出.epp>`，在插件页选择文件并核对权限。未签名的文件不会加载。
