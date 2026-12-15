function projectAction(action, { task, host, port, entry, extra }) {
  if (action === "project.installDependencies@1") return { tool:"composer", args:["install"] }
  if (task === "serve") return { args:["-S", host + ":" + port, "-t", entry] }
  return { args: extra ? [entry, "--"] : [entry] }
}

function handle(action,input){
  if(action==="runtime.resolve@1")return {id:"php",version:input?.version??null};
  if(action==="project.tasks@1")return {"managers":[{"id":"php","label":"PHP"}],"tasks":[{"id":"serve","label":"PHP 开发服务器","entry":"public","args":"","entryLabel":"网站根目录","entryPlaceholder":"public","usesPort":true,"port":8000,"requiresEntry":true},{"id":"script","label":"运行 PHP 脚本","entry":"index.php","args":"","entryLabel":"脚本文件","entryPlaceholder":"index.php","requiresEntry":true}]};
  return projectAction(action,input);
}
