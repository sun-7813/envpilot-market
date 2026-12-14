# 下载助手与前端框架

## 先验证内置助手

在[配套开发环境](./)执行以下命令。授权 net.getJson、net.download 与 files.chooseSave，前两项的 origins 均为 `["https://raw.githubusercontent.com"]`。安装后打开内置下载助手，读取 npm 版本并选择新的保存文件。

~~~powershell
$stage = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid().ToString()))
try {
  Copy-Item sdk/examples/download-helper-live/manifest.json,sdk/examples/download-helper-live/index.html $stage.FullName
  node scripts/epp.mjs $stage.FullName D:/download.epp
} finally {
  Remove-Item -LiteralPath $stage.FullName -Recurse
}
~~~

只将 manifest.json 和 index.html 放到暂存目录，原目录中的 README.md 不属于允许的资源。此包与离线下载助手共用 ID，使用独立测试环境，避免替换已有安装。该包的 HTML 仅提示使用内置助手。下面的查询与保存代码用于核准的脚本视图。查询时验证结构，用户点击保存后再请求目标。

~~~js
const url = 'https://raw.githubusercontent.com/nodejs/node/v22.14.0/deps/npm/package.json'
async function query(ep) {
  const data = await ep.net.getJson({ url })
  if (data?.name !== 'npm' || typeof data.version !== 'string')
    throw new Error('版本信息无效')
  return data.version
}
async function save(ep, render, bindCancel) {
  const target = await ep.files.chooseSave({ suggestedName: 'npm.json' })
  if (!target) return
  const task = await ep.net.download({ url, target })
  let off
  try {
    bindCancel(() => task.cancel())
    try { off = task.onProgress(p => render(p.bytes, p.total)) }
    catch { render(0, null) }
    return await task.result()
  } finally {
    off?.()
    bindCancel(null)
  }
}
~~~

进度总量未知时只显示字节数。取消后等待 CANCELLED，重试时重新选择目标。保存成功只展示返回的 name、bytes。用取消选择、拒绝来源、完成下载三个场景验证按钮恢复。

## HTML、Vue 3 和 React

使用配套源码的 experiments/download-lab 锁文件安装依赖。以下命令在干净的开发副本执行，输出目录每次更换。

~~~powershell
npm ci --prefix experiments/download-lab --include=optional
node sdk/examples/packaged/build.mjs experiments/download-lab D:/ep-samples-1
Get-FileHash D:/ep-samples-1/*.epp -Algorithm SHA256
~~~

三个入口共用 actions.js 导出的 mount(render)。render 收到 text、version、busy、cancel 和 query、save、stop 三个动作。

1. **HTML** 在 html.js 绑定三个按钮，使用 textContent 显示版本；busy 时禁用重复查询。
2. **Vue** 在 vue.js 创建 shallowRef，将 mount 回调中的最新状态赋给 state.value。渲染函数将 onClick 绑定到相应动作。
3. **React** 在 react.jsx 创建一次 createRoot，在 mount 回调调用 root.render。保存按钮在 busy 或没有 version 时禁用。

核对 html.epp、vue.epp、react.epp 的摘要和包根目录 manifest.json、index.html、app.js。构建完成后还需宿主核准包摘要。若界面无法打开，先确认使用配套构建与未修改的包。
