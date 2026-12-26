# 提交第一个市场插件

在市场仓库根目录使用 Node.js 22.22.2 以上版本。新建功能分支后执行以下命令。

```sh
npm ci --prefix v3/sdk --ignore-scripts
npm run plugin -- lookup sample
```

编辑 `v3/plugins/lookup-sample/App.tsx`。替换标题和说明，保留与目录对应的 ID。其他模板可用 `npm run plugin -- tool sample` 或 `npm run plugin -- svc sample` 创建。

```tsx
import { Lookup, Entry } from "@envpilot/nsh"

export default <Lookup id="org.envpilot.v3.lookup-sample" version="1.0.0" title="状态表"
  summary="查找本地记录的状态含义。">
  <Entry code="200" label="成功" hint="核对响应内容。"/>
</Lookup>
```

```sh
node v3/sdk/pack.mjs check v3/plugins/lookup-sample
git diff
npm run review
npm test
git diff v3/review.json
```

检查新文件和摘要，仅提交插件目录及对应审核记录，向 main 发 PR。合并后由 Actions 发布。开发者无需官方私钥和桌面源码。更新时修改原文件并提高版本号，保持 ID 不变。

本机试用速查或工具时，另复制一份，改成自己的反向域名 ID（例如 dev.example.sample）。使用 `node v3/sdk/pack.mjs dev-key <仓库外新文件>` 生成开发身份，把路径设为 ENVPILOT_SIGNING_KEY_V3，执行 `node v3/sdk/pack.mjs pack <目录> <新文件.epp>` 后从桌面选择文件。开发者签名不能授予官方软件权限。

## 软件和工具面板

- 使用 npm run plugin -- runtime demo 创建本机运行工具。程序名、下载策略等放在 definition.json，profile 与目录名、定义的 id 保持一致。新运行工具用 runtime- 前缀。
- 服务使用 svc- 前缀。简单服务可保留模板的 mode 和 port。需要配置文件、端口、启动和停止规则时移除 TSX 中的 mode 和 port，参照 v3/plugins/nginx/definition.json 填写服务定义。依赖在 requires 中列出，先安装依赖或稍后补齐均可。
- 修改软件定义时也要提高 App.tsx 中的插件版本。PR 中核对差异，尤其是下载源、校验值、配置模板和进程参数。发布前用对应版本桌面的 native/scripts/verify-market.ps1 对插件目录做隔离验收。
- Workbench 的 docker、http、ssh、assistant 面板使用现有系统权限。Tab 依次对应面板入口，停用会撤销操作权限。新增通用工具可使用 Utility 或 Lookup。增加宿主尚未提供的系统权限、协议或 UI 组件需要先升级宿主。
