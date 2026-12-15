import test from 'node:test'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { metadata } from './catalog.mjs'

test('catalog metadata preserves identity and supports old providers', () => {
  for (const [name, category] of [['minio','storage'], ['uv','package']]) {
    const r = { id: 'org.envpilot.software.' + name, version: '2.1.1', digest: 'unchanged' }
    const manifest = { ...r, sdkMajor: 1 }
    assert.equal(metadata(r, manifest).category, category)
    assert.equal(metadata(r, manifest).digest, r.digest)
    assert.equal(metadata(r, { ...manifest, category: 'web' }).category, 'web')
    for (const invalid of [{ id:'wrong' }, { category:'invalid' }, { tags:[''] }, { tags:['a'.repeat(49)] }]) {
      assert.throws(() => metadata(r, { ...manifest, ...invalid }))
    }
  }
})

test('all active versions have consistent categories and SDK metadata', () => {
  const index = JSON.parse(readFileSync(new URL('../tests/catalog-v4.json', import.meta.url)))
  const catalog = new Map()
  for (const r of index.releases) {
    assert.deepEqual(metadata(r, r), r)
    if (catalog.has(r.id)) assert.equal(catalog.get(r.id), r.category)
    catalog.set(r.id, r.category)
  }
  assert.equal(catalog.get('org.envpilot.software.minio'), 'storage')
  assert.equal(catalog.get('org.envpilot.software.uv'), 'package')
})
