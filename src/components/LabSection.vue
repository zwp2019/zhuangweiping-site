<template>
  <section id="lab" class="section">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-eyebrow">Featured Works &amp; Open Source</span>
        <h2 class="section-title">精选作品与工程履历</h2>
        <p class="section-subtitle">
          全栈独立产品、开源桌面工具与自研 App 真实沉淀；点击任意作品卡片可查看架构拆解与直达体验。
        </p>
      </div>

      <!-- 2-column Featured Works grid -->
      <div class="lab-grid">
        <article
          v-for="(item, index) in labItems"
          :key="item.id"
          class="glass-card lab-card tilt-3d reveal"
          tabindex="0"
          role="button"
          :aria-label="`查看 ${item.title} 详情`"
          :style="{ transitionDelay: `${index * 60}ms` }"
          @click="openCaseModal(item)"
          @keydown.enter.self="openCaseModal(item)"
          @pointermove="labTilt.onPointerMove"
          @pointerleave="labTilt.onPointerLeave"
        >
          <div v-if="item.previewImage" class="lab-preview-wrap">
            <img
              :src="item.previewImage"
              :alt="item.title"
              :class="{ 'is-contain': item.previewFit === 'contain' }"
              loading="lazy"
            />
            <span v-if="item.gallery && item.gallery.length > 1" class="multi-badge">
              {{ item.gallery.length }} 组画面
            </span>
          </div>

          <div class="lab-top">
            <span class="lab-tag">{{ item.tag }}</span>
            <span class="lab-status">{{ item.status }}</span>
          </div>

          <h3 class="lab-title">{{ item.title }}</h3>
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
                :download="lnk.download || undefined"
                :target="lnk.internal || lnk.download ? undefined : '_blank'"
                :rel="lnk.internal || lnk.download ? undefined : 'noopener noreferrer'"
                class="lab-link"
                @click.stop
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
              @click.stop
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

    <!-- Interactive Case-Study Detail Modal -->
    <Teleport to="body">
      <Transition name="modal-pop">
        <div
          v-if="selectedItem"
          class="case-modal-backdrop"
          role="dialog"
          aria-modal="true"
          @click.self="closeCaseModal"
        >
          <div class="case-modal-card">
            <div class="case-modal-bar">
              <div class="case-modal-badges">
                <span class="lab-tag">{{ selectedItem.tag }}</span>
                <span class="lab-status">{{ selectedItem.status }}</span>
              </div>
              <button type="button" class="case-modal-close" @click="closeCaseModal">
                关闭 ✕
              </button>
            </div>

            <div class="case-modal-body">
              <div class="case-modal-media">
                <div class="case-modal-stage">
                  <img
                    :src="activeMediaSrc"
                    :alt="selectedItem.title"
                    :class="{ 'is-contain': selectedItem.previewFit === 'contain' }"
                  />
                </div>

                <div
                  v-if="selectedItem.gallery && selectedItem.gallery.length > 1"
                  class="case-gallery-switch"
                >
                  <button
                    v-for="(shot, idx) in selectedItem.gallery"
                    :key="shot.src"
                    type="button"
                    class="gallery-switch-btn"
                    :class="{ active: activeGalleryIdx === idx }"
                    @click="activeGalleryIdx = idx"
                  >
                    {{ shot.label }}
                  </button>
                </div>
              </div>

              <div class="case-modal-info">
                <h3 class="case-modal-title">{{ selectedItem.title }}</h3>
                <p class="case-modal-desc">{{ selectedItem.summary }}</p>

                <div v-if="selectedItem.highlights && selectedItem.highlights.length" class="case-highlights">
                  <div class="highlights-label">核心架构与产品亮点</div>
                  <ul>
                    <li v-for="point in selectedItem.highlights" :key="point">
                      <span class="hl-dot" aria-hidden="true">✓</span>
                      <span>{{ point }}</span>
                    </li>
                  </ul>
                </div>

                <div class="case-modal-stack">
                  <span v-for="tech in selectedItem.stack" :key="tech" class="pill-tag">
                    {{ tech }}
                  </span>
                </div>

                <div class="case-modal-actions">
                  <template v-if="selectedItem.links && selectedItem.links.length">
                    <a
                      v-for="(lnk, i) in selectedItem.links"
                      :key="lnk.href"
                      :href="lnk.href"
                      :download="lnk.download || undefined"
                      :target="lnk.internal || lnk.download ? undefined : '_blank'"
                      :rel="lnk.internal || lnk.download ? undefined : 'noopener noreferrer'"
                      :class="i === 0 ? 'btn-primary' : 'btn-glass'"
                      @click="lnk.internal && closeCaseModal()"
                    >
                      {{ lnk.label }}
                    </a>
                  </template>
                  <a
                    v-else-if="selectedItem.href"
                    :href="selectedItem.href"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn-primary"
                  >
                    {{ selectedItem.linkLabel || '访问项目 ↗' }}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { createTilt3D } from '../composables/useTilt3D.js'

const labTilt = createTilt3D({ maxTilt: 6, perspective: 950, scale: 1.012, lift: 4 })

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

const selectedItem = ref(null)
const activeGalleryIdx = ref(0)

const activeMediaSrc = computed(() => {
  if (!selectedItem.value) return ''
  const g = selectedItem.value.gallery
  if (g && g.length) {
    return g[activeGalleryIdx.value]?.src || g[0].src
  }
  return selectedItem.value.previewImage || ''
})

function openCaseModal(item) {
  selectedItem.value = item
  activeGalleryIdx.value = 0
}

function closeCaseModal() {
  selectedItem.value = null
}

function handleKeydown(e) {
  if (e.key === 'Escape' && selectedItem.value) {
    closeCaseModal()
  }
}

function handleCardMouseMove(e) {
  const card = e.currentTarget
  const rect = card.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  card.style.setProperty('--mouse-x', `${x}px`)
  card.style.setProperty('--mouse-y', `${y}px`)
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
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
  padding: 20px 22px 22px;
  cursor: pointer;
}

.lab-preview-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--border);
  background: radial-gradient(circle at 50% 45%, rgba(125, 211, 252, 0.12), var(--bg-elevated) 78%);
  margin-bottom: 16px;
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

.multi-badge {
  position: absolute;
  right: 10px;
  bottom: 10px;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(8, 12, 24, 0.82);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: #f8fafc;
  font-size: 11px;
  font-weight: 600;
  backdrop-filter: blur(8px);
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
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.lab-summary {
  margin: 0 0 18px;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.lab-footer {
  margin-top: auto;
  display: flex;
  flex-wrap: wrap;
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

.lab-link:hover {
  text-decoration: underline;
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

/* Case-Study Modal */
.case-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: rgba(5, 6, 10, 0.8);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.case-modal-card {
  width: 100%;
  max-width: 980px;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 24px;
  background: var(--modal-bg);
  border: 1px solid var(--border-strong);
  box-shadow: 0 32px 96px rgba(0, 0, 0, 0.56);
}

.case-modal-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 16px 24px;
  border-bottom: 1px solid var(--border);
}

.case-modal-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.case-modal-close {
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--surface-subtle);
  color: var(--text-primary);
  font-size: 12.5px;
  font-weight: 600;
}

.case-modal-body {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  gap: 28px;
  padding: 24px;
  align-items: start;
}

.case-modal-stage {
  aspect-ratio: 16 / 9;
  width: 100%;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid var(--border);
  background: radial-gradient(circle at 50% 45%, rgba(125, 211, 252, 0.14), #080b14 82%);
}

.case-modal-stage img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.case-modal-stage img.is-contain {
  object-fit: contain;
  padding: 14px;
}

.case-gallery-switch {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.gallery-switch-btn {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 600;
}

.gallery-switch-btn.active {
  background: var(--btn-primary-bg);
  border-color: var(--btn-primary-bg);
  color: var(--btn-primary-fg);
}

.case-modal-title {
  margin: 0 0 10px;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.case-modal-desc {
  margin: 0 0 18px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-secondary);
}

.case-highlights {
  margin-bottom: 18px;
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.highlights-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--accent-ice);
  margin-bottom: 10px;
}

.case-highlights ul {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.case-highlights li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--text-primary);
}

.hl-dot {
  color: var(--accent-green);
  font-weight: 700;
  flex-shrink: 0;
}

.case-modal-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 20px;
}

.case-modal-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

@media (max-width: 960px) {
  .lab-grid,
  .work-rows,
  .case-modal-body {
    grid-template-columns: 1fr;
  }
}
</style>
