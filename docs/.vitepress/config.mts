import { defineConfig } from 'vitepress'

const items = [
  { text: '第一个插件', link: '/start' },
  { text: '清单与权限', link: '/sdk/v1/manifest' },
  { text: '数据源与视图', link: '/sdk/v1/views' },
  { text: '模板与校验', link: '/lab' },
  { text: '发布与撤回', link: '/release' },
  { text: '常见问题', link: '/faq' }
]
export default defineConfig({
  base: '/envpilot-market/',
  lang: 'zh-CN',
  title: 'EnvPilot 开发者中心',
  description: '从离线数据表开始，构建并发布 EnvPilot 插件。',
  themeConfig: {
    nav: [items[0], { text: 'SDK v1', items: items.slice(1,3) }, items[3], items[4]],
    sidebar: [{ text: '插件开发 · SDK v1', items }],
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
