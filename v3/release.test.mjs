import {test} from "node:test"
import assert from "node:assert/strict"
import {generateKeyPairSync,verify} from "node:crypto"
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from "node:fs"
import {join} from "node:path"
import {tmpdir} from "node:os"
import {publish} from "./release.mjs"
import {compile,digest,magic,directory} from "./sdk/compile.mjs"

test("new template, upgrade, immutable package, withdrawal and replay checks",t=>{
  const out=mkdtempSync(join(tmpdir(),"market-test-"))
  t.after(()=>rmSync(out,{recursive:true,force:true}))
  const {publicKey,privateKey:key}=generateKeyPairSync("ed25519")
  const publisher=Buffer.from(publicKey.export({format:"jwk"}).x,"base64url").toString("hex")
  const item=compile('import {Lookup,Entry} from "@envpilot/nsh";export default <Lookup id="org.envpilot.v3.lookup-test" title="Demo" summary="Demo" version="1.0.0"><Entry label="One" code="1" hint="Demo"/></Lookup>')
  const build=(items,withdrawn=[],extra={})=>publish({items,review:{packages:items.map(p=>({...p,content:digest(JSON.stringify(p))}))},key,publisher,out,withdrawn,...extra})
  const check=(name,header)=>{
    const bytes=readFileSync(join(out,name))
    assert(verify(null,Buffer.concat([header,bytes.subarray(102)]),publicKey,bytes.subarray(38,102)))
    return JSON.parse(bytes.subarray(102))
  }
  assert.throws(()=>build([item],[],{initial:true,publisher:"00".repeat(32)}))
  assert.throws(()=>build([item],[],{initial:true,review:{packages:[]}}))
  build([item],[],{initial:true})
  const old=check("index.epm",directory).packages[0]
  assert.throws(()=>build([{...item,summary:"changed"}]))
  const next={...item,version:"1.0.1"}
  assert.equal(build([next]).generation,2)
  assert.deepEqual(check(old.sha256+".epp",magic),JSON.parse(JSON.stringify(item)))
  assert.throws(()=>build([item]))
  const current=check("index.epm",directory).packages[0]
  assert.equal(build([next],[current.content]).count,0)
  assert.throws(()=>build([next]))
  assert.throws(()=>build([item],[current.content]))
  const broken=readFileSync(join(out,"index.epm"))
  broken[38]^=1
  writeFileSync(join(out,"index.epm"),broken)
  assert.throws(()=>build([next],[current.content]))
})

test("new service has fixed launch arguments and optional pinned distribution",()=>{
  const source='import {Software,Tab} from "@envpilot/nsh";export default <Software id="org.envpilot.v3.svc-demo" title="Demo" summary="Demo" version="1.0.0" profile="svc-demo" mode="listen" port="8080"><Tab label="Service" text="Local"/></Software>'
  assert.equal(compile(source).view.service.port,8080)
  for(const bad of ['mode="shell"','mode="listen" args="run"','mode="listen" url="https://example.org/a.zip"']){
    assert.throws(()=>compile(source.replace('mode="listen"',bad)))
  }
})

test("software definition and tool identity are part of the signed payload",()=>{
  const source='import {Software,Tab} from "@envpilot/nsh";export default <Software id="org.envpilot.v3.runtime-demo" title="Demo" summary="Demo" profile="runtime-demo" version="1.0.0"><Tab label="Demo" text="Demo"/></Software>'
  const d={apiVersion:3,id:"runtime-demo",name:"Demo",description:"Demo",kind:"runtime",executables:["demo.exe"]}
  const build=patch=>compile(source,JSON.stringify({...d,...patch}))
  assert.deepEqual(JSON.parse(build({}).view.definition),d)
  assert.notEqual(build({description:"Changed"}).view.definition,build({}).view.definition)
  for(const patch of [{id:"redis"},{executables:["../demo.exe"]},{requires:[d.id]},{kind:"service"}]){
    assert.throws(()=>build(patch))
  }
  const panel=source.replaceAll("Software","Workbench").replace("runtime-demo","workbench-docker").replace(' profile="runtime-demo"',"")
  assert.equal(compile(panel).view.capability,"docker")
  assert.throws(()=>compile(panel.replace("workbench-docker","workbench-shell")))
  assert.throws(()=>compile(panel,JSON.stringify(d)))
})
