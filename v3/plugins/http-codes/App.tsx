import { Lookup, Entry } from "@envpilot/nsh"

export default <Lookup id="org.envpilot.v3.http-codes" version="1.0.0" title="HTTP 状态码速查"
  summary="在本机按状态码、含义或排查建议筛选常见响应。" directoryTitle="HTTP 响应参考">
  <Entry code="200" label="请求成功" hint="核对返回类型与业务字段，确认响应符合预期。"/>
  <Entry code="201" label="资源已创建" hint="从 Location 或响应体中取得新资源地址。"/>
  <Entry code="202" label="已接受处理" hint="请求已排队，可通过任务编号继续查询处理进度。"/>
  <Entry code="204" label="无内容" hint="操作已完成，客户端无需解析响应体。"/>
  <Entry code="206" label="部分内容" hint="对照 Range 和 Content-Range 检查分段内容。"/>
  <Entry code="301" label="永久移动" hint="更新书签或客户端地址，并留意旧跳转缓存。"/>
  <Entry code="304" label="内容未变" hint="使用本机缓存的实体，核对 ETag 或修改时间。"/>
  <Entry code="307" label="临时重定向" hint="保留原方法及请求体，确认跳转地址符合预期。"/>
  <Entry code="308" label="永久重定向" hint="记录新的访问地址，后续仍保留原始请求方法。"/>
  <Entry code="400" label="请求格式有误" hint="核对参数类型、编码和必填字段。"/>
  <Entry code="401" label="需要认证" hint="检查登录状态、认证方式与令牌有效期。"/>
  <Entry code="403" label="禁止访问" hint="核对当前账号对目标资源的访问权限。"/>
  <Entry code="404" label="找不到资源" hint="逐段核对路由前缀、资源标识和部署位置。"/>
  <Entry code="405" label="方法不允许" hint="查看 Allow 响应头，确认接口支持的请求方法。"/>
  <Entry code="409" label="资源冲突" hint="读取最新版本，检查唯一键和并发修改。"/>
  <Entry code="413" label="请求体过大" hint="核对代理与应用的上传限制，适当缩小文件。"/>
  <Entry code="415" label="媒体类型不支持" hint="对照接口声明调整 Content-Type 与编码。"/>
  <Entry code="422" label="内容无法处理" hint="检查字段约束，结合返回的校验提示修正内容。"/>
  <Entry code="429" label="请求过多" hint="遵循 Retry-After 提示，降低并发与调用频率。"/>
  <Entry code="500" label="服务器内部错误" hint="用请求标识查找服务端异常及其发生时间。"/>
  <Entry code="502" label="网关响应异常" hint="检查上游进程是否正常监听，确认代理协议正确。"/>
  <Entry code="503" label="服务暂时不可用" hint="核对健康检查、维护状态和资源负载。"/>
  <Entry code="504" label="网关超时" hint="分段定位上游延迟，检查数据库与外部依赖。"/>
</Lookup>
