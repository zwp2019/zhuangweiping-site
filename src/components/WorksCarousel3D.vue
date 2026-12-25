<template>
  <div
    ref="rootRef"
    class="gallery-3d-shell"
    :class="{ 'is-dragging': isDragging }"
    tabindex="0"
    aria-label="3D 物理惯性空间作品展廊"
    @keydown.left.prevent="stepBy(-1)"
    @keydown.right.prevent="stepBy(1)"
    @keydown.enter.self="openActiveWork"
    @wheel="onWheel"
  >
    <!-- Synced Ambient Studio Glow -->
    <div
      class="stage-studio-glow"
      :style="{
        background: `radial-gradient(ellipse 68% 60% at 50% 48%, ${activeGlow} 0%, transparent 72%)`
      }"
      aria-hidden="true"
    ></div>

    <!-- Subtle Perspective Floor Arc -->
    <div class="horizon-floor" aria-hidden="true">
      <div
        class="horizon-ring"
        :style="{
          boxShadow: `0 0 80px 10px ${activeGlow}`,
          borderColor: activeAccentSoft
        }"
      ></div>
    </div>

    <!-- Top Spatial Telemetry Bar -->
    <div class="spatial-topbar">
      <div class="spatial-index hud-mono">
        <span class="index-dot" :style="{ background: activeAccent, boxShadow: `0 0 10px ${activeGlow}` }"></span>
        <strong>{{ String(activeIndex + 1).padStart(2, '0') }}</strong>
        <span class="index-sep">/</span>
        <span>{{ String(works.length).padStart(2, '0') }}</span>
      </div>
      <div class="spatial-hint hud-mono">
        拖拽甩动旋转 · 触控板横滑 · 键盘 ← →
      </div>
    </div>

    <!-- 60fps Continuous Cylinder 3D Stage -->
    <div
      class="cylinder-stage"
      @dragstart.prevent
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @pointerleave="onStagePointerLeave"
    >
      <article
        v-for="(work, idx) in works"
        :key="work.id"
        class="cylinder-card"
        :class="{ 'is-focused conic-beam-card': idx === activeIndex }"
        :style="[
          cardStyles[idx],
          {
            '--work-accent': work.accentColor || '#38bdf8',
            '--work-glow': work.accentGlow || 'rgba(56, 189, 248, 0.28)'
          }
        ]"
        @pointerdown="downCardIdx = idx"
        @click="onCardClick(idx, work)"
      >
        <div class="card-glare" aria-hidden="true"></div>
        <WorkMediaFrame :work="work" :eager="Math.abs(getSignedOffset(idx, displayPos)) <= 1.6">
          <div v-if="idx === activeIndex" class="card-focus-chip hud-mono">
            点击进入详情 ↗
          </div>
        </WorkMediaFrame>
      </article>

      <!-- Side Floating Liquid Arrows -->
      <button
        type="button"
        class="side-arrow left"
        aria-label="上一个作品"
        @pointerdown.stop
        @click.stop="stepBy(-1)"
      >
        ‹
      </button>
      <button
        type="button"
        class="side-arrow right"
        aria-label="下一个作品"
        @pointerdown.stop
        @click.stop="stepBy(1)"
      >
        ›
      </button>
    </div>

    <!-- Focused Active Work Info Dock -->
    <Transition name="tab-slide" mode="out-in">
      <div
        v-if="activeWork"
        :key="activeWork.id"
        class="active-dock"
        :style="{
          '--work-accent': activeWork.accentColor || '#38bdf8',
          '--work-glow': activeWork.accentGlow || 'rgba(56, 189, 248, 0.28)'
        }"
      >
        <div class="dock-badges">
          <span v-for="p in activeWork.platforms" :key="p" class="dock-platform">{{ p }}</span>
          <span v-if="activeWork.isOpenSource" class="os-badge">开源 · {{ activeWork.license }}</span>
          <span v-else class="dock-status">{{ activeWork.status }}</span>
        </div>

        <h3 class="dock-title">{{ activeWork.title }}</h3>
        <p class="dock-tagline">{{ activeWork.tagline }}</p>

        <div class="dock-actions">
          <button
            type="button"
            class="btn-primary dock-btn"
            @click="$emit('open-work', activeWork.id)"
          >
            查看完整详情 →
          </button>
          <a
            v-if="activeWork.links && activeWork.links[0]"
            :href="activeWork.links[0].href"
            :download="activeWork.links[0].download || undefined"
            :target="activeWork.links[0].internal || activeWork.links[0].download ? undefined : '_blank'"
            :rel="activeWork.links[0].internal || activeWork.links[0].download ? undefined : 'noopener noreferrer'"
            class="btn-glass dock-btn"
            @click="onLinkClick($event, activeWork.links[0])"
          >
            {{ activeWork.links[0].label }}
          </a>
        </div>
      </div>
    </Transition>

    <!-- Liquid-Glass Thumbnail Filmstrip Scrubber -->
    <div class="filmstrip-wrap" role="tablist" aria-label="作品缩略图快速跳转">
      <button
        v-for="(w, i) in works"
        :key="`thumb-${w.id}`"
        type="button"
        role="tab"
        :aria-selected="i === activeIndex"
        :aria-label="w.title"
        :title="w.title"
        class="thumb-btn"
        :class="{ active: i === activeIndex }"
        :style="i === activeIndex ? { borderColor: w.accentColor || '#38bdf8', boxShadow: `0 0 18px ${w.accentGlow || 'rgba(56,189,248,0.4)'}` } : undefined"
        @click="flyToIndex(i)"
      >
        <div v-if="w.previewFit === 'contain'" class="thumb-fluent" aria-hidden="true">
          <img :src="w.previewImage" :alt="w.title" draggable="false" loading="lazy" />
        </div>
        <img v-else :src="w.previewImage" :alt="w.title" draggable="false" loading="lazy" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import WorkMediaFrame from './WorkMediaFrame.vue'

const props = defineProps({
  works: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['open-work', 'navigate-link'])

const rootRef = ref(null)
const isDragging = ref(false)
const activeIndex = ref(0)
const displayPos = ref(0)
const tilt = ref({ rx: 0, ry: 0, gx: 50, gy: 50, glare: 0 })

// Continuous physics engine state
let currentPos = 0
let targetPos = 0
let velocity = 0
let rafId = null
let lastTs = 0
let dragStartX = 0
let dragStartPos = 0
let lastDragX = 0
let lastDragTs = 0
let dragMoved = 0
let downCardIdx = null
let activePointerId = null
let wheelSnapTimer = null
let reducedMotion = false

const isCircular = computed(() => props.works.length > 3)

const activeWork = computed(() => props.works[activeIndex.value] || props.works[0])
const activeAccent = computed(() => activeWork.value?.accentColor || '#38bdf8')
const activeGlow = computed(() => activeWork.value?.accentGlow || 'rgba(56, 189, 248, 0.28)')
const activeAccentSoft = computed(() => {
  const c = activeWork.value?.accentColor || '#38bdf8'
  return `${c}40`
})

function wrapIndex(val, len) {
  if (!len) return 0
  return ((val % len) + len) % len
}

function getSignedOffset(idx, pos) {
  const n = props.works.length
  if (!n) return 0
  let diff = idx - pos
  if (isCircular.value) {
    while (diff > n / 2) diff -= n
    while (diff < -n / 2) diff += n
  }
  return diff
}

function clampTargetIfLinear(val) {
  if (isCircular.value) return val
  return Math.max(0, Math.min(Math.max(0, props.works.length - 1), val))
}

function updateActiveIndex() {
  const n = props.works.length
  if (!n) return
  const rounded = isCircular.value ? wrapIndex(Math.round(currentPos), n) : Math.max(0, Math.min(n - 1, Math.round(currentPos)))
  if (rounded !== activeIndex.value) {
    activeIndex.value = rounded
  }
}

const cardStyles = computed(() => {
  const pos = displayPos.value
  const rxTilt = tilt.value.rx
  const ryTilt = tilt.value.ry
  return props.works.map((_, idx) => {
    const off = getSignedOffset(idx, pos)
    const abs = Math.abs(off)

    if (abs > 2.85) {
      return {
        opacity: 0,
        pointerEvents: 'none',
        transform: `translate3d(${off > 0 ? 115 : -115}%, 26px, -520px) rotateY(${off > 0 ? -52 : 52}deg) scale(0.55)`,
        filter: 'blur(4px) brightness(0.45)',
        zIndex: 1
      }
    }

    // Smooth cylindrical arc placement
    const tx = Math.sin(off * 0.62) * 84
    const tz = (Math.cos(off * 0.62) - 1) * 340 + (1 - Math.min(abs, 1)) * 74
    const ty = Math.pow(abs, 1.35) * 10
    const ryBase = -off * 24
    const scale = Math.max(0.62, 1 - abs * 0.145)
    const opacity = Math.max(0, 1 - Math.pow(Math.max(0, abs - 0.1), 1.45) * 0.42)
    const brightness = abs < 0.12 ? 1 : Math.max(0.52, 1 - abs * 0.22)
    const blur = abs < 0.35 ? 0 : Math.min(2.6, (abs - 0.35) * 1.15)
    const isCenterLike = abs < 0.25 && !isDragging.value
    const finalRx = isCenterLike ? rxTilt : 0
    const finalRy = ryBase + (isCenterLike ? ryTilt : 0)

    return {
      opacity: opacity.toFixed(3),
      transform: `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${finalRx.toFixed(2)}deg) rotateY(${finalRy.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
      filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px) brightness(${brightness.toFixed(2)})` : `brightness(${brightness.toFixed(2)})`,
      zIndex: Math.round(50 - abs * 12),
      '--glare-x': `${tilt.value.gx.toFixed(1)}%`,
      '--glare-y': `${tilt.value.gy.toFixed(1)}%`,
      '--glare-opacity': isCenterLike ? String(tilt.value.glare) : '0'
    }
  })
})

function startLoop() {
  if (rafId !== null) return
  lastTs = performance.now()
  rafId = requestAnimationFrame(tick)
}

function tick(now) {
  const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000))
  lastTs = now

  if (isDragging.value) {
    // Tight follow while dragging
    currentPos += (targetPos - currentPos) * Math.min(1, dt * 22)
  } else if (reducedMotion) {
    currentPos = targetPos
    velocity = 0
  } else {
    // Spring-damper attraction to targetPos
    const stiffness = 135
    const damping = 18.5
    const force = (targetPos - currentPos) * stiffness
    velocity = (velocity + force * dt) * Math.exp(-damping * dt)
    currentPos += velocity * dt

    if (Math.abs(targetPos - currentPos) < 0.0015 && Math.abs(velocity) < 0.005) {
      currentPos = targetPos
      velocity = 0
      displayPos.value = currentPos
      updateActiveIndex()
      rafId = null
      return
    }
  }

  displayPos.value = currentPos
  updateActiveIndex()
  rafId = requestAnimationFrame(tick)
}

function stepBy(delta) {
  targetPos = clampTargetIfLinear(Math.round(targetPos) + delta)
  startLoop()
}

function flyToIndex(idx) {
  const n = props.works.length
  if (!n) return
  if (!isCircular.value) {
    targetPos = idx
    startLoop()
    return
  }
  const off = getSignedOffset(idx, currentPos)
  targetPos = Math.round(currentPos + off)
  startLoop()
}

function openActiveWork() {
  if (activeWork.value) {
    emit('open-work', activeWork.value.id)
  }
}

function onCardClick() {
  // Handled cleanly in onPointerUp so setPointerCapture never swallows clicks
}

function onPointerDown(e) {
  if (e.button !== 0 && e.pointerType === 'mouse') return
  if (e.pointerType === 'mouse') e.preventDefault()
  isDragging.value = true
  activePointerId = e.pointerId
  dragStartX = e.clientX
  lastDragX = e.clientX
  dragStartPos = currentPos
  lastDragTs = performance.now()
  dragMoved = 0
  velocity = 0
  tilt.value = { rx: 0, ry: 0, gx: 50, gy: 50, glare: 0 }
  e.currentTarget?.setPointerCapture?.(e.pointerId)
  startLoop()
}

function onPointerMove(e) {
  if (isDragging.value && e.pointerId === activePointerId) {
    const now = performance.now()
    const dxTotal = e.clientX - dragStartX
    const dxStep = e.clientX - lastDragX
    const dtStep = Math.max(8, now - lastDragTs)
    dragMoved = Math.max(dragMoved, Math.abs(dxTotal))

    // Responsive drag sensitivity based on viewport width
    const pxPerCard = Math.max(240, Math.min(440, window.innerWidth * 0.32))
    targetPos = clampTargetIfLinear(dragStartPos - dxTotal / pxPerCard)
    velocity = -(dxStep / pxPerCard) / (dtStep / 1000)

    lastDragX = e.clientX
    lastDragTs = now
    startLoop()
    return
  }

  // Subtle 3D tilt + specular sheen when hovering the centered card area
  if (e.pointerType === 'touch' || reducedMotion || window.innerWidth <= 768) return
  const rect = e.currentTarget.getBoundingClientRect()
  if (!rect.width || !rect.height) return
  const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2))
  const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2))
  if (Math.abs(nx) < 0.52) {
    tilt.value = {
      rx: -ny * 4.2,
      ry: nx * 6.5,
      gx: ((nx + 1) * 50),
      gy: ((ny + 1) * 50),
      glare: 0.9
    }
  } else {
    tilt.value = { rx: 0, ry: 0, gx: 50, gy: 50, glare: 0 }
  }
}

function onPointerUp(e) {
  if (!isDragging.value) return
  isDragging.value = false
  if (activePointerId !== null) {
    try {
      e.currentTarget?.releasePointerCapture?.(activePointerId)
    } catch {
      // ignore if already released
    }
  }
  activePointerId = null

  // Clean click (no meaningful drag): navigate if center card, or fly to side card
  if (dragMoved <= 6 && downCardIdx !== null) {
    const clickedIdx = downCardIdx
    downCardIdx = null
    if (clickedIdx === activeIndex.value && props.works[clickedIdx]) {
      emit('open-work', props.works[clickedIdx].id)
    } else if (props.works[clickedIdx]) {
      flyToIndex(clickedIdx)
    }
    return
  }
  downCardIdx = null

  // Momentum flick projection then magnetic snap
  const clampedVel = Math.max(-5.5, Math.min(5.5, velocity))
  const projected = currentPos + clampedVel * 0.16
  targetPos = clampTargetIfLinear(Math.round(projected))
  startLoop()
}

function onStagePointerLeave() {
  tilt.value = { rx: 0, ry: 0, gx: 50, gy: 50, glare: 0 }
}

function onWheel(e) {
  const absX = Math.abs(e.deltaX)
  const absY = Math.abs(e.deltaY)
  // Only hijack horizontal trackpad swipes or Shift+Wheel so normal page scrolling never breaks
  if (absX > absY * 1.15 || (e.shiftKey && absY > 2)) {
    e.preventDefault()
    const delta = e.shiftKey && absY > absX ? e.deltaY : e.deltaX
    targetPos = clampTargetIfLinear(targetPos + delta * 0.0028)
    startLoop()
    clearTimeout(wheelSnapTimer)
    wheelSnapTimer = setTimeout(() => {
      targetPos = clampTargetIfLinear(Math.round(targetPos))
      startLoop()
    }, 140)
  }
}

function onLinkClick(e, lnk) {
  if (lnk.internal) {
    e.preventDefault()
    emit('navigate-link', lnk)
  }
}

watch(
  () => props.works.length,
  () => {
    currentPos = 0
    targetPos = 0
    velocity = 0
    displayPos.value = 0
    activeIndex.value = 0
  }
)

onMounted(() => {
  reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false
})

onBeforeUnmount(() => {
  if (rafId !== null) cancelAnimationFrame(rafId)
  clearTimeout(wheelSnapTimer)
})
</script>

<style scoped>
.gallery-3d-shell {
  position: relative;
  padding: 20px 0 28px;
  border-radius: 28px;
  outline: none;
  overflow: hidden;
  background: radial-gradient(ellipse 90% 70% at 50% 42%, rgba(255, 255, 255, 0.03), transparent 72%);
  border: 1px solid var(--border);
  box-shadow: var(--card-shadow);
}

:root[data-theme='light'] .gallery-3d-shell {
  background: radial-gradient(ellipse 90% 70% at 50% 42%, rgba(255, 255, 255, 0.65), rgba(241, 245, 251, 0.42) 78%);
}

.gallery-3d-shell.is-dragging {
  cursor: grabbing;
}

.stage-studio-glow {
  position: absolute;
  inset: -10% -10% 10%;
  filter: blur(60px);
  pointer-events: none;
  transition: background 0.6s ease;
  z-index: 0;
}

/* Perspective Horizon Floor */
.horizon-floor {
  position: absolute;
  left: 50%;
  top: 52%;
  width: min(1120px, 120vw);
  height: 280px;
  transform: translateX(-50%) perspective(700px) rotateX(78deg);
  pointer-events: none;
  z-index: 0;
  opacity: 0.65;
}

.horizon-ring {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 1px solid rgba(56, 189, 248, 0.28);
  transition: box-shadow 0.6s ease, border-color 0.6s ease;
}

/* Top Telemetry */
.spatial-topbar {
  position: relative;
  z-index: 10;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0 24px 8px;
}

.spatial-index {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--border);
  backdrop-filter: blur(14px);
  font-size: 12px;
  color: var(--text-secondary);
}

.spatial-index strong {
  color: var(--text-primary);
  font-size: 13px;
}

.index-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  transition: background 0.4s ease, box-shadow 0.4s ease;
}

.index-sep {
  opacity: 0.45;
}

.spatial-hint {
  font-size: 11px;
  letter-spacing: 0.04em;
  color: var(--text-muted);
}

/* 3D Cylinder Stage */
.cylinder-stage {
  position: relative;
  z-index: 4;
  height: clamp(270px, 34vw, 410px);
  display: flex;
  align-items: center;
  justify-content: center;
  perspective: 1500px;
  transform-style: preserve-3d;
  cursor: grab;
  user-select: none;
  touch-action: pan-y;
}

.gallery-3d-shell.is-dragging .cylinder-stage {
  cursor: grabbing;
}

.cylinder-card {
  position: absolute;
  width: min(620px, 76vw);
  padding: 9px;
  border-radius: 22px;
  background: var(--surface-strong);
  border: 1px solid var(--border);
  box-shadow: 0 26px 68px rgba(0, 0, 0, 0.46);
  will-change: transform, opacity, filter;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.25s ease, box-shadow 0.35s ease;
}

.cylinder-card.is-focused {
  border-color: var(--work-accent, #38bdf8);
  box-shadow:
    0 34px 86px rgba(0, 0, 0, 0.56),
    0 0 54px var(--work-glow, rgba(56, 189, 248, 0.28));
}

:root[data-theme='light'] .cylinder-card.is-focused {
  box-shadow:
    0 30px 72px rgba(15, 23, 42, 0.16),
    0 0 42px var(--work-glow, rgba(2, 132, 199, 0.22));
}

.card-glare {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 6;
  opacity: var(--glare-opacity, 0);
  transition: opacity 0.24s ease;
  background: radial-gradient(
    420px circle at var(--glare-x, 50%) var(--glare-y, 50%),
    rgba(255, 255, 255, 0.18),
    rgba(125, 211, 252, 0.06) 42%,
    transparent 70%
  );
}

.card-focus-chip {
  position: absolute;
  right: 12px;
  bottom: 12px;
  z-index: 5;
  padding: 5px 11px;
  border-radius: 999px;
  background: rgba(5, 8, 16, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.24);
  backdrop-filter: blur(10px);
  color: #f8fafc;
  font-size: 11px;
  font-weight: 600;
  opacity: 0;
  transform: translateY(4px);
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.cylinder-card.is-focused:hover .card-focus-chip {
  opacity: 1;
  transform: translateY(0);
}

/* Floating Side Arrows */
.side-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 60;
  width: 44px;
  height: 44px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(12, 18, 32, 0.56);
  color: #f8fafc;
  backdrop-filter: blur(18px) saturate(180%);
  -webkit-backdrop-filter: blur(18px) saturate(180%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 8px 24px rgba(0, 0, 0, 0.32);
  font-size: 26px;
  line-height: 1;
  display: grid;
  place-items: center;
  padding-bottom: 2px;
  transition: transform 0.2s cubic-bezier(0.32, 1.38, 0.52, 1), border-color 0.2s ease;
}

:root[data-theme='light'] .side-arrow {
  background: rgba(255, 255, 255, 0.78);
  border-color: rgba(255, 255, 255, 0.92);
  color: #090e1a;
  box-shadow: inset 0 1px 0 #fff, 0 8px 22px rgba(15, 23, 42, 0.12);
}

.side-arrow.left {
  left: 20px;
}

.side-arrow.right {
  right: 20px;
}

.side-arrow:hover {
  transform: translateY(-50%) scale(1.08);
  border-color: var(--accent-ice);
}

.side-arrow:active {
  transform: translateY(-50%) scale(0.94);
}

/* Focused Active Work Info Dock */
.active-dock {
  position: relative;
  z-index: 6;
  max-width: 700px;
  margin: 18px auto 22px;
  padding: 0 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
}

.dock-badges {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}

.dock-platform {
  font-size: 11px;
  font-weight: 650;
  color: var(--work-accent, var(--accent-ice));
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--border-strong);
}

.dock-status {
  font-size: 11px;
  color: var(--text-secondary);
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.dock-title {
  margin: 2px 0 0;
  font-size: clamp(20px, 2.6vw, 27px);
  font-weight: 740;
  letter-spacing: -0.025em;
  color: var(--text-primary);
}

.dock-tagline {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-secondary);
  max-width: 580px;
}

.dock-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 8px;
}

.dock-btn {
  padding: 9px 18px;
  font-size: 13px;
}

/* Liquid-Glass Thumbnail Filmstrip Scrubber */
.filmstrip-wrap {
  position: relative;
  z-index: 8;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: nowrap;
  gap: 8px;
  max-width: calc(100% - 32px);
  width: fit-content;
  margin: 0 auto;
  padding: 7px 10px;
  border-radius: 18px;
  overflow-x: auto;
  scrollbar-width: none;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 10px 28px rgba(0, 0, 0, 0.24);
}

.filmstrip-wrap::-webkit-scrollbar {
  display: none;
}

:root[data-theme='light'] .filmstrip-wrap {
  background: rgba(255, 255, 255, 0.72);
  border-color: rgba(255, 255, 255, 0.9);
  box-shadow: inset 0 1px 0 #fff, 0 8px 24px rgba(15, 23, 42, 0.1);
}

.thumb-btn {
  flex: 0 0 auto;
  width: 66px;
  height: 38px;
  padding: 0;
  border-radius: 9px;
  overflow: hidden;
  border: 1.5px solid rgba(255, 255, 255, 0.12);
  background: #0a1020;
  opacity: 0.56;
  transform: scale(0.92);
  transition:
    transform 0.28s cubic-bezier(0.32, 1.38, 0.52, 1),
    opacity 0.22s ease,
    border-color 0.22s ease,
    box-shadow 0.28s ease;
}

.thumb-btn:hover {
  opacity: 0.9;
  transform: scale(1.0);
}

.thumb-btn.active {
  opacity: 1;
  transform: scale(1.1);
  z-index: 2;
}

.thumb-btn img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  -webkit-user-drag: none;
  user-select: none;
  -webkit-user-select: none;
}

.thumb-fluent {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5px 4px;
  background: linear-gradient(135deg, #0b1630 0%, #1d2859 60%, #0ea5e9 100%);
}

.thumb-fluent img {
  width: 100%;
  height: auto;
  max-height: 100%;
  object-fit: cover;
  object-position: center bottom;
  border-radius: 3px;
  -webkit-user-drag: none;
  user-select: none;
  -webkit-user-select: none;
}

@media (max-width: 720px) {
  .gallery-3d-shell {
    padding: 16px 0 20px;
    border-radius: 22px;
  }
  .spatial-hint {
    display: none;
  }
  .cylinder-stage {
    height: 240px;
  }
  .cylinder-card {
    width: 84vw;
    padding: 6px;
    border-radius: 16px;
  }
  .side-arrow {
    width: 34px;
    height: 34px;
    font-size: 21px;
  }
  .side-arrow.left {
    left: 8px;
  }
  .side-arrow.right {
    right: 8px;
  }
  .filmstrip-wrap {
    justify-content: flex-start;
  }
  .thumb-btn {
    width: 56px;
    height: 32px;
  }
}
</style>
