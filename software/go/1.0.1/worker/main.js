function projectAction(action, { entry }) {
  return { args: action === "project.installDependencies@1" ? ["mod", "download"] : ["run", entry] }
}

function handle(action,input){
  if(action==="runtime.resolve@1")return {id:"go",version:input?.version??null};
  if(action==="project.tasks@1")return {"managers":[{"id":"go","label":"Go"}],"tasks":[{"id":"run","label":"运行 Go 包 / 文件","entry":".","args":"","entryLabel":"包目录或文件","entryPlaceholder":". 或 main.go","requiresEntry":true}]};
  return projectAction(action,input);
}
