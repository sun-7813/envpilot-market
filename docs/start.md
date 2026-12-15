# 第一个插件：HTTP 状态码速查

本教程适用于支持本地 `.epp` 安装的 Windows 版 EnvPilot。示例离线运行，输入是包内的状态码表，显示由宿主负责。

## 直接体验

1. 打开[模板工具](./lab)，使用默认的练习 ID 下载示例包。
2. 在桌面主窗口进入「插件 → 本地插件 → 安装插件包」，选中下载的文件。
3. 核对插件 ID 和权限用途。确认安装后，当前桌面版默认启用新插件并授予所选权限。请保留读取数据源和注册视图两项权限。
4. 在工具页打开「HTTP 状态码速查」。第一行应显示 **200 / 成功 / 检查返回内容**。

练习包有独立 ID，摘要与市场发行包不同。安装来源限制以当前宿主的审核结果为准。

## 从源码构建

安装 Git 和 Node.js 22.15 或更高版本。在 PowerShell 运行：

```powershell
git clone https://github.com/sun-7813/envpilot-market.git
cd envpilot-market
git checkout 97745922398bad20e04c097e072f9e30b29f2fc9
node build.mjs
Get-FileHash packages/http-1.1.0.epp -Algorithm SHA256
```

将结果与[发行记录](./release)比对。复现后可以在本地副本中修改 `source/1.0.0/manifest.json` 的 ID 与视图名称，再编辑 `data/resources.json` 的第一条提示。重新运行脚本，安装输出的 `packages/http-1.0.0.epp`，检查提示是否变化。

## 包目录

```text
http-1.0.0.epp
├── manifest.json
├── index.html
└── data/
    └── resources.json
```

这三个文件直接放在 ZIP 根目录及对应子目录。入口 HTML 只作静态说明。继续阅读[清单与权限](./sdk/v1/manifest)。
