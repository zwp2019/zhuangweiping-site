import { blogArticles } from './articles.js'
import { workCategories, worksList } from './works.js'

export const siteContent = {
  profile: {
    monogram: 'ZWP',
    name: 'ZWP',
    domain: 'zhuangweiping.cn',
    badge: 'ZWP ARCHIVE · 2026 — 独立软件与开源',
    headlineTop: '独立造物，',
    headlineBottom: '代码即作品。',
    bio: '收录独立设计与开发的 macOS / Windows 桌面效率工具、iOS 原生应用、AI 语音工具、开源项目与工程技术笔记。',
    email: 'zwphu2020@163.com',
    githubUrl: 'https://github.com/zwp2019',
    repoUrl: 'https://github.com/zwp2019/zhuangweiping-site',
    giteeUrl: 'https://gitee.com/kyrie_zwp',
    bilibiliUrl: 'https://space.bilibili.com/312592054',
    stats: [
      { value: `${worksList.length} 款`, label: '自研软件与开源作品' },
      { value: '4 大平台', label: 'macOS · Windows · iOS · Web' },
      { value: '开源共建', label: 'Apache-2.0 工具与本站源码' },
      { value: `${blogArticles.length} 篇深文`, label: '高并发与全栈工程笔记' }
    ]
  },

  workCategories,
  works: worksList,

  playground: {
    eyebrow: 'Interactive Playground',
    title: '互动实验室',
    subtitle:
      '不需要安装任何客户端，直接在这里试玩我的小游戏规则、切换前端多币种交互或进入零存储 AI 工具。',
    tabs: [
      {
        id: 'lastchamber',
        label: '电弧对决 · 可试玩',
        badge: '策略博弈',
        tag: '互动实验 · 可玩 Demo',
        title: '电弧对决 LastChamber 网页精简版',
        summary:
          '将 iOS 原生策略轮盘博弈的核心状态机抽离为纯前端引擎，直接在这里与 VEGA AI 进行 6 槽电弧概率对抗，体验「扫描」与「过载 ×2」道具的博弈节奏。',
        points: [
          '实时计算高压 / 空槽概率，合理利用「扫描」与「自测」赢取连续回合',
          '内置受击闪光、震屏与智能 AI 决策权重，每局结束可一键重开'
        ],
        workId: 'lastchamber'
      },
      {
        id: 'solaera',
        label: 'SOLAERA · 交互预览',
        badge: '多币种状态',
        tag: '前端实验 · 状态联动',
        title: 'SOLAERA 品牌独立站交互缩影',
        summary:
          '独立站前端实验（demo.zhuangweiping.cn）的交互微缩版本，可直接切换 USD / EUR / CNY 体验实时汇率换算与购物袋加购反馈。',
        points: [
          '纯前端响应式状态集中管理多币种汇率转换与商品卡片加购',
          '完整站点另含 42 国 DDP 包税路由说明、优惠码抽屉与深浅双主题'
        ],
        demoUrl: 'https://demo.zhuangweiping.cn',
        workId: 'corp-demo-site'
      },
      {
        id: 'interviewer',
        label: 'AI 模拟面试官 · 在线版',
        badge: '零存储直连',
        tag: 'AI 实验 · 隐私优先',
        title: '纯前端直连 DeepSeek 语音模拟面试',
        summary:
          '无需注册、无需下载安装客户端。填入你自己的 DeepSeek API Key 与简历后即可在浏览器里完成语音朗读提问、实时波形转写与多维评估报告导出。',
        points: [
          '所有密钥、简历与对话记录仅保存在当前页面内存，刷新即彻底清空',
          '支持 3 档难度配比、简历追问深挖及 Markdown / A4 PDF 复盘报告导出'
        ],
        workId: 'ai-mock-interviewer'
      }
    ]
  },

  articles: blogArticles,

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
    eyebrow: 'About & Connect',
    title: '交流与联系',
    description:
      '如果你用到了这里的某款软件、发现了 Bug 或有改进想法，或者想交流开源协作、全栈工程与 AI 应用实践，欢迎发邮件、去 GitHub 提 Issue 或扫码加微信聊聊。',
    topics: ['开源协作', '产品反馈', '全栈与架构交流', 'AI 应用实践'],
    wechatId: '加微信交流，欢迎备注来意或作品名',
    qrImagePath: '/wechat-qr.png',
    githubUrl: 'https://github.com/zwp2019',
    giteeUrl: 'https://gitee.com/kyrie_zwp',
    bilibiliUrl: 'https://space.bilibili.com/312592054'
  },

  footer: {
    brand: 'zhuangweiping.cn',
    copyright: '© 2026 ZWP · 个人产出集与开源作品',
    mottos: [
      { quote: 'Stay Hungry. Stay Foolish.', author: 'STEVE JOBS', lang: 'en' },
      { quote: '知行合一，事上磨练。', author: '王阳明', lang: 'zh' }
    ],
    icpNumber: '皖ICP备2026047088号',
    icpUrl: 'https://beian.miit.gov.cn/',
    policeNumber: 'GitHub: zwp2019/zhuangweiping-site',
    githubUrl: 'https://github.com/zwp2019/zhuangweiping-site',
    giteeLabel: 'Gitee: kyrie_zwp',
    giteeUrl: 'https://gitee.com/kyrie_zwp',
    bilibiliLabel: '哔哩哔哩',
    bilibiliUrl: 'https://space.bilibili.com/312592054'
  }
}
