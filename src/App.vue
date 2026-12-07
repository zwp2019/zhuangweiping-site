<template>
  <div class="site-root">
    <LiquidOrbCanvas :theme="theme" :material-mode="materialMode" />
    <div class="ambient-grid" aria-hidden="true"></div>

    <Navbar
      :profile="siteContent.profile"
      :theme="theme"
      @toggle-theme="toggleTheme"
      @navigate="handleNavigateSection"
    />

    <main v-if="activeArticle">
      <ArticleDetailPage
        :article="activeArticle"
        :all-articles="siteContent.articles"
        @back="handleBackToBlog"
        @select-article="openArticle"
        @navigate-section="handleNavigateSection"
      />
    </main>

    <main v-else>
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

    <SiteFooter :footer="siteContent.footer" />
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { siteContent } from './data/siteContent.js'
import { useTheme } from './composables/useTheme.js'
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
const materialMode = ref('chrome')
const activeArticleId = ref(parseBlogHash())

const activeArticle = computed(() =>
  activeArticleId.value
    ? siteContent.articles.find((a) => a.id === activeArticleId.value) || null
    : null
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
    nextTick(() => setupRevealObserver(true))
  }
}

function openArticle(articleId) {
  window.location.hash = `#/blog/${encodeURIComponent(articleId)}`
  activeArticleId.value = articleId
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
  await nextTick()
  setupRevealObserver(true)
  if (sectionId === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  const target = document.getElementById(sectionId)
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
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
  if (!activeArticleId.value) {
    setupRevealObserver(false)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('hashchange', syncHash)
  observer?.disconnect()
})
</script>

<style scoped>
.site-root {
  position: relative;
  min-height: 100vh;
}
</style>
