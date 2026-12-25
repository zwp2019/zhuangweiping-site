<template>
  <header class="navbar-wrap">
    <nav class="navbar container" :class="{ 'is-scrolled': scrolled }" aria-label="主导航">
      <a href="#top" class="brand" @click.prevent="go('top')">
        <span class="brand-mark">{{ profile.monogram }}</span>
        <span class="brand-domain">{{ profile.domain }}</span>
      </a>

      <div class="nav-links">
        <a
          v-for="item in navItems"
          :key="item.id"
          :href="`#${item.id}`"
          :class="{ 'is-active': activeSection === item.id }"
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

    <!-- Mobile Dropdown Menu -->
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
import { ref } from 'vue'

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
  bg3dEnabled: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['toggle-theme', 'toggle-bg3d', 'navigate', 'open-interview'])

const menuOpen = ref(false)

const navItems = [
  { id: 'works', label: '产出集' },
  { id: 'playground', label: '互动实验室' },
  { id: 'blog', label: '技术笔记' },
  { id: 'about', label: '关于与联系' }
]

function go(sectionId) {
  menuOpen.value = false
  emit('navigate', sectionId)
}

function goInterview() {
  menuOpen.value = false
  emit('open-interview')
}
</script>

<style scoped>
.navbar-wrap {
  position: fixed;
  top: 14px;
  left: 0;
  right: 0;
  z-index: 40;
  pointer-events: none;
  padding: 0 14px;
}

.navbar {
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 8px 10px 8px 14px;
  border-radius: 999px;
  background: var(--nav-bg);
  border: 1px solid var(--border);
  backdrop-filter: blur(20px) saturate(140%);
  -webkit-backdrop-filter: blur(20px) saturate(140%);
  box-shadow: var(--card-shadow);
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}

.navbar.is-scrolled {
  border-color: var(--border-strong);
  box-shadow: var(--card-shadow-hover);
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
  border-radius: 8px;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: var(--btn-primary-fg);
  background: var(--btn-primary-bg);
}

.brand-domain {
  font-size: 13.5px;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--text-primary);
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 6px;
}

.nav-links a {
  padding: 6px 13px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  transition: color 0.2s ease, background-color 0.2s ease;
}

.nav-links a:hover {
  color: var(--text-primary);
  background: var(--surface-subtle);
}

.nav-links a.is-active {
  color: var(--text-primary);
  background: var(--surface-subtle);
  font-weight: 600;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.icon-btn,
.menu-toggle {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.2s ease, background-color 0.2s ease, transform 0.2s ease;
}

.icon-btn:hover,
.menu-toggle:hover {
  border-color: var(--border-strong);
  background: var(--surface-hover);
  transform: translateY(-1px);
}

.icon-btn.is-active-3d {
  border-color: rgba(56, 189, 248, 0.5);
  color: var(--accent-ice);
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
  font-weight: 600;
  color: var(--btn-primary-fg);
  background: var(--btn-primary-bg);
  white-space: nowrap;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.interview-pill:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

.menu-toggle {
  display: none;
}

.mobile-drawer {
  pointer-events: auto;
  margin-top: 8px;
  padding: 12px;
  border-radius: 20px;
  background: var(--nav-bg);
  border: 1px solid var(--border-strong);
  backdrop-filter: blur(22px);
  -webkit-backdrop-filter: blur(22px);
  box-shadow: var(--card-shadow-hover);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.mobile-drawer a {
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 550;
  color: var(--text-secondary);
}

.mobile-drawer a.is-active,
.mobile-drawer a:hover {
  color: var(--text-primary);
  background: var(--surface-subtle);
}

.mobile-drawer .mobile-interview-link {
  margin-top: 4px;
  color: var(--accent-ice);
  border: 1px solid var(--border);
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
