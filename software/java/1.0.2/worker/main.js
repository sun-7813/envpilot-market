function projectAction(action, { task, entry, files }) {
  if (action === "project.installDependencies@1")
    return { tool:files.includes("mvnw.cmd") ? "mvnw" : "mvn", args:["dependency:resolve"] }
  return { args:task === "jar" ? ["-jar", entry] : [entry] }
}

function handle(action,input){
  if(action==="runtime.resolve@1")return {id:"java",version:input?.version??null};
  if(action==="project.tasks@1")return {"managers":[{"id":"java","label":"Java"}],"tasks":[{"id":"jar","label":"运行 JAR","entry":"app.jar","args":"","entryLabel":"JAR 文件","entryPlaceholder":"app.jar","argumentLabel":"应用参数","requiresEntry":true},{"id":"source","label":"运行 Java 源文件","entry":"Main.java","args":"","entryLabel":"Java 源文件","entryPlaceholder":"Main.java","argumentLabel":"应用参数","requiresEntry":true},{"id":"class","label":"运行主类","entry":"com.example.Main","args":"","entryLabel":"主类名称","entryPlaceholder":"com.example.Main","argumentLabel":"应用参数","requiresEntry":true}]};
  return projectAction(action,input);
}
