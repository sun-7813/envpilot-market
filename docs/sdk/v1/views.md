# 数据源与视图

## 把文件映射到表格

在 `business.sources` 声明一个数据源，设置 `id: "codes"`，用 `file` 指向包内的 `data/resources.json`。在 `business.views` 中将 `source` 设为同一个 ID。这里引用的是数据源标识，文件路径只需填写一次。

| 视图字段 | 示例值 | 用户看到的效果 |
| --- | --- | --- |
| name | HTTP 状态码速查 | 工具标题 |
| group | 开发参考 | 工具分组 |
| slot | page | 页面视图 |
| containers | tab、window | 标签页或独立窗口 |
| multiple | false | 单实例 |
| columns | 状态码、含义、排查提示 | 从左到右的列标题 |

## 练习：增加一行

将下面两行保存成完整的 JSON 文件，替换示例数据并重新打包。打开视图，确认第二行的提示出现在第三列。

```json
[
  ["200", "成功", "检查返回内容"],
  ["429", "请求过多", "查看 Retry-After"]
]
```

每行按列顺序提供字符串。增加一列时同时修改 `columns` 和每一行。中文文件使用 UTF-8。

## 发行版数据

以下内容直接来自 1.1.0 的源文件。

<<< ../../../source/1.1.0/data/resources.json
