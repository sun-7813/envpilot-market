import { Software, Tab } from "@envpilot/nsh"

export default <Software id="org.envpilot.v3.rustfs" title="RustFS" version="1.0.0"
  summary="管理本机 RustFS 对象存储、S3 访问凭据和存储桶。" profile="rustfs">
  <Tab label="服务配置" text="安装或导入 RustFS，选择数据目录。S3 API 默认使用 9000 端口，可选控制台默认使用 9001。与 MinIO 同时运行时请分配不同端口。"/>
  <Tab label="存储桶" text="在连接设置中填写 Access Key 和 Secret Key。启动服务并连接后，可在资源页查看、创建或删除存储桶。"/>
</Software>
