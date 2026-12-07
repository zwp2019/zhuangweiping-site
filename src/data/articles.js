export const blogArticles = [
  {
    id: 'netty-10k',
    group: '后端架构',
    tag: '物联网高并发',
    date: '2026-12-05',
    readTime: '6 min',
    title: '单园区万台探测器并发接入：Netty 长连接、粘包解码与 RabbitMQ 告警削峰',
    excerpt:
      '拆解网关汇聚与设备直连的混合拓扑，如何用线程模型隔离、零拷贝解码与异步幂等队列稳住停电集中重连洪峰。',
    tags: ['Java', 'Netty', 'RabbitMQ', 'Redis'],
    sections: [
      {
        heading: '1. 真实拓扑：不是万台设备都直连服务器',
        paragraphs: [
          '在智慧消防实际交付中，前端万台烟感/温感探测器大多通过 RS485 串口服务器或边缘物联网关汇聚，再通过 MQTT 或自定义 TCP 协议与后端维持长连接。真正的性能冲击往往不在平时心跳，而是在片区停电恢复、网络闪断后几千个网关在同一秒内集中重连与补报状态。'
        ]
      },
      {
        heading: '2. Netty 线程隔离与粘包拆包',
        paragraphs: [
          '千万不要在 Netty 的 Worker EventLoop 线程里直接查 MySQL 或调外部告警接口，否则整个通道组都会被阻塞。'
        ],
        bullets: [
          'BossGroup 专职 accept，WorkerGroup 只做 LengthFieldBasedFrameDecoder 帧解码、CRC 校验与心跳续期。',
          '通过 IdleStateHandler 设定读写超时，自动踢掉半开僵尸连接，防止文件描述符耗尽。',
          '解码后的标准报文直接异步投递至 RabbitMQ，使网络 I/O 线程与业务入库完全解耦。'
        ],
        code: `pipeline.addLast(new IdleStateHandler(90, 0, 0, TimeUnit.SECONDS));
pipeline.addLast(new LengthFieldBasedFrameDecoder(4096, 2, 2, 0, 0));
pipeline.addLast(deviceFrameHandler); // 解码后立即投递 MQ，绝不阻塞 I/O`
      },
      {
        heading: '3. 告警削峰与幂等去重',
        paragraphs: [
          '消费端采用批量消费 + 本地退避策略控制数据库连接池水位；同时利用 Redis 缓存设备当前最新状态与告警流水号（SETNX + TTL），避免设备重复重传导致重复派单和数据库锁表。'
        ]
      }
    ]
  },
  {
    id: 'mysql-cursor-paging',
    group: '后端架构',
    tag: '数据库调优',
    date: '2026-11-28',
    readTime: '5 min',
    title: '千万级设备告警表慢查询治理：联合索引设计与深分页游标改写（3s → 40ms）',
    excerpt:
      '从 EXPLAIN 执行计划入手，记录如何通过覆盖索引、最左前缀重排与 Keyset 游标分页消除深分页回表风暴。',
    tags: ['MySQL 8', '索引优化', 'SQL 调优'],
    sections: [
      {
        heading: '1. 问题定位：为什么越翻页越慢',
        paragraphs: [
          '告警流水表积累到 1,500 万行后，后台查询第 400 页时接口耗时飙到 3.2 秒。EXPLAIN 显示虽然走了时间索引，但 OFFSET 8000, 20 会扫描并回表 8,020 条聚簇索引记录再丢弃前 8,000 条。'
        ]
      },
      {
        heading: '2. 联合索引排序与游标改写',
        bullets: [
          '等值条件放最前：将 (tenant_id, alarm_status, created_at DESC, id DESC) 建为联合索引。',
          '连续翻页改为游标分页（Keyset Pagination）：前端传入上一页末尾的 (created_at, id)，直接精准定位范围起点。',
          '确实需要任意跳页的统计导出，使用“子查询先查覆盖索引主键 + JOIN 回表”降低随机 I/O。'
        ],
        code: `SELECT id, device_code, alarm_type, created_at
FROM iot_alarm_log
WHERE tenant_id = ? AND (created_at, id) < (?, ?)
ORDER BY created_at DESC, id DESC
LIMIT 20;`
      }
    ]
  },
  {
    id: 'opengauss-xinchuang',
    group: '后端架构',
    tag: '信创改造',
    date: '2026-11-12',
    readTime: '7 min',
    title: '银行网点平台信创全栈改造：openEuler + openGauss 适配与迁移核验清单',
    excerpt:
      '总结从 MySQL 迁往国产 openGauss 过程中的 SQL 方言差异、自增序列重置、JDBC 参数与全量一致性核验方案。',
    tags: ['openGauss', 'openEuler', '信创', 'MyBatis'],
    sections: [
      {
        heading: '1. 最容易忽略的 SQL 兼容坑',
        paragraphs: [
          'openGauss 基于 PostgreSQL 内核，即便开启 B 兼容模式，存量业务中的隐蔽写法仍可能报错或结果偏差。'
        ],
        bullets: [
          '去除反引号 `，统一列名小写习惯，防止字段大小写映射失败。',
          '分页语句统一改为标准 LIMIT size OFFSET offset，排查 MySQL 特有函数如 DATE_FORMAT / IFNULL。',
          '排查 INSERT IGNORE 与 ON DUPLICATE KEY UPDATE，统一改写为标准 upsert 或业务幂等校验。'
        ]
      },
      {
        heading: '2. 迁移后必须做三层一致性核对',
        paragraphs: [
          '迁移演练不能只看工具提示成功：第一层对比全库表行数 COUNT(*)；第二层按时间分片对关键金额/告警数量做 SUM/GROUP BY 核对；第三层务必重置所有表的主键序列（setval），避免新数据插入直接报主键冲突。'
        ]
      }
    ]
  },
  {
    id: 'vue3-threejs-shader',
    group: '前端与3D',
    tag: 'Web 3D 交互',
    date: '2026-12-07',
    readTime: '6 min',
    title: 'Vue 3 + Three.js GLSL 着色器实战：打造深浅双主题流体金属交互官网',
    excerpt:
      '分享 zhuangweiping.cn 首页背后的 WebGL 技术细节：Simplex 噪声位移、棚拍反射贴图近似与 View Transition 转场。',
    tags: ['Vue 3', 'Three.js', 'GLSL', 'Vite'],
    sections: [
      {
        heading: '1. 不依赖重型 HDR 贴图的程序化金属反光',
        paragraphs: [
          '很多官网加载缓慢是因为动辄引入几 MB 的 HDR 环境贴图。在这个站点里，我在片元着色器中直接用反射向量 R 模拟了棚拍柔光灯箱与地平线反光带，配合 R/G/B 色散菲涅尔偏移，仅用几十行 GLSL 就实现接近 Apple Keynote 的液态金属光泽。'
        ]
      },
      {
        heading: '2. 深浅模式平滑插值与性能保护',
        bullets: [
          '通过 uThemeMix Uniform 变量在 0.0 与 1.0 之间每帧阻尼插值，切主题时 3D 球体从黑曜石无缝过渡为瓷白珍珠铬。',
          '监听 visibilitychange 在切后台时暂停 requestAnimationFrame，兼顾笔记本续航。',
          '利用 View Transitions API 实现从点击坐标扩散的圆形主题切换动效。'
        ]
      }
    ]
  },
  {
    id: 'ios-interview-copilot',
    group: '移动端与小程序',
    tag: 'iOS 原生开发',
    date: '2026-12-06',
    readTime: '6 min',
    title: '从 0 到 1 打造绝对静音的 iOS 实时语音提词 App：Accelerate vDSP + DeepSeek SSE',
    excerpt:
      '复盘自研 iOS 工具 InterviewCopilot：如何在保持 App 全程绝对静音的前提下，实现端侧声纹分离与毫秒级知识库检索。',
    tags: ['SwiftUI', 'AVAudioEngine', 'vDSP', 'DeepSeek'],
    sections: [
      {
        heading: '1. 系统层面保证绝对静音与连续收音',
        paragraphs: [
          '在双设备面试场景下，手机绝不能发出任何回声或提示音。工程里严格将 AVAudioSession 配置为 .record + .measurement 模式，只申请录音通道，且在 Swift 6 严格并发下将音频 Tap 与特征计算完全隔离在后台串行队列。'
        ]
      },
      {
        heading: '2. 端侧声纹分离 + 两级极速响应',
        bullets: [
          '基于 Accelerate vDSP 实时提取剔除音量因子 c0 的 13 维 MFCC 与频谱质心特征，配合在线气泡纠偏校准说话人。',
          '本地知识库使用 BM25 + 汉字双字切分倒排索引，千条文档下检索耗时低于 10ms。',
          '本地未命中时自动流式请求 DeepSeek，一旦检测到新问题立即取消上一次未完成请求。'
        ]
      }
    ]
  },
  {
    id: 'uniapp-miniprogram-fullstack',
    group: '移动端与小程序',
    tag: '小程序全栈',
    date: '2026-11-20',
    readTime: '5 min',
    title: '企业巡检与预约小程序全栈落地：uni-app + Vue 管理后台 + Spring Boot 闭环',
    excerpt:
      '站在接单与交付视角，拆解一个商用级企业小程序从登录鉴权、扫码核验、微信订阅消息到审核上架的完整工程结构。',
    tags: ['uni-app', '微信小程序', 'Spring Boot', 'Vue 3'],
    sections: [
      {
        heading: '1. 甲方最看重的不是炫技，而是闭环与可维护',
        paragraphs: [
          '中小企业的巡检、预约或售后小程序，90% 的返工都出在权限边界不清和状态流转缺失。标准交付骨架建议包含：小程序端（uni-app）、PC 管理端（Vue 3 + Element Plus）以及 Spring Boot 统一接口层。'
        ]
      },
      {
        heading: '2. 高频实战模块清单',
        bullets: [
          '微信一键登录 + JWT 无感刷新 + 手机号加密解析。',
          '现场二维码扫码定位 + 图片压缩直传 OSS（避免服务器带宽被打满）。',
          '工单状态机校验 + 微信服务号/订阅消息即时提醒，确保业务不漏单。'
        ]
      }
    ]
  },
  {
    id: 'llm-sse-engineering',
    group: 'AI 与运维',
    tag: 'AI 应用落地',
    date: '2026-11-15',
    readTime: '5 min',
    title: '政企系统大模型流式接入实战：SSE 断线恢复、取消抢占与前端防抖渲染',
    excerpt:
      '在日常巡检系统中落地 AI 智能分析与流式问答时，如何解决 Nginx 缓冲卡顿、长输出中断与前端高频重排问题。',
    tags: ['SSE', 'LLM', 'Spring Boot', 'Nginx'],
    sections: [
      {
        heading: '1. 为什么本地好好的 SSE，一上 Nginx 就变成整段输出？',
        paragraphs: [
          '这是最常见的上线坑：Nginx 默认开启 proxy_buffering，会攒满缓冲区才向浏览器吐数据。必须在接口响应头加上 X-Accel-Buffering: no，并在 Nginx location 中显式关闭 proxy_buffering off 与 chunked_transfer_encoding on。'
        ],
        code: `location /api/ai/stream {
    proxy_pass http://backend;
    proxy_buffering off;
    proxy_cache off;
    proxy_read_timeout 120s;
}`
      },
      {
        heading: '2. 后端主动超时与前端体验优化',
        paragraphs: [
          '后端为每次流式对话绑定可取消的 Abort/Emitter 句柄，用户切换问题或关闭页面时立即释放下游模型连接；前端配合 requestAnimationFrame 合并高频 token 渲染，避免长文本 Markdown 解析拖卡主线程。'
        ]
      }
    ]
  },
  {
    id: 'low-cost-edge-deploy',
    group: 'AI 与运维',
    tag: '部署与架构',
    date: '2026-12-07',
    readTime: '4 min',
    title: '中小项目低成本高可用部署实战：Docker + Nginx + Cloudflare Workers 边缘托管',
    excerpt:
      '如何根据项目阶段选择最省钱又稳定的部署方案：纯静态官网用零成本边缘托管，动态业务用容器化单机/轻量集群。',
    tags: ['Docker', 'Nginx', 'Cloudflare', '运维'],
    sections: [
      {
        heading: '1. 动静分离的性价比法则',
        bullets: [
          '品牌官网与文档站：直接打包静态资源托管在 Cloudflare Workers Assets 或国内对象存储+CDN，零服务器运维成本且抗突发流量。',
          'Java + MySQL + Redis 业务后端：用 Docker Compose 编排并挂好数据卷与定时冷备脚本，配合 Nginx SSL 续签，一台 2C4G 轻量服务器即可稳跑大多数中小型商单系统。'
        ]
      }
    ]
  }
]
