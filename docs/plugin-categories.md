# 插件分类与版本发布

在新包的 manifest.json 中声明 category 和 tags。每个插件使用一个稳定分类，版本之间保持相同 ID。标签最多 12 个，每个最多 48 个 UTF-8 字节。

| 分类键 | 展示名称 |
| --- | --- |
| storage | 存储服务 |
| package | 包管理 |
| database | 数据库 |
| middleware | 缓存与消息队列 |
| web | Web 服务 |
| runtime | 运行环境 |
| container | 容器与虚拟化 |
| development | 开发工具 |
| network | 网络工具 |
| operations | 运维工具 |
| environment | 环境管理 |
| team | 团队协作 |
| other | 其他 |

发布前从最新市场索引创建下一代草稿，保留已有版本、撤回记录和摘要。可在新增发布记录中填写 changelog。执行 `node scripts/catalog.mjs draft.json next.json` 校验并生成分类、标签和 sdkMajor。脚本不会覆盖已有文件，也不会上传。核对 generation 严格递增、源码及包摘要后再发布。旧版宿主会拒绝未知索引字段，须先安排宿主升级。
