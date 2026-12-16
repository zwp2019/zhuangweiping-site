<template>
  <header class="navbar-wrap">
    <nav class="navbar container" :class="{ 'is-scrolled': scrolled }" aria-label="主导航">
      <a href="#top" class="brand" @click.prevent="$emit('navigate', 'top')">
        <span class="brand-mark">{{ profile.monogram }}</span>
        <span class="brand-domain">{{ profile.domain }}</span>
      </a>

      <div class="nav-links">
        <a href="#top" :class="{ 'is-active': activeSection === 'top' }" @click.prevent="$emit('navigate', 'top')">概览</a>
        <a href="#services" :class="{ 'is-active': activeSection === 'services' }" @click.prevent="$emit('navigate', 'services')">接单服务</a>
        <a href="#lab" :class="{ 'is-active': activeSection === 'lab' }" @click.prevent="$emit('navigate', 'lab')">精选作品</a>
        <a href="#blog" :class="{ 'is-active': activeSection === 'blog' }" @click.prevent="$emit('navigate', 'blog')">技术博客</a>
        <a href="#contact" :class="{ 'is-active': activeSection === 'contact' }" @click.prevent="$emit('navigate', 'contact')">联系合作</a>
      </div>

      <div class="nav-actions">
        <button
          type="button"
          class="nav-icon-btn"
          :class="{ 'is-on': soundEnabled }"
          :aria-pressed="soundEnabled"
          :aria-label="soundEnabled ? '关闭交互音效' : '开启交互音效'"
          @click="$emit('toggle-sound')"
        >
          <span class="btn-glyph" aria-hidden="true">{{ soundEnabled ? '🔊' : '🔇' }}</span>
          <span class="theme-label">{{ soundEnabled ? '音效开' : '音效' }}</span>
        </button>

        <button
          type="button"
          class="nav-icon-btn"
          :class="{ 'is-on': bg3dEnabled }"
          :aria-pressed="bg3dEnabled"
          :aria-label="bg3dEnabled ? '关闭 3D 背景效果' : '开启 3D 背景效果'"
          @click="$emit('toggle-bg3d')"
        >
          <span class="btn-glyph" aria-hidden="true">❖</span>
          <span class="theme-label">{{ bg3dEnabled ? '3D开' : '3D关' }}</span>
        </button>

        <button
          type="button"
          class="nav-icon-btn"
          :aria-pressed="clearScreen"
          aria-label="沉浸观赏 3D 场景"
          @click="$emit('toggle-clear')"
        >
          <span class="btn-glyph" aria-hidden="true">✦</span>
          <span class="theme-label">沉浸 3D</span>
        </button>

        <button
          type="button"
          class="theme-toggle"
          :aria-label="theme === 'dark' ? '切换浅色模式' : '切换深色模式'"
          @click="$emit('toggle-theme', $event)"
        >
          <svg v-if="theme === 'dark'" viewBox="0 0 24 24" class="theme-icon" fill="none" stroke="currentColor" stroke-width="1.8">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
          <svg v-else viewBox="0 0 24 24" class="theme-icon" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
          <span class="theme-label">{{ theme === 'dark' ? '浅色' : '深色' }}</span>
        </button>

        <a href="#contact" class="status-pill" @click.prevent="$emit('navigate', 'contact')">
          <span class="status-dot" aria-hidden="true"></span>
          <span>{{ profile.availability }}</span>
        </a>
      </div>
    </nav>
  </header>
</template>

<script setup>
defineProps({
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
  soundEnabled: {
    type: Boolean,
    default: false
  },
  bg3dEnabled: {
    type: Boolean,
    default: true
  },
  clearScreen: {
    type: Boolean,
    default: false
  }
})

defineEmits(['toggle-theme', 'toggle-sound', 'toggle-bg3d', 'toggle-clear', 'navigate'])
</script>

<style scoped>
.navbar-wrap {
  position: fixed;
  top: 14px;
  left: 0;
  right: 0;
  z-index: 30;
  pointer-events: none;
}

.navbar {
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 18px;
  border-radius: 999px;
  background: var(--nav-bg);
  border: 1px solid var(--border);
  backdrop-filter: blur(22px) saturate(140%);
  -webkit-backdrop-filter: blur(22px) saturate(140%);
  box-shadow: var(--card-shadow);
  transition: box-shadow 0.3s ease, border-color 0.3s ease, padding 0.3s ease;
}

.navbar.is-scrolled {
  border-color: var(--border-strong);
  box-shadow: 0 20px 56px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #ffffff;
  background: linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%);
  box-shadow: 0 4px 14px rgba(14, 165, 233, 0.28);
}

.brand-domain {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--text-primary);
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 24px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
}

.nav-links a {
  position: relative;
  padding: 4px 0;
  transition: color 0.2s ease;
}

.nav-links a::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: -2px;
  height: 2px;
  border-radius: 999px;
  background: var(--accent-ice);
  transform: scaleX(0);
  transform-origin: center;
  transition: transform 0.25s var(--ease-out-expo);
}

.nav-links a:hover,
.nav-links a.is-active {
  color: var(--text-primary);
}

.nav-links a.is-active::after {
  transform: scaleX(1);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.theme-toggle,
.nav-icon-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-primary);
  background: var(--surface-subtle);
  border: 1px solid var(--border);
  transition: border-color 0.2s ease, background-color 0.2s ease, transform 0.2s ease;
}

.theme-toggle:hover,
.nav-icon-btn:hover {
  border-color: var(--accent-ice);
  transform: translateY(-1px);
}

.nav-icon-btn.is-on {
  border-color: rgba(125, 211, 252, 0.55);
  color: var(--accent-ice);
}

.btn-glyph {
  font-size: 12px;
  line-height: 1;
}

.theme-icon {
  width: 14px;
  height: 14px;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 12px;
  color: var(--text-secondary);
  background: var(--surface-subtle);
  border: 1px solid var(--border);
  transition: border-color 0.2s ease;
}

.status-pill:hover {
  border-color: var(--border-strong);
}

.status-dot {
  position: relative;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent-green);
  box-shadow: 0 0 10px var(--accent-green);
}

.status-dot::after {
  content: "";
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  border: 1.5px solid var(--accent-green);
  opacity: 0;
  animation: statusPulse 2.4s ease-out infinite;
}

@keyframes statusPulse {
  0% {
    transform: scale(0.75);
    opacity: 0.8;
  }
  100% {
    transform: scale(2.1);
    opacity: 0;
  }
}

@media (max-width: 860px) {
  .nav-links,
  .status-pill {
    display: none;
  }
}

@media (max-width: 560px) {
  .theme-label {
    display: none;
  }
}
</style>
