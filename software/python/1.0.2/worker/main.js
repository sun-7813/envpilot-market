function projectAction(action, { task, entry, host, port, files, manager }) {
  if (action === "project.installDependencies@1") {
    if (manager && !["venv","conda","system"].includes(manager)) return { args:[] }
    const args = ["-m","pip","install"]
    if (files.includes("requirements.txt")) return { args:[...args,"-r","requirements.txt"] }
    if (files.includes("pyproject.toml")) return { args:[...args,"-e","."] }
    return { error:"项目中没有 requirements.txt 或 pyproject.toml" }
  }
  const tasks = {
    fastapi:["-m","uvicorn",entry,"--host",host,"--port",String(port)],
    flask:["-m","flask","--app",entry,"run","--host",host,"--port",String(port)],
    django:[entry,"runserver",host + ":" + port],
    celery:["-m","celery","-A",entry,"worker"],
    script:[entry]
  }
  return { args:tasks[task] }
}

function handle(action,input){
  if(action==="runtime.resolve@1")return {id:"python",version:input?.version??null};
  if(action==="project.tasks@1")return {"managers":[{"id":"venv","label":"venv"},{"id":"conda","label":"Miniconda / Conda"},{"id":"system","label":"系统 Python"}],"tasks":[{"id":"fastapi","label":"FastAPI / Uvicorn","entry":"main:app","args":"--reload","entryLabel":"ASGI 入口","entryPlaceholder":"main:app","usesPort":true,"port":8000,"requiresEntry":true},{"id":"script","label":"Python 脚本","entry":"main.py","args":"","entryLabel":"脚本文件","entryPlaceholder":"main.py","requiresEntry":true},{"id":"flask","label":"Flask 开发服务","entry":"app","args":"--debug","entryLabel":"Flask 应用","entryPlaceholder":"app 或 app:create_app","usesPort":true,"port":5000,"requiresEntry":true},{"id":"django","label":"Django 开发服务","entry":"manage.py","args":"","entryLabel":"管理脚本","entryPlaceholder":"manage.py","usesPort":true,"port":8000,"requiresEntry":true},{"id":"celery","label":"Celery Worker","entry":"tasks","args":"--loglevel=info --pool=solo","entryLabel":"Celery 应用","entryPlaceholder":"tasks","hint":"Celery 官方不支持 Windows；本预设使用 solo 池，正式运行建议使用 WSL。","requiresEntry":true}]};
  return projectAction(action,input);
}
