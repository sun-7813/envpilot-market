import { Software, Tab } from "@envpilot/nsh"

export default <Software id="org.envpilot.v3.php" title="PHP" version="1.0.0"
  summary="执行 PHP 脚本或运行本地开发服务器。" profile="php" tasks="serve script">
  <Tab label="本地服务" text="选择对外提供内容的目录，默认使用 public。仅在本机开发时使用内置服务器。"/>
</Software>
