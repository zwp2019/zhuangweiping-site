<template>
  <div
    class="fan-wrap"
    :class="{ 'is-dragging': isSwiping }"
    @dragstart.prevent
    @mouseenter="paused = true"
    @mouseleave="paused = false"
  >
    <!-- Ambient halo synced to active work's signature color -->
    <div
      class="fan-halo"
      :style="{
        background: `radial-gradient(ellipse at center, ${activeWork?.accentGlow || 'rgba(56,189,248,0.28)'} 0%, transparent 70%)`
      }"
      aria-hidden="true"
    ></div>

    <div
      class="fan-stage"
      @pointerdown="onSwipeStart"
      @pointermove="onSwipeMove"
      @pointerup="onSwipeEnd"
      @pointercancel="onSwipeCancel"
    >
      <article
        v-for="(item, idx) in fanWorks"
        :key="item.id"
        class="fan-card"
        :class="{ 'is-center': idx === activeIdx }"
        :style="[
          getCardStyle(idx),
          {
            '--work-accent': item.accentColor || '#38bdf8',
            '--work-glow': item.accentGlow || 'rgba(56, 189, 248, 0.28)'
          }
        ]"
        tabindex="0"
        role="button"
        :aria-label="idx === activeIdx ? `查看 ${item.title} 详情` : `切换到 ${item.title}`"
        @pointerdown="downCardIdx = idx"
        @keydown.enter.self="onCardClick(idx, item)"
      >
        <WorkMediaFrame :work="item" :eager="true" />

        <div class="fan-card-bar">
          <div class="fan-card-meta">
            <span class="fan-dot" :style="{ background: item.accentColor }"></span>
            <strong class="fan-title">{{ item.shortLabel }}</strong>
            <span class="fan-plat">{{ item.platforms[0] }}</span>
          </div>
          <span v-if="idx === activeIdx" class="fan-cta">查看详情 →</span>
        </div>
      </article>
    </div>

    <!-- Sleek Fan Controls -->
    <div class="fan-controls">
      <button type="button" class="fan-arrow" aria-label="上一个作品" @click="step(-1)">
        ←
      </button>

      <div class="fan-dots" role="tablist" aria-label="精选作品扇面">
        <button
          v-for="(w, i) in fanWorks"
          :key="`dot-${w.id}`"
          type="button"
          role="tab"
          :aria-selected="i === activeIdx"
          class="fan-dot-btn"
          :class="{ active: i === activeIdx }"
          :style="i === activeIdx ? { background: w.accentColor, boxShadow: `0 0 12px ${w.accentGlow}` } : undefined"
          @click="activeIdx = i"
        >
          <span class="sr-only">{{ w.shortLabel }}</span>
        </button>
      </div>

      <button type="button" class="fan-arrow" aria-label="下一个作品" @click="step(1)">
        →
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import WorkMediaFrame from './WorkMediaFrame.vue'

const props = defineProps({
  works: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['open-work'])

const shortLabels = {
  'ai-mock-interviewer': 'AI 模拟面试官',
  'fire-digital-twin': '智慧消防数字孪生',
  'back-to-ahut': '重返安工大 3D',
  velovpn: 'VeloVPN 双端',
  'clipboard-manager-mac': 'Clipboard macOS',
  'clipboard-manager-win': 'Clipboard Windows',
  boardzen: '弈境棋社 BoardZen',
  'aquapocket-widget': '微缸 AquaPocket',
  lastchamber: '电弧对决'
}

const fanWorks = computed(() => {
  const preferredOrder = [
    'ai-mock-interviewer',
    'fire-digital-twin',
    'back-to-ahut',
    'velovpn',
    'clipboard-manager-mac'
  ]
  const picked = preferredOrder
    .map((id) => props.works.find((w) => w.id === id))
    .filter(Boolean)
  const list = picked.length >= 5 ? picked : props.works.slice(0, 5)
  return list.map((w) => ({
    ...w,
    shortLabel: shortLabels[w.id] || w.title
  }))
})

const activeIdx = ref(0)
const paused = ref(false)
const isSwiping = ref(false)
let swipeStartX = null
let swipeMoved = 0
let downCardIdx = null
let activePointerId = null
let autoTimer = null
let reducedMotion = false

const activeWork = computed(() => fanWorks.value[activeIdx.value] || fanWorks.value[0])

function getOffset(idx) {
  const n = fanWorks.value.length
  if (!n) return 0
  let diff = idx - activeIdx.value
  if (diff > n / 2) diff -= n
  if (diff < -n / 2) diff += n
  return diff
}

function getCardStyle(idx) {
  const off = getOffset(idx)
  const abs = Math.abs(off)
  if (off === 0) {
    return {
      transform: 'translate3d(0%, 0px, 70px) rotateY(0deg) scale(1)',
      opacity: 1,
      zIndex: 30
    }
  }
  if (abs === 1) {
    const dir = off > 0 ? 1 : -1
    return {
      transform: `translate3d(${dir * 54}%, 16px, -70px) rotateY(${-dir * 22}deg) scale(0.84)`,
      opacity: 0.8,
      zIndex: 20
    }
  }
  const dir = off > 0 ? 1 : -1
  return {
    transform: `translate3d(${dir * 96}%, 30px, -180px) rotateY(${-dir * 32}deg) scale(0.68)`,
    opacity: 0.44,
    zIndex: 10
  }
}

function step(delta) {
  const n = fanWorks.value.length
  if (!n) return
  activeIdx.value = (activeIdx.value + delta + n) % n
}

function onCardClick(idx, item) {
  if (idx === activeIdx.value) {
    emit('open-work', item.id)
  } else {
    activeIdx.value = idx
  }
}

function onSwipeStart(e) {
  if (e.button !== 0 && e.pointerType === 'mouse') return
  if (e.pointerType === 'mouse') e.preventDefault()
  isSwiping.value = true
  activePointerId = e.pointerId
  swipeStartX = e.clientX
  swipeMoved = 0
  e.currentTarget?.setPointerCapture?.(e.pointerId)
}

function onSwipeMove(e) {
  if (!isSwiping.value || e.pointerId !== activePointerId || swipeStartX === null) return
  swipeMoved = Math.max(swipeMoved, Math.abs(e.clientX - swipeStartX))
}

function releaseSwipeCapture(target) {
  if (activePointerId !== null) {
    try {
      target?.releasePointerCapture?.(activePointerId)
    } catch {
      // ignore if already released
    }
  }
  activePointerId = null
  isSwiping.value = false
}

function onSwipeEnd(e) {
  if (!isSwiping.value || swipeStartX === null) return
  const dx = e.clientX - swipeStartX
  const moved = Math.max(swipeMoved, Math.abs(dx))
  const clickedIdx = downCardIdx
  swipeStartX = null
  downCardIdx = null
  releaseSwipeCapture(e.currentTarget)

  if (Math.abs(dx) > 48) {
    step(dx < 0 ? 1 : -1)
    return
  }
  if (moved <= 6 && clickedIdx !== null && fanWorks.value[clickedIdx]) {
    onCardClick(clickedIdx, fanWorks.value[clickedIdx])
  }
}

function onSwipeCancel(e) {
  swipeStartX = null
  downCardIdx = null
  releaseSwipeCapture(e.currentTarget)
}

onMounted(() => {
  reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false
  if (!reducedMotion) {
    autoTimer = setInterval(() => {
      if (!paused.value && fanWorks.value.length > 1) {
        step(1)
      }
    }, 4800)
  }
})

onBeforeUnmount(() => {
  if (autoTimer) clearInterval(autoTimer)
})
</script>

<style scoped>
.fan-wrap {
  position: relative;
  width: 100%;
  max-width: 100%;
  padding: 12px 0 8px;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
  -webkit-user-drag: none;
}

.fan-halo {
  position: absolute;
  left: 50%;
  top: 52%;
  transform: translate(-50%, -50%);
  width: min(820px, 94vw);
  height: 360px;
  filter: blur(44px);
  pointer-events: none;
  transition: background 0.65s ease;
  z-index: 0;
}

.fan-stage {
  position: relative;
  z-index: 2;
  width: 100%;
  height: clamp(270px, 34vw, 390px);
  display: flex;
  align-items: center;
  justify-content: center;
  perspective: 1500px;
  transform-style: preserve-3d;
  cursor: grab;
  touch-action: pan-y;
}

.fan-wrap.is-dragging .fan-stage {
  cursor: grabbing;
}

.fan-card {
  position: absolute;
  width: min(560px, 78vw);
  padding: 10px;
  border-radius: 20px;
  background: var(--surface-strong);
  border: 1px solid var(--border);
  box-shadow: var(--card-shadow);
  backdrop-filter: blur(22px);
  -webkit-backdrop-filter: blur(22px);
  cursor: pointer;
  transition:
    transform 0.68s var(--ease-out-expo),
    opacity 0.5s ease,
    border-color 0.3s ease,
    box-shadow 0.4s ease;
}

.fan-card.is-center {
  border-color: var(--work-accent, #38bdf8);
  box-shadow:
    0 34px 86px rgba(0, 0, 0, 0.56),
    0 0 46px var(--work-glow, rgba(56, 189, 248, 0.28)),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

:root[data-theme='light'] .fan-card.is-center {
  box-shadow:
    0 28px 68px rgba(15, 23, 42, 0.16),
    0 0 38px var(--work-glow, rgba(2, 132, 199, 0.2));
}

.fan-card:hover :deep(.frame-img),
.fan-card:hover :deep(.fluent-dock) {
  transform: scale(1.018);
}

.fan-card-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 6px 2px;
}

.fan-card-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.fan-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.fan-title {
  font-size: 13px;
  font-weight: 680;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.fan-plat {
  font-size: 10.5px;
  font-weight: 600;
  color: var(--text-muted);
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.fan-cta {
  font-size: 12px;
  font-weight: 650;
  color: var(--work-accent, var(--accent-ice));
  white-space: nowrap;
}

.fan-controls {
  position: relative;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin-top: 14px;
}

.fan-arrow {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 700;
  backdrop-filter: blur(12px);
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.fan-arrow:hover {
  transform: scale(1.06);
  border-color: var(--accent-ice);
}

.fan-dots {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.fan-dot-btn {
  width: 7px;
  height: 7px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: var(--border-strong);
  transition: all 0.25s ease;
}

.fan-dot-btn.active {
  width: 22px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}

@media (max-width: 768px) {
  .fan-stage {
    height: 248px;
  }
  .fan-card {
    width: 84vw;
    padding: 8px;
    border-radius: 16px;
  }
}

@media (max-width: 480px) {
  .fan-stage {
    height: 232px;
  }
  .fan-card {
    width: 86vw;
  }
}
</style>
