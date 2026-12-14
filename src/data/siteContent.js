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
    eyebrow: 'Services & Case Showcase',
    title: '可承接定制服务与作品图集',
    subtitle:
      '支持从原型设计、前端/客户端、Java 后端接口到上线部署的一条龙交付；下方展示自研真机项目与行业演示样板。',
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
        demoUrl: 'https://demo.zhuangweiping.cn',
        gallery: [
          {
            src: '/showcase/corp-demo-hero.png',
            title: 'SOLAERA · 跨境电商 DTC 独立站定制示例（demo.zhuangweiping.cn）',
            caption: '已上线的品牌出海独立站演示：含多币种实时切换（USD/EUR/GBP/CNY）、海外仓路由、优惠码购物袋抽屉'
          }
        ]
      },
      {
        id: 'miniprogram',
        label: '微信小程序',
        badge: '2–4 周交付',
        caseType: '脱敏交互样板',
        caseTitle: '企业巡检工单 / 预约门店 / 轻量商城小程序',
        summary:
          '基于 uni-app 或原生小程序栈，配套 Vue 3 管理后台与 Spring Boot 后端接口。支持扫码核验、订阅消息、微信支付对接，并协助微信认证与提审上架。',
        deliverables: ['微信小程序 + 管理后台', 'Java 后端接口与数据库', '微信认证与提审上架协助', '消息通知 / 扫码 / 支付对接'],
        gallery: [
          {
            src: '/showcase/miniprogram-showcase.png',
            title: '企业巡检与预约服务商业小程序',
            caption: '覆盖现场扫码巡检、工单流转、门店预约与后台实时统计'
          },
          {
            src: '/showcase/miniprogram-game-showcase.png',
            title: '微信小游戏与高互动轻应用样板',
            caption: '支持策略博弈、桌面互动养成、好友排行与激励广告/内购变现闭环'
          }
        ]
      },
      {
        id: 'app',
        label: 'iOS / 安卓 / 桌面端',
        badge: '3–6 周交付',
        caseType: '自研真机 + 双端交付',
        caseTitle: '原生 iOS / macOS 与安卓跨端应用开发',
        summary:
          '覆盖原生 iOS / macOS（SwiftUI / AppKit / WidgetKit / Vision OCR / SpriteKit）与安卓/iOS 跨端同源（uni-app / Flutter，覆盖物联网监控、充电桩运维与企业级移动应用），配套稳定 Java 后端。',
        deliverables: ['iOS / 安卓 / macOS 原生与跨端交付', '高并发 Java 后端 API 配套', '音视频 / 蓝牙 / 物联网 / AI 集成', 'App Store & 应用商店上架指导'],
        gallery: [
          {
            src: '/showcase/app-aquapocket.png',
            title: '微缸 AquaPocket · 桌面养鱼 App & 桌面小组件',
            caption: 'SwiftUI + WidgetKit 小组件 + 实时生态模拟，桌面直接喂鱼换水'
          },
          {
            src: '/showcase/app-lastchamber.png',
            title: '电弧对决 LastChamber · 策略轮盘博弈游戏 App',
            caption: 'Swift + CoreHaptics 震动反馈 + StoreKit 内购 + 多语言全球上架'
          },
          {
            src: '/showcase/app-shadowstick.png',
            title: '影柴·刃零 ShadowStick · 水墨武侠火柴人格斗 App',
            caption: 'SpriteKit 高速连招、三兵器自由轮切、蓝光偏斜与红光鬼步慢动作处决'
          },
          {
            src: '/showcase/app-clipboard-mac.png',
            title: '剪贴板管理器 Clipboard Board · 原生 macOS 效率工具',
            caption: 'SwiftUI + AppKit + Apple Vision 本地图片 OCR + 本地 SQLite，100% 离线隐私保护 · 买断制原生效率工具'
          },
          {
            src: '/showcase/app-clipboard-win.png',
            fit: 'contain',
            title: '剪贴板管理器 Clipboard Manager · 原生 Windows WinUI 3 开源工具',
            caption: 'WinUI 3 + .NET 10 + SQLite FTS5 全文检索 + Windows 本地 OCR 搜图 · Apache-2.0 开源免费下载'
          },
          {
            src: '/blog/ai-interviewer-cover.png',
            title: 'AI 模拟面试官 MockInterviewer · 原生 macOS 语音面试教练',
            caption: 'SwiftUI + AVAudioEngine 语音转写 + DeepSeek 简历深挖追问 + A4 PDF 复盘报告导出'
          }
        ]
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
      summary:
        '自研原生 iOS 应用。基于 SwiftUI 与 WidgetKit 桌面小组件打造实时微生态鱼缸，支持锁屏与桌面直接喂食换水、水质模拟与轻量化动画交互。',
      stack: ['SwiftUI', 'WidgetKit', 'CoreAnimation']
    },
    {
      id: 'clipboard-manager-mac',
      status: '付费买断 · 独立产品',
      tag: 'macOS · 效率工具',
      title: '剪贴板管理器 Clipboard Board for macOS',
      summary:
        '原生 macOS 14+ 剪贴板历史工具。常驻菜单栏，按 ⌘⇧V 在屏幕底部呼出毛玻璃卡片画板，支持文本/链接/代码/图片/文件/色值全类型记录、Apple Vision 本地图片 OCR 与本地 SQLite 存储，100% 离线隐私保护 · 一次性买断无订阅。',
      stack: ['SwiftUI', 'AppKit', 'Vision OCR', 'SQLite'],
      href: 'https://clip.zhuangweiping.cn',
      linkLabel: '产品官网 ↗'
    },
    {
      id: 'clipboard-manager-win',
      status: 'Apache-2.0 开源 · 免费下载',
      tag: 'Windows · WinUI 3',
      title: '剪贴板管理器 Clipboard Manager for Windows',
      previewImage: '/showcase/app-clipboard-win.png',
      previewFit: 'contain',
      summary:
        'GitHub 开源原生 Windows 10/11 剪贴板历史工具。基于 WinUI 3 与 .NET 10 打造，按 Ctrl+Shift+V 呼出，支持 SQLite FTS5 中文全文检索、Windows 本地 OCR 搜图、收藏板与 100% 本地隐私存储。',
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
      status: '自研原生工具',
      tag: 'macOS · AI 语音面试',
      title: 'AI 模拟面试官 MockInterviewer',
      previewImage: '/blog/ai-interviewer-cover.png',
      summary:
        '自研 macOS 原生 AI 语音面试教练。自动读取本地简历并结合历史已考题去重，支持 DeepSeek 动态出题与追问、AVSpeechSynthesizer 语音播报、AVAudioEngine 实时录音转写以及 A4 PDF 复盘报告导出。',
      stack: ['SwiftUI', 'AVAudioEngine', 'DeepSeek', 'PDF 导出'],
      links: [
        {
          label: '阅读实战博文 →',
          href: '#/blog/ai-mock-interviewer',
          internal: true
        }
      ]
    },
    {
      id: 'corp-demo-site',
      status: '独立上线',
      tag: 'Web · 跨境独立站示例',
      title: 'demo.zhuangweiping.cn 跨境电商示范站',
      summary:
        '专为品牌出海与官网接单打造的 DTC 独立站样板（SOLAERA），内置 4 币种切换、色卡选款、海外仓 DDP 路由与优惠码购物袋抽屉。',
      stack: ['Vue 3', 'Vite 7', 'Cloudflare'],
      href: 'https://demo.zhuangweiping.cn',
      linkLabel: '访问示例 ↗'
    },
    {
      id: 'mobile-utilities',
      status: '持续沉淀',
      tag: 'iOS · 安卓 · 互动游戏',
      title: '电弧对决 / 影柴·刃零 / AI 相机矩阵',
      summary:
        '围绕互动娱乐、物理引擎、移动端 AI 影像与原生交互打造了多款高完成度 App，沉淀为可直接复用的商单模块库。',
      stack: ['Swift', 'Android', 'uni-app', 'Java']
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
