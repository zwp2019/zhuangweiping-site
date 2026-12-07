<template>
  <header class="navbar-wrap">
    <nav class="navbar container" aria-label="主导航">
      <a href="#top" class="brand" @click.prevent="$emit('navigate', 'top')">
        <span class="brand-mark">{{ profile.monogram }}</span>
        <span class="brand-domain">{{ profile.domain }}</span>
      </a>

      <div class="nav-links">
        <a href="#top" @click.prevent="$emit('navigate', 'top')">概览</a>
        <a href="#services" @click.prevent="$emit('navigate', 'services')">接单与案例</a>
        <a href="#blog" @click.prevent="$emit('navigate', 'blog')">技术博客</a>
        <a href="#lab" @click.prevent="$emit('navigate', 'lab')">工程履历</a>
        <a href="#contact" @click.prevent="$emit('navigate', 'contact')">联系合作</a>
      </div>

      <div class="nav-actions">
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
  }
})

defineEmits(['toggle-theme', 'navigate'])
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
  transition: color 0.2s ease;
}

.nav-links a:hover {
  color: var(--text-primary);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.theme-toggle {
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

.theme-toggle:hover {
  border-color: var(--accent-ice);
  transform: translateY(-1px);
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
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent-green);
  box-shadow: 0 0 10px var(--accent-green);
}

@media (max-width: 860px) {
  .nav-links,
  .status-pill {
    display: none;
  }
}
</style>
