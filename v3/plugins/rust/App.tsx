import { Software, Tab } from "@envpilot/nsh"

export default <Software id="org.envpilot.v3.rust" title="Rust" version="1.0.0"
  summary="以 Cargo 管理开发构建与优化构建。" profile="rust" tasks="run release tauri">
  <Tab label="运行配置" text="留空二进制名称时使用项目默认目标，多个二进制目标可指定其中一个。"/>
</Software>
