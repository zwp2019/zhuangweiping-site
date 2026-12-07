<template>
  <section id="projects" class="section">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-eyebrow">Selected Works</span>
        <h2 class="section-title">精选工程与独立产品</h2>
        <p class="section-subtitle">
          从高并发物联网网关、信创国产化落地，到结合 AI 的端侧工具产品。
        </p>
      </div>

      <div class="bento-grid">
        <article
          v-for="(project, index) in projects"
          :key="project.id"
          class="glass-card project-card reveal"
          :class="{ 'is-featured': project.featured }"
          :style="{ transitionDelay: `${index * 60}ms` }"
          @pointermove="handleCardMouseMove"
          @pointerleave="handleCardMouseLeave"
        >
          <!-- Bespoke live visual artifact header per project -->
          <div class="visual-stage" aria-hidden="true">
            <!-- 1. InterviewCopilot live voiceprint HUD -->
            <div v-if="project.id === 'interview-copilot'" class="stage-copilot">
              <div class="hud-pills">
                <span class="hud-pill green">● 静音收音</span>
                <span class="hud-pill ice">⚡ 知识库 4ms</span>
              </div>
              <div class="voice-bars">
                <span v-for="n in 14" :key="n" :style="{ '--i': n }"></span>
              </div>
            </div>

            <!-- 2. Smart Fire IoT topology -->
            <div v-else-if="project.id === 'smart-fire-iot'" class="stage-topology">
              <div class="topo-node">10K 探测器</div>
              <div class="topo-wire"><span class="pulse-dot"></span></div>
              <div class="topo-node highlight">Netty</div>
              <div class="topo-wire"><span class="pulse-dot delay"></span></div>
              <div class="topo-node">MQ / Redis</div>
            </div>

            <!-- 3. Xinchuang DB migration pipeline -->
            <div v-else-if="project.id === 'xinchuang-migration'" class="stage-migration">
              <div class="db-badge">MySQL 8.0</div>
              <div class="sync-track">
                <span class="sync-beam"></span>
                <span class="sync-label">openEuler · 100% 一致性</span>
              </div>
              <div class="db-badge accent">openGauss</div>
            </div>

            <!-- 4. AI Inspection SSE terminal -->
            <div v-else class="stage-sse">
              <div class="sse-head">
                <span>SSE Stream · TTFT 380ms</span>
              </div>
              <div class="sse-line">
                <code>data: {"summary":"排查闭环建议已生成…"}</code><span class="cursor"></span>
              </div>
            </div>
          </div>

          <div class="project-top">
            <span class="project-category">{{ project.category }}</span>
            <span class="project-metric">{{ project.metric }}</span>
          </div>

          <h3 class="project-title">{{ project.title }}</h3>
          <p class="project-summary">{{ project.summary }}</p>

          <div class="project-footer">
            <div class="project-stack">
              <span v-for="tech in project.stack" :key="tech" class="pill-tag">
                {{ tech }}
              </span>
            </div>
            <a :href="project.href" class="project-link">
              {{ project.linkLabel }} <span>↗</span>
            </a>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
defineProps({
  projects: {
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

  // Subtle 3D perspective micro-tilt
  const rx = ((y / rect.height) - 0.5) * -4.5
  const ry = ((x / rect.width) - 0.5) * 4.5
  card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`
}

function handleCardMouseLeave(e) {
  e.currentTarget.style.transform = ''
}
</script>

<style scoped>
.bento-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 18px;
}

.project-card {
  grid-column: span 5;
  display: flex;
  flex-direction: column;
  padding: 26px;
  min-height: 330px;
}

.project-card.is-featured {
  grid-column: span 7;
}

/* Bespoke animated artifact stage */
.visual-stage {
  height: 82px;
  margin-bottom: 18px;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  overflow: hidden;
}

/* 1. Copilot stage */
.stage-copilot {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.hud-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.hud-pill {
  font-size: 11px;
  font-weight: 600;
  padding: 4px 9px;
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
  gap: 3px;
  height: 32px;
}

.voice-bars span {
  width: 3px;
  height: 10px;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--accent-ice), var(--accent-pearl));
  animation: eqBar 1.2s ease-in-out infinite;
  animation-delay: calc(var(--i) * 0.08s);
}

@keyframes eqBar {
  0%, 100% { height: 7px; opacity: 0.5; }
  50% { height: 28px; opacity: 1; }
}

/* 2. IoT Topology stage */
.stage-topology {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 6px;
}

.topo-node {
  padding: 5px 9px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-secondary);
  background: var(--surface);
  border: 1px solid var(--border);
  white-space: nowrap;
}

.topo-node.highlight {
  color: var(--accent-ice);
  border-color: rgba(125, 211, 252, 0.4);
}

.topo-wire {
  flex: 1;
  height: 2px;
  background: var(--border-strong);
  position: relative;
  overflow: hidden;
  border-radius: 2px;
}

.pulse-dot {
  position: absolute;
  top: -2px;
  width: 14px;
  height: 6px;
  border-radius: 999px;
  background: var(--accent-ice);
  box-shadow: 0 0 10px var(--accent-ice);
  animation: wireFlow 1.8s linear infinite;
}

.pulse-dot.delay {
  animation-delay: 0.9s;
}

@keyframes wireFlow {
  0% { left: -16px; }
  100% { left: 100%; }
}

/* 3. Migration stage */
.stage-migration {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
}

.db-badge {
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 650;
  color: var(--text-primary);
  background: var(--surface);
  border: 1px solid var(--border);
  white-space: nowrap;
}

.db-badge.accent {
  color: var(--accent-pearl);
  border-color: rgba(196, 181, 253, 0.45);
}

.sync-track {
  flex: 1;
  position: relative;
  text-align: center;
  padding-bottom: 10px;
  border-bottom: 1px dashed var(--border-strong);
}

.sync-label {
  font-size: 10.5px;
  color: var(--text-muted);
}

.sync-beam {
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 28px;
  height: 3px;
  border-radius: 999px;
  background: var(--accent-pearl);
  animation: wireFlow 2.2s ease-in-out infinite;
}

/* 4. SSE Terminal stage */
.stage-sse {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.sse-head {
  font-size: 10.5px;
  color: var(--accent-ice);
}

.sse-line {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  color: var(--text-secondary);
  overflow: hidden;
  white-space: nowrap;
}

.cursor {
  display: inline-block;
  width: 7px;
  height: 13px;
  background: var(--accent-ice);
  animation: blink 1s step-end infinite;
}

@keyframes blink {
  50% { opacity: 0; }
}

.project-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.project-category {
  font-size: 12px;
  font-weight: 650;
  color: var(--accent-ice);
  letter-spacing: 0.03em;
}

.project-metric {
  font-size: 12px;
  color: var(--text-secondary);
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.project-title {
  margin: 0 0 10px;
  font-size: 21px;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.project-summary {
  margin: 0 0 22px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-secondary);
}

.project-footer {
  display: flex;
  flex-wrap: nowrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid var(--border);
}

.project-stack {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.project-link {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  transition: color 0.2s ease;
}

.project-link:hover {
  color: var(--accent-ice);
}

@media (max-width: 900px) {
  .project-card,
  .project-card.is-featured {
    grid-column: span 12;
  }
}
</style>
