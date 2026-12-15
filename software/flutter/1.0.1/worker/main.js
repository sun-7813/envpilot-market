function projectAction(action, { task, files }) {
  if (action === "project.run@1" && task === "doctor") return { args:["doctor","-v"] }
  if (!files.includes("pubspec.yaml")) return { error:"FLUTTER_PROJECT_REQUIRED: 项目目录缺少 pubspec.yaml" }
  if (action === "project.installDependencies@1") return { args:["pub","get"] }
  if (!files.includes("web/index.html")) return { error:"FLUTTER_TARGET_MISSING: 项目缺少 Web 平台文件 web/index.html" }
  return { args:["build","web"] }
}

function handle(action,input){
  if(action==="runtime.resolve@1")return {id:"flutter",version:input?.version??null};
  if(action==="project.tasks@1")return {"managers":[{"id":"flutter","label":"Flutter"}],"tasks":[{"id":"build-web","label":"构建 Web","entry":"","args":""},{"id":"doctor","label":"Flutter Doctor","entry":"","args":""}]};
  return projectAction(action,input);
}
