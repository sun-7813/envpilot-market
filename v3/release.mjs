// The signing job needs only Node built-ins and the reviewed envelope encoder.
import {createPrivateKey,createPublicKey,verify} from "node:crypto"
import {existsSync,readFileSync,writeFileSync,mkdirSync} from "node:fs"
import {join,resolve} from "node:path"
import {fileURLToPath} from "node:url"
import assert from "node:assert/strict"
import {seal,directory,digest} from "./sdk/seal.mjs"

const read=path=>JSON.parse(readFileSync(path,"utf8"))
const hash=value=>digest(JSON.stringify(value))
export const higher=(a,b)=>{
  const prior=b.split(".").map(Number)
  for(const [i,n] of a.split(".").map(Number).entries())if(n!==prior[i])return n>prior[i]
  return false
}
export function publish({items,review,withdrawn,key,publisher,out,initial=false}){
  const pub=createPublicKey(key)
  assert.equal(Buffer.from(pub.export({format:"jwk"}).x,"base64url").toString("hex"),publisher,"签名身份不符")
  assert.deepEqual(items.map(({id,version},i)=>({id,version,content:hash(items[i])})),
    review.packages.map(({id,version,content})=>({id,version,content})),"构建内容与审核记录不符")
  assert(items.length>0&&items.length<=1024&&new Set(items.map(p=>p.id)).size===items.length)
  assert(Array.isArray(withdrawn)&&withdrawn.every(x=>typeof x==="string"&&/^[0-9a-f]{64}$/.test(x)))
  assert.equal(new Set(withdrawn).size,withdrawn.length)
  const path=join(out,"index.epm")
  let previous={generation:0,packages:[],withdrawn:[]}
  if(!initial){
    const bytes=readFileSync(path)
    assert(bytes.subarray(0,6).equals(directory)&&bytes.subarray(6,38).toString("hex")===publisher)
    assert(verify(null,Buffer.concat([directory,bytes.subarray(102)]),pub,bytes.subarray(38,102)),"旧索引验签失败")
    previous=JSON.parse(bytes.subarray(102))
  }else assert(!existsSync(path))
  assert(previous.withdrawn.every(x=>withdrawn.includes(x)),"不能恢复已撤回内容")
  const packages=[]
  const files=new Map()
  for(const item of items){
    const {id,title,summary,version}=item
    const content=hash(item)
    const old=previous.packages.find(p=>p.id===id)
    if(old&&old.content!==content)assert(higher(version,old.version),id+" 修改后必须提高版本号")
    if(withdrawn.includes(content))continue
    const bytes=seal(item,key)
    const sha256=digest(bytes)
    files.set(sha256,bytes)
    packages.push({id,title,summary,version,content,sha256})
  }
  for(const old of previous.packages){
    assert(packages.some(p=>p.id===old.id)||withdrawn.includes(old.content),"删除插件前必须撤回 "+old.id)
  }
  // Keep a high-water mark when an ID is absent from the latest index.
  const historyPath=join(out,"versions.json")
  const versions=initial?{}:read(historyPath)
  for(const entry of packages){
    const prior=versions[entry.id]
    if(prior&&prior.content!==entry.content)assert(higher(entry.version,prior.version),"禁止复用历史版本 "+entry.id)
    versions[entry.id]={version:entry.version,content:entry.content}
  }
  const generation=previous.generation+1
  assert(Number.isSafeInteger(generation))
  const index=seal({format:3,generation,packages,withdrawn:withdrawn.toSorted()},key,directory)
  mkdirSync(out,{recursive:true})
  for(const [sha,bytes] of files){
    const target=join(out,sha+".epp")
    if(existsSync(target))assert.equal(digest(readFileSync(target)),sha,"已发布包被修改")
    else writeFileSync(target,bytes,{flag:"wx"})
  }
  writeFileSync(historyPath,JSON.stringify(versions,null,2)+"\n")
  writeFileSync(path,index)
  return {generation,count:packages.length,index:digest(index)}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [source,out,mode]=process.argv.slice(2)
  const key=createPrivateKey(process.env.MARKET_SIGNING_KEY)
  delete process.env.MARKET_SIGNING_KEY
  const result=publish({items:read(source),review:read("v3/review.json"),withdrawn:read("v3/withdrawn.json"),
    publisher:readFileSync("v3/publisher.hex","utf8").trim(),key,out,initial:mode==="--initial"})
  console.log(result)
}
