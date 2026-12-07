export const currencies = [
  { code: 'USD', symbol: '$', rate: 1, label: 'USD $' },
  { code: 'EUR', symbol: '€', rate: 0.92, label: 'EUR €' },
  { code: 'GBP', symbol: '£', rate: 0.79, label: 'GBP £' },
  { code: 'CNY', symbol: '¥', rate: 7.25, label: 'CNY ¥' }
]

export const categoryFilters = [
  { id: 'ALL', label: '全部单品' },
  { id: 'Acoustic', label: '声学音频' },
  { id: 'Desk Tech', label: '桌面数码' },
  { id: 'Ambient Light', label: '氛围照明' },
  { id: 'Travel', label: '差旅能源' }
]

export const products = [
  {
    id: 'aura-one',
    name: 'SOLAERA Aura One 声学氛围灯',
    subtitle: '360° Hi-Fi 腔体 · 无频闪暖光玻璃柱',
    category: 'Acoustic',
    categoryLabel: '声学音频',
    priceUsd: 349,
    compareAtUsd: 399,
    rating: '4.9',
    reviewCount: 842,
    badge: '全球热销 Flagship',
    image: '/products/aura-one.png',
    variants: [
      { name: '砂岩钛黑', hex: '#26272b' },
      { name: '香槟琥珀', hex: '#c89b62' },
      { name: '月岩银灰', hex: '#9ca3af' }
    ],
    specs: [
      '声学单元：双低音被动振膜 + 丝膜高音',
      '无线连接：AirPlay 2 / 蓝牙 5.3 / Wi-Fi',
      '调光范围：1800K – 4200K CNC 旋钮无级调光',
      '全球电源：USB-C PD 宽电压 100–240V 适配'
    ],
    description:
      '将全向声学腔体与手工吹制磨砂玻璃光柱融为一体，适合客厅、书房与精品酒店桌面氛围营造，支持北美/欧洲/日本本地电压与多语言语音助手接入。'
  },
  {
    id: 'm1-dac',
    name: 'SOLAERA M1 桌面解码耳放',
    subtitle: 'CNC 实心铝旋钮 · 双平衡口 Hi-Fi DAC',
    category: 'Desk Tech',
    categoryLabel: '桌面数码',
    priceUsd: 299,
    compareAtUsd: 349,
    rating: '4.9',
    reviewCount: 519,
    badge: '发烧友推荐',
    image: '/products/m1-dac.png',
    variants: [
      { name: '黑曜金环', hex: '#b8864b' },
      { name: '深空哑黑', hex: '#18191e' },
      { name: '原色阳极铝', hex: '#cbd5e1' }
    ],
    specs: [
      '解码芯片：双 ESS9039Q2M，支持 DSD512',
      '接口配置：4.4mm 平衡 + 6.35mm 单端 + XMOS USB',
      '屏幕显示：高对比 OLED dB 实时电平表',
      '合规认证：CE / FCC / PSE / RoHS 全套认证'
    ],
    description:
      '专为桌面 Hi-Fi 与播客制作打造的一体式解码耳放。机身采用整块 6063 航空铝 CNC 精雕，配重 860g 稳固防滑。'
  },
  {
    id: 'halo-dock',
    name: 'SOLAERA Halo Qi2 三合一磁吸充电座',
    subtitle: '官方 Qi2 15W 快充 · 航空铝重底座',
    category: 'Desk Tech',
    categoryLabel: '桌面数码',
    priceUsd: 129,
    compareAtUsd: 159,
    rating: '4.8',
    reviewCount: 1024,
    badge: 'Qi2 官方认证',
    image: '/products/halo-dock.png',
    variants: [
      { name: '暖沙钛金', hex: '#c8b9a6' },
      { name: '石墨灰', hex: '#3f4451' },
      { name: '极地白', hex: '#e5e7eb' }
    ],
    specs: [
      '输出功率：手机 15W Qi2 + 手表 5W + 耳机 5W',
      '旋转阻尼：360° 俯仰磁吸悬浮支架',
      '温控安全：NTC 实时控温不伤电池健康',
      '包装清单：含 45W 多国插头旅行适配器'
    ],
    description:
      '告别桌面杂乱线材的极简方案，支持横屏 StandBy 待机模式，海外仓常备现货 48 小时内配送上门。'
  },
  {
    id: 'nomad-power',
    name: 'SOLAERA Nomad 140W 氮化镓差旅电站',
    subtitle: '27,000mAh 航空可携 · TFT 实时功率屏',
    category: 'Travel',
    categoryLabel: '差旅能源',
    priceUsd: 149,
    compareAtUsd: 179,
    rating: '4.9',
    reviewCount: 678,
    badge: '跨境商旅必备',
    image: '/products/nomad-power.png',
    variants: [
      { name: '哑光碳黑', hex: '#1e222a' },
      { name: '冰川钛银', hex: '#94a3b8' },
      { name: '远征军绿', hex: '#3f5246' }
    ],
    specs: [
      '额定能量：99.9Wh（符合全球民航随身携带上限）',
      '单口峰值：USB-C1 支持 PD 3.1 140W 笔记本满血快充',
      '彩屏遥测：实时显示输入/输出瓦数与电芯温度',
      '全球联保：24 个月跨国以换代修服务'
    ],
    description:
      '可同时为 MacBook Pro、微单相机与手机高速补能，内置美/英/欧/澳多制式可换插脚保护壳，海外跨国飞行零焦虑。'
  },
  {
    id: 'zen-kettle',
    name: 'SOLAERA Zen 温控手冲咖啡壶 0.9L',
    subtitle: '1°C PID 精准控温 · 胡桃木防烫手柄',
    category: 'Travel',
    categoryLabel: '生活美学',
    priceUsd: 169,
    compareAtUsd: 199,
    rating: '4.8',
    reviewCount: 412,
    badge: '欧美家居热榜',
    image: '/products/zen-kettle.png',
    variants: [
      { name: '黑胡桃磨砂', hex: '#232428' },
      { name: '燕麦米白', hex: '#ddd5c7' },
      { name: '古铜深棕', hex: '#7c5032' }
    ],
    specs: [
      '控温精度：40–100°C 可选（°C / °F 双单位一键切换）',
      '壶嘴设计：90° 垂直细水流鹅颈控制',
      '材质安全：304 食品级不锈钢 + 天然北美黑胡桃木',
      '电压版本：按收货地区自动匹配 120V(美日) / 230V(欧英澳)'
    ],
    description:
      '针对欧美与日本精品咖啡家庭独立调校版本，下单时系统按收货国家自动分发对应本地插头与电压仓库库存。'
  },
  {
    id: 'arc-lamp',
    name: 'SOLAERA Arc 非对称桌面屏幕挂灯',
    subtitle: 'Ra98 高显色无眩光 · 无线桌面旋钮',
    category: 'Ambient Light',
    categoryLabel: '氛围照明',
    priceUsd: 139,
    compareAtUsd: 169,
    rating: '4.9',
    reviewCount: 530,
    badge: '设计师首选',
    image: '/products/arc-lamp.png',
    variants: [
      { name: '拉丝深空灰', hex: '#3b3f48' },
      { name: '星耀铝银', hex: '#cbd5e1' },
      { name: '香槟金', hex: '#b8864b' }
    ],
    specs: [
      '光学方案：精准 45° 非对称光学不反光屏幕',
      '显色指数：Ra > 98 还原印刷与设计色彩',
      '无线控制：2.4G CNC 黄铜旋钮调节亮度与色温',
      '适配范围：支持 5–55mm 直面及 1000R 曲面显示器'
    ],
    description:
      '为远程办公设计师与工程师打造的护眼主光源，配套无线铜制旋钮与前向补光灯带。'
  }
]

export const shippingRegions = [
  {
    id: 'US',
    name: '美国 United States',
    flag: '🇺🇸',
    warehouse: '洛杉矶 / 新泽西双海外仓现货直发',
    transit: '2 – 4 个工作日送达',
    taxRule: 'DDP 关税已包含（Checkout 无额外关税）',
    carrier: 'UPS Ground / USPS Priority',
    payments: ['Stripe 信用卡', 'Apple Pay', 'PayPal', 'Klarna 分期']
  },
  {
    id: 'EU',
    name: '欧盟 European Union',
    flag: '🇪🇺',
    warehouse: '德国法兰克福 FBA / 自营保税仓直发',
    transit: '3 – 5 个工作日送达',
    taxRule: 'IOSS 完税清关 · 已含 19% VAT',
    carrier: 'DHL Paket / DPD Europe',
    payments: ['Stripe 信用卡', 'Klarna / SEPA', 'Apple Pay', 'PayPal']
  },
  {
    id: 'UK',
    name: '英国 United Kingdom',
    flag: '🇬🇧',
    warehouse: '伦敦伯明翰本地履约中心直发',
    transit: '2 – 3 个工作日送达',
    taxRule: 'UK VAT 已完税直达',
    carrier: 'Royal Mail Tracked 24 / DPD',
    payments: ['Stripe 信用卡', 'Apple Pay', 'PayPal', 'Clearpay']
  },
  {
    id: 'JP',
    name: '日本 Japan',
    flag: '🇯🇵',
    warehouse: '东京千叶物流中心当日截单出库',
    transit: '1 – 3 个工作日送达',
    taxRule: 'PSE 合规版本 · 消费税全包',
    carrier: 'Yamato 黑猫宅急便 / 佐川急便',
    payments: ['信用卡 JCB/Visa', 'Apple Pay', 'PayPay', '便利店后付']
  },
  {
    id: 'AU',
    name: '澳大利亚 Australia',
    flag: '🇦🇺',
    warehouse: '悉尼本地仓直发（匹配 AU 230V 插脚）',
    transit: '2 – 4 个工作日送达',
    taxRule: 'GST 已含 · 无需清关等待',
    carrier: 'Australia Post Express',
    payments: ['Stripe 信用卡', 'Afterpay', 'Apple Pay', 'Airwallex']
  }
]

export const customerReviews = [
  {
    id: 'rev-1',
    author: 'Marcus Chen · 工业设计师',
    location: 'New York, US',
    product: 'Aura One 声学氛围灯',
    quote:
      '从洛杉矶仓发货 3 天送到曼哈顿，开箱五金件质感媲美 B&O。磨砂玻璃在 2200K 暖光下非常治愈，已经成为工作室每天必开的氛围单品。'
  },
  {
    id: 'rev-2',
    author: 'Elena Richter · 音频工程师',
    location: 'Berlin, DE',
    product: 'M1 桌面解码耳放',
    quote:
      '德国直发全程不用再跑海关补税，M1 的 4.4mm 平衡推力很扎实，CNC 金色音量旋钮阻尼极其细腻，桌面瞬间高级了一个档次。'
  },
  {
    id: 'rev-3',
    author: 'Kenji Sato · 自由摄影师',
    location: 'Tokyo, JP',
    product: 'Nomad 140W 氮化镓电站',
    quote:
      '上个月带去北海道外拍，一块 Nomad 就能稳稳喂饱 MacBook Pro 和相机电池，实时功率彩屏让人心里特别有底。'
  }
]
