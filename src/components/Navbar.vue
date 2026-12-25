<template>
  <header class="navbar-wrap">
    <!-- Hidden SVG Optical Refraction & RGB Dispersion Filter (kept in DOM, never display:none) -->
    <svg class="liquid-svg-defs" aria-hidden="true" focusable="false">
      <defs>
        <filter
          id="ios-liquid-glass"
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          color-interpolation-filters="sRGB"
        >
          <feImage
            v-if="displacementUrl"
            :href="displacementUrl"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            result="dispMap"
          />
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.2" result="softSrc" />

          <!-- RGB Chromatic Dispersion Displacement -->
          <feDisplacementMap
            in="softSrc"
            in2="dispMap"
            scale="30"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispR"
          />
          <feColorMatrix
            in="dispR"
            type="matrix"
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="redOnly"
          />

          <feDisplacementMap
            in="softSrc"
            in2="dispMap"
            scale="25"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispG"
          />
          <feColorMatrix
            in="dispG"
            type="matrix"
            values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="greenOnly"
          />

          <feDisplacementMap
            in="softSrc"
            in2="dispMap"
            scale="20"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispB"
          />
          <feColorMatrix
            in="dispB"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
            result="blueOnly"
          />

          <feBlend in="redOnly" in2="greenOnly" mode="screen" result="rg" />
          <feBlend in="rg" in2="blueOnly" mode="screen" result="rgb" />
          <feColorMatrix in="rgb" type="saturate" values="1.55" />
        </filter>
      </defs>
    </svg>

    <nav
      class="navbar container"
      :class="{ 'is-scrolled': scrolled, 'has-refraction': Boolean(displacementUrl) }"
      aria-label="主导航"
      @pointermove="onNavPointerMove"
      @pointerleave="onNavPointerLeave"
    >
      <a href="#top" class="brand" @click.prevent="go('top')">
        <span class="brand-mark">{{ profile.monogram }}</span>
        <span class="brand-domain">{{ profile.domain }}</span>
      </a>

      <div
        ref="linksWrapRef"
        class="nav-links"
        @mouseleave="hoveredId = null"
      >
        <span
          class="liquid-pill-indicator"
          :class="{ 'is-ready': pillReady }"
          :style="pillStyle"
          aria-hidden="true"
        ></span>
        <a
          v-for="item in navItems"
          :key="item.id"
          :ref="(el) => setLinkRef(item.id, el)"
          :href="`#${item.id}`"
          :class="{ 'is-active': (hoveredId || activeSection) === item.id }"
          @mouseenter="hoveredId = item.id"
          @click.prevent="go(item.id)"
        >
          {{ item.label }}
        </a>
      </div>

      <div class="nav-actions">
        <button
          type="button"
          class="icon-btn"
          :class="{ 'is-active-3d': bg3dEnabled }"
          :aria-pressed="bg3dEnabled"
          :aria-label="bg3dEnabled ? '关闭 3D 空间背景' : '开启 3D 空间背景'"
          :title="bg3dEnabled ? '3D 空间背景：开' : '3D 空间背景：关'"
          @click="$emit('toggle-bg3d')"
        >
          <span class="nav-glyph" aria-hidden="true">❖</span>
        </button>

        <a
          v-if="profile.bilibiliUrl"
          :href="profile.bilibiliUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="icon-btn"
          aria-label="访问哔哩哔哩主页"
          title="哔哩哔哩"
        >
          <svg viewBox="0 0 24 24" class="nav-svg" fill="currentColor" aria-hidden="true">
            <path
              d="M17.813 4.653h.854c1.51.054 2.769.578 3.773 1.574 1.004.995 1.524 2.249 1.56 3.76v7.36c-.036 1.51-.556 2.769-1.56 3.773s-2.262 1.524-3.773 1.56H5.333c-1.51-.036-2.769-.556-3.773-1.56S.036 18.858 0 17.347v-7.36c.036-1.511.556-2.765 1.56-3.76 1.004-.996 2.262-1.52 3.773-1.574h.774l-1.174-1.12a1.234 1.234 0 0 1-.373-.906c0-.356.124-.658.373-.907l.027-.027c.267-.249.573-.373.92-.373.347 0 .653.124.92.373L9.653 4.44c.071.071.134.142.187.213h4.267a.836.836 0 0 1 .16-.213l2.853-2.747c.267-.249.573-.373.92-.373.347 0 .662.151.929.4.267.249.391.551.391.907 0 .355-.124.657-.373.906L17.813 4.653ZM5.333 7.24c-.746.018-1.373.276-1.88.773-.506.498-.769 1.13-.786 1.894v7.52c.017.764.28 1.395.786 1.893.507.498 1.134.756 1.88.773h13.334c.746-.017 1.373-.275 1.88-.773.506-.498.769-1.129.786-1.893v-7.52c-.017-.765-.28-1.396-.786-1.894-.507-.497-1.134-.755-1.88-.773H5.333ZM8 11.107c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c.017-.391.15-.711.4-.96.249-.249.56-.373.933-.373Zm8 0c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c.017-.391.15-.711.4-.96.249-.249.56-.373.933-.373Z"
            />
          </svg>
        </a>

        <a
          :href="profile.githubUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="icon-btn"
          aria-label="访问 GitHub 主页"
          title="GitHub"
        >
          <svg viewBox="0 0 24 24" class="nav-svg" fill="currentColor" aria-hidden="true">
            <path
              d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.78-.25.78-.55 0-.27-.01-1-.02-1.96-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"
            />
          </svg>
        </a>

        <button
          type="button"
          class="icon-btn"
          :aria-label="theme === 'dark' ? '切换浅色模式' : '切换深色模式'"
          :title="theme === 'dark' ? '切换浅色模式' : '切换深色模式'"
          @click="$emit('toggle-theme', $event)"
        >
          <svg v-if="theme === 'dark'" viewBox="0 0 24 24" class="nav-svg" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
          <svg v-else viewBox="0 0 24 24" class="nav-svg" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        </button>

        <a href="/interview/" class="interview-pill" @click.prevent="goInterview">
          AI 面试官
        </a>

        <button
          type="button"
          class="menu-toggle"
          :aria-expanded="menuOpen"
          aria-label="切换导航菜单"
          @click="menuOpen = !menuOpen"
        >
          <svg v-if="!menuOpen" viewBox="0 0 24 24" class="nav-svg" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          <svg v-else viewBox="0 0 24 24" class="nav-svg" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </nav>

    <!-- Mobile Liquid Glass Drawer -->
    <Transition name="tab-slide">
      <div v-if="menuOpen" class="mobile-drawer container">
        <a
          v-for="item in navItems"
          :key="item.id"
          :href="`#${item.id}`"
          :class="{ 'is-active': activeSection === item.id }"
          @click.prevent="go(item.id)"
        >
          {{ item.label }}
        </a>
        <a href="/interview/" class="mobile-interview-link" @click.prevent="goInterview">
          打开 AI 模拟面试官（免费在线版）→
        </a>
      </div>
    </Transition>
  </header>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'

const props = defineProps({
  profile: {
    type: Object,
    required: true
  },
  theme: {
    type: String,
    default: 'dark'
  },
  activeSection: {
    type: String,
    default: 'top'
  },
  scrolled: {
    type: Boolean,
    default: false
  },
  bg3dEnabled: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['toggle-theme', 'toggle-bg3d', 'navigate', 'open-interview'])

const menuOpen = ref(false)
const hoveredId = ref(null)
const linksWrapRef = ref(null)
const linkRefs = {}
const pillReady = ref(false)
const pillStyle = reactive({
  width: '0px',
  transform: 'translate3d(0px, 0, 0)'
})
const displacementUrl = ref('')

const navItems = [
  { id: 'works', label: '产出集' },
  { id: 'playground', label: '互动实验室' },
  { id: 'blog', label: '技术笔记' },
  { id: 'about', label: '关于与联系' }
]

function setLinkRef(id, el) {
  if (el) linkRefs[id] = el
}

function updatePillPosition() {
  const targetId = hoveredId.value || (navItems.some((n) => n.id === props.activeSection) ? props.activeSection : null)
  if (!targetId) {
    pillReady.value = false
    return
  }
  const el = linkRefs[targetId]
  if (!el) return
  pillStyle.width = `${el.offsetWidth}px`
  pillStyle.transform = `translate3d(${el.offsetLeft}px, 0, 0)`
  pillReady.value = true
}

/**
 * Generates an optical capsule SDF convex-lens normal displacement map (R=dx, G=dy).
 * Center stays neutral (128,128) for crystal clarity; outer ~24% curved bezel bends light inward.
 */
function generateLiquidLensMap() {
  try {
    const w = 480
    const h = 56
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = ctx.createImageData(w, h)
    const data = img.data
    const r = h * 0.5
    const bezel = r * 0.92 // curved lens rim width

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        // Capsule SDF centered at (w/2, h/2)
        const px = x + 0.5 - w * 0.5
        const py = y + 0.5 - h * 0.5
        const halfLen = w * 0.5 - r
        const cx = Math.max(-halfLen, Math.min(halfLen, px))
        const vx = px - cx
        const vy = py
        const distFromSpine = Math.hypot(vx, vy)
        const distToEdge = r - distFromSpine

        let nx = 0
        let ny = 0
        if (distToEdge < bezel && distFromSpine > 0.001) {
          const t = Math.max(0, Math.min(1, 1 - distToEdge / bezel))
          // Smooth optical meniscus curve (steepest right at the glass lip)
          const strength = Math.pow(t, 2.2)
          nx = (vx / distFromSpine) * strength
          ny = (vy / distFromSpine) * strength
        }

        const idx = (y * w + x) * 4
        data[idx] = Math.round(128 + nx * 127)
        data[idx + 1] = Math.round(128 + ny * 127)
        data[idx + 2] = 128
        data[idx + 3] = 255
      }
    }

    ctx.putImageData(img, 0, 0)
    displacementUrl.value = canvas.toDataURL('image/png')
  } catch {
    displacementUrl.value = ''
  }
}

function go(sectionId) {
  menuOpen.value = false
  emit('navigate', sectionId)
}

function goInterview() {
  menuOpen.value = false
  emit('open-interview')
}

function onNavPointerMove(e) {
  const el = e.currentTarget
  if (!el) return
  const rect = el.getBoundingClientRect()
  const x = ((e.clientX - rect.left) / rect.width) * 100
  const y = ((e.clientY - rect.top) / rect.height) * 100
  el.style.setProperty('--nav-mx', `${x.toFixed(1)}%`)
  el.style.setProperty('--nav-my', `${y.toFixed(1)}%`)
  el.style.setProperty('--nav-glow', '1')
}

function onNavPointerLeave(e) {
  const el = e.currentTarget
  if (!el) return
  el.style.setProperty('--nav-glow', '0')
}

watch([hoveredId, () => props.activeSection], () => {
  nextTick(updatePillPosition)
})

onMounted(() => {
  generateLiquidLensMap()
  nextTick(updatePillPosition)
  window.addEventListener('resize', updatePillPosition, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updatePillPosition)
})
</script>

<style scoped>
.liquid-svg-defs {
  position: fixed;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
}

.navbar-wrap {
  position: fixed;
  top: 14px;
  left: 0;
  right: 0;
  z-index: 40;
  pointer-events: none;
  padding: 0 14px;
}

/* iOS 26 Optical Liquid Glass Capsule */
.navbar {
  position: relative;
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 7px 9px 7px 14px;
  border-radius: 999px;
  overflow: hidden;
  --nav-mx: 50%;
  --nav-my: 50%;
  --nav-glow: 0;
  /* Ultra-clear crystal tint — let refraction & speculars do the talking */
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.14);
  -webkit-backdrop-filter: blur(18px) saturate(210%) brightness(1.06);
  backdrop-filter: blur(18px) saturate(210%) brightness(1.06);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.42),
    inset 0 -1.5px 2px rgba(255, 255, 255, 0.1),
    inset 0 0 14px rgba(255, 255, 255, 0.06),
    0 18px 46px rgba(0, 0, 0, 0.34),
    0 3px 10px rgba(0, 0, 0, 0.2);
  transition:
    background-color 0.3s ease,
    box-shadow 0.3s ease,
    border-color 0.3s ease;
}

/* Real SVG convex-lens edge refraction + RGB dispersion on Chromium */
@supports (backdrop-filter: url("#ios-liquid-glass")) {
  .navbar.has-refraction {
    backdrop-filter: url(#ios-liquid-glass) blur(1.2px) saturate(165%) brightness(1.06);
  }
}

:root[data-theme='light'] .navbar {
  background: rgba(255, 255, 255, 0.24);
  border-color: rgba(255, 255, 255, 0.56);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.94),
    inset 0 -1.5px 2px rgba(15, 23, 42, 0.05),
    inset 0 0 16px rgba(255, 255, 255, 0.32),
    0 16px 40px rgba(15, 23, 42, 0.12),
    0 2px 8px rgba(15, 23, 42, 0.06);
}

/* Crisp diagonal double-rim specular ring (Apple optical glass lip) */
.navbar::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1.25px;
  pointer-events: none;
  background: linear-gradient(
    145deg,
    rgba(255, 255, 255, 0.85) 0%,
    rgba(255, 255, 255, 0.18) 28%,
    rgba(125, 211, 252, 0.24) 48%,
    rgba(255, 255, 255, 0.06) 64%,
    rgba(196, 181, 253, 0.28) 82%,
    rgba(255, 255, 255, 0.72) 100%
  );
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0.78;
  transition: opacity 0.3s ease;
  z-index: 2;
}

:root[data-theme='light'] .navbar::before {
  background: linear-gradient(
    145deg,
    rgba(255, 255, 255, 1) 0%,
    rgba(255, 255, 255, 0.35) 32%,
    rgba(56, 189, 248, 0.22) 52%,
    rgba(167, 139, 250, 0.2) 76%,
    rgba(255, 255, 255, 0.96) 100%
  );
  opacity: 0.92;
}

/* Subtle interactive caustic sheen following cursor */
.navbar::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background: radial-gradient(
    180px circle at var(--nav-mx) var(--nav-my),
    rgba(255, 255, 255, 0.24),
    rgba(125, 211, 252, 0.08) 44%,
    transparent 74%
  );
  opacity: var(--nav-glow);
  transition: opacity 0.28s ease;
  z-index: 0;
}

.navbar > * {
  position: relative;
  z-index: 1;
}

.navbar.is-scrolled {
  background: rgba(8, 12, 22, 0.22);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 0.48),
    inset 0 -1.5px 2px rgba(255, 255, 255, 0.14),
    inset 0 0 18px rgba(255, 255, 255, 0.07),
    0 22px 58px rgba(0, 0, 0, 0.48),
    0 4px 14px rgba(0, 0, 0, 0.26);
}

:root[data-theme='light'] .navbar.is-scrolled {
  background: rgba(255, 255, 255, 0.34);
  box-shadow:
    inset 0 1.5px 1px rgba(255, 255, 255, 1),
    inset 0 -1.5px 2px rgba(15, 23, 42, 0.07),
    inset 0 0 18px rgba(255, 255, 255, 0.42),
    0 18px 46px rgba(15, 23, 42, 0.16);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 9px;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: var(--btn-primary-fg);
  background: var(--btn-primary-bg);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.22);
}

.brand-domain {
  font-size: 13.5px;
  font-weight: 680;
  letter-spacing: -0.01em;
  color: #ffffff;
  text-shadow: 0 1px 10px rgba(0, 0, 0, 0.58);
}

:root[data-theme='light'] .brand-domain {
  color: #090e1a;
  text-shadow: 0 1px 8px rgba(255, 255, 255, 0.85);
}

/* Morphing Spring Liquid Pill Navigation */
.nav-links {
  position: relative;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
}

.liquid-pill-indicator {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 0;
  border-radius: 999px;
  pointer-events: none;
  opacity: 0;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.28) 0%,
    rgba(255, 255, 255, 0.12) 100%
  );
  border: 1px solid rgba(255, 255, 255, 0.34);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.55),
    inset 0 -1px 1px rgba(255, 255, 255, 0.1),
    0 4px 14px rgba(0, 0, 0, 0.22);
  transition:
    transform 0.44s cubic-bezier(0.32, 1.38, 0.52, 1),
    width 0.36s cubic-bezier(0.32, 1.38, 0.52, 1),
    opacity 0.22s ease;
  z-index: 0;
}

.liquid-pill-indicator.is-ready {
  opacity: 1;
}

:root[data-theme='light'] .liquid-pill-indicator {
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.86) 0%,
    rgba(255, 255, 255, 0.56) 100%
  );
  border-color: rgba(255, 255, 255, 0.96);
  box-shadow:
    inset 0 1.5px 0 rgba(255, 255, 255, 1),
    0 4px 12px rgba(15, 23, 42, 0.1);
}

.nav-links a {
  position: relative;
  z-index: 1;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 560;
  color: rgba(255, 255, 255, 0.88);
  text-shadow: 0 1px 10px rgba(0, 0, 0, 0.58);
  transition: color 0.2s ease, transform 0.16s ease;
}

.nav-links a:active {
  transform: scale(0.95);
}

.nav-links a.is-active {
  color: #ffffff;
  font-weight: 650;
}

:root[data-theme='light'] .nav-links a {
  color: rgba(15, 23, 42, 0.78);
  text-shadow: 0 1px 8px rgba(255, 255, 255, 0.85);
}

:root[data-theme='light'] .nav-links a.is-active {
  color: #090e1a;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

/* Water-drop Liquid Icon Buttons */
.icon-btn,
.menu-toggle {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.2) 0%,
    rgba(255, 255, 255, 0.05) 100%
  );
  color: #ffffff;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.45),
    inset 0 -1px 1px rgba(255, 255, 255, 0.08),
    0 4px 12px rgba(0, 0, 0, 0.22);
  filter: drop-shadow(0 1px 6px rgba(0, 0, 0, 0.35));
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    transform 0.24s cubic-bezier(0.32, 1.38, 0.52, 1),
    border-color 0.2s ease,
    background 0.2s ease;
}

.icon-btn:hover,
.menu-toggle:hover {
  transform: translateY(-1px) scale(1.04);
  border-color: rgba(255, 255, 255, 0.5);
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.3) 0%,
    rgba(125, 211, 252, 0.14) 100%
  );
}

.icon-btn:active,
.menu-toggle:active {
  transform: scale(0.92);
}

:root[data-theme='light'] .icon-btn,
:root[data-theme='light'] .menu-toggle {
  border-color: rgba(255, 255, 255, 0.85);
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.86) 0%,
    rgba(255, 255, 255, 0.46) 100%
  );
  color: #090e1a;
  box-shadow:
    inset 0 1.5px 0 rgba(255, 255, 255, 1),
    0 3px 10px rgba(15, 23, 42, 0.1);
  filter: none;
}

:root[data-theme='light'] .icon-btn:hover,
:root[data-theme='light'] .menu-toggle:hover {
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.98) 0%,
    rgba(224, 242, 254, 0.72) 100%
  );
}

.icon-btn.is-active-3d {
  border-color: rgba(125, 211, 252, 0.65);
  color: #7dd3fc;
}

:root[data-theme='light'] .icon-btn.is-active-3d {
  border-color: rgba(2, 132, 199, 0.45);
  color: #0284c7;
}

.nav-glyph {
  font-size: 13px;
  line-height: 1;
}

.nav-svg {
  width: 15px;
  height: 15px;
}

.interview-pill {
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 650;
  color: var(--btn-primary-fg);
  background: var(--btn-primary-bg);
  white-space: nowrap;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.22);
  transition: opacity 0.2s ease, transform 0.2s cubic-bezier(0.32, 1.38, 0.52, 1);
}

.interview-pill:hover {
  opacity: 0.94;
  transform: translateY(-1px) scale(1.02);
}

.interview-pill:active {
  transform: scale(0.94);
}

.menu-toggle {
  display: none;
}

.mobile-drawer {
  pointer-events: auto;
  margin-top: 8px;
  padding: 12px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.24);
  -webkit-backdrop-filter: blur(22px) saturate(210%);
  backdrop-filter: blur(22px) saturate(210%);
  box-shadow:
    inset 0 1.5px 0 rgba(255, 255, 255, 0.42),
    inset 0 -1px 0 rgba(255, 255, 255, 0.1),
    0 22px 54px rgba(0, 0, 0, 0.48);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

:root[data-theme='light'] .mobile-drawer {
  background: rgba(255, 255, 255, 0.52);
  border-color: rgba(255, 255, 255, 0.85);
  box-shadow:
    inset 0 1.5px 0 rgba(255, 255, 255, 1),
    0 20px 48px rgba(15, 23, 42, 0.14);
}

.mobile-drawer a {
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 560;
  color: rgba(255, 255, 255, 0.88);
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.45);
}

:root[data-theme='light'] .mobile-drawer a {
  color: rgba(15, 23, 42, 0.84);
  text-shadow: none;
}

.mobile-drawer a.is-active,
.mobile-drawer a:hover {
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.16);
}

.mobile-drawer .mobile-interview-link {
  margin-top: 4px;
  color: var(--accent-ice);
  border: 1px solid rgba(56, 189, 248, 0.35);
  text-align: center;
}

@media (max-width: 820px) {
  .nav-links,
  .interview-pill {
    display: none;
  }
  .menu-toggle {
    display: inline-flex;
  }
}

@media (max-width: 440px) {
  .brand-domain {
    font-size: 13px;
  }
}
</style>
