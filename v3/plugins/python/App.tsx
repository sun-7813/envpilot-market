import { Software, Tab } from "@envpilot/nsh"

export default <Software id="org.envpilot.v3.python" title="Python" version="1.0.0"
  summary="为项目选择解释器与虚拟环境。" profile="python" tasks="fastapi script flask django celery">
  <Tab label="环境" text="可使用 venv、指定解释器或已启用的环境管理器。每个项目单独设置环境。"/>
  <Tab label="服务入口" text="FastAPI 使用模块与对象名称，Django 使用管理脚本，Celery 使用任务模块。"/>
</Software>
