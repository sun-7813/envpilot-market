# SDK 2 运行时页面

请先升级客户端到 0.3.10，再安装 1.0.2 插件。通过「运行环境 → 管理版本」或「已安装插件 → 打开管理」进入同一个应用内页面。旧版 1.0.1 双模式 NSH 包也使用统一版本管理页。

## 标准模板

清单使用 format 2 和 sdkMajor 2。以下是 manifest.json 中的 ui 字段值。

```json
{
  "engine": "template",
  "entry": "ui/page.json",
  "modes": ["embedded"],
  "default": "embedded"
}
```

最小的 ui/page.json 为 `{"template":"software.versions"}`。宿主复用 uv 的标题、版本表格、下载进度、导入表单和项目绑定组件，自动跟随主题和缩放。版本列表和刷新始终可用。省略 features 时显示全部适用功能，指定时仅显示选中的可选功能。

| 功能 | 声明值 |
| --- | --- |
| 安装、导入 | version.install、version.import |
| 卸载、设为默认 | version.uninstall、version.default |
| PATH 和项目绑定 | environment.path、project.bindings |

## 用系统组件扩展

从市场仓库根目录执行以下 Node.js 模块示例。把生成的 JSON 保存为插件的 ui/page.json，再通过正式打包流程签名。

```js
import { definePage, ui } from './runtime-src/1.0.2/page.mjs'

const page = definePage({
  tabs: [{
    title: '项目任务',
    components: [
      ui.text('可在项目管理中执行以下任务。'),
      ui.table('tasks'),
      ui.button('刷新版本', 'version.refresh')
    ]
  }]
})
console.log(JSON.stringify(page, null, 2))
```

支持最多 8 个页签，每个页签 1 至 24 个组件。表格数据源为 versions、bindings、tasks。按钮动作仅支持 version.refresh、version.import。文本按纯文本展示。页面配置不授予额外权限，不能执行脚本或直接调用系统命令。

## 完全自定义页面

标准组件无法表达交互时，可使用自定义页面。默认选 NSH，提供 ui/App.tsx，不添加窗口标题栏。明确要求 Web、Vue 或 React 时提供离线单文件 ui/index.html，样式内可用 `__THEME__` 引入系统变量，脚本内用 `__SDK__` 引入受限接口。自定义入口与 ui/page.json 互斥。运行时仅支持 embedded。
