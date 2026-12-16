import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const categories = new Set(['database', 'middleware', 'web', 'runtime', 'package', 'storage',
  'container', 'development', 'network', 'operations', 'environment', 'team', 'other'])
const legacy = {
  'org.envpilot.software.minio': { category: 'storage', tags: ['S3', '对象存储'] },
  'org.envpilot.software.uv': { category: 'package', tags: ['Python', '虚拟环境'] },
  'io.github.sun-7813.http-codes': { category: 'development', tags: ['HTTP', '状态码'] },
}

// Enrich the next release before publishing. Never edit an already published package.
export function metadata(release, manifest) {
  if (release.id !== manifest.id || release.version !== manifest.version) throw Error('包身份与索引不一致')
  const fallback = legacy[release.id]
  const category = manifest.category ?? release.category ?? fallback?.category
  const tags = manifest.tags ?? release.tags ?? fallback?.tags ?? []
  if (!categories.has(category)) throw Error('请声明有效的插件分类：' + release.id)
  if (!Array.isArray(tags) || tags.length > 12 || tags.some(t =>
    typeof t !== 'string' || !t.trim() || /\p{Cc}/u.test(t) || Buffer.byteLength(t) > 48)) throw Error('插件标签无效')
  if (!Number.isInteger(manifest.sdkMajor) || manifest.sdkMajor < 1) throw Error('SDK 主版本无效')
  const icon = manifest.icon
  if (icon != null && (typeof icon !== 'string' || icon.length > 65536 ||
    !/^data:image\/(png|svg\+xml);base64,[a-z0-9+/=]+$/i.test(icon))) throw Error('插件图标无效')
  return { ...release, category, tags, sdkMajor: manifest.sdkMajor, ...(icon ? { icon } : {}) }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [input, output] = process.argv.slice(2)
  if (!input || !output) throw Error('node scripts/catalog.mjs <待发布索引> <新输出文件>')
  const index = JSON.parse(readFileSync(input, 'utf8'))
  index.releases = index.releases.map(r => {
    if (!/^[a-z0-9][a-z0-9_-]*(?:\.[a-z0-9][a-z0-9_-]*)+$/.test(r.id) || !/^[0-9]+\.[0-9]+\.[0-9]+[-+a-zA-Z0-9.]*$/.test(r.version)) throw Error('发布路径无效')
    const software = 'org.envpilot.software.'
    const root = r.id.startsWith(software) ? 'software/' + r.id.slice(software.length) : 'source'
    const file = root + '/' + r.version + '/manifest.json'
    if (!/^[0-9a-f]{40}$/.test(r.commit)) throw Error('无效的源码提交')
    // Older releases may be pinned to a commit outside the docs checkout.
    const raw = existsSync(file) ? readFileSync(file, 'utf8')
      : execFileSync('git', ['show', r.commit + ':' + file], { encoding: 'utf8', windowsHide: true })
    const manifest = JSON.parse(raw)
    const icon = 'icons/' + r.id + '.svg'
    if (!manifest.icon && existsSync(icon)) manifest.icon = 'data:image/svg+xml;base64,' + readFileSync(icon).toString('base64')
    return metadata(r, manifest)
  })
  writeFileSync(output, JSON.stringify(index, null, 2) + '\n', { flag: 'wx' })
}
