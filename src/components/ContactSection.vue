<template>
  <section id="contact" class="section">
    <div class="container">
      <div class="glass-card contact-card reveal" @pointermove="handleCardMouseMove">
        <div class="contact-left">
          <div class="contact-top-meta">
            <span class="section-eyebrow">{{ contact.eyebrow }}</span>
            <span class="local-clock">UTC+8 · {{ localTime }}</span>
          </div>
          <h2 class="section-title contact-title">{{ contact.title }}</h2>
          <p class="contact-desc">{{ contact.description }}</p>

          <div class="topic-list">
            <span v-for="topic in contact.topics" :key="topic" class="pill-tag">
              {{ topic }}
            </span>
          </div>

          <div class="contact-actions">
            <button type="button" class="btn-primary" @click="copyEmail">
              <span>{{ copied ? '已复制邮箱 ✓' : `复制邮箱：${email}` }}</span>
            </button>
            <a :href="`mailto:${email}`" class="btn-glass">
              发送邮件 ↗
            </a>
          </div>
        </div>

        <div class="contact-right" data-parallax="-0.08">
          <div
            class="qr-box tilt-3d"
            @pointermove="qrTilt.onPointerMove"
            @pointerleave="qrTilt.onPointerLeave"
          >
            <img
              v-if="contact.qrImagePath"
              :src="contact.qrImagePath"
              alt="微信二维码"
              class="qr-image"
            />
            <div v-else class="qr-placeholder">
              <div class="qr-grid-icon" aria-hidden="true">
                <span></span><span></span><span></span>
                <span></span><span></span><span></span>
                <span></span><span></span><span></span>
              </div>
              <div class="qr-placeholder-title">微信二维码预留位</div>
              <div class="qr-placeholder-sub">
                将二维码保存至 <code>public/wechat-qr.png</code> 并在配置中开启即可展示
              </div>
            </div>
          </div>
          <div class="qr-caption">{{ contact.wechatId }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createTilt3D } from '../composables/useTilt3D.js'

const qrTilt = createTilt3D({ maxTilt: 10, perspective: 900, scale: 1.03, lift: 4 })

const props = defineProps({
  contact: {
    type: Object,
    required: true
  },
  email: {
    type: String,
    required: true
  }
})

const copied = ref(false)
const localTime = ref('')
let clockTimer = null

function updateClock() {
  localTime.value = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(new Date())
}

onMounted(() => {
  updateClock()
  clockTimer = setInterval(updateClock, 30_000)
})

onBeforeUnmount(() => {
  if (clockTimer) clearInterval(clockTimer)
})

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(props.email)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    copied.value = false
  }
}

function handleCardMouseMove(e) {
  const card = e.currentTarget
  const rect = card.getBoundingClientRect()
  card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`)
  card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`)
}
</script>

<style scoped>
.contact-card {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.7fr);
  gap: 32px;
  padding: 38px;
  align-items: center;
}

.contact-top-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.local-clock {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  color: var(--text-muted);
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.contact-title {
  margin-top: 10px;
}

.contact-desc {
  margin: 14px 0 20px;
  max-width: 540px;
  font-size: 15px;
  color: var(--text-secondary);
  line-height: 1.7;
}

.topic-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
}

.contact-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.contact-right {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.qr-box {
  width: 204px;
  height: 204px;
  padding: 10px;
  border-radius: 22px;
  background: #ffffff;
  border: 1px solid var(--border-strong);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.14);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transition: transform 0.35s var(--ease-out-expo), box-shadow 0.35s ease, border-color 0.35s ease;
}

.qr-box:hover {
  box-shadow: 0 20px 44px rgba(125, 211, 252, 0.22);
  border-color: var(--accent-ice);
}

.qr-image {
  width: 100%;
  height: 100%;
  border-radius: 12px;
  object-fit: contain;
}

.qr-placeholder {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 8px;
}

.qr-grid-icon {
  display: grid;
  grid-template-columns: repeat(3, 10px);
  gap: 4px;
  margin-bottom: 4px;
}

.qr-grid-icon span {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  background: var(--border-strong);
}

.qr-grid-icon span:nth-child(odd) {
  background: var(--accent-ice);
  opacity: 0.72;
}

.qr-placeholder-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}

.qr-placeholder-sub {
  font-size: 11px;
  line-height: 1.45;
  color: var(--text-muted);
}

.qr-placeholder-sub code {
  color: var(--accent-ice);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.qr-caption {
  font-size: 12px;
  color: var(--text-muted);
  text-align: center;
}

@media (max-width: 820px) {
  .contact-card {
    grid-template-columns: 1fr;
    padding: 26px;
  }
}
</style>
