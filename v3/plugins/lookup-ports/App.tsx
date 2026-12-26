import { Lookup, Entry } from "@envpilot/nsh"

export default <Lookup id="org.envpilot.v3.lookup-ports" title="开发端口速查" version="1.0.0"
  summary="按端口或软件名查询常见开发服务的默认端口。实际端口以本机配置为准。">
  <Entry code="80" label="HTTP" hint="未启用 TLS 的网站默认端口。"/>
  <Entry code="443" label="HTTPS" hint="启用 TLS 的网站默认端口。"/>
  <Entry code="3306" label="MySQL" hint="数据库客户端连接端口。"/>
  <Entry code="5432" label="PostgreSQL" hint="数据库客户端连接端口。"/>
  <Entry code="6379" label="Redis" hint="默认 Redis 实例连接端口。"/>
  <Entry code="9000" label="RustFS / MinIO" hint="S3 API 端口。两个服务同时运行需分配不同端口。"/>
  <Entry code="9001" label="RustFS / MinIO 控制台" hint="EnvPilot 默认配置的控制台端口，与 S3 API 分开。"/>
  <Entry code="27017" label="MongoDB" hint="默认独立数据库实例端口。"/>
</Lookup>
