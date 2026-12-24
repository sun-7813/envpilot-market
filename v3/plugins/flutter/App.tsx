import { Software, Tab } from "@envpilot/nsh"

export default <Software id="org.envpilot.v3.flutter" title="Flutter" version="1.0.0"
  summary="管理 Flutter SDK，检查环境并构建项目。" profile="flutter" tasks="build-web doctor">
  <Tab label="工具链" text="在含 pubspec.yaml 的目录中构建项目，可先运行 doctor 检查依赖。"/>
</Software>
