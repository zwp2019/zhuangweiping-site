export const blogArticles = [
  {
    id: 'netty-10k',
    group: '后端架构',
    tag: '物联网高并发',
    date: '2026-12-05',
    readTime: '6 min',
    coverImage: '/blog/netty-10k-cover.png',
    title: '单园区万台探测器并发接入：Netty 长连接、粘包解码与 RabbitMQ 告警削峰',
    excerpt:
      '拆解网关汇聚与设备直连的混合拓扑，如何用线程模型隔离、零拷贝解码与异步幂等队列稳住停电集中重连洪峰。',
    tags: ['Java', 'Netty', 'RabbitMQ', 'Redis'],
    tldr: [
      '不要让 Netty Worker EventLoop 线程直接执行 MySQL 读写或第三方 HTTP 推送，必须彻底异步解耦。',
      '通过 LengthFieldBasedFrameDecoder + IdleStateHandler 解决粘包半包与半开僵尸连接句柄泄露问题。',
      '停电集中重连告警高峰交给 RabbitMQ 批量消费，再用 Redis SETNX 对设备流水号幂等去重，杜绝重复派单。'
    ],
    sections: [
      {
        heading: '1. 真实拓扑：不是万台设备都直连服务器',
        paragraphs: [
          '在智慧消防与工业园区实际交付中，前端万台烟感、温感及水压探测器大多先通过 RS485 总线接入边缘物联网关汇聚，再由数百个物联网关通过 MQTT 或自定义 TCP 长连接接入后端集群。',
          '真正的并发尖峰往往不在平时的 30 秒心跳，而是在片区停电恢复、路由抖动恢复后几千个网关在同一秒内集中重连并集中补报历史缓存告警。'
        ],
        figure: {
          src: '/blog/netty-10k-diagram.png',
          alt: '万台设备网关接入、Netty 线程隔离与 RabbitMQ 削峰架构图',
          caption: '图 1：物联网长连接接入、Netty 线程隔离与 RabbitMQ 异步削峰全链路拓扑'
        }
      },
      {
        heading: '2. Netty 线程隔离与粘包拆包实战',
        paragraphs: [
          '初学者最容易踩的坑是在 ChannelInboundHandler 里直接查数据库验证设备合法性。一旦慢 SQL 阻塞了几毫秒，同一个 EventLoop 下挂载的几百条活跃网关连接都会同时出现心跳超时断连。'
        ],
        bullets: [
          'BossGroup 专职 accept，WorkerGroup 只做 LengthFieldBasedFrameDecoder 帧解码、CRC16 校验与心跳续期。',
          '利用 IdleStateHandler 设定 90 秒读空闲超时，自动剔除半开僵尸连接，防止 Linux 文件描述符耗尽。',
          '解码后的标准内部事件立即封装投递至 RabbitMQ，使网络 I/O 线程与业务入库完全隔离。'
        ],
        code: `pipeline.addLast(new IdleStateHandler(90, 0, 0, TimeUnit.SECONDS));
pipeline.addLast(new LengthFieldBasedFrameDecoder(4096, 2, 2, 0, 0));
pipeline.addLast(deviceFrameHandler); // 校验后立即异步投递 MQ，绝不阻塞 Worker 线程`
      },
      {
        heading: '3. 告警削峰与幂等去重兜底',
        paragraphs: [
          '消费端采用批量拉取与数据库连接池水位保护策略，同时利用 Redis 对设备 ID + 报文流水号做 SETNX + TTL 幂等去重。异常无法入库的消息路由至 RabbitMQ 死信队列（DLX）并触发监控告警，保证任何火警或故障工单零丢失。'
        ],
        callout: {
          title: '生产上线自检提示',
          text: 'Linux 宿主机务必调高 /etc/security/limits.conf 中的 nofile 上限（例如 1048576），并在 Netty 客户端重连逻辑中引入随机退避抖动（Jitter），避免雪崩重连。'
        }
      }
    ]
  },
  {
    id: 'mysql-cursor-paging',
    group: '后端架构',
    tag: '数据库调优',
    date: '2026-11-28',
    readTime: '5 min',
    coverImage: '/blog/mysql-cursor-cover.png',
    title: '千万级设备告警表慢查询治理：联合索引设计与深分页游标改写（3s → 40ms）',
    excerpt:
      '从 EXPLAIN 执行计划入手，记录如何通过覆盖索引、最左前缀重排与 Keyset 游标分页消除深分页回表风暴。',
    tags: ['MySQL 8', '索引优化', 'SQL 调优'],
    tldr: [
      '传统 LIMIT 800000, 20 需要先回表 800,020 次再丢弃前 80 万行，随着页码变深耗时呈线性恶化。',
      '通过最左前缀重排为 (tenant_id, alarm_status, created_at DESC, id DESC)，消除额外 filesort。',
      '采用 Keyset 游标分页 (created_at, id) < (?, ?)，使第 1 页和第 10,000 页查询恒定在 40ms 左右。'
    ],
    sections: [
      {
        heading: '1. 问题定位：为什么越往后翻页接口越慢？',
        paragraphs: [
          '设备历史告警流水表积累到 1,500 万行后，运维后台查询第 400 页时接口耗时飙升至 3.2 秒，高峰期甚至拖垮连接池。通过 EXPLAIN FORMAT=TREE 检查，虽然查询命中了时间二级索引，但执行引擎必须把前 8,000 多条记录全部回表取出聚簇索引数据后再丢弃。'
        ],
        figure: {
          src: '/blog/mysql-cursor-diagram.png',
          alt: 'MySQL OFFSET 深分页与 Keyset 游标分页对比图',
          caption: '图 1：1,500 万行实测对比——传统 OFFSET 全回表丢弃 vs B+Tree 游标直接定位'
        }
      },
      {
        heading: '2. 联合索引排序设计与游标分页改写',
        paragraphs: [
          '优化核心分两步：首先按照“等值条件最左 + 排序列有序”重排联合索引；其次在移动端“加载更多”与后台流式列表上彻底抛弃 OFFSET，改传上一页最后一条记录的 (created_at, id)。'
        ],
        bullets: [
          '等值筛选字段放最前：建立联合索引 INDEX idx_tenant_status_time (tenant_id, alarm_status, created_at DESC, id DESC)。',
          '连续翻页使用行值比较（Row Constructor）：MySQL 8 原生支持 (created_at, id) < (?, ?) 直接利用索引范围扫描。',
          '确实需要任意跳页的报表导出，则改用“子查询先取覆盖索引主键 ID + 外层 JOIN 回表”的延迟关联方案。'
        ],
        code: `SELECT id, device_code, alarm_type, created_at
FROM iot_alarm_log
WHERE tenant_id = ?
  AND alarm_status = 1
  AND (created_at, id) < (?, ?)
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
    coverImage: '/blog/opengauss-cover.png',
    title: '银行网点平台信创全栈改造：openEuler + openGauss 适配与迁移核验清单',
    excerpt:
      '总结从 MySQL 迁往国产 openGauss 过程中的 SQL 方言差异、自增序列重置、JDBC 参数与全量一致性核验方案。',
    tags: ['openGauss', 'openEuler', '信创', 'MyBatis'],
    tldr: [
      '即使 openGauss 开启 B 兼容模式，依然需要排查反引号、IFNULL、DATE_FORMAT 及 ON DUPLICATE KEY UPDATE。',
      '历史表整库迁移后务必对所有自增主键执行 setval() 序列对齐，否则上线第一条新增记录就会报主键冲突。',
      '上线前必须通过“表行数 COUNT + 金额/数值 SUM + 抽样 Hash”三层自动化对账脚本。'
    ],
    sections: [
      {
        heading: '1. 最容易忽略的 SQL 方言兼容性暗坑',
        paragraphs: [
          '在某银行网点运维管理平台国产化迁移期间，底层数据库由 MySQL 5.7 切换至 openEuler + openGauss。即便配置了 B 库兼容模式，MyBatis Mapper 中多年积累的写法依然在压测时暴露了不少隐晦报错或空值逻辑差异。'
        ],
        bullets: [
          '彻底去除反引号 `，统一表名与列名小写规范，防止驱动返回大写列名导致 Map 映射失效。',
          '分页语句从 LIMIT offset, size 统一重写为标准 LIMIT size OFFSET offset，并替换 DATE_FORMAT / GROUP_CONCAT。',
          '梳理所有 INSERT IGNORE 与 ON DUPLICATE KEY UPDATE 语句，改写为标准 upsert 或先查后插事务幂等。'
        ],
        figure: {
          src: '/blog/opengauss-diagram.png',
          alt: 'MySQL 到 openGauss 迁移与三层核验流程图',
          caption: '图 1：SQL 静态扫描、Sequence 序列校准与三层数据一致性核验闭环'
        }
      },
      {
        heading: '2. 主键序列校准与三层核验脚本',
        paragraphs: [
          '全量历史数据导入 openGauss 后，底层关联的 Serial Sequence 当前值往往停留在 1，业务一插新数据立刻抛出 duplicate key 异常。迁移完成后必须批量执行动态序列重置 SQL，并跑通行数、金额聚合及抽样 MD5 校验才允许切流。'
        ],
        code: `-- 迁移后自动校准业务表主键 Sequence 起点
SELECT setval('sys_work_order_id_seq', COALESCE((SELECT MAX(id) FROM sys_work_order), 1));`
      }
    ]
  },
  {
    id: 'vue3-threejs-shader',
    group: '前端与3D',
    tag: 'Web 3D 交互',
    date: '2026-12-07',
    readTime: '6 min',
    coverImage: '/blog/threejs-shader-cover.png',
    title: 'Vue 3 + Three.js GLSL 着色器实战：打造深浅双主题流体金属交互官网',
    excerpt:
      '分享 zhuangweiping.cn 首页背后的 WebGL 技术细节：Simplex 噪声位移、棚拍反射贴图近似与 View Transition 转场。',
    tags: ['Vue 3', 'Three.js', 'GLSL', 'Vite'],
    tldr: [
      '片元着色器中直接用反射向量 R 近似棚拍柔光灯箱与地平线反光带，彻底免去数 MB 的 HDR 环境贴图加载。',
      '通过 uThemeMix Uniform 每帧阻尼插值，使 3D 球体在深色黑曜石与浅色珍珠铬之间丝滑过渡。',
      '监听 document.visibilityState 在切后台时自动停帧，兼顾笔记本电量与散热。'
    ],
    sections: [
      {
        heading: '1. 不依赖重型 HDR 贴图的程序化金属反光',
        paragraphs: [
          '很多带有 3D 展示的品牌官网首屏加载很慢，往往是因为打包了一张 4MB~12MB 的 HDR 环境贴图。在这个个人官网中，我在 GLSL 片元着色器里直接根据视线反射向量 R 数学模拟了天幕柔光箱与菲涅尔 R/G/B 色散偏移，仅凭几十行着色器代码就做出了高反射液态金属质感，整站首屏 JS 体积轻量极速。'
        ],
        figure: {
          src: '/blog/threejs-shader-diagram.png',
          alt: 'Three.js GLSL 流体着色器渲染管线图',
          caption: '图 1：顶点噪声位移 → 程序化棚拍反射近似 → uThemeMix 双主题平滑插值管线'
        }
      },
      {
        heading: '2. 深浅模式平滑插值与 View Transitions 动效',
        bullets: [
          '在 Vertex Shader 叠加 3D Simplex 噪声随时间微幅涌动，并结合鼠标光标平滑跟随隆起。',
          '切换主题时触发浏览器原生的 document.startViewTransition，以按钮坐标为圆心做半径扩散动画。',
          '内置 WebGL 降级兜底方案：若老旧设备不支持 WebGL，优雅切换为 CSS 径向光晕而不会抛出脚本错误。'
        ],
        code: `// 片元着色器按 uThemeMix 平滑混合黑曜石(0.0)与珍珠铬(1.0)
vec3 obsidian = studioReflection * vec3(0.75, 0.85, 1.0) + fresnel * rimAccent;
vec3 pearl    = mix(vec3(0.92, 0.94, 0.98), studioReflection, 0.45);
vec3 finalColor = mix(obsidian, pearl, uThemeMix);`
      }
    ]
  },
  {
    id: 'uniapp-miniprogram-fullstack',
    group: '移动端与小程序',
    tag: '小程序全栈',
    date: '2026-11-20',
    readTime: '5 min',
    coverImage: '/blog/miniprogram-cover.png',
    title: '企业巡检与预约小程序全栈落地：uni-app + Vue 管理后台 + Spring Boot 闭环',
    excerpt:
      '站在接单与交付视角，拆解一个商用级企业小程序从登录鉴权、扫码核验、微信订阅消息到审核上架的完整工程结构。',
    tags: ['uni-app', '微信小程序', 'Spring Boot', 'Vue 3'],
    tldr: [
      '企业商单 90% 的后期返工源于权限边界不清与工单状态流转缺失，先锁死状态机再写页面。',
      '现场巡检拍照务必走客户端 OSS 直传（STS 临时凭证），避免大图传输打满业务应用服务器带宽。',
      '结合微信订阅消息模板 + Vue 3 后台数据看板，形成“扫码打卡 → 工单审核 → 通知触达”完整闭环。'
    ],
    sections: [
      {
        heading: '1. 甲方最看重的不是炫技，而是业务闭环',
        paragraphs: [
          '中小企业的设备巡检、门店预约或轻量售后小程序，核心诉求是用得稳、后期好接手。标准交付架构通常由三部分组成：微信小程序端（uni-app 一套代码可同步编译 H5/App）、PC 运营后台（Vue 3 + Element Plus）以及 Spring Boot 统一 REST API 层。'
        ],
        figure: {
          src: '/showcase/miniprogram-showcase.png',
          alt: '现场扫码巡检与门店预约微信小程序双屏展示图',
          caption: '图 1：脱敏小程序交互样板——现场设备扫码核验工单与门店时段预约微信支付闭环'
        }
      },
      {
        heading: '2. 商用级高频必装模块清单',
        bullets: [
          '微信 wx.login code 换取 OpenID + JWT 无感刷新拦截器 + 手机号动态加密解密。',
          '现场二维码核验 + 前端图片压缩后直传阿里云/腾讯云 OSS，服务器只存签名 URL。',
          '严格工单状态机校验（待接单 → 处理中 → 待复核 → 已完结），每次流转自动下发微信订阅消息提醒。'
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
    coverImage: '/blog/llm-sse-cover.png',
    title: '政企系统大模型流式接入实战：SSE 断线恢复、取消抢占与前端防抖渲染',
    excerpt:
      '在日常巡检系统中落地 AI 智能分析与流式问答时，如何解决 Nginx 缓冲卡顿、长输出中断与前端高频重排问题。',
    tags: ['SSE', 'LLM', 'Spring Boot', 'Nginx'],
    tldr: [
      'Nginx 默认开启 proxy_buffering，会攒满缓冲才吐数据，必须显式关闭并透传 X-Accel-Buffering: no。',
      '后端 SseEmitter 必须绑定上游大模型 HTTP 连接的取消句柄，用户离开页面立刻释放模型算力配额。',
      '前端用 requestAnimationFrame 合并高频 token 切片渲染 Markdown，避免打字机效果把页面拖卡。'
    ],
    sections: [
      {
        heading: '1. 为什么本地调试好好的 SSE，一上线就卡成整段输出？',
        paragraphs: [
          '这是政企系统落地大模型流式接口时命中率最高的上线问题：本地直连 Spring Boot 时打字机输出丝般顺滑，放到线上 Nginx 反向代理后页面先空白等待七八秒，随后整篇回答一次性蹦出来。根因在于 Nginx 默认开启了 proxy_buffering 攒包机制。'
        ],
        figure: {
          src: '/blog/llm-sse-diagram.png',
          alt: '大模型 SSE 流式响应全链路防卡顿架构图',
          caption: '图 1：LLM 上游流 → Spring SseEmitter 抢占取消 → Nginx 关缓冲透传 → 前端 rAF 合批渲染'
        },
        code: `location /api/ai/stream {
    proxy_pass http://backend;
    proxy_http_version 1.1;
    proxy_set_header Connection '';
    proxy_buffering off;
    proxy_cache off;
    chunked_transfer_encoding on;
    proxy_read_timeout 120s;
}`
      },
      {
        heading: '2. 后端抢占释放与前端帧级合批渲染',
        paragraphs: [
          '服务端在创建 SseEmitter 时同时监听 onCompletion 与 onTimeout 回调，及时中断下游 OkHttp/WebClient 流连接；前端则把 10ms 内连续到达的多个 delta token 先写入缓冲队列，随浏览器 requestAnimationFrame（约 16ms）合批提交给响应式状态与 Markdown 渲染器。'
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
    coverImage: '/blog/edge-deploy-cover.png',
    title: '中小项目低成本高可用部署实战：Docker + Nginx + Cloudflare Workers 边缘托管',
    excerpt:
      '如何根据项目阶段选择最省钱又稳定的部署方案：纯静态官网用零成本边缘托管，动态业务用容器化单机/轻量集群。',
    tags: ['Docker', 'Nginx', 'Cloudflare', '运维'],
    tldr: [
      '企业官网、品牌独立站与文档门户直接走 Cloudflare Workers Assets 静态边缘托管，省去服务器运维与带宽费。',
      '动态小程序/SaaS 后端用 2C4G 轻量主机 + Docker Compose 统一编排 Spring Boot、MySQL 8 与 Redis。',
      '通过宿主卷挂载 + 凌晨定时全量冷备脚本，小成本一样保障业务数据安全可回滚。'
    ],
    sections: [
      {
        heading: '1. 动静分离架构的极简性价比法则',
        paragraphs: [
          '并不是所有网站都需要一上来就租用高配云主机或搭建繁重的 Kubernetes 集群。对于个人主站、跨境品牌展示官网与静态演示站点，利用现代 Vite 打包后直接托管在全球 Anycast 边缘节点上，免去操作系统安全补丁、Nginx 维护与证书续签烦恼。'
        ],
        figure: {
          src: '/blog/edge-deploy-diagram.png',
          alt: '静态边缘托管与 Docker 动态后端混合部署架构图',
          caption: '图 1：静态官网（Cloudflare Workers 零运维）+ 动态业务（2C4G Docker Compose + 定时冷备）'
        }
      },
      {
        heading: '2. 业务后端生产保命配置',
        bullets: [
          'MySQL 8 数据目录与 Redis AOF 日志全部映射至独立数据卷，禁止写入容器临时层。',
          '配置每日凌晨 03:00 的 mysqldump 压缩归档脚本并同步异地对象存储，保留最近 14 天快照。',
          '为 Spring Boot 配置 Actuator 健康检查与 JVM -XX:+UseG1GC -Xmx1024m 内存上限，杜绝单机 OOM 连带拖死数据库。'
        ]
      }
    ]
  },
  {
    id: 'ai-mock-interviewer',
    group: 'AI 与运维',
    tag: 'macOS · AI 语音面试',
    date: '2026-12-11',
    readTime: '7 min',
    coverImage: '/showcase/app-ai-interviewer.png',
    title: 'macOS 原生 AI 模拟面试官实战：SwiftUI + AVAudioEngine 语音转写 + DeepSeek 简历深挖',
    excerpt:
      '从读取本地 Markdown 简历、DeepSeek 分层出题去重，到 AVAudioEngine 实时录音转写与 A4 PDF 复盘报告导出，拆解一款 macOS 原生 AI 面试教练的完整落地。',
    tags: ['SwiftUI', 'AVAudioEngine', 'Speech', 'DeepSeek', 'PDFKit'],
    tldr: [
      '把本地简历正文与历史已问题目一并喂给 DeepSeek，支持轻松热身 / 标准社招 / 深度压力面 3 档难度与侧重项目/八股文比例控制，告别泛泛而谈。',
      '通过 AudioTapBridge 挂载 AVAudioEngine 输入节点，在一次音频流回调里同时完成本地录音落盘、RMS 声波电平计算与 SFSpeechRecognizer 实时中文转写。',
      '回答完毕立即生成结构化 JSON 多维点评与参考答案，并利用 AppKit NSPrintOperation 将整场问答与复盘排版输出为可打印归档的 A4 PDF 报告。'
    ],
    sections: [
      {
        heading: '1. 简历驱动的动态出题与历史去重策略',
        paragraphs: [
          '市面上的通用 AI 聊天框很容易问出“请介绍一下 HashMap”这类脱离个人经历的模板题，练几轮就会大量重复。我在 MockInterviewer 中把本地简历（Markdown）直接作为上下文输入，并按候选人选择的岗位预设（Java 后端 / Web 全栈 / 物联网后端架构）、难度档位与侧重比例动态拼装出题提示词。',
          '同时，本地 SessionStore 会持久化历史练习过的题干；开启「避开历史已考题」后，DeepSeek 出题阶段会主动绕开已练题目，聚焦简历中尚未被深挖的并发边界、故障排查与架构权衡细节。'
        ],
        figure: {
          src: '/showcase/app-ai-interviewer-setup.png',
          alt: 'AI 模拟面试官 macOS 原生简历导入与难度侧重配置界面',
          caption: '图 1：AI 模拟面试官参数配置页 —— 支持简历读取、历史题目去重与难度/侧重比例调节'
        },
        bullets: [
          '3 档难度梯度：轻松热身（概念引导）→ 标准社招（项目落地与调优）→ 深度压力面（并发边界与极端故障兜底）。',
          '3 种考察配比：「侧重项目」（80%~90% 深挖简历项目）、「均衡考察」（项目与八股各半）、「侧重八股文」（JVM/MySQL/Redis/Spring 底层原理）。',
          '严格要求模型只返回合法 JSON 对象，解析层兼容代码块包裹与尾部截断兜底，确保题目列表与追问流程稳定可控。'
        ]
      },
      {
        heading: '2. AVAudioEngine 单流复用：录音、波形与中文实时转写',
        paragraphs: [
          '真人面试必须张口表达，而不是打字。为了让 macOS 端既能播放系统中文语音提问（AVSpeechSynthesizer），又能同时录音留档、驱动 UI 声波条动画并实时把回答转成文字，我使用 AVAudioEngine 的 installTap 把麦克风 PCM 缓冲流交给桥接层 AudioTapBridge 统一分发。'
        ],
        code: `func handle(buffer: AVAudioPCMBuffer) {
    if let file = audioFile {
        try? file.write(from: buffer)          // 1. 原始音频同步落盘回放
    }
    recognitionRequest?.append(buffer)         // 2. 送入 SFSpeechRecognizer(zh-CN)

    guard let channelData = buffer.floatChannelData?[0] else { return }
    let frameLength = Int(buffer.frameLength)
    var sum: Float = 0
    for i in 0..<frameLength { sum += channelData[i] * channelData[i] }
    let rms = sqrt(sum / Float(max(frameLength, 1)))
    onLevel?(min(max(rms * 8.0, 0.04), 1.0))   // 3. 实时计算 RMS 驱动 32 柱声波动画
}`,
        bullets: [
          '通过 @MainActor 隔离 UI 状态更新，音频采集线程仅做缓冲写入与 RMS 计算，保证录音丝滑无掉帧。',
          '支持「答完立即点评」与「整场结束后统一复盘」两种模式，兼顾节奏感与真实模拟压迫感。'
        ]
      },
      {
        heading: '3. 多维评分点评与原生 A4 PDF 复盘报告导出',
        paragraphs: [
          '每道题回答后（支持 deepseek-chat 与 deepseek-reasoner 模型切换），系统会从准确度、技术深度等维度给出量化打分、逐条点评与高分参考话术；整场结束后还能一键把问答记录、总评与高频错题导出为排版整洁的 A4 PDF 文档。',
          'PDF 渲染层直接利用 AppKit 的 NSTextView + NSPrintOperation（saveJob）将 NSAttributedString 输出到目标 PDF URL，无需引入任何笨重的第三方浏览器内核或跨平台依赖，打包后体积轻巧且文字可复制搜索。'
        ],
        callout: {
          title: '在线网页版与客户端下载（均需自配 API Key 与简历）',
          text: '现已提供纯前端零存储网页版：https://zhuangweiping.cn/interview/（无需安装，API Key 与简历仅存当前页面内存、直连 api.deepseek.com、绝不上传或保存）；也可下载 macOS 原生客户端：https://zhuangweiping.cn/files/MockInterviewer-macOS.zip（macOS 14.0+，公开包不含密钥与简历，首次打开请填入自备 DeepSeek Key 并导入本地简历，如遇未签名提示请在「系统设置 → 隐私与安全性」点击「仍要打开」）。'
        }
      }
    ]
  }
]
