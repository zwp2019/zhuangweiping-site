<template>
  <section id="services" class="section">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-eyebrow">{{ services.eyebrow }}</span>
        <h2 class="section-title">{{ services.title }}</h2>
        <p class="section-subtitle">{{ services.subtitle }}</p>
      </div>

      <!-- 3-Tab Switcher -->
      <div class="service-tabs reveal" role="tablist" aria-label="可承接业务类型">
        <button
          v-for="tab in services.tabs"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="activeTabId === tab.id"
          class="service-tab"
          :class="{ active: activeTabId === tab.id }"
          @click="activeTabId = tab.id"
        >
          <span class="tab-label">{{ tab.label }}</span>
          <span class="tab-badge">{{ tab.badge }}</span>
        </button>
      </div>

      <!-- Interactive Split Showcase Card -->
      <div class="glass-card showcase-card reveal" @pointermove="handleCardMouseMove">
        <Transition name="tab-slide" mode="out-in" @after-enter="onTabAfterEnter">
          <div :key="activeTabId" class="showcase-split">
            <div class="showcase-info">
              <div class="info-badges">
                <span class="case-type-pill">{{ currentTab.caseType }}</span>
                <span class="delivery-pill">{{ currentTab.badge }}</span>
              </div>

              <h3 class="case-title">{{ currentTab.caseTitle }}</h3>
              <p class="case-summary">{{ currentTab.summary }}</p>

              <ul class="deliverables-list">
                <li v-for="item in currentTab.deliverables" :key="item">
                  <span class="check-icon" aria-hidden="true">✓</span>
                  <span>{{ item }}</span>
                </li>
              </ul>

              <div class="case-actions">
                <a href="#contact" class="btn-primary">
                  <span>咨询此类项目</span>
                  <span aria-hidden="true">→</span>
                </a>

                <a
                  v-if="currentTab.demoUrl"
                  :href="currentTab.demoUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn-glass"
                >
                  <span>访问官网示例 demo.zhuangweiping.cn</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>

            <!-- Right Interactive Device Mockup Stage -->
            <div class="showcase-stage" data-parallax="-0.10">
          <!-- 1. Luxury Dark-Obsidian Interactive Cross-Border Storefront Preview -->
          <div
            v-if="currentTab.id === 'website'"
            class="browser-mockup tilt-3d"
            @pointermove="mockupTilt.onPointerMove"
            @pointerleave="mockupTilt.onPointerLeave"
          >
            <div class="browser-chrome">
              <div class="traffic-lights" aria-hidden="true">
                <span class="tl-red"></span><span class="tl-yellow"></span><span class="tl-green"></span>
              </div>
              <div class="url-bar">https://demo.zhuangweiping.cn</div>
              <a
                :href="currentTab.demoUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="demo-launch-btn"
              >
                打开完整示例站 ↗
              </a>
            </div>

            <div class="store-preview">
              <!-- Store Mini Navbar -->
              <div class="sp-nav">
                <div class="sp-brand">
                  <span class="sp-mark">S</span>
                  <span>SOLAERA</span>
                </div>
                <div class="sp-controls">
                  <div class="sp-currencies" role="group" aria-label="示例站币种预览">
                    <button
                      v-for="cur in ['USD', 'EUR', 'CNY']"
                      :key="cur"
                      type="button"
                      class="sp-cur-btn"
                      :class="{ active: demoCurrency === cur }"
                      @click="demoCurrency = cur"
                    >
                      {{ cur }}
                    </button>
                  </div>
                  <span class="sp-bag-badge" :class="{ pulse: bagPulse }">Bag {{ demoBagCount }}</span>
                </div>
              </div>

              <!-- Cinematic Product Banner -->
              <div class="sp-hero">
                <img
                  src="/showcase/store/commerce-hero.png"
                  alt="SOLAERA Aura One"
                  class="sp-hero-bg"
                />
                <div class="sp-hero-scrim"></div>
                <div class="sp-hero-content">
                  <span class="sp-eyebrow">GLOBAL DTC · 2026</span>
                  <h4>Aura One 声学氛围灯</h4>
                  <p>360° 全向声学腔体 · 42 国 DDP 包税直达</p>
                  <div class="sp-hero-row">
                    <strong class="sp-hero-price">{{ formatDemoMoney(349) }}</strong>
                    <button type="button" class="sp-add-btn" @click="addDemoPreviewItem('Aura One')">
                      + 加购体验
                    </button>
                  </div>
                  <div v-if="demoToast" class="sp-toast">{{ demoToast }}</div>
                </div>
              </div>

              <!-- 3-Item Real Hardware Strip -->
              <div class="sp-products">
                <button
                  v-for="item in demoPreviewItems"
                  :key="item.name"
                  type="button"
                  class="sp-prod-card"
                  @click="addDemoPreviewItem(item.name)"
                >
                  <img :src="item.img" :alt="item.name" />
                  <div class="sp-prod-meta">
                    <span class="sp-prod-name">{{ item.name }}</span>
                    <strong class="sp-prod-price">{{ formatDemoMoney(item.usd) }}</strong>
                  </div>
                </button>
              </div>

              <div class="sp-foot">
                <span>42 国 DDP 包税</span>
                <span>Stripe / Apple Pay</span>
                <span>深浅双主题</span>
              </div>
            </div>
          </div>

          <!-- 2. Interactive WeChat Mini-Program Phone Mockup -->
          <div
            v-else-if="currentTab.id === 'miniprogram'"
            class="phone-mockup tilt-3d"
            @pointermove="mockupTilt.onPointerMove"
            @pointerleave="mockupTilt.onPointerLeave"
          >
            <div class="phone-notch">
              <span class="notch-cam"></span>
            </div>

            <div class="mp-header">
              <span class="mp-title">智慧巡检工单 · 小程序</span>
              <span class="mp-capsule" aria-hidden="true">••• | ◉</span>
            </div>

            <div class="phone-screen">
              <div v-if="mpSubTab === 'work'" class="mp-body">
                <div class="mp-banner">
                  <div>
                    <div class="mp-banner-label">今日园区巡检进度</div>
                    <div class="mp-banner-val">{{ doneCount }} / {{ mpOrders.length }} 已闭环</div>
                  </div>
                  <button type="button" class="mp-scan-btn" @click="triggerMockScan">
                    模拟扫码
                  </button>
                </div>

                <div v-if="scanToast" class="mp-toast">{{ scanToast }}</div>

                <div class="mp-section-label">点击卡片切换工单状态（可交互）：</div>
                <button
                  v-for="order in mpOrders"
                  :key="order.id"
                  type="button"
                  class="mp-order-card"
                  @click="order.done = !order.done"
                >
                  <div class="mp-order-main">
                    <div class="mp-order-title">{{ order.title }}</div>
                    <div class="mp-order-sub">{{ order.area }}</div>
                  </div>
                  <span class="mp-status" :class="{ done: order.done }">
                    {{ order.done ? '已闭环 ✓' : '待处理' }}
                  </span>
                </button>
              </div>

              <div v-else class="mp-body">
                <div class="mp-section-label">全量工单台账（脱敏演示）</div>
                <div v-for="order in mpOrders" :key="order.id" class="mp-order-card static">
                  <div class="mp-order-main">
                    <div class="mp-order-title">{{ order.title }}</div>
                    <div class="mp-order-sub">{{ order.area }} · 负责人：张工</div>
                  </div>
                  <span class="mp-status" :class="{ done: order.done }">
                    {{ order.done ? '已完成' : '处理中' }}
                  </span>
                </div>
              </div>

              <div class="mp-tabbar">
                <button
                  type="button"
                  :class="{ active: mpSubTab === 'work' }"
                  @click="mpSubTab = 'work'"
                >
                  工作台
                </button>
                <button
                  type="button"
                  :class="{ active: mpSubTab === 'list' }"
                  @click="mpSubTab = 'list'"
                >
                  工单列表
                </button>
              </div>
            </div>
          </div>

          <!-- 3. Native iOS + Cross-Platform App Phone Mockup -->
          <div
            v-else
            class="phone-mockup tilt-3d"
            @pointermove="mockupTilt.onPointerMove"
            @pointerleave="mockupTilt.onPointerLeave"
          >
            <div class="phone-island"></div>

            <div class="app-mode-switch">
              <button
                type="button"
                :class="{ active: appMode === 'ios' }"
                @click="appMode = 'ios'"
              >
                iOS 原生 SwiftUI
              </button>
              <button
                type="button"
                :class="{ active: appMode === 'cross' }"
                @click="appMode = 'cross'"
              >
                安卓/iOS 双端
              </button>
            </div>

            <div class="phone-screen">
              <div v-if="appMode === 'ios'" class="app-screen-content">
                <div class="app-status-row">
                  <span class="app-pill ice">● WidgetKit 实时同步</span>
                  <span class="app-pill green">SwiftUI 原生</span>
                </div>
                <div class="app-hero-box">
                  <div class="app-q">微缸 AquaPocket · 桌面微生态</div>
                  <div class="app-badge-hit">✦ 水质 98% · 25.4°C 恒温</div>
                  <p class="app-a">
                    支持锁屏与桌面小组件一键喂食、换水与生态模拟，60fps 流畅原生动画与触觉反馈。
                  </p>
                </div>
                <div class="app-kpi-grid">
                  <div class="app-kpi">
                    <strong>60 fps</strong>
                    <span>原生渲染帧率</span>
                  </div>
                  <div class="app-kpi">
                    <strong>Widget</strong>
                    <span>桌面交互小组件</span>
                  </div>
                </div>
              </div>

              <div v-else class="app-screen-content">
                <div class="app-status-row">
                  <span class="app-pill ice">iOS + Android 同源</span>
                  <span class="app-pill green">实时在线</span>
                </div>
                <div class="app-kpi-grid">
                  <div class="app-kpi">
                    <strong>99.8%</strong>
                    <span>设备在线率</span>
                  </div>
                  <div class="app-kpi">
                    <strong>12,480</strong>
                    <span>接入终端数</span>
                  </div>
                </div>
                <div class="app-alert-item">
                  <span class="alert-dot"></span>
                  <div>
                    <div class="alert-t">2号配电室烟感复核</div>
                    <div class="alert-s">MQTT 毫秒推送 · 刚刚</div>
                  </div>
                </div>
                <div class="app-alert-item">
                  <span class="alert-dot ok"></span>
                  <div>
                    <div class="alert-t">边缘网关固件同步完成</div>
                    <div class="alert-s">Android / iOS 同步接收 · 3分钟前</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
            </div>
          </div>
        </Transition>
      </div>

      <!-- Visual Showcase Image Gallery for Active Tab -->
      <div v-if="currentTab.gallery && currentTab.gallery.length" class="gallery-wrap reveal">
        <div class="gallery-header">
          <span class="gallery-eyebrow">VISUAL SHOWCASE GALLERY</span>
          <span class="gallery-hint">点击任意效果图可放大查看</span>
        </div>
        <Transition name="tab-slide" mode="out-in" @after-enter="onTabAfterEnter">
          <div
            :key="activeTabId"
            class="gallery-grid"
            :class="{
              single: currentTab.gallery.length === 1,
              'two-col': currentTab.gallery.length === 2 || currentTab.gallery.length === 4
            }"
          >
            <button
              v-for="img in currentTab.gallery"
              :key="img.src"
              type="button"
              class="glass-card gallery-card tilt-3d"
              @click="lightboxImage = img"
              @pointermove="galleryTilt.onPointerMove"
              @pointerleave="galleryTilt.onPointerLeave"
            >
              <div class="gallery-img-wrap">
                <img
                  :src="img.src"
                  :alt="img.title"
                  :class="{ 'is-contain': img.fit === 'contain' }"
                  loading="lazy"
                />
              </div>
              <div class="gallery-meta">
                <div class="gallery-title">{{ img.title }}</div>
                <div class="gallery-caption">{{ img.caption }}</div>
              </div>
            </button>
          </div>
        </Transition>
      </div>

      <!-- 4-Step Collaboration Workflow -->
      <div class="workflow-grid reveal">
        <div v-for="step in services.workflow" :key="step.step" class="workflow-card">
          <span class="workflow-num">{{ step.step }}</span>
          <h4 class="workflow-title">{{ step.title }}</h4>
          <p class="workflow-desc">{{ step.desc }}</p>
        </div>
      </div>
    </div>

    <!-- High-Res Lightbox Modal -->
    <Teleport to="body">
      <Transition name="modal-pop">
        <div
          v-if="lightboxImage"
          class="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          @click.self="lightboxImage = null"
        >
          <div class="lightbox-card">
            <div class="lightbox-bar">
              <span>{{ lightboxImage.title }}</span>
              <button type="button" class="lightbox-close" @click="lightboxImage = null">
                关闭 ✕
              </button>
            </div>
            <img :src="lightboxImage.src" :alt="lightboxImage.title" class="lightbox-img" />
            <p class="lightbox-caption">{{ lightboxImage.caption }}</p>
          </div>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { createTilt3D } from '../composables/useTilt3D.js'

const mockupTilt = createTilt3D({ maxTilt: 8, perspective: 1100, scale: 1.01, lift: 4 })
const galleryTilt = createTilt3D({ maxTilt: 5, perspective: 1000, scale: 1.01, lift: 3 })

const props = defineProps({
  services: {
    type: Object,
    required: true
  }
})

const activeTabId = ref('website')
const lightboxImage = ref(null)
const mpSubTab = ref('work')
const scanToast = ref('')
const appMode = ref('ios')
const demoCurrency = ref('USD')
const demoBagCount = ref(2)
const demoToast = ref('')
const bagPulse = ref(false)

const demoPreviewItems = [
  { name: 'M1 Hi-Fi DAC', usd: 299, img: '/showcase/store/m1-dac.png' },
  { name: 'Halo Qi2 Dock', usd: 129, img: '/showcase/store/halo-dock.png' },
  { name: 'Nomad 140W', usd: 149, img: '/showcase/store/nomad-power.png' }
]

function formatDemoMoney(usd) {
  if (demoCurrency.value === 'EUR') return `€${Math.round(usd * 0.92)}`
  if (demoCurrency.value === 'CNY') return `¥${Math.round(usd * 7.25).toLocaleString('en-US')}`
  return `$${usd}`
}

function addDemoPreviewItem(itemName = 'Aura One') {
  demoBagCount.value += 1
  bagPulse.value = false
  requestAnimationFrame(() => {
    bagPulse.value = true
  })
  setTimeout(() => {
    bagPulse.value = false
  }, 420)
  demoToast.value = `已将 ${itemName} 加入示例购物袋`
  setTimeout(() => {
    demoToast.value = ''
  }, 1800)
}

const mpOrders = reactive([
  { id: 1, title: 'B3 消控室水压传感器巡检', area: '1号楼负三层', done: false },
  { id: 2, title: '配电房温度异常复核工单', area: '东区配电间', done: true },
  { id: 3, title: '4G 网关离线重启核验', area: '2号厂房门口', done: false }
])

const currentTab = computed(
  () => props.services.tabs.find((t) => t.id === activeTabId.value) || props.services.tabs[0]
)

const doneCount = computed(() => mpOrders.filter((o) => o.done).length)

function triggerMockScan() {
  const timeStr = new Date().toLocaleTimeString('zh-CN', { hour12: false })
  scanToast.value = `扫码核验成功（${timeStr}）：设备在线正常`
  const pending = mpOrders.find((o) => !o.done)
  if (pending) {
    pending.done = true
  }
  setTimeout(() => {
    scanToast.value = ''
  }, 2600)
}

function handleCardMouseMove(e) {
  const card = e.currentTarget
  const rect = card.getBoundingClientRect()
  card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`)
  card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`)
}

function handleKeydown(e) {
  if (e.key === 'Escape' && lightboxImage.value) {
    lightboxImage.value = null
  }
}

function onTabAfterEnter() {
  window.dispatchEvent(new Event('resize'))
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
</script>

<style scoped>
.service-tabs {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 6px;
  margin-bottom: 22px;
  border-radius: 18px;
  background: var(--surface);
  border: 1px solid var(--border);
  backdrop-filter: blur(14px);
}

.service-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 12px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 600;
  transition: all 0.25s ease;
}

.service-tab:hover {
  color: var(--text-primary);
}

.service-tab.active {
  color: var(--btn-primary-fg);
  background: var(--btn-primary-bg);
  box-shadow: 0 8px 22px rgba(125, 211, 252, 0.16);
}

.tab-badge {
  font-size: 11px;
  font-weight: 500;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(125, 211, 252, 0.16);
  color: var(--accent-ice);
}

.service-tab.active .tab-badge {
  background: rgba(125, 211, 252, 0.24);
  color: inherit;
  opacity: 0.85;
}

.showcase-card {
  padding: 32px;
  margin-bottom: 20px;
}

.showcase-split {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: 32px;
  align-items: center;
}

.info-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.case-type-pill,
.delivery-pill {
  font-size: 11.5px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
}

.case-type-pill {
  color: var(--accent-ice);
  background: rgba(125, 211, 252, 0.14);
}

.delivery-pill {
  color: var(--text-secondary);
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.case-title {
  margin: 0 0 12px;
  font-size: 24px;
  font-weight: 680;
  letter-spacing: -0.025em;
  color: var(--text-primary);
}

.case-summary {
  margin: 0 0 20px;
  font-size: 14.5px;
  line-height: 1.75;
  color: var(--text-secondary);
}

.deliverables-list {
  list-style: none;
  padding: 0;
  margin: 0 0 26px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 14px;
}

.deliverables-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text-primary);
}

.check-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  font-size: 11px;
  color: var(--accent-green);
  background: rgba(52, 211, 153, 0.15);
  flex-shrink: 0;
}

.case-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

/* Mockup Stage */
.showcase-stage {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 360px;
  perspective: 1200px;
}

/* Luxury Dark-Obsidian Interactive Storefront Browser Mockup */
.browser-mockup {
  width: 100%;
  border-radius: 18px;
  background: #090a0f;
  border: 1px solid rgba(223, 177, 117, 0.28);
  box-shadow: 0 26px 64px rgba(0, 0, 0, 0.42);
  overflow: hidden;
  color: #f5f5f2;
}

.browser-chrome {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  background: #12141c;
}

.traffic-lights {
  display: flex;
  gap: 6px;
}

.traffic-lights span {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.tl-red {
  background: #ff5f56;
}
.tl-yellow {
  background: #ffbd2e;
}
.tl-green {
  background: #27c93f;
}

.url-bar {
  flex: 1;
  text-align: center;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  color: #9ca3af;
  padding: 4px 8px;
  border-radius: 6px;
  background: #08090d;
  border: 1px solid rgba(255, 255, 255, 0.09);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.demo-launch-btn {
  background: rgba(223, 177, 117, 0.16);
  border: 1px solid rgba(223, 177, 117, 0.38);
  color: #f1cb96;
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
  white-space: nowrap;
}

.store-preview {
  padding: 14px;
  background: radial-gradient(circle at 75% 15%, rgba(223, 177, 117, 0.12), #090a0f 65%);
}

.sp-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding-bottom: 10px;
  margin-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.sp-brand {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.16em;
  color: #f5f5f2;
}

.sp-mark {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  display: grid;
  place-items: center;
  background: #dfb175;
  color: #090a0d;
  font-size: 11px;
  letter-spacing: 0;
}

.sp-controls {
  display: flex;
  align-items: center;
  gap: 6px;
}

.sp-currencies {
  display: inline-flex;
  padding: 2px;
  border-radius: 999px;
  background: #141620;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.sp-cur-btn {
  border: none;
  background: transparent;
  color: #9ca3af;
  font-size: 10px;
  font-weight: 700;
  padding: 3px 7px;
  border-radius: 999px;
}

.sp-cur-btn.active {
  background: #dfb175;
  color: #08090d;
}

.sp-bag-badge {
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 10.5px;
  font-weight: 600;
  color: #f1cb96;
  transition: transform 0.25s var(--ease-out-expo), border-color 0.25s ease;
}

.sp-bag-badge.pulse {
  animation: miniBagBounce 0.38s var(--ease-out-expo);
  border-color: #dfb175;
}

@keyframes miniBagBounce {
  0% {
    transform: scale(1);
  }
  45% {
    transform: scale(1.18);
  }
  100% {
    transform: scale(1);
  }
}

.sp-hero {
  position: relative;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(223, 177, 117, 0.24);
  min-height: 158px;
  display: flex;
  align-items: flex-end;
  padding: 16px;
  margin-bottom: 10px;
}

.sp-hero-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 62% 38%;
}

.sp-hero-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(8, 9, 13, 0.94) 0%, rgba(8, 9, 13, 0.72) 55%, rgba(8, 9, 13, 0.18) 100%);
}

.sp-hero-content {
  position: relative;
  z-index: 2;
  max-width: 72%;
}

.sp-eyebrow {
  display: block;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: #dfb175;
  margin-bottom: 4px;
}

.sp-hero-content h4 {
  margin: 0 0 4px;
  font-size: 16px;
  color: #ffffff;
}

.sp-hero-content p {
  margin: 0 0 10px;
  font-size: 11px;
  color: #cbd5e1;
}

.sp-hero-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sp-hero-price {
  font-size: 15px;
  color: #f1cb96;
}

.sp-add-btn {
  padding: 5px 11px;
  border-radius: 999px;
  border: none;
  background: #dfb175;
  color: #08090d;
  font-size: 11px;
  font-weight: 700;
}

.sp-toast {
  margin-top: 6px;
  font-size: 10.5px;
  color: #34d399;
  font-weight: 600;
}

.sp-products {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 10px;
}

.sp-prod-card {
  text-align: left;
  padding: 6px;
  border-radius: 10px;
  background: #13151e;
  border: 1px solid rgba(255, 255, 255, 0.09);
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.sp-prod-card:hover {
  border-color: rgba(223, 177, 117, 0.55);
  transform: translateY(-1px);
}

.sp-prod-card img {
  width: 100%;
  aspect-ratio: 5 / 4;
  object-fit: cover;
  border-radius: 7px;
  margin-bottom: 6px;
}

.sp-prod-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 4px;
}

.sp-prod-name {
  font-size: 10px;
  color: #e5e7eb;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sp-prod-price {
  font-size: 10.5px;
  color: #dfb175;
  flex-shrink: 0;
}

.sp-foot {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: #9ca3af;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}

/* Phone Mockups */
.phone-mockup {
  width: 292px;
  border-radius: 34px;
  padding: 12px;
  background: var(--bg-elevated);
  border: 2px solid var(--border-strong);
  box-shadow: 0 24px 56px rgba(0, 0, 0, 0.32);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.phone-notch {
  width: 72px;
  height: 14px;
  margin: 0 auto;
  border-radius: 999px;
  background: var(--surface-subtle);
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 6px;
}

.notch-cam {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent-ice);
  opacity: 0.7;
}

.phone-island {
  width: 82px;
  height: 18px;
  margin: 0 auto;
  border-radius: 999px;
  background: #000000;
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.mp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 6px;
}

.mp-title {
  font-size: 12px;
  font-weight: 650;
  color: var(--text-primary);
}

.mp-capsule {
  font-size: 10px;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  color: var(--text-secondary);
}

.phone-screen {
  border-radius: 20px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
  overflow: hidden;
  min-height: 270px;
  display: flex;
  flex-direction: column;
}

.mp-body {
  padding: 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mp-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.2), rgba(99, 102, 241, 0.16));
  border: 1px solid rgba(125, 211, 252, 0.3);
}

.mp-banner-label { font-size: 10px; color: var(--text-secondary); }
.mp-banner-val { font-size: 14px; font-weight: 700; color: var(--text-primary); }

.mp-scan-btn {
  border: none;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  background: var(--btn-primary-bg);
  color: var(--btn-primary-fg);
}

.mp-toast {
  font-size: 10.5px;
  color: var(--accent-green);
  background: rgba(52, 211, 153, 0.14);
  padding: 5px 8px;
  border-radius: 8px;
  text-align: center;
}

.mp-section-label { font-size: 10.5px; color: var(--text-muted); }

.mp-order-card {
  width: 100%;
  text-align: left;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--surface);
  border: 1px solid var(--border);
  color: inherit;
}

.mp-order-card.static { cursor: default; }
.mp-order-title { font-size: 11.5px; font-weight: 600; color: var(--text-primary); }
.mp-order-sub { font-size: 10px; color: var(--text-muted); }

.mp-status {
  font-size: 10px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 999px;
  color: var(--accent-amber);
  background: rgba(251, 191, 36, 0.15);
  white-space: nowrap;
}

.mp-status.done {
  color: var(--accent-green);
  background: rgba(52, 211, 153, 0.15);
}

.mp-tabbar {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  border-top: 1px solid var(--border);
  background: var(--surface);
}

.mp-tabbar button {
  border: none;
  background: transparent;
  padding: 9px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-muted);
}

.mp-tabbar button.active { color: var(--accent-ice); }

.app-mode-switch {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 4px;
  padding: 3px;
  border-radius: 10px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.app-mode-switch button {
  border: none;
  background: transparent;
  padding: 5px 6px;
  border-radius: 7px;
  font-size: 10.5px;
  font-weight: 600;
  color: var(--text-muted);
}

.app-mode-switch button.active {
  background: var(--btn-primary-bg);
  color: var(--btn-primary-fg);
}

.app-screen-content {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}

.app-status-row {
  display: flex;
  justify-content: space-between;
  gap: 6px;
}

.app-pill {
  font-size: 10px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 999px;
}

.app-pill.red { color: #f87171; background: rgba(248, 113, 113, 0.14); }
.app-pill.orange { color: #fb923c; background: rgba(251, 146, 60, 0.14); }
.app-pill.ice { color: var(--accent-ice); background: rgba(125, 211, 252, 0.14); }
.app-pill.green { color: var(--accent-green); background: rgba(52, 211, 153, 0.14); }

.app-hero-box {
  padding: 12px;
  border-radius: 12px;
  background: var(--surface);
  border: 1px solid var(--border);
}

.app-q { font-size: 11.5px; font-weight: 650; color: #fb923c; margin-bottom: 6px; }
.app-badge-hit { display: inline-block; font-size: 10px; font-weight: 600; color: var(--accent-green); margin-bottom: 6px; }
.app-a { margin: 0; font-size: 11.5px; line-height: 1.55; color: var(--text-primary); }

.app-wave {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 36px;
}

.app-wave span {
  width: 3px;
  height: 10px;
  border-radius: 999px;
  background: var(--accent-ice);
  animation: eqWave 1.1s ease-in-out infinite;
  animation-delay: calc(var(--i) * 0.08s);
}

@keyframes eqWave {
  0%, 100% { height: 6px; opacity: 0.45; }
  50% { height: 28px; opacity: 1; }
}

.app-kpi-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.app-kpi { padding: 10px; border-radius: 10px; background: var(--surface); border: 1px solid var(--border); }
.app-kpi strong { display: block; font-size: 15px; color: var(--text-primary); }
.app-kpi span { font-size: 10px; color: var(--text-muted); }

.app-alert-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 10px;
  border-radius: 10px;
  background: var(--surface);
  border: 1px solid var(--border);
}

.alert-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent-amber); flex-shrink: 0; }
.alert-dot.ok { background: var(--accent-green); }
.alert-t { font-size: 11.5px; font-weight: 600; color: var(--text-primary); }
.alert-s { font-size: 10px; color: var(--text-muted); }

/* Visual Gallery Strip */
.gallery-wrap {
  margin-bottom: 20px;
}

.gallery-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.gallery-eyebrow {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--accent-ice);
}

.gallery-hint {
  font-size: 12px;
  color: var(--text-muted);
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.gallery-grid.single {
  grid-template-columns: minmax(0, 1fr);
  max-width: 780px;
  margin: 0 auto;
}

.gallery-grid.two-col {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.gallery-card {
  text-align: left;
  padding: 0;
  border-radius: 18px;
  display: flex;
  flex-direction: column;
}

.gallery-img-wrap {
  aspect-ratio: 16 / 9;
  width: 100%;
  overflow: hidden;
  background: var(--bg-elevated);
  border-bottom: 1px solid var(--border);
}

.gallery-img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
  transition: scale 0.5s var(--ease-out-expo);
}

.gallery-img-wrap img.is-contain {
  object-fit: contain;
  padding: 12px;
  background: radial-gradient(circle at 50% 45%, rgba(125, 211, 252, 0.12), var(--bg-elevated) 78%);
}

.gallery-card:hover .gallery-img-wrap img {
  scale: 1.02;
}

.gallery-meta {
  padding: 14px 16px;
}

.gallery-title {
  font-size: 14px;
  font-weight: 650;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.gallery-caption {
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-secondary);
}

/* 4-Step Workflow Strip */
.workflow-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.workflow-card {
  padding: 18px 20px;
  border-radius: 16px;
  background: var(--surface);
  border: 1px solid var(--border);
  backdrop-filter: blur(14px);
}

.workflow-num {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  font-weight: 700;
  color: var(--accent-ice);
}

.workflow-title {
  margin: 6px 0 4px;
  font-size: 14.5px;
  font-weight: 650;
  color: var(--text-primary);
}

.workflow-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--text-secondary);
}

/* Lightbox */
.lightbox-backdrop {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: rgba(5, 6, 10, 0.82);
  backdrop-filter: blur(14px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.lightbox-card {
  width: 100%;
  max-width: 900px;
  border-radius: 20px;
  background: var(--modal-bg);
  border: 1px solid var(--border-strong);
  overflow: hidden;
  box-shadow: 0 32px 90px rgba(0, 0, 0, 0.6);
}

.lightbox-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 18px;
  border-bottom: 1px solid var(--border);
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
}

.lightbox-close {
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--surface-subtle);
  color: var(--text-primary);
  font-size: 12px;
}

.lightbox-img {
  width: 100%;
  max-height: 70vh;
  object-fit: contain;
  display: block;
  background: #050507;
}

.lightbox-caption {
  margin: 0;
  padding: 12px 18px;
  font-size: 13px;
  color: var(--text-secondary);
}

@media (max-width: 920px) {
  .showcase-card {
    padding: 24px;
  }
  .showcase-split {
    grid-template-columns: 1fr;
  }
  .deliverables-list,
  .workflow-grid,
  .gallery-grid,
  .gallery-grid.two-col {
    grid-template-columns: 1fr;
  }
}
</style>
