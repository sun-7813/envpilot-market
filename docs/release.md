# 发布与撤回

## 获取发行包

[下载 HTTP 状态码速查 1.1.0](https://raw.githubusercontent.com/sun-7813/envpilot-market/97745922398bad20e04c097e072f9e30b29f2fc9/packages/http-1.1.0.epp) · [查看固定版本源码](https://github.com/sun-7813/envpilot-market/tree/97745922398bad20e04c097e072f9e30b29f2fc9/source/1.1.0)

SHA-256（忽略大小写）：

```text
d06e3bd6acae3d4e98e967a933e286ccc2cb5919f7c9c8501f0a5dc533f5e683
```

使用[构建步骤](./start)复现。脚本固定文件顺序、日期和存储方式。换行符、空格或压缩工具变化都会改变摘要。摘要不一致时先停止安装，核对检出的提交和文件字节。

## 提交到目录

1. 使用独立 ID、递增的版本号和明确的许可证。检查权限用途、离线运行和禁用后的表现。
2. 先提交源码、构建说明与包，记录完整提交哈希和发行文件 SHA-256。
3. 通过[市场 Issues](https://github.com/sun-7813/envpilot-market/issues)提供资料。不要附带本机配置或个人数据。
4. 维护者审核后另行更新 [index.json](https://github.com/sun-7813/envpilot-market/blob/main/index.json)。核对发布者和仓库的名称、数字 ID、commit、asset、digest 与 origins，并递增 generation。

收录只记录来源和摘要。安装时仍需核实发布者和权限。

## 撤回

提交插件 ID、版本、摘要和原因。维护者移除该发行条目，将摘要永久追加到 `withdrawn` 并递增 `generation`。修复包使用新版本号。示例中的 0.9.0 仅供撤回测试。
