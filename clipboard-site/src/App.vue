<template>
  <div class="page-shell">
    <!-- Ambient radial parallax glow -->
    <div class="ambient-backdrop" aria-hidden="true">
      <div class="ambient-glow glow-a"></div>
      <div class="ambient-glow glow-b"></div>
      <div class="ambient-grid"></div>
    </div>

    <!-- Sticky Frosted Navbar -->
    <header class="site-nav" :class="{ scrolled: isScrolled }">
      <div class="container nav-inner">
        <a href="#top" class="brand">
          <img :src="'./icon.png'" alt="Clipboard Board Icon" class="brand-icon" />
          <span class="brand-text">
            <strong>Clipboard Board</strong>
            <small>for macOS</small>
          </span>
        </a>

        <nav class="nav-links" aria-label="Primary Navigation">
          <a href="#interactive-board">{{ t.nav.board }}</a>
          <a href="#features">{{ t.nav.features }}</a>
          <a href="#screenshots">{{ t.nav.screenshots }}</a>
          <a href="#pricing">{{ t.nav.pricing }}</a>
          <a href="#faq">{{ t.nav.faq }}</a>
        </nav>

        <div class="nav-actions">
          <button
            type="button"
            class="icon-pill"
            @click="lang = lang === 'zh' ? 'en' : 'zh'"
            :aria-label="lang === 'zh' ? 'Switch to English' : '切换为中文'"
          >
            {{ lang === 'zh' ? 'EN' : '中文' }}
          </button>
          <button
            type="button"
            class="icon-pill"
            @click="toggleTheme"
            :aria-label="theme === 'dark' ? t.nav.toLight : t.nav.toDark"
          >
            <span>{{ theme === 'dark' ? '☀️' : '🌙' }}</span>
            <span class="pill-label">{{ theme === 'dark' ? t.nav.light : t.nav.dark }}</span>
          </button>
          <a href="#pricing" class="nav-cta">{{ t.nav.cta }}</a>
        </div>
      </div>
    </header>

    <main id="top">
      <!-- Hero + Interactive macOS Board -->
      <section class="hero-section">
        <div class="container">
          <div class="hero-copy" data-parallax="-0.06">
            <div class="hero-badge">
              <span class="badge-dot"></span>
              <span>{{ t.hero.badge }}</span>
            </div>

            <h1 class="hero-title">
              <span>{{ t.hero.titleLine1 }}</span>
              <span class="hero-gradient">{{ t.hero.titleLine2 }}</span>
            </h1>

            <p class="hero-subtitle">{{ t.hero.subtitle }}</p>

            <div class="hero-actions">
              <a href="#pricing" class="btn-primary">
                <span>{{ t.hero.primaryCta }}</span>
                <span aria-hidden="true">→</span>
              </a>
              <a href="#interactive-board" class="btn-secondary">
                <kbd class="kbd-inline">⌘⇧V</kbd>
                <span>{{ t.hero.secondaryCta }}</span>
              </a>
            </div>

            <div class="trust-row">
              <span v-for="pill in t.hero.trustPills" :key="pill" class="trust-pill">
                <span class="check">✓</span>
                <span>{{ pill }}</span>
              </span>
            </div>
          </div>

          <!-- Interactive macOS Bottom Clipboard Board Simulator -->
          <div id="interactive-board" class="board-stage glass-panel" data-parallax="0.06">
            <div class="stage-topbar">
              <div class="traffic-lights" aria-hidden="true">
                <span class="tl tl-red"></span>
                <span class="tl tl-yellow"></span>
                <span class="tl tl-green"></span>
              </div>
              <div class="stage-caption">
                <kbd class="kbd-mini">⌘⇧V</kbd>
                <span>{{ t.simulator.hint }}</span>
              </div>
              <div class="stage-status">
                <span class="status-dot"></span>
                <span>100% On-Device SQLite</span>
              </div>
            </div>

            <!-- Interactive Toolbar -->
            <div class="board-toolbar">
              <div class="search-box">
                <span class="search-ico" aria-hidden="true">⌕</span>
                <input
                  v-model.trim="searchQuery"
                  type="text"
                  :placeholder="t.simulator.searchPlaceholder"
                  :aria-label="t.simulator.searchPlaceholder"
                />
                <button
                  v-if="searchQuery"
                  type="button"
                  class="search-clear"
                  @click="searchQuery = ''"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              </div>

              <div class="board-tabs" role="tablist">
                <button
                  v-for="tab in simulatorTabs"
                  :key="tab.id"
                  type="button"
                  role="tab"
                  :aria-selected="activeBoard === tab.id"
                  class="board-tab"
                  :class="{ active: activeBoard === tab.id }"
                  @click="activeBoard = tab.id"
                >
                  <span v-if="tab.dot" class="tab-dot" :style="{ background: tab.dot }"></span>
                  <span>{{ tab.label }}</span>
                </button>
              </div>
            </div>

            <!-- Quick OCR Demo Chips -->
            <div class="quick-try-row">
              <span class="quick-label">{{ t.simulator.quickTry }}</span>
              <button
                v-for="q in ['Indigo', '#6366F1', 'Vision', 'Swift']"
                :key="q"
                type="button"
                class="quick-chip"
                :class="{ active: searchQuery === q }"
                @click="searchQuery = searchQuery === q ? '' : q"
              >
                {{ q }}
              </button>
            </div>

            <!-- Floating macOS Toast -->
            <Transition name="fade-slide">
              <div v-if="copyToast" class="copy-toast" role="status">
                <span class="toast-check">✓</span>
                <span>{{ copyToast }}</span>
              </div>
            </Transition>

            <!-- Cards Strip -->
            <div v-if="filteredClips.length" class="clips-grid">
              <article
                v-for="clip in filteredClips"
                :key="clip.id"
                class="clip-card"
                tabindex="0"
                @click="copyClip(clip)"
                @keydown.enter.prevent="copyClip(clip)"
              >
                <div class="clip-header" :style="{ background: clip.headerBg }">
                  <div class="clip-type-wrap">
                    <span class="clip-type">{{ lang === 'zh' ? clip.typeZh : clip.typeEn }}</span>
                    <span class="clip-time">{{ lang === 'zh' ? clip.timeZh : clip.timeEn }}</span>
                  </div>
                  <button
                    type="button"
                    class="star-btn"
                    :class="{ starred: clip.starred }"
                    :aria-label="clip.starred ? 'Unstar' : 'Star'"
                    @click.stop="toggleStar(clip.id)"
                  >
                    {{ clip.starred ? '★' : '☆' }}
                  </button>
                </div>

                <div class="clip-body">
                  <div v-if="clip.kind === 'color'" class="clip-color-block" :style="{ background: clip.swatch }">
                    <span>{{ clip.swatch }}</span>
                  </div>
                  <div v-else-if="clip.kind === 'image'" class="clip-img-preview">
                    <div class="mini-doc">
                      <span class="mini-bar"></span>
                      <strong>Q4 Design System</strong>
                      <small>OCR: Indigo · Vision · v1.0</small>
                    </div>
                  </div>
                  <pre v-else-if="clip.kind === 'code'" class="clip-code">{{ clip.preview }}</pre>
                  <p v-else class="clip-text">{{ lang === 'zh' && clip.previewZh ? clip.previewZh : clip.preview }}</p>
                </div>

                <div class="clip-footer">
                  <span class="clip-meta">{{ clip.meta }}</span>
                  <span class="clip-copy-hint">{{ t.simulator.clickCopy }}</span>
                </div>
              </article>
            </div>

            <div v-else class="clips-empty">
              <p>{{ t.simulator.empty }}</p>
              <button type="button" class="quick-chip" @click="resetSimulator">
                {{ t.simulator.reset }}
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 6-Card Bento Features -->
      <section id="features" class="section">
        <div class="container">
          <div class="section-header">
            <span class="eyebrow">{{ t.features.eyebrow }}</span>
            <h2 class="section-title">{{ t.features.title }}</h2>
            <p class="section-subtitle">{{ t.features.subtitle }}</p>
          </div>

          <div class="bento-grid">
            <article
              v-for="(feat, idx) in t.features.items"
              :key="feat.title"
              class="glass-panel bento-card"
              :class="{ 'is-featured': idx === 0 || idx === 1 }"
            >
              <div class="bento-icon" :style="{ '--accent': feat.accent }">{{ feat.icon }}</div>
              <span class="bento-tag">{{ feat.tag }}</span>
              <h3 class="bento-title">{{ feat.title }}</h3>
              <p class="bento-desc">{{ feat.desc }}</p>
            </article>
          </div>
        </div>
      </section>

      <!-- Real App Screenshots Showcase -->
      <section id="screenshots" class="section">
        <div class="container">
          <div class="section-header">
            <span class="eyebrow">{{ t.screenshots.eyebrow }}</span>
            <h2 class="section-title">{{ t.screenshots.title }}</h2>
            <p class="section-subtitle">{{ t.screenshots.subtitle }}</p>
          </div>

          <div class="shot-tabs" role="tablist">
            <button
              v-for="(shot, i) in t.screenshots.items"
              :key="shot.src"
              type="button"
              role="tab"
              :aria-selected="activeShotIdx === i"
              class="shot-tab"
              :class="{ active: activeShotIdx === i }"
              @click="activeShotIdx = i"
            >
              {{ shot.tab }}
            </button>
          </div>

          <div class="shot-stage glass-panel">
            <Transition name="fade-slide" mode="out-in" @after-enter="refreshParallax">
              <div :key="currentShot.src" class="shot-frame-wrap">
                <button
                  type="button"
                  class="shot-zoom-trigger"
                  @click="lightboxShot = currentShot"
                  :aria-label="currentShot.title"
                >
                  <div class="shot-img-box">
                    <img
                      :src="currentShot.src"
                      :alt="currentShot.title"
                      data-parallax="0.10"
                      data-parallax-img
                    />
                  </div>
                  <span class="zoom-badge">{{ t.screenshots.zoomHint }}</span>
                </button>
                <div class="shot-caption-bar">
                  <div>
                    <h3>{{ currentShot.title }}</h3>
                    <p>{{ currentShot.desc }}</p>
                  </div>
                </div>
              </div>
            </Transition>

            <div class="shot-thumbs">
              <button
                v-for="(shot, i) in t.screenshots.items"
                :key="shot.src"
                type="button"
                class="shot-thumb"
                :class="{ active: activeShotIdx === i }"
                @click="activeShotIdx = i"
              >
                <img :src="shot.src" :alt="shot.tab" loading="lazy" />
                <span>{{ shot.tab }}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Keyboard Shortcuts -->
      <section id="shortcuts" class="section section-compact">
        <div class="container">
          <div class="section-header">
            <span class="eyebrow">{{ t.shortcuts.eyebrow }}</span>
            <h2 class="section-title">{{ t.shortcuts.title }}</h2>
            <p class="section-subtitle">{{ t.shortcuts.subtitle }}</p>
          </div>

          <div class="shortcuts-grid">
            <div v-for="sc in t.shortcuts.items" :key="sc.keys" class="glass-panel shortcut-card">
              <kbd class="keycap">{{ sc.keys }}</kbd>
              <div class="shortcut-label">{{ sc.label }}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- Commercial Pricing -->
      <section id="pricing" class="section">
        <div class="container">
          <div class="section-header">
            <span class="eyebrow">{{ t.pricing.eyebrow }}</span>
            <h2 class="section-title">{{ t.pricing.title }}</h2>
            <p class="section-subtitle">{{ t.pricing.subtitle }}</p>
          </div>

          <div class="pricing-grid">
            <article
              v-for="plan in t.pricing.plans"
              :key="plan.id"
              class="glass-panel pricing-card"
              :class="{ 'is-recommended': plan.recommended }"
              :data-parallax="plan.recommended ? '-0.05' : '0.04'"
            >
              <div class="plan-top">
                <span class="plan-badge" :class="{ pro: plan.recommended }">{{ plan.badge }}</span>
                <h3 class="plan-name">{{ plan.name }}</h3>
                <p class="plan-tagline">{{ plan.tagline }}</p>
              </div>

              <div class="plan-price-row">
                <div class="plan-price">{{ lang === 'zh' ? plan.priceZh : plan.priceEn }}</div>
                <div class="plan-billing">{{ plan.billing }}</div>
              </div>

              <ul class="plan-features">
                <li v-for="line in plan.features" :key="line">
                  <span class="pf-check">✓</span>
                  <span>{{ line }}</span>
                </li>
              </ul>

              <button
                type="button"
                class="plan-cta"
                :class="plan.recommended ? 'btn-primary' : 'btn-secondary'"
                @click="openPurchaseModal(plan)"
              >
                <span>{{ plan.cta }}</span>
                <span aria-hidden="true">→</span>
              </button>
            </article>
          </div>

          <div class="glass-panel win-oss-banner">
            <div class="win-oss-copy">
              <span class="plan-badge">{{ t.pricing.windows.badge }}</span>
              <h3>{{ t.pricing.windows.title }}</h3>
              <p>{{ t.pricing.windows.desc }}</p>
            </div>
            <div class="win-oss-actions">
              <a
                href="https://zhuangweiping.cn/downloads/Setup-1.0.4.exe"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-primary"
              >
                <span>{{ t.pricing.windows.downloadCta }}</span>
                <span aria-hidden="true">↓</span>
              </a>
              <a
                href="https://github.com/zwp2019/clipboard-manager"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-secondary"
              >
                <span>{{ t.pricing.windows.repoCta }}</span>
                <span aria-hidden="true">↗</span>
              </a>
              <a
                href="https://gitee.com/kyrie_zwp/clipboard-manager"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-secondary"
              >
                <span>{{ t.pricing.windows.giteeCta }}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
            <button
              type="button"
              class="win-oss-shot-btn"
              @click="
                lightboxShot = {
                  src: './screenshots/win-clipboard.png',
                  title: t.pricing.windows.title,
                  desc: t.pricing.windows.desc
                }
              "
            >
              <img
                :src="'./screenshots/win-clipboard.png'"
                :alt="t.pricing.windows.title"
                class="win-oss-shot"
                loading="lazy"
              />
              <span class="win-oss-shot-hint">{{ t.screenshots.zoomHint }}</span>
            </button>
          </div>
        </div>
      </section>

      <!-- FAQ -->
      <section id="faq" class="section">
        <div class="container">
          <div class="section-header">
            <span class="eyebrow">{{ t.faq.eyebrow }}</span>
            <h2 class="section-title">{{ t.faq.title }}</h2>
            <p class="section-subtitle">{{ t.faq.subtitle }}</p>
          </div>

          <div class="faq-grid">
            <article v-for="item in t.faq.items" :key="item.q" class="glass-panel faq-card">
              <h3 class="faq-q">{{ item.q }}</h3>
              <p class="faq-a">{{ item.a }}</p>
            </article>
          </div>
        </div>
      </section>
    </main>

    <!-- Footer (Zero GitHub links) -->
    <footer class="site-footer">
      <div class="container footer-inner">
        <div class="footer-brand">
          <img :src="'./icon.png'" alt="" class="footer-icon" />
          <div>
            <strong>Clipboard Board</strong>
            <p>© 2026 ZWP Studio · Built natively for macOS 14+</p>
          </div>
        </div>
        <div class="footer-links">
          <button type="button" class="footer-link-btn" @click="showPrivacy = true">
            {{ t.footer.privacy }}
          </button>
          <a href="https://zhuangweiping.cn" target="_blank" rel="noopener noreferrer">
            {{ t.footer.studio }} ↗
          </a>
        </div>
      </div>
    </footer>

    <!-- Screenshot Lightbox Modal -->
    <Teleport to="body">
      <Transition name="modal-pop">
        <div
          v-if="lightboxShot"
          class="modal-backdrop"
          role="dialog"
          aria-modal="true"
          @click.self="lightboxShot = null"
        >
          <div class="modal-card modal-lightbox">
            <div class="modal-bar">
              <span>{{ lightboxShot.title }}</span>
              <button type="button" class="modal-close" @click="lightboxShot = null">✕</button>
            </div>
            <img :src="lightboxShot.src" :alt="lightboxShot.title" class="lightbox-img" />
            <p class="lightbox-desc">{{ lightboxShot.desc }}</p>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Purchase / License Acquisition Modal -->
    <Teleport to="body">
      <Transition name="modal-pop">
        <div
          v-if="selectedPlan"
          class="modal-backdrop"
          role="dialog"
          aria-modal="true"
          @click.self="selectedPlan = null"
        >
          <div class="modal-card modal-purchase">
            <div class="modal-bar">
              <span>{{ t.purchaseModal.title }}</span>
              <button type="button" class="modal-close" @click="selectedPlan = null">✕</button>
            </div>

            <div class="purchase-plan-summary">
              <div>
                <strong>{{ selectedPlan.name }}</strong>
                <p>{{ selectedPlan.billing }}</p>
              </div>
              <div class="purchase-price">
                {{ lang === 'zh' ? selectedPlan.priceZh : selectedPlan.priceEn }}
              </div>
            </div>

            <div class="purchase-body">
              <div class="qr-wrap">
                <img :src="'./wechat-qr.png'" alt="WeChat Contact QR Code" class="qr-img" />
                <span class="qr-caption">{{ t.purchaseModal.qrHint }}</span>
              </div>

              <div class="purchase-info">
                <h4>{{ t.purchaseModal.stepsTitle }}</h4>
                <ol class="purchase-steps">
                  <li v-for="step in t.purchaseModal.steps" :key="step">{{ step }}</li>
                </ol>

                <div class="contact-box">
                  <span class="contact-label">{{ t.purchaseModal.emailLabel }}</span>
                  <div class="contact-row">
                    <code>zwphu2020@163.com</code>
                    <button type="button" class="copy-mini-btn" @click="copySupportEmail">
                      {{ emailCopied ? t.purchaseModal.copied : t.purchaseModal.copyBtn }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Privacy Policy Modal -->
    <Teleport to="body">
      <Transition name="modal-pop">
        <div
          v-if="showPrivacy"
          class="modal-backdrop"
          role="dialog"
          aria-modal="true"
          @click.self="showPrivacy = false"
        >
          <div class="modal-card modal-privacy">
            <div class="modal-bar">
              <span>{{ t.privacyModal.title }}</span>
              <button type="button" class="modal-close" @click="showPrivacy = false">✕</button>
            </div>
            <div class="privacy-content">
              <p v-for="para in t.privacyModal.paragraphs" :key="para">{{ para }}</p>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const lang = ref('zh')
const theme = ref('dark')
const isScrolled = ref(false)
const searchQuery = ref('')
const activeBoard = ref('all')
const copyToast = ref('')
const activeShotIdx = ref(0)
const lightboxShot = ref(null)
const selectedPlan = ref(null)
const showPrivacy = ref(false)
const emailCopied = ref(false)

let toastTimer = null

const clips = ref([
  {
    id: 'clip-img',
    kind: 'image',
    board: 'design',
    starred: true,
    typeZh: '图片 + OCR',
    typeEn: 'Image · OCR',
    timeZh: '刚刚',
    timeEn: 'Just now',
    headerBg: 'linear-gradient(135deg, #f43f5e, #e11d48)',
    preview: 'Q4 Design System Release screenshot (960 × 600)',
    ocrText: 'Indigo 500 #6366F1 Vision OCR Q4 Design System',
    meta: '960 × 600 · OCR Indexed'
  },
  {
    id: 'clip-color',
    kind: 'color',
    board: 'design',
    starred: true,
    typeZh: '颜色色值',
    typeEn: 'Color',
    timeZh: '3 分钟前',
    timeEn: '3m ago',
    headerBg: 'linear-gradient(135deg, #f59e0b, #d97706)',
    swatch: '#6366F1',
    preview: '#6366F1 Indigo Brand Accent',
    ocrText: 'indigo color hex swatch #6366F1',
    meta: 'HEX #6366F1'
  },
  {
    id: 'clip-code',
    kind: 'code',
    board: 'work',
    starred: false,
    typeZh: 'Swift 代码',
    typeEn: 'Code',
    timeZh: '7 分钟前',
    timeEn: '7m ago',
    headerBg: 'linear-gradient(135deg, #a855f7, #7e22ce)',
    preview:
      'let request = VNRecognizeTextRequest()\nrequest.recognitionLevel = .accurate\nrequest.usesLanguageCorrection = true',
    ocrText: 'Swift Apple Vision OCR recognitionLevel',
    meta: '172 chars · Swift'
  },
  {
    id: 'clip-link',
    kind: 'link',
    board: 'work',
    starred: false,
    typeZh: '开发文档链接',
    typeEn: 'Link',
    timeZh: '15 分钟前',
    timeEn: '15m ago',
    headerBg: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
    preview: 'https://developer.apple.com/documentation/vision/recognizing-text-in-images',
    ocrText: 'Apple Vision documentation link',
    meta: 'developer.apple.com'
  },
  {
    id: 'clip-text',
    kind: 'text',
    board: 'work',
    starred: false,
    typeZh: '文本摘要',
    typeEn: 'Text',
    timeZh: '30 分钟前',
    timeEn: '30m ago',
    headerBg: 'linear-gradient(135deg, #eab308, #ca8a04)',
    previewZh: '产品上线检查：核对中英德西四语本地化文案与 2880×1800 商店高清截图，确认 100% 本地 SQLite 离线存储。',
    preview: 'Release check: verify EN/ZH/DE/ES localization and 2880x1800 App Store screenshots with 100% offline SQLite.',
    ocrText: 'localization macOS offline SQLite release',
    meta: '136 chars'
  },
  {
    id: 'clip-file',
    kind: 'file',
    board: 'design',
    starred: false,
    typeZh: '文件路径',
    typeEn: 'File',
    timeZh: '1 小时前',
    timeEn: '1h ago',
    headerBg: 'linear-gradient(135deg, #10b981, #059669)',
    preview: 'Product-Roadmap-v1.0.pdf\n~/Documents/Clipboard/Release/',
    ocrText: 'PDF file document roadmap',
    meta: 'PDF · 2.4 MB'
  }
])

const simulatorTabs = computed(() =>
  lang.value === 'zh'
    ? [
        { id: 'all', label: '剪贴板' },
        { id: 'favorites', label: '收藏', dot: '#f43f5e' },
        { id: 'work', label: '工作', dot: '#38bdf8' },
        { id: 'design', label: '设计', dot: '#a855f7' }
      ]
    : [
        { id: 'all', label: 'Clipboard' },
        { id: 'favorites', label: 'Favorites', dot: '#f43f5e' },
        { id: 'work', label: 'Work', dot: '#38bdf8' },
        { id: 'design', label: 'Design', dot: '#a855f7' }
      ]
)

const filteredClips = computed(() => {
  const q = searchQuery.value.toLowerCase()
  return clips.value.filter((c) => {
    if (activeBoard.value === 'favorites' && !c.starred) return false
    if (activeBoard.value === 'work' && c.board !== 'work') return false
    if (activeBoard.value === 'design' && c.board !== 'design') return false
    if (!q) return true
    const hay = `${c.preview} ${c.previewZh || ''} ${c.ocrText} ${c.swatch || ''} ${c.typeZh} ${c.typeEn}`.toLowerCase()
    return hay.includes(q)
  })
})

const copy = {
  zh: {
    nav: {
      board: '交互画板',
      features: '核心特性',
      screenshots: '实机截图',
      pricing: '免费获取',
      faq: '常见问题',
      light: '浅色',
      dark: '深色',
      toLight: '切换为浅色模式',
      toDark: '切换为深色模式',
      cta: '免费获取'
    },
    hero: {
      badge: 'macOS 14+ 原生架构 · App Store 审核中 · 上架前免费',
      titleLine1: '你的 Mac 剪贴板，',
      titleLine2: '从此触手可及。',
      subtitle:
        '常驻菜单栏的轻量级原生效率工具。按下 ⌘⇧V 在屏幕底部呼出毛玻璃卡片画板，极速检索复制过的文本、代码、链接、文件、色值与图片内文字——100% 本地离线，App Store 上架审核前免费提供体验。',
      primaryCta: '上架前限时免费获取 · ¥0',
      secondaryCta: '在线体验画板',
      trustPills: ['App Store 审核中 · 上架前免费', 'Apple Vision 端侧图片 OCR', '100% 本地 SQLite · 零网络请求']
    },
    simulator: {
      hint: '点击任意卡片体验复制，或输入「Indigo」测试图片 OCR 检索',
      searchPlaceholder: '搜索文本、代码、颜色或图片 OCR 文字（试试 Indigo）…',
      quickTry: '快捷检索示例：',
      clickCopy: '点击复制',
      empty: '未找到匹配的剪贴板条目',
      reset: '重置筛选条件',
      copiedToast: (type) => `已复制「${type}」到剪贴板 · 切回应用按 ⌘V 即可粘贴`
    },
    features: {
      eyebrow: 'Native Craftsmanship',
      title: '专为高频复制粘贴场景打磨',
      subtitle: '摒弃臃肿的跨端框架与云端同步焦虑，依托 SwiftUI、AppKit 与 Vision 框架压榨原生响应速度。',
      items: [
        {
          icon: '🎨',
          accent: '#f59e0b',
          tag: 'Smart Recognition',
          title: '全类型识别与 #RRGGBB 色卡',
          desc: '自动区分普通文本、代码片段、网页链接、本地文件与图片；复制 Hex 色值时自动渲染直观色卡预览，设计开发一目了然。'
        },
        {
          icon: '🔍',
          accent: '#38bdf8',
          tag: 'Apple Vision OCR',
          title: '截图文字识别，所搜即所得',
          desc: '复制图片或截屏后自动在后台调用系统 Vision 框架提取文字，中英文混合识别，无需联网即可瞬间搜出历史截图。'
        },
        {
          icon: '📌',
          accent: '#f43f5e',
          tag: 'Favorites & Pinboards',
          title: '星标收藏与多色分组画板',
          desc: '高频账号模板、命令脚本与设计色值可星标永驻或归档至自定义颜色收藏板，不受历史保留天数自动清理影响。'
        },
        {
          icon: '⌨️',
          accent: '#a855f7',
          tag: 'Keyboard-First',
          title: '全键盘盲操与无感归还焦点',
          desc: '基于无边框 NSPanel 打造，⌘⇧V 呼出、方向键选择、Enter 直贴后自动将焦点还给上一应用，不打断思路。'
        },
        {
          icon: '🛡️',
          accent: '#34d399',
          tag: 'Zero Telemetry',
          title: '100% 离线 SQLite · 零网络权限',
          desc: '所有记录与缩略图均存放在你 Mac 本地的 SQLite 数据库中，无账号体系、无埋点上报，支持排除密码管理器等敏感应用。'
        },
        {
          icon: '⚡',
          accent: '#6366f1',
          tag: 'Pure Swift Native',
          title: '零第三方依赖 · 支持四语实时切换',
          desc: '原生编译体积小巧、内存占用极低，支持智能去重、纯文本复制、一键备份导出，内置简体中文、英文、德语与西班牙语。'
        }
      ]
    },
    screenshots: {
      eyebrow: 'Real Mac Screenshots',
      title: '真机实拍交互界面',
      subtitle: '完整适配 macOS 深色与浅色外观，每一处圆角、毛玻璃与字体排版皆贴合系统原生质感。',
      zoomHint: '点击查看大图 ↗',
      items: [
        {
          tab: '底部卡片画板',
          src: './screenshots/01-clipboard-board.png',
          title: '屏幕底部毛玻璃卡片流画板',
          desc: '按 ⌘⇧V 一键从桌面底部弹出，文本、链接、代码、文件、图片与 #6366F1 色卡分色直观呈现。'
        },
        {
          tab: '截图 OCR 搜索',
          src: './screenshots/02-search-ocr-dark.png',
          title: '深色模式下的本地图像 OCR 检索',
          desc: '在搜索框输入截图内包含的关键词（如 Indigo），毫秒级定位对应历史图片与提取文字。'
        },
        {
          tab: '大图与文字提取',
          src: './screenshots/03-detail-ocr.png',
          title: 'Space 空格一键预览详情与 OCR 复制',
          desc: '查看原图尺寸与体积、完整提取的 OCR 文本段落，支持纯文本复制或收藏归档。'
        },
        {
          tab: '偏好与多语言',
          src: './screenshots/04-settings.png',
          title: '高度可定制的隐私、热键与多语言设置',
          desc: '支持自定义全局快捷键、历史保留周期、敏感应用排除名单、数据库备份与四语即时切换。'
        },
        {
          tab: '开箱引导',
          src: './screenshots/05-onboarding.png',
          title: '清晰直观的首次启动引导体验',
          desc: '三步完成语言选择与隐私设定，默认静音驻留菜单栏，随时待命。'
        }
      ]
    },
    shortcuts: {
      eyebrow: 'Muscle Memory',
      title: '快捷键一览，手不离键盘',
      subtitle: '所有核心操作均配有顺手的键盘映射，全局呼出热键还可在设置中自由改键。',
      items: [
        { keys: '⌘ ⇧ V', label: '全局呼出 / 隐藏底部画板' },
        { keys: '↑ ↓ ← →', label: '在历史卡片间快速切换焦点' },
        { keys: 'Enter / 双击', label: '粘贴选中条目回当前应用' },
        { keys: '⌘ C', label: '仅复制条目到系统剪贴板' },
        { keys: '⌘ F', label: '立即聚焦顶部搜索框' },
        { keys: 'Space', label: '打开大图预览与 OCR 全文' },
        { keys: 'F', label: '收藏 / 取消收藏当前卡片' },
        { keys: 'Delete', label: '从历史记录中移除条目' },
        { keys: 'Esc', label: '收起画板并归还输入焦点' }
      ]
    },
    pricing: {
      eyebrow: 'Free Before App Store Launch',
      title: 'Mac App Store 审核中 · 上架前限时免费',
      subtitle: '目前 Mac App Store 正在审核中，正式上架前直装专业版 Pro 免费提供体验，满足不同使用习惯。',
      plans: [
        {
          id: 'appstore',
          recommended: false,
          badge: 'Mac App Store · 审核中',
          name: 'App Store 标准版',
          tagline: '已提交 Apple 官方审核，审核通过后可通过 Mac App Store 官方下载与更新。',
          priceZh: '¥0',
          priceEn: 'Free',
          billing: '上架审核中 · 上架前免费体验',
          features: [
            'Mac App Store 官方签名分发与自动更新（审核中）',
            '完整剪贴板历史、颜色预览与多色收藏板',
            'Apple Vision 本地图片 OCR 文字搜索',
            '双击 / 回车复制并自动切回原应用（按 ⌘V 粘贴）',
            '支持 Apple Silicon 与 Intel 通用架构'
          ],
          cta: '先免费领取直装体验版'
        },
        {
          id: 'pro',
          recommended: true,
          badge: '推荐 · 上架前限时免费',
          name: '直装专业版 Pro',
          tagline: '独立 DMG / ZIP 安装包分发，解除沙盒限制，支持一键全自动直贴，上架前免费获取。',
          priceZh: '¥0',
          priceEn: 'Free',
          billing: '上架前限时免费 · 无任何订阅与内购',
          features: [
            '包含标准版全部剪贴板历史、OCR 与收藏板功能',
            '支持辅助功能自动直贴：双击或回车直接上屏目标应用',
            '本地 SQLite 一键备份与全功能完整交付',
            '独立安装包即装即用，支持纯离线环境部署',
            '开发者 1 对 1 微信反馈交流与持续迭代更新'
          ],
          cta: '扫码免费获取 Pro 安装包'
        }
      ],
      windows: {
        badge: 'Windows 开源免费版 · Apache-2.0',
        title: '也在用 Windows 电脑？免费下载 WinUI 3 原生剪贴板管理器',
        desc: '已在 GitHub & Gitee 开源：支持 Ctrl+Shift+V 呼出、SQLite FTS5 中文全文检索与 Windows 本地 OCR 搜图，100% 本地隐私存储。',
        downloadCta: '下载 Windows 安装包 v1.0.4 (.exe)',
        repoCta: 'GitHub 开源仓库',
        giteeCta: 'Gitee 仓库'
      }
    },
    faq: {
      eyebrow: 'FAQ',
      title: '使用前你可能关心的几个问题',
      subtitle: '关于免费内测、App Store 审核进展与本地安全承诺。',
      items: [
        {
          q: '目前收费吗？App Store 什么时候上架？',
          a: '目前正在 Mac App Store 审核流程中，正式上架前完全免费提供体验！你可以先扫码或发邮件免费获取直装专业版 Pro 安装包直接上手使用。'
        },
        {
          q: '真的不会上传我的任何复制内容吗？',
          a: '是的。应用不请求网络访问权限，不集成任何第三方统计或云同步 SDK。历史文本与缩略图均存储在本地 ~/Library/Application Support/ClipboardManagerMac/ 下的 SQLite 数据库中，同时支持忽略密码管理器等敏感应用。'
        },
        {
          q: 'App Store 版和直装专业版 Pro 有什么区别？',
          a: '核心界面、Vision OCR、搜索与收藏板完全一致。区别在于 Mac App Store 沙盒规定不能模拟系统级按键，因此商店版点击后会自动复制并切回原窗口等待你按 ⌘V；而直装 Pro 版支持授权「辅助功能」后实现双击直接把内容粘贴进焦点输入框。'
        },
        {
          q: '支持哪些 Mac 机型和系统版本？',
          a: '支持 macOS 14.0 (Sonoma) 及以上系统（完美兼容最新 macOS Sequoia），原生 Universal 架构同时支持 Apple Silicon（M1/M2/M3/M4）与 Intel 处理器。'
        }
      ]
    },
    footer: {
      privacy: '隐私声明',
      studio: 'ZWP Studio 主页'
    },
    purchaseModal: {
      title: '免费获取 Clipboard Board 体验版',
      qrHint: '微信扫码免费获取安装包（无需付费）',
      stepsTitle: '免费获取流程（上架审核中）',
      steps: [
        '使用微信扫描左侧二维码添加好友（请备注：Mac 剪贴板）。',
        '无需任何费用，直接为你发送最新的直装专业版 Pro 安装包与使用指引。',
        'Mac App Store 审核通过后也会第一时间同步官方商店链接，欢迎随时反馈建议。'
      ],
      emailLabel: '或发送邮件联系：',
      copyBtn: '复制邮箱',
      copied: '已复制 ✓'
    },
    privacyModal: {
      title: '隐私保护承诺',
      paragraphs: [
        'Clipboard Board 是一款 100% 离线运行的原生 macOS 应用程序。我们高度重视你复制内容中的敏感信息与工作隐私。',
        '1. 零网络通信：应用不接入任何分析 SDK、广告跟踪器或远程服务器，你的任何剪贴板历史都不会离开你的 Mac。',
        '2. 端侧识别：图片文字识别（OCR）完全调用苹果系统内置的 Apple Vision 框架在本地 CPU / 神经引擎上完成。',
        '3. 本地可控：所有历史数据保存在本机沙盒/应用支持目录的 SQLite 数据库中，支持排除指定应用、设置保留期限、随时清空或一键备份导出。'
      ]
    }
  },
  en: {
    nav: {
      board: 'Live Board',
      features: 'Features',
      screenshots: 'Screenshots',
      pricing: 'Free Preview',
      faq: 'FAQ',
      light: 'Light',
      dark: 'Dark',
      toLight: 'Switch to Light Theme',
      toDark: 'Switch to Dark Theme',
      cta: 'Get Free'
    },
    hero: {
      badge: 'Native macOS 14+ · App Store In Review · Free Before Launch',
      titleLine1: 'Your Mac Clipboard,',
      titleLine2: 'Instantly Reachable.',
      subtitle:
        'A lightweight native menu-bar utility. Press ⌘⇧V anywhere to reveal a frosted card board at the bottom of your screen—search text, code, links, hex colors, files, and on-device OCR text inside images. 100% offline, currently free while Mac App Store review is in progress.',
      primaryCta: 'Get Free Preview · $0',
      secondaryCta: 'Try Interactive Board',
      trustPills: ['App Store in review · Free now', 'On-device Apple Vision OCR', '100% local SQLite · Zero network']
    },
    simulator: {
      hint: 'Click any card to copy, or search "Indigo" to test OCR indexing',
      searchPlaceholder: 'Search text, code, hex colors, or image OCR text (try Indigo)...',
      quickTry: 'Try searching:',
      clickCopy: 'Click to copy',
      empty: 'No matching clipboard items found',
      reset: 'Reset filters',
      copiedToast: (type) => `Copied "${type}" to clipboard · Return to your app and press ⌘V`
    },
    features: {
      eyebrow: 'Native Craftsmanship',
      title: 'Built for Speed, Focus & Privacy',
      subtitle: 'No bloated cross-platform runtimes or cloud lock-in. Engineered natively with SwiftUI, AppKit, and Apple Vision.',
      items: [
        {
          icon: '🎨',
          accent: '#f59e0b',
          tag: 'Smart Recognition',
          title: 'Rich Types & Live #RRGGBB Swatches',
          desc: 'Automatically categorizes text, code snippets, URLs, file paths, images, and renders hex color values directly as color cards.'
        },
        {
          icon: '🔍',
          accent: '#38bdf8',
          tag: 'Apple Vision OCR',
          title: 'Search Text Inside Screenshots',
          desc: 'Copied images are indexed in the background on your Mac via Apple Vision OCR so screenshots become searchable right away.'
        },
        {
          icon: '📌',
          accent: '#f43f5e',
          tag: 'Favorites & Pinboards',
          title: 'Stars & Color-Coded Pinboards',
          desc: 'Pin reusable snippets into custom color-coded boards or Favorites so essential assets stay safe from automatic cleanup.'
        },
        {
          icon: '⌨️',
          accent: '#a855f7',
          tag: 'Keyboard-First',
          title: 'Zero-Interruption Focus Handoff',
          desc: 'Built on a non-activating NSPanel: summon with ⌘⇧V, pick with arrows, and return focus cleanly to your active window.'
        },
        {
          icon: '🛡️',
          accent: '#34d399',
          tag: 'Zero Telemetry',
          title: '100% Offline SQLite · No Network',
          desc: 'Zero network permissions, analytics, or cloud uploads. Supports app exclusion lists for password managers and sensitive tools.'
        },
        {
          icon: '⚡',
          accent: '#6366f1',
          tag: 'Pure Swift Native',
          title: 'Tiny Footprint · 4 Languages Live',
          desc: 'Tiny memory footprint, smart deduplication, plain-text paste option, one-click backup, and live EN/ZH/DE/ES switching.'
        }
      ]
    },
    screenshots: {
      eyebrow: 'Real Mac Screenshots',
      title: 'Native macOS Polish in Every Pixel',
      subtitle: 'Adapts seamlessly to macOS Dark & Light appearances with crisp typography and tactile surfaces.',
      zoomHint: 'Click to enlarge ↗',
      items: [
        {
          tab: 'Bottom Board',
          src: './screenshots/01-clipboard-board.png',
          title: 'Sleek Bottom Frosted Card Board',
          desc: 'Press ⌘⇧V anywhere to browse copied text, links, code, files, images, and #6366F1 color cards.'
        },
        {
          tab: 'OCR Search',
          src: './screenshots/02-search-ocr-dark.png',
          title: 'Instant On-Device Screenshot OCR',
          desc: 'Search keywords inside copied images (e.g. Indigo) to surface screenshots in milliseconds.'
        },
        {
          tab: 'Full Preview',
          src: './screenshots/03-detail-ocr.png',
          title: 'Spacebar Full Preview & Extracted Text',
          desc: 'Inspect full-size previews, resolution metadata, and recognized OCR text with one-click copy actions.'
        },
        {
          tab: 'Preferences',
          src: './screenshots/04-settings.png',
          title: 'Custom Shortcuts, Privacy & Languages',
          desc: 'Configure hotkeys, retention limits, excluded apps, backups, and live English/Chinese/German/Spanish UI.'
        },
        {
          tab: 'Onboarding',
          src: './screenshots/05-onboarding.png',
          title: 'Clean Privacy-First Onboarding',
          desc: 'Ready in seconds and stays quietly tucked in your menu bar until needed.'
        }
      ]
    },
    shortcuts: {
      eyebrow: 'Muscle Memory',
      title: 'Navigate Entirely From Your Keyboard',
      subtitle: 'Every workflow has a crisp shortcut, and the global hotkey is fully customizable in Settings.',
      items: [
        { keys: '⌘ ⇧ V', label: 'Show / Hide Bottom Board' },
        { keys: '↑ ↓ ← →', label: 'Move Card Selection' },
        { keys: 'Enter / Double-Click', label: 'Paste Into Active App' },
        { keys: '⌘ C', label: 'Copy Without Pasting' },
        { keys: '⌘ F', label: 'Focus Search Field' },
        { keys: 'Space', label: 'Open Detail & OCR View' },
        { keys: 'F', label: 'Toggle Favorite Star' },
        { keys: 'Delete', label: 'Remove Selected Item' },
        { keys: 'Esc', label: 'Close & Restore Focus' }
      ]
    },
    pricing: {
      eyebrow: 'Free Before App Store Launch',
      title: 'Free While in Mac App Store Review',
      subtitle: 'Clipboard Board is currently under Mac App Store review—grab the standalone Direct Pro build completely free before launch.',
      plans: [
        {
          id: 'appstore',
          recommended: false,
          badge: 'Mac App Store · In Review',
          name: 'Standard Edition',
          tagline: 'Submitted to Apple for review; official Mac App Store download & auto-updates coming soon.',
          priceZh: '¥0',
          priceEn: 'Free',
          billing: 'In App Store review · Free preview available',
          features: [
            'Official Mac App Store delivery & updates (in review)',
            'Full clipboard history, colors & custom pinboards',
            'On-device Apple Vision image OCR search',
            'Copy & auto-return focus to previous app (ready for ⌘V)',
            'Universal binary for Apple Silicon & Intel Macs'
          ],
          cta: 'Grab Free Preview Build'
        },
        {
          id: 'pro',
          recommended: true,
          badge: 'Recommended · Free Pre-Launch',
          name: 'Direct Pro Edition',
          tagline: 'Standalone DMG / ZIP build unlocking direct auto-paste without sandbox prompts—free before launch.',
          priceZh: '¥0',
          priceEn: 'Free',
          billing: 'Free before App Store launch · No subscription',
          features: [
            'Everything in Standard Edition included',
            'Direct Auto-Paste via Accessibility on double-click / Enter',
            'Standalone offline installer + SQLite database backup',
            'Free updates & direct 1-on-1 developer feedback',
            'Ideal for offline workstations & power users'
          ],
          cta: 'Get Free Direct Pro Build'
        }
      ],
      windows: {
        badge: 'Windows Open-Source Edition · Apache-2.0',
        title: 'Also on Windows? Download the Free WinUI 3 Clipboard Manager',
        desc: 'Open-sourced on GitHub: summon with Ctrl+Shift+V, search with SQLite FTS5 & local Windows OCR, 100% offline storage.',
        downloadCta: 'Download Windows Installer v1.0.4 (.exe)',
        repoCta: 'GitHub Repository',
        giteeCta: 'Gitee Mirror'
      }
    },
    faq: {
      eyebrow: 'FAQ',
      title: 'Frequently Asked Questions',
      subtitle: 'Pre-launch free access, App Store review status, and local-only privacy.',
      items: [
        {
          q: 'Is it free right now? When will it hit the App Store?',
          a: 'Yes! Clipboard Board is currently in Mac App Store review and completely free before launch. Scan the QR code or email us to receive the Direct Pro build at no cost.'
        },
        {
          q: 'Does any copied data ever leave my Mac?',
          a: 'Never. The app requests zero network permissions and contains no analytics SDKs. History lives purely in your local SQLite database, with excluded-app rules for sensitive tools.'
        },
        {
          q: 'What is the difference between App Store and Direct Pro?',
          a: 'All history, Vision OCR, and pinboard features are identical. Due to Apple App Sandbox rules, the App Store edition copies and switches back to your previous window for a quick ⌘V, while Direct Pro unlocks optional Accessibility auto-paste on double-click/Enter.'
        },
        {
          q: 'What are the system requirements?',
          a: 'Requires macOS 14.0 (Sonoma) or newer, running natively as a Universal binary on both Apple Silicon and Intel Macs.'
        }
      ]
    },
    footer: {
      privacy: 'Privacy Policy',
      studio: 'ZWP Studio Home'
    },
    purchaseModal: {
      title: 'Get Clipboard Board Free Preview',
      qrHint: 'Scan via WeChat to get the free installer',
      stepsTitle: 'Free Pre-Launch Access (In Review)',
      steps: [
        'Scan the WeChat QR code (include note: Mac Clipboard).',
        'Receive the Direct Pro installer and quick-start guide completely free.',
        'Once the Mac App Store review passes, we will also share the official Store link.'
      ],
      emailLabel: 'Or reach out by email:',
      copyBtn: 'Copy Email',
      copied: 'Copied ✓'
    },
    privacyModal: {
      title: 'Privacy Guarantee',
      paragraphs: [
        'Clipboard Board is engineered to run 100% offline on macOS.',
        '1. Zero Network Requests: No telemetry, analytics, ads, or cloud sync.',
        '2. On-Device OCR: Image text extraction runs locally via Apple Vision.',
        '3. Full Local Control: Stored inside your Mac SQLite database with retention limits, app exclusions, and one-click clear/backup.'
      ]
    }
  }
}

const t = computed(() => copy[lang.value])
const currentShot = computed(() => t.value.screenshots.items[activeShotIdx.value] || t.value.screenshots.items[0])

function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  document.documentElement.setAttribute('data-theme', theme.value)
}

function toggleStar(id) {
  const item = clips.value.find((c) => c.id === id)
  if (item) item.starred = !item.starred
}

function copyClip(clip) {
  const label = lang.value === 'zh' ? clip.typeZh : clip.typeEn
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(clip.swatch || clip.preview).catch(() => {})
  }
  copyToast.value = t.value.simulator.copiedToast(label)
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    copyToast.value = ''
  }, 2400)
}

function resetSimulator() {
  searchQuery.value = ''
  activeBoard.value = 'all'
}

function openPurchaseModal(plan) {
  selectedPlan.value = plan
  emailCopied.value = false
}

function copySupportEmail() {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText('zwphu2020@163.com').catch(() => {})
  }
  emailCopied.value = true
  setTimeout(() => {
    emailCopied.value = false
  }, 2000)
}

/* Smooth damped rAF scroll parallax */
let targetY = 0
let smoothY = 0
let rafId = 0

function updateParallaxFrame() {
  smoothY += (targetY - smoothY) * 0.14
  if (Math.abs(targetY - smoothY) < 0.08) smoothY = targetY

  const reduced =
    window.innerWidth <= 768 ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  document.documentElement.style.setProperty('--parallax-y', reduced ? '0px' : `${smoothY.toFixed(2)}px`)

  const vh = window.innerHeight || 900
  const center = vh * 0.5
  const els = document.querySelectorAll('[data-parallax]')
  for (let i = 0; i < els.length; i += 1) {
    const el = els[i]
    if (reduced) {
      el.style.setProperty('--py', '0px')
      continue
    }
    const speed = parseFloat(el.dataset.parallax || '0')
    if (!speed) continue
    const rect = el.getBoundingClientRect()
    const elCenter = rect.top + rect.height * 0.5
    const isImg = el.hasAttribute('data-parallax-img')
    const bound = isImg ? 1.0 : 1.35
    const delta = Math.max(-bound, Math.min(bound, (elCenter - center) / vh))
    const offset = Math.max(-36, Math.min(36, -delta * speed * 96))
    el.style.setProperty('--py', `${offset.toFixed(2)}px`)
  }

  if (Math.abs(targetY - smoothY) >= 0.08) {
    rafId = requestAnimationFrame(updateParallaxFrame)
  } else {
    rafId = 0
  }
}

function scheduleParallax() {
  targetY = window.scrollY || window.pageYOffset || 0
  if (!rafId) rafId = requestAnimationFrame(updateParallaxFrame)
}

function refreshParallax() {
  requestAnimationFrame(scheduleParallax)
}

function onScroll() {
  isScrolled.value = (window.scrollY || 0) > 20
  scheduleParallax()
}

onMounted(() => {
  document.documentElement.setAttribute('data-theme', theme.value)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', scheduleParallax, { passive: true })
  onScroll()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', scheduleParallax)
  if (rafId) cancelAnimationFrame(rafId)
  clearTimeout(toastTimer)
})
</script>

<style scoped>
.page-shell {
  position: relative;
  min-height: 100vh;
}

.ambient-backdrop {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.ambient-glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
}

.glow-a {
  width: 680px;
  height: 520px;
  top: -140px;
  left: 12%;
  background: radial-gradient(circle, var(--hero-glow-a), transparent 70%);
  transform: translate3d(0, calc(var(--parallax-y, 0px) * -0.18), 0);
}

.glow-b {
  width: 620px;
  height: 460px;
  top: 220px;
  right: 8%;
  background: radial-gradient(circle, var(--hero-glow-b), transparent 70%);
  transform: translate3d(0, calc(var(--parallax-y, 0px) * -0.1), 0);
}

.ambient-grid {
  position: absolute;
  inset: -120px 0 -240px 0;
  background-image:
    linear-gradient(var(--border) 1px, transparent 1px),
    linear-gradient(90deg, var(--border) 1px, transparent 1px);
  background-size: 56px 56px;
  opacity: 0.28;
  mask-image: radial-gradient(ellipse 75% 58% at 50% 24%, #000 10%, transparent 82%);
  transform: translate3d(0, calc(var(--parallax-y, 0px) * -0.14), 0);
}

/* Navbar */
.site-nav {
  position: sticky;
  top: 0;
  z-index: 40;
  border-bottom: 1px solid transparent;
  transition: background-color 0.25s ease, border-color 0.25s ease, backdrop-filter 0.25s ease;
}

.site-nav.scrolled {
  background: var(--nav-bg);
  border-bottom-color: var(--border);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
}

.nav-inner {
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.brand-icon {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  box-shadow: 0 6px 16px rgba(99, 102, 241, 0.3);
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.brand-text strong {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.015em;
}

.brand-text small {
  font-size: 11px;
  color: var(--text-muted);
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 24px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text-secondary);
}

.nav-links a:hover {
  color: var(--text-primary);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 34px;
  padding: 0 11px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-primary);
  font-size: 12.5px;
  font-weight: 600;
}

.icon-pill:hover {
  border-color: var(--border-strong);
}

.nav-cta {
  display: inline-flex;
  align-items: center;
  height: 34px;
  padding: 0 15px;
  border-radius: 999px;
  background: linear-gradient(135deg, var(--indigo), #4f46e5);
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 8px 20px rgba(99, 102, 241, 0.32);
}

/* Hero */
.hero-section {
  position: relative;
  z-index: 1;
  padding: 58px 0 42px;
}

.hero-copy {
  max-width: 820px;
  margin: 0 auto 44px;
  text-align: center;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--indigo-soft);
  border: 1px solid rgba(99, 102, 241, 0.28);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 22px;
}

.badge-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 10px var(--green);
}

.hero-title {
  margin: 0 0 18px;
  font-size: clamp(36px, 5.4vw, 60px);
  font-weight: 780;
  letter-spacing: -0.035em;
  line-height: 1.1;
  display: flex;
  flex-direction: column;
}

.hero-gradient {
  background: linear-gradient(120deg, #a5b4fc 0%, #38bdf8 52%, #34d399 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

html[data-theme='light'] .hero-gradient {
  background: linear-gradient(120deg, #4f46e5 0%, #0284c7 60%, #059669 100%);
  -webkit-background-clip: text;
  background-clip: text;
}

.hero-subtitle {
  margin: 0 auto 28px;
  max-width: 680px;
  font-size: 16.5px;
  line-height: 1.72;
  color: var(--text-secondary);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-bottom: 24px;
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  height: 46px;
  padding: 0 22px;
  border-radius: 14px;
  font-size: 14.5px;
  font-weight: 650;
  border: 1px solid transparent;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.btn-primary {
  background: linear-gradient(135deg, #6366f1, #4f46e5);
  color: #ffffff;
  box-shadow: 0 12px 30px rgba(99, 102, 241, 0.36);
}

.btn-primary:hover,
.btn-secondary:hover {
  transform: translateY(-2px);
}

.btn-secondary {
  background: var(--surface);
  border-color: var(--border-strong);
  color: var(--text-primary);
}

.kbd-inline,
.kbd-mini {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 650;
  background: var(--keycap-bg);
  border: 1px solid var(--keycap-border);
  color: var(--text-primary);
}

.trust-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px 20px;
  font-size: 13px;
  color: var(--text-secondary);
}

.trust-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.trust-pill .check {
  color: var(--green);
  font-weight: 700;
}

/* Interactive macOS Board Simulator */
.board-stage {
  position: relative;
  border-radius: 24px;
  padding: 18px 20px 22px;
  box-shadow: var(--shadow-lg);
}

.stage-topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 14px;
}

.traffic-lights {
  display: flex;
  align-items: center;
  gap: 7px;
}

.tl {
  width: 11px;
  height: 11px;
  border-radius: 50%;
}
.tl-red { background: #ff5f57; }
.tl-yellow { background: #febc2e; }
.tl-green { background: #28c840; }

.stage-caption {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.stage-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--green);
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--green);
}

.board-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.search-box {
  flex: 1 1 260px;
  position: relative;
  display: flex;
  align-items: center;
}

.search-ico {
  position: absolute;
  left: 12px;
  font-size: 15px;
  color: var(--text-muted);
  pointer-events: none;
}

.search-box input {
  width: 100%;
  height: 38px;
  padding: 0 32px 0 34px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--text-primary);
  font-size: 13.5px;
  outline: none;
}

.search-box input:focus {
  border-color: var(--indigo);
}

.search-clear {
  position: absolute;
  right: 8px;
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-size: 12px;
  padding: 4px;
}

.board-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.board-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border-radius: 9px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--text-secondary);
  font-size: 12.5px;
  font-weight: 600;
}

.board-tab.active {
  background: var(--surface-strong);
  border-color: var(--indigo);
  color: var(--text-primary);
}

.tab-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.quick-try-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  font-size: 12px;
  color: var(--text-muted);
}

.quick-chip {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--text-secondary);
  font-size: 11.5px;
  font-weight: 600;
}

.quick-chip.active,
.quick-chip:hover {
  border-color: var(--indigo);
  color: var(--text-primary);
  background: var(--indigo-soft);
}

.copy-toast {
  margin-bottom: 14px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 10px;
  background: rgba(52, 211, 153, 0.14);
  border: 1px solid rgba(52, 211, 153, 0.34);
  color: var(--green);
  font-size: 12.5px;
  font-weight: 600;
}

.clips-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.clip-card {
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid var(--border);
  background: var(--bg-elevated);
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}

.clip-card:hover {
  transform: translateY(-3px);
  border-color: var(--indigo);
  box-shadow: 0 12px 26px rgba(99, 102, 241, 0.18);
}

.clip-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 10px 12px;
  color: #ffffff;
}

.clip-type-wrap {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}

.clip-type {
  font-size: 12.5px;
  font-weight: 700;
}

.clip-time {
  font-size: 10.5px;
  opacity: 0.86;
}

.star-btn {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  border: none;
  background: rgba(0, 0, 0, 0.24);
  color: rgba(255, 255, 255, 0.85);
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.star-btn.starred {
  color: #fde047;
  background: rgba(0, 0, 0, 0.36);
}

.clip-body {
  padding: 12px;
  flex: 1;
  min-height: 98px;
}

.clip-color-block {
  height: 78px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-weight: 700;
  font-size: 16px;
  letter-spacing: 0.04em;
}

.clip-img-preview {
  height: 78px;
  border-radius: 10px;
  background: #131a35;
  padding: 10px 12px;
  color: #f8fafc;
  display: flex;
  align-items: center;
}

.mini-doc {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.mini-bar {
  width: 28px;
  height: 4px;
  border-radius: 99px;
  background: #6366f1;
}

.mini-doc strong {
  font-size: 12.5px;
}

.mini-doc small {
  font-size: 10.5px;
  color: #94a3b8;
}

.clip-code {
  margin: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-primary);
  white-space: pre-wrap;
  word-break: break-word;
}

.clip-text {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--text-secondary);
  word-break: break-word;
}

.clip-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px 10px;
  border-top: 1px solid var(--border);
  font-size: 11px;
  color: var(--text-muted);
}

.clip-copy-hint {
  color: var(--cyan);
  font-weight: 600;
}

.clips-empty {
  padding: 34px 16px;
  text-align: center;
  color: var(--text-secondary);
}

/* Bento Features */
.bento-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.bento-card {
  border-radius: 20px;
  padding: 26px 24px;
  display: flex;
  flex-direction: column;
}

.bento-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  background: color-mix(in srgb, var(--accent) 16%, transparent);
  border: 1px solid color-mix(in srgb, var(--accent) 32%, transparent);
  margin-bottom: 16px;
}

.bento-tag {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--cyan);
  margin-bottom: 6px;
}

.bento-title {
  margin: 0 0 10px;
  font-size: 18px;
  font-weight: 680;
}

.bento-desc {
  margin: 0;
  font-size: 13.8px;
  line-height: 1.68;
  color: var(--text-secondary);
}

/* Screenshots Showcase */
.shot-tabs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-bottom: 22px;
}

.shot-tab {
  padding: 9px 16px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-secondary);
  font-size: 13.5px;
  font-weight: 600;
}

.shot-tab.active {
  background: linear-gradient(135deg, var(--indigo), #4f46e5);
  border-color: transparent;
  color: #ffffff;
}

.shot-stage {
  border-radius: 24px;
  padding: 18px;
}

.shot-zoom-trigger {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: none;
  background: transparent;
  text-align: left;
}

.shot-img-box {
  aspect-ratio: 16 / 10;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid var(--border);
}

.shot-img-box img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.zoom-badge {
  position: absolute;
  right: 14px;
  bottom: 14px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(7, 9, 17, 0.78);
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  border: 1px solid rgba(255, 255, 255, 0.16);
}

.shot-caption-bar {
  padding: 16px 6px 10px;
}

.shot-caption-bar h3 {
  margin: 0 0 6px;
  font-size: 18px;
  font-weight: 680;
}

.shot-caption-bar p {
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary);
}

.shot-thumbs {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.shot-thumb {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 6px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--text-secondary);
  font-size: 11.5px;
  font-weight: 600;
}

.shot-thumb.active {
  border-color: var(--indigo);
  color: var(--text-primary);
  background: var(--indigo-soft);
}

.shot-thumb img {
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  border-radius: 7px;
}

/* Keyboard Shortcuts */
.shortcuts-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.shortcut-card {
  border-radius: 16px;
  padding: 16px 18px;
  display: flex;
  align-items: center;
  gap: 14px;
}

.keycap {
  flex-shrink: 0;
  padding: 7px 12px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 700;
  background: var(--keycap-bg);
  border: 1px solid var(--keycap-border);
  box-shadow: 0 2px 0 var(--keycap-border);
}

.shortcut-label {
  font-size: 13.5px;
  font-weight: 550;
  color: var(--text-secondary);
}

/* Pricing */
.pricing-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
  max-width: 920px;
  margin: 0 auto;
}

.pricing-card {
  border-radius: 24px;
  padding: 30px 28px;
  display: flex;
  flex-direction: column;
}

.pricing-card.is-recommended {
  border-color: rgba(99, 102, 241, 0.55);
  box-shadow: 0 24px 64px rgba(99, 102, 241, 0.22);
}

.plan-badge {
  display: inline-block;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
  color: var(--text-secondary);
  margin-bottom: 14px;
}

.plan-badge.pro {
  background: var(--indigo-soft);
  border-color: rgba(99, 102, 241, 0.42);
  color: var(--indigo);
}

html[data-theme='dark'] .plan-badge.pro {
  color: #a5b4fc;
}

.plan-name {
  margin: 0 0 8px;
  font-size: 22px;
  font-weight: 720;
}

.plan-tagline {
  margin: 0 0 20px;
  font-size: 13.8px;
  line-height: 1.6;
  color: var(--text-secondary);
}

.plan-price-row {
  padding-bottom: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--border);
}

.plan-price {
  font-size: 40px;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.plan-billing {
  font-size: 12.5px;
  color: var(--text-muted);
  margin-top: 4px;
}

.plan-features {
  list-style: none;
  padding: 0;
  margin: 0 0 26px;
  display: flex;
  flex-direction: column;
  gap: 11px;
  flex: 1;
}

.plan-features li {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  font-size: 13.8px;
  line-height: 1.5;
  color: var(--text-secondary);
}

.pf-check {
  color: var(--green);
  font-weight: 700;
  flex-shrink: 0;
}

.plan-cta {
  width: 100%;
}

.win-oss-banner {
  max-width: 920px;
  margin: 22px auto 0;
  padding: 24px 28px;
  border-radius: 22px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}

.win-oss-copy {
  flex: 1 1 360px;
}

.win-oss-copy .plan-badge {
  margin-bottom: 10px;
}

.win-oss-copy h3 {
  margin: 0 0 6px;
  font-size: 18px;
  font-weight: 700;
}

.win-oss-copy p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--text-secondary);
}

.win-oss-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.win-oss-shot-btn {
  position: relative;
  width: 100%;
  padding: 8px;
  border-radius: 16px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  overflow: hidden;
  transition: border-color 0.25s ease, transform 0.25s ease;
}

.win-oss-shot-btn:hover {
  border-color: var(--indigo);
  transform: translateY(-2px);
}

.win-oss-shot {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 10px;
}

.win-oss-shot-hint {
  position: absolute;
  right: 16px;
  bottom: 16px;
  padding: 5px 11px;
  border-radius: 999px;
  background: rgba(7, 9, 17, 0.78);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 600;
  border: 1px solid rgba(255, 255, 255, 0.16);
}

/* FAQ */
.faq-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.faq-card {
  border-radius: 20px;
  padding: 24px;
}

.faq-q {
  margin: 0 0 10px;
  font-size: 16px;
  font-weight: 680;
}

.faq-a {
  margin: 0;
  font-size: 13.8px;
  line-height: 1.7;
  color: var(--text-secondary);
}

/* Footer */
.site-footer {
  position: relative;
  z-index: 1;
  border-top: 1px solid var(--border);
  padding: 32px 0;
}

.footer-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.footer-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.footer-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
}

.footer-brand p {
  margin: 2px 0 0;
  font-size: 12.5px;
  color: var(--text-muted);
}

.footer-links {
  display: flex;
  align-items: center;
  gap: 18px;
  font-size: 13px;
  color: var(--text-secondary);
}

.footer-link-btn {
  background: transparent;
  border: none;
  padding: 0;
  color: inherit;
  font-size: inherit;
}

.footer-link-btn:hover,
.footer-links a:hover {
  color: var(--text-primary);
}

/* Modals */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(5, 7, 15, 0.76);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-card {
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 22px;
  background: var(--surface-strong);
  border: 1px solid var(--border-strong);
  box-shadow: var(--shadow-lg);
  padding: 20px 22px;
}

.modal-lightbox {
  max-width: 980px;
}

.modal-purchase {
  max-width: 660px;
}

.modal-privacy {
  max-width: 560px;
}

.modal-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 16px;
  font-size: 15.5px;
  font-weight: 700;
}

.modal-close {
  width: 30px;
  height: 30px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--text-primary);
}

.lightbox-img {
  width: 100%;
  border-radius: 14px;
  border: 1px solid var(--border);
}

.lightbox-desc {
  margin: 12px 0 0;
  font-size: 13.5px;
  color: var(--text-secondary);
}

.purchase-plan-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--indigo-soft);
  border: 1px solid rgba(99, 102, 241, 0.3);
  margin-bottom: 18px;
}

.purchase-plan-summary p {
  margin: 3px 0 0;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.purchase-price {
  font-size: 28px;
  font-weight: 800;
}

.purchase-body {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.qr-wrap {
  text-align: center;
  padding: 12px;
  border-radius: 14px;
  background: #ffffff;
  color: #0f172a;
}

.qr-img {
  width: 100%;
  border-radius: 8px;
  display: block;
}

.qr-caption {
  display: block;
  margin-top: 8px;
  font-size: 11.5px;
  font-weight: 600;
}

.purchase-info h4 {
  margin: 0 0 10px;
  font-size: 15px;
}

.purchase-steps {
  margin: 0 0 16px;
  padding-left: 18px;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.contact-box {
  padding: 12px;
  border-radius: 12px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.contact-label {
  display: block;
  font-size: 11.5px;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.contact-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.contact-row code {
  font-size: 13px;
  font-weight: 600;
}

.copy-mini-btn {
  padding: 5px 11px;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
  background: var(--indigo-soft);
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 600;
}

.privacy-content p {
  margin: 0 0 12px;
  font-size: 13.8px;
  line-height: 1.7;
  color: var(--text-secondary);
}

@media (max-width: 960px) {
  .nav-links {
    display: none;
  }
  .clips-grid,
  .bento-grid,
  .shortcuts-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .shot-thumbs {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .clips-grid,
  .bento-grid,
  .shortcuts-grid,
  .pricing-grid,
  .faq-grid,
  .purchase-body {
    grid-template-columns: 1fr;
  }
  .shot-thumbs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .pill-label {
    display: none;
  }
}
</style>
