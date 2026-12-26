import { Software, Tab } from "@envpilot/nsh"

export default <Software id="org.envpilot.v3.node" title="Node.js" version="1.1.0"
  summary="管理 Node.js 发行版本与项目包管理器。" profile="node" tasks="dev start script">
  <Tab label="脚本" text="npm、pnpm 和 Yarn 使用项目脚本。选择 Node.js 可直接运行入口，支持监听文件变化。"/>
</Software>
