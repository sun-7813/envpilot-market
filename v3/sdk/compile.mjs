import assert from "node:assert/strict"
import ts from "typescript"
export {magic,directory,digest,seal} from "./seal.mjs"
const fits=(value,max)=>!value||Buffer.byteLength(value)<=max
const sdk=new Set(["Lookup","Entry","Software","Tab","Worker","Task","Utility","Workbench"])

function fields(node,allow,imports) {
  const tag=node.tagName.getText()
  assert(imports.has(tag),"组件未从 @envpilot/nsh 导入")
  const result=Object.create(null)
  for (const field of node.attributes.properties) {
    assert(ts.isJsxAttribute(field) && field.initializer && ts.isStringLiteral(field.initializer),"只允许文本属性")
    const key=field.name.getText()
    assert(allow.includes(key) && !(key in result),"未知或重复属性 "+key)
    const text=field.initializer.text.trim()
    assert(text.length>0 && text.length<=1000 && !/[\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(text) && !/[\u0000-\u001f]/.test(text),"属性值无效")
    result[key]=text
  }
  return result
}

export function compile(text, definition) {
  const file=ts.createSourceFile("App.tsx",text,ts.ScriptTarget.ESNext,true,ts.ScriptKind.TSX)
  assert.equal(file.parseDiagnostics.length,0,"TSX 语法错误")
  assert.equal(file.statements.length,2,"只允许导入模板和导出单个根组件")
  const [use,statement]=file.statements
  assert(ts.isImportDeclaration(use) && use.moduleSpecifier.text==="@envpilot/nsh" &&
    !use.importClause?.name && ts.isNamedImports(use.importClause.namedBindings) && !use.attributes)
  const imports=new Set()
  for(const item of use.importClause.namedBindings.elements) {
    assert(!item.propertyName && sdk.has(item.name.text),"不支持的导入")
    imports.add(item.name.text)
  }
  assert(ts.isExportAssignment(statement) && !statement.isExportEquals)
  let root=statement.expression
  while(ts.isParenthesizedExpression(root))root=root.expression
  assert(ts.isJsxElement(root),"请直接导出 NSH 模板")
  const tag=root.openingElement.tagName.getText()
  assert(["Software","Lookup","Worker","Utility","Workbench"].includes(tag),"不支持的页面模板")
  const common=["title","id","summary","version"]
  const meta=fields(root.openingElement,common.concat(tag==="Software"?["profile","tasks","mode","port","release","url","sha256"]:tag==="Lookup"?["directoryTitle"]:tag==="Utility"?["capability"]:[]),imports)
  assert(definition===undefined || tag==="Software","只有软件插件可携带软件定义")
  const {id,title,version,summary}=meta
  assert(fits(meta.directoryTitle,192) && fits(summary,1000) && fits(title,meta.mode?100:192))
  assert(common.every(k=>!!meta[k]) && /^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*){2,}$/.test(id) &&
    !id.startsWith("ep.") && id.length<=100 && title.length<=64 && /^\d+\.\d+\.\d+$/.test(version),"插件身份或版本无效")
  assert(version.split(".").every(n=>String(Number(n))===n && Number.isSafeInteger(Number(n))),"版本号必须是规范的三段整数")
  const children=[]
  for (const node of root.children) {
    if (ts.isJsxText(node) && !node.text.trim()) continue
    const [component,attrs]=tag==="Lookup"?["Entry",["code","label","hint"]]:tag==="Worker"?["Task",["label","action"]]:["Tab",["label","text"]]
    assert(ts.isJsxSelfClosingElement(node) && node.tagName.getText()===component,"不支持的子组件")
    const row=fields(node,attrs,imports)
    assert(attrs.every(k=>!!row[k]),"缺少组件属性")
    assert(fits(row.label,tag==="Lookup"?320:tag==="Software"?90:96))
    assert(fits(row.action,60)&&fits(row.code,128)&&fits(row.text,tag==="Utility"?1200:3000)&&fits(row.hint,3000))
    children.push(Object.fromEntries(attrs.map(key=>[key,row[key]])))
  }
  assert(children.length>0 && children.length<=(tag==="Software"?8:2000))
  if(tag==="Workbench"){
    const capability=id.slice("org.envpilot.v3.workbench-".length)
    const counts={docker:1,http:2,ssh:2,assistant:1}
    assert(id==="org.envpilot.v3.workbench-"+capability && Object.hasOwn(counts,capability))
    assert(children.length===counts[capability]&&children.every(t=>fits(t.label,90)&&fits(t.text,300)))
    return {format:3,sdkMajor:3,engine:"nsh-0.10.1",id,title,version,summary,view:{kind:"workbench",capability,tabs:children}}
  }
  if(tag==="Worker"||tag==="Utility"){
    assert((!id.startsWith("org.envpilot.") || (tag==="Utility" && /^org\.envpilot\.v3\.tool-[a-z][a-z0-9-]*$/.test(id)))&&children.length===1,"模板只接受一个任务，不能使用宿主保留身份")
    const capability=meta.capability
    if(tag==="Utility")assert(["download","library","git","storage","preview"].includes(capability),"未登记的受控模板")
    const {label,action,text}=children[0]
    const view=tag==="Worker"?{kind:"worker",label,action}:{kind:"utility",capability,label,text}
    return {format:3,sdkMajor:3,engine:"nsh-0.10.1",id,title,version,summary,view}
  }
  const view=tag==="Software" ?
    {kind:"software",profile:meta.profile,tasks:meta.tasks?.split(/\s+/)??[],tabs:children} :
    {kind:"lookup",directoryTitle:meta.directoryTitle,rows:children}
  if(tag==="Software") {
    assert(meta.profile && id==="org.envpilot.v3."+meta.profile)
    const {mode,port,release,url,sha256}=meta
    if(definition!==undefined){
      const d=JSON.parse(definition)
      assert(!mode&&!port&&!release&&!url&&!sha256&&d.id===meta.profile)
      assert(/^[a-z][a-z0-9-]{0,39}$/.test(d.id)&&["service","runtime"].includes(d.kind))
      assert(d.name && d.description && [1,2,3].includes(d.apiVersion))
      assert(Array.isArray(d.executables)&&d.executables.length&&d.executables.every(x=>/^[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9]+)?$/.test(x)))
      assert((d.kind==="service")===!!d.service && (!d.service||d.port>0&&d.port<=65535))
      assert(!d.requires||Array.isArray(d.requires)&&d.requires.every(x=>x!==d.id&&/^[a-z][a-z0-9-]*$/.test(x)))
      view.definition=JSON.stringify(d)
      assert(fits(view.definition,256*1024))
    } else if(meta.profile.startsWith("svc-")){
      assert(/^svc-[a-z][a-z0-9-]{0,39}$/.test(meta.profile) && !meta.tasks)
      const validName=value=>!/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(value) && !value.endsWith(".")
      assert(validName(meta.profile.slice(4)))
      assert(["host-port","listen","addr"].includes(mode) && /^[1-9]\d{0,4}$/.test(port) && +port<=65535)
      view.service={mode,port:+port}
      if(release || url || sha256){
        assert(release && validName(release) && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/.test(release))
        assert(url && !url.includes("/../") && !url.includes("/./") && /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/download\/[\w.-]+\/[\w.-]+\.zip$/.test(url))
        assert(sha256 && /^[a-f0-9]{64}$/.test(sha256))
        view.service.distribution={release,url,sha256}
      }
    } else assert(!mode && !port && !release && !url && !sha256,"内置配置不可覆盖")
  }
  else {
    assert.equal(new Set(children.map(row=>row.code)).size,children.length,"查询键重复")
    assert(!id.startsWith("org.envpilot.v3.") || id==="org.envpilot.v3.http-codes" || /^org\.envpilot\.v3\.lookup-[a-z][a-z0-9-]*$/.test(id))
  }
  return {format:3,sdkMajor:3,engine:"nsh-0.10.1",id,title,version,summary,view}
}
