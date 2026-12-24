import {execFileSync} from "node:child_process"
import {lstat,readFile,writeFile,mkdir,mkdtemp,rm} from "node:fs/promises"
import {resolve,join,dirname} from "node:path"
import assert from "node:assert/strict"
import {digest} from "./compile.mjs"

const target="x86_64-pc-windows-msvc"
const args=["main.rs","--edition=2021","--crate-name","envpilot_worker","--target",target,
  "-C","opt-level=z","-C","target-feature=+crt-static","-C","panic=abort","-C","strip=symbols","-C","link-arg=/Brepro","-o","worker.exe"]

// A publisher builds its own source only. The installed app independently
// compares the signed build with the artifact rebuilt from the reviewed tree.
export async function buildWorker(dir){
  const source=join(dir,"main.rs")
  const meta=await lstat(source)
  assert(meta.isFile() && meta.size>0 && meta.size<=256*1024)
  const code=(await readFile(source,"utf8")).replaceAll("\r\n","\n")
  assert(process.platform==="win32"&&process.arch==="x64","独立 Rust 任务首版限 Windows x64")
  const base=resolve(process.env.TEMP?.match(/^D:\\/i)?process.env.TEMP:"D:\\Temp")
  await mkdir(base,{recursive:true})
  const cwd=await mkdtemp(join(base,"envpilot-worker-"))
  try{
    const options={cwd,windowsHide:true,env:{...process.env,TEMP:cwd,TMP:cwd}}
    const rustc=process.env.RUSTC||"rustc"
    const version=execFileSync(rustc,["--version"],options).toString().trim()
    await writeFile(join(cwd,"main.rs"),code)
    execFileSync(rustc,args,options)
    const image=await readFile(join(cwd,"worker.exe"))
    assert(image.length<500*1024,"独立任务程序过大")
    const pe=image.readUInt32LE(0x3c)
    assert.equal(image.readUInt32LE(pe),0x4550,"缺少 Windows PE 头")
    assert.equal(image.readUInt16LE(pe+4),0x8664,"需要 Windows x64")
    assert.equal(image.readUInt16LE(pe+24+68),2,'Rust 任务请声明 #![windows_subsystem="windows"]，通过已有管道收发消息')
    return {build:{target,entry:"worker.exe",source:digest(code),compiler:version,arguments:digest(JSON.stringify(args)),
      sha256:digest(image)},image:image.toString("hex")}
  }finally{
    assert(dirname(resolve(cwd))===base)
    await rm(cwd,{recursive:true,force:true})
  }
}
