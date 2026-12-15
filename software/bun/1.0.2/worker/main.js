function projectAction(action, input) {
  if (action === 'project.installDependencies@1') return { args: ['install'] }
  if (action !== 'project.run@1') throw Error('未知任务')
  const { task, script, entry, port, host, args = [] } = input
  if (!Array.isArray(args) || args.some(arg => typeof arg !== 'string')) throw Error('参数无效')
  let target
  if (task === 'dev' || task === 'start') target = task
  else if (task === 'script' && typeof script === 'string' && /^[\w][\w.:@/-]*$/.test(script)) target = script
  else if (task === 'file' && typeof entry === 'string' && entry && !entry.startsWith('-')) target = entry
  else throw Error('启动任务无效')
  const argv = ['run', '--bun', target]
  if (task === 'dev') {
    if (!Number.isInteger(port) || port < 1 || port > 65535 || typeof host !== 'string' || !host) throw Error('监听地址无效')
    argv.push('--host', host, '--port', String(port))
  }
  return { args: [...argv, ...args] }
}

function handle(action,input){
  if(action==="runtime.resolve@1")return {id:"bun",version:input?.version??null};
  if(action==="project.tasks@1")return {"managers":[{"id":"bun","label":"Bun"}],"tasks":[{"id":"dev","label":"开发服务（Vite）","entry":"","args":"","script":"dev","usesPort":true,"port":5173,"hint":"此预设为 Vite 传入 host 和 port；其他开发框架请用「自定义脚本」。"},{"id":"start","label":"启动 start 脚本","entry":"","args":"","script":"start"},{"id":"script","label":"自定义 package.json 脚本","entry":"","args":"","script":"dev","scriptLabel":"脚本名称","scriptPlaceholder":"dev、preview 或 server"},{"id":"file","label":"运行 JS / TS 文件","entry":"src/index.ts","args":"","entryLabel":"脚本文件","entryPlaceholder":"src/index.ts","requiresEntry":true}]};
  return projectAction(action,input);
}
