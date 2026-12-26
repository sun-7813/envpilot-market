# 选择插件

| 用途 | 目录 | 使用条件 |
| --- | --- | --- |
| JavaScript 项目 | Bun、Node.js | 项目启动前核对工作目录、命令和端口 |
| Python 项目 | Python、Miniconda、uv | uv 是 Python 环境管理工具，创建环境前选择解释器 |
| JVM 项目 | Java、Maven | Maven 依赖 Java。先安装 Maven 也可以，补齐 Java 后再运行 |
| 其他运行时 | Go、Rust、PHP、Flutter、Erlang | 项目操作由运行时提供者声明，版本管理权限不包含启动权限 |
| 对象存储 | MinIO、RustFS | 导入前核对已有数据目录，凭据不写入插件包 |
| Web 与应用服务器 | Apache、Caddy、Nginx、Tomcat | Tomcat 依赖 Java |
| 数据库与缓存 | MySQL、PostgreSQL、MongoDB、Redis、Memcached、Neo4j、Qdrant | Neo4j 依赖 Java |
| 消息与邮件 | Kafka、RabbitMQ、Mailpit | Kafka 依赖 Java，RabbitMQ 依赖 Erlang |
| 工具箱 | Docker、HTTP 与 Mock、SSH 与转发、日志分析 | 单独安装、授权、停用或卸载 |
| 工具 | HTTP 状态码速查、开发端口速查 | 离线读取，可单独撤销目录标题授权 |

签名 Software 插件通过同目录 definition.json 声明版本、依赖、下载策略、可执行文件名和服务行为。Workbench 选择宿主授权的工具面板，Tab 声明入口标题和说明。`Lookup` 提供数据表，`Utility` 选择宿主能力，`Worker` 请求已审核的 Rust 任务。模板由 NSH 绘制。

## 无需更新客户端的模板

- lookup 用 Entry 定义最多 2000 行，code 唯一。tool 的 capability 可选 storage、library、preview、git、download，分别复用宿主的磁盘、私有文件、回环预览、仓库和示例下载能力。
- svc 使用 Software。以 svc-demo 为例，导入目录中需要 demo.exe。port 是默认端口。mode 为 host-port、listen 或 addr，对应固定参数 `--host 127.0.0.1 --port 8080`、`--listen 127.0.0.1:8080` 或 `--addr 127.0.0.1:8080`。启动前可在服务页修改端口。
- 缺省仅允许用户选择本地程序。需要在线安装时同时填写 release（软件版本）、url（GitHub Release 上的 Windows x64 ZIP）和 sha256（压缩包的 64 位小写十六进制校验值）。核实软件来源、许可、目录结构、启动参数及校验值。插件版本和软件版本分别管理。
- 新的系统权限、运行时任务协议、任意原生程序、特殊服务启动逻辑需要桌面端独立审核和支持。插件不能注入命令或脚本。
