<template>
  <section id="top" class="hero section">
    <div class="container hero-layout">
      <div class="hero-copy" data-parallax="-0.08">
        <div class="hero-badge">
          <span class="badge-glow"></span>
          <span>{{ profile.name }} · {{ profile.role }}</span>
        </div>

        <h1 class="hero-title">
          <span>{{ profile.headlineTop }}</span>
          <br />
          <span class="hero-title-shimmer">{{ profile.headlineBottom }}</span>
        </h1>

        <p class="hero-bio">{{ profile.bio }}</p>

        <div class="hero-actions">
          <a href="#services" class="btn-primary">
            <span>接单服务与案例</span>
            <span aria-hidden="true">→</span>
          </a>
          <a href="#blog" class="btn-glass">
            <span>阅读技术博客</span>
          </a>
        </div>

        <div class="hero-stats">
          <div v-for="stat in profile.stats" :key="stat.label" class="stat-item">
            <div class="stat-value">{{ stat.value }}</div>
            <div class="stat-label">{{ stat.label }}</div>
          </div>
        </div>
      </div>

      <div class="hero-orb-panel" data-parallax="-0.18">
        <div class="shader-dock">
          <div class="shader-dock-label">3D 流体材质 · 鼠标拖拽视角 / 点击页面激起波纹</div>
          <div class="shader-pills" role="group" aria-label="切换 3D 流体球体材质">
            <button
              v-for="mode in shaderModes"
              :key="mode.id"
              type="button"
              class="shader-pill"
              :class="{ active: materialMode === mode.id }"
              @click="$emit('update:materialMode', mode.id)"
            >
              <span class="shader-swatch" :style="{ background: mode.swatch }"></span>
              <span>{{ mode.label }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Sleek architectural marquee ribbon -->
    <div class="marquee-wrap" aria-label="核心技术栈滚动带">
      <div class="marquee-track">
        <div v-for="loop in 2" :key="loop" class="marquee-group">
          <span v-for="tech in marqueeItems" :key="`${loop}-${tech}`" class="marquee-chip">
            <span class="chip-dot"></span>
            {{ tech }}
          </span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
defineProps({
  profile: {
    type: Object,
    required: true
  },
  materialMode: {
    type: String,
    default: 'chrome'
  }
})

defineEmits(['update:materialMode'])

const shaderModes = [
  { id: 'chrome', label: '钛金水银', swatch: 'linear-gradient(135deg, #e2e8f0, #38bdf8)' },
  { id: 'prism', label: '全息棱镜', swatch: 'linear-gradient(135deg, #38bdf8, #c084fc, #fbbf24)' },
  { id: 'aurora', label: '极光液态', swatch: 'linear-gradient(135deg, #2dd4bf, #818cf8, #f59e0b)' }
]

const marqueeItems = [
  'Java 17 / Spring Boot',
  'Netty TCP 高并发网关',
  'MySQL 索引与游标调优',
  'Redis · RabbitMQ 削峰',
  'openEuler · openGauss 信创',
  'Vue 3 · TypeScript',
  'Three.js GLSL 着色器',
  'DeepSeek AI · SSE 流式',
  'SwiftUI · Accelerate vDSP'
]
</script>

<style scoped>
.hero {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-top: 120px;
  padding-bottom: 24px;
  gap: 44px;
}

.hero-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.38fr) minmax(0, 0.62fr);
  align-items: end;
  gap: 28px;
  margin-top: auto;
  margin-bottom: auto;
}

.hero-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 22px;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
  background: var(--surface);
  border: 1px solid var(--border);
  backdrop-filter: blur(14px);
}

.badge-glow {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent-ice);
  box-shadow: 0 0 12px var(--accent-ice);
}

.hero-title {
  margin: 0;
  font-size: clamp(32px, 4.3vw, 56px);
  font-weight: 720;
  letter-spacing: -0.038em;
  line-height: 1.14;
  color: var(--text-primary);
}

.hero-title-shimmer {
  background: var(--hero-shimmer);
  background-size: 220% 220%;
  animation: shimmerFlow 8s ease infinite;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-bio {
  margin: 0;
  max-width: 560px;
  font-size: 16px;
  line-height: 1.75;
  color: var(--text-secondary);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 4px;
}

.hero-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
  width: 100%;
  max-width: 560px;
  padding-top: 24px;
  margin-top: 8px;
  border-top: 1px solid var(--border);
}

.stat-value {
  font-size: 24px;
  font-weight: 680;
  letter-spacing: -0.025em;
  color: var(--text-primary);
}

.stat-label {
  margin-top: 2px;
  font-size: 12px;
  color: var(--text-muted);
}

.hero-orb-panel {
  display: flex;
  justify-content: flex-end;
  align-items: flex-end;
  min-height: 360px;
}

.shader-dock {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 18px;
  background: var(--surface);
  border: 1px solid var(--border);
  backdrop-filter: blur(18px);
  box-shadow: var(--card-shadow);
}

.shader-dock-label {
  font-size: 11px;
  color: var(--text-muted);
  letter-spacing: 0.02em;
}

.shader-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.shader-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
  background: var(--surface-subtle);
  border: 1px solid transparent;
  transition: all 0.25s ease;
}

.shader-pill:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.shader-pill.active {
  color: var(--text-primary);
  background: var(--surface-strong);
  border-color: var(--accent-ice);
  box-shadow: 0 0 18px rgba(125, 211, 252, 0.18);
}

.shader-swatch {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

/* Marquee */
.marquee-wrap {
  width: 100%;
  overflow: hidden;
  padding: 14px 0;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  mask-image: linear-gradient(to right, transparent, #000 10%, #000 90%, transparent);
  -webkit-mask-image: linear-gradient(to right, transparent, #000 10%, #000 90%, transparent);
}

.marquee-track {
  display: flex;
  width: max-content;
  animation: marqueeScroll 32s linear infinite;
}

.marquee-track:hover {
  animation-play-state: paused;
}

.marquee-group {
  display: flex;
  align-items: center;
  gap: 28px;
  padding-right: 28px;
}

.marquee-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  white-space: nowrap;
}

.chip-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent-ice);
  opacity: 0.7;
}

@keyframes marqueeScroll {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

@media (max-width: 860px) {
  .hero {
    min-height: auto;
    padding-top: 104px;
  }
  .hero-layout {
    grid-template-columns: 1fr;
  }
  .hero-orb-panel {
    min-height: auto;
    justify-content: flex-start;
  }
  .shader-dock {
    align-items: flex-start;
  }
  .hero-stats {
    grid-template-columns: 1fr;
    gap: 14px;
  }
}
</style>
