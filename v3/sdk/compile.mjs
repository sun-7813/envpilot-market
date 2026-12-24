import { createHash, sign } from "node:crypto"
import assert from "node:assert/strict"
import ts from "typescript"

export const magic=Buffer.from("EPP3\r\n")
export const directory=Buffer.from("EPM3\r\n")
export const digest=data=>createHash("sha256").update(data).digest("hex")
const sdk=new Set(["Lookup","Entry","Software","Tab","Worker","Task","Utility"])

function fields(node,allow,imports) {
  const tag=node.tagName.getText()
  assert(imports.has(tag),"组件未从 @envpilot/nsh 导入")
  const result=Object.create(null)
  for (const field of node.attributes.properties) {
    assert(ts.isJsxAttribute(field) && field.initializer && ts.isStringLiteral(field.initializer),"只允许文本属性")
    const key=field.name.getText()
    assert(allow.includes(key) && !(key in result),"未知或重复属性 "+key)
    const text=field.initializer.text.trim()
    assert(text.length>0 && text.length<=1000 && !/[\u0000-\u001f]/.test(text),"属性值无效")
    result[key]=text
  }
  return result
}

export function compile(text) {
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
  assert(["Software","Lookup","Worker","Utility"].includes(tag),"不支持的页面模板")
  const common=["title","id","summary","version"]
  const meta=fields(root.openingElement,common.concat(tag==="Software"?["profile","tasks"]:tag==="Lookup"?["directoryTitle"]:tag==="Utility"?["capability"]:[]),imports)
  const {id,title,version,summary}=meta
  assert(common.every(k=>!!meta[k]) && /^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*){2,}$/.test(id) &&
    !id.startsWith("ep.") && id.length<=100 && title.length<=64 && /^\d+\.\d+\.\d+$/.test(version),"插件身份或版本无效")
  const children=[]
  for (const node of root.children) {
    if (ts.isJsxText(node) && !node.text.trim()) continue
    const [component,attrs]=tag==="Lookup"?["Entry",["code","label","hint"]]:tag==="Worker"?["Task",["label","action"]]:["Tab",["label","text"]]
    assert(ts.isJsxSelfClosingElement(node) && node.tagName.getText()===component,"不支持的子组件")
    const row=fields(node,attrs,imports)
    assert(attrs.every(k=>!!row[k]),"缺少组件属性")
    children.push(row)
  }
  assert(children.length>0 && children.length<=(tag==="Software"?8:2000))
  if(tag==="Worker"||tag==="Utility"){
    assert(!id.startsWith("org.envpilot.")&&children.length===1,"模板只接受一个任务，不能使用宿主保留身份")
    const capability=meta.capability
    if(tag==="Utility")assert(["download","library","git","storage","preview"].includes(capability),"未登记的受控模板")
    const {label,action,text}=children[0]
    const view=tag==="Worker"?{kind:"worker",label,action}:{kind:"utility",capability,label,text}
    return {format:3,sdkMajor:3,engine:"nsh-0.10.1",id,title,version,summary,view}
  }
  const view=tag==="Software" ?
    {kind:"software",profile:meta.profile,tasks:meta.tasks?.split(/\s+/)??[],tabs:children} :
    {kind:"lookup",directoryTitle:meta.directoryTitle,rows:children}
  if(tag==="Software") assert(meta.profile && id==="org.envpilot.v3."+meta.profile)
  else {
    assert.equal(new Set(children.map(row=>row.code)).size,children.length,"查询键重复")
    assert(!id.startsWith("org.envpilot.v3.") || id==="org.envpilot.v3.http-codes")
  }
  return {format:3,sdkMajor:3,engine:"nsh-0.10.1",id,title,version,summary,view}
}

// Ed25519 over the exact wire payload and an independent domain for each purpose.
export function seal(body,key,header=magic) {
  assert(key.asymmetricKeyType==="ed25519" && key.type==="private")
  const payload=Buffer.from(JSON.stringify(body))
  assert(payload.length<=1024*1024)
  const publicKey=Buffer.from(key.export({format:"jwk"}).x,"base64url")
  const signature=sign(null,Buffer.concat([header,payload]),key)
  return Buffer.concat([header,publicKey,signature,payload])
}
