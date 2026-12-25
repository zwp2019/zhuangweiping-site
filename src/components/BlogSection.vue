<template>
  <section id="blog" class="section">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-eyebrow">Engineering Notes</span>
        <h2 class="section-title">技术笔记 · 真实工程拆解与实践记录</h2>
        <p class="section-subtitle">
          记录一线工程与独立开发里的真实问题拆解：每篇文章均配有拓扑架构图、关键代码与实测调优对比，点击进入完整阅读页。
        </p>
      </div>

      <div class="glass-card blog-shell reveal" @pointermove="handleCardMouseMove">
        <!-- Toolbar: category filter pills + search -->
        <div class="blog-toolbar">
          <div class="filter-pills" role="tablist" aria-label="博文分类筛选">
            <button
              v-for="cat in categories"
              :key="cat"
              type="button"
              role="tab"
              :aria-selected="selectedCategory === cat"
              class="filter-pill"
              :class="{ active: selectedCategory === cat }"
              @click="selectedCategory = cat"
            >
              {{ cat }}
            </button>
          </div>

          <div class="search-box">
            <input
              v-model="searchQuery"
              type="search"
              class="search-input"
              placeholder="搜索博文标题或技术关键词（如 Netty / SwiftUI）"
              aria-label="搜索技术博文"
            />
          </div>
        </div>

        <!-- 2-column responsive illustrated blog grid -->
        <TransitionGroup
          v-if="filteredArticles.length"
          name="blog-list"
          tag="div"
          class="blog-grid"
        >
          <a
            v-for="(article, idx) in filteredArticles"
            :key="article.id"
            :href="`/blog/${article.id}/`"
            class="article-card tilt-3d"
            @click.prevent="$emit('open-article', article.id)"
            @pointermove="articleTilt.onPointerMove"
            @pointerleave="articleTilt.onPointerLeave"
          >
            <div v-if="article.coverImage" class="article-thumb-wrap">
              <img
                :src="article.coverImage"
                :alt="article.title"
                class="article-thumb"
                loading="lazy"
              />
              <span class="thumb-badge">{{ article.group }} · {{ article.tag }}</span>
            </div>

            <div class="article-content">
              <div class="article-top">
                <span class="article-index">{{ String(idx + 1).padStart(2, '0') }}</span>
                <span class="article-date">{{ article.date }} · {{ article.readTime }}</span>
              </div>

              <h3 class="article-title">{{ article.title }}</h3>
              <p class="article-excerpt">{{ article.excerpt }}</p>

              <div class="article-footer">
                <div class="article-tags">
                  <span v-for="t in article.tags" :key="t" class="pill-tag">{{ t }}</span>
                </div>
                <span class="read-more">图文全文 →</span>
              </div>
            </div>
          </a>
        </TransitionGroup>

        <div v-else class="empty-state">
          未找到匹配「{{ searchQuery }}」的博文，换个关键词试试。
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { createTilt3D } from '../composables/useTilt3D.js'

const articleTilt = createTilt3D({ maxTilt: 3.5, perspective: 1100, scale: 1.008, lift: 3 })

const props = defineProps({
  articles: {
    type: Array,
    required: true
  }
})

defineEmits(['open-article'])

const categories = ['全部', '后端架构', '前端与3D', '移动端与小程序', 'AI 与运维']
const selectedCategory = ref('全部')
const searchQuery = ref('')

const filteredArticles = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return props.articles.filter((article) => {
    const matchCategory =
      selectedCategory.value === '全部' || article.group === selectedCategory.value
    if (!matchCategory) return false
    if (!q) return true
    const haystack = [
      article.title,
      article.excerpt,
      article.tag,
      article.group,
      ...(article.tags || [])
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })
})

function handleCardMouseMove(e) {
  const card = e.currentTarget
  const rect = card.getBoundingClientRect()
  card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`)
  card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`)
}
</script>

<style scoped>
.blog-shell {
  padding: 28px;
}

.blog-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 22px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--border);
}

.filter-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-pill {
  padding: 6px 13px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-secondary);
  background: var(--surface-subtle);
  border: 1px solid var(--border);
  transition: all 0.2s ease;
}

.filter-pill:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.filter-pill.active {
  color: var(--btn-primary-fg);
  background: var(--btn-primary-bg);
  border-color: var(--btn-primary-bg);
}

.search-box {
  min-width: 260px;
  flex: 0 1 320px;
}

.search-input {
  width: 100%;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--text-primary);
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s ease;
}

.search-input::placeholder {
  color: var(--text-muted);
}

.search-input:focus {
  border-color: var(--accent-ice);
}

.blog-grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.article-card {
  text-align: left;
  width: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 18px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: inherit;
  overflow: hidden;
  transition: background-color 0.25s ease, border-color 0.25s ease, transform 0.35s var(--ease-out-expo), box-shadow 0.35s ease;
}

.article-card:hover {
  background: var(--surface-hover);
  border-color: var(--border-strong);
  box-shadow: var(--card-shadow);
  transform: translateY(-2px);
}

.article-thumb-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-bottom: 1px solid var(--border);
}

.article-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
  transition: scale 0.35s ease;
}

.article-card:hover .article-thumb {
  scale: 1.02;
}

.thumb-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 4px 11px;
  border-radius: 999px;
  background: rgba(11, 16, 27, 0.84);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: #f8fafc;
  font-size: 11.5px;
  font-weight: 600;
}

.article-content {
  padding: 18px 20px 20px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.article-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.article-index {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  font-weight: 700;
  color: var(--accent-ice);
}

.article-date {
  font-size: 11.5px;
  color: var(--text-muted);
}

.article-title {
  margin: 0 0 8px;
  font-size: 16.5px;
  font-weight: 650;
  line-height: 1.4;
  color: var(--text-primary);
}

.article-excerpt {
  margin: 0 0 16px;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.article-footer {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.article-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.read-more {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
}

.article-card:hover .read-more {
  color: var(--accent-ice);
}

.empty-state {
  padding: 36px;
  text-align: center;
  font-size: 14px;
  color: var(--text-muted);
}

@media (max-width: 860px) {
  .blog-grid {
    grid-template-columns: 1fr;
  }
  .search-box {
    width: 100%;
    flex: 1 1 100%;
  }
}
</style>
