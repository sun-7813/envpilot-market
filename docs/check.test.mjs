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
  for (const change of [{id:'BAD'}, {id:'io.github.sun-7813.http-codes'}, {permissions:[]}, {version:'01.0.1'}, {sdkMajor:2}, {name:' '}]) {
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
