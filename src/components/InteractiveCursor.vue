<template>
  <div
    v-if="enabled"
    class="interactive-cursor"
    :class="{
      'is-visible': visible,
      'is-pressed': pressed,
      'has-label': Boolean(label),
      'is-hover': hoveringInteractive && !label
    }"
    :style="{
      transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`
    }"
    aria-hidden="true"
  >
    <span v-if="label" class="cursor-pill">{{ label }}</span>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'

const enabled = ref(false)
const visible = ref(false)
const pressed = ref(false)
const hoveringInteractive = ref(false)
const label = ref('')

const target = { x: -100, y: -100 }
const pos = reactive({ x: -100, y: -100 })
let rafId = null

function resolveCursorContext(targetEl) {
  if (!(targetEl instanceof Element)) {
    return { hover: false, text: '' }
  }
  if (targetEl.closest('a[href*=".exe"], a[href*=".zip"]')) return { hover: true, text: '下载 ↓' }
  if (targetEl.closest('.lab-card a')) return { hover: true, text: '直达 ↗' }
  if (targetEl.closest('.lab-card')) return { hover: true, text: '详情 ↗' }
  if (targetEl.closest('.article-card')) return { hover: true, text: '阅读 →' }
  if (targetEl.closest('.qr-box')) return { hover: true, text: '扫码' }
  if (targetEl.closest('a, button, .service-tab, .filter-pill, .shader-pill')) {
    return { hover: true, text: '' }
  }
  return { hover: false, text: '' }
}

function tick() {
  pos.x += (target.x - pos.x) * 0.22
  pos.y += (target.y - pos.y) * 0.22
  if (Math.abs(target.x - pos.x) > 0.1 || Math.abs(target.y - pos.y) > 0.1) {
    rafId = requestAnimationFrame(tick)
  } else {
    pos.x = target.x
    pos.y = target.y
    rafId = null
  }
}

function scheduleLoop() {
  if (rafId === null) {
    rafId = requestAnimationFrame(tick)
  }
}

function onPointerMove(e) {
  if (e.pointerType === 'touch') return
  target.x = e.clientX
  target.y = e.clientY
  if (!visible.value) {
    pos.x = e.clientX
    pos.y = e.clientY
    visible.value = true
  }
  const ctx = resolveCursorContext(e.target)
  hoveringInteractive.value = ctx.hover
  label.value = ctx.text
  scheduleLoop()
}

function onPointerDown() {
  pressed.value = true
}

function onPointerUp() {
  pressed.value = false
}

function onPointerLeave() {
  visible.value = false
}

onMounted(() => {
  const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (!finePointer || reduced) return

  enabled.value = true
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('pointerup', onPointerUp, { passive: true })
  document.addEventListener('mouseleave', onPointerLeave)
})

onBeforeUnmount(() => {
  if (rafId !== null) cancelAnimationFrame(rafId)
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerdown', onPointerDown)
  window.removeEventListener('pointerup', onPointerUp)
  document.removeEventListener('mouseleave', onPointerLeave)
})
</script>

<style scoped>
.interactive-cursor {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 95;
  pointer-events: none;
  opacity: 0;
  margin-left: -14px;
  margin-top: -14px;
  width: 28px;
  height: 28px;
  border-radius: 999px;
  border: 1.5px solid rgba(125, 211, 252, 0.65);
  background: rgba(125, 211, 252, 0.06);
  box-shadow: 0 0 18px rgba(125, 211, 252, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    opacity 0.22s ease,
    width 0.24s var(--ease-out-expo),
    height 0.24s var(--ease-out-expo),
    margin 0.24s var(--ease-out-expo),
    border-color 0.22s ease,
    background-color 0.22s ease;
}

.interactive-cursor.is-visible {
  opacity: 1;
}

.interactive-cursor.is-hover {
  width: 42px;
  height: 42px;
  margin-left: -21px;
  margin-top: -21px;
  border-color: rgba(196, 181, 253, 0.85);
  background: rgba(196, 181, 253, 0.1);
}

.interactive-cursor.has-label {
  width: auto;
  min-width: 68px;
  height: 30px;
  padding: 0 12px;
  margin-left: 14px;
  margin-top: 14px;
  border-color: rgba(125, 211, 252, 0.85);
  background: rgba(8, 12, 24, 0.88);
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.36);
}

.interactive-cursor.is-pressed:not(.has-label) {
  width: 22px;
  height: 22px;
  margin-left: -11px;
  margin-top: -11px;
}

.cursor-pill {
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: #f8fafc;
  white-space: nowrap;
}

:root[data-theme='light'] .interactive-cursor {
  border-color: rgba(14, 165, 233, 0.6);
  background: rgba(14, 165, 233, 0.08);
}

:root[data-theme='light'] .interactive-cursor.has-label {
  background: rgba(15, 23, 42, 0.9);
}
</style>
