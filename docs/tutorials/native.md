# Rust 与 NSH 原生插件

## 先选择接入方式

业务函数可使用[注入式 Rust SDK](../sdk/v1/rust)。安装型 Rust、NSH 插件只开放固定下载助手适配器。两者能力范围不同。需要完整源码时参见[环境说明](./)。

## Rust 库接入

将以下配置加入 Cargo.toml，按实际目录调整路径。集成方为每个会话实现 [Transport](../sdk/v1/transport) 并调用 Ep::new。由调用方提供异步运行时。

~~~toml
[dependencies]
envpilot-sdk = { path = "../sdk/rust" }
~~~

~~~rust
use envpilot_sdk::{Ep, EpResult, Saved};
async fn save(ep: &Ep, url: &str) -> EpResult<Option<Saved>> {
    let Some(target) = ep.files.choose_save("npm.json").await? else {
        return Ok(None)
    };
    let task = ep.net.download(url, target).await?;
    let _subscription = task.on_progress(|p| println!("{}", p.bytes));
    task.result().await.map(Some)
}
~~~

使用 files.chooseSave 和 net.download。未选择文件时返回 None。取消任务时处理 ErrorCode::Cancelled，等待收尾后才能重试。

## Rust 控制台与 NSH 桌面包

宿主强制检查以下结构。不能替换为任意可执行文件。

| runtime | 固定 ID | 用途 |
| --- | --- | --- |
| rust | org.envpilot.sample.rust | 控制台 |
| nsh | org.envpilot.sample.nsh | 桌面按钮界面 |

每个包仅有 manifest.json 与 native.json。entry 固定为 native.json，内容为 `{"adapter":"envpilot.download.v1"}`。不带 software、business、collaboration。运行程序由配套宿主选择。

## 构建配套宿主

Windows x64 下准备 Rust stable、MSVC、Node.js、NSH 0.9.0 与完整客户端依赖。在新的 PowerShell 7 会话从源码根目录执行。首次构建生成宿主，NSH 打包绑定其绝对路径，二次构建记录目录指纹。

~~~powershell
$root = Join-Path 'D:/' ("ep-native-" + [guid]::NewGuid())
New-Item -ItemType Directory $root | Out-Null
$env:TEMP = $env:TMP = $root
$env:CARGO_TARGET_DIR = "$root/build"
$env:EP_NATIVE_PACKAGES = $root
$env:RUSTUP_TOOLCHAIN = 'stable'
$env:RUSTC = rustup which rustc
Remove-Item Env:EP_NSH_DIR -ErrorAction SilentlyContinue
npm run build
node scripts/epp.mjs sdk/examples/installed-rust "$root/rust.epp"
node scripts/epp.mjs sdk/examples/installed-nsh "$root/nsh.epp"
cargo build --locked -p envpilot-desktop --features tauri/custom-protocol
$desktop = "$root/build/debug/envpilot-desktop.exe"
./sdk/examples/native-nsh/pack.ps1 -DesktopExe $desktop -OutDir "$root/pack"
$env:EP_NSH_DIR = "$root/build/debug/EpNativeNsh"
Copy-Item -LiteralPath "$root/pack/EpNativeNsh" -Destination $env:EP_NSH_DIR -Recurse
cargo build --locked -p envpilot-desktop --features tauri/custom-protocol
~~~

仅验证 Rust 时可在第一次 cargo build 后使用对应宿主。NSH 目录缺失或宿主位置变化时需重新构建配套产物。

## 操作和协议

用配套宿主安装两个包，核对查询、下载与保存权限，启用并启动原生插件。Rust 控制台按行输入 query、start、cancel、retry、close；NSH 点击对应按钮。验收时先取消，再选择新的文件重试。

空闲时只开放下列两个 SDK 查询，每行含换行最多 64 字节。成功返回 type 为 sdk 的对象，数据在 value 中。其他 SDK 方法由此协议拒绝。

~~~text
sdk {"method":"contextInfo"}
sdk {"method":"taskList"}
~~~
