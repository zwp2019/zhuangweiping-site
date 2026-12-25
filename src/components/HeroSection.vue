<template>
  <section id="top" class="hero">
    <div class="container hero-container">
      <!-- Monumental Centered Curation Header -->
      <div class="hero-copy">
        <div class="hero-badge hud-mono">
          <span class="badge-dot" aria-hidden="true"></span>
          <span>{{ profile.badge }}</span>
        </div>

        <h1 class="hero-title">
          <span class="hero-line-primary">{{ profile.headlineTop }}</span>
          <span class="hero-line-accent">{{ profile.headlineBottom }}</span>
        </h1>

        <p class="hero-bio">{{ profile.bio }}</p>

        <div class="hero-actions">
          <a href="#works" class="btn-primary" @click.prevent="$emit('navigate', 'works')">
            <span>浏览全部作品</span>
            <span aria-hidden="true">↓</span>
          </a>
          <button type="button" class="btn-glass" @click="$emit('open-carousel3d')">
            <span>体验 3D 展廊 ✦</span>
          </button>
          <a
            href="/interview/"
            class="hero-inline-cta"
            @click.prevent="$emit('open-interview')"
          >
            在线 AI 面试官 →
          </a>
        </div>
      </div>

      <!-- VisionOS 3D Spatial Fan of Real Software -->
      <HeroProductFan3D
        :works="works"
        @open-work="$emit('open-work', $event)"
      />

      <!-- Compact 3D Shader Material Dock -->
      <div class="shader-bar" role="group" aria-label="切换背景 3D 液态棱镜材质">
        <span class="shader-label hud-mono">3D 材质</span>
        <button
          v-for="m in modes"
          :key="m.id"
          type="button"
          class="shader-btn"
          :class="{ active: materialMode === m.id }"
          @click="$emit('update:materialMode', m.id)"
        >
          <span class="shader-swatch" :style="{ background: m.swatch }"></span>
          <span>{{ m.label }}</span>
        </button>
        <span class="shader-sep" aria-hidden="true"></span>
        <button type="button" class="shader-immersive" @click="$emit('enter-clear')">
          沉浸观赏 ✦
        </button>
      </div>

      <!-- 4-Column Frosted KPI Ribbon -->
      <div class="hero-stats" role="list" aria-label="产出集概览">
        <div v-for="stat in profile.stats" :key="stat.label" class="stat-cell" role="listitem">
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import HeroProductFan3D from './HeroProductFan3D.vue'

defineProps({
  profile: {
    type: Object,
    required: true
  },
  works: {
    type: Array,
    default: () => []
  },
  materialMode: {
    type: String,
    default: 'prism'
  }
})

defineEmits(['navigate', 'open-carousel3d', 'open-work', 'open-interview', 'update:materialMode', 'enter-clear'])

const modes = [
  { id: 'prism', label: '全息棱镜', swatch: 'linear-gradient(135deg, #38bdf8, #a78bfa, #f0abfc)' },
  { id: 'aurora', label: '极光琉璃', swatch: 'linear-gradient(135deg, #2dd4bf, #818cf8, #f472b6)' },
  { id: 'chrome', label: '液态钛金', swatch: 'linear-gradient(135deg, #f8fafc, #94a3b8, #38bdf8)' }
]
</script>

<style scoped>
.hero {
  position: relative;
  z-index: 2;
  padding: 108px 0 34px;
}

.hero-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.hero-copy {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 16px;
  max-width: 860px;
}

.hero-copy::before {
  content: "";
  position: absolute;
  inset: -24px -48px;
  border-radius: 50%;
  background: radial-gradient(ellipse at center, rgba(2, 3, 8, 0.72) 0%, rgba(2, 3, 8, 0.34) 55%, transparent 78%);
  filter: blur(22px);
  pointer-events: none;
  z-index: -1;
}

:root[data-theme='light'] .hero-copy::before {
  background: radial-gradient(ellipse at center, rgba(241, 245, 251, 0.88) 0%, rgba(241, 245, 251, 0.5) 58%, transparent 80%);
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--text-secondary);
  background: var(--surface);
  border: 1px solid var(--border);
  backdrop-filter: blur(16px);
  box-shadow: var(--card-shadow);
}

.badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent-ice);
  box-shadow: 0 0 12px var(--accent-ice);
}

.hero-title {
  margin: 0;
  font-size: clamp(40px, 6.2vw, 76px);
  font-weight: 800;
  letter-spacing: -0.045em;
  line-height: 1.08;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0 0.14em;
}

.hero-line-primary {
  background: var(--title-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 8px 30px rgba(0, 0, 0, 0.28));
}

:root[data-theme='light'] .hero-line-primary {
  filter: none;
}

.hero-line-accent {
  background: var(--hero-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-bio {
  margin: 0;
  max-width: 620px;
  font-size: 15.5px;
  line-height: 1.7;
  color: rgba(241, 245, 249, 0.9);
  text-shadow: 0 2px 16px rgba(2, 3, 8, 0.65);
}

:root[data-theme='light'] .hero-bio {
  color: #1e293b;
  text-shadow: 0 1px 10px rgba(255, 255, 255, 0.9);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 10px 14px;
  margin-top: 2px;
}

.hero-inline-cta {
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--accent-ice);
  background: rgba(56, 189, 248, 0.1);
  border: 1px solid rgba(56, 189, 248, 0.28);
  backdrop-filter: blur(12px);
  transition: transform 0.2s ease, background-color 0.2s ease;
}

.hero-inline-cta:hover {
  transform: translateY(-1px);
  background: rgba(56, 189, 248, 0.2);
}

/* Compact 3D Material Dock */
.shader-bar {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 5px 8px 5px 14px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--border);
  backdrop-filter: blur(18px);
  box-shadow: var(--card-shadow);
}

.shader-label {
  font-size: 10.5px;
  letter-spacing: 0.06em;
  color: var(--text-muted);
  margin-right: 2px;
}

.shader-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 550;
  transition: all 0.2s ease;
}

.shader-btn:hover {
  color: var(--text-primary);
}

.shader-btn.active {
  color: var(--text-primary);
  background: var(--surface-subtle);
  border-color: var(--border-strong);
}

.shader-swatch {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.shader-sep {
  width: 1px;
  height: 16px;
  background: var(--border);
  margin: 0 2px;
}

.shader-immersive {
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid rgba(56, 189, 248, 0.35);
  background: rgba(56, 189, 248, 0.12);
  color: var(--accent-ice);
  font-size: 12px;
  font-weight: 650;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.shader-immersive:hover {
  background: rgba(56, 189, 248, 0.22);
  transform: translateY(-1px);
}

.hero-stats {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-radius: var(--radius-md);
  background: var(--surface);
  border: 1px solid var(--border);
  backdrop-filter: blur(18px);
  overflow: hidden;
}

.stat-cell {
  padding: 18px 22px;
  text-align: center;
  border-right: 1px solid var(--border);
}

.stat-cell:last-child {
  border-right: none;
}

.stat-value {
  font-size: 20px;
  font-weight: 740;
  letter-spacing: -0.025em;
  color: var(--text-primary);
}

.stat-label {
  margin-top: 3px;
  font-size: 12px;
  color: var(--text-muted);
}

@media (max-width: 720px) {
  .hero {
    padding: 96px 0 24px;
  }
  .hero-badge {
    font-size: 10px;
    letter-spacing: 0.04em;
  }
  .hero-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .stat-cell:nth-child(2) {
    border-right: none;
  }
  .stat-cell:nth-child(1),
  .stat-cell:nth-child(2) {
    border-bottom: 1px solid var(--border);
  }
  .shader-bar {
    border-radius: 16px;
    padding: 8px;
  }
  .shader-label,
  .shader-sep {
    display: none;
  }
}

@media (max-width: 480px) {
  .stat-cell {
    padding: 14px 12px;
  }
  .stat-value {
    font-size: 18px;
  }
}
</style>
