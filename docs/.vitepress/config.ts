import { defineConfig } from 'vitepress';
import llmstxt from 'vitepress-plugin-llms';
import { sidebar, nav } from './generated';

// 配置说明：sidebar / nav 由 scripts/split.mjs 自动生成到 generated.ts
// 改章节结构后，运行 `pnpm split` 重新生成即可。
// 部署到子路径(如 GitHub Pages 项目页 https://<user>.github.io/<repo>/)时，
// 设环境变量 VITEPRESS_BASE=/<repo>/；默认 '/' 适用于 Vercel / Netlify / 自定义域名。
const base = process.env.VITEPRESS_BASE || '/';
const llmsDomain = base === '/fde-wiki/' ? 'https://zhyese.github.io' : undefined;

// ---------- 中文本地搜索分词 ----------
// 问题：VitePress 本地搜索(MiniSearch)默认按空白/标点切词，中文连续字串会被当成
//   一整个 token(如正文"快速部署"存为整段 token "快速部署")。用户搜索"部署"时，
//   MiniSearch 的 prefix 仅匹配以"部署"开头的 term，而索引里 term 以"快速"开头 →
//   命中失败 → 中文几乎搜不到。
// 方案：自定义 tokenize，对中文做「单字 + 相邻双字(bigram)」切分，英文/数字按词。
//   构建期(Node)与查询期(前端)共用同一函数(VitePress 的 serializeFunctions 会把
//   themeConfig 中的函数序列化到前端并还原)，两端切词一致，AND 即可精准命中。
//   ⚠ 函数必须自包含：不得引用任何模块作用域变量(serializeFunctions 仅保留函数体源码，
//      前端用 new Function 还原，闭包丢失)。
function cjkTokenize(text) {
  if (!text) return [];
  const tokens = [];
  const matches = String(text).match(/[一-鿿]+|[a-z0-9]+/gi) || [];
  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    if (/[一-鿿]/.test(m)) {
      for (let j = 0; j < m.length; j++) {
        tokens.push(m[j]);
        if (j < m.length - 1) tokens.push(m[j] + m[j + 1]);
      }
    } else {
      tokens.push(m.toLowerCase());
    }
  }
  return tokens;
}
function cjkProcessTerm(term) {
  return term == null ? null : String(term).toLowerCase();
}
export default defineConfig({
  base,
  title: 'FDE-Wiki',
  description: 'FDE（前沿部署工程师）全球市场与全行业落地调研报告（2026）：Palantir / OpenAI / Anthropic 等头部公司模式拆解、Echo-Delta-Dev 工作方法论、62 个行业落地深度专题与薪酬人才数据。',
  lang: 'zh-CN',
  cleanUrls: true,
  ignoreDeadLinks: true,
  lastUpdated: false,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    // 基础 SEO（canonical 由 split.mjs 逐页 frontmatter 生成，这里不设全局 canonical，避免每页出现两个冲突标签）
    ['meta', { name: 'keywords', content: 'FDE,前沿部署工程师,Forward Deployed Engineer,Palantir,OpenAI,Anthropic,AI Agent,行业落地,调研报告,2026' }],
    ['meta', { name: 'robots', content: 'index,follow' }],
    ['meta', { name: 'author', content: 'FDE-Wiki' }],
    // 站长平台验证（在百度搜索资源平台 / 搜狗站长平台 / 360 站长平台取得验证码后替换占位符即可生效）
    ['meta', { name: 'baidu-site-verification', content: '在此粘贴百度验证码' }],
    ['meta', { name: 'sogou_site_verification', content: '在此粘贴搜狗验证码' }],
    ['meta', { name: '360-site-verification', content: '在此粘贴360验证码' }],
    // Open Graph / Twitter 分享卡片
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'FDE-Wiki' }],
    ['meta', { property: 'og:title', content: 'FDE-Wiki' }],
    ['meta', { property: 'og:description', content: 'FDE（前沿部署工程师）全球市场与全行业落地调研报告（2026）：头部公司模式拆解、工作方法论、62 个行业落地专题。' }],
    ['meta', { property: 'og:url', content: 'https://fde-wiki.github.io/' }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
    ['meta', { name: 'twitter:title', content: 'FDE-Wiki' }],
    ['meta', { name: 'twitter:description', content: 'FDE（前沿部署工程师）全球市场与全行业落地调研报告（2026）。' }],
    // 结构化数据：WebSite
    ['script', { type: 'application/ld+json', innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'FDE-Wiki',
      alternateName: 'FDE 前沿部署工程师全球市场与全行业落地调研报告',
      url: 'https://fde-wiki.github.io/',
      description: 'FDE（前沿部署工程师）全球市场与全行业落地调研报告（2026）。',
      inLanguage: 'zh-CN',
      publisher: { '@type': 'Organization', name: 'FDE-Wiki' }
    }) }],
  ],

  vite: {
    optimizeDeps: {
      exclude: [
        '@nolebase/vitepress-plugin-enhanced-readabilities/client',
        'vitepress',
        '@nolebase/ui'
      ]
    },
    ssr: {
      noExternal: [
        '@nolebase/vitepress-plugin-enhanced-readabilities',
        '@nolebase/ui'
      ]
    },
    plugins: [llmstxt({ domain: llmsDomain })]
  },

  markdown: {
    lineNumbers: false,
  },

  themeConfig: {
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一页', next: '下一页' },
    sidebarMenuLabel: '目录',
    returnToTopLabel: '回到顶部',
    darkModeSwitchLabel: '主题',

    // 留言板为手写页面(非 split.mjs 生成),入口固定在此,重跑 pnpm split 不受影响
    nav: [{ text: '首页', link: '/' }, ...nav, { text: '💬 留言板', link: '/guestbook' }],

    sidebar,

    search: {
      provider: 'local',
      options: {
        miniSearch: {
          options: {
            tokenize: cjkTokenize,
            processTerm: cjkProcessTerm
          }
        },
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索'
          },
          modal: {
            displayDetails: '显示详情',
            resetButtonLabel: '清除查询',
            backButtonTitle: '返回',
            noResultsText: '没有结果',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭'
            }
          }
        }
      }
    },

    footer: {
      message: '本站由原始 Markdown 调研报告自动构建 · 原文未改动',
      copyright: 'FDE 调研报告 (2026)'
    },

    socialLinks: [
      {
        icon: 'github',
        link: 'https://github.com/zhyese/fde-wiki/',
        ariaLabel: 'GitHub：zhyese/fde-wiki'
      }
    ]
  }
});
