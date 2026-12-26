import { Software, Tab } from "@envpilot/nsh"

export default <Software id="org.envpilot.v3.java" title="Java" version="1.1.0"
  summary="管理 JDK 并运行 JAR、源码或已编译的类。" profile="java" tasks="jar source class">
  <Tab label="运行方式" text="JAR 需要完整文件路径，主类填写带包名的类名。项目可分别绑定 JDK。"/>
</Software>
