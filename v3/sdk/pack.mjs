#!/usr/bin/env node
import { buildWorker } from "./worker.mjs"
import { compile, seal, directory, digest } from "./compile.mjs"
import { readFile, writeFile, readdir, mkdir, lstat } from "node:fs/promises"
import { resolve, join } from "node:path"
import { createPrivateKey, generateKeyPairSync } from "node:crypto"
import assert from "node:assert/strict"

const [op,path,output,generation,withdrawals]=process.argv.slice(2)
assert(path,"需要 TSX 源码目录或开发密钥输出路径")
async function key(){
  const file=process.env.ENVPILOT_SIGNING_KEY_V3
  assert(file,"请通过 ENVPILOT_SIGNING_KEY_V3 指定 Ed25519 私钥文件")
  return createPrivateKey(await readFile(file))
}
async function app(dir){
  const files=await readdir(dir)
  assert(files.includes("App.tsx"),"缺少 App.tsx")
  const file=join(dir,"App.tsx")
  const meta=await lstat(file)
  assert(meta.isFile() && meta.size<=1024*1024)
  const definition=files.includes("definition.json")?join(dir,"definition.json"):undefined
  if(definition){
    const stat=await lstat(definition)
    assert(stat.isFile()&&stat.size<=512*1024)
  }
  const result=compile(await readFile(file,"utf8"),definition?await readFile(definition,"utf8"):undefined)
  const worker=result.view.kind==="worker"
  assert.deepEqual(files.sort(),worker?["App.tsx","main.rs"]:definition?["App.tsx","definition.json"]:["App.tsx"],"禁止附带其他文件")
  if(worker){
    assert(op==="pack-worker","含 Rust 源码的包请先审查，再显式运行 pack-worker")
    Object.assign(result.view,await buildWorker(dir))
  }
  return result
}
if(op==="dev-key") {
  const {privateKey,publicKey}=generateKeyPairSync("ed25519")
  await writeFile(path,privateKey.export({format:"pem",type:"pkcs8"}),{mode:0o600,flag:"wx"})
  console.log(Buffer.from(publicKey.export({format:"jwk"}).x,"base64url").toString("hex"))
} else if(op==="pack"||op==="pack-worker") {
  const payload=await app(path)
  const bytes=seal(payload,await key())
  await writeFile(output,bytes,{flag:"wx"})
  console.log(payload.id,payload.version,digest(bytes))
} else if(op==="check"){
  console.log(JSON.stringify(await app(path),null,2))
} else if(op==="review" || op==="market"){
  const list=[]
  for(const name of (await readdir(path)).sort()){
    assert(/^[a-z0-9-]+$/.test(name))
    const dir=resolve(path,name)
    assert((await lstat(dir)).isDirectory())
    const payload=await app(dir)
    assert(!list.some(p=>p.id===payload.id))
    list.push(payload)
  }
  if(op==="review"){
    await writeFile(output,JSON.stringify(list,null,2)+"\n")
  }else{
    const serial=Number(generation)
    assert(Number.isSafeInteger(serial)&&serial>0)
    const revoked=withdrawals?JSON.parse(await readFile(withdrawals,"utf8")):[]
    assert(Array.isArray(revoked) && revoked.every(v=>typeof v==="string" && /^[0-9a-f]{64}$/.test(v)))
    const signer=await key()
    const packages=[]
    await mkdir(output,{recursive:true})
    for(const item of list){
      const bytes=seal(item,signer)
      const sha256=digest(bytes)
      const content=digest(JSON.stringify(item))
      if(revoked.includes(content)) continue
      await writeFile(join(output,sha256+".epp"),bytes,{flag:"wx"})
      packages.push({id:item.id,title:item.title,summary:item.summary,version:item.version,content,sha256})
    }
    const index=seal({format:3,generation:serial,packages,withdrawn:revoked},signer,directory)
    await writeFile(join(output,"index.epm"),index,{flag:"wx"})
    console.log("v3",serial,packages.length,digest(index))
  }
} else throw Error("dev-key, check, pack, pack-worker, review, market")
