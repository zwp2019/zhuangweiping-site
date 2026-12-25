<template>
  <section id="works" class="section works-section">
    <div class="container">
      <div class="works-head">
        <div class="section-header works-header-copy">
          <span class="section-eyebrow">Selected Works &amp; Open Source</span>
          <h2 class="section-title">精选作品与开源产出</h2>
          <p class="section-subtitle">
            全幅 16:9 高清无裁切展台与 3D 全息空间展廊双模式切换；点击任意作品进入独立详情页查看架构拆解与直达下载。
          </p>
        </div>

        <div class="works-toolbar">
          <div class="category-bar" role="tablist" aria-label="作品分类筛选">
            <button
              v-for="cat in categories"
              :key="cat.id"
              type="button"
              role="tab"
              :aria-selected="activeCategory === cat.id"
              class="cat-pill"
              :class="{ active: activeCategory === cat.id }"
              @click="activeCategory = cat.id"
            >
              <span>{{ cat.label }}</span>
              <span class="cat-count hud-mono">{{ getCategoryCount(cat.id) }}</span>
            </button>
          </div>

          <div class="view-switcher" role="group" aria-label="作品展示模式">
            <button
              type="button"
              class="view-btn"
              :class="{ active: currentView === 'bento' }"
              @click="setView('bento')"
            >
              ⊞ 空间 Bento
            </button>
            <button
              type="button"
              class="view-btn"
              :class="{ active: currentView === 'carousel3d' }"
              @click="setView('carousel3d')"
            >
              ◈ 3D 展廊
            </button>
          </div>
        </div>
      </div>

      <!-- Mode A: 3D Spatial Coverflow Carousel -->
      <Transition name="tab-slide" mode="out-in">
        <WorksCarousel3D
          v-if="currentView === 'carousel3d'"
          key="carousel3d"
          :works="filteredWorks"
          @open-work="$emit('open-work', $event)"
          @navigate-link="$emit('navigate-link', $event)"
        />

        <!-- Mode B: Spacious Zero-Crop 2-Column Spatial Bento -->
        <div v-else key="bento" class="bento-stack">
          <!-- Hero Featured Split Card when viewing all -->
          <article
            v-if="activeCategory === 'all' && heroWork"
            class="glass-card bento-hero conic-beam-card tilt-3d"
            :style="{
              '--work-accent': heroWork.accentColor || '#38bdf8',
              '--work-glow': heroWork.accentGlow || 'rgba(56, 189, 248, 0.28)'
            }"
            tabindex="0"
            role="link"
            :aria-label="`查看 ${heroWork.title} 详情`"
            @click="$emit('open-work', heroWork.id)"
            @keydown.enter.self="$emit('open-work', heroWork.id)"
            @pointermove="tiltHero.onPointerMove"
            @pointerleave="tiltHero.onPointerLeave"
          >
            <div class="bento-hero-copy">
              <div class="meta-row">
                <span class="work-index hud-mono">01 / FEATURED</span>
                <span v-for="p in heroWork.platforms" :key="p" class="platform-pill">{{ p }}</span>
                <span v-if="heroWork.isOpenSource" class="os-badge">开源 · {{ heroWork.license }}</span>
                <span v-else class="status-pill">{{ heroWork.status }}</span>
              </div>

              <h3 class="hero-work-title">{{ heroWork.title }}</h3>
              <p class="hero-work-tagline">{{ heroWork.tagline }}</p>

              <ul class="hero-highlights">
                <li v-for="point in heroWork.highlights.slice(0, 3)" :key="point">
                  <span class="hl-check" aria-hidden="true">✓</span>
                  <span>{{ point }}</span>
                </li>
              </ul>

              <div class="hero-work-actions">
                <a
                  v-if="heroWork.links[0]"
                  :href="heroWork.links[0].href"
                  :download="heroWork.links[0].download || undefined"
                  :target="heroWork.links[0].internal || heroWork.links[0].download ? undefined : '_blank'"
                  :rel="heroWork.links[0].internal || heroWork.links[0].download ? undefined : 'noopener noreferrer'"
                  class="btn-primary"
                  @click="onActionClick($event, heroWork.links[0])"
                >
                  {{ heroWork.links[0].label }}
                </a>
                <button
                  type="button"
                  class="btn-glass"
                  @click.stop="$emit('open-work', heroWork.id)"
                >
                  查看作品详情 →
                </button>
                <a
                  v-if="heroWork.links[1]"
                  :href="heroWork.links[1].href"
                  :download="heroWork.links[1].download || undefined"
                  :target="heroWork.links[1].internal || heroWork.links[1].download ? undefined : '_blank'"
                  :rel="heroWork.links[1].internal || heroWork.links[1].download ? undefined : 'noopener noreferrer'"
                  class="quick-inline-link"
                  @click="onActionClick($event, heroWork.links[1])"
                >
                  {{ heroWork.links[1].label }}
                </a>
              </div>
            </div>

            <div class="bento-hero-media">
              <div
                class="media-aura"
                :style="{ background: `radial-gradient(ellipse at center, ${heroWork.accentGlow || 'rgba(56,189,248,0.28)'}, transparent 70%)` }"
                aria-hidden="true"
              ></div>
              <WorkMediaFrame :work="heroWork" :eager="true">
                <span v-if="heroWork.gallery.length > 1" class="gallery-chip">
                  {{ heroWork.gallery.length }} 张画面
                </span>
              </WorkMediaFrame>
            </div>
          </article>

          <!-- Spacious 2-Column Zero-Crop Gallery Grid -->
          <div class="bento-grid">
            <article
              v-for="(work, wIdx) in gridWorks"
              :key="work.id"
              class="glass-card work-card tilt-3d"
              :style="{
                '--work-accent': work.accentColor || '#38bdf8',
                '--work-glow': work.accentGlow || 'rgba(56, 189, 248, 0.24)'
              }"
              tabindex="0"
              role="link"
              :aria-label="`查看 ${work.title} 详情`"
              @click="$emit('open-work', work.id)"
              @keydown.enter.self="$emit('open-work', work.id)"
              @pointermove="tiltCard.onPointerMove"
              @pointerleave="tiltCard.onPointerLeave"
            >
              <WorkMediaFrame :work="work">
                <span v-if="work.gallery.length > 1" class="gallery-chip">
                  {{ work.gallery.length }} 张画面
                </span>
              </WorkMediaFrame>

              <div class="card-body">
                <div class="meta-row">
                  <span class="work-index hud-mono">{{ String(activeCategory === 'all' ? wIdx + 2 : wIdx + 1).padStart(2, '0') }}</span>
                  <span v-for="p in work.platforms" :key="p" class="platform-pill">{{ p }}</span>
                  <span v-if="work.isOpenSource" class="os-badge">开源 · {{ work.license }}</span>
                  <span v-else class="status-pill">{{ work.status }}</span>
                </div>

                <h3 class="card-title">{{ work.title }}</h3>
                <p class="card-desc">{{ work.summary }}</p>

                <div class="card-footer">
                  <div class="card-stack">
                    <span v-for="tech in work.stack.slice(0, 3)" :key="tech" class="pill-tag">
                      {{ tech }}
                    </span>
                  </div>
                  <div class="card-links">
                    <a
                      v-if="work.links[0]"
                      :href="work.links[0].href"
                      :download="work.links[0].download || undefined"
                      :target="work.links[0].internal || work.links[0].download ? undefined : '_blank'"
                      :rel="work.links[0].internal || work.links[0].download ? undefined : 'noopener noreferrer'"
                      class="quick-inline-link"
                      @click="onActionClick($event, work.links[0])"
                    >
                      {{ work.links[0].label }}
                    </a>
                    <span class="detail-cue">详情 →</span>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </Transition>
    </div>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { createTilt3D } from '../composables/useTilt3D.js'
import WorkMediaFrame from './WorkMediaFrame.vue'
import WorksCarousel3D from './WorksCarousel3D.vue'

const tiltHero = createTilt3D({ maxTilt: 2.5, perspective: 1400, scale: 1.004, lift: 3 })
const tiltCard = createTilt3D({ maxTilt: 4.5, perspective: 1100, scale: 1.01, lift: 4 })

const props = defineProps({
  categories: {
    type: Array,
    required: true
  },
  works: {
    type: Array,
    required: true
  },
  viewMode: {
    type: String,
    default: 'bento'
  }
})

const emit = defineEmits(['open-work', 'navigate-link', 'update:viewMode'])

const activeCategory = ref('all')
const currentView = ref(props.viewMode || 'bento')

watch(
  () => props.viewMode,
  (val) => {
    if (val === 'bento' || val === 'carousel3d') {
      currentView.value = val
    }
  }
)

function setView(mode) {
  currentView.value = mode
  emit('update:viewMode', mode)
}

function getCategoryCount(catId) {
  if (catId === 'all') return props.works.length
  return props.works.filter((w) => w.categories.includes(catId)).length
}

const heroWork = computed(() => props.works.find((w) => w.featured === 'hero') || props.works[0])

const filteredWorks = computed(() => {
  if (activeCategory.value === 'all') return props.works
  return props.works.filter((w) => w.categories.includes(activeCategory.value))
})

const gridWorks = computed(() => {
  if (activeCategory.value === 'all') {
    return props.works.filter((w) => w.id !== heroWork.value?.id)
  }
  return filteredWorks.value
})

function onActionClick(event, link) {
  event.stopPropagation()
  if (link.internal) {
    event.preventDefault()
    emit('navigate-link', link)
  }
}
</script>

<style scoped>
.works-section {
  padding-top: 52px;
}

.works-head {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 28px;
}

.works-header-copy {
  margin-bottom: 0;
}

.works-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.category-bar,
.view-switcher {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 5px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--border);
  backdrop-filter: blur(12px);
}

.cat-pill,
.view-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 999px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 550;
  transition: all 0.2s ease;
}

.cat-pill:hover,
.view-btn:hover {
  color: var(--text-primary);
}

.cat-pill.active,
.view-btn.active {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-fg);
}

.cat-count {
  font-size: 11px;
  opacity: 0.68;
}

.bento-stack {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Hero Featured Split Card */
.bento-hero {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  gap: 28px;
  padding: 26px;
  align-items: center;
  cursor: pointer;
}

.bento-hero-copy {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.hero-work-title {
  margin: 0;
  font-size: clamp(24px, 2.7vw, 32px);
  font-weight: 740;
  letter-spacing: -0.03em;
  line-height: 1.2;
  color: var(--text-primary);
}

.hero-work-tagline {
  margin: 0;
  font-size: 15px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.hero-highlights {
  list-style: none;
  margin: 2px 0 4px;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hero-highlights li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--text-secondary);
}

.hl-check {
  color: var(--accent-green);
  font-weight: 700;
  flex-shrink: 0;
}

.hero-work-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  margin-top: 6px;
}

/* Spacious 2-Column Zero-Crop Gallery Grid */
.bento-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.work-card {
  display: flex;
  flex-direction: column;
  padding: 18px;
  cursor: pointer;
}

.bento-hero:hover :deep(.frame-img),
.work-card:hover :deep(.frame-img) {
  transform: scale(1.02);
}

.work-card:hover :deep(.fluent-dock) {
  transform: scale(1.02);
}

.gallery-chip {
  position: absolute;
  right: 10px;
  bottom: 10px;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(3, 5, 10, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: #f8fafc;
  font-size: 11px;
  font-weight: 600;
  backdrop-filter: blur(8px);
}

.card-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 16px 4px 2px;
}

.meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.bento-hero-media {
  position: relative;
}

.media-aura {
  position: absolute;
  inset: -14%;
  filter: blur(36px);
  pointer-events: none;
  z-index: 0;
  opacity: 0.72;
}

.bento-hero-media :deep(.media-frame) {
  position: relative;
  z-index: 1;
}

.work-index {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--work-accent, var(--accent-ice));
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.work-card:hover {
  border-color: var(--work-accent, var(--border-strong));
}

.platform-pill {
  font-size: 11px;
  font-weight: 650;
  color: var(--accent-ice);
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.11);
  border: 1px solid rgba(56, 189, 248, 0.24);
}

.status-pill {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-secondary);
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.card-title {
  margin: 10px 0 6px;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.card-desc {
  margin: 0 0 16px;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--border);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
}

.card-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.card-links {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-left: auto;
}

.quick-inline-link {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--accent-ice);
  white-space: nowrap;
}

.quick-inline-link:hover {
  text-decoration: underline;
}

.detail-cue {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  transition: transform 0.2s ease, color 0.2s ease;
}

.work-card:hover .detail-cue {
  color: var(--accent-ice);
  transform: translateX(2px);
}

@media (max-width: 1024px) {
  .bento-hero {
    grid-template-columns: 1fr;
    gap: 22px;
  }
}

@media (max-width: 780px) {
  .bento-grid {
    grid-template-columns: 1fr;
  }
  .bento-hero {
    padding: 18px;
  }
  .category-bar,
  .view-switcher {
    border-radius: 16px;
  }
}
</style>
