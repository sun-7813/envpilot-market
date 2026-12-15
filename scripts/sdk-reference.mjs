// Run from the docs repository with the matching desktop checkout as argument.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'

const root = resolve(process.argv[2])
const ts = createRequire(resolve(root, 'package.json'))('typescript')
const read = path => readFileSync(resolve(root, 'sdk', path), 'utf8').replaceAll('\r','')
const ref = execFileSync('git', ['-C', root, 'rev-parse', '--short=8', 'HEAD'], {encoding:'utf8'}).trim()
const parse = name => ts.createSourceFile(name, read(name), ts.ScriptTarget.Latest, true)
const declarations = name => parse(name).statements.filter(n => ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n))
const web = declarations('web/index.ts')
const ep = web.find(n => n.name.text === 'Ep')
const fence = (lang, body) => '\n\n~~~' + lang + '\n' + body.trim() + '\n~~~\n'
const save = (name, text) => writeFileSync('docs/sdk/v1/' + name + '.md', text.trim() + '\n')
const snapshot = '\n\nWindows 开发版 · SDK v1 · 源码快照 ' + ref + '。签名由声明生成，运行前请核对[授权与限制](./access)。\n'
let page = '# Web API' + snapshot + '\n由宿主注入 ep。下列每组方法通过 ep.组名.方法名 调用。带问号的参数可省略。异步失败按 EpError 处理，返回 null 的选择操作允许用户放弃。参见[类型与错误](./types)和[Rust 对照](./rust)。\n'
let count = 0
for (const group of ep.members) {
  const name = group.name.text
  const methods = group.type.members.map(m => m.getText())
  const names = group.type.members.map(m => '`ep.' + name + '.' + m.name.text + '`')
  count += methods.length
  page += '\n## ep.' + name + '\n\n[使用说明](./access#' + name + ')\n\n' + names.join(' · ') + '\n' + fence('ts', 'interface ' + name[0].toUpperCase() + name.slice(1) + 'API {\n  ' + methods.join('\n  ') + '\n}')
}
save('web', page)
const types = web.filter(n => !['Transport','Ep'].includes(n.name.text))
save('types', '# 类型与错误' + snapshot + '\nTarget 是不透明的一次性引用。targetBrand 为 SDK 内部标记。Task 的 id 仅在所属会话内有效。\n' +
  types.map(n => '\n## ' + n.name.text + fence('ts', n.getText())).join('') +
  '\n## 失败处理\n\n' + [...read('web/index.ts').matchAll(/^  ([A-Z_]+): \'([^\']+)\',/gm)].map(([,code,message]) => '- `' + code + '`　' + message).join('\n') +
  '\n\n仅 NETWORK_FAILED 与 WRITE_FAILED 标为可手动重试。先等待旧任务收尾，再重新选择目标。取消后停止更新界面，撤权后重新建立会话。')
const rust = ['lib','common','task','types'].map(name => read('rust/src/' + name + '.rs')).join('\n')
const groups = new Map()
for (const [,name,body] of rust.matchAll(/^impl (?:crate::)?(\w+) \{([\s\S]*?)^\}/gm)) {
  const list = groups.get(name) || []
  for (const [,sig] of body.matchAll(/^    (pub (?:async |const )?fn [^{]+)\{/gm)) list.push(sig.trim().replace(/\s+/g,' '))
  if (list.length) groups.set(name,list)
}
if ([...groups.values()].flat().length !== (rust.match(/^    pub (?:async |const )?fn /gm) || []).length) {
  throw new Error('Unmapped public Rust methods')
}
const rustTypes = [...rust.matchAll(/^pub (?:enum|struct) (\w+) \{[\s\S]*?^\}/gm)]
  .filter(([,name]) => !['Subscription','Task','Target'].includes(name))
  .map(([decl]) => decl.replace(/^    (?:pub\(crate\) |\w+:).*\n/gm,'')).join('\n\n')
save('rust', '# Rust API' + snapshot + '\n使用本地路径依赖 envpilot-sdk。集成方创建 Ep，业务函数接收 &Ep。Reply 是可等待的 Future，结果为 EpResult，即 Result<T, EpError>。Option 的 None 对应 Web 的 null。同步订阅需要持有 Subscription，离开作用域时自动退订。Rust 没有 Web 的 ui 表单组。\n\n[原生接入教程](../../tutorials/native) · [适配器契约](./transport)\n' +
  [...groups].map(([name,list]) => '\n## ' + name + fence('rust',list.join('\n'))).join('') +
  '\n## 数据类型\n' + fence('rust',rustTypes))
const tr = read('rust/src/transport.rs')
const signatures = [...tr.matchAll(/^    (fn [^{;]+)[{;]/gm)].map(([,s]) => s.trim().replace(/\s+/g,' ') + ';')
if (signatures.length !== tr.match(/^    fn /gm).length) throw new Error('Unmapped trait methods')
save('transport', '# 宿主适配器' + snapshot + '\n每个端口绑定一个会话。集成方调用 createEp(transport) 或 createWebEp(port)，后者返回 { ep, close }。仅把 ep 交给视图。关闭时退订并调用 close，宿主还需回收会话。适配器按实际安装、对象、前后台与授权逐次检查，未实现的能力应拒绝。以下为本地接口签名，不能作为原生子进程命令发送。\n\n## Web 端口\n' +
  fence('ts',[...declarations('web/bridge.ts'),web.find(n => n.name.text === 'Transport')].map(n=>n.getText()).join('\n')) +
  '\n## Rust Transport\n\nEp::new 接收实现 Transport 的对象。下列清单省略默认方法体，部分扩展默认拒绝。\n' +
  fence('rust',tr.match(/^pub type .+$/gm).join('\n') + '\n\npub trait Transport: Send + Sync {\n    ' + signatures.join('\n    ') + '\n}'))
console.log(ref, count, 'Web methods', [...groups.values()].flat().length, 'Rust functions', signatures.length, 'transport methods')
