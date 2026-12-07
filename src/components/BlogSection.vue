<template>
  <section id="blog" class="section">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-eyebrow">Engineering Blog</span>
        <h2 class="section-title">全栈技术博文与实战笔记</h2>
        <p class="section-subtitle">
          记录 7 年一线工程里的真实问题拆解：高并发物联网、MySQL 调优、信创迁移、Vue 3D 与移动端 AI 开发。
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

        <!-- 2-column responsive blog grid -->
        <div v-if="filteredArticles.length" class="blog-grid">
          <button
            v-for="(article, idx) in filteredArticles"
            :key="article.id"
            type="button"
            class="article-card"
            @click="activeArticle = article"
          >
            <div class="article-top">
              <span class="article-index">{{ String(idx + 1).padStart(2, '0') }}</span>
              <span class="article-tag">{{ article.group }} · {{ article.tag }}</span>
              <span class="article-date">{{ article.date }} · {{ article.readTime }}</span>
            </div>

            <h3 class="article-title">{{ article.title }}</h3>
            <p class="article-excerpt">{{ article.excerpt }}</p>

            <div class="article-footer">
              <div class="article-tags">
                <span v-for="t in article.tags" :key="t" class="pill-tag">{{ t }}</span>
              </div>
              <span class="read-more">阅读全文 →</span>
            </div>
          </button>
        </div>

        <div v-else class="empty-state">
          未找到匹配「{{ searchQuery }}」的博文，换个关键词试试。
        </div>
      </div>
    </div>

    <!-- Rich Dual-Theme Article Reader Modal -->
    <Teleport to="body">
      <div
        v-if="activeArticle"
        class="modal-backdrop"
        role="dialog"
        aria-modal="true"
        @click.self="activeArticle = null"
      >
        <div class="modal-card">
          <div class="modal-top">
            <span class="article-tag">
              {{ activeArticle.group }} · {{ activeArticle.tag }} · {{ activeArticle.date }}
            </span>
            <button type="button" class="modal-close" aria-label="关闭" @click="activeArticle = null">
              ✕
            </button>
          </div>

          <h3 class="modal-title">{{ activeArticle.title }}</h3>

          <div class="modal-tags">
            <span v-for="t in activeArticle.tags" :key="t" class="pill-tag">{{ t }}</span>
          </div>

          <div class="modal-body">
            <section v-for="(sec, i) in activeArticle.sections" :key="i" class="modal-section">
              <h4 v-if="sec.heading">{{ sec.heading }}</h4>
              <p v-for="(para, j) in sec.paragraphs || []" :key="`p-${j}`">{{ para }}</p>
              <ul v-if="sec.bullets && sec.bullets.length">
                <li v-for="(b, k) in sec.bullets" :key="`b-${k}`">{{ b }}</li>
              </ul>
              <pre v-if="sec.code" class="code-block"><code>{{ sec.code }}</code></pre>
            </section>
          </div>
        </div>
      </div>
    </Teleport>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  articles: {
    type: Array,
    required: true
  }
})

const categories = ['全部', '后端架构', '前端与3D', '移动端与小程序', 'AI 与运维']
const selectedCategory = ref('全部')
const searchQuery = ref('')
const activeArticle = ref(null)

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

function handleKeydown(e) {
  if (e.key === 'Escape' && activeArticle.value) {
    activeArticle.value = null
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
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
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.article-card {
  text-align: left;
  width: 100%;
  display: flex;
  flex-direction: column;
  padding: 20px;
  border-radius: 16px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: inherit;
  transition: background-color 0.25s ease, border-color 0.25s ease, transform 0.25s ease;
}

.article-card:hover {
  background: var(--surface-hover);
  border-color: var(--border-strong);
  transform: translateY(-2px);
}

.article-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.article-index {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  font-weight: 700;
  color: var(--accent-ice);
}

.article-tag {
  font-size: 11.5px;
  font-weight: 650;
  color: var(--accent-ice);
}

.article-date {
  margin-left: auto;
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

/* Reader Modal */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 75;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(5, 6, 10, 0.76);
  backdrop-filter: blur(14px);
}

.modal-card {
  width: 100%;
  max-width: 720px;
  max-height: 84vh;
  overflow-y: auto;
  padding: 30px;
  border-radius: 22px;
  background: var(--modal-bg);
  border: 1px solid var(--border-strong);
  box-shadow: 0 32px 90px rgba(0, 0, 0, 0.55);
}

.modal-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.modal-close {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid var(--border-strong);
  background: var(--surface-subtle);
  color: var(--text-primary);
}

.modal-title {
  margin: 0 0 14px;
  font-size: 22px;
  line-height: 1.35;
  color: var(--text-primary);
}

.modal-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border);
}

.modal-section {
  margin-bottom: 20px;
}

.modal-section h4 {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 650;
  color: var(--text-primary);
}

.modal-section p {
  margin: 0 0 10px;
  font-size: 14.5px;
  line-height: 1.75;
  color: var(--text-secondary);
}

.modal-section ul {
  margin: 0 0 12px;
  padding-left: 18px;
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 1.75;
}

.code-block {
  margin: 10px 0 0;
  padding: 14px 16px;
  border-radius: 12px;
  background: var(--code-bg);
  border: 1px solid var(--border);
  overflow-x: auto;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--text-primary);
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
