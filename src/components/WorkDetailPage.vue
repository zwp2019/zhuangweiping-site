<template>
  <article class="work-detail-page">
    <div class="container detail-container">
      <!-- Top Breadcrumb Bar -->
      <div class="breadcrumb-bar">
        <button type="button" class="back-btn" @click="$emit('back')">
          ← 返回产出集
        </button>

        <div class="crumb-right">
          <span class="crumb-meta">{{ work.year }} · {{ work.version }}</span>
          <button type="button" class="share-btn" @click="copyShareUrl">
            {{ copied ? '已复制链接 ✓' : '复制作品链接' }}
          </button>
        </div>
      </div>

      <!-- Product Hero Header -->
      <header class="work-hero">
        <div class="hero-badges">
          <span v-for="p in work.platforms" :key="p" class="platform-pill">{{ p }}</span>
          <span v-if="work.isOpenSource" class="os-badge">开源 · {{ work.license }}</span>
          <span v-else class="status-pill">{{ work.status }}</span>
        </div>

        <h1 class="work-title">{{ work.title }}</h1>
        <p class="work-tagline">{{ work.tagline }}</p>
        <p class="work-summary">{{ work.summary }}</p>

        <div class="hero-actions">
          <a
            v-for="(lnk, idx) in work.links"
            :key="lnk.href"
            :href="lnk.href"
            :download="lnk.download || undefined"
            :target="lnk.internal || lnk.download ? undefined : '_blank'"
            :rel="lnk.internal || lnk.download ? undefined : 'noopener noreferrer'"
            :class="idx === 0 ? 'btn-primary' : 'btn-glass'"
            @click="onLinkClick($event, lnk)"
          >
            {{ lnk.label }}
          </a>
        </div>
      </header>

      <!-- Studio Gallery Stage -->
      <section class="gallery-section" aria-label="作品界面画廊">
        <div
          class="studio-stage-aura"
          :style="{ background: `radial-gradient(ellipse at center, ${work.accentGlow || 'rgba(56,189,248,0.28)'}, transparent 70%)` }"
          aria-hidden="true"
        ></div>
        <div
          class="studio-stage conic-beam-card"
          :style="{
            '--work-accent': work.accentColor || '#38bdf8',
            '--work-glow': work.accentGlow || 'rgba(56, 189, 248, 0.28)'
          }"
          @click="lightboxOpen = true"
        >
          <WorkMediaFrame
            :work="work"
            :src="activeShot.src"
            :alt="activeShot.alt || work.title"
            :eager="true"
          >
            <span class="zoom-hint">点击放大查看高清画面</span>
          </WorkMediaFrame>
        </div>

        <div v-if="work.gallery && work.gallery.length > 1" class="gallery-tabs">
          <button
            v-for="(shot, idx) in work.gallery"
            :key="shot.src"
            type="button"
            class="gallery-tab"
            :class="{ active: activeIdx === idx }"
            @click="activeIdx = idx"
          >
            {{ shot.label }}
          </button>
        </div>
      </section>

      <!-- 2-Column Deep Dive + Sticky Specs -->
      <div class="detail-grid">
        <div class="detail-main">
          <section v-if="work.motivation && work.motivation.length" class="glass-card detail-card">
            <h2>设计初衷与背景</h2>
            <p v-for="(para, i) in work.motivation" :key="i" class="detail-p">
              {{ para }}
            </p>
          </section>

          <section v-if="work.highlights && work.highlights.length" class="glass-card detail-card">
            <h2>核心特性与体验细节</h2>
            <ul class="feature-list">
              <li v-for="item in work.highlights" :key="item">
                <span class="check-dot" aria-hidden="true">✓</span>
                <span>{{ item }}</span>
              </li>
            </ul>
          </section>

          <section v-if="work.architecture && work.architecture.length" class="glass-card detail-card">
            <h2>工程架构与实现亮点</h2>
            <ul class="arch-list">
              <li v-for="(item, idx) in work.architecture" :key="item">
                <span class="arch-num">{{ String(idx + 1).padStart(2, '0') }}</span>
                <span>{{ item }}</span>
              </li>
            </ul>
          </section>
        </div>

        <aside class="detail-aside">
          <div class="glass-card specs-card">
            <div class="specs-heading">作品规格 · Specs</div>

            <dl class="specs-list">
              <div>
                <dt>运行平台</dt>
                <dd>{{ work.platforms.join(' · ') }}</dd>
              </div>
              <div>
                <dt>当前版本</dt>
                <dd>{{ work.version }}</dd>
              </div>
              <div>
                <dt>发布年份</dt>
                <dd>{{ work.year }}</dd>
              </div>
              <div>
                <dt>授权与形态</dt>
                <dd>{{ work.license }}</dd>
              </div>
              <div>
                <dt>当前状态</dt>
                <dd>{{ work.status }}</dd>
              </div>
            </dl>

            <div class="specs-stack-wrap">
              <div class="specs-sublabel">核心技术栈</div>
              <div class="specs-stack">
                <span v-for="tech in work.stack" :key="tech" class="pill-tag">
                  {{ tech }}
                </span>
              </div>
            </div>

            <div class="specs-actions">
              <a
                v-for="(lnk, idx) in work.links"
                :key="`spec-${lnk.href}`"
                :href="lnk.href"
                :download="lnk.download || undefined"
                :target="lnk.internal || lnk.download ? undefined : '_blank'"
                :rel="lnk.internal || lnk.download ? undefined : 'noopener noreferrer'"
                :class="idx === 0 ? 'btn-primary full-btn' : 'btn-glass full-btn'"
                @click="onLinkClick($event, lnk)"
              >
                {{ lnk.label }}
              </a>
            </div>
          </div>
        </aside>
      </div>

      <!-- Prev / Next Work Switcher -->
      <nav class="work-pager" aria-label="上下作品切换">
        <a
          v-if="prevWork"
          :href="`/works/${prevWork.id}/`"
          class="glass-card pager-card"
          @click.prevent="$emit('select-work', prevWork.id)"
        >
          <span class="pager-dir">← 上一个作品</span>
          <strong>{{ prevWork.title }}</strong>
          <small>{{ prevWork.platforms.join(' · ') }}</small>
        </a>
        <div v-else></div>

        <a
          v-if="nextWork"
          :href="`/works/${nextWork.id}/`"
          class="glass-card pager-card pager-next"
          @click.prevent="$emit('select-work', nextWork.id)"
        >
          <span class="pager-dir">下一个作品 →</span>
          <strong>{{ nextWork.title }}</strong>
          <small>{{ nextWork.platforms.join(' · ') }}</small>
        </a>
        <div v-else></div>
      </nav>

      <div class="bottom-back">
        <button type="button" class="back-btn" @click="$emit('back')">
          ← 返回全部作品
        </button>
      </div>
    </div>

    <!-- High-Res Lightbox -->
    <Teleport to="body">
      <Transition name="modal-pop">
        <div
          v-if="lightboxOpen"
          class="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          @click.self="lightboxOpen = false"
        >
          <button
            type="button"
            class="lightbox-close"
            aria-label="关闭大图预览"
            @click="lightboxOpen = false"
          >
            关闭 ✕
          </button>
          <figure class="lightbox-figure">
            <img :src="activeShot.src" :alt="activeShot.alt || work.title" />
            <figcaption v-if="activeShot.label">{{ activeShot.label }}</figcaption>
          </figure>
        </div>
      </Transition>
    </Teleport>
  </article>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import WorkMediaFrame from './WorkMediaFrame.vue'

const props = defineProps({
  work: {
    type: Object,
    required: true
  },
  allWorks: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['back', 'select-work', 'navigate-link'])

const activeIdx = ref(0)
const lightboxOpen = ref(false)
const copied = ref(false)

watch(
  () => props.work.id,
  () => {
    activeIdx.value = 0
    lightboxOpen.value = false
  }
)

const activeShot = computed(() => {
  const list = props.work.gallery
  if (list && list.length) {
    return list[activeIdx.value] || list[0]
  }
  return { src: props.work.previewImage, label: props.work.title, alt: props.work.title }
})

const currentIndex = computed(() => props.allWorks.findIndex((w) => w.id === props.work.id))
const prevWork = computed(() => (currentIndex.value > 0 ? props.allWorks[currentIndex.value - 1] : null))
const nextWork = computed(() =>
  currentIndex.value >= 0 && currentIndex.value < props.allWorks.length - 1
    ? props.allWorks[currentIndex.value + 1]
    : null
)

function onLinkClick(event, lnk) {
  if (lnk.internal) {
    event.preventDefault()
    emit('navigate-link', lnk)
  }
}

async function copyShareUrl() {
  try {
    await navigator.clipboard.writeText(window.location.href)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    copied.value = false
  }
}

function handleKeydown(e) {
  if (e.key === 'Escape' && lightboxOpen.value) {
    lightboxOpen.value = false
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
</script>

<style scoped>
.work-detail-page {
  position: relative;
  z-index: 2;
  padding: 108px 0 84px;
}

.detail-container {
  max-width: 1080px;
}

.breadcrumb-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 32px;
}

.back-btn,
.share-btn {
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 550;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.back-btn:hover,
.share-btn:hover {
  border-color: var(--border-strong);
  background: var(--surface-hover);
}

.crumb-right {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.crumb-meta {
  font-size: 12.5px;
  color: var(--text-muted);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

/* Header */
.work-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 30px;
}

.work-hero::before {
  content: "";
  position: absolute;
  inset: -18px -28px;
  border-radius: 28px;
  background: radial-gradient(ellipse at 32% 45%, rgba(2, 3, 8, 0.72) 0%, rgba(2, 3, 8, 0.35) 60%, transparent 86%);
  filter: blur(24px);
  pointer-events: none;
  z-index: -1;
}

:root[data-theme='light'] .work-hero::before {
  background: radial-gradient(ellipse at 32% 45%, rgba(241, 245, 251, 0.88) 0%, rgba(241, 245, 251, 0.5) 62%, transparent 88%);
}

.hero-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.platform-pill {
  font-size: 11.5px;
  font-weight: 650;
  color: var(--accent-ice);
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.11);
  border: 1px solid rgba(56, 189, 248, 0.22);
}

.status-pill {
  font-size: 11.5px;
  font-weight: 550;
  color: var(--text-secondary);
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.work-title {
  margin: 0;
  font-size: clamp(30px, 4.4vw, 48px);
  font-weight: 740;
  letter-spacing: -0.035em;
  line-height: 1.15;
  color: var(--text-primary);
}

.work-tagline {
  margin: 0;
  font-size: 18px;
  font-weight: 500;
  color: var(--text-primary);
  opacity: 0.88;
}

.work-summary {
  margin: 0;
  max-width: 760px;
  font-size: 15px;
  line-height: 1.75;
  color: rgba(241, 245, 249, 0.88);
  text-shadow: 0 2px 14px rgba(2, 3, 8, 0.65);
}

:root[data-theme='light'] .work-summary {
  color: #1e293b;
  text-shadow: 0 1px 8px rgba(255, 255, 255, 0.9);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 8px;
}

/* Gallery Stage */
.gallery-section {
  position: relative;
  margin-bottom: 32px;
}

.studio-stage-aura {
  position: absolute;
  inset: -40px -24px;
  filter: blur(52px);
  pointer-events: none;
  opacity: 0.72;
  z-index: 0;
}

.studio-stage {
  position: relative;
  z-index: 1;
  width: 100%;
  border-radius: 22px;
  overflow: hidden;
  box-shadow: var(--card-shadow);
  cursor: zoom-in;
}

.studio-stage :deep(.media-frame) {
  border-radius: 22px;
  border-color: var(--border-strong);
}

.zoom-hint {
  position: absolute;
  right: 14px;
  bottom: 14px;
  padding: 5px 11px;
  border-radius: 999px;
  background: rgba(7, 8, 10, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #f4f4f6;
  font-size: 11.5px;
  font-weight: 550;
  backdrop-filter: blur(8px);
}

.gallery-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.gallery-tab {
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-secondary);
  font-size: 12.5px;
  font-weight: 550;
  transition: all 0.2s ease;
}

.gallery-tab:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.gallery-tab.active {
  background: var(--btn-primary-bg);
  border-color: var(--btn-primary-bg);
  color: var(--btn-primary-fg);
}

/* 2-Column Body */
.detail-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.38fr) minmax(0, 0.62fr);
  gap: 22px;
  align-items: start;
}

.detail-main {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.detail-card {
  padding: 26px 28px;
}

.detail-card h2 {
  margin: 0 0 14px;
  font-size: 18px;
  font-weight: 680;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.detail-p {
  margin: 0 0 12px;
  font-size: 14.5px;
  line-height: 1.78;
  color: var(--text-secondary);
}

.detail-p:last-child {
  margin-bottom: 0;
}

.feature-list,
.arch-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.feature-list li,
.arch-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 14px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.check-dot {
  color: var(--accent-green);
  font-weight: 700;
  flex-shrink: 0;
}

.arch-num {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--accent-ice);
  padding: 2px 7px;
  border-radius: 6px;
  background: rgba(56, 189, 248, 0.1);
  flex-shrink: 0;
  margin-top: 2px;
}

/* Sticky Specs Card */
.detail-aside {
  position: sticky;
  top: 84px;
}

.specs-card {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.specs-heading {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--accent-ice);
}

.specs-list {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.specs-list div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border);
  font-size: 13px;
}

.specs-list dt {
  color: var(--text-muted);
  flex-shrink: 0;
}

.specs-list dd {
  margin: 0;
  text-align: right;
  font-weight: 550;
  color: var(--text-primary);
}

.specs-sublabel {
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.specs-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.specs-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.full-btn {
  width: 100%;
}

/* Pager */
.work-pager {
  margin-top: 34px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.pager-card {
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.pager-card:hover {
  transform: translateY(-2px);
}

.pager-next {
  text-align: right;
  align-items: flex-end;
}

.pager-dir {
  font-size: 12px;
  font-weight: 600;
  color: var(--accent-ice);
}

.pager-card strong {
  font-size: 16px;
  color: var(--text-primary);
}

.pager-card small {
  font-size: 12px;
  color: var(--text-muted);
}

.bottom-back {
  margin-top: 26px;
  display: flex;
  justify-content: center;
}

/* Lightbox */
.lightbox-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(5, 6, 9, 0.9);
  backdrop-filter: blur(16px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px;
}

.lightbox-close {
  position: fixed;
  top: 22px;
  right: 24px;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
}

.lightbox-figure {
  margin: 0;
  max-width: 92vw;
  max-height: 86vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.lightbox-figure img {
  max-width: 100%;
  max-height: 80vh;
  border-radius: 14px;
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.6);
}

.lightbox-figure figcaption {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.78);
}

@media (max-width: 900px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
  .detail-aside {
    position: static;
  }
}

@media (max-width: 640px) {
  .work-detail-page {
    padding: 96px 0 64px;
  }
  .studio-stage.is-contain-stage {
    padding: 14px;
  }
  .work-pager {
    grid-template-columns: 1fr;
  }
  .pager-next {
    text-align: left;
    align-items: flex-start;
  }
}
</style>
