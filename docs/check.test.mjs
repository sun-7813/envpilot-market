import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { unzipSync, strFromU8 } from 'fflate'
import { initial, pack } from './template.mjs'

test('offline example contains the documented first row and independent ID', () => {
  const files = unzipSync(pack(initial))
  assert.deepEqual(Object.keys(files), ['manifest.json','index.html','data/resources.json'])
  assert.equal(JSON.parse(strFromU8(files['manifest.json'])).id, 'io.example.http-codes')
  assert.deepEqual(JSON.parse(strFromU8(files['data/resources.json']))[0], ['200','成功','检查返回内容'])
})
test('reject invalid input and changes to fixed permissions', () => {
  assert.throws(() => pack('{'))
  for (const change of [{id:'BAD'}, {id:'io.github.sun-7813.http-codes'}, {permissions:[]}, {version:'01.0.1'}, {sdkMajor:2}, {name:' '}, {id:'io.aux.demo'}, {name:'bad\nname'}, {name:'长'.repeat(129)}, {version:'18446744073709551616.0.0'}]) {
    assert.throws(() => pack(JSON.stringify({...JSON.parse(initial), ...change})))
  }
})
test('release page pins a matching package', () => {
  const doc = readFileSync('docs/release.md','utf8')
  const release = JSON.parse(readFileSync('index.json')).releases.find(r => r.version === '1.1.0')
  assert.ok(doc.includes(release.commit + '/packages/' + release.asset))
  assert.ok(doc.includes(release.digest))
  assert.equal(createHash('sha256').update(readFileSync('packages/' + release.asset)).digest('hex'), release.digest)
})

test('SDK snapshot covers Web namespaces, Rust signatures and error cases', () => {
  const page = name => readFileSync('docs/sdk/v1/' + name + '.md', 'utf8')
  const web = page('web')
  const access = page('access')
  const sections = [...web.matchAll(/^## ep\.(\w+)/gm)]
  assert.equal(sections.length, 11)
  for (const [,name] of sections) assert.ok(access.includes('{#' + name + '}'), name)
  assert.equal(web.match(/^  \w+\(/gm).length, 75)
  assert.equal(page('rust').match(/^pub (?:async |const )?fn /gm).length, 79)
  const types = page('types')
  const codes = [...types.matchAll(/'([A-Z_]+)'/g)]
  assert.equal(codes.length, 10)
  for (const [,code] of codes) assert.ok(types.includes(String.fromCharCode(96) + code + String.fromCharCode(96)))
})

test('tutorial JSON and JavaScript snippets parse', () => {
  for (const name of ['web','download','native','services','business','collaboration']) {
    const text = readFileSync('docs/tutorials/' + name + '.md','utf8')
    for (const [,lang,body] of text.matchAll(/~~~(json|js)\r?\n([\s\S]*?)~~~/g)) {
      if (lang === 'json') JSON.parse(body)
      else new Function(body)
    }
  }
})
