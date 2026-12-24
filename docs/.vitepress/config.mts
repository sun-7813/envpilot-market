import { defineConfig } from 'vitepress'

const sections = [
  { text: '概览', link: '/' },
  { text: '快速入门', link: '/start' },
  { text: '插件目录', link: '/plugin-categories' },
  { text: '版本与撤回', link: '/release' },
  { text: '升级与旧数据', link: '/faq' }
]
export default defineConfig({
  base: '/envpilot-market/',
  lang: 'zh-CN',
  title: 'EnvPilot 开发者中心',
  description: '使用 NSH TSX 和 Rust 构建原生插件。',
  themeConfig: {
    nav: sections,
    sidebar: [{ text: '原生 SDK v3', items: sections }],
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
