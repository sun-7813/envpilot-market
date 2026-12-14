import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { crc32 } from 'node:zlib'
import { createHash } from 'node:crypto'

// Little-endian ZIP records, stored verbatim with a fixed DOS date.
function words(...numbers) {
  const bytes = Buffer.alloc(numbers.length * 2)
  numbers.forEach((v,i) => bytes.writeUInt16LE(v & 65535, i*2))
  return bytes
}
const pair = n => [n, n >>> 16]
mkdirSync('packages', { recursive:true })
for (const version of readdirSync('source').sort()) {
  const bodies = [], directory = []
  let offset = 0
  for (const path of ['manifest.json','index.html','data/resources.json']) {
    const name = Buffer.from(path)
    const data = readFileSync('source/' + version + '/' + path)
    const common = words(20,0,0,0,33,...pair(crc32(data)),...pair(data.length),...pair(data.length),name.length,0)
    const local = Buffer.concat([words(0x4b50,0x0403), common,name,data])
    bodies.push(local)
    directory.push(Buffer.concat([words(0x4b50,0x0201,20),common,words(0,0,0,0,0,...pair(offset)),name]))
    offset += local.length
  }
  const central = Buffer.concat(directory)
  const zip = Buffer.concat([...bodies,central,words(0x4b50,0x0605,0,0,3,3,...pair(central.length),...pair(offset),0)])
  writeFileSync('packages/http-' + version + '.epp',zip)
  console.log(version, createHash('sha256').update(zip).digest('hex'))
}
