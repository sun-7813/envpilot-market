function projectAction(action, { task, files, download }) {
  if (!files.includes("pom.xml")) return { error:"MAVEN_PROJECT_REQUIRED: 项目目录缺少 pom.xml" }
  const goal = action === "project.installDependencies@1" ? "dependency:go-offline" : task
  return { args:["--batch-mode", "-Dmaven.repo.local=" + download + "/maven-repository", goal] }
}

function handle(action,input){
  if(action==="runtime.resolve@1")return {id:"maven",version:input?.version??null};
  if(action==="project.tasks@1")return {"managers":[{"id":"maven","label":"Maven"}],"tasks":[{"id":"package","label":"打包（package）","entry":"","args":""},{"id":"test","label":"测试（test）","entry":"","args":""},{"id":"verify","label":"验证（verify）","entry":"","args":""}]};
  return projectAction(action,input);
}
