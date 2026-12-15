import { defineConfig } from 'vitepress'

const guides = [
  { text: 'SDK 2 · 运行时页面', link: '/tutorials/runtime-pages' },
  { text: '选择插件类型', link: '/tutorials/' },
  { text: 'Web 交互工具', link: '/tutorials/web' },
  { text: '下载助手 · HTML / Vue / React', link: '/tutorials/download' },
  { text: 'Rust 与 NSH 原生插件', link: '/tutorials/native' },
  { text: '软件与服务', link: '/tutorials/services' },
  { text: '运行时、项目与数据', link: '/tutorials/business' },
  { text: '插件协作与后台任务', link: '/tutorials/collaboration' }
]
const sdk = [
  { text: 'Web API', link: '/sdk/v1/web' },
  { text: 'Rust API', link: '/sdk/v1/rust' },
  { text: '授权与限制', link: '/sdk/v1/access' },
  { text: '类型与错误', link: '/sdk/v1/types' },
  { text: '宿主适配器', link: '/sdk/v1/transport' }
]
const items = [
  { text: '第一个插件', link: '/start' },
  { text: '清单与权限', link: '/sdk/v1/manifest' },
  { text: '数据源与视图', link: '/sdk/v1/views' },
  { text: '模板与校验', link: '/lab' },
  { text: '发布与撤回', link: '/release' },
  { text: '分类与标签', link: '/plugin-categories' },
  { text: '常见问题', link: '/faq' }
]
export default defineConfig({
  base: '/envpilot-market/',
  lang: 'zh-CN',
  title: 'EnvPilot 开发者中心',
  description: '从离线数据表开始，构建并发布 EnvPilot 插件。',
  themeConfig: {
    nav: [items[0], { text: '开发教程', items: guides }, { text: 'SDK v1', items: sdk }, items[3], items[4]],
    sidebar: [
      { text: '快速入门', items: items.slice(0, 3) },
      { text: '开发教程', items: guides },
      { text: 'SDK v1', items: sdk },
      { text: '工具与发布', items: items.slice(3) }
    ],
    outline: { label: '本页目录' },
    docFooter: { prev: '上一页', next: '下一页' },
    search: { provider: 'local', options: {
      miniSearch: { options: { tokenize: (s: string) => Array.from(
        new Intl.Segmenter('zh', { granularity: 'word' }).segment(s),
        x => x.isWordLike ? x.segment : '').filter(Boolean) } },
      translations: { button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' } }
    } },
    socialLinks: [{ icon: 'github', link: 'https://github.com/sun-7813/envpilot-market' }]
  }
})
