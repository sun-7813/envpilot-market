# 软件与服务插件

在[配套源码](./)中选择一种实现。两种服务都使用 web 清单与 software 数组，软件登记、实例创建和启动分三步完成。

## 宿主提供静态页面

将以下字段放入清单顶层，在 site/index.html 放置不超过 256 KiB 的 UTF-8 页面，使用无属性排版标签。申请 services.register、software.install、services.start、services.logs。

~~~json
{
  "software": [
    {"id":"preview","kind":"service","name":"静态预览","version":"1.0.0","page":"site/index.html"}
  ]
}
~~~

~~~powershell
node scripts/epp.mjs sdk/examples/static-preview/package D:/static-preview.epp
~~~

安装并启用，进入软件管理登记版本，创建端口 18080 的实例。启动后访问 `http://127.0.0.1:18080/`。端口冲突时先停止再编辑。

## 独立服务进程

~~~powershell
node sdk/examples/static-preview/build.mjs D:/static-service.epp
~~~

该脚本编译 service.exe，计算 SHA-256，把 page 换成 program 摘要，并增加 programs.launch。安装前核对程序与包摘要。服务与宿主同权，使用已核准的构建，页面不要放私密信息。

1. 在添加服务中按插件提供者 org.envpilot.sample.static-service 筛选，登记安装。
2. 建立两个不同端口的实例，分别访问，检查日志中的 GET / 200。
3. 停止其中一个，确认另一个仍可访问。完全退出宿主后检查服务停止，重启后配置保留。

## 从核准视图读取状态

以下代码只在同一安装已获准执行的视图中使用。实例 UUID 来自软件登记信息，不能传 preview 这样的定义 ID。

~~~js
async function inspect(ep, instanceId) {
  const running = await ep.workspace.status(instanceId)
  const logs = await ep.workspace.logs(instanceId, 10)
  return { running, logs }
}
~~~

workspace.install 只登记版本。独立服务程序需由主窗口确认启动。卸载前先停止并移除实例，再移除版本登记。

[工作区 API](../sdk/v1/access#workspace)
