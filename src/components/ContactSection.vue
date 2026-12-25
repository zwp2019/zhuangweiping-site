<template>
  <section id="about" class="section">
    <div class="container">
      <!-- Engineering Track -->
      <div v-if="workHighlights && workHighlights.length" class="track-wrap reveal">
        <div class="section-header track-header">
          <span class="section-eyebrow">Engineering Track</span>
          <h2 class="section-title">7 年一线工程经历</h2>
          <p class="section-subtitle">
            在业余造软件与做开源之外，本职深耕企业级 Java 后端、物联网接入、数据库调优与信创改造。
          </p>
        </div>

        <div class="track-grid">
          <div v-for="row in workHighlights" :key="row.area" class="glass-card track-card">
            <span class="track-area">{{ row.area }}</span>
            <p class="track-text">{{ row.text }}</p>
          </div>
        </div>
      </div>

      <!-- Quiet Connect Card -->
      <div class="glass-card contact-card luminous-border reveal" @pointermove="handleCardMouseMove">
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
            <a
              v-if="contact.githubUrl"
              :href="contact.githubUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-glass"
            >
              GitHub ↗
            </a>
            <a
              v-if="contact.giteeUrl"
              :href="contact.giteeUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-glass"
            >
              Gitee ↗
            </a>
            <a
              v-if="contact.bilibiliUrl"
              :href="contact.bilibiliUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-glass"
            >
              哔哩哔哩 ↗
            </a>
          </div>
        </div>

        <div class="contact-right">
          <div class="qr-box">
            <img
              v-if="contact.qrImagePath"
              :src="contact.qrImagePath"
              alt="微信二维码"
              class="qr-image"
            />
          </div>
          <div class="qr-caption">{{ contact.wechatId }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  contact: {
    type: Object,
    required: true
  },
  workHighlights: {
    type: Array,
    default: () => []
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
.track-wrap {
  margin-bottom: 28px;
}

.track-header {
  margin-bottom: 22px;
}

.track-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.track-card {
  padding: 20px 22px;
}

.track-area {
  display: inline-block;
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 700;
  color: var(--accent-ice);
}

.track-text {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.68;
  color: var(--text-secondary);
}

.contact-card {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.65fr);
  gap: 32px;
  padding: 36px;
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
  max-width: 560px;
  font-size: 15px;
  color: var(--text-secondary);
  line-height: 1.72;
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
  gap: 10px;
}

.contact-right {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.qr-box {
  width: 196px;
  height: 196px;
  padding: 10px;
  border-radius: 20px;
  background: #ffffff;
  border: 1px solid var(--border-strong);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transition: transform 0.28s var(--ease-out-expo), border-color 0.25s ease;
}

.qr-box:hover {
  transform: translateY(-2px);
  border-color: var(--accent-ice);
}

.qr-image {
  width: 100%;
  height: 100%;
  border-radius: 10px;
  object-fit: contain;
}

.qr-caption {
  font-size: 12px;
  color: var(--text-muted);
  text-align: center;
}

@media (max-width: 900px) {
  .track-grid {
    grid-template-columns: 1fr;
  }
  .contact-card {
    grid-template-columns: 1fr;
    padding: 26px;
  }
}
</style>
