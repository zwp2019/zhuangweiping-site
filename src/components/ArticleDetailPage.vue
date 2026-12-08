<template>
  <article class="article-page">
    <!-- Top Fixed Reading Progress Bar -->
    <div class="progress-track" aria-hidden="true">
      <div class="progress-bar" :style="{ width: `${readProgress}%` }"></div>
    </div>

    <div class="container detail-container">
      <!-- Top Breadcrumb Bar -->
      <div class="breadcrumb-bar">
        <button type="button" class="back-btn" @click="$emit('back')">
          ← 返回技术博客
        </button>

        <div class="crumb-meta">
          <span class="crumb-pill">{{ article.group }} · {{ article.tag }}</span>
          <span class="crumb-date">{{ article.date }} · {{ article.readTime }}</span>
        </div>
      </div>

      <!-- Article Header -->
      <header class="article-hero">
        <h1>{{ article.title }}</h1>
        <p class="hero-excerpt">{{ article.excerpt }}</p>

        <div class="hero-tags">
          <span v-for="t in article.tags" :key="t" class="pill-tag">{{ t }}</span>
        </div>

        <figure v-if="article.coverImage" class="cover-figure">
          <div class="cover-frame">
            <img
              :src="article.coverImage"
              :alt="article.title"
              class="cover-img"
              data-parallax="0.16"
              data-parallax-img
              @click="zoomImage = { src: article.coverImage, alt: article.title }"
            />
          </div>
          <figcaption class="figure-caption">
            本文封面配图 · 点击图片可放大查看细节
          </figcaption>
        </figure>
      </header>

      <!-- TL;DR Summary Box -->
      <div v-if="article.tldr && article.tldr.length" class="glass-card tldr-box">
        <div class="tldr-title">核心要点速览（TL;DR）</div>
        <ul class="tldr-list">
          <li v-for="(point, i) in article.tldr" :key="i">{{ point }}</li>
        </ul>
      </div>

      <!-- Main Body + Sticky Right Sidebar -->
      <div class="article-layout">
        <div class="prose-column">
          <section
            v-for="(sec, i) in article.sections"
            :key="i"
            :id="`sec-${i}`"
            class="prose-section glass-card"
          >
            <h2 v-if="sec.heading">{{ sec.heading }}</h2>

            <p v-for="(para, j) in sec.paragraphs || []" :key="`p-${j}`" class="prose-p">
              {{ para }}
            </p>

            <ul v-if="sec.bullets && sec.bullets.length" class="prose-ul">
              <li v-for="(b, k) in sec.bullets" :key="`b-${k}`">{{ b }}</li>
            </ul>

            <figure v-if="sec.figure" class="inline-figure">
              <img
                :src="sec.figure.src"
                :alt="sec.figure.alt || sec.heading"
                class="inline-img"
                @click="zoomImage = sec.figure"
              />
              <figcaption v-if="sec.figure.caption" class="figure-caption">
                {{ sec.figure.caption }}
              </figcaption>
            </figure>

            <div v-if="sec.code" class="code-wrap">
              <div class="code-bar">
                <span>代码 / 配置示例</span>
                <button type="button" class="copy-btn" @click="copyCode(sec.code, i)">
                  {{ copiedIndex === i ? '✓ 已复制' : '复制代码' }}
                </button>
              </div>
              <pre class="code-block"><code>{{ sec.code }}</code></pre>
            </div>

            <div v-if="sec.callout" class="callout-box">
              <strong>{{ sec.callout.title }}</strong>
              <p>{{ sec.callout.text }}</p>
            </div>
          </section>
        </div>

        <aside class="sidebar-column">
          <div class="glass-card toc-card">
            <div class="toc-title">文章目录</div>
            <nav class="toc-links" aria-label="文章章节导航">
              <a
                v-for="(sec, i) in article.sections"
                :key="i"
                :href="`#sec-${i}`"
                class="toc-link"
                @click.prevent="scrollToSection(i)"
              >
                {{ sec.heading }}
              </a>
            </nav>
          </div>

          <div class="glass-card cta-card">
            <span class="cta-eyebrow">需要类似系统交付？</span>
            <strong>官网 / 小程序 / App 定制</strong>
            <p>
              如正在规划物联网平台、政企系统或商业小程序/App，欢迎直接预约技术架构沟通。
            </p>
            <button type="button" class="cta-btn" @click="$emit('navigate-section', 'contact')">
              立即沟通项目需求 →
            </button>
          </div>
        </aside>
      </div>

      <!-- Prev / Next Navigation -->
      <nav class="article-pager" aria-label="上下篇博文导航">
        <button
          v-if="prevArticle"
          type="button"
          class="glass-card pager-card"
          @click="$emit('select-article', prevArticle.id)"
        >
          <span class="pager-dir">← 上一篇</span>
          <strong>{{ prevArticle.title }}</strong>
        </button>
        <div v-else></div>

        <button
          v-if="nextArticle"
          type="button"
          class="glass-card pager-card pager-next"
          @click="$emit('select-article', nextArticle.id)"
        >
          <span class="pager-dir">下一篇 →</span>
          <strong>{{ nextArticle.title }}</strong>
        </button>
        <div v-else></div>
      </nav>

      <div class="bottom-back-wrap">
        <button type="button" class="back-btn" @click="$emit('back')">
          ← 返回全栈博文列表
        </button>
      </div>
    </div>

    <!-- Optional Click-to-Zoom Image Lightbox -->
    <Teleport to="body">
      <div
        v-if="zoomImage"
        class="img-zoom-backdrop"
        role="dialog"
        aria-modal="true"
        @click.self="zoomImage = null"
      >
        <div class="img-zoom-panel">
          <button type="button" class="zoom-close" aria-label="关闭大图" @click="zoomImage = null">✕</button>
          <img :src="zoomImage.src" :alt="zoomImage.alt || ''" class="zoom-full-img" />
          <p v-if="zoomImage.caption || zoomImage.alt" class="zoom-caption">
            {{ zoomImage.caption || zoomImage.alt }}
          </p>
        </div>
      </div>
    </Teleport>
  </article>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  article: {
    type: Object,
    required: true
  },
  allArticles: {
    type: Array,
    required: true
  }
})

defineEmits(['back', 'select-article', 'navigate-section'])

const readProgress = ref(0)
const copiedIndex = ref(-1)
const zoomImage = ref(null)

const currentIndex = computed(() =>
  props.allArticles.findIndex((item) => item.id === props.article.id)
)

const prevArticle = computed(() =>
  currentIndex.value > 0 ? props.allArticles[currentIndex.value - 1] : null
)

const nextArticle = computed(() =>
  currentIndex.value >= 0 && currentIndex.value < props.allArticles.length - 1
    ? props.allArticles[currentIndex.value + 1]
    : null
)

function updateProgress() {
  const doc = document.documentElement
  const scrollable = doc.scrollHeight - doc.clientHeight
  if (scrollable <= 0) {
    readProgress.value = 100
    return
  }
  readProgress.value = Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100)))
}

function scrollToSection(index) {
  const el = document.getElementById(`sec-${index}`)
  if (!el) return
  const y = el.getBoundingClientRect().top + window.scrollY - 96
  window.scrollTo({ top: y, behavior: 'smooth' })
}

async function copyCode(text, index) {
  try {
    await navigator.clipboard.writeText(text)
    copiedIndex.value = index
    setTimeout(() => {
      if (copiedIndex.value === index) copiedIndex.value = -1
    }, 1800)
  } catch {
    copiedIndex.value = index
    setTimeout(() => {
      if (copiedIndex.value === index) copiedIndex.value = -1
    }, 1800)
  }
}

watch(
  () => props.article.id,
  () => {
    copiedIndex.value = -1
    zoomImage.value = null
    readProgress.value = 0
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
)

onMounted(() => {
  window.addEventListener('scroll', updateProgress, { passive: true })
  updateProgress()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateProgress)
})
</script>

<style scoped>
.article-page {
  position: relative;
  z-index: 2;
  padding: 112px 0 84px;
}

.progress-track {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  z-index: 60;
  background: transparent;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, var(--accent-ice), var(--accent-pearl));
  transition: width 0.08s linear;
}

.detail-container {
  max-width: 1120px;
}

.breadcrumb-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 28px;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 18px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--surface);
  color: var(--text-primary);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.back-btn:hover {
  border-color: var(--accent-ice);
  transform: translateX(-2px);
}

.crumb-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.crumb-pill {
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--surface-subtle);
  border: 1px solid var(--border-strong);
  color: var(--accent-ice);
  font-size: 12.5px;
  font-weight: 600;
}

.crumb-date {
  font-size: 13px;
  color: var(--text-muted);
}

.article-hero h1 {
  margin: 0 0 14px;
  font-size: clamp(28px, 3.8vw, 42px);
  line-height: 1.24;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.hero-excerpt {
  margin: 0 0 18px;
  font-size: 17px;
  line-height: 1.75;
  color: var(--text-secondary);
  max-width: 820px;
}

.hero-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 26px;
}

.pill-tag {
  font-size: 12px;
  padding: 4px 11px;
  border-radius: 999px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
  color: var(--text-secondary);
}

.cover-figure {
  margin: 0 0 28px;
}

.cover-frame {
  overflow: hidden;
  border-radius: 22px;
  border: 1px solid var(--border-strong);
  box-shadow: var(--card-shadow);
}

.cover-img {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  display: block;
  cursor: zoom-in;
}

.figure-caption {
  margin-top: 10px;
  text-align: center;
  font-size: 12.5px;
  color: var(--text-muted);
}

.tldr-box {
  padding: 22px 26px;
  margin-bottom: 30px;
  border-left: 4px solid var(--accent-ice);
}

.tldr-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--accent-ice);
  margin-bottom: 10px;
}

.tldr-list {
  margin: 0;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  color: var(--text-primary);
  font-size: 14.5px;
  line-height: 1.65;
}

.article-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 290px;
  gap: 28px;
  align-items: start;
}

.prose-column {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.prose-section {
  padding: 28px 30px;
}

.prose-section h2 {
  margin: 0 0 14px;
  font-size: 22px;
  line-height: 1.35;
  color: var(--text-primary);
}

.prose-p {
  margin: 0 0 14px;
  font-size: 15.5px;
  line-height: 1.85;
  color: var(--text-secondary);
}

.prose-ul {
  margin: 0 0 18px;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  font-size: 15px;
  line-height: 1.75;
  color: var(--text-secondary);
}

.inline-figure {
  margin: 20px 0;
}

.inline-img {
  width: 100%;
  border-radius: 16px;
  border: 1px solid var(--border-strong);
  cursor: zoom-in;
}

.code-wrap {
  margin-top: 18px;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--border-strong);
  background: var(--code-bg, #0b111e);
}

.code-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 14px;
  background: rgba(148, 163, 184, 0.08);
  border-bottom: 1px solid var(--border);
  font-size: 12px;
  color: var(--text-muted);
}

.copy-btn {
  padding: 4px 10px;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
  background: var(--surface);
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.code-block {
  margin: 0;
  padding: 16px;
  overflow-x: auto;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 13.5px;
  line-height: 1.65;
  color: #e2e8f0;
}

[data-theme='light'] .code-wrap {
  background: #0f172a;
}

.callout-box {
  margin-top: 18px;
  padding: 16px 18px;
  border-radius: 14px;
  background: var(--surface-subtle);
  border: 1px solid var(--border-strong);
}

.callout-box strong {
  display: block;
  font-size: 13.5px;
  color: var(--accent-ice);
  margin-bottom: 5px;
}

.callout-box p {
  margin: 0;
  font-size: 14px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.sidebar-column {
  position: sticky;
  top: 94px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.toc-card,
.cta-card {
  padding: 20px;
}

.toc-title {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  margin-bottom: 12px;
}

.toc-links {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.toc-link {
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--text-secondary);
  transition: color 0.2s ease;
}

.toc-link:hover {
  color: var(--accent-ice);
}

.cta-eyebrow {
  display: block;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--accent-ice);
  margin-bottom: 6px;
}

.cta-card strong {
  display: block;
  font-size: 16px;
  margin-bottom: 8px;
}

.cta-card p {
  margin: 0 0 14px;
  font-size: 13px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.cta-btn {
  width: 100%;
  padding: 10px 14px;
  border-radius: 999px;
  border: 1px solid var(--btn-primary-bg);
  background: var(--btn-primary-bg);
  color: var(--btn-primary-fg);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.article-pager {
  margin-top: 34px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

.pager-card {
  padding: 20px 22px;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.pager-next {
  text-align: right;
}

.pager-dir {
  font-size: 12.5px;
  color: var(--accent-ice);
  font-weight: 600;
}

.pager-card strong {
  font-size: 15px;
  line-height: 1.45;
  color: var(--text-primary);
}

.bottom-back-wrap {
  margin-top: 28px;
  text-align: center;
}

.img-zoom-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(5, 8, 15, 0.84);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.img-zoom-panel {
  position: relative;
  max-width: min(1140px, 95vw);
}

.zoom-close {
  position: absolute;
  top: -14px;
  right: -14px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: #0f172a;
  color: #f8fafc;
  cursor: pointer;
}

.zoom-full-img {
  width: 100%;
  max-height: 82vh;
  object-fit: contain;
  border-radius: 16px;
}

.zoom-caption {
  margin: 12px 0 0;
  text-align: center;
  color: #e2e8f0;
  font-size: 13.5px;
}

@media (max-width: 960px) {
  .article-layout {
    grid-template-columns: 1fr;
  }

  .sidebar-column {
    position: static;
  }

  .article-pager {
    grid-template-columns: 1fr;
  }
}
</style>
