import { Software, Tab } from "@envpilot/nsh"

export default <Software id="org.envpilot.v3.minio" title="MinIO" version="1.0.0"
  summary="管理 S3 兼容对象存储的本机实例。" profile="minio">
  <Tab label="对象存储" text="可导入已有 MinIO 或安装 Silo 社区发行版。服务使用 API 与控制台两个端口。"/>
  <Tab label="访问凭据" text="每次会话重新填写 Access Key 与 Secret Key。停止服务不删除对象数据。"/>
</Software>
