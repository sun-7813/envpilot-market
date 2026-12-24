import { Software, Tab } from "@envpilot/nsh"

export default <Software id="org.envpilot.v3.bun" title="Bun" version="1.0.0"
  summary="安装或导入 Bun，管理 TypeScript 入口与项目脚本。" profile="bun" tasks="dev start script file">
  <Tab label="开发服务器" text="开发任务向 dev 脚本传入监听地址和端口。无需监听时可改用脚本或文件。"/>
  <Tab label="依赖" text="在项目目录执行 bun install，支持启动前预检。"/>
</Software>
