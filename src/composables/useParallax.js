import { nextTick, onBeforeUnmount, onMounted } from 'vue'

export function useParallax() {
  let rafId = null
  let currentY = 0
  let targetY = 0
  let elements = []
  let reducedMotion = false
  let lastRenderY = -9999

  function scanElements() {
    elements = Array.from(document.querySelectorAll('[data-parallax]'))
  }

  function applyTransforms(y) {
    const root = document.documentElement
    const vw = window.innerWidth
    const vh = window.innerHeight || 900

    if (reducedMotion || vw <= 768) {
      root.style.setProperty('--parallax-y', '0px')
      for (const el of elements) {
        el.style.setProperty('--py', '0px')
      }
      return
    }

    root.style.setProperty('--parallax-y', `${y.toFixed(2)}px`)
    const factor = vw < 920 ? 0.5 : 1

    for (const el of elements) {
      const speed = parseFloat(el.dataset.parallax || '0')
      if (!speed) continue
      const rect = el.getBoundingClientRect()
      const centerDelta = (rect.top + rect.height * 0.5 - vh * 0.5) / vh
      const isImg = el.hasAttribute('data-parallax-img')
      const bound = isImg ? 1.0 : 1.2
      const clamped = Math.max(-bound, Math.min(bound, centerDelta))
      const amplitude = isImg ? 96 : 140
      const offset = clamped * speed * amplitude * factor
      el.style.setProperty('--py', `${offset.toFixed(2)}px`)
    }
  }

  function tick() {
    const diff = targetY - currentY
    if (Math.abs(diff) > 0.15) {
      currentY += diff * 0.12
      applyTransforms(currentY)
      rafId = requestAnimationFrame(tick)
    } else {
      currentY = targetY
      if (Math.abs(currentY - lastRenderY) > 0.05) {
        applyTransforms(currentY)
        lastRenderY = currentY
      }
      rafId = null
    }
  }

  function scheduleTick() {
    if (reducedMotion) return
    targetY = window.scrollY || 0
    if (rafId === null) {
      rafId = requestAnimationFrame(tick)
    }
  }

  function handleResize() {
    scanElements()
    currentY = window.scrollY || 0
    targetY = currentY
    applyTransforms(currentY)
  }

  async function refreshParallax() {
    await nextTick()
    scanElements()
    currentY = window.scrollY || 0
    targetY = currentY
    applyTransforms(currentY)
  }

  onMounted(() => {
    reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false
    scanElements()
    currentY = window.scrollY || 0
    targetY = currentY
    applyTransforms(currentY)
    window.addEventListener('scroll', scheduleTick, { passive: true })
    window.addEventListener('resize', handleResize, { passive: true })
  })

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', scheduleTick)
    window.removeEventListener('resize', handleResize)
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
    }
  })

  return { refreshParallax }
}
