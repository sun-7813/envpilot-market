# Web 交互工具

先看[开发环境与准入](./)。本页使用宿主为核准视图注入的 ep。浏览器直接打开 index.html 时没有该对象。

## 磁盘容量与任务

在配套开发目录中打包。打开插件管理，核对 system.disks、tasks.create、storage.private 和 system.confirm，授权并启用。

~~~powershell
node scripts/epp.mjs sdk/examples/public-sdk D:/capacity.epp
~~~

在清单顶层使用 `"view": {"containers":["window","tab"]}`。下面的函数演示如何向任务中心报告统计结果，先在调用方捕获 EpError，再向用户显示 message。

~~~js
async function capacity(ep) {
  const task = await ep.tasks.create('统计磁盘容量')
  let disks
  try {
    disks = await ep.system.disks()
  } catch (error) {
    await ep.tasks.report(task.id, { bytes: 0, total: null }, false)
    throw error
  }
  await ep.tasks.report(task.id, { bytes: 1, total: 1 }, true)
  await task.result()
  const unit = await ep.storage.get('unit')
  return disks.map(d => unit === 'MiB'
    ? d.availableMb + ' MiB'
    : (d.availableMb / 1024).toFixed(1) + ' GiB')
}
~~~

将切换按钮绑定到 `ep.storage.set('unit', 'MiB')`，确认恢复时调用 `ep.storage.remove('unit')`。重新打开视图，检查单位是否保留。拒绝恢复时应保持原值。

## 文件夹与多实例

~~~powershell
node scripts/epp.mjs sdk/examples/file-library D:/library.epp
~~~

该例的 view 增加 `"multiInstance":true`。授权 files.chooseOpen、files.private 与 system.notify。在一个窗口选择小文件，在另一个窗口刷新列表。私有目录归当前安装，勿假设每个窗口有单独存储。

~~~js
async function importNote(ep) {
  const file = await ep.files.chooseOpen()
  if (!file) return
  if (file.bytes.length > 24576) throw new Error('请选择 24 KiB 以内的文件')
  if (!(await ep.files.dirsPrivate()).includes('notes'))
    await ep.files.mkdirPrivate('notes')
  await ep.files.writePrivate('notes/latest.txt', file.bytes)
  await ep.system.notify('已保存到当前插件')
}
~~~

此片段使用固定练习文件名。实际产品应先确认是否覆盖已有内容。测试取消选择时没有写入。

## 增加表单与同步刷新

扩展需要新的授权和代码审核。为表单声明 ui.form。要接收变更，另加 events.subscribe 和 storage.private。将返回的函数绑定到组件卸载事件。

~~~js
async function edit(ep, render) {
  const answer = await ep.ui.choose('显示单位', ['MiB', 'GiB'])
  if (answer !== null) await ep.storage.set('unit', answer)
  const refresh = () => ep.storage.get('unit').then(render, e => render(e.message))
  await refresh()
  return ep.events.onStorageChanged(refresh)
}
~~~

[文件与存储边界](../sdk/v1/access#files) · [任务生命周期](../sdk/v1/access#tasks)
