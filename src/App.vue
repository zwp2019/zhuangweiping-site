<template>
  <div class="site-root">
    <div v-if="!activeArticle" class="home-scroll-bar" aria-hidden="true">
      <div class="home-scroll-fill" :style="{ width: `${scrollProgress}%` }"></div>
    </div>

    <LiquidOrbCanvas :theme="theme" :material-mode="materialMode" />
    <div class="ambient-grid" aria-hidden="true"></div>

    <Navbar
      :profile="siteContent.profile"
      :theme="theme"
      :active-section="activeSection"
      :scrolled="isScrolled"
      @toggle-theme="toggleTheme"
      @navigate="handleNavigateSection"
    />

    <Transition name="page-fade" mode="out-in" @after-enter="handlePageAfterEnter">
      <main v-if="activeArticle" key="article">
        <ArticleDetailPage
          :article="activeArticle"
          :all-articles="siteContent.articles"
          @back="handleBackToBlog"
          @select-article="openArticle"
          @navigate-section="handleNavigateSection"
        />
      </main>

      <main v-else key="home">
        <HeroSection
          :profile="siteContent.profile"
          v-model:material-mode="materialMode"
        />
        <ServicesShowcaseSection :services="siteContent.services" />
        <BlogSection
          :articles="siteContent.articles"
          @open-article="openArticle"
        />
        <LabSection
          :lab-items="siteContent.labItems"
          :work-highlights="siteContent.workHighlights"
        />
        <ContactSection
          :contact="siteContent.contact"
          :email="siteContent.profile.email"
        />
      </main>
    </Transition>

    <SiteFooter :footer="siteContent.footer" />

    <!-- Floating Back-to-Top Button -->
    <Transition name="modal-pop">
      <button
        v-if="showBackTop"
        type="button"
        class="back-to-top"
        aria-label="回到顶部"
        @click="scrollToTop"
      >
        ↑
      </button>
    </Transition>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { siteContent } from './data/siteContent.js'
import { useTheme } from './composables/useTheme.js'
import { useParallax } from './composables/useParallax.js'
import LiquidOrbCanvas from './components/LiquidOrbCanvas.vue'
import Navbar from './components/Navbar.vue'
import HeroSection from './components/HeroSection.vue'
import ServicesShowcaseSection from './components/ServicesShowcaseSection.vue'
import BlogSection from './components/BlogSection.vue'
import ArticleDetailPage from './components/ArticleDetailPage.vue'
import LabSection from './components/LabSection.vue'
import ContactSection from './components/ContactSection.vue'
import SiteFooter from './components/SiteFooter.vue'

const { theme, toggleTheme } = useTheme()
const { refreshParallax } = useParallax()
const materialMode = ref('chrome')
const activeArticleId = ref(parseBlogHash())
const activeSection = ref('top')
const isScrolled = ref(false)
const showBackTop = ref(false)
const scrollProgress = ref(0)

const sectionIds = ['top', 'services', 'blog', 'lab', 'contact']

const activeArticle = computed(() =>
  activeArticleId.value
    ? siteContent.articles.find((a) => a.id === activeArticleId.value) || null
    : null
)

const DEFAULT_SEO = {
  title: 'ZWP Studio · zhuangweiping.cn — 全栈开发定制与技术博客',
  description:
    'ZWP Studio（zhuangweiping.cn）全栈定制与技术博客：承接企业官网、跨境独立站、微信小程序及 iOS/安卓 App 定制，专注高并发物联网架构、信创迁移与 AI 流式应用。',
  image: 'https://zhuangweiping.cn/showcase/corp-demo-hero.png'
}

function setMetaTag(attrName, attrValue, content) {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attrName, attrValue)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

watch(
  activeArticle,
  (article) => {
    const title = article ? `${article.title} — ZWP Studio 技术博客` : DEFAULT_SEO.title
    const description = article ? article.excerpt : DEFAULT_SEO.description
    const image = article?.coverImage
      ? `https://zhuangweiping.cn${article.coverImage}`
      : DEFAULT_SEO.image

    document.title = title
    setMetaTag('name', 'description', description)
    setMetaTag('property', 'og:title', title)
    setMetaTag('property', 'og:description', description)
    setMetaTag('property', 'og:image', image)
    setMetaTag('name', 'twitter:title', title)
    setMetaTag('name', 'twitter:description', description)
    setMetaTag('name', 'twitter:image', image)
  },
  { immediate: true }
)

let observer = null

function parseBlogHash() {
  const hash = window.location.hash || ''
  const match = hash.match(/^#\/blog\/([^/?#]+)/)
  return match ? decodeURIComponent(match[1]) : null
}

function syncHash() {
  activeArticleId.value = parseBlogHash()
  if (!activeArticleId.value) {
    nextTick(() => {
      setupRevealObserver(true)
      refreshParallax()
    })
  } else {
    activeSection.value = 'blog'
    window.scrollTo({ top: 0, behavior: 'auto' })
    refreshParallax()
  }
}

function handlePageAfterEnter() {
  if (!activeArticleId.value) {
    setupRevealObserver(true)
  }
  refreshParallax()
}

function openArticle(articleId) {
  window.location.hash = `#/blog/${encodeURIComponent(articleId)}`
  activeArticleId.value = articleId
  activeSection.value = 'blog'
  window.scrollTo({ top: 0, behavior: 'auto' })
}

async function handleBackToBlog() {
  await handleNavigateSection('blog')
}

async function handleNavigateSection(sectionId = 'top') {
  if (activeArticleId.value) {
    activeArticleId.value = null
    window.history.replaceState(null, '', sectionId === 'top' ? '#top' : `#${sectionId}`)
  }
  activeSection.value = sectionId
  await nextTick()
  setupRevealObserver(true)
  refreshParallax()
  if (sectionId === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  const target = document.getElementById(sectionId)
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function handleScroll() {
  const y = window.scrollY
  isScrolled.value = y > 24
  showBackTop.value = y > 480

  const doc = document.documentElement
  const scrollable = doc.scrollHeight - doc.clientHeight
  scrollProgress.value =
    scrollable > 0 ? Math.min(100, Math.max(0, Math.round((y / scrollable) * 100))) : 0

  if (activeArticleId.value) {
    activeSection.value = 'blog'
    return
  }

  let current = 'top'
  const triggerLine = y + 180
  for (const id of sectionIds) {
    const el = document.getElementById(id)
    if (el && el.offsetTop <= triggerLine) {
      current = id
    }
  }
  activeSection.value = current
}

function setupRevealObserver(forceVisibleOnReturn = false) {
  observer?.disconnect()
  const elements = document.querySelectorAll('.reveal')
  if (forceVisibleOnReturn || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'))
    return
  }

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer?.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  )

  elements.forEach((el) => observer.observe(el))
}

onMounted(() => {
  window.addEventListener('hashchange', syncHash)
  window.addEventListener('scroll', handleScroll, { passive: true })
  handleScroll()
  if (!activeArticleId.value) {
    setupRevealObserver(false)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('hashchange', syncHash)
  window.removeEventListener('scroll', handleScroll)
  observer?.disconnect()
})
</script>

<style scoped>
.site-root {
  position: relative;
  min-height: 100vh;
}

.home-scroll-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  z-index: 60;
  pointer-events: none;
}

.home-scroll-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent-ice), var(--accent-pearl));
  transition: width 0.1s linear;
}

.back-to-top {
  position: fixed;
  right: 26px;
  bottom: 28px;
  z-index: 45;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid var(--border-strong);
  background: var(--nav-bg);
  color: var(--text-primary);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: var(--card-shadow);
  font-size: 18px;
  font-weight: 700;
  display: grid;
  place-items: center;
  transition: transform 0.25s var(--ease-out-expo), border-color 0.2s ease, background-color 0.2s ease;
}

.back-to-top:hover {
  transform: translateY(-3px);
  border-color: var(--accent-ice);
}

.back-to-top:active {
  transform: scale(0.94);
}
</style>
