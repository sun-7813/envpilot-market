import {mkdir,writeFile} from "node:fs/promises"
import assert from "node:assert/strict"
import {fileURLToPath} from "node:url"

const [kind,name]=process.argv.slice(2)
const samples={
  lookup:['Lookup, Entry','Lookup','', '<Entry code="1" label="名称" hint="说明"/>'],
  tool:['Utility, Tab','Utility',' capability="storage"', '<Tab label="磁盘" text="查看本地磁盘容量。"/>'],
  runtime:['Software, Tab','Software',' profile="runtime-'+name+'"', '<Tab label="版本" text="导入程序目录并选择版本。"/>'],
  svc:['Software, Tab','Software',' profile="svc-'+name+'" mode="host-port" port="8080"', '<Tab label="服务" text="导入本机程序目录后配置端口。"/>']
}
assert(Object.hasOwn(samples,kind)&&name&&/^[a-z][a-z0-9-]{0,39}$/.test(name),"npm run plugin -- lookup|tool|svc|runtime <小写名称>")
const id=kind+"-"+name
const [imports,tag,attrs,child]=samples[kind]
const dir=fileURLToPath(new URL("plugins/"+id+"/",import.meta.url))
await mkdir(dir)
await writeFile(dir+"App.tsx",`import { ${imports} } from "@envpilot/nsh"

export default <${tag} id="org.envpilot.v3.${id}" title="${name}" version="1.0.0" summary="请填写用途和使用条件"${attrs}>
  ${child}
</${tag}>
`,{flag:"wx"})
console.log(dir+"App.tsx")
if(kind==="runtime"){
  const definition={apiVersion:3,id,version:"0.1.0",name,description:"本机开发工具",kind:"runtime",
    executables:[name+".exe",name],tool:true}
  await writeFile(dir+"definition.json",JSON.stringify(definition,null,2)+"\n",{flag:"wx"})
}
