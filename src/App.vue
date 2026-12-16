<template>
  <div class="site-root" :class="{ 'is-clear-screen': clearScreen }">
    <div v-if="!activeArticle && !isInterviewRoute && !clearScreen" class="home-scroll-bar" aria-hidden="true">
      <div class="home-scroll-fill" :style="{ width: `${scrollProgress}%` }"></div>
    </div>

    <LiquidOrbCanvas
      v-if="bg3dEnabled"
      :theme="theme"
      :material-mode="materialMode"
      :active-section="activeSection"
      :clear-screen="clearScreen"
      @pulse="playRipple"
    />
    <div class="ambient-grid" aria-hidden="true"></div>
    <InteractiveCursor />

    <div class="site-ui-layer" :class="{ 'is-cleared': clearScreen }">
      <Navbar
        :profile="siteContent.profile"
        :theme="theme"
        :active-section="activeSection"
        :scrolled="isScrolled"
        :sound-enabled="soundEnabled"
        :bg3d-enabled="bg3dEnabled"
        :clear-screen="clearScreen"
        @toggle-theme="handleToggleTheme"
        @toggle-sound="toggleSound"
        @toggle-bg3d="toggleBg3d"
        @toggle-clear="toggleClearScreen"
        @navigate="handleNavigateSection"
      />

      <Transition name="page-fade" mode="out-in" @after-enter="handlePageAfterEnter">
        <main v-if="isInterviewRoute" key="interview">
          <InterviewAppPage @back-home="handleNavigateSection('top')" />
        </main>

        <main v-else-if="activeArticle" key="article">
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
            @enter-clear="toggleClearScreen"
          />
          <ServicesShowcaseSection :services="siteContent.services" />
          <LabSection
            :lab-items="siteContent.labItems"
            :work-highlights="siteContent.workHighlights"
          />
          <BlogSection
            :articles="siteContent.articles"
            @open-article="openArticle"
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

    <!-- Clear-Screen Floating HUD -->
    <Transition name="modal-pop">
      <div v-if="clearScreen" class="clear-screen-hud">
        <span class="clear-hud-hint">拖拽旋转星空 · 点击激起流体波纹</span>
        <button type="button" class="clear-exit-btn" @click="toggleClearScreen">
          退出沉浸 3D (Esc)
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { siteContent } from './data/siteContent.js'
import { useTheme } from './composables/useTheme.js'
import { useParallax } from './composables/useParallax.js'
import { useSoundFX } from './composables/useSoundFX.js'
import LiquidOrbCanvas from './components/LiquidOrbCanvas.vue'
import InteractiveCursor from './components/InteractiveCursor.vue'
import Navbar from './components/Navbar.vue'
import HeroSection from './components/HeroSection.vue'
import ServicesShowcaseSection from './components/ServicesShowcaseSection.vue'
import BlogSection from './components/BlogSection.vue'
import ArticleDetailPage from './components/ArticleDetailPage.vue'
import LabSection from './components/LabSection.vue'
import ContactSection from './components/ContactSection.vue'
import SiteFooter from './components/SiteFooter.vue'

const InterviewAppPage = defineAsyncComponent(() => import('./components/InterviewAppPage.vue'))

const { theme, toggleTheme } = useTheme()
const { refreshParallax } = useParallax()
const { soundEnabled, toggleSound, playSwitch, playRipple } = useSoundFX()
function loadBg3dPreference() {
  try {
    return localStorage.getItem('zwp-bg3d') !== 'off'
  } catch {
    return true
  }
}

function saveBg3dPreference(enabled) {
  try {
    localStorage.setItem('zwp-bg3d', enabled ? 'on' : 'off')
  } catch {
    // ignore storage failures
  }
}

const materialMode = ref('chrome')
const clearScreen = ref(false)
const bg3dEnabled = ref(loadBg3dPreference())
const activeArticleId = ref(parseBlogRoute())
const isInterviewRoute = ref(parseInterviewRoute())

function handleToggleTheme(e) {
  toggleTheme(e)
  playSwitch()
}

function toggleBg3d() {
  const next = !bg3dEnabled.value
  bg3dEnabled.value = next
  saveBg3dPreference(next)
  if (!next && clearScreen.value) {
    clearScreen.value = false
  }
  playSwitch()
}

function toggleClearScreen() {
  const next = !clearScreen.value
  if (next && !bg3dEnabled.value) {
    bg3dEnabled.value = true
    saveBg3dPreference(true)
  }
  clearScreen.value = next
  playSwitch()
}

function handleGlobalKeydown(e) {
  if (e.key === 'Escape' && clearScreen.value) {
    clearScreen.value = false
    playSwitch()
  }
}

watch(materialMode, () => {
  playSwitch()
})
const activeSection = ref('top')
const isScrolled = ref(false)
const showBackTop = ref(false)
const scrollProgress = ref(0)

const sectionIds = ['top', 'services', 'lab', 'blog', 'contact']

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

function setCanonicalLink(href) {
  let el = document.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

watch(
  [activeArticle, isInterviewRoute],
  ([article, interviewActive]) => {
    let title = DEFAULT_SEO.title
    let description = DEFAULT_SEO.description
    let image = DEFAULT_SEO.image
    let canonicalUrl = 'https://zhuangweiping.cn/'
    let ogType = 'website'

    if (interviewActive) {
      title = 'AI 模拟面试官在线网页版（零存储直连 DeepSeek）— ZWP Studio'
      description =
        '免安装免费在线 AI 模拟面试官：支持自配 DeepSeek API Key 与本地导入简历，全程仅保存在当前网页内存、不上传本站服务器，支持语音朗读题目、实时转写与复盘报告导出。'
      image = 'https://zhuangweiping.cn/showcase/app-ai-interviewer.png'
      canonicalUrl = 'https://zhuangweiping.cn/interview/'
    } else if (article) {
      title = `${article.title} — ZWP Studio 技术博客`
      description = article.excerpt
      image = article.coverImage
        ? `https://zhuangweiping.cn${article.coverImage}`
        : DEFAULT_SEO.image
      canonicalUrl = `https://zhuangweiping.cn/blog/${encodeURIComponent(article.id)}/`
      ogType = 'article'
    }

    document.title = title
    setCanonicalLink(canonicalUrl)
    setMetaTag('name', 'description', description)
    setMetaTag('property', 'og:type', ogType)
    setMetaTag('property', 'og:url', canonicalUrl)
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

function parseInterviewRoute() {
  const p = window.location.pathname || ''
  const h = window.location.hash || ''
  return /^\/interview\/?$/.test(p) || /^#\/interview\/?$/.test(h)
}

function parseBlogRoute() {
  const pathMatch = (window.location.pathname || '').match(/^\/blog\/([^/?#]+)\/?$/)
  if (pathMatch) {
    return decodeURIComponent(pathMatch[1])
  }
  const hashMatch = (window.location.hash || '').match(/^#\/blog\/([^/?#]+)/)
  return hashMatch ? decodeURIComponent(hashMatch[1]) : null
}

function syncRoute() {
  isInterviewRoute.value = parseInterviewRoute()
  activeArticleId.value = isInterviewRoute.value ? null : parseBlogRoute()
  if (!activeArticleId.value && !isInterviewRoute.value) {
    nextTick(() => {
      setupRevealObserver(true)
      refreshParallax()
    })
  } else {
    activeSection.value = isInterviewRoute.value ? 'lab' : 'blog'
    window.scrollTo({ top: 0, behavior: 'auto' })
    refreshParallax()
  }
}

function handlePageAfterEnter() {
  if (!activeArticleId.value && !isInterviewRoute.value) {
    setupRevealObserver(true)
  }
  refreshParallax()
}

function openArticle(articleId) {
  const targetPath = `/blog/${encodeURIComponent(articleId)}/`
  if (window.location.pathname !== targetPath) {
    window.history.pushState(null, '', targetPath)
  }
  isInterviewRoute.value = false
  activeArticleId.value = articleId
  activeSection.value = 'blog'
  window.scrollTo({ top: 0, behavior: 'auto' })
}

async function handleBackToBlog() {
  await handleNavigateSection('blog')
}

async function handleNavigateSection(sectionId = 'top') {
  if (
    activeArticleId.value ||
    isInterviewRoute.value ||
    window.location.pathname.startsWith('/blog/') ||
    window.location.pathname.startsWith('/interview')
  ) {
    activeArticleId.value = null
    isInterviewRoute.value = false
    window.history.pushState(null, '', sectionId === 'top' ? '/' : `/#${sectionId}`)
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

  if (isInterviewRoute.value) {
    activeSection.value = 'lab'
    return
  }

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
  window.addEventListener('popstate', syncRoute)
  window.addEventListener('hashchange', syncRoute)
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('keydown', handleGlobalKeydown)
  handleScroll()
  if (!activeArticleId.value && !isInterviewRoute.value) {
    setupRevealObserver(false)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('popstate', syncRoute)
  window.removeEventListener('hashchange', syncRoute)
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('keydown', handleGlobalKeydown)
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

.site-ui-layer {
  position: relative;
  transition: opacity 0.45s var(--ease-out-expo), transform 0.45s var(--ease-out-expo);
}

.site-ui-layer.is-cleared {
  opacity: 0;
  pointer-events: none;
  transform: scale(0.985);
}

.clear-screen-hud {
  position: fixed;
  top: 18px;
  right: 22px;
  z-index: 70;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px 6px 14px;
  border-radius: 999px;
  background: var(--nav-bg);
  border: 1px solid var(--border-strong);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: var(--card-shadow);
}

.clear-hud-hint {
  font-size: 12px;
  color: var(--text-secondary);
}

.clear-exit-btn {
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid rgba(125, 211, 252, 0.45);
  background: var(--btn-primary-bg);
  color: var(--btn-primary-fg);
  font-size: 12px;
  font-weight: 650;
}

@media (max-width: 640px) {
  .clear-hud-hint {
    display: none;
  }
}
</style>
