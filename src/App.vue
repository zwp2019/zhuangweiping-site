<template>
  <div class="site-root" :class="{ 'is-clear-screen': clearScreen, 'is-interview-immersive': isImmersiveActive }">
    <!-- 3D Chromatic Liquid-Prism Studio Canvas -->
    <SpatialStudioCanvas
      v-if="bg3dEnabled && !isImmersiveActive"
      :theme="theme"
      :material-mode="materialMode"
      :clear-screen="clearScreen"
    />
    <div v-else-if="!isImmersiveActive" class="ambient-aura" aria-hidden="true"></div>
    <div v-if="!bg3dEnabled && !isImmersiveActive" class="ambient-grid" aria-hidden="true"></div>
    <div v-if="!isImmersiveActive" class="cinema-grain" aria-hidden="true"></div>

    <div class="site-ui-layer" :class="{ 'is-cleared': clearScreen }">
      <Navbar
        v-if="!isImmersiveActive"
        :profile="siteContent.profile"
        :theme="theme"
        :active-section="activeSection"
        :scrolled="isScrolled"
        :bg3d-enabled="bg3dEnabled"
        @toggle-theme="toggleTheme"
        @toggle-bg3d="toggleBg3d"
        @navigate="handleNavigateSection"
        @open-interview="openInterview"
      />

      <Transition name="page-fade" mode="out-in" @after-enter="handlePageAfterEnter">
        <main v-if="isInterviewRoute" key="interview">
          <InterviewAppPage
            :immersive="interviewImmersive"
            @back-home="handleNavigateSection('top')"
            @open-work="openWork"
            @open-article="openArticle"
            @navigate-section="handleNavigateSection"
            @toggle-immersive="toggleInterviewImmersive"
            @set-immersive="setInterviewImmersive"
          />
        </main>

        <main v-else-if="activeWork" key="work">
          <WorkDetailPage
            :work="activeWork"
            :all-works="siteContent.works"
            @back="handleBackToWorks"
            @select-work="openWork"
            @navigate-link="handleNavigateLink"
          />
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
            :works="siteContent.works"
            v-model:material-mode="materialMode"
            @navigate="handleNavigateSection"
            @open-carousel3d="handleOpenCarousel3d"
            @open-work="openWork"
            @open-interview="openInterview"
            @enter-clear="toggleClearScreen"
          />
          <WorksSection
            :categories="siteContent.workCategories"
            :works="siteContent.works"
            v-model:view-mode="worksViewMode"
            @open-work="openWork"
            @navigate-link="handleNavigateLink"
          />
          <PlaygroundSection
            :playground="siteContent.playground"
            v-model:active-tab="activePlaygroundTab"
            @open-work="openWork"
            @open-interview="openInterview"
          />
          <BlogSection
            :articles="siteContent.articles"
            @open-article="openArticle"
          />
          <ContactSection
            :contact="siteContent.contact"
            :work-highlights="siteContent.workHighlights"
            :email="siteContent.profile.email"
          />
        </main>
      </Transition>

      <SiteFooter v-if="!isImmersiveActive" :footer="siteContent.footer" />

      <Transition name="modal-pop">
        <button
          v-if="showBackTop && !clearScreen && !isImmersiveActive"
          type="button"
          class="back-to-top"
          aria-label="回到顶部"
          @click="scrollToTop"
        >
          ↑
        </button>
      </Transition>
    </div>

    <!-- Clear-Screen 3D Sculpture HUD -->
    <Transition name="modal-pop">
      <div v-if="clearScreen" class="clear-screen-hud">
        <span class="clear-hud-hint hud-mono">拖拽 360° 旋转 · 点击激起液态波纹</span>
        <button type="button" class="clear-exit-btn" @click="toggleClearScreen">
          退出沉浸 (Esc)
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { siteContent } from './data/siteContent.js'
import { useTheme } from './composables/useTheme.js'
import SpatialStudioCanvas from './components/SpatialStudioCanvas.vue'
import Navbar from './components/Navbar.vue'
import HeroSection from './components/HeroSection.vue'
import WorksSection from './components/WorksSection.vue'
import WorkDetailPage from './components/WorkDetailPage.vue'
import PlaygroundSection from './components/PlaygroundSection.vue'
import BlogSection from './components/BlogSection.vue'
import ArticleDetailPage from './components/ArticleDetailPage.vue'
import ContactSection from './components/ContactSection.vue'
import SiteFooter from './components/SiteFooter.vue'

const InterviewAppPage = defineAsyncComponent(() => import('./components/InterviewAppPage.vue'))

const { theme, toggleTheme } = useTheme()

function loadBg3dPreference() {
  try {
    return localStorage.getItem('zwp-bg3d') !== 'off'
  } catch {
    return true
  }
}

const bg3dEnabled = ref(loadBg3dPreference())
const worksViewMode = ref('bento')
const materialMode = ref('prism')
const clearScreen = ref(false)

function toggleBg3d() {
  bg3dEnabled.value = !bg3dEnabled.value
  if (!bg3dEnabled.value && clearScreen.value) {
    clearScreen.value = false
  }
  try {
    localStorage.setItem('zwp-bg3d', bg3dEnabled.value ? 'on' : 'off')
  } catch {
    // ignore storage errors
  }
}

function toggleClearScreen() {
  const next = !clearScreen.value
  if (next && !bg3dEnabled.value) {
    bg3dEnabled.value = true
    try {
      localStorage.setItem('zwp-bg3d', 'on')
    } catch {
      // ignore storage errors
    }
  }
  clearScreen.value = next
}

const interviewImmersive = ref(false)
const isImmersiveActive = computed(() => isInterviewRoute.value && interviewImmersive.value)

function toggleInterviewImmersive() {
  interviewImmersive.value = !interviewImmersive.value
}

function setInterviewImmersive(val) {
  interviewImmersive.value = Boolean(val)
}

function handleGlobalKeydown(e) {
  if (e.key === 'Escape' && clearScreen.value) {
    clearScreen.value = false
    return
  }
  if (e.key === 'Escape' && isImmersiveActive.value) {
    const tag = e.target?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
    interviewImmersive.value = false
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {})
    }
  }
}

function handleOpenCarousel3d() {
  worksViewMode.value = 'carousel3d'
  handleNavigateSection('works')
}

const activeArticleId = ref(parseBlogRoute())
const activeWorkId = ref(parseWorkRoute())
const isInterviewRoute = ref(parseInterviewRoute())

watch(isInterviewRoute, (active) => {
  if (!active) {
    interviewImmersive.value = false
  }
})
const activePlaygroundTab = ref('lastchamber')
const activeSection = ref('top')
const isScrolled = ref(false)
const showBackTop = ref(false)

const sectionIds = ['top', 'works', 'playground', 'blog', 'about']

const activeArticle = computed(() =>
  activeArticleId.value
    ? siteContent.articles.find((a) => a.id === activeArticleId.value) || null
    : null
)

const activeWork = computed(() =>
  activeWorkId.value
    ? siteContent.works.find((w) => w.id === activeWorkId.value) || null
    : null
)

const DEFAULT_SEO = {
  title: 'ZWP · 个人产出集 — 自研软件、开源项目与工程笔记',
  description:
    'ZWP（zhuangweiping.cn）个人产出集：收录 VeloVPN 双端客户端、macOS / Windows 剪贴板管理工具、零存储 AI 模拟面试官、弈境棋社 BoardZen、微缸 AquaPocket 等自研软件与开源项目，以及高并发与全栈工程笔记。',
  image: 'https://zhuangweiping.cn/showcase/app-ai-interviewer.png'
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
  [activeArticle, activeWork, isInterviewRoute],
  ([article, work, interviewActive]) => {
    let title = DEFAULT_SEO.title
    let description = DEFAULT_SEO.description
    let image = DEFAULT_SEO.image
    let canonicalUrl = 'https://zhuangweiping.cn/'
    let ogType = 'website'

    if (interviewActive) {
      title = 'AI 模拟面试官在线网页版（零存储直连 DeepSeek）— ZWP 个人产出集'
      description =
        '免安装免费在线 AI 模拟面试官：支持自配 DeepSeek API Key 与本地导入 PDF / Markdown / TXT 简历，全程仅保存在当前网页内存、不上传本站服务器，支持语音朗读题目、实时转写与复盘报告导出。'
      image = 'https://zhuangweiping.cn/showcase/app-ai-interviewer.png'
      canonicalUrl = 'https://zhuangweiping.cn/interview/'
    } else if (work) {
      title = `${work.title} — ZWP 个人产出集`
      description = work.summary
      image = work.previewImage
        ? `https://zhuangweiping.cn${work.previewImage}`
        : DEFAULT_SEO.image
      canonicalUrl = `https://zhuangweiping.cn/works/${encodeURIComponent(work.id)}/`
      ogType = 'website'
    } else if (article) {
      title = `${article.title} — ZWP 技术笔记`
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

function parseWorkRoute() {
  const pathMatch = (window.location.pathname || '').match(/^\/works\/([^/?#]+)\/?$/)
  if (pathMatch) {
    return decodeURIComponent(pathMatch[1])
  }
  const hashMatch = (window.location.hash || '').match(/^#\/works\/([^/?#]+)/)
  return hashMatch ? decodeURIComponent(hashMatch[1]) : null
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
  if (isInterviewRoute.value) {
    activeWorkId.value = null
    activeArticleId.value = null
    activeSection.value = 'playground'
    window.scrollTo({ top: 0, behavior: 'auto' })
    return
  }

  const workId = parseWorkRoute()
  if (workId) {
    activeWorkId.value = workId
    activeArticleId.value = null
    activeSection.value = 'works'
    window.scrollTo({ top: 0, behavior: 'auto' })
    return
  }

  const blogId = parseBlogRoute()
  activeWorkId.value = null
  activeArticleId.value = blogId
  if (!blogId) {
    nextTick(() => setupRevealObserver(true))
  } else {
    activeSection.value = 'blog'
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
}

function handlePageAfterEnter() {
  if (!activeArticleId.value && !activeWorkId.value && !isInterviewRoute.value) {
    setupRevealObserver(true)
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
}

function openInterview() {
  if (window.location.pathname !== '/interview/') {
    window.history.pushState(null, '', '/interview/')
  }
  activeWorkId.value = null
  activeArticleId.value = null
  isInterviewRoute.value = true
  activeSection.value = 'playground'
  window.scrollTo({ top: 0, behavior: 'auto' })
}

function openWork(workId) {
  const targetPath = `/works/${encodeURIComponent(workId)}/`
  if (window.location.pathname !== targetPath) {
    window.history.pushState(null, '', targetPath)
  }
  isInterviewRoute.value = false
  activeArticleId.value = null
  activeWorkId.value = workId
  activeSection.value = 'works'
  nextTick(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  })
}

function openArticle(articleId) {
  const targetPath = `/blog/${encodeURIComponent(articleId)}/`
  if (window.location.pathname !== targetPath) {
    window.history.pushState(null, '', targetPath)
  }
  isInterviewRoute.value = false
  activeWorkId.value = null
  activeArticleId.value = articleId
  activeSection.value = 'blog'
  window.scrollTo({ top: 0, behavior: 'auto' })
}

function handleNavigateLink(link) {
  if (!link || !link.href) return
  if (link.playgroundTab) {
    activePlaygroundTab.value = link.playgroundTab
  }
  const href = link.href
  if (href === '/interview/' || href === '/interview') {
    openInterview()
    return
  }
  const blogMatch = href.match(/^\/blog\/([^/?#]+)\/?$/)
  if (blogMatch) {
    openArticle(decodeURIComponent(blogMatch[1]))
    return
  }
  const workMatch = href.match(/^\/works\/([^/?#]+)\/?$/)
  if (workMatch) {
    openWork(decodeURIComponent(workMatch[1]))
    return
  }
  if (href.startsWith('#')) {
    handleNavigateSection(href.slice(1) || 'top')
  }
}

async function handleBackToWorks() {
  await handleNavigateSection('works')
}

async function handleBackToBlog() {
  await handleNavigateSection('blog')
}

async function handleNavigateSection(sectionId = 'top') {
  const normalized = sectionId === 'contact' ? 'about' : sectionId
  const leavingSubPage =
    activeArticleId.value ||
    activeWorkId.value ||
    isInterviewRoute.value ||
    window.location.pathname.startsWith('/blog/') ||
    window.location.pathname.startsWith('/works/') ||
    window.location.pathname.startsWith('/interview')

  if (leavingSubPage) {
    activeArticleId.value = null
    activeWorkId.value = null
    isInterviewRoute.value = false
    window.history.pushState(null, '', normalized === 'top' ? '/' : `/#${normalized}`)
  }

  activeSection.value = normalized
  await nextTick()
  setupRevealObserver(true)
  if (normalized === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  const target = document.getElementById(normalized)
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

  if (isInterviewRoute.value) {
    activeSection.value = 'playground'
    return
  }
  if (activeWorkId.value) {
    activeSection.value = 'works'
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
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          entry.target.classList.add('is-visible')
          observer?.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.01, rootMargin: '0px 0px 40px 0px' }
  )

  elements.forEach((el) => {
    if (el.getBoundingClientRect().top < window.innerHeight) {
      el.classList.add('is-visible')
    } else {
      observer.observe(el)
    }
  })
}

onMounted(() => {
  window.addEventListener('popstate', syncRoute)
  window.addEventListener('hashchange', syncRoute)
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('keydown', handleGlobalKeydown)
  handleScroll()
  if (!activeArticleId.value && !activeWorkId.value && !isInterviewRoute.value) {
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

.site-root.is-interview-immersive {
  background: var(--bg);
}

.site-ui-layer {
  position: relative;
  z-index: 2;
  transition: opacity 0.42s var(--ease-out-expo), transform 0.42s var(--ease-out-expo);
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
  z-index: 80;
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
  font-size: 11.5px;
  color: var(--text-secondary);
}

.clear-exit-btn {
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid rgba(56, 189, 248, 0.45);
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

.back-to-top {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 45;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: 1px solid var(--border-strong);
  background: var(--nav-bg);
  color: var(--text-primary);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: var(--card-shadow);
  font-size: 16px;
  font-weight: 700;
  display: grid;
  place-items: center;
  transition: transform 0.22s var(--ease-out-expo), border-color 0.2s ease;
}

.back-to-top:hover {
  transform: translateY(-2px);
  border-color: var(--accent-ice);
}

.back-to-top:active {
  transform: scale(0.94);
}
</style>
