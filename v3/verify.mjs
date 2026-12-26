import {compile,digest,seal,magic,directory} from "./sdk/compile.mjs"
import {higher} from "./release.mjs"
import {generateKeyPairSync,verify} from "node:crypto"
import {readFile,readdir,writeFile} from "node:fs/promises"
import {fileURLToPath} from "node:url"
import assert from "node:assert/strict"
process.chdir(fileURLToPath(new URL(".",import.meta.url)))
const lf=text=>text.replace(/\r\n/g,"\n")
const load=async name=>lf(await readFile(name,"utf8"))
const read=async dir=>load("plugins/"+dir+"/App.tsx")
// The legacy publisher copied executable packages to the site root. Refuse
// a stale checkout before verifying the reviewed v3 source trees.
const root=await readdir("..")
assert(!root.some(name=>name.toLowerCase()==="index.json"),"Remove the retired market index")
const oldFile=/\.(?:epp|envp|ep-local|nshc)$/i
assert(!root.some(name=>oldFile.test(name)),"Remove retired packages from the site root")
for(const folder of root.filter(name=>name.toLowerCase()==="packages")){
  const legacy=(await readdir("../"+folder,{recursive:true})).filter(name=>oldFile.test(name))
  assert.deepEqual(legacy,[],"Remove legacy market packages")
}
const list=(await readdir("plugins")).sort()
const profiles=JSON.parse(await load("profiles.json"))
const {publicKey,privateKey}=generateKeyPairSync("ed25519")
const release={format:3,sdk:{},packages:[]}
for(const file of (await readdir("sdk")).filter(f=>!f.startsWith(".")&&f!=="node_modules").sort()){
  release.sdk[file]=digest(await load("sdk/"+file))
}
const dependencies=new Map()
const existing=new Set([...Object.keys(profiles),"apache","caddy","kafka","mailpit","memcached","mongo",
  "mysql","neo4j","nginx","postgres","qdrant","rabbitmq","redis","tomcat"])
for(const dir of list){
  const files=(await readdir("plugins/"+dir)).sort()
  const raw=files.includes("definition.json")?await load("plugins/"+dir+"/definition.json"):undefined
  assert.deepEqual(files,raw?["App.tsx","definition.json"]:["App.tsx"])
  const source=await read(dir)
  const item=compile(source,raw)
  if(raw){
    const d=JSON.parse(raw)
    assert(existing.has(dir) || dir.startsWith(d.kind==="service"?"svc-":"runtime-"),"新软件须使用 svc- 或 runtime- 前缀")
    dependencies.set(dir,d.requires??[])
  }else if(item.view.service)dependencies.set(dir,[])
  assert.equal(item.id,"org.envpilot.v3."+dir)
  if(item.view.kind==="software" && !item.view.service){
    assert(raw,"缺少软件定义 "+dir)
    assert.deepEqual(item.view.tasks,profiles[dir]??[])
  }
  const bytes=seal(item,privateKey)
  assert(verify(null,Buffer.concat([magic,bytes.subarray(102)]),publicKey,bytes.subarray(38,102)))
  assert(!verify(null,Buffer.concat([directory,bytes.subarray(102)]),publicKey,bytes.subarray(38,102)))
  assert.deepEqual(bytes,seal(item,privateKey))
  release.packages.push({id:item.id,version:item.version,source:digest(source+(raw??"")),content:digest(JSON.stringify(item))})
  if(dir==="http-codes"){
    const lookup=term=>item.view.rows.filter(r=>[r.code,r.label,r.hint].some(s=>s.includes(term)))
    assert(lookup("404").some(r=>r.code==="404"))
    assert.equal(lookup("").length,item.view.rows.length)
    assert.equal(lookup("999").length,0)
    assert(lookup("请求").length>0)
  }
}
const resolved=new Set()
function check(id,stack=new Set()){
  if(resolved.has(id))return
  assert(dependencies.has(id),"缺少软件依赖 "+id)
  assert(!stack.has(id),"循环软件依赖 "+id)
  stack.add(id)
  for(const dep of dependencies.get(id))check(dep,stack)
  stack.delete(id)
  resolved.add(id)
}
for(const id of dependencies.keys())check(id)
assert(list.length>0 && list.length<=1024)
const revoked=JSON.parse(await load("withdrawn.json"))
assert(Array.isArray(revoked)&&revoked.every(s=>typeof s==="string"&&/^[0-9a-f]{64}$/.test(s)))
assert.equal(new Set(revoked).size,revoked.length)
if(process.env.GITHUB_EVENT_NAME==="pull_request"){
  const {execFileSync}=await import("node:child_process")
  const prior=name=>JSON.parse(execFileSync("git",["show","HEAD^1:v3/"+name],{encoding:"utf8"}))
  const before=prior("review.json")
  if(before.sdk["seal.mjs"])assert(prior("withdrawn.json").every(x=>revoked.includes(x)),"撤回记录不可删除")
  for(const old of before.packages){
    const item=release.packages.find(p=>p.id===old.id)
    if(!item)assert(revoked.includes(old.content),"丢失未撤回插件 "+old.id)
    else if(item.content!==old.content)assert(higher(item.version,old.version),"提高版本号 "+item.id)
  }
}
if(process.argv[2]==="--record")await writeFile("review.json",JSON.stringify(release,null,2)+"\n")
else assert.deepEqual(JSON.parse(await load("review.json")),release,"review sources, SDK and payloads before recording a change")
console.log("Checked",release.packages.length,"v3 packages and pinned SDK sources")
