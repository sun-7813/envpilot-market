# 插件协作与后台任务

## 构建两个独立插件

在[配套 SDK](./)根目录执行。先启用提供方，再启用调用方。两个包必须有独立 ID。

~~~powershell
node scripts/epp.mjs sdk/fixtures/collaboration/provider D:/provider.epp
node scripts/epp.mjs sdk/fixtures/collaboration/consumer D:/consumer.epp
~~~

## 提供公开文本和事件

提供方 ID 为 org.example.public-text，申请 contracts.publish。以下片段是顶层 collaboration 的值。text 对包的读取者可见，只填写公开内容。

~~~json
{
  "exports": [
    {"name":"title","version":2,"text":"离线目录","signal":true},
    {"name":"category","version":1,"text":"开发工具","signal":false}
  ],
  "workflows":[]
}
~~~

## 读取与诊断

调用方声明 contracts.read。每包最多 16 个导出和 16 个工作流。每个工作流从单一提供者顺序读取 1–8 项，首项必需。以下为调用方清单中两个工作流的示意。

~~~json
{
  "exports":[],
  "workflows":[
    {"id":"catalog","provider":"org.example.public-text","listen":false,"reads":[
      {"name":"title","version":2,"optional":false},
      {"name":"category","version":1,"optional":false}
    ]},
    {"id":"summary","provider":"org.example.public-text","listen":true,"reads":[
      {"name":"title","version":2,"optional":false},
      {"name":"subtitle","version":1,"optional":true}
    ]}
  ]
}
~~~

进入调用方的后台与协作面板，运行 catalog，预期依次得到离线目录、开发工具。summary 跳过缺失的可选副标题。配套包中的 incompatible 和 private 分别演示版本不匹配、未公开。接口版本与插件版本相互独立。

核准脚本视图可用 `ep.workspace.workflows()` 读取诊断和任务快照，使用 `ep.workspace.workflow('catalog')` 读取结果。

## 监听、定时与停止

1. 为调用方授权 background.listen，由用户在宿主中为 summary 开启监听。首项必须匹配可发事件的导出。
2. 提供方在宿主发送标题事件，或由提供方核准视图调用 `ep.workspace.signal('title', 2)`。事件不带载荷，检查送达数与调用方最近结果。
3. 授权 background.timer，为 catalog 选择 2–86400 秒的整数间隔，可选仅执行一次。关闭面板后在插件任务中查看计数并停止。
4. 切换触发方式前停止或清除旧任务。撤销相关授权后旧任务失效，重新授权后由用户再次启动。
