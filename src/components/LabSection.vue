<template>
  <section id="lab" class="section">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-eyebrow">Lab &amp; Experiments</span>
        <h2 class="section-title">正在折腾的小东西</h2>
        <p class="section-subtitle">
          不端着也不画大饼——记录自己边学边做的小工具，和过去 7 年实打实做过的工程经历。
        </p>
      </div>

      <!-- 3-column lightweight Lab grid -->
      <div class="lab-grid">
        <article
          v-for="(item, index) in labItems"
          :key="item.id"
          class="glass-card lab-card tilt-3d reveal"
          :class="{ 'is-backlog': item.id === 'idea-backlog' }"
          :style="{ transitionDelay: `${index * 60}ms` }"
          @pointermove="labTilt.onPointerMove"
          @pointerleave="labTilt.onPointerLeave"
        >
          <!-- Mini visual preview per experiment -->
          <div v-if="item.id === 'aquapocket-widget'" class="lab-stage" aria-hidden="true">
            <div class="stage-copilot">
              <span class="hud-pill green">● WidgetKit 同步</span>
              <span class="hud-pill ice">✦ 60fps 原生</span>
            </div>
            <div class="voice-bars">
              <span v-for="n in 8" :key="n" :style="{ '--i': n }"></span>
            </div>
          </div>

          <div v-else-if="item.id === 'clipboard-manager-mac'" class="lab-stage" aria-hidden="true">
            <div class="stage-copilot">
              <span class="hud-pill ice">⌘⇧V 底部画板</span>
              <span class="hud-pill green">✦ Vision OCR</span>
            </div>
            <div class="clipboard-chips">
              <span class="chip-dot" style="--chip: #f43f5e" title="Image"></span>
              <span class="chip-dot" style="--chip: #6366f1" title="Color"></span>
              <span class="chip-dot" style="--chip: #a855f7" title="Code"></span>
              <span class="chip-dot" style="--chip: #38bdf8" title="Link"></span>
            </div>
          </div>

          <div v-else-if="item.id === 'ai-mock-interviewer'" class="lab-stage" aria-hidden="true">
            <div class="stage-copilot">
              <span class="hud-pill green">● AVAudioEngine 语音转写</span>
              <span class="hud-pill ice">✦ DeepSeek 追问</span>
            </div>
            <div class="voice-bars">
              <span v-for="n in 8" :key="n" :style="{ '--i': n }"></span>
            </div>
          </div>

          <div v-else-if="item.id === 'clipboard-manager-win'" class="lab-stage" aria-hidden="true">
            <div class="stage-copilot">
              <span class="hud-pill ice">Ctrl+Shift+V · WinUI 3</span>
              <span class="hud-pill green">✦ FTS5 + 本地 OCR</span>
            </div>
            <div class="clipboard-chips">
              <span class="chip-dot" style="--chip: #38bdf8" title="Text"></span>
              <span class="chip-dot" style="--chip: #34d399" title="File"></span>
              <span class="chip-dot" style="--chip: #a855f7" title="Code"></span>
              <span class="chip-dot" style="--chip: #f59e0b" title="Image"></span>
            </div>
          </div>

          <div v-else-if="item.id === 'corp-demo-site'" class="lab-stage" aria-hidden="true">
            <div class="stage-garden">
              <span class="orb-dot"></span>
              <span>SOLAERA DTC · 4 币种 · DDP</span>
            </div>
          </div>

          <div v-else-if="item.id === 'mobile-utilities'" class="lab-stage" aria-hidden="true">
            <div class="stage-copilot">
              <span class="hud-pill ice">● SpriteKit · Swift</span>
              <span class="hud-pill green">✦ 多端模块库</span>
            </div>
          </div>

          <div v-else-if="item.id === 'digital-garden'" class="lab-stage" aria-hidden="true">
            <div class="stage-garden">
              <span class="orb-dot"></span>
              <span>Three.js GLSL · Dark / Light</span>
            </div>
          </div>

          <div v-else class="lab-stage backlog-stage" aria-hidden="true">
            <span>+ 下一个小工具想法留白处</span>
          </div>

          <div class="lab-top">
            <span class="lab-tag">{{ item.tag }}</span>
            <span class="lab-status">{{ item.status }}</span>
          </div>

          <h3 class="lab-title">{{ item.title }}</h3>
          <div v-if="item.previewImage" class="lab-preview-wrap">
            <img
              :src="item.previewImage"
              :alt="item.title"
              :class="{ 'is-contain': item.previewFit === 'contain' }"
              loading="lazy"
            />
          </div>
          <p class="lab-summary">{{ item.summary }}</p>

          <div class="lab-footer">
            <div class="lab-stack">
              <span v-for="tech in item.stack" :key="tech" class="pill-tag">
                {{ tech }}
              </span>
            </div>
            <div v-if="item.links && item.links.length" class="lab-links">
              <a
                v-for="lnk in item.links"
                :key="lnk.href"
                :href="lnk.href"
                :target="lnk.internal ? undefined : '_blank'"
                :rel="lnk.internal ? undefined : 'noopener noreferrer'"
                class="lab-link"
              >
                {{ lnk.label }}
              </a>
            </div>
            <a
              v-else-if="item.href"
              :href="item.href"
              target="_blank"
              rel="noopener noreferrer"
              class="lab-link"
            >
              {{ item.linkLabel || '访问 ↗' }}
            </a>
          </div>
        </article>
      </div>

      <!-- Grounded 7-year engineering facts card -->
      <div class="glass-card work-card reveal" @pointermove="handleCardMouseMove">
        <div class="work-header">
          <span class="section-eyebrow">Engineering Track</span>
          <h3 class="work-title">过去 7 年在公司实际做过的事</h3>
        </div>

        <div class="work-rows">
          <div v-for="row in workHighlights" :key="row.area" class="work-row">
            <span class="work-area">{{ row.area }}</span>
            <p class="work-text">{{ row.text }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { createTilt3D } from '../composables/useTilt3D.js'

const labTilt = createTilt3D({ maxTilt: 7, perspective: 900, scale: 1.015, lift: 4 })

defineProps({
  labItems: {
    type: Array,
    required: true
  },
  workHighlights: {
    type: Array,
    required: true
  }
})

function handleCardMouseMove(e) {
  const card = e.currentTarget
  const rect = card.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  card.style.setProperty('--mouse-x', `${x}px`)
  card.style.setProperty('--mouse-y', `${y}px`)
}
</script>

<style scoped>
.lab-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 20px;
}

.lab-card {
  display: flex;
  flex-direction: column;
  padding: 24px;
  min-height: 295px;
}

.lab-card.is-backlog {
  border-style: dashed;
}

.lab-stage {
  height: 62px;
  margin-bottom: 16px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  transform: translateZ(18px);
}

.stage-copilot {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.hud-pill {
  font-size: 10.5px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 999px;
}

.hud-pill.green {
  color: var(--accent-green);
  background: rgba(52, 211, 153, 0.14);
}

.hud-pill.ice {
  color: var(--accent-ice);
  background: rgba(125, 211, 252, 0.14);
}

.voice-bars {
  display: flex;
  align-items: center;
  gap: 2.5px;
  height: 24px;
}

.voice-bars span {
  width: 2.5px;
  height: 8px;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--accent-ice), var(--accent-pearl));
  animation: eqBar 1.2s ease-in-out infinite;
  animation-delay: calc(var(--i) * 0.09s);
}

.clipboard-chips {
  display: flex;
  align-items: center;
  gap: 6px;
}

.chip-dot {
  width: 12px;
  height: 16px;
  border-radius: 4px;
  background: var(--chip, var(--accent-ice));
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.24);
}

@keyframes eqBar {
  0%, 100% { height: 6px; opacity: 0.5; }
  50% { height: 22px; opacity: 1; }
}

.stage-garden {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
}

.orb-dot {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 30%, #ffffff, var(--accent-ice) 55%, var(--accent-pearl));
  box-shadow: 0 0 12px rgba(125, 211, 252, 0.4);
}

.backlog-stage {
  justify-content: center;
  border-style: dashed;
  font-size: 12px;
  color: var(--text-muted);
}

.lab-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.lab-tag {
  font-size: 12px;
  font-weight: 650;
  color: var(--accent-ice);
}

.lab-status {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-secondary);
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.lab-title {
  margin: 0 0 10px;
  font-size: 18px;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.lab-preview-wrap {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--border);
  background: radial-gradient(circle at 50% 45%, rgba(125, 211, 252, 0.12), var(--bg-elevated) 78%);
  margin-bottom: 12px;
}

.lab-preview-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
  transition: scale 0.45s var(--ease-out-expo);
}

.lab-preview-wrap img.is-contain {
  object-fit: contain;
  padding: 10px;
}

.lab-card:hover .lab-preview-wrap img {
  scale: 1.02;
}

.lab-summary {
  margin: 0 0 20px;
  font-size: 13.5px;
  line-height: 1.68;
  color: var(--text-secondary);
}

.lab-footer {
  margin-top: auto;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}

.lab-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.lab-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px 12px;
}

.lab-link {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--accent-ice);
  white-space: nowrap;
}

/* Grounded 7-year work highlights */
.work-card {
  padding: 26px 28px;
}

.work-header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 18px;
}

.work-title {
  margin: 0;
  font-size: 18px;
  font-weight: 640;
  color: var(--text-primary);
}

.work-rows {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.work-row {
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.work-area {
  display: inline-block;
  margin-bottom: 6px;
  font-size: 12px;
  font-weight: 650;
  color: var(--accent-ice);
}

.work-text {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

@media (max-width: 960px) {
  .lab-grid,
  .work-rows {
    grid-template-columns: 1fr;
  }
}
</style>
