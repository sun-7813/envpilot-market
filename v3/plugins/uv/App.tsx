import { Software, Tab } from "@envpilot/nsh"

export default <Software id="org.envpilot.v3.uv" title="uv" version="1.0.0"
  summary="为 Python 项目建立环境并解析项目依赖。" profile="uv">
  <Tab label="Python 环境" text="启用后在 Python 管理器中选择 uv。优先同步 pyproject.toml，也可安装 requirements.txt。"/>
</Software>
