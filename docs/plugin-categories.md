# 选择插件

| 用途 | 目录 | 使用条件 |
| --- | --- | --- |
| JavaScript 项目 | Bun、Node.js | 项目启动前核对工作目录、命令和端口 |
| Python 项目 | Python、Miniconda、uv | uv 是 Python 环境管理工具，创建环境前选择解释器 |
| JVM 项目 | Java、Maven | Maven 依赖 Java。先安装 Maven 也可以，补齐 Java 后再运行 |
| 其他运行时 | Go、Rust、PHP、Flutter、Erlang | 项目操作由运行时提供者声明，版本管理权限不包含启动权限 |
| 对象存储 | MinIO、RustFS | 导入前核对已有数据目录，凭据不写入插件包 |
| 工具 | HTTP 状态码速查 | 离线读取，可单独撤销目录标题授权 |

公开的 `Software` 声明通过 `profile` 引用桌面审核过的配置。`Lookup` 提供数据表，`Utility` 选择宿主能力，`Worker` 请求已审核的 Rust 任务。模板由 NSH 绘制。
