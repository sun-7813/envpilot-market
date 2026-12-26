import { Software, Tab } from "@envpilot/nsh"

export default <Software id="org.envpilot.v3.maven" title="Maven" version="1.1.0"
  summary="结合指定 JDK 执行打包、测试与校验。" profile="maven" tasks="package test verify">
  <Tab label="构建环境" text="需要启用 Java。项目含 mvnw.cmd 时优先采用本地 Wrapper，预检会显示具体命令。"/>
</Software>
