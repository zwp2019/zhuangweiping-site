import { blogArticles } from './articles.js'

export const siteContent = {
  profile: {
    monogram: 'ZWP',
    name: 'ZWP Studio',
    domain: 'zhuangweiping.cn',
    availability: '可接单 · 远程可联',
    headlineTop: '写稳健的全栈代码，',
    headlineBottom: '承接官网、小程序与 App 定制。',
    role: '7 年 Java 后端与全栈工程师 · 接单定制 / 技术博客',
    bio: '深耕企业级 Java 后端、物联网高并发接入与信创迁移；业余在这里记录踩坑博文，也直接承接企业官网、微信小程序、iOS 与安卓 App 从 0 到 1 的全栈交付。',
    email: 'zwphu2020@163.com',
    githubUrl: 'https://github.com/zwp2019/zhuangweiping-site',
    stats: [
      { value: '7 年', label: '前后端与移动端交付' },
      { value: '全栈闭环', label: 'UI · 客户端 · 后端 · 部署' },
      { value: '8 篇深文', label: '真实生产架构与踩坑笔记' }
    ]
  },

  services: {
    eyebrow: 'Services & Interactive Demos',
    title: '可承接定制服务与互动样板',
    subtitle:
      '支持从原型设计、前端/客户端、Java 后端接口到上线部署的一条龙交付；右侧可直接体验独立站、小程序与双端交互样板。',
    tabs: [
      {
        id: 'website',
        label: '企业官网 / 独立站',
        badge: '1–2 周交付',
        caseType: '独立部署示例站',
        caseTitle: '高端品牌官网 / 跨境电商独立站定制',
        summary:
          '面向品牌出海、跨境 DTC 卖家与科技企业定制高转化响应式官网。支持多币种切换、全球海外仓 DDP 路由展示、购物袋结算交互、深浅双主题与全球边缘高速托管。',
        deliverables: ['定制高质感 UI 与品牌视觉', '多语言 / 多币种与购物袋交互', 'Cloudflare 全球边缘极速托管', '完整源码交付'],
        demoUrl: 'https://demo.zhuangweiping.cn'
      },
      {
        id: 'miniprogram',
        label: '微信小程序 / 小游戏',
        badge: '2–4 周交付',
        caseType: '可玩互动样板',
        caseTitle: '高互动微信小游戏 / 商业服务小程序定制',
        summary:
          '覆盖原生 Canvas / WebGL 微信小游戏（如右侧可试玩的《电弧对决》策略轮盘博弈）与企业级商业小程序（uni-app + Vue 3 后台 + Spring Boot 接口），支持扫码核验、订阅消息、激励广告/内购变现与提审上架。',
        deliverables: ['微信小游戏 / 商业小程序', 'Java 后端接口与存档排行', '微信认证与提审上架协助', '消息通知 / 支付 / 广告变现']
      },
      {
        id: 'app',
        label: 'iOS / 安卓 / 桌面端',
        badge: '3–6 周交付',
        caseType: '自研真机 + 双端交付',
        caseTitle: '原生 iOS / macOS 与安卓跨端应用开发',
        summary:
          '覆盖原生 iOS / macOS（SwiftUI / AppKit / WidgetKit / Vision OCR / SpriteKit）与安卓/iOS 跨端同源（uni-app / Flutter，覆盖物联网监控、充电桩运维与企业级移动应用），配套稳定 Java 后端。',
        deliverables: ['iOS / 安卓 / macOS 原生与跨端交付', '高并发 Java 后端 API 配套', '音视频 / 蓝牙 / 物联网 / AI 集成', 'App Store & 应用商店上架指导']
      }
    ],
    workflow: [
      { step: '01', title: '需求沟通与免费评估', desc: '梳理核心功能、工期与技术选型，给透明建议' },
      { step: '02', title: '原型确认与明确报价', desc: '确定页面清单与接口范围，一口价无隐形增项' },
      { step: '03', title: '分阶段开发与在线演示', desc: '提供测试包/预览链接实时跟进，随时沟通微调' },
      { step: '04', title: '上线部署与售后质保', desc: '交付全部源码、协助上线与上架，提供免费维护期' }
    ]
  },

  articles: blogArticles,

  labItems: [
    {
      id: 'aquapocket-widget',
      status: '自研真机运行',
      tag: 'iOS · 桌面互动',
      title: '微缸 AquaPocket 桌面养鱼 App',
      previewImage: '/showcase/app-aquapocket.png',
      summary:
        '自研原生 iOS 应用。基于 SwiftUI 与 WidgetKit 桌面小组件打造实时微生态鱼缸，支持锁屏与桌面直接喂食换水、水质模拟与轻量化动画交互。',
      highlights: [
        'WidgetKit 小/中/大三尺寸桌面小组件 + 灵动岛 Live Activity 实时状态',
        '真实物理生态与水彩/荧光手绘 DIY 鱼缸引擎，支持喂食捕食与周期换水',
        '全套 App Store 规范打包与多语言上架级物料交付能力'
      ],
      stack: ['SwiftUI', 'WidgetKit', 'CoreAnimation'],
      links: [
        {
          label: '咨询同类 App 定制 →',
          href: '#contact',
          internal: true
        }
      ]
    },
    {
      id: 'clipboard-manager-mac',
      status: 'App Store 审核中 · 限时免费',
      tag: 'macOS · 效率工具',
      title: '剪贴板管理器 Clipboard Board for macOS',
      previewImage: '/showcase/app-clipboard-mac.png',
      summary:
        '原生 macOS 14+ 剪贴板历史工具。常驻菜单栏，按 ⌘⇧V 在屏幕底部呼出毛玻璃卡片画板，支持文本/链接/代码/图片/文件/色值全类型记录、Apple Vision 本地图片 OCR 与本地 SQLite 存储，100% 离线隐私保护 · 上架审核前免费体验。',
      highlights: [
        '非激活式 NSPanel 底部画板：⌘⇧V 极速呼出不抢夺当前工作窗口焦点',
        'Apple Vision 端侧图片文字 OCR 索引，截图内容也可毫秒级全文搜出',
        '唯一完整版本：100% 本地 SQLite 离线存储，App Store 审核中免费直下体验'
      ],
      stack: ['SwiftUI', 'AppKit', 'Vision OCR', 'SQLite'],
      links: [
        {
          label: '直接下载 macOS 版 (.zip) ↓',
          href: 'https://clip.zhuangweiping.cn/downloads/ClipboardManager-macOS.zip'
        },
        {
          label: '产品官网 ↗',
          href: 'https://clip.zhuangweiping.cn'
        }
      ]
    },
    {
      id: 'clipboard-manager-win',
      status: 'Apache-2.0 开源 · 免费下载',
      tag: 'Windows · WinUI 3',
      title: '剪贴板管理器 Clipboard Manager for Windows',
      previewImage: '/showcase/app-clipboard-win.png',
      previewFit: 'contain',
      summary:
        '开源原生 Windows 10/11 剪贴板历史工具。基于 WinUI 3 与 .NET 10 打造，按 Ctrl+Shift+V 呼出，支持 SQLite FTS5 中文全文检索、Windows 本地 OCR 搜图、收藏板与 100% 本地隐私存储。',
      highlights: [
        'WinUI 3 原生 Fluent 质感，完整适配深色/浅色主题、高 DPI 与多显示器',
        'SQLite FTS5 中文分词全文检索 + Windows 本地 OCR 提取截图文字入库',
        'Apache-2.0 开源，提供自建服务器高速安装包直链与 GitHub / Gitee 双仓同步'
      ],
      stack: ['WinUI 3', '.NET 10', 'SQLite FTS5', 'Windows OCR'],
      links: [
        {
          label: '下载安装包 v1.0.4 (.exe) ↓',
          href: 'https://zhuangweiping.cn/downloads/Setup-1.0.4.exe'
        },
        {
          label: 'GitHub 仓库 ↗',
          href: 'https://github.com/zwp2019/clipboard-manager'
        },
        {
          label: 'Gitee 仓库 ↗',
          href: 'https://gitee.com/kyrie_zwp/clipboard-manager'
        }
      ]
    },
    {
      id: 'ai-mock-interviewer',
      status: '网页版在线用 · macOS 免费下',
      tag: 'Web + macOS · AI 语音面试',
      title: 'AI 模拟面试官 MockInterviewer',
      previewImage: '/showcase/app-ai-interviewer.png',
      gallery: [
        {
          src: '/showcase/app-ai-interviewer.png',
          label: '实时语音面试界面'
        },
        {
          src: '/showcase/app-ai-interviewer-setup.png',
          label: '简历与出题配置页'
        }
      ],
      summary:
        '支持浏览器在线零存储体验与 macOS 原生离线客户端下载。纯前端直连你自己的 DeepSeek API Key，简历与密钥仅存于当前内存，绝不上传或保存，支持语音提问、实时转写、多维点评与复盘报告导出。',
      highlights: [
        '网页版零存储直连：访问 /interview/ 即可免安装使用，Key 与简历仅留在当前页面内存，刷新即清空、绝不经过本站服务器',
        '3 档难度 + 3 种出题侧重配比，macOS 原生版额外支持历史题库去重与离线存档',
        '网页端采用 Web Speech + Web Audio 波形实时转写，macOS 版采用 AVAudioEngine 单流复用',
        'DeepSeek 多维打分点评 + 支持导出 Markdown 复盘与 A4 PDF 打印报告'
      ],
      stack: ['Vue 3 / SwiftUI', 'Web Speech', 'DeepSeek', '零存储隐私'],
      links: [
        {
          label: '在线体验网页版 →',
          href: '/interview/',
          internal: true
        },
        {
          label: '下载 macOS 版 (.zip) ↓',
          href: '/files/MockInterviewer-macOS.zip',
          download: 'MockInterviewer-macOS.zip'
        },
        {
          label: '阅读实战博文 →',
          href: '/blog/ai-mock-interviewer/',
          internal: true
        }
      ]
    },
    {
      id: 'corp-demo-site',
      status: '独立上线',
      tag: 'Web · 跨境独立站示例',
      title: 'demo.zhuangweiping.cn 跨境电商示范站',
      previewImage: '/showcase/corp-demo-hero.png',
      summary:
        '专为品牌出海与官网接单打造的 DTC 独立站样板（SOLAERA），内置 4 币种切换、色卡选款、海外仓 DDP 路由与优惠码购物袋抽屉。',
      highlights: [
        '支持 USD / EUR / GBP / CNY 实时汇率换算与多规格色卡选款交互',
        '42 国海外仓 DDP 包税路由展示 + 满额免邮计算与优惠码购物袋抽屉',
        '深浅双主题、响应式排版与 Cloudflare / 阿里云双轨极速部署'
      ],
      stack: ['Vue 3', 'Vite 7', 'Cloudflare'],
      links: [
        {
          label: '访问示例站 ↗',
          href: 'https://demo.zhuangweiping.cn'
        }
      ]
    },
    {
      id: 'mobile-utilities',
      status: '持续沉淀',
      tag: 'iOS · 安卓 · 互动游戏',
      title: '电弧对决 / 影柴·刃零 / 双端矩阵',
      previewImage: '/showcase/app-lastchamber.png',
      gallery: [
        {
          src: '/showcase/app-lastchamber.png',
          label: '电弧对决 LastChamber'
        },
        {
          src: '/showcase/app-shadowstick.png',
          label: '影柴·刃零 ShadowStick'
        }
      ],
      summary:
        '围绕策略博弈（电弧对决 LastChamber）、水墨武侠动作（影柴·刃零 ShadowStick）与企业级物联网运维打造了多款高完成度 App，沉淀为可直接复用的商单模块库。',
      highlights: [
        '电弧对决 LastChamber：Swift + CoreHaptics 细腻震动 + StoreKit 内购 + 10+ 语种本地化',
        '影柴·刃零 ShadowStick：SpriteKit 高速连招、三兵器轮切与红蓝光慢动作处决',
        '物联网 / 巡检 / 充电桩双端模块库：uni-app + Spring Boot 工业级稳定交付'
      ],
      stack: ['Swift', 'SpriteKit', 'uni-app', 'Java'],
      links: [
        {
          label: '咨询同类定制 →',
          href: '#contact',
          internal: true
        }
      ]
    }
  ],

  workHighlights: [
    {
      area: '物联网后端',
      text: '负责智慧消防平台后端与 Netty / Modbus / GB28181 设备接入，稳定支撑单园区万台级探测器在线与 RabbitMQ 告警削峰。'
    },
    {
      area: '数据库调优',
      text: '针对千万级历史记录表做联合索引与游标分页改写，把高频慢查询接口从秒级压降至百毫秒内。'
    },
    {
      area: '信创与 AI',
      text: '参与银行网点 openEuler + openGauss 国产化适配与数据迁移校验，也落地过政企大模型 SSE 流式分析接口。'
    }
  ],

  contact: {
    eyebrow: 'Contact & Collaborate',
    title: '接单咨询与技术交流',
    description:
      '需要做企业官网、微信小程序、iOS/安卓 App 定制，或者探讨物联网/Java 后端架构与大模型接入，都欢迎直接发邮件或扫码加微信沟通。',
    topics: ['企业官网定制', '微信小程序开发', 'iOS / 安卓 App', 'Java 后端 / 架构咨询'],
    wechatId: '加微信请备注来意（如：官网 / 小程序 / App 咨询）',
    qrImagePath: '/wechat-qr.png'
  },

  footer: {
    brand: 'zhuangweiping.cn',
    copyright: '© 2026 ZWP Studio · Built with Vue 3 & Three.js',
    icpNumber: '皖ICP备2026047088号',
    icpUrl: 'https://beian.miit.gov.cn/',
    policeNumber: 'GitHub: zwp2019/zhuangweiping-site',
    githubUrl: 'https://github.com/zwp2019/zhuangweiping-site',
    giteeLabel: 'Gitee: kyrie_zwp',
    giteeUrl: 'https://gitee.com/kyrie_zwp'
  }
}
