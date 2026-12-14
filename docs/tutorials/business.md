# 运行时、项目与数据扩展

## 创建业务包

在[开发环境](./)中准备 Rust MSVC。使用配套构建脚本生成 0.2.0 业务包。直接打包 package 子目录只得到 0.1.0 的兼容示例，缺少核准程序和 SQLite 管理页。

~~~powershell
node sdk/fixtures/business/build.mjs D:/business.epp
~~~

脚本将 runtime.exe 的 SHA-256 写入 business.runtimes 中的 program 字段。安装前核对摘要。主窗口负责实际运行、修改和删除，SDK 只能读取当前安装允许的登记信息。

## 运行时、项目与计划

1. 声明运行时 id 为 sprout，version 为 1.2.0，marker 为 sprout.calc。授权 runtimes.register、runtimes.install 和 programs.launch，进入业务管理安装对应版本。
2. 用 projects.read、projects.write 登记 total 和 double，目录选配套业务示例下的对应子目录，输入均为 7。授予 projects.run 后分别执行，预期结果为 10、14。
3. 用 plans.manage 按 total、double 顺序保存计划，授予 plans.run 后确认执行。每步读取自身输入，失败停止。对照 workspace.runtimes()、projects()、plans() 检查登记信息。
4. 清理时先移除计划，再删除项目登记，最后移除运行时。分别需要 plans.delete、projects.delete、runtimes.delete。删除登记保留本地项目文件。

## 数据源与三个视图入口

下面是顶层 business 的内容示例。另需 sources.read 与 views.register。resources.json 中每行放两个字符串，参见[离线数据示例](../sdk/v1/views)。

~~~json
{
  "sources": [{"id":"resources","name":"离线资源表","file":"data/resources.json"}],
  "views": [
    {"id":"inventory","name":"资源目录","group":"资源","source":"resources","slot":"page","multiple":false,"containers":["tab","window"],"columns":["名称","类别"]},
    {"id":"compare","name":"对照","group":"资源","source":"resources","slot":"toolbar","multiple":true,"containers":["window"],"columns":["名称","用途"]},
    {"id":"browse","name":"浏览","group":"资源","source":"resources","slot":"menu","multiple":true,"containers":["tab"],"columns":["名称","类别"]}
  ]
}
~~~

从页面打开目录、工具栏打开对照、扩展菜单打开浏览。核对独立窗口与标签页限制。workspace.view('compare', 'window') 读取声明的视图内容；改传 tab 应遭拒绝。顶层 view.multiInstance 控制脚本视图，business.views 中使用 multiple。

## SQLite 资源库

向 sources 增加 `{"id":"local","name":"SQLite 资源库","driver":"sqlite"}`。新增 page 视图，source 指向 local，列为名称、值。0.2.0 构建脚本已完成这两步。

- 使用 sources.connect 连接选定资源库。创建库和编辑记录需 sources.write，删除需 sources.delete。
- 在主窗口选择专用测试库。仅支持固定 resources(name, value) 表。添加记录，在独立窗口检查只读快照。更改数据后重新打开查看。
- 撤销删除权限，确认仍能编辑而不能删除。卸载不会删除数据库文件。

## 环境变量

environment.names 允许通过 workspace.environment('managed') 获取名称。另有 user、system 范围。值和变更差异留在主窗口。只在托管域用临时变量练习，分别授权 environment.write 与 environment.delete，检查取消不修改旧值，完成后删除练习变量。卸载不会自动回滚环境。
