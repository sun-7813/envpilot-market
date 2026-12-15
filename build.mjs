import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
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
const packages = readdirSync('source').sort().map(version => ({
  folder: 'source/' + version, asset: 'http-' + version,
  files: ['manifest.json','index.html','data/resources.json'],
}))
for (const id of readdirSync('software').sort()) {
  for (const version of readdirSync('software/' + id).sort()) {
    packages.push({folder: 'software/' + id + '/' + version, asset: id + '-' + version,
      files: existsSync('software/' + id + '/' + version + '/ui/page.json')
        ? ['assets/native.json','assets/rules.json','manifest.json','signature.json','ui/page.json','worker/main.js']
        : existsSync('software/' + id + '/' + version + '/ui/bundle.nshc')
        ? ['assets/native.json','assets/rules.json','manifest.json','signature.json','ui/bundle.nshc','worker/main.js']
        : existsSync('software/' + id + '/' + version + '/signature.json')
        ? ['manifest.json','native.json','nsh/bundle.nshc','rules.json','signature.json']
        : existsSync('software/' + id + '/' + version + '/rules.json')
        ? ['manifest.json','native.json','nsh/bundle.nshc','rules.json']
        : ['manifest.json','native.json']})
  }
}
for (const {folder, asset, files} of packages) {
  const bodies = [], directory = []
  let offset = 0
  for (const path of files) {
    const name = Buffer.from(path)
    const data = readFileSync(folder + '/' + path)
    const common = words(20,0,0,0,33,...pair(crc32(data)),...pair(data.length),...pair(data.length),name.length,0)
    const local = Buffer.concat([words(0x4b50,0x0403), common,name,data])
    bodies.push(local)
    directory.push(Buffer.concat([words(0x4b50,0x0201,20),common,words(0,0,0,0,0,...pair(offset)),name]))
    offset += local.length
  }
  const central = Buffer.concat(directory)
  const zip = Buffer.concat([...bodies,central,words(0x4b50,0x0605,0,0,files.length,files.length,...pair(central.length),...pair(offset),0)])
  writeFileSync('packages/' + asset + '.epp',zip)
  console.log(asset, createHash('sha256').update(zip).digest('hex'))
}
