function projectAction(action, { task, entry, extra }) {
  if (action === "project.installDependencies@1") return { tool:"cargo", args:["fetch"] }
  if (task === "tauri") return { tool:"cargo", args:["tauri", "dev"] }
  const args = ["run"]
  if (task === "release") args.push("--release")
  if (entry) args.push("--bin", entry)
  if (extra) args.push("--")
  return { tool:"cargo", args }
}

function handle(action,input){
  if(action==="runtime.resolve@1")return {id:"rust",version:input?.version??null};
  if(action==="project.tasks@1")return {"managers":[{"id":"cargo","label":"Cargo"}],"tasks":[{"id":"run","label":"cargo run","entry":"","args":"","entryLabel":"二进制目标（可选）","entryPlaceholder":"留空使用默认 target","argumentLabel":"应用参数（位于 -- 之后）"},{"id":"release","label":"Release 模式运行","entry":"","args":"","entryLabel":"二进制目标（可选）","entryPlaceholder":"留空使用默认 target","argumentLabel":"应用参数（位于 -- 之后）"},{"id":"tauri","label":"Tauri 开发模式","entry":"","args":"","argumentLabel":"Tauri CLI 参数","hint":"传递给应用的参数使用 -- -- 参数；这里也可填写 Tauri CLI 选项。"}]};
  return projectAction(action,input);
}
