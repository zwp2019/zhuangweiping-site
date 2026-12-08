<template>
  <div class="store-app">
    <!-- Top Global Shipping + Portfolio Return Bar -->
    <div class="announcement-bar">
      <div class="container announcement-inner">
        <span>满 <strong>{{ formatMoney(150) }}</strong> 全球免邮 · 美/欧/英/日/澳海外仓 DDP 包税直达</span>
        <a href="https://zhuangweiping.cn" class="portfolio-return">
          跨境独立站定制演示 · ← 返回主站
        </a>
      </div>
    </div>

    <!-- Sticky DTC Store Navbar -->
    <header class="nav-wrap" :class="{ 'is-scrolled': isScrolled }">
      <nav class="container nav-bar" aria-label="SOLAERA 主导航">
        <a href="#hero" class="brand">
          <span class="brand-mark">S</span>
          <span class="brand-text">SOLAERA</span>
        </a>

        <div class="nav-links">
          <a href="#catalog">精选单品</a>
          <a href="#fulfillment">全球履约</a>
          <a href="#reviews">海外口碑</a>
          <button type="button" class="nav-link-btn" @click="showInquiryModal = true">B2B / 独立站定制</button>
        </div>

        <div class="nav-actions">
          <div class="currency-picker" role="group" aria-label="切换结算币种">
            <button
              v-for="cur in currencies"
              :key="cur.code"
              type="button"
              class="currency-pill"
              :class="{ active: currencyCode === cur.code }"
              @click="currencyCode = cur.code"
            >
              {{ cur.code }}
            </button>
          </div>

          <button type="button" class="icon-pill" @click="toggleTheme">
            {{ theme === 'light' ? '☾ 深色' : '☀ 浅色' }}
          </button>

          <button type="button" class="bag-trigger" :class="{ bump: bagBump }" @click="showCart = true">
            <span>购物袋</span>
            <span class="bag-count">{{ totalItems }}</span>
          </button>
        </div>
      </nav>
    </header>

    <!-- Editorial Hero -->
    <section id="hero" class="hero">
      <div class="hero-spotlight" aria-hidden="true"></div>
      <div class="container hero-grid">
        <div class="hero-copy">
          <div class="hero-eyebrow">
            <span class="dot"></span>
            <span>GLOBAL DTC FLAGSHIP · 2026 全球直邮系列</span>
          </div>
          <h1>为全球桌面美学打造的<br /><span>声光与精密硬件。</span></h1>
          <p class="hero-desc">
            SOLAERA 致力于将 CNC 阳极铝工艺与声学灯光体验带给全球创作者。支持实时多币种切换、本地海外仓 24 小时出库与 DDP 完税直达。
          </p>

          <div class="hero-actions">
            <a href="#catalog" class="btn-primary">探索热销系列 →</a>
            <button type="button" class="btn-ghost" @click="quickAddFeatured">
              立即选购 Aura One（{{ formatMoney(349) }}）
            </button>
          </div>

          <div class="hero-metrics">
            <div class="metric-item">
              <strong>42 个</strong>
              <span>国家和地区包税直达</span>
            </div>
            <div class="metric-item">
              <strong>4.9 ★</strong>
              <span>2,840+ 海外真实好评</span>
            </div>
            <div class="metric-item">
              <strong>24 小时</strong>
              <span>美 / 欧 / 日海外仓直发</span>
            </div>
          </div>
        </div>

        <div
          class="hero-showcase"
          @pointermove="handleHeroPointerMove"
          @pointerleave="resetHeroPointer"
        >
          <div class="hero-sheen" aria-hidden="true"></div>
          <img
            src="/commerce-hero.png"
            alt="SOLAERA Aura One 声学氛围灯"
            class="hero-img"
            data-parallax="0.18"
            data-parallax-img
          />
          <div class="hero-card-float" data-parallax="-0.14">
            <span class="float-tag">海外仓现货 · 全球免邮</span>
            <strong>Aura One 声学氛围灯</strong>
            <span>{{ formatMoney(349) }} · 支持 Stripe / Apple Pay</span>
          </div>
        </div>
      </div>

      <!-- Global Trust & Live Fulfillment Marquee Strip -->
      <div class="trust-marquee" aria-label="全球合规与跨境履约保障">
        <div class="trust-track">
          <div v-for="loop in 2" :key="loop" class="trust-group">
            <span>STRIPE VERIFIED</span>
            <span>·</span>
            <span>APPLE PAY</span>
            <span>·</span>
            <span>DHL EXPRESS</span>
            <span>·</span>
            <span>42 COUNTRIES DDP</span>
            <span>·</span>
            <span>2-YEAR GLOBAL WARRANTY</span>
            <span>·</span>
            <span>24H OVERSEAS WAREHOUSE</span>
            <span>·</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Catalog & Swatch Picker -->
    <section id="catalog" class="section">
      <div class="container">
        <div class="section-top ecom-reveal">
          <div>
            <span class="eyebrow">Curated Hardware Catalog</span>
            <h2>热销跨境单品与即时选款</h2>
            <p class="section-sub">
              支持切换外观配色、查看本地电源与合规认证，价格按当前选定币种（{{ currencyCode }}）实时换算。
            </p>
          </div>

          <div class="category-tabs" role="tablist" aria-label="商品分类筛选">
            <button
              v-for="cat in categoryFilters"
              :key="cat.id"
              type="button"
              role="tab"
              :aria-selected="selectedCategory === cat.id"
              class="cat-tab"
              :class="{ active: selectedCategory === cat.id }"
              @click="selectedCategory = cat.id"
            >
              {{ cat.label }}
            </button>
          </div>
        </div>

        <TransitionGroup name="catalog-move" tag="div" class="product-grid ecom-reveal">
          <article v-for="product in filteredProducts" :key="product.id" class="product-card">
            <button type="button" class="product-media" @click="openQuickView(product)">
              <span class="product-badge">{{ product.badge }}</span>
              <img :src="product.image" :alt="product.name" data-parallax="0.14" data-parallax-img />
              <span class="quick-hint">快速预览规格 ↗</span>
            </button>

            <div class="product-body">
              <div class="product-meta">
                <span>{{ product.categoryLabel }}</span>
                <span>★ {{ product.rating }} ({{ product.reviewCount }})</span>
              </div>

              <h3>{{ product.name }}</h3>
              <p class="product-sub">{{ product.subtitle }}</p>

              <!-- Variant Color Swatches -->
              <div class="swatch-row">
                <div class="swatches">
                  <button
                    v-for="v in product.variants"
                    :key="v.name"
                    type="button"
                    class="swatch-btn"
                    :class="{ active: getSelectedVariant(product).name === v.name }"
                    :style="{ backgroundColor: v.hex }"
                    :title="v.name"
                    :aria-label="`选择配色 ${v.name}`"
                    @click="selectVariant(product.id, v)"
                  ></button>
                </div>
                <span class="variant-name">{{ getSelectedVariant(product).name }}</span>
              </div>

              <div class="product-footer">
                <div class="price-box">
                  <strong class="price-now" :class="{ flash: priceFlash }">{{ formatMoney(product.priceUsd) }}</strong>
                  <span class="price-old">{{ formatMoney(product.compareAtUsd) }}</span>
                </div>

                <div class="card-btns">
                  <button type="button" class="btn-outline-sm" @click="openQuickView(product)">
                    详情
                  </button>
                  <button type="button" class="btn-solid-sm" @click="addToCart(product)">
                    加入购物袋
                  </button>
                </div>
              </div>
            </div>
          </article>
        </TransitionGroup>
      </div>
    </section>

    <!-- Global Fulfillment & Payment Infrastructure -->
    <section id="fulfillment" class="section section-alt">
      <div class="container">
        <div class="section-head-center ecom-reveal">
          <span class="eyebrow">Global Fulfillment & Localized Checkout</span>
          <h2>全球海外仓路由与本地化支付网关</h2>
          <p class="section-sub">
            点击目标市场国家/地区，实时预览对应的海外仓库存路由、DDP 完税规则与本地支付通道。
          </p>
        </div>

        <div class="fulfillment-box ecom-reveal">
          <div class="region-list" role="tablist" aria-label="选择目标配送国家或地区" data-parallax="0.06">
            <button
              v-for="region in shippingRegions"
              :key="region.id"
              type="button"
              role="tab"
              :aria-selected="selectedRegionId === region.id"
              class="region-btn"
              :class="{ active: selectedRegionId === region.id }"
              @click="selectedRegionId = region.id"
            >
              <span class="region-flag">{{ region.flag }}</span>
              <span class="region-info">
                <strong>{{ region.name }}</strong>
                <small>{{ region.transit }}</small>
              </span>
            </button>
          </div>

          <Transition name="region-fade" mode="out-in" @after-enter="refreshStoreParallax">
            <div :key="activeRegion.id" class="region-detail" data-parallax="-0.08">
              <div class="detail-top">
                <span class="detail-badge">{{ activeRegion.flag }} {{ activeRegion.name }}</span>
                <span class="ddp-tag">✓ {{ activeRegion.taxRule }}</span>
              </div>

              <h3>{{ activeRegion.warehouse }}</h3>

              <div class="detail-grid">
                <div class="detail-cell">
                  <span>预计清关与派送时效</span>
                  <strong>{{ activeRegion.transit }}</strong>
                </div>
                <div class="detail-cell">
                  <span>本地尾程承运商</span>
                  <strong>{{ activeRegion.carrier }}</strong>
                </div>
              </div>

              <div class="payment-rails">
                <span class="rail-label">已接入本地支付网关</span>
                <div class="rail-chips">
                  <span v-for="pay in activeRegion.payments" :key="pay" class="rail-chip">{{ pay }}</span>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </section>

    <!-- Global Verified Buyer Reviews + B2B CTA -->
    <section id="reviews" class="section">
      <div class="container">
        <div class="section-top ecom-reveal">
          <div>
            <span class="eyebrow">Verified Global Reviews</span>
            <h2>来自纽约、柏林与东京的真实买家评价</h2>
          </div>
          <button type="button" class="btn-primary" @click="showInquiryModal = true">
            定制同款跨境独立站 / B2B 合作 →
          </button>
        </div>

        <div class="reviews-grid ecom-reveal">
          <article
            v-for="(rev, idx) in customerReviews"
            :key="rev.id"
            class="review-card"
            :data-parallax="idx === 1 ? '-0.08' : '0.06'"
          >
            <div class="review-stars">★★★★★ · {{ rev.product }}</div>
            <p class="review-quote">“{{ rev.quote }}”</p>
            <div class="review-author">
              <strong>{{ rev.author }}</strong>
              <span>{{ rev.location }}</span>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="store-footer">
      <div class="container footer-inner">
        <div>
          <strong class="footer-brand">SOLAERA · Global DTC Storefront Demo</strong>
          <p class="footer-note">
            本站点为 ZWP Studio 打造的跨境电商独立站前端样板，可按需对接 Shopify Headless / WooCommerce / 自研 Java 订单中心与 Stripe 支付。
          </p>
        </div>
        <div class="footer-links">
          <a href="https://zhuangweiping.cn" class="btn-ghost">返回主站</a>
          <button type="button" class="btn-primary" @click="showInquiryModal = true">咨询建站报价</button>
        </div>
      </div>
    </footer>

    <!-- Product Quick View Modal -->
    <Teleport to="body">
      <Transition name="modal-scale">
        <div
          v-if="quickViewProduct"
          class="overlay-backdrop"
          role="dialog"
          aria-modal="true"
          @click.self="quickViewProduct = null"
        >
        <div class="modal-panel quickview-modal">
          <button type="button" class="close-btn" aria-label="关闭" @click="quickViewProduct = null">✕</button>
          <div class="qv-grid">
            <div class="qv-media">
              <img :src="quickViewProduct.image" :alt="quickViewProduct.name" />
            </div>
            <div class="qv-info">
              <span class="eyebrow">{{ quickViewProduct.badge }}</span>
              <h3>{{ quickViewProduct.name }}</h3>
              <div class="qv-price">
                <strong>{{ formatMoney(quickViewProduct.priceUsd) }}</strong>
                <span class="price-old">{{ formatMoney(quickViewProduct.compareAtUsd) }}</span>
              </div>
              <p class="qv-desc">{{ quickViewProduct.description }}</p>
              <ul class="qv-specs">
                <li v-for="s in quickViewProduct.specs" :key="s">{{ s }}</li>
              </ul>
              <div class="qv-swatches">
                <span>配色选择：<b>{{ getSelectedVariant(quickViewProduct).name }}</b></span>
                <div class="swatches">
                  <button
                    v-for="v in quickViewProduct.variants"
                    :key="v.name"
                    type="button"
                    class="swatch-btn"
                    :class="{ active: getSelectedVariant(quickViewProduct).name === v.name }"
                    :style="{ backgroundColor: v.hex }"
                    @click="selectVariant(quickViewProduct.id, v)"
                  ></button>
                </div>
              </div>
              <button type="button" class="btn-primary full-w" @click="addFromQuickView">
                加入购物袋 · {{ formatMoney(quickViewProduct.priceUsd) }}
              </button>
            </div>
          </div>
        </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Slide-Out Shopping Bag Drawer -->
    <Teleport to="body">
      <Transition name="drawer-slide">
        <div
          v-if="showCart"
          class="overlay-backdrop drawer-backdrop"
          role="dialog"
          aria-modal="true"
          @click.self="showCart = false"
        >
        <aside class="cart-drawer">
          <div class="drawer-head">
            <h3>购物袋（{{ totalItems }}）</h3>
            <button type="button" class="close-btn" aria-label="关闭购物袋" @click="showCart = false">✕</button>
          </div>

          <div class="free-shipping-bar">
            <p v-if="subtotalUsd >= 150">✓ 已解锁 <strong>全球免邮 + DDP 关税补贴</strong></p>
            <p v-else>再购 <strong>{{ formatMoney(150 - subtotalUsd) }}</strong> 即可解锁全球免邮</p>
            <div class="progress-track">
              <div class="progress-fill" :style="{ width: `${Math.min(100, (subtotalUsd / 150) * 100)}%` }"></div>
            </div>
          </div>

          <div class="drawer-items">
            <div v-if="!cartItems.length" class="cart-empty">
              <p>当前购物袋还是空的，挑一件桌面声光好物加入试试吧。</p>
              <a href="#catalog" class="btn-ghost" @click="showCart = false">去逛热销商品</a>
            </div>

            <div v-for="item in cartItems" :key="item.key" class="cart-row">
              <img :src="item.image" :alt="item.name" class="cart-thumb" />
              <div class="cart-meta">
                <strong>{{ item.name }}</strong>
                <span class="cart-var">{{ item.variantName }}</span>
                <div class="cart-controls">
                  <div class="qty-box">
                    <button type="button" aria-label="减少数量" @click="updateQty(item.key, -1)">−</button>
                    <span>{{ item.qty }}</span>
                    <button type="button" aria-label="增加数量" @click="updateQty(item.key, 1)">+</button>
                  </div>
                  <b>{{ formatMoney(item.priceUsd * item.qty) }}</b>
                </div>
              </div>
              <button type="button" class="remove-link" @click="removeItem(item.key)">移除</button>
            </div>
          </div>

          <div v-if="cartItems.length" class="drawer-footer">
            <form class="promo-form" @submit.prevent="applyPromo">
              <input
                v-model="promoInput"
                type="text"
                placeholder="输入优惠码（试一试 WELCOME10）"
                aria-label="优惠码输入框"
              />
              <button type="submit" class="btn-ghost">应用</button>
            </form>
            <p v-if="promoApplied" class="promo-ok">✓ 已应用 WELCOME10（享整单 9 折优惠）</p>
            <p v-else-if="promoError" class="promo-err">{{ promoError }}</p>

            <div class="sum-lines">
              <div><span>商品小计</span><span>{{ formatMoney(subtotalUsd) }}</span></div>
              <div v-if="promoApplied"><span>优惠折扣 (10%)</span><span class="discount">-{{ formatMoney(discountUsd) }}</span></div>
              <div><span>预估运费</span><span>{{ subtotalUsd >= 150 ? '免邮 $0' : formatMoney(18) }}</span></div>
              <div class="sum-total"><span>应付总额（含 DDP 税费）</span><strong>{{ formatMoney(finalTotalUsd) }}</strong></div>
            </div>

            <button type="button" class="btn-primary full-w" @click="checkoutDone = true">
              模拟 Stripe / Apple Pay 结账 →
            </button>
            <p v-if="checkoutDone" class="checkout-toast">
              ✓ 已模拟生成跨境演示订单（结算币种 {{ currencyCode }}，总额 {{ formatMoney(finalTotalUsd) }}）。如需接入真实 Stripe/PayPal 与 ERP 履约，欢迎返回主站联系咨询。
            </p>
          </div>
        </aside>
      </div>
      </Transition>
    </Teleport>

    <!-- Custom Cross-Border Storefront / B2B Inquiry Modal -->
    <Teleport to="body">
      <Transition name="modal-scale">
        <div
          v-if="showInquiryModal"
          class="overlay-backdrop"
          role="dialog"
          aria-modal="true"
          @click.self="showInquiryModal = false"
        >
        <div class="modal-panel inquiry-modal">
          <button type="button" class="close-btn" aria-label="关闭" @click="showInquiryModal = false">✕</button>
          <span class="eyebrow">Cross-Border DTC / B2B Inquiry</span>
          <h3>定制同款品牌出海独立站或渠道批发</h3>
          <p class="inquiry-sub">
            可按需求交付 Headless Vue/Next.js + Stripe/PayPal/Klarna 支付 + 多海外仓路由 + Java 后端订单系统（交互演示表单）。
          </p>

          <form class="inquiry-form" @submit.prevent="inquirySubmitted = true">
            <label>
              <span>公司 / 品牌名称</span>
              <input v-model="inquiryForm.company" type="text" required placeholder="例如：深圳某消费电子出海品牌" />
            </label>
            <label>
              <span>联系方式（微信 / 邮箱）</span>
              <input v-model="inquiryForm.contact" type="text" required placeholder="方便回传方案报价" />
            </label>
            <label>
              <span>目标站点类型</span>
              <select v-model="inquiryForm.scope">
                <option value="dtc">DTC 品牌独立站（含购物车与多币种结算）</option>
                <option value="b2b">外贸 B2B 询盘展示官网（多语言 + SEO）</option>
                <option value="erp">跨境独立站 + Java OMS/海外仓接口对接</option>
              </select>
            </label>
            <button type="submit" class="btn-primary full-w">提交演示意向</button>
            <p v-if="inquirySubmitted" class="promo-ok">
              ✓ 演示表单提交成功！真实项目咨询请返回 zhuangweiping.cn 扫码加微信或邮件联系。
            </p>
          </form>
        </div>
      </div>
      </Transition>
    </Teleport>

    <!-- Floating Back-to-Top Button -->
    <Transition name="modal-scale">
      <button
        v-if="showBackTop"
        type="button"
        class="back-to-top"
        aria-label="回到顶部"
        @click="scrollToTop"
      >
        ↑
      </button>
    </Transition>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  currencies,
  categoryFilters,
  products,
  shippingRegions,
  customerReviews
} from './data/storeData.js'

const theme = ref('dark')
const currencyCode = ref('USD')
const selectedCategory = ref('ALL')
const selectedRegionId = ref('US')
const selectedVariants = reactive({})
const quickViewProduct = ref(null)
const showCart = ref(false)
const showInquiryModal = ref(false)
const promoInput = ref('')
const promoApplied = ref(false)
const promoError = ref('')
const checkoutDone = ref(false)
const inquirySubmitted = ref(false)
const bagBump = ref(false)
const priceFlash = ref(false)
const isScrolled = ref(false)
const showBackTop = ref(false)

let revealObserver = null
let parallaxRaf = null
let pCurrentY = 0
let pTargetY = 0
let pLastY = -9999
let pElements = []
let pReducedMotion = false

function scanStoreParallax() {
  pElements = Array.from(document.querySelectorAll('[data-parallax]'))
}

function applyStoreParallax(y) {
  const root = document.documentElement
  const vw = window.innerWidth
  const vh = window.innerHeight || 900

  if (pReducedMotion || vw <= 768) {
    root.style.setProperty('--parallax-y', '0px')
    for (const el of pElements) {
      el.style.setProperty('--py', '0px')
    }
    return
  }

  root.style.setProperty('--parallax-y', `${y.toFixed(2)}px`)
  const factor = vw < 920 ? 0.5 : 1

  for (const el of pElements) {
    const speed = parseFloat(el.dataset.parallax || '0')
    if (!speed) continue
    const rect = el.getBoundingClientRect()
    const centerDelta = (rect.top + rect.height * 0.5 - vh * 0.5) / vh
    const isImg = el.hasAttribute('data-parallax-img')
    const bound = isImg ? 1.0 : 1.2
    const clamped = Math.max(-bound, Math.min(bound, centerDelta))
    const amplitude = isImg ? 96 : 140
    el.style.setProperty('--py', `${(clamped * speed * amplitude * factor).toFixed(2)}px`)
  }
}

function tickStoreParallax() {
  const diff = pTargetY - pCurrentY
  if (Math.abs(diff) > 0.15) {
    pCurrentY += diff * 0.12
    applyStoreParallax(pCurrentY)
    parallaxRaf = requestAnimationFrame(tickStoreParallax)
  } else {
    pCurrentY = pTargetY
    if (Math.abs(pCurrentY - pLastY) > 0.05) {
      applyStoreParallax(pCurrentY)
      pLastY = pCurrentY
    }
    parallaxRaf = null
  }
}

async function refreshStoreParallax() {
  await nextTick()
  scanStoreParallax()
  pCurrentY = window.scrollY || 0
  pTargetY = pCurrentY
  applyStoreParallax(pCurrentY)
}

const inquiryForm = reactive({
  company: '',
  contact: '',
  scope: 'dtc'
})

// Pre-seed 1 flagship item so Shopping Bag drawer feels rich immediately
const cartItems = ref([
  {
    key: 'aura-one::砂岩钛黑',
    id: 'aura-one',
    name: 'SOLAERA Aura One 声学氛围灯',
    variantName: '砂岩钛黑',
    priceUsd: 349,
    image: '/products/aura-one.png',
    qty: 1
  }
])

function toggleTheme() {
  const next = theme.value === 'light' ? 'dark' : 'light'
  theme.value = next
  document.documentElement.setAttribute('data-theme', next)
}

const currentCurrency = computed(
  () => currencies.find((c) => c.code === currencyCode.value) || currencies[0]
)

function formatMoney(usdAmount) {
  const cur = currentCurrency.value
  const converted = usdAmount * cur.rate
  const digits = cur.code === 'CNY' ? 0 : Number.isInteger(converted) ? 0 : 2
  return `${cur.symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  })}`
}

const filteredProducts = computed(() => {
  if (selectedCategory.value === 'ALL') return products
  return products.filter((p) => p.category === selectedCategory.value)
})

const activeRegion = computed(
  () => shippingRegions.find((r) => r.id === selectedRegionId.value) || shippingRegions[0]
)

function getSelectedVariant(product) {
  return selectedVariants[product.id] || product.variants[0]
}

function selectVariant(productId, variant) {
  selectedVariants[productId] = variant
}

function openQuickView(product) {
  quickViewProduct.value = product
}

function addToCart(product) {
  const variant = getSelectedVariant(product)
  const key = `${product.id}::${variant.name}`
  const existing = cartItems.value.find((item) => item.key === key)
  if (existing) {
    existing.qty += 1
  } else {
    cartItems.value.push({
      key,
      id: product.id,
      name: product.name,
      variantName: variant.name,
      priceUsd: product.priceUsd,
      image: product.image,
      qty: 1
    })
  }
  checkoutDone.value = false
  showCart.value = true
  bagBump.value = false
  requestAnimationFrame(() => {
    bagBump.value = true
  })
  setTimeout(() => {
    bagBump.value = false
  }, 420)
}

function handleHeroPointerMove(e) {
  const el = e.currentTarget
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
  el.style.setProperty('--my', `${e.clientY - rect.top}px`)
}

function resetHeroPointer(e) {
  const el = e.currentTarget
  el.style.removeProperty('--mx')
  el.style.removeProperty('--my')
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function handleStoreScroll() {
  const y = window.scrollY
  isScrolled.value = y > 24
  showBackTop.value = y > 480
  if (!pReducedMotion) {
    pTargetY = y
    if (parallaxRaf === null) {
      parallaxRaf = requestAnimationFrame(tickStoreParallax)
    }
  }
}

function handleKeydown(e) {
  if (e.key === 'Escape') {
    quickViewProduct.value = null
    showCart.value = false
    showInquiryModal.value = false
  }
}

watch(currencyCode, () => {
  priceFlash.value = false
  requestAnimationFrame(() => {
    priceFlash.value = true
  })
  setTimeout(() => {
    priceFlash.value = false
  }, 420)
})

watch(selectedCategory, async () => {
  await nextTick()
  setTimeout(refreshStoreParallax, 360)
})

onMounted(() => {
  pReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false
  scanStoreParallax()
  pCurrentY = window.scrollY || 0
  pTargetY = pCurrentY
  applyStoreParallax(pCurrentY)

  window.addEventListener('scroll', handleStoreScroll, { passive: true })
  window.addEventListener('resize', refreshStoreParallax, { passive: true })
  window.addEventListener('keydown', handleKeydown)
  handleStoreScroll()

  const elements = document.querySelectorAll('.ecom-reveal')
  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'))
    return
  }

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          revealObserver?.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  )
  elements.forEach((el) => revealObserver.observe(el))
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleStoreScroll)
  window.removeEventListener('resize', refreshStoreParallax)
  window.removeEventListener('keydown', handleKeydown)
  if (parallaxRaf !== null) cancelAnimationFrame(parallaxRaf)
  revealObserver?.disconnect()
})

function quickAddFeatured() {
  addToCart(products[0])
}

function addFromQuickView() {
  if (!quickViewProduct.value) return
  const target = quickViewProduct.value
  quickViewProduct.value = null
  addToCart(target)
}

function updateQty(key, delta) {
  const target = cartItems.value.find((item) => item.key === key)
  if (!target) return
  target.qty += delta
  if (target.qty <= 0) {
    cartItems.value = cartItems.value.filter((item) => item.key !== key)
  }
  checkoutDone.value = false
}

function removeItem(key) {
  cartItems.value = cartItems.value.filter((item) => item.key !== key)
  checkoutDone.value = false
}

function applyPromo() {
  const code = promoInput.value.trim().toUpperCase()
  if (code === 'WELCOME10') {
    promoApplied.value = true
    promoError.value = ''
  } else {
    promoApplied.value = false
    promoError.value = '无效优惠码，请使用示例码 WELCOME10'
  }
}

const totalItems = computed(() => cartItems.value.reduce((acc, item) => acc + item.qty, 0))
const subtotalUsd = computed(() =>
  cartItems.value.reduce((acc, item) => acc + item.priceUsd * item.qty, 0)
)
const discountUsd = computed(() => (promoApplied.value ? subtotalUsd.value * 0.1 : 0))
const shippingUsd = computed(() =>
  subtotalUsd.value === 0 || subtotalUsd.value >= 150 ? 0 : 18
)
const finalTotalUsd = computed(() => Math.max(0, subtotalUsd.value - discountUsd.value + shippingUsd.value))
</script>

<style scoped>
.announcement-bar {
  background: var(--btn-bg);
  color: var(--btn-fg);
  font-size: 12px;
  padding: 8px 0;
}

.announcement-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.portfolio-return {
  font-weight: 600;
  opacity: 0.9;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.nav-wrap {
  position: sticky;
  top: 0;
  z-index: 40;
  background: var(--nav-bg);
  backdrop-filter: blur(18px) saturate(140%);
  border-bottom: 1px solid var(--border);
  transition: box-shadow 0.25s ease, border-color 0.25s ease;
}

.nav-wrap.is-scrolled {
  border-bottom-color: var(--border-strong);
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.26);
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 13px 24px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.brand-mark {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  background: var(--accent);
  color: #ffffff;
  font-weight: 800;
  font-size: 14px;
}

.brand-text {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.18em;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 24px;
  font-size: 13.5px;
  color: var(--text-secondary);
}

.nav-links a:hover,
.nav-link-btn:hover {
  color: var(--text-primary);
}

.nav-link-btn {
  background: none;
  border: none;
  padding: 0;
  color: inherit;
  font-size: inherit;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.currency-picker {
  display: inline-flex;
  padding: 3px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
}

.currency-pill {
  padding: 4px 9px;
  border-radius: 999px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 11.5px;
  font-weight: 600;
}

.currency-pill.active {
  background: var(--btn-bg);
  color: var(--btn-fg);
}

.icon-pill {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--surface);
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 600;
}

.bag-trigger {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid var(--btn-bg);
  background: var(--btn-bg);
  color: var(--btn-fg);
  font-size: 12.5px;
  font-weight: 600;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.bag-trigger.bump {
  animation: bagBounce 0.38s cubic-bezier(0.16, 1, 0.3, 1);
}

.bag-count {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--btn-fg);
  color: var(--btn-bg);
  font-size: 11px;
  font-weight: 700;
  display: grid;
  place-items: center;
}

.hero {
  position: relative;
  overflow: hidden;
  padding: 64px 0 42px;
}

.hero-spotlight {
  position: absolute;
  top: -180px;
  left: 55%;
  transform: translate3d(-50%, calc(var(--parallax-y, 0px) * -0.22), 0);
  will-change: transform;
  width: 960px;
  height: 620px;
  background: radial-gradient(circle, rgba(223, 177, 117, 0.16) 0%, transparent 66%);
  filter: blur(40px);
  pointer-events: none;
}

.hero-grid {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1.02fr 0.98fr;
  gap: 44px;
  align-items: center;
}

.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 13px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  margin-bottom: 18px;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent);
}

.hero-copy h1 {
  margin: 0 0 18px;
  font-size: clamp(34px, 4.4vw, 52px);
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.hero-copy h1 span {
  background: linear-gradient(120deg, var(--accent) 0%, #f4d6aa 52%, var(--accent) 100%);
  -webkit-background-clip: text;
  color: transparent;
}

.trust-marquee {
  position: relative;
  z-index: 2;
  margin-top: 52px;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  background: var(--surface-subtle);
  overflow: hidden;
  padding: 13px 0;
}

.trust-track {
  display: flex;
  width: max-content;
  animation: trustScroll 28s linear infinite;
}

.trust-group {
  display: flex;
  align-items: center;
  gap: 24px;
  padding-right: 24px;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: var(--text-secondary);
  white-space: nowrap;
}

@keyframes trustScroll {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

.hero-desc {
  margin: 0 0 26px;
  color: var(--text-secondary);
  font-size: 16px;
  line-height: 1.75;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 30px;
}

.hero-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}

.metric-item {
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--surface);
  border: 1px solid var(--border);
}

.metric-item strong {
  display: block;
  font-size: 20px;
}

.metric-item span {
  font-size: 12px;
  color: var(--text-secondary);
}

.hero-showcase {
  position: relative;
  border-radius: 24px;
  overflow: hidden;
  border: 1px solid var(--border);
  box-shadow: var(--card-shadow);
  transition: border-color 0.3s ease, transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

.hero-showcase:hover {
  border-color: var(--border-strong);
}

.hero-sheen {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s ease;
  background: radial-gradient(
    420px circle at var(--mx, 50%) var(--my, 50%),
    rgba(223, 177, 117, 0.16),
    transparent 65%
  );
}

.hero-showcase:hover .hero-sheen {
  opacity: 1;
}

.hero-img {
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
}

.hero-card-float {
  position: absolute;
  left: 20px;
  bottom: 20px;
  padding: 14px 18px;
  border-radius: 16px;
  background: rgba(17, 18, 22, 0.82);
  color: #f8fafc;
  backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, 0.16);
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.float-tag {
  font-size: 11px;
  color: #d9a96c;
  font-weight: 700;
}

.hero-card-float strong {
  font-size: 16px;
}

.hero-card-float span:last-child {
  font-size: 12px;
  color: #cbd5e1;
}

.section {
  padding: 72px 0;
}

.section-alt {
  background: var(--bg-elevated);
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.section-top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  margin-bottom: 34px;
}

.eyebrow {
  display: inline-block;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--accent);
  margin-bottom: 8px;
}

.section h2 {
  margin: 0 0 8px;
  font-size: clamp(24px, 3vw, 34px);
  line-height: 1.25;
}

.section-sub {
  margin: 0;
  color: var(--text-secondary);
  font-size: 15px;
  max-width: 560px;
}

.section-head-center {
  margin-bottom: 34px;
}

.category-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cat-tab {
  padding: 8px 15px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 600;
}

.cat-tab.active {
  background: var(--btn-bg);
  color: var(--btn-fg);
  border-color: var(--btn-bg);
}

.product-grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px;
}

.product-card {
  border-radius: 20px;
  background: var(--surface);
  border: 1px solid var(--border);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--card-shadow), 0 0 0 1px rgba(223, 177, 117, 0.24);
  border-color: var(--border-strong);
}

.product-media {
  position: relative;
  border: none;
  padding: 0;
  width: 100%;
  background: transparent;
  overflow: hidden;
}

.product-media img {
  width: 100%;
  aspect-ratio: 5 / 4;
  object-fit: cover;
  transition: scale 0.35s ease;
}

.product-card:hover .product-media img {
  scale: 1.04;
}

.product-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 2;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(20, 21, 25, 0.78);
  color: #f8fafc;
  font-size: 11px;
  font-weight: 600;
}

.quick-hint {
  position: absolute;
  right: 12px;
  bottom: 12px;
  padding: 5px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.9);
  color: #141519;
  font-size: 11px;
  font-weight: 600;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.product-media:hover .quick-hint {
  opacity: 1;
}

.product-body {
  padding: 18px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.product-body h3 {
  margin: 0 0 4px;
  font-size: 17px;
  line-height: 1.35;
}

.product-sub {
  margin: 0 0 14px;
  font-size: 13px;
  color: var(--text-secondary);
}

.swatch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 16px;
}

.swatches {
  display: flex;
  gap: 8px;
}

.swatch-btn {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid transparent;
  box-shadow: 0 0 0 1px var(--border-strong);
  padding: 0;
}

.swatch-btn.active {
  box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--accent);
}

.variant-name {
  font-size: 12px;
  color: var(--text-secondary);
}

.product-footer {
  margin-top: auto;
  padding-top: 14px;
  border-top: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.price-box {
  display: flex;
  align-items: baseline;
  gap: 7px;
}

.price-now {
  font-size: 19px;
  font-weight: 700;
  display: inline-block;
}

.price-now.flash {
  animation: priceFlash 0.42s cubic-bezier(0.16, 1, 0.3, 1);
}

.price-old {
  font-size: 13px;
  color: var(--text-muted);
  text-decoration: line-through;
}

.card-btns {
  display: flex;
  gap: 7px;
}

.btn-outline-sm {
  padding: 7px 11px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: transparent;
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 600;
}

.btn-solid-sm {
  padding: 7px 13px;
  border-radius: 999px;
  border: 1px solid var(--btn-bg);
  background: var(--btn-bg);
  color: var(--btn-fg);
  font-size: 12px;
  font-weight: 600;
}

.fulfillment-box {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: 24px;
  align-items: stretch;
}

.region-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.region-btn {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 16px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-primary);
  text-align: left;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.region-btn.active {
  border-color: var(--accent);
  box-shadow: 0 0 0 1px var(--accent) inset;
}

.region-flag {
  font-size: 24px;
}

.region-info strong {
  display: block;
  font-size: 14.5px;
}

.region-info small {
  font-size: 12px;
  color: var(--text-secondary);
}

.region-detail {
  padding: 28px;
  border-radius: 22px;
  background: var(--surface);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
}

.detail-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.detail-badge {
  font-weight: 700;
  font-size: 14px;
}

.ddp-tag {
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--green-soft);
  color: var(--green);
  font-size: 12px;
  font-weight: 600;
}

.region-detail h3 {
  margin: 0;
  font-size: 23px;
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.detail-cell {
  padding: 14px;
  border-radius: 14px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.detail-cell span {
  display: block;
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.detail-cell strong {
  font-size: 15px;
}

.rail-label {
  display: block;
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 10px;
}

.rail-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.rail-chip {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  font-size: 12.5px;
  font-weight: 600;
}

.reviews-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.review-card {
  padding: 24px;
  border-radius: 20px;
  background: var(--surface);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.review-stars {
  font-size: 12.5px;
  color: var(--accent);
  font-weight: 700;
}

.review-quote {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.7;
  color: var(--text-secondary);
}

.review-author {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  font-size: 12.5px;
}

.review-author span {
  color: var(--text-muted);
}

.store-footer {
  border-top: 1px solid var(--border);
  padding: 36px 0 48px;
}

.footer-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}

.footer-brand {
  display: block;
  font-size: 16px;
  margin-bottom: 6px;
}

.footer-note {
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary);
  max-width: 620px;
}

.footer-links {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

/* Overlays & Drawers */
.overlay-backdrop {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: rgba(0, 0, 0, 0.62);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.drawer-backdrop {
  justify-content: flex-end;
  padding: 0;
}

.modal-panel {
  position: relative;
  width: min(820px, 100%);
  max-height: 90vh;
  overflow-y: auto;
  background: var(--surface);
  color: var(--text-primary);
  border: 1px solid var(--border-strong);
  border-radius: 24px;
  padding: 28px;
  box-shadow: var(--card-shadow);
}

.inquiry-modal {
  width: min(520px, 100%);
}

.close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--border-strong);
  background: var(--surface-subtle);
  color: var(--text-primary);
}

.qv-grid {
  display: grid;
  grid-template-columns: 0.95fr 1.05fr;
  gap: 24px;
  align-items: center;
}

.qv-media img {
  border-radius: 16px;
  width: 100%;
  aspect-ratio: 5 / 4;
  object-fit: cover;
}

.qv-info h3 {
  margin: 0 0 8px;
  font-size: 22px;
}

.qv-price {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 12px;
}

.qv-price strong {
  font-size: 24px;
}

.qv-desc {
  margin: 0 0 12px;
  font-size: 14px;
  color: var(--text-secondary);
}

.qv-specs {
  margin: 0 0 16px;
  padding-left: 18px;
  font-size: 13px;
  color: var(--text-secondary);
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.qv-swatches {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  font-size: 13px;
}

.full-w {
  width: 100%;
}

/* Cart Drawer */
.cart-drawer {
  width: min(440px, 100%);
  height: 100vh;
  background: var(--surface);
  color: var(--text-primary);
  border-left: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  padding: 22px;
}

.drawer-head {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border);
}

.drawer-head .close-btn {
  position: static;
}

.drawer-head h3 {
  margin: 0;
  font-size: 18px;
}

.free-shipping-bar {
  padding: 12px 0;
  border-bottom: 1px solid var(--border);
}

.free-shipping-bar p {
  margin: 0 0 8px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.progress-track {
  height: 6px;
  border-radius: 999px;
  background: var(--surface-subtle);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 999px;
  transition: width 0.25s ease;
}

.drawer-items {
  flex: 1;
  overflow-y: auto;
  padding: 14px 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.cart-empty {
  margin: auto 0;
  text-align: center;
  color: var(--text-secondary);
  font-size: 14px;
}

.cart-row {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 12px;
  border-radius: 14px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
}

.cart-thumb {
  width: 64px;
  height: 64px;
  border-radius: 10px;
  object-fit: cover;
  flex-shrink: 0;
}

.cart-meta {
  flex: 1;
  min-width: 0;
}

.cart-meta strong {
  display: block;
  font-size: 13.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cart-var {
  display: block;
  font-size: 11.5px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.cart-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.qty-box {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 3px 10px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--surface);
  font-size: 12.5px;
}

.qty-box button {
  background: none;
  border: none;
  color: var(--text-primary);
  font-weight: 700;
  padding: 0 2px;
}

.remove-link {
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 12px;
}

.drawer-footer {
  border-top: 1px solid var(--border);
  padding-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.promo-form {
  display: flex;
  gap: 8px;
}

.promo-form input {
  flex: 1;
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-strong);
  background: var(--surface-subtle);
  color: var(--text-primary);
  font-size: 13px;
}

.promo-ok {
  margin: 0;
  font-size: 12.5px;
  color: var(--green);
  font-weight: 600;
}

.promo-err {
  margin: 0;
  font-size: 12.5px;
  color: #dc2626;
}

.sum-lines {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  color: var(--text-secondary);
}

.sum-lines > div {
  display: flex;
  justify-content: space-between;
}

.discount {
  color: var(--green);
  font-weight: 600;
}

.sum-total {
  padding-top: 8px;
  border-top: 1px solid var(--border);
  color: var(--text-primary);
  font-size: 15px;
}

.checkout-toast {
  margin: 0;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--green-soft);
  color: var(--green);
  font-size: 12px;
  line-height: 1.55;
}

.inquiry-sub {
  margin: 0 0 18px;
  color: var(--text-secondary);
  font-size: 14px;
}

.inquiry-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.inquiry-form label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
}

.inquiry-form input,
.inquiry-form select {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--border-strong);
  background: var(--surface-subtle);
  color: var(--text-primary);
  font-size: 14px;
}

.back-to-top {
  position: fixed;
  right: 26px;
  bottom: 28px;
  z-index: 45;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid var(--border-strong);
  background: var(--nav-bg);
  color: var(--text-primary);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  box-shadow: var(--card-shadow);
  font-size: 18px;
  font-weight: 700;
  display: grid;
  place-items: center;
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease;
}

.back-to-top:hover {
  transform: translateY(-3px);
  border-color: var(--accent);
}

@media (max-width: 980px) {
  .hero-grid,
  .fulfillment-box,
  .qv-grid {
    grid-template-columns: 1fr;
  }

  .product-grid,
  .reviews-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .nav-links {
    display: none;
  }
}

@media (max-width: 640px) {
  .product-grid,
  .reviews-grid,
  .hero-metrics,
  .detail-grid {
    grid-template-columns: 1fr;
  }

  .currency-picker {
    display: none;
  }
}
</style>
