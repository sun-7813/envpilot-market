function projectAction(action, { manager, task, entry, script, host, port, extra }) {
  if (action === "project.installDependencies@1")
    return { tool: manager === "node" ? "npm" : manager, args: ["install"] }
  if (manager === "node") return { args: task === "dev" ? ["--watch", entry] : [entry] }
  const args = ["run", task === "script" ? script : task]
  if (manager === "npm" && (task === "dev" || extra)) args.push("--")
  if (task === "dev") args.push("--host", host, "--port", String(port))
  return { tool: manager, args }
}

function handle(action,input){
  if(action==="runtime.resolve@1")return {id:"node",version:input?.version??null};
  if(action==="project.tasks@1")return {"managers":[{"id":"npm","label":"npm"},{"id":"pnpm","label":"pnpm"},{"id":"yarn","label":"Yarn"},{"id":"node","label":"Node.js 直接运行"}],"tasks":[{"id":"dev","label":"开发服务（Vite）","entry":"","args":"","script":"dev","usesPort":true,"port":5173,"hint":"此预设为 Vite 传入 host 和 port；其他开发框架请用「自定义脚本」。"},{"id":"start","label":"启动 start 脚本","entry":"","args":"","script":"start"},{"id":"script","label":"自定义 package.json 脚本","entry":"","args":"","script":"dev","scriptLabel":"脚本名称","scriptPlaceholder":"dev、preview 或 server"}],"managerTasks":{"node":[{"id":"dev","label":"监听并运行脚本","entry":"src/index.js","args":"","entryLabel":"脚本文件","entryPlaceholder":"src/index.js","requiresEntry":true},{"id":"start","label":"直接运行脚本","entry":"src/index.js","args":"","entryLabel":"脚本文件","entryPlaceholder":"src/index.js","requiresEntry":true},{"id":"script","label":"运行指定脚本","entry":"scripts/task.js","args":"","entryLabel":"脚本文件","entryPlaceholder":"scripts/task.js","requiresEntry":true}]}};
  return projectAction(action,input);
}
