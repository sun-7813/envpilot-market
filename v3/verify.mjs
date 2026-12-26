import {compile,digest,seal,magic,directory} from "./sdk/compile.mjs"
import {generateKeyPairSync,verify} from "node:crypto"
import {readFile,readdir,writeFile} from "node:fs/promises"
import {fileURLToPath} from "node:url"
import assert from "node:assert/strict"
process.chdir(fileURLToPath(new URL(".",import.meta.url)))
const lf=text=>text.replace(/\r\n/g,"\n")
const load=async name=>lf(await readFile(name,"utf8"))
const read=async dir=>load("plugins/"+dir+"/App.tsx")
// The legacy publisher copied executable packages to the site root. Refuse
// a stale checkout before verifying the 15 reviewed v3 source trees.
const root=await readdir("..")
assert(!root.some(name=>name.toLowerCase()==="index.json"),"Remove the retired market index")
const oldFile=/\.(?:epp|envp|ep-local|nshc)$/i
assert(!root.some(name=>oldFile.test(name)),"Remove retired packages from the site root")
for(const folder of root.filter(name=>name.toLowerCase()==="packages")){
  const legacy=(await readdir("../"+folder,{recursive:true})).filter(name=>oldFile.test(name))
  assert.deepEqual(legacy,[],"Remove legacy market packages")
}
const list=(await readdir("plugins")).sort()
const {publicKey,privateKey}=generateKeyPairSync("ed25519")
const release={format:3,sdk:{},packages:[]}
for(const file of (await readdir("sdk")).filter(f=>!f.startsWith(".")&&f!=="node_modules").sort()){
  release.sdk[file]=digest(await load("sdk/"+file))
}
for(const dir of list){
  assert.deepEqual(await readdir("plugins/"+dir),["App.tsx"])
  const source=await read(dir)
  const item=compile(source)
  assert.equal(item.id,"org.envpilot.v3."+dir)
  const bytes=seal(item,privateKey)
  assert(verify(null,Buffer.concat([magic,bytes.subarray(102)]),publicKey,bytes.subarray(38,102)))
  assert(!verify(null,Buffer.concat([directory,bytes.subarray(102)]),publicKey,bytes.subarray(38,102)))
  assert.deepEqual(bytes,seal(item,privateKey))
  release.packages.push({id:item.id,version:item.version,source:digest(source),content:digest(JSON.stringify(item))})
  if(dir==="http-codes"){
    const lookup=term=>item.view.rows.filter(r=>[r.code,r.label,r.hint].some(s=>s.includes(term)))
    assert(lookup("404").some(r=>r.code==="404"))
    assert.equal(lookup("").length,item.view.rows.length)
    assert.equal(lookup("999").length,0)
    assert(lookup("请求").length>0)
  }
}
assert.equal(release.packages.length,15)
if(process.argv[2]==="--record")await writeFile("review.json",JSON.stringify(release,null,2)+"\n")
else assert.deepEqual(JSON.parse(await load("review.json")),release,"review sources, SDK and payloads before recording a change")
console.log("Checked",release.packages.length,"v3 packages and pinned SDK sources")
