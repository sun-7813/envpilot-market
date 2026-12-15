# 授权与限制

[Web 方法签名](./web) · [Rust 方法签名](./rust) · [返回类型与错误码](./types)

下表按 Web 名称索引。Rust 使用对应蛇形名称。权限声明需要 capability、purpose、origins，可用 optional 标记可选项。授权只对当前安装和会话有效。启用、允许调用和核准包内代码分别检查。

## 身份 {#identity}

`identity.get()` 返回当前插件的 ID、名称、版本、运行时与 SDK 主版本。记录调试信息时只保留必要字段。

## 授权 {#permissions}

`permissions.list()` 列出声明项、是否授权、可选性与来源范围。`has(capability)` 检查当前授权。调用时宿主仍会重新判断。撤权后关闭旧视图，重新获取会话。

## 输入 {#ui}

Web 的 `ui.form`、`input`、`choose` 需要 `ui.form`。标题和标签至多 128 字符，表单 1–8 个字段，单选至多 32 项，文本至多 512 字符。结果按字段顺序返回，取消为 null。不要用表单采集凭据。

## 工作区 {#workspace}

所有方法绑定当前安装，返回 JSON。区分软件定义 ID、服务实例 UUID、视图 ID 和工作流 ID。

| 方法 | 授权与结果 |
| --- | --- |
| software | services.register，获取软件定义与登记信息 |
| status、logs | services.register，按实例 UUID 查询运行布尔值。日志额外要求 services.logs，limit 为 1–64 |
| install | services.register + software.install，确认后登记定义 ID 和语义版本，实例另建 |
| start、stop | services.register + services.start，按实例 UUID 确认操作。独立程序启动须回到主窗口 |
| runtimes | runtimes.register，返回声明的运行时 |
| projects、plans | runtimes.register + projects.read，计划另需 plans.manage。只返回登记摘要 |
| sources、views、view | sources.read，后两项另需 views.register。view 传视图 ID 与已声明的 tab 或 window，读取视图内容 |
| environment | environment.names，传 managed、user 或 system，只返回变量名 |
| workflows、workflow | contracts.read，前者读取诊断和任务快照，后者按 ID 顺序读取公开文本 |
| signal | contracts.publish，按名称和整数版本发送无载荷事件，得到送达数 |

主窗口管理权限另见[项目与数据](../../tutorials/business)、[服务](../../tutorials/services)和[协作](../../tutorials/collaboration)。

## 任务 {#tasks}

- `tasks.create` 授权覆盖 create、createWith 与 report。标题最多 128 字节，避开路径符号。createWith 的 before 拒绝时不登记，after 只观察成功创建的 ID。
- report 的 bytes 单调递增，最多 128 MiB。total 未知时传 null；已知时成功值必须等于总量。省略 done 只更新进度，true 完成，false 以 TASK_FAILED 结束。
- list、get、onProgress、cancel、result 只操作所属会话的任务。get 找不到返回 null。下载与自建任务合计最多 256 个。不能对下载调用 report。
- Task.onProgress 同步注册，可能抛错。退订只停止通知。cancel 返回 true 表示取消取得优先权，仍需等待 result。自建任务自行停止工作，成功结果 name 是任务标题。下载成功时 name 为保存文件名。

## 事件 {#events}

`events.onStorageChanged` 同时需要 events.subscribe 和 storage.private。回调不含数据，需重新读取。保存退订函数并在视图销毁时调用。Rust 持有 Subscription。

## 存储 {#storage}

| 方法 | 权限 | 行为 |
| --- | --- | --- |
| get、set、remove、keys、clear | storage.private | 普通字符串键值，缺失返回 null。删除缺失项成功。清空保留文件和受保护值 |
| exportSettings、importSettings | storage.private | 选择 1–256 个键，JSON 键值对数组最多 16 KiB。导入原子合并，输入重复键整批拒绝 |
| getSecret、setSecret、removeSecret | storage.secrets | Windows 当前账户 DPAPI，绑定安装与键名。最多 32 项，每项 1–4096 字节。缺失返回 null |

## 日志 {#log}

write、info、warn、error 需要 log.write。recent 需要 log.read，倒序返回 1–128 条，Web 默认 32。避免写入密钥、剪贴板或文件正文。

## 系统 {#system}

| 方法 | 权限 | 边界 |
| --- | --- | --- |
| info、disks | system.info、system.disks | 并行度与内存、各盘总量与可用量，容量单位 MiB |
| notify、confirm、playSound | system.notify、system.confirm、system.sound | 前台消息、确认布尔值、系统提示音。确认文本最多 512 字节 |
| readClipboard、writeClipboard | clipboard.read、clipboard.write | 每次确认，最多 16 KiB 文本。拒绝返回 null 或 false |
| launchProgram、programRunning、stopProgram | programs.launch | 用户选择并确认 EXE，以管理员权限运行。只接受会话引用，最多 4 个程序。停止需确认，关闭会话回收作业树 |

## 网络 {#net}

- getJson 与 download 分别声明 net.getJson、net.download，origins 使用精确 HTTPS 来源。查询得到解析后的 Json，业务结构由调用者校验。下载需要一次性的 Target。
- request 的 GET 需要 net.request，POST、PUT、PATCH、DELETE 需要 net.upload。upload 用 POST 发送原始字节。检查 status 后再解码 body。
- exchange 用 net.connect 声明精确协议、IPv4 和端口。私网或回环主动连接还需 net.intranet 同端点。TCP 读到 EOF，UDP 收一份回复，WS 取首条文本或二进制消息，HTTP 只 GET 根路径，SSE 取首个含 data 的事件。
- net.listen 使用 listen 协议，只允许回环非特权端口，接收一个客户端后关闭。exchange 每次最多 10 秒，收发各 24 KiB，与 HTTP 共用两个并发名额。

## 文件 {#files}

| 方法 | 权限 | 行为 |
| --- | --- | --- |
| chooseOpen、chooseSave | files.chooseOpen、files.chooseSave | 分别得到文件内容或一次性保存引用，取消为 null。无完整路径 |
| readSelected、chooseDirectory | files.read | 选定文件内容或目录直接子项名称，最多 128 项 |
| writeSelected、deleteSelected | files.write、files.delete | 写新文件不覆盖，删除须再次确认。取消返回 false |
| takeDrop | files.drop | 消费 Web 视图最近一次单文件拖放，无输入或拒绝为 null |
| mkdirPrivate、rmdirPrivate、dirsPrivate | files.private | 创建、删除、列出私有目录 |
| listPrivate、readPrivate、writePrivate、removePrivate | files.private | 私有文件支持嵌套目录，缺失读取为 null。单文件 24 KiB，总量 128 KiB，最多 64 个 |

files.read、files.write、files.delete 分别在 origins 声明大写盘符，如 `["D:"]`，仍需用户选择，选定文件读写最多 24 KiB。其他非网络权限通常使用空数组。
