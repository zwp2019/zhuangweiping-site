<template>
  <div class="site-root">
    <LiquidOrbCanvas :theme="theme" :material-mode="materialMode" />
    <div class="ambient-grid" aria-hidden="true"></div>

    <Navbar
      :profile="siteContent.profile"
      :theme="theme"
      @toggle-theme="toggleTheme"
    />

    <main>
      <HeroSection
        :profile="siteContent.profile"
        v-model:material-mode="materialMode"
      />
      <ServicesShowcaseSection :services="siteContent.services" />
      <BlogSection :articles="siteContent.articles" />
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
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { siteContent } from './data/siteContent.js'
import { useTheme } from './composables/useTheme.js'
import LiquidOrbCanvas from './components/LiquidOrbCanvas.vue'
import Navbar from './components/Navbar.vue'
import HeroSection from './components/HeroSection.vue'
import ServicesShowcaseSection from './components/ServicesShowcaseSection.vue'
import BlogSection from './components/BlogSection.vue'
import LabSection from './components/LabSection.vue'
import ContactSection from './components/ContactSection.vue'
import SiteFooter from './components/SiteFooter.vue'

const { theme, toggleTheme } = useTheme()
const materialMode = ref('chrome')

let observer = null

onMounted(() => {
  const elements = document.querySelectorAll('.reveal')
  if (!('IntersectionObserver' in window)) {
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
})

onBeforeUnmount(() => {
  observer?.disconnect()
})
</script>

<style scoped>
.site-root {
  position: relative;
  min-height: 100vh;
}
</style>
