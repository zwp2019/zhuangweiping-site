<template>
  <div class="demo-app">
    <div class="bg-glow" aria-hidden="true"></div>

    <!-- Top Back Bar -->
    <div class="top-notice">
      <div class="container notice-inner">
        <span>本站点为 <strong>庄卫平（zhuangweiping.cn）</strong> 企业官网定制线上演示示例</span>
        <a href="https://zhuangweiping.cn" class="back-link">← 返回庄卫平主页</a>
      </div>
    </div>

    <!-- Sticky Enterprise Navbar -->
    <header class="nav-wrap">
      <nav class="container nav-bar">
        <a href="#hero" class="brand">
          <span class="brand-icon">N</span>
          <span>星云智联 · NebulaIoT</span>
        </a>

        <div class="nav-links">
          <a href="#platform">核心平台</a>
          <a href="#solutions">行业方案</a>
          <a href="#testimonials">客户评价</a>
        </div>

        <div class="nav-actions">
          <button type="button" class="theme-btn" @click="toggleTheme">
            {{ theme === 'dark' ? '☀ 浅色' : '☾ 深色' }}
          </button>
          <button type="button" class="btn-primary nav-cta" @click="showDemoForm = true">
            预约演示
          </button>
        </div>
      </nav>
    </header>

    <!-- Hero Section -->
    <section id="hero" class="hero">
      <div class="container hero-grid">
        <div class="hero-copy">
          <div class="live-status">
            <span class="dot"></span>
            <span>系统运行中 · 28,450 台工业终端在线 · P99 68ms</span>
          </div>
          <h1>让工业现场的每一台设备，实时可感、智能预警。</h1>
          <p>
            NebulaIoT 星云智联提供高并发物联网关接入、毫秒级告警削峰与信创全栈兼容能力，帮助制造园区、能源配电与政企客户实现 7×24 小时无人值守运维。
          </p>
          <div class="hero-btns">
            <button type="button" class="btn-primary" @click="showDemoForm = true">
              申请免费方案演示 →
            </button>
            <a href="#platform" class="btn-ghost">查看技术架构</a>
          </div>
          <div class="hero-kpis">
            <div><strong>99.95%</strong><span>网关集群 SLA</span></div>
            <div><strong>300+</strong><span>工业规约支持</span></div>
            <div><strong>40ms</strong><span>千万级数据检索</span></div>
          </div>
        </div>

        <div class="hero-visual glass-panel">
          <img
            v-if="hasHeroImg"
            src="/corp-demo-hero.png"
            alt="NebulaIoT 云边协同平台"
            class="hero-img"
            @error="hasHeroImg = false"
          />
          <div v-else class="hero-fallback-art">
            <div class="ring ring-1"></div>
            <div class="ring ring-2"></div>
            <div class="core-node">Nebula Core</div>
          </div>
          <div class="visual-caption">
            <span>EDGE-CLOUD TELEMETRY ENGINE</span>
            <strong>实时边缘数据中枢</strong>
          </div>
        </div>
      </div>

      <!-- Trusted Partners Bar -->
      <div class="container partners">
        <span class="partners-label">适用领域与兼容生态</span>
        <div class="partners-list">
          <span>智慧园区消防</span>
          <span>openEuler 信创</span>
          <span>openGauss 数据库</span>
          <span>Modbus / GB28181</span>
          <span>Spring Cloud 微服务</span>
        </div>
      </div>
    </section>

    <!-- Interactive Architecture Switcher -->
    <section id="platform" class="section">
      <div class="container">
        <div class="sec-head">
          <span class="eyebrow">ARCHITECTURE</span>
          <h2>三层云边协同架构（点击切换层）</h2>
        </div>

        <div class="arch-layout glass-panel">
          <div class="arch-tabs">
            <button
              v-for="layer in layers"
              :key="layer.id"
              type="button"
              class="arch-tab"
              :class="{ active: activeLayerId === layer.id }"
              @click="activeLayerId = layer.id"
            >
              <span class="arch-num">{{ layer.num }}</span>
              <div>
                <strong>{{ layer.title }}</strong>
                <span>{{ layer.sub }}</span>
              </div>
            </button>
          </div>

          <div class="arch-detail">
            <span class="detail-badge">{{ currentLayer.badge }}</span>
            <h3>{{ currentLayer.heading }}</h3>
            <p>{{ currentLayer.desc }}</p>
            <div class="spec-grid">
              <div v-for="spec in currentLayer.specs" :key="spec.k" class="spec-card">
                <span>{{ spec.k }}</span>
                <strong>{{ spec.v }}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Industry Solutions Bento -->
    <section id="solutions" class="section">
      <div class="container">
        <div class="sec-head">
          <span class="eyebrow">INDUSTRY SOLUTIONS</span>
          <h2>四大核心行业解决方案</h2>
        </div>

        <div class="solutions-grid">
          <article v-for="sol in solutions" :key="sol.title" class="glass-panel sol-card">
            <span class="sol-tag">{{ sol.tag }}</span>
            <h3>{{ sol.title }}</h3>
            <p>{{ sol.desc }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- Testimonials -->
    <section id="testimonials" class="section">
      <div class="container">
        <div class="sec-head">
          <span class="eyebrow">CUSTOMER VOICE</span>
          <h2>客户交付反馈（演示数据）</h2>
        </div>

        <div class="quote-grid">
          <blockquote v-for="q in quotes" :key="q.author" class="glass-panel quote-card">
            <p>“{{ q.text }}”</p>
            <footer>— {{ q.author }}</footer>
          </blockquote>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="demo-footer">
      <div class="container footer-inner">
        <span>星云智联 NebulaIoT（演示站点 · demo.zhuangweiping.cn）</span>
        <a href="https://zhuangweiping.cn">由 庄卫平 · 全栈开发定制 →</a>
      </div>
    </footer>

    <!-- Demo Inquiry Modal -->
    <Teleport to="body">
      <div v-if="showDemoForm" class="modal-mask" @click.self="closeModal">
        <div class="modal-box glass-panel">
          <div class="modal-head">
            <strong>预约企业官网 / 平台定制演示</strong>
            <button type="button" class="close-x" @click="closeModal">✕</button>
          </div>
          <div v-if="submitted" class="submit-ok">
            <h4>演示提交成功（示例表单）</h4>
            <p>真实商单中此处将直连您的 Spring Boot 后台并推送微信提醒。</p>
            <a href="https://zhuangweiping.cn/#contact" class="btn-primary">联系庄卫平定制同款 →</a>
          </div>
          <form v-else class="demo-form" @submit.prevent="submitted = true">
            <input v-model="form.company" type="text" placeholder="公司 / 团队名称" required />
            <input v-model="form.contact" type="text" placeholder="联系人与微信号/电话" required />
            <textarea v-model="form.need" rows="3" placeholder="简述想做的官网、小程序或系统需求"></textarea>
            <button type="submit" class="btn-primary submit-btn">提交预约（交互演示）</button>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const theme = ref('dark')
const hasHeroImg = ref(true)
const activeLayerId = ref('edge')
const showDemoForm = ref(false)
const submitted = ref(false)
const form = ref({ company: '', contact: '', need: '' })

function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme.value
}

function closeModal() {
  showDemoForm.value = false
  submitted.value = false
}

const layers = [
  {
    id: 'edge',
    num: '01',
    title: '边缘网关接入层',
    sub: 'Netty TCP / Modbus / GB28181',
    badge: '高并发接入',
    heading: '万台工业终端毫秒级长连接与协议解析',
    desc: '通过 Netty 自定义解码器与心跳保活，支持串口服务器、消防探测器、充电桩与国标摄像头稳定接入，断网自动补传。',
    specs: [
      { k: '单节点并发', v: '10,000+ 连接' },
      { k: '帧解码延迟', v: '< 2ms' },
      { k: '断线重连保护', v: '退避 + 幂等' }
    ]
  },
  {
    id: 'mq',
    num: '02',
    title: '消息削峰与数据中枢',
    sub: 'RabbitMQ / Redis / MySQL · openGauss',
    badge: '零丢失高可用',
    heading: '突发告警洪峰削峰填谷与千万级极速检索',
    desc: '告警报文异步进队列防锁表，热状态进 Redis 缓存，千万级历史流水采用游标分页改写，查询稳定 40ms 以内。',
    specs: [
      { k: '高峰吞吐', v: '50,000 msg/s' },
      { k: '历史查询', v: '3s → 40ms' },
      { k: '国产数据库', v: 'openGauss 适配' }
    ]
  },
  {
    id: 'ai',
    num: '03',
    title: 'AI 研判与多端协同',
    sub: 'SSE 流式分析 / 小程序 / App 派单',
    badge: '业务闭环',
    heading: '大模型流式隐患归因与移动端工单闭环',
    desc: '巡检隐患自动调用大模型流式归纳处置建议，同步推送到微信小程序与 iOS/安卓运维 App，完成扫码复核。',
    specs: [
      { k: '流式首字延迟', v: '< 400ms' },
      { k: '多端协同', v: 'Web + 小程序 + App' },
      { k: '合规部署', v: 'openEuler 私有化' }
    ]
  }
]

const currentLayer = computed(() => layers.find((l) => l.id === activeLayerId.value) || layers[0])

const solutions = [
  {
    tag: '01 · 智慧园区',
    title: '消防物联网监测预警平台',
    desc: '对接烟感、水压、电气火灾与视频监控，实现异常秒级定位、工单派发与维保台账留痕。'
  },
  {
    tag: '02 · 能源运维',
    title: '充电桩与配电间云边协同',
    desc: '实时采集电流电压与温度曲线，异常断电集中恢复时平滑消峰，降低现场巡检人力成本。'
  },
  {
    tag: '03 · 金融政企',
    title: '信创全栈国产化迁移方案',
    desc: '完整覆盖 openEuler 操作系统、openGauss 数据库改造及全量迁移核验，平稳替代传统栈。'
  },
  {
    tag: '04 · 智能分析',
    title: '大模型辅助巡检与报告生成',
    desc: '接入主流 LLM 并支持 SSE 流式输出，一键生成周期隐患分析报告，显著提升运营效率。'
  }
]

const quotes = [
  {
    text: '从设备网关对接到可视化大屏和移动端工单，一套架构直接跑通，线上稳定性非常省心。',
    author: '某华东物联网科技公司 · 技术负责人'
  },
  {
    text: '官网改造上线后，客户咨询转化明显提升，后台改文案和文章也非常轻量直接。',
    author: '某智能制造服务商 · 市场总监'
  }
]
</script>

<style scoped>
.demo-app {
  position: relative;
  min-height: 100vh;
}

.bg-glow {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background:
    radial-gradient(circle at 75% 18%, rgba(56, 189, 248, 0.14), transparent 42%),
    radial-gradient(circle at 20% 70%, rgba(129, 140, 248, 0.1), transparent 46%);
}

.top-notice {
  position: relative;
  z-index: 20;
  background: var(--surface-subtle);
  border-bottom: 1px solid var(--border);
  font-size: 12px;
  color: var(--text-secondary);
}

.notice-inner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding-top: 8px;
  padding-bottom: 8px;
}

.back-link {
  color: var(--accent);
  font-weight: 600;
}

.nav-wrap {
  position: sticky;
  top: 0;
  z-index: 18;
  backdrop-filter: blur(20px);
  background: color-mix(in srgb, var(--bg) 78%, transparent);
  border-bottom: 1px solid var(--border);
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 64px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 15px;
}

.brand-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
  font-size: 14px;
}

.nav-links {
  display: flex;
  gap: 26px;
  font-size: 13.5px;
  color: var(--text-secondary);
}

.nav-links a:hover {
  color: var(--text-primary);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.theme-btn {
  padding: 7px 12px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 600;
}

.nav-cta {
  padding: 8px 16px;
  font-size: 13px;
}

/* Hero */
.hero {
  position: relative;
  z-index: 2;
  padding: 68px 0 40px;
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: 36px;
  align-items: center;
}

.live-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--border);
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 18px;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 10px var(--green);
}

.hero-copy h1 {
  margin: 0 0 16px;
  font-size: clamp(32px, 4.2vw, 50px);
  line-height: 1.15;
  letter-spacing: -0.03em;
}

.hero-copy p {
  margin: 0 0 24px;
  font-size: 15.5px;
  color: var(--text-secondary);
  max-width: 540px;
}

.hero-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 28px;
}

.hero-kpis {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  padding-top: 20px;
  border-top: 1px solid var(--border);
}

.hero-kpis strong {
  display: block;
  font-size: 22px;
}

.hero-kpis span {
  font-size: 12px;
  color: var(--text-muted);
}

.hero-visual {
  padding: 14px;
  overflow: hidden;
}

.hero-img {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 14px;
  display: block;
}

.hero-fallback-art {
  height: 260px;
  border-radius: 14px;
  background: radial-gradient(circle at center, rgba(56, 189, 248, 0.25), rgba(15, 23, 42, 0.85));
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.ring {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(125, 211, 252, 0.35);
}

.ring-1 { width: 150px; height: 150px; }
.ring-2 { width: 220px; height: 220px; opacity: 0.5; }
.core-node { font-weight: 700; color: #fff; font-size: 14px; }

.visual-caption {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 6px 2px;
  font-size: 12px;
}

.visual-caption span {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--accent);
}

.partners {
  margin-top: 44px;
  padding: 18px 24px;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
}

.partners-label {
  font-size: 12px;
  color: var(--text-muted);
}

.partners-list {
  display: flex;
  flex-wrap: wrap;
  gap: 22px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
}

/* Sections */
.section {
  position: relative;
  z-index: 2;
  padding: 64px 0;
}

.sec-head {
  margin-bottom: 26px;
}

.eyebrow {
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--accent);
}

.sec-head h2 {
  margin: 6px 0 0;
  font-size: clamp(24px, 3.2vw, 34px);
}

.arch-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: 24px;
  padding: 24px;
}

.arch-tabs {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.arch-tab {
  text-align: left;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: inherit;
}

.arch-tab.active {
  border-color: var(--accent);
  background: color-mix(in srgb, var(--accent) 12%, var(--surface));
}

.arch-num {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  font-weight: 700;
  color: var(--accent);
}

.arch-tab strong {
  display: block;
  font-size: 15px;
}

.arch-tab span {
  font-size: 12px;
  color: var(--text-muted);
}

.arch-detail {
  padding: 10px;
}

.detail-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  color: var(--accent);
  padding: 4px 10px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--accent) 14%, transparent);
  margin-bottom: 10px;
}

.arch-detail h3 {
  margin: 0 0 10px;
  font-size: 22px;
}

.arch-detail p {
  margin: 0 0 20px;
  font-size: 14.5px;
  color: var(--text-secondary);
}

.spec-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.spec-card {
  padding: 12px;
  border-radius: 12px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.spec-card span {
  display: block;
  font-size: 11.5px;
  color: var(--text-muted);
}

.spec-card strong {
  font-size: 15px;
  color: var(--text-primary);
}

.solutions-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.sol-card {
  padding: 24px;
}

.sol-tag {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--accent);
}

.sol-card h3 {
  margin: 8px 0 8px;
  font-size: 18px;
}

.sol-card p {
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary);
}

.quote-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.quote-card {
  margin: 0;
  padding: 24px;
}

.quote-card p {
  margin: 0 0 12px;
  font-size: 15px;
  line-height: 1.7;
}

.quote-card footer {
  font-size: 13px;
  color: var(--text-muted);
}

.demo-footer {
  position: relative;
  z-index: 2;
  padding: 28px 0 40px;
  border-top: 1px solid var(--border);
  font-size: 13px;
  color: var(--text-muted);
}

.footer-inner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
}

.footer-inner a {
  color: var(--accent);
  font-weight: 600;
}

/* Modal */
.modal-mask {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(5, 7, 12, 0.74);
  backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-box {
  width: 100%;
  max-width: 440px;
  padding: 24px;
}

.modal-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.close-x {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--text-primary);
}

.demo-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.demo-form input,
.demo-form textarea {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 13.5px;
}

.submit-btn {
  justify-content: center;
}

.submit-ok {
  text-align: center;
  padding: 12px 0;
}

.submit-ok h4 {
  margin: 0 0 8px;
  color: var(--green);
}

.submit-ok p {
  margin: 0 0 16px;
  font-size: 13.5px;
  color: var(--text-secondary);
}

@media (max-width: 860px) {
  .hero-grid,
  .arch-layout,
  .solutions-grid,
  .quote-grid,
  .spec-grid {
    grid-template-columns: 1fr;
  }
  .nav-links {
    display: none;
  }
}
</style>
