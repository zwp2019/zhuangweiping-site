import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { blogArticles } from '../src/data/articles.js'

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
        <p><a href="/">← 返回 ZWP Studio · zhuangweiping.cn</a></p>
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
  const title = `${article.title} — ZWP Studio 技术博客`
  const description = article.excerpt
  const keywords = [...(article.tags || []), article.group, article.tag, 'ZWP Studio', '庄卫平'].join(
    ','
  )
  const imageUrl = article.coverImage
    ? `${siteOrigin}${article.coverImage}`
    : `${siteOrigin}/showcase/corp-demo-hero.png`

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
          name: '庄卫平',
          url: `${siteOrigin}/`
        },
        publisher: {
          '@type': 'Organization',
          name: 'ZWP Studio',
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
            name: '技术博客',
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

function buildSitemapXml() {
  const urls = [
    {
      loc: `${siteOrigin}/`,
      lastmod: defaultLastMod,
      changefreq: 'weekly',
      priority: '1.0'
    },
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

  for (const article of blogArticles) {
    const outDir = path.join(distDir, 'blog', article.id)
    await fs.mkdir(outDir, { recursive: true })
    const html = buildArticleHtml(templateHtml, article)
    await fs.writeFile(path.join(outDir, 'index.html'), html, 'utf8')
  }

  const sitemapXml = buildSitemapXml()
  await fs.writeFile(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8')
  await fs.writeFile(path.join(rootDir, 'public/sitemap.xml'), sitemapXml, 'utf8')

  console.log(
    `[SEO] Generated ${blogArticles.length} static article pages and updated sitemap.xml (${blogArticles.length + 1} URLs).`
  )
}

main().catch((err) => {
  console.error('[SEO] Failed to generate static SEO pages:', err)
  process.exit(1)
})
