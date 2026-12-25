<template>
  <div
    class="carousel-3d"
    tabindex="0"
    aria-label="3D 全息空间作品展廊"
    @keydown.left.prevent="step(-1)"
    @keydown.right.prevent="step(1)"
    @pointerdown="onSwipeStart"
    @pointerup="onSwipeEnd"
  >
    <!-- Dynamic ambient halo synced to centered work's signature color -->
    <div
      class="carousel-ambient-halo"
      :style="{
        background: `radial-gradient(ellipse at center, ${activeWork?.accentGlow || 'rgba(56,189,248,0.28)'} 0%, transparent 68%)`
      }"
      aria-hidden="true"
    ></div>

    <div class="carousel-stage">
      <article
        v-for="(work, idx) in works"
        :key="work.id"
        class="carousel-card"
        :class="{ 'is-active conic-beam-card': idx === activeIdx }"
        :style="[
          getCardStyle(idx),
          {
            '--work-accent': work.accentColor || '#38bdf8',
            '--work-glow': work.accentGlow || 'rgba(56, 189, 248, 0.28)'
          }
        ]"
        @click="onCardClick(idx, work)"
      >
        <WorkMediaFrame :work="work" :eager="Math.abs(getOffset(idx)) <= 1" />

        <div class="cc-info">
          <div class="cc-meta">
            <span v-for="p in work.platforms" :key="p" class="platform-pill">{{ p }}</span>
            <span v-if="work.isOpenSource" class="os-badge">开源 · {{ work.license }}</span>
          </div>
          <h3 class="cc-title">{{ work.title }}</h3>
          <p class="cc-tagline">{{ work.tagline }}</p>

          <div v-if="idx === activeIdx" class="cc-actions" @click.stop>
            <button
              type="button"
              class="btn-primary cc-btn"
              @click="$emit('open-work', work.id)"
            >
              进入作品详情 →
            </button>
            <a
              v-if="work.links[0]"
              :href="work.links[0].href"
              :download="work.links[0].download || undefined"
              :target="work.links[0].internal || work.links[0].download ? undefined : '_blank'"
              :rel="work.links[0].internal || work.links[0].download ? undefined : 'noopener noreferrer'"
              class="btn-glass cc-btn"
              @click="onLinkClick($event, work.links[0])"
            >
              {{ work.links[0].label }}
            </a>
          </div>
        </div>
      </article>
    </div>

    <!-- Subtle floor glow reflection synced to active work -->
    <div
      class="carousel-floor-glow"
      :style="{
        background: `radial-gradient(ellipse at center, ${activeWork?.accentGlow || 'rgba(56,189,248,0.28)'}, transparent 72%)`
      }"
      aria-hidden="true"
    ></div>

    <!-- Navigation Controls -->
    <div class="carousel-controls">
      <button
        type="button"
        class="ctrl-arrow"
        aria-label="上一个作品"
        @click="step(-1)"
      >
        ←
      </button>

      <div class="ctrl-dots" role="tablist" aria-label="展廊索引">
        <button
          v-for="(w, i) in works"
          :key="w.id"
          type="button"
          role="tab"
          :aria-selected="i === activeIdx"
          :aria-label="w.title"
          class="ctrl-dot"
          :class="{ active: i === activeIdx }"
          :style="i === activeIdx ? { background: w.accentColor || 'var(--accent-ice)', boxShadow: `0 0 12px ${w.accentGlow || 'rgba(56, 189, 248, 0.65)'}` } : undefined"
          @click="activeIdx = i"
        ></button>
      </div>

      <button
        type="button"
        class="ctrl-arrow"
        aria-label="下一个作品"
        @click="step(1)"
      >
        →
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import WorkMediaFrame from './WorkMediaFrame.vue'

const props = defineProps({
  works: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['open-work', 'navigate-link'])

const activeIdx = ref(0)
let swipeStartX = null

const activeWork = computed(() => props.works[activeIdx.value] || props.works[0])

watch(
  () => props.works.length,
  () => {
    activeIdx.value = 0
  }
)

function getOffset(idx) {
  const n = props.works.length
  if (!n) return 0
  let diff = idx - activeIdx.value
  if (diff > n / 2) diff -= n
  if (diff < -n / 2) diff += n
  return diff
}

function getCardStyle(idx) {
  const offset = getOffset(idx)
  const abs = Math.abs(offset)
  if (abs > 2) {
    return {
      opacity: 0,
      pointerEvents: 'none',
      transform: `translate3d(${offset > 0 ? 110 : -110}%, 0, -480px) scale(0.68)`,
      zIndex: 1
    }
  }
  const tx = offset * 62
  const tz = -abs * 185
  const ry = -offset * 28
  const scale = Math.max(0.76, 1 - abs * 0.14)
  const opacity = abs === 0 ? 1 : abs === 1 ? 0.68 : 0.34
  return {
    opacity,
    transform: `translate3d(${tx}%, 0, ${tz}px) rotateY(${ry}deg) scale(${scale})`,
    zIndex: 20 - abs * 5
  }
}

function step(delta) {
  const n = props.works.length
  if (!n) return
  activeIdx.value = (activeIdx.value + delta + n) % n
}

function onCardClick(idx, work) {
  if (idx === activeIdx.value) {
    emit('open-work', work.id)
  } else {
    activeIdx.value = idx
  }
}

function onLinkClick(e, lnk) {
  if (lnk.internal) {
    e.preventDefault()
    emit('navigate-link', lnk)
  }
}

function onSwipeStart(e) {
  swipeStartX = e.clientX
}

function onSwipeEnd(e) {
  if (swipeStartX === null) return
  const dx = e.clientX - swipeStartX
  swipeStartX = null
  if (Math.abs(dx) > 52) {
    step(dx < 0 ? 1 : -1)
  }
}
</script>

<style scoped>
.carousel-3d {
  position: relative;
  padding: 20px 0 8px;
  outline: none;
  overflow: hidden;
}

.carousel-ambient-halo {
  position: absolute;
  left: 50%;
  top: 46%;
  transform: translate(-50%, -50%);
  width: min(860px, 95vw);
  height: 440px;
  filter: blur(52px);
  pointer-events: none;
  transition: background 0.65s ease;
  z-index: 0;
}

.carousel-stage {
  position: relative;
  z-index: 2;
  height: clamp(410px, 46vw, 520px);
  display: flex;
  align-items: center;
  justify-content: center;
  perspective: 1400px;
  transform-style: preserve-3d;
}

.carousel-card {
  position: absolute;
  width: min(640px, 84vw);
  padding: 16px;
  border-radius: 22px;
  background: var(--surface-strong);
  border: 1px solid var(--border);
  box-shadow: var(--card-shadow);
  backdrop-filter: blur(20px);
  cursor: pointer;
  transition:
    transform 0.58s var(--ease-out-expo),
    opacity 0.45s ease,
    border-color 0.25s ease,
    box-shadow 0.35s ease;
}

.carousel-card.is-active {
  border-color: var(--work-accent, var(--border-strong));
  box-shadow:
    0 34px 86px rgba(0, 0, 0, 0.55),
    0 0 48px var(--work-glow, rgba(56, 189, 248, 0.2));
}

.cc-info {
  padding: 14px 4px 2px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.cc-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.platform-pill {
  font-size: 11px;
  font-weight: 650;
  color: var(--accent-ice);
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.12);
  border: 1px solid rgba(56, 189, 248, 0.24);
}

.cc-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.cc-tagline {
  margin: 0;
  font-size: 13.5px;
  color: var(--text-secondary);
}

.cc-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.cc-btn {
  padding: 8px 16px;
  font-size: 12.5px;
}

.carousel-floor-glow {
  width: 68%;
  height: 22px;
  margin: -6px auto 12px;
  border-radius: 50%;
  background: radial-gradient(ellipse at center, rgba(56, 189, 248, 0.26), transparent 72%);
  filter: blur(10px);
  pointer-events: none;
}

.carousel-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.ctrl-arrow {
  width: 40px;
  height: 40px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--surface);
  color: var(--text-primary);
  font-size: 16px;
  font-weight: 700;
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.ctrl-arrow:hover {
  transform: scale(1.06);
  border-color: var(--accent-ice);
}

.ctrl-dots {
  display: flex;
  align-items: center;
  gap: 7px;
}

.ctrl-dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border-radius: 999px;
  border: none;
  background: var(--border-strong);
  transition: all 0.25s ease;
}

.ctrl-dot.active {
  width: 24px;
  background: var(--accent-ice);
  box-shadow: 0 0 12px rgba(56, 189, 248, 0.65);
}

@media (max-width: 640px) {
  .carousel-stage {
    height: 390px;
  }
  .cc-title {
    font-size: 17px;
  }
}
</style>
