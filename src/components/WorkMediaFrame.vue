<template>
  <div class="media-frame" :class="{ 'is-fluent-stage': isWideContain }">
    <!-- Bespoke Windows 11 Fluent Desktop Stage for ultra-wide 2554x612 Windows screenshot -->
    <div v-if="isWideContain" class="fluent-scene">
      <div class="fluent-bloom" aria-hidden="true"></div>
      <div class="fluent-header">
        <span class="fluent-eyebrow hud-mono">WINDOWS 10 / 11 · WINUI 3 · APACHE-2.0</span>
        <div class="fluent-title">Ctrl + Shift + V 呼出原生剪贴板画板</div>
      </div>

      <div class="fluent-dock">
        <img
          :src="resolvedSrc"
          :alt="resolvedAlt"
          class="fluent-dock-img"
          draggable="false"
          :loading="eager ? 'eager' : 'lazy'"
        />
      </div>

      <div class="fluent-taskbar" aria-hidden="true">
        <span class="tb-dot active"></span>
        <span class="tb-dot"></span>
        <span class="tb-dot"></span>
        <span class="tb-dot"></span>
      </div>
    </div>

    <!-- Exact 16:9 zero-crop poster/screenshot presentation -->
    <img
      v-else
      :src="resolvedSrc"
      :alt="resolvedAlt"
      class="frame-img"
      draggable="false"
      :loading="eager ? 'eager' : 'lazy'"
    />

    <slot />
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  work: {
    type: Object,
    required: true
  },
  src: {
    type: String,
    default: ''
  },
  alt: {
    type: String,
    default: ''
  },
  eager: {
    type: Boolean,
    default: false
  }
})

const isWideContain = computed(() => props.work?.previewFit === 'contain')
const resolvedSrc = computed(() => props.src || props.work?.previewImage || '')
const resolvedAlt = computed(() => props.alt || props.work?.title || '')
</script>

<style scoped>
.media-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 13px;
  overflow: hidden;
  border: 1px solid var(--border);
  background: var(--stage-bg);
  user-select: none;
  -webkit-user-select: none;
}

.frame-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
  -webkit-user-drag: none;
  user-select: none;
  -webkit-user-select: none;
  transition: transform 0.45s var(--ease-out-expo);
}

/* Windows 11 Fluent Desktop Stage (16:9) */
.fluent-scene {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 6.5% 4% 3%;
  background: linear-gradient(135deg, #0b1630 0%, #102a5c 45%, #1d2859 75%, #0c1428 100%);
  overflow: hidden;
}

.fluent-bloom {
  position: absolute;
  inset: -20%;
  background:
    radial-gradient(ellipse 52% 48% at 50% 42%, rgba(56, 189, 248, 0.55), transparent 62%),
    radial-gradient(ellipse 40% 42% at 32% 58%, rgba(99, 102, 241, 0.48), transparent 64%),
    radial-gradient(ellipse 38% 36% at 70% 52%, rgba(14, 165, 233, 0.4), transparent 62%);
  filter: blur(18px);
  pointer-events: none;
}

.fluent-header {
  position: relative;
  z-index: 2;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.fluent-eyebrow {
  font-size: clamp(9px, 0.8vw, 11px);
  letter-spacing: 0.14em;
  color: rgba(224, 242, 254, 0.82);
}

.fluent-title {
  font-size: clamp(13px, 1.45vw, 22px);
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #ffffff;
  text-shadow: 0 2px 14px rgba(0, 0, 0, 0.35);
}

.fluent-dock {
  position: relative;
  z-index: 2;
  width: 94%;
  aspect-ratio: 4.55 / 1;
  border-radius: 11px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.38);
  background: rgba(248, 250, 252, 0.9);
  box-shadow:
    0 22px 48px rgba(0, 0, 0, 0.48),
    0 0 0 1px rgba(56, 189, 248, 0.25);
  transition: transform 0.45s var(--ease-out-expo);
}

.fluent-dock-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center bottom;
  display: block;
  -webkit-user-drag: none;
  user-select: none;
  -webkit-user-select: none;
}

.fluent-taskbar {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 14px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.48);
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(8px);
}

.tb-dot {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.48);
}

.tb-dot.active {
  background: #38bdf8;
  box-shadow: 0 0 8px rgba(56, 189, 248, 0.85);
}
</style>
