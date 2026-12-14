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

          <!-- 2. Playable LastChamber Russian-Roulette Mini-Game Phone Mockup -->
          <div
            v-else-if="currentTab.id === 'miniprogram'"
            class="phone-mockup lc-phone tilt-3d"
            :class="{ 'is-shaking': lcShake }"
            @pointermove="mockupTilt.onPointerMove"
            @pointerleave="mockupTilt.onPointerLeave"
          >
            <div class="phone-island"></div>

            <div class="mp-header">
              <span class="mp-title lc-title">电弧对决 · 微信小游戏</span>
              <span class="mp-capsule lc-capsule" aria-hidden="true">••• | ◉</span>
            </div>

            <div class="lc-screen">
              <!-- Top Combatants HUD -->
              <div class="lc-hud">
                <div class="lc-fighter">
                  <span class="lc-name">VEGA AI</span>
                  <div class="lc-pips">
                    <span
                      v-for="n in 3"
                      :key="`ai-${n}`"
                      class="lc-pip enemy"
                      :class="{ filled: n <= lcAiHp }"
                    ></span>
                  </div>
                </div>

                <div class="lc-ammo-pill">
                  <span class="ammo-live">⚡{{ lcLiveLeft }}</span>
                  <span class="ammo-sep">/</span>
                  <span class="ammo-blank">○{{ lcBlankLeft }}</span>
                </div>

                <div class="lc-fighter right">
                  <span class="lc-name">你</span>
                  <div class="lc-pips">
                    <span
                      v-for="n in 3"
                      :key="`me-${n}`"
                      class="lc-pip player"
                      :class="{ filled: n <= lcPlayerHp }"
                    ></span>
                  </div>
                </div>
              </div>

              <!-- Cyber Robot Opponent + Rotating 6-Slot Arc Cylinder -->
              <div class="lc-arena" :class="{ 'flash-hit': lcFlash }">
                <div class="lc-bot" :class="{ stunned: lcBotHit, busy: lcBusy }">
                  <svg viewBox="0 0 80 62" class="lc-bot-svg" aria-hidden="true">
                    <rect x="16" y="8" width="48" height="36" rx="10" fill="#1b1f2a" stroke="rgba(255,255,255,0.16)" stroke-width="2" />
                    <rect x="24" y="17" width="32" height="14" rx="5" fill="#090b10" />
                    <circle cx="33" cy="24" r="3.4" :fill="lcBotHit ? '#38bdf8' : '#ef4444'" />
                    <circle cx="47" cy="24" r="3.4" :fill="lcBotHit ? '#38bdf8' : '#ef4444'" />
                    <path
                      v-if="lcPlayerHp <= 0"
                      d="M32 36 Q40 41 48 36"
                      stroke="#ef4444"
                      stroke-width="2"
                      fill="none"
                      stroke-linecap="round"
                    />
                    <path
                      v-else
                      d="M33 36 L47 36"
                      stroke="#64748b"
                      stroke-width="2"
                      stroke-linecap="round"
                    />
                    <line x1="40" y1="2" x2="40" y2="8" stroke="#ef4444" stroke-width="2" />
                    <circle cx="40" cy="2" r="2.2" fill="#f87171" />
                  </svg>
                </div>

                <div class="lc-chamber-wrap">
                  <svg
                    viewBox="0 0 100 100"
                    class="lc-cylinder-svg"
                    :style="{ transform: `rotate(${lcIndex * -60}deg)` }"
                    aria-hidden="true"
                  >
                    <circle cx="50" cy="50" r="42" fill="#131620" stroke="rgba(248,113,113,0.38)" stroke-width="2" />
                    <circle cx="50" cy="50" r="11" fill="#090b10" stroke="rgba(125,211,252,0.45)" stroke-width="1.5" />
                    <circle
                      v-for="slot in 6"
                      :key="slot"
                      :cx="50 + 27 * Math.cos(((slot - 1) * 60 - 90) * (Math.PI / 180))"
                      :cy="50 + 27 * Math.sin(((slot - 1) * 60 - 90) * (Math.PI / 180))"
                      r="8.5"
                      :fill="lcSlotFill(slot - 1)"
                      :stroke="lcSlotStroke(slot - 1)"
                      stroke-width="1.8"
                    />
                  </svg>
                  <span class="lc-pointer" aria-hidden="true">▼</span>
                </div>

                <div class="lc-status-bar" :class="{ warn: lcOverloadActive || lcScannedLive === true }">
                  {{ lcStatus }}
                </div>
              </div>

              <!-- Controls / Result -->
              <div v-if="lcWinner" class="lc-end-box">
                <div class="lc-end-title">
                  {{ lcWinner === 'win' ? '⚡ 击溃 VEGA · 你赢了！' : '💥 被高压电弧击穿' }}
                </div>
                <button type="button" class="lc-btn primary full" @click="resetLastChamber">
                  再来一局 ↻
                </button>
              </div>

              <div v-else class="lc-controls">
                <div class="lc-items-row">
                  <button
                    type="button"
                    class="lc-item-btn"
                    :disabled="lcBusy || lcScans <= 0 || lcScannedIndex === lcIndex"
                    @click="useLcScan"
                  >
                    🔍 扫描 ({{ lcScans }})
                  </button>
                  <button
                    type="button"
                    class="lc-item-btn"
                    :class="{ armed: lcOverloadActive }"
                    :disabled="lcBusy || lcOverloads <= 0 || lcOverloadActive"
                    @click="useLcOverload"
                  >
                    ⚡ 过载 ×2 ({{ lcOverloads }})
                  </button>
                </div>

                <div class="lc-actions-row">
                  <button
                    type="button"
                    class="lc-btn ghost"
                    :disabled="lcBusy"
                    @click="fireLastChamber('self')"
                  >
                    自我测试
                  </button>
                  <button
                    type="button"
                    class="lc-btn primary"
                    :disabled="lcBusy"
                    @click="fireLastChamber('ai')"
                  >
                    电击对手
                  </button>
                </div>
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

      <!-- 4-Step Collaboration Workflow -->
      <div class="workflow-grid reveal">
        <div v-for="step in services.workflow" :key="step.step" class="workflow-card">
          <span class="workflow-num">{{ step.step }}</span>
          <h4 class="workflow-title">{{ step.title }}</h4>
          <p class="workflow-desc">{{ step.desc }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { createTilt3D } from '../composables/useTilt3D.js'

const mockupTilt = createTilt3D({ maxTilt: 8, perspective: 1100, scale: 1.01, lift: 4 })

const props = defineProps({
  services: {
    type: Object,
    required: true
  }
})

const activeTabId = ref('website')
const appMode = ref('ios')
const demoCurrency = ref('USD')
const demoBagCount = ref(2)
const demoToast = ref('')
const bagPulse = ref(false)

// Playable LastChamber Russian-Roulette Mini-Game State
const lcChambers = ref([])
const lcIndex = ref(0)
const lcPlayerHp = ref(3)
const lcAiHp = ref(3)
const lcScans = ref(2)
const lcOverloads = ref(1)
const lcOverloadActive = ref(false)
const lcScannedIndex = ref(-1)
const lcScannedLive = ref(null)
const lcBusy = ref(false)
const lcBotHit = ref(false)
const lcShake = ref(false)
const lcFlash = ref(false)
const lcWinner = ref(null) // 'win' | 'lose' | null
const lcStatus = ref('轮到你行动 · 点击自测或电击对手')
let lcAiTimer = null

function buildChambers() {
  const arr = [true, true, false, false, false, false]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function resetLastChamber() {
  clearTimeout(lcAiTimer)
  lcChambers.value = buildChambers()
  lcIndex.value = 0
  lcPlayerHp.value = 3
  lcAiHp.value = 3
  lcScans.value = 2
  lcOverloads.value = 1
  lcOverloadActive.value = false
  lcScannedIndex.value = -1
  lcScannedLive.value = null
  lcBusy.value = false
  lcBotHit.value = false
  lcShake.value = false
  lcFlash.value = false
  lcWinner.value = null
  lcStatus.value = '新转轮装填完毕 · 2 高压 / 4 空槽'
}

resetLastChamber()

const lcLiveLeft = computed(() =>
  lcChambers.value.slice(lcIndex.value).filter(Boolean).length
)
const lcBlankLeft = computed(() =>
  lcChambers.value.slice(lcIndex.value).filter((v) => !v).length
)

function lcSlotFill(slotIdx) {
  if (slotIdx < lcIndex.value) return '#0b0d14'
  if (slotIdx === lcIndex.value && lcScannedIndex.value === lcIndex.value) {
    return lcScannedLive.value ? 'rgba(239, 68, 68, 0.35)' : 'rgba(56, 189, 248, 0.28)'
  }
  return '#1f2433'
}

function lcSlotStroke(slotIdx) {
  if (slotIdx < lcIndex.value) return 'rgba(255,255,255,0.08)'
  if (slotIdx === lcIndex.value) {
    if (lcScannedIndex.value === lcIndex.value) {
      return lcScannedLive.value ? '#ef4444' : '#38bdf8'
    }
    return '#fbbf24'
  }
  return 'rgba(255,255,255,0.22)'
}

function useLcScan() {
  if (lcBusy.value || lcScans.value <= 0 || lcScannedIndex.value === lcIndex.value) return
  lcScans.value -= 1
  const live = lcChambers.value[lcIndex.value]
  lcScannedIndex.value = lcIndex.value
  lcScannedLive.value = live
  lcStatus.value = live ? '🔍 扫描：当前槽位是【高压实弹 ⚡】' : '🔍 扫描：当前槽位是【空槽 ○】'
}

function useLcOverload() {
  if (lcBusy.value || lcOverloads.value <= 0 || lcOverloadActive.value) return
  lcOverloads.value -= 1
  lcOverloadActive.value = true
  lcStatus.value = '⚡ 过载激活：下一发高压伤害 ×2！'
}

function reloadIfEmpty() {
  if (lcIndex.value >= lcChambers.value.length) {
    lcChambers.value = buildChambers()
    lcIndex.value = 0
    lcScannedIndex.value = -1
    lcScannedLive.value = null
    return true
  }
  return false
}

function triggerHitFx(isBot) {
  lcFlash.value = true
  lcShake.value = true
  if (isBot) lcBotHit.value = true
  setTimeout(() => {
    lcFlash.value = false
    lcShake.value = false
    lcBotHit.value = false
  }, 420)
}

function fireLastChamber(target) {
  if (lcBusy.value || lcWinner.value) return
  const live = lcChambers.value[lcIndex.value]
  const dmg = lcOverloadActive.value ? 2 : 1
  lcOverloadActive.value = false
  lcScannedIndex.value = -1
  lcScannedLive.value = null
  lcIndex.value += 1

  if (target === 'self') {
    if (live) {
      lcPlayerHp.value = Math.max(0, lcPlayerHp.value - dmg)
      triggerHitFx(false)
      if (lcPlayerHp.value <= 0) {
        lcWinner.value = 'lose'
        lcStatus.value = '高压击穿，VEGA 获胜'
        return
      }
      lcStatus.value = `⚡ 自测中弹 -${dmg} HP！轮到 VEGA`
      scheduleAiTurn()
    } else {
      const reloaded = reloadIfEmpty()
      lcStatus.value = reloaded
        ? '○ 空槽安全，获得额外回合（已重新装填）'
        : '○ 空槽安全！继续你的回合'
    }
    return
  }

  // Target is AI
  if (live) {
    lcAiHp.value = Math.max(0, lcAiHp.value - dmg)
    triggerHitFx(true)
    if (lcAiHp.value <= 0) {
      lcWinner.value = 'win'
      lcStatus.value = `⚡ 命中 VEGA -${dmg} HP，击溃对手！`
      return
    }
    lcStatus.value = `⚡ 命中 VEGA -${dmg} HP！VEGA 准备反击…`
    scheduleAiTurn()
  } else {
    lcStatus.value = '○ 空槽未击中，轮到 VEGA 行动…'
    scheduleAiTurn()
  }
}

function scheduleAiTurn() {
  if (lcWinner.value) return
  reloadIfEmpty()
  lcBusy.value = true
  lcAiTimer = setTimeout(() => {
    if (lcWinner.value) return
    const live = lcChambers.value[lcIndex.value]
    const aiShootsPlayer = lcLiveLeft.value >= lcBlankLeft.value || Math.random() > 0.35
    lcIndex.value += 1

    if (aiShootsPlayer) {
      if (live) {
        lcPlayerHp.value = Math.max(0, lcPlayerHp.value - 1)
        triggerHitFx(false)
        if (lcPlayerHp.value <= 0) {
          lcWinner.value = 'lose'
          lcStatus.value = 'VEGA 击穿了你的护盾'
          lcBusy.value = false
          return
        }
        lcStatus.value = '⚡ VEGA 命中你 -1 HP！轮到你了'
      } else {
        lcStatus.value = '○ VEGA 开火为空槽！轮到你行动'
      }
    } else if (live) {
      lcAiHp.value = Math.max(0, lcAiHp.value - 1)
      triggerHitFx(true)
      if (lcAiHp.value <= 0) {
        lcWinner.value = 'win'
        lcStatus.value = '⚡ VEGA 自测误触高压，你赢了！'
        lcBusy.value = false
        return
      }
      lcStatus.value = '⚡ VEGA 自测中弹 -1 HP！轮到你'
    } else {
      lcStatus.value = '○ VEGA 自测为空槽 · 请继续操作'
    }

    reloadIfEmpty()
    lcBusy.value = false
  }, 750)
}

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

const currentTab = computed(
  () => props.services.tabs.find((t) => t.id === activeTabId.value) || props.services.tabs[0]
)

function handleCardMouseMove(e) {
  const card = e.currentTarget
  const rect = card.getBoundingClientRect()
  card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`)
  card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`)
}

function onTabAfterEnter() {
  window.dispatchEvent(new Event('resize'))
}

onBeforeUnmount(() => clearTimeout(lcAiTimer))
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

/* Playable LastChamber Mini-Game Mockup */
.phone-mockup.lc-phone {
  background: linear-gradient(165deg, #171016, #090a10);
  border-color: rgba(239, 68, 68, 0.36);
  color: #f8fafc;
}

.phone-mockup.lc-phone.is-shaking {
  animation: lcShake 0.36s ease;
}

@keyframes lcShake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px) rotate(-1deg); }
  65% { transform: translateX(5px) rotate(1deg); }
}

.lc-title {
  color: #f8fafc;
}

.lc-capsule {
  border-color: rgba(255, 255, 255, 0.18);
  color: #cbd5e1;
}

.lc-screen {
  border-radius: 20px;
  background: radial-gradient(circle at 50% 28%, rgba(239, 68, 68, 0.16), #090a0f 70%);
  border: 1px solid rgba(255, 255, 255, 0.09);
  padding: 11px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 292px;
}

.lc-hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.lc-fighter {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.lc-fighter.right {
  align-items: flex-end;
}

.lc-name {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: #cbd5e1;
}

.lc-pips {
  display: flex;
  gap: 4px;
}

.lc-pip {
  width: 14px;
  height: 5px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  transition: background-color 0.25s ease, box-shadow 0.25s ease;
}

.lc-pip.enemy.filled {
  background: #ef4444;
  box-shadow: 0 0 8px rgba(239, 68, 68, 0.65);
}

.lc-pip.player.filled {
  background: #34d399;
  box-shadow: 0 0 8px rgba(52, 211, 153, 0.65);
}

.lc-ammo-pill {
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 10.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.ammo-live { color: #f87171; }
.ammo-sep { color: #64748b; }
.ammo-blank { color: #94a3b8; }

.lc-arena {
  flex: 1;
  border-radius: 14px;
  background: rgba(5, 6, 10, 0.65);
  border: 1px solid rgba(255, 255, 255, 0.07);
  padding: 10px 8px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  transition: box-shadow 0.25s ease;
}

.lc-arena.flash-hit {
  box-shadow: inset 0 0 28px rgba(239, 68, 68, 0.5);
}

.lc-bot {
  transition: transform 0.25s ease, opacity 0.25s ease;
}

.lc-bot.stunned {
  transform: scale(0.92);
}

.lc-bot.busy {
  opacity: 0.78;
}

.lc-bot-svg {
  width: 68px;
  height: 52px;
  display: block;
}

.lc-chamber-wrap {
  position: relative;
  width: 78px;
  height: 78px;
  display: grid;
  place-items: center;
}

.lc-cylinder-svg {
  width: 72px;
  height: 72px;
  transition: transform 0.45s var(--ease-out-expo);
}

.lc-pointer {
  position: absolute;
  top: -3px;
  font-size: 9px;
  color: #fbbf24;
  line-height: 1;
}

.lc-status-bar {
  width: 100%;
  text-align: center;
  font-size: 10.5px;
  font-weight: 600;
  color: #e2e8f0;
  padding: 4px 6px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
}

.lc-status-bar.warn {
  color: #fbbf24;
  background: rgba(251, 191, 36, 0.14);
}

.lc-controls {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.lc-items-row,
.lc-actions-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
}

.lc-item-btn {
  padding: 5px 6px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.05);
  color: #cbd5e1;
  font-size: 10.5px;
  font-weight: 600;
}

.lc-item-btn.armed {
  border-color: #fbbf24;
  color: #fde68a;
  background: rgba(251, 191, 36, 0.16);
}

.lc-item-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.lc-btn {
  padding: 8px 10px;
  border-radius: 10px;
  font-size: 11.5px;
  font-weight: 700;
  border: 1px solid transparent;
}

.lc-btn.ghost {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.14);
  color: #f8fafc;
}

.lc-btn.primary {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: #ffffff;
  box-shadow: 0 6px 18px rgba(239, 68, 68, 0.35);
}

.lc-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.lc-end-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: center;
}

.lc-end-title {
  font-size: 12px;
  font-weight: 700;
  color: #fde68a;
}

.lc-btn.full {
  width: 100%;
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

@media (max-width: 920px) {
  .showcase-card {
    padding: 24px;
  }
  .showcase-split {
    grid-template-columns: 1fr;
  }
  .deliverables-list,
  .workflow-grid {
    grid-template-columns: 1fr;
  }
}
</style>
