<template>
  <section id="playground" class="section">
    <div class="container">
      <div class="section-header reveal">
        <span class="section-eyebrow">{{ playground.eyebrow }}</span>
        <h2 class="section-title">{{ playground.title }}</h2>
        <p class="section-subtitle">{{ playground.subtitle }}</p>
      </div>

      <!-- 3-Tab Switcher -->
      <div class="pg-tabs reveal" role="tablist" aria-label="互动实验室切换">
        <button
          v-for="tab in playground.tabs"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="currentTabId === tab.id"
          class="pg-tab"
          :class="{ active: currentTabId === tab.id }"
          @click="selectTab(tab.id)"
        >
          <span>{{ tab.label }}</span>
          <span class="pg-tab-badge">{{ tab.badge }}</span>
        </button>
      </div>

      <!-- Interactive Split Card -->
      <div class="glass-card pg-card luminous-border reveal" @pointermove="handleCardMouseMove">
        <Transition name="tab-slide" mode="out-in">
          <div :key="currentTabId" class="pg-split">
            <!-- Left Info Column -->
            <div class="pg-info">
              <div class="pg-badges">
                <span class="pg-tag-pill">{{ currentTab.tag }}</span>
                <span class="pg-meta-pill">{{ currentTab.badge }}</span>
              </div>

              <h3 class="pg-title">{{ currentTab.title }}</h3>
              <p class="pg-summary">{{ currentTab.summary }}</p>

              <ul class="pg-points">
                <li v-for="pt in currentTab.points" :key="pt">
                  <span class="check-icon" aria-hidden="true">✓</span>
                  <span>{{ pt }}</span>
                </li>
              </ul>

              <div class="pg-actions">
                <template v-if="currentTab.id === 'interviewer'">
                  <button
                    type="button"
                    class="btn-primary"
                    @click="$emit('open-interview')"
                  >
                    打开在线 AI 面试官 →
                  </button>
                  <button
                    type="button"
                    class="btn-glass"
                    @click="$emit('open-work', currentTab.workId)"
                  >
                    查看作品详情
                  </button>
                </template>

                <template v-else-if="currentTab.id === 'solaera'">
                  <a
                    :href="currentTab.demoUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn-primary"
                  >
                    访问完整示范站 ↗
                  </a>
                  <button
                    type="button"
                    class="btn-glass"
                    @click="$emit('open-work', currentTab.workId)"
                  >
                    查看作品详情 →
                  </button>
                </template>

                <template v-else>
                  <button
                    type="button"
                    class="btn-primary"
                    @click="$emit('open-work', currentTab.workId)"
                  >
                    查看完整作品介绍 →
                  </button>
                  <button type="button" class="btn-glass" @click="resetLastChamber">
                    重置本局游戏 ↻
                  </button>
                </template>
              </div>
            </div>

            <!-- Right Interactive Stage -->
            <div class="pg-stage">
              <!-- 1. Playable LastChamber Mini-Game -->
              <div
                v-if="currentTab.id === 'lastchamber'"
                class="lc-phone"
                :class="{ 'is-shaking': lcShake }"
              >
                <div class="phone-island"></div>

                <div class="mp-header">
                  <span class="mp-title">电弧对决 · 试玩版</span>
                  <span class="mp-capsule" aria-hidden="true">••• | ◉</span>
                </div>

                <div class="lc-screen">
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

              <!-- 2. SOLAERA Interactive Multi-Currency Preview -->
              <div v-else-if="currentTab.id === 'solaera'" class="browser-mockup">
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
                    打开 ↗
                  </a>
                </div>

                <div class="store-preview">
                  <div class="sp-nav">
                    <div class="sp-brand">
                      <span class="sp-mark">S</span>
                      <span>SOLAERA</span>
                    </div>
                    <div class="sp-controls">
                      <div class="sp-currencies" role="group" aria-label="币种切换预览">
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
                </div>
              </div>

              <!-- 3. AI Mock Interviewer Quick Launch Card -->
              <div v-else class="ai-launch-preview">
                <div class="ai-preview-frame">
                  <img
                    src="/showcase/app-ai-interviewer.png"
                    alt="AI 模拟面试官实时语音面试界面"
                  />
                </div>
                <div class="ai-preview-meta">
                  <div class="ai-privacy-chip">
                    <span class="dot"></span>
                    <span>零存储承诺 · API Key 与简历仅留内存</span>
                  </div>
                  <button
                    type="button"
                    class="btn-primary full-width"
                    @click="$emit('open-interview')"
                  >
                    立即免费进入模拟面试 →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  playground: {
    type: Object,
    required: true
  },
  activeTab: {
    type: String,
    default: 'lastchamber'
  }
})

const emit = defineEmits(['update:activeTab', 'open-work', 'open-interview'])

const currentTabId = ref(props.activeTab || 'lastchamber')

watch(
  () => props.activeTab,
  (val) => {
    if (val && props.playground.tabs.some((t) => t.id === val)) {
      currentTabId.value = val
    }
  }
)

function selectTab(id) {
  currentTabId.value = id
  emit('update:activeTab', id)
}

const currentTab = computed(
  () => props.playground.tabs.find((t) => t.id === currentTabId.value) || props.playground.tabs[0]
)

// SOLAERA multi-currency demo state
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
  }, 400)
  demoToast.value = `已将 ${itemName} 加入示例购物袋`
  setTimeout(() => {
    demoToast.value = ''
  }, 1800)
}

// LastChamber playable mini-game state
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
const lcWinner = ref(null)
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

const lcLiveLeft = computed(() => lcChambers.value.slice(lcIndex.value).filter(Boolean).length)
const lcBlankLeft = computed(() => lcChambers.value.slice(lcIndex.value).filter((v) => !v).length)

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

function handleCardMouseMove(e) {
  const card = e.currentTarget
  const rect = card.getBoundingClientRect()
  card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`)
  card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`)
}

onBeforeUnmount(() => clearTimeout(lcAiTimer))
</script>

<style scoped>
.pg-tabs {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 5px;
  margin-bottom: 20px;
  border-radius: 16px;
  background: var(--surface);
  border: 1px solid var(--border);
}

.pg-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 15px;
  border-radius: 11px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 13.5px;
  font-weight: 550;
  transition: all 0.2s ease;
}

.pg-tab:hover {
  color: var(--text-primary);
}

.pg-tab.active {
  color: var(--btn-primary-fg);
  background: var(--btn-primary-bg);
}

.pg-tab-badge {
  font-size: 11px;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.14);
  color: var(--accent-ice);
}

.pg-tab.active .pg-tab-badge {
  background: rgba(125, 211, 252, 0.22);
  color: inherit;
  opacity: 0.88;
}

.pg-card {
  padding: 30px;
}

.pg-split {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 32px;
  align-items: center;
}

.pg-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.pg-tag-pill {
  font-size: 11.5px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
  color: var(--accent-ice);
  background: rgba(56, 189, 248, 0.12);
}

.pg-meta-pill {
  font-size: 11.5px;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 999px;
  color: var(--text-secondary);
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.pg-title {
  margin: 0 0 12px;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--text-primary);
}

.pg-summary {
  margin: 0 0 18px;
  font-size: 14.5px;
  line-height: 1.72;
  color: var(--text-secondary);
}

.pg-points {
  list-style: none;
  margin: 0 0 24px;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pg-points li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--text-secondary);
}

.check-icon {
  color: var(--accent-green);
  font-weight: 700;
  flex-shrink: 0;
}

.pg-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.pg-stage {
  display: flex;
  justify-content: center;
  align-items: center;
}

/* LastChamber Phone Mockup */
.lc-phone {
  width: 100%;
  max-width: 340px;
  border-radius: 30px;
  padding: 12px 14px 16px;
  background: #0b0d13;
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
  color: #f4f4f6;
}

.lc-phone.is-shaking {
  animation: shake 0.36s ease;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  45% { transform: translateX(6px); }
  70% { transform: translateX(-3px); }
}

.phone-island {
  width: 72px;
  height: 16px;
  margin: 0 auto 10px;
  border-radius: 999px;
  background: #000000;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.mp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.mp-title {
  font-size: 12px;
  font-weight: 600;
  color: #e2e8f0;
}

.mp-capsule {
  font-size: 10px;
  padding: 3px 8px;
  border-radius: 999px;
  color: #cbd5e1;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.06);
}

.lc-screen {
  border-radius: 20px;
  padding: 12px;
  background: radial-gradient(circle at 50% 18%, rgba(239, 68, 68, 0.14), #090b10 70%);
  border: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.lc-hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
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
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #cbd5e1;
}

.lc-pips {
  display: flex;
  gap: 4px;
}

.lc-pip {
  width: 11px;
  height: 11px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.12);
}

.lc-pip.enemy.filled {
  background: #ef4444;
  box-shadow: 0 0 8px rgba(239, 68, 68, 0.6);
}

.lc-pip.player.filled {
  background: #38bdf8;
  box-shadow: 0 0 8px rgba(56, 189, 248, 0.6);
}

.lc-ammo-pill {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  display: flex;
  gap: 4px;
}

.ammo-live { color: #f87171; }
.ammo-sep { color: #64748b; }
.ammo-blank { color: #7dd3fc; }

.lc-arena {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 10px 8px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.03);
  transition: background-color 0.2s ease;
}

.lc-arena.flash-hit {
  background: rgba(239, 68, 68, 0.25);
}

.lc-bot {
  width: 72px;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.lc-bot.stunned {
  transform: scale(0.92) rotate(-6deg);
}

.lc-bot.busy {
  opacity: 0.78;
}

.lc-chamber-wrap {
  position: relative;
  width: 96px;
  height: 96px;
}

.lc-cylinder-svg {
  width: 100%;
  height: 100%;
  transition: transform 0.42s var(--ease-out-expo);
}

.lc-pointer {
  position: absolute;
  top: -8px;
  left: 50%;
  transform: translateX(-50%);
  color: #fbbf24;
  font-size: 12px;
}

.lc-status-bar {
  width: 100%;
  text-align: center;
  font-size: 11.5px;
  padding: 6px 8px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.06);
  color: #cbd5e1;
}

.lc-status-bar.warn {
  background: rgba(239, 68, 68, 0.2);
  color: #fecaca;
}

.lc-controls,
.lc-end-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.lc-end-title {
  text-align: center;
  font-size: 13px;
  font-weight: 700;
  color: #f8fafc;
}

.lc-items-row,
.lc-actions-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.lc-item-btn {
  padding: 7px 6px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: #e2e8f0;
  font-size: 11.5px;
  font-weight: 600;
}

.lc-item-btn.armed {
  border-color: #fbbf24;
  color: #fef08a;
  background: rgba(251, 191, 36, 0.18);
}

.lc-item-btn:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

.lc-btn {
  padding: 9px 10px;
  border-radius: 10px;
  border: 1px solid transparent;
  font-size: 12.5px;
  font-weight: 700;
}

.lc-btn.primary {
  background: #ef4444;
  color: #ffffff;
}

.lc-btn.ghost {
  background: rgba(56, 189, 248, 0.15);
  border-color: rgba(56, 189, 248, 0.35);
  color: #bae6fd;
}

.lc-btn.full {
  width: 100%;
}

.lc-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

/* SOLAERA Browser Mockup */
.browser-mockup {
  width: 100%;
  border-radius: 16px;
  overflow: hidden;
  background: #0a0c12;
  border: 1px solid var(--border-strong);
  box-shadow: 0 22px 54px rgba(0, 0, 0, 0.34);
  color: #f4f4f6;
}

.browser-chrome {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  background: #141720;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.traffic-lights {
  display: flex;
  gap: 5px;
}

.traffic-lights span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.tl-red { background: #ef4444; }
.tl-yellow { background: #f59e0b; }
.tl-green { background: #22c55e; }

.url-bar {
  flex: 1;
  padding: 4px 10px;
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.06);
  color: #94a3b8;
  font-size: 11px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.demo-launch-btn {
  font-size: 11px;
  font-weight: 600;
  color: #7dd3fc;
  white-space: nowrap;
}

.store-preview {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.sp-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.sp-brand {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.sp-mark {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #f4f4f6;
  color: #090b10;
  font-size: 11px;
}

.sp-controls {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.sp-currencies {
  display: inline-flex;
  border-radius: 999px;
  padding: 2px;
  background: rgba(255, 255, 255, 0.06);
}

.sp-cur-btn {
  border: none;
  background: transparent;
  color: #94a3b8;
  font-size: 10.5px;
  font-weight: 600;
  padding: 3px 7px;
  border-radius: 999px;
}

.sp-cur-btn.active {
  background: #f4f4f6;
  color: #090b10;
}

.sp-bag-badge {
  font-size: 10.5px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.16);
  color: #7dd3fc;
}

.sp-bag-badge.pulse {
  transform: scale(1.12);
}

.sp-hero {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  min-height: 156px;
  display: flex;
  align-items: flex-end;
}

.sp-hero-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sp-hero-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(7, 8, 12, 0.88) 0%, rgba(7, 8, 12, 0.35) 68%, transparent 100%);
}

.sp-hero-content {
  position: relative;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-width: 72%;
}

.sp-eyebrow {
  font-size: 9.5px;
  letter-spacing: 0.14em;
  color: #7dd3fc;
}

.sp-hero-content h4 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
}

.sp-hero-content p {
  margin: 0;
  font-size: 11px;
  color: #cbd5e1;
}

.sp-hero-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 4px;
}

.sp-hero-price {
  font-size: 14px;
}

.sp-add-btn {
  padding: 4px 10px;
  border-radius: 999px;
  border: none;
  background: #f4f4f6;
  color: #090b10;
  font-size: 11px;
  font-weight: 700;
}

.sp-toast {
  font-size: 10.5px;
  color: #34d399;
}

.sp-products {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.sp-prod-card {
  padding: 6px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
  color: #f4f4f6;
  text-align: left;
  transition: border-color 0.2s ease;
}

.sp-prod-card:hover {
  border-color: rgba(56, 189, 248, 0.45);
}

.sp-prod-card img {
  width: 100%;
  aspect-ratio: 5 / 4;
  object-fit: cover;
  border-radius: 6px;
  display: block;
}

.sp-prod-meta {
  display: flex;
  flex-direction: column;
  margin-top: 5px;
  gap: 1px;
}

.sp-prod-name {
  font-size: 10px;
  color: #cbd5e1;
}

.sp-prod-price {
  font-size: 11px;
  color: #ffffff;
}

/* AI Interviewer Quick Preview */
.ai-launch-preview {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.ai-preview-frame {
  aspect-ratio: 16 / 9;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--border-strong);
  box-shadow: var(--card-shadow);
}

.ai-preview-frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.ai-preview-meta {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ai-privacy-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  align-self: flex-start;
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 12px;
  color: var(--accent-green);
  background: rgba(52, 211, 153, 0.1);
  border: 1px solid rgba(52, 211, 153, 0.25);
}

.ai-privacy-chip .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent-green);
}

.full-width {
  width: 100%;
}

@media (max-width: 900px) {
  .pg-split {
    grid-template-columns: 1fr;
  }
  .pg-card {
    padding: 22px;
  }
}

@media (max-width: 520px) {
  .sp-products {
    grid-template-columns: 1fr;
  }
}
</style>
