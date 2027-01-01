import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { blogArticles } from '../src/data/articles.js'
import { worksList } from '../src/data/works.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, '.cloudflare/output/v1/workers/default/assets')
const siteOrigin = 'https://zhuangweiping.cn'
const defaultLastMod = new Date().toISOString().slice(0, 10)

function escapeHtml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function escapeJsonLd(obj) {
  return JSON.stringify(obj, null, 2).replace(/<\//g, '<\\/')
}

function replaceMetaContent(html, attrName, attrValue, nextContent) {
  const escaped = escapeHtml(nextContent)
  const re = new RegExp(
    `(<meta\\b[^>]*\\b${attrName}=["']${attrValue}["'][^>]*\\bcontent=["'])[^"']*(["'][^>]*>)`,
    'i'
  )
  if (re.test(html)) {
    return html.replace(re, `$1${escaped}$2`)
  }
  const reverseRe = new RegExp(
    `(<meta\\b[^>]*\\bcontent=["'])[^"']*(["'][^>]*\\b${attrName}=["']${attrValue}["'][^>]*>)`,
    'i'
  )
  return html.replace(reverseRe, `$1${escaped}$2`)
}

function buildArticleNoscript(article) {
  const tldrHtml =
    article.tldr && article.tldr.length
      ? `<h2>核心要点速览（TL;DR）</h2><ul>${article.tldr
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join('')}</ul>`
      : ''

  const sectionsHtml = (article.sections || [])
    .map((sec) => {
      const heading = sec.heading ? `<h2>${escapeHtml(sec.heading)}</h2>` : ''
      const paras = (sec.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')
      const bullets =
        sec.bullets && sec.bullets.length
          ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
          : ''
      const figure = sec.figure
        ? `<figure><img src="${escapeHtml(sec.figure.src)}" alt="${escapeHtml(
            sec.figure.alt || sec.heading || article.title
          )}" />${sec.figure.caption ? `<figcaption>${escapeHtml(sec.figure.caption)}</figcaption>` : ''}</figure>`
        : ''
      const code = sec.code ? `<pre><code>${escapeHtml(sec.code)}</code></pre>` : ''
      const callout = sec.callout
        ? `<blockquote><strong>${escapeHtml(sec.callout.title)}</strong>：${escapeHtml(
            sec.callout.text
          )}</blockquote>`
        : ''
      return `<section>${heading}${paras}${bullets}${figure}${code}${callout}</section>`
    })
    .join('\n')

  return `<noscript>
      <main>
        <p><a href="/">← 返回 ZWP 个人产出集</a></p>
        <article>
          <h1>${escapeHtml(article.title)}</h1>
          <p>${escapeHtml(article.group)} · ${escapeHtml(article.tag)} · ${escapeHtml(
    article.date
  )} · ${escapeHtml(article.readTime)}</p>
          <p>${escapeHtml(article.excerpt)}</p>
          ${tldrHtml}
          ${sectionsHtml}
        </article>
        <p>联系邮箱：zwphu2020@163.com · 备案号：皖ICP备2026047088号</p>
      </main>
    </noscript>`
}

function buildArticleHtml(templateHtml, article) {
  const canonicalUrl = `${siteOrigin}/blog/${encodeURIComponent(article.id)}/`
  const title = `${article.title} — ZWP 技术笔记`
  const description = article.excerpt
  const keywords = [...(article.tags || []), article.group, article.tag, 'ZWP'].join(',')
  const imageUrl = article.coverImage
    ? `${siteOrigin}${article.coverImage}`
    : `${siteOrigin}/showcase/app-ai-interviewer.png`

  const ldJson = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        mainEntityOfPage: canonicalUrl,
        headline: article.title,
        description: article.excerpt,
        image: imageUrl,
        datePublished: article.date,
        dateModified: article.date,
        inLanguage: 'zh-CN',
        keywords,
        author: {
          '@type': 'Person',
          name: 'ZWP',
          url: `${siteOrigin}/`
        },
        publisher: {
          '@type': 'Person',
          name: 'ZWP',
          url: `${siteOrigin}/`
        }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: '首页',
            item: `${siteOrigin}/`
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: '技术笔记',
            item: `${siteOrigin}/#blog`
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: article.title,
            item: canonicalUrl
          }
        ]
      }
    ]
  }

  let html = templateHtml
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`)
  html = html.replace(
    /<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/?>/i,
    `<link rel="canonical" href="${canonicalUrl}" />`
  )
  html = replaceMetaContent(html, 'name', 'description', description)
  html = replaceMetaContent(html, 'name', 'keywords', keywords)
  html = replaceMetaContent(html, 'property', 'og:type', 'article')
  html = replaceMetaContent(html, 'property', 'og:url', canonicalUrl)
  html = replaceMetaContent(html, 'property', 'og:title', title)
  html = replaceMetaContent(html, 'property', 'og:description', description)
  html = replaceMetaContent(html, 'property', 'og:image', imageUrl)
  html = replaceMetaContent(html, 'name', 'twitter:title', title)
  html = replaceMetaContent(html, 'name', 'twitter:description', description)
  html = replaceMetaContent(html, 'name', 'twitter:image', imageUrl)
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json">\n${escapeJsonLd(ldJson)}\n    </script>`
  )
  html = html.replace(/<noscript>[\s\S]*?<\/noscript>/i, buildArticleNoscript(article))
  return html
}

function buildWorkNoscript(work) {
  const motivationHtml = (work.motivation || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')
  const highlightsHtml =
    work.highlights && work.highlights.length
      ? `<h2>核心特性</h2><ul>${work.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>`
      : ''
  const archHtml =
    work.architecture && work.architecture.length
      ? `<h2>工程架构</h2><ul>${work.architecture.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>`
      : ''
  const linksHtml =
    work.links && work.links.length
      ? `<h2>相关链接</h2><ul>${work.links
          .map((l) => `<li><a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a></li>`)
          .join('')}</ul>`
      : ''

  return `<noscript>
      <main>
        <p><a href="/">← 返回 ZWP 个人产出集</a></p>
        <article>
          <h1>${escapeHtml(work.title)}</h1>
          <p>${escapeHtml(work.platforms.join(' · '))} · ${escapeHtml(work.version)} · ${escapeHtml(
    work.status
  )} · ${escapeHtml(work.license)}</p>
          <p>${escapeHtml(work.tagline)}</p>
          <p>${escapeHtml(work.summary)}</p>
          ${motivationHtml ? `<h2>设计初衷与背景</h2>${motivationHtml}` : ''}
          ${highlightsHtml}
          ${archHtml}
          ${linksHtml}
        </article>
        <p>联系邮箱：zwphu2020@163.com · 备案号：皖ICP备2026047088号</p>
      </main>
    </noscript>`
}

function buildWorkHtml(templateHtml, work) {
  const canonicalUrl = `${siteOrigin}/works/${encodeURIComponent(work.id)}/`
  const title = `${work.title} — ZWP 个人产出集`
  const description = work.summary
  const keywords = [...(work.stack || []), ...work.platforms, work.title, work.license, 'ZWP'].join(
    ','
  )
  const imageUrl = work.previewImage
    ? `${siteOrigin}${work.previewImage}`
    : `${siteOrigin}/showcase/app-ai-interviewer.png`

  const downloadLink = (work.links || []).find((l) => l.download || /\.(zip|exe|dmg)$/i.test(l.href))

  const ldJson = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: work.title,
        url: canonicalUrl,
        description: work.summary,
        image: imageUrl,
        operatingSystem: work.platforms.join(', '),
        softwareVersion: work.version,
        applicationCategory: 'UtilitiesApplication',
        inLanguage: 'zh-CN',
        ...(downloadLink
          ? {
              downloadUrl: downloadLink.href.startsWith('http')
                ? downloadLink.href
                : `${siteOrigin}${downloadLink.href}`
            }
          : {}),
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'CNY'
        },
        author: {
          '@type': 'Person',
          name: 'ZWP',
          url: `${siteOrigin}/`
        }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: '首页',
            item: `${siteOrigin}/`
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: '产出集',
            item: `${siteOrigin}/#works`
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: work.title,
            item: canonicalUrl
          }
        ]
      }
    ]
  }

  let html = templateHtml
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`)
  html = html.replace(
    /<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/?>/i,
    `<link rel="canonical" href="${canonicalUrl}" />`
  )
  html = replaceMetaContent(html, 'name', 'description', description)
  html = replaceMetaContent(html, 'name', 'keywords', keywords)
  html = replaceMetaContent(html, 'property', 'og:type', 'website')
  html = replaceMetaContent(html, 'property', 'og:url', canonicalUrl)
  html = replaceMetaContent(html, 'property', 'og:title', title)
  html = replaceMetaContent(html, 'property', 'og:description', description)
  html = replaceMetaContent(html, 'property', 'og:image', imageUrl)
  html = replaceMetaContent(html, 'name', 'twitter:title', title)
  html = replaceMetaContent(html, 'name', 'twitter:description', description)
  html = replaceMetaContent(html, 'name', 'twitter:image', imageUrl)
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json">\n${escapeJsonLd(ldJson)}\n    </script>`
  )
  html = html.replace(/<noscript>[\s\S]*?<\/noscript>/i, buildWorkNoscript(work))
  return html
}

function buildInterviewHtml(templateHtml) {
  const canonicalUrl = `${siteOrigin}/interview/`
  const title = 'AI 模拟面试官在线网页版（零存储直连 DeepSeek）— ZWP 个人产出集'
  const description =
    '免安装免费在线 AI 模拟面试官：支持自配 DeepSeek API Key 与本地导入 PDF / Markdown / TXT 简历，全程仅保存在当前网页内存、不上传本站服务器，支持语音朗读题目、实时转写与复盘报告导出。'
  const keywords =
    'AI模拟面试官,在线模拟面试,DeepSeek模拟面试,AI语音面试,Java面试模拟,零存储隐私保护,ZWP'
  const imageUrl = `${siteOrigin}/showcase/app-ai-interviewer.png`

  const ldJson = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'AI 模拟面试官在线网页版',
    url: canonicalUrl,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Any Web Browser',
    inLanguage: 'zh-CN',
    description,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'CNY'
    },
    author: {
      '@type': 'Person',
      name: 'ZWP',
      url: `${siteOrigin}/`
    }
  }

  const noscriptHtml = `<noscript>
      <main>
        <p><a href="/">← 返回 ZWP 个人产出集</a></p>
        <h1>AI 模拟面试官在线网页版（零存储直连 DeepSeek）</h1>
        <p>${escapeHtml(description)}</p>
        <p>提示：请开启浏览器 JavaScript 以使用纯前端直连、语音转写与模拟面试评分功能。</p>
      </main>
    </noscript>`

  let html = templateHtml
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`)
  html = html.replace(
    /<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/?>/i,
    `<link rel="canonical" href="${canonicalUrl}" />`
  )
  html = replaceMetaContent(html, 'name', 'description', description)
  html = replaceMetaContent(html, 'name', 'keywords', keywords)
  html = replaceMetaContent(html, 'property', 'og:type', 'website')
  html = replaceMetaContent(html, 'property', 'og:url', canonicalUrl)
  html = replaceMetaContent(html, 'property', 'og:title', title)
  html = replaceMetaContent(html, 'property', 'og:description', description)
  html = replaceMetaContent(html, 'property', 'og:image', imageUrl)
  html = replaceMetaContent(html, 'name', 'twitter:title', title)
  html = replaceMetaContent(html, 'name', 'twitter:description', description)
  html = replaceMetaContent(html, 'name', 'twitter:image', imageUrl)
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json">\n${escapeJsonLd(ldJson)}\n    </script>`
  )
  html = html.replace(/<noscript>[\s\S]*?<\/noscript>/i, noscriptHtml)
  return html
}

function buildSitemapXml() {
  const urls = [
    {
      loc: `${siteOrigin}/`,
      lastmod: defaultLastMod,
      changefreq: 'weekly',
      priority: '1.0'
    },
    {
      loc: `${siteOrigin}/interview/`,
      lastmod: defaultLastMod,
      changefreq: 'weekly',
      priority: '0.9'
    },
    {
      loc: `${siteOrigin}/fire-twin/`,
      lastmod: defaultLastMod,
      changefreq: 'monthly',
      priority: '0.9'
    },
    {
      loc: `${siteOrigin}/ahut-campus/`,
      lastmod: defaultLastMod,
      changefreq: 'monthly',
      priority: '0.9'
    },
    ...worksList.map((work) => ({
      loc: `${siteOrigin}/works/${encodeURIComponent(work.id)}/`,
      lastmod: defaultLastMod,
      changefreq: 'monthly',
      priority: '0.9'
    })),
    ...blogArticles.map((article) => ({
      loc: `${siteOrigin}/blog/${encodeURIComponent(article.id)}/`,
      lastmod: article.date || defaultLastMod,
      changefreq: 'monthly',
      priority: '0.85'
    }))
  ]

  const entries = urls
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`
}

async function main() {
  const templatePath = path.join(distDir, 'index.html')
  const templateHtml = await fs.readFile(templatePath, 'utf8')

  for (const work of worksList) {
    const outDir = path.join(distDir, 'works', work.id)
    await fs.mkdir(outDir, { recursive: true })
    const html = buildWorkHtml(templateHtml, work)
    await fs.writeFile(path.join(outDir, 'index.html'), html, 'utf8')
  }

  for (const article of blogArticles) {
    const outDir = path.join(distDir, 'blog', article.id)
    await fs.mkdir(outDir, { recursive: true })
    const html = buildArticleHtml(templateHtml, article)
    await fs.writeFile(path.join(outDir, 'index.html'), html, 'utf8')
  }

  const interviewDir = path.join(distDir, 'interview')
  await fs.mkdir(interviewDir, { recursive: true })
  await fs.writeFile(
    path.join(interviewDir, 'index.html'),
    buildInterviewHtml(templateHtml),
    'utf8'
  )

  const fireTwinDistDir = path.join(rootDir, 'fire-twin-site/dist')
  const fireTwinOutDir = path.join(distDir, 'fire-twin')
  let fireTwinCopied = false
  try {
    await fs.access(path.join(fireTwinDistDir, 'index.html'))
    await fs.rm(fireTwinOutDir, { recursive: true, force: true })
    await fs.cp(fireTwinDistDir, fireTwinOutDir, { recursive: true })
    fireTwinCopied = true
  } catch {
    console.warn('[SEO] fire-twin-site/dist not found; skipped copying /fire-twin/ assets.')
  }

  const ahutDistDir = path.join(rootDir, 'ahut-campus-site/dist')
  const ahutOutDir = path.join(distDir, 'ahut-campus')
  let ahutCopied = false
  try {
    await fs.access(path.join(ahutDistDir, 'index.html'))
    await fs.rm(ahutOutDir, { recursive: true, force: true })
    await fs.cp(ahutDistDir, ahutOutDir, { recursive: true })
    ahutCopied = true
  } catch {
    console.warn('[SEO] ahut-campus-site/dist not found; skipped copying /ahut-campus/ assets.')
  }

  const sitemapXml = buildSitemapXml()
  await fs.writeFile(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8')
  await fs.writeFile(path.join(rootDir, 'public/sitemap.xml'), sitemapXml, 'utf8')

  console.log(
    `[SEO] Generated ${worksList.length} static work pages + ${blogArticles.length} static article pages + /interview/${fireTwinCopied ? ' + /fire-twin/' : ''}${ahutCopied ? ' + /ahut-campus/' : ''} and updated sitemap.xml (${worksList.length + blogArticles.length + 4} URLs).`
  )
}

main().catch((err) => {
  console.error('[SEO] Failed to generate static SEO pages:', err)
  process.exit(1)
})
