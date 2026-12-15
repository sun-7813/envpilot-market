import Ajv from 'ajv'
import { strToU8, zipSync } from 'fflate'
import manifest from '../source/1.0.0/manifest.json' with { type: 'json' }
import data from '../source/1.0.0/data/resources.json' with { type: 'json' }

export const initial = JSON.stringify({ ...manifest, id: 'io.example.http-codes' }, null, 2)
const properties = Object.fromEntries(Object.entries(manifest).map(([key, value]) => [key, { const: value }]))
properties.id = { type: 'string', maxLength: 128, pattern: '^[a-z0-9][a-z0-9_-]*([.][a-z0-9][a-z0-9_-]*)*$', not: { const: manifest.id } }
properties.name = { type: 'string', maxLength: 128, pattern: '\\S' }
properties.version = { type: 'string', maxLength: 128, pattern: '^(0|[1-9][0-9]*)[.](0|[1-9][0-9]*)[.](0|[1-9][0-9]*)$' }
const validate = new Ajv().compile({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false })

export function parse(text) {
  const value = JSON.parse(text)
  if (!validate(value)) {
    const e = validate.errors[0]
    throw new Error((e.instancePath || e.params.missingProperty || e.params.additionalProperty || 'JSON') +
      ' 不符合练习模板。请使用独立的小写 ID、非空名称和三段数字版本，保留其他字段。')
  }
  if (value.id.split('.').some(part => /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/.test(part)))
    throw new Error('ID 各段不能使用 Windows 保留名称')
  if (/\p{Cc}/u.test(value.name)) throw new Error('名称不能包含控制字符')
  if (value.version.split('.').some(part => BigInt(part) > BigInt('18446744073709551615')))
    throw new Error('版本号各段不能超过 64 位无符号整数范围')
  return value
}

export function pack(text) {
  const value = parse(text)
  return zipSync({
    'manifest.json': strToU8(JSON.stringify(value, null, 2)),
    'index.html': strToU8('<!doctype html><meta charset="utf-8"><title>EnvPilot</title><p>请在工具页打开速查表。</p>'),
    'data/resources.json': strToU8(JSON.stringify(data))
  }, { level: 0 })
}
