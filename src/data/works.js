export const workCategories = [
  { id: 'all', label: '全部作品' },
  { id: 'desktop', label: '桌面软件' },
  { id: 'open-source', label: '开源项目' },
  { id: 'ios', label: 'iOS 与互动' },
  { id: 'ai-web', label: 'AI 与 Web' }
]

export const worksList = [
  {
    id: 'ai-mock-interviewer',
    featured: 'hero',
    categories: ['ai-web', 'desktop'],
    platforms: ['Web', 'macOS', 'Windows'],
    isOpenSource: false,
    status: '网页版免费用 · macOS / Win 双端',
    license: '免费使用 · 零存储隐私',
    year: '2026',
    version: 'Web + macOS 14+ + Win 10/11',
    accentColor: '#38bdf8',
    accentGlow: 'rgba(56, 189, 248, 0.28)',
    title: 'AI 模拟面试官 MockInterviewer',
    tagline: '零存储直连 DeepSeek 的语音模拟面试与复盘工具',
    summary:
      '支持浏览器免安装在线体验、macOS 原生客户端与 Windows 安装版/便携版（.exe）下载。直连你自己的 DeepSeek API Key，支持本地 PDF / Markdown / TXT 简历解析、岗位 JD 交叉压测与缺口分析、沉浸模式、语音提问与实时转写、多维点评及复盘报告导出；桌面版额外支持本地持久化历史题库去重与录音回放。',
    motivation: [
      '备战技术面试时，纯文字刷题往往很难还原真实开口表达的节奏与临场追问；而市面上不少 AI 面试工具需要强制注册、上传简历到第三方服务器，既繁琐又有隐私顾虑。',
      '因此我设计了这套三端方案：网页版坚持「零存储直连」原则，打开即可使用且刷新即清空；macOS（SwiftUI）与 Windows（Tauri v2）桌面端进一步提供本地持久化、历史题库去重与录音回放，满足高频离线练习需求。'
    ],
    highlights: [
      '网页版零存储直连：API Key、简历正文与对话记录仅留在当前页面内存，绝不经过 zhuangweiping.cn 服务器；支持本地 PDF / Markdown / TXT 简历纯前端解析导入',
      '支持目标岗位 JD 交叉压测与能力缺口（Gap）分析，3 档难度与 3 种出题侧重配比自由切换',
      '全端支持默认沉浸模式与语音朗读/实时转写：macOS 端采用 AVAudioEngine，Windows 端采用 WinRT 中文语音识别 + 本地录音回放',
      '面试结束自动生成多维评分点评与 JD 匹配度清单，支持一键导出 Markdown 复盘与 A4 PDF 打印报告'
    ],
    architecture: [
      'Web 端采用 Vue 3 + 原生 Fetch 直连 OpenAI / DeepSeek 兼容接口，完全不写入 LocalStorage / Cookie。',
      'macOS 原生端基于 SwiftUI + AVAudioEngine 打造；Windows 桌面端基于 Tauri v2（Rust + Edge WebView2）打造，调用 WinRT 连续中文语音识别并在本地 AppData 持久化会话与录音。',
      '提示词工程针对技术面试官场景做结构化约束，确保提问衔接自然、历史去重生效且最终评估报告具备可执行改进建议。'
    ],
    stack: ['Vue 3', 'SwiftUI', 'Tauri v2', 'AVAudioEngine', 'WinRT Speech', 'DeepSeek'],
    previewImage: '/showcase/app-ai-interviewer.png',
    gallery: [
      {
        src: '/showcase/app-ai-interviewer.png',
        label: '实时语音面试界面',
        alt: 'AI 模拟面试官实时语音面试与波形反馈界面'
      },
      {
        src: '/showcase/app-ai-interviewer-setup.png',
        label: '简历与出题配置页',
        alt: 'AI 模拟面试官简历导入与面试参数配置页面'
      }
    ],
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
        label: '下载 Windows 安装版 (.exe) ↓',
        href: '/files/MockInterviewer-Windows-Setup.exe',
        download: 'MockInterviewer-Windows-Setup.exe'
      },
      {
        label: '下载 Windows 便携版 (.exe) ↓',
        href: '/files/MockInterviewer-Windows-Portable.exe',
        download: 'MockInterviewer-Windows-Portable.exe'
      },
      {
        label: '阅读实战笔记 →',
        href: '/blog/ai-mock-interviewer/',
        internal: true
      }
    ],
    relatedArticleId: 'ai-mock-interviewer'
  },
  {
    id: 'fire-digital-twin',
    featured: 'secondary',
    categories: ['ai-web'],
    platforms: ['Web', 'WebGL2 3D'],
    isOpenSource: false,
    status: '在线 3D 交互体验 · WebGL2 PBR',
    license: '纯前端 3D 数字孪生仿真',
    year: '2026',
    version: 'WebGL2 · glTF 2.0 · Cycles',
    accentColor: '#06b6d4',
    accentGlow: 'rgba(6, 182, 212, 0.30)',
    title: '某高速服务区 · 智慧消防数字孪生',
    tagline: '零框架依赖原生 WebGL2 PBR 渲染引擎打造的高速服务区 3D 消防管控与应急联动仿真平台',
    summary:
      '以某高速公路大型综合服务区（东区与西区）为原型打造的 Web 端智慧消防数字孪生平台。基于自研零框架依赖的原生 WebGL2 + GLSL ES 3.0 PBR 渲染引擎，集成 Blender 全景建模与 Cycles 同机位渲染对比、消防水系统/水泵房剖视仿真、用户信息传输装置（UITD）心跳协议模拟、四大核心消防设备 3D 爆炸拆解视图以及多场景火警应急联动演练。',
    motivation: [
      '在过往智慧消防物联网平台开发中，二维列表与平面图纸往往难以让值班人员直观判断告警点位所处楼层、管网走向以及周边灭火设施分布。',
      '我希望摆脱重型 3D 引擎黑盒，直接基于原生 WebGL2 手写 glTF 2.0 解析器与 PBR 渲染管线，把高速服务区建筑空间、消防控制室、水泵房、用传装置与应急联动流程融合成一个打开浏览器即可沉浸式巡检的数字孪生指挥舱。'
    ],
    highlights: [
      '东西双区全场景 3D 漫游：支持双区总览、东区、西区、主入口、中庭室内回廊巡检、水泵房剖视、X-Ray 建筑透视与消防水网图层一键切换，并支持拖拽导入任意外部 .glb 模型',
      '消防水系统与 UITD 指挥舱 HUD：实时仿真屋顶高位水箱/地下消防水池液位、消火栓与喷淋末端水压波形、水泵联动启停以及用传装置心跳查岗与通讯报文终端',
      '4 大核心设备 3D 爆炸拆解检视：支持离心消防水泵机组、用户信息传输装置（UITD）、光电感烟探测器与温感探测器的 360° 交互拆解、壳体透视与 BOM 部件高亮联动',
      '应急联动演练与 Cycles 同机位对比：内置厨房火警、大厅烟警、充电预警、管网失压 4 套联动处置剧本，并提供一键宣传巡航导览及 14 机位 Blender Cycles 渲染图对比画廊'
    ],
    architecture: [
      '前端零第三方 3D 运行时依赖，直接采用原生 WebGL2（GLSL ES 3.0）实现完整二进制 glTF 2.0（.glb）层级节点解析、实例化渲染、水面/地面实时镜面反射、粒子特效与自定义 HUD 3D 屏幕投影标注。',
      '75.6 MB 场景 GLB 模型在构建期经高压缩比 Gzip 切分为双片 <14 MB 静态分块，客户端并发拉取并通过浏览器原生 DecompressionStream 流式解压，大幅缩短公网首屏加载耗时且零画质损失。',
      '三维建筑与设备资产通过 Blender 编程式建模管线生成并同步渲染 Cycles 静帧，实现 3D 实时视图与静态离线渲染同机位像素级分屏对比。'
    ],
    stack: ['WebGL2', 'GLSL ES 3.0', 'glTF 2.0', 'Blender Cycles', 'PBR', 'Vite'],
    previewImage: '/showcase/app-fire-twin-overview.jpg',
    gallery: [
      {
        src: '/showcase/app-fire-twin-overview.jpg',
        label: '东区主楼全景',
        alt: '某高速服务区智慧消防数字孪生东区弧形主楼与暮色湖景全景渲染'
      },
      {
        src: '/showcase/app-fire-twin-site.jpg',
        label: '东西双区总览',
        alt: '某高速服务区东西双区航拍总览渲染图'
      },
      {
        src: '/showcase/app-fire-twin-hall.jpg',
        label: '主楼中庭与消防点位',
        alt: '服务区主楼室内中庭及消防烟感灭火设施布设渲染'
      },
      {
        src: '/showcase/app-fire-twin-water.jpg',
        label: '玻璃消防泵房',
        alt: '服务区消防水泵房与消防管网仿真视图'
      },
      {
        src: '/showcase/app-fire-twin-uitd.jpg',
        label: '1F 消防控制室 · UITD',
        alt: '1F 消防控制室大屏与用户信息传输装置 UITD 机柜渲染'
      }
    ],
    links: [
      {
        label: '进入 3D 数字孪生平台 ↗',
        href: '/fire-twin/'
      },
      {
        label: '阅读消防物联网接入笔记 →',
        href: '/blog/netty-10k/',
        internal: true
      }
    ],
    relatedArticleId: 'netty-10k'
  },
  {
    id: 'back-to-ahut',
    featured: 'secondary',
    categories: ['ai-web'],
    platforms: ['Web', 'WebGL2 3D'],
    isOpenSource: false,
    status: '在线 3D 校园漫游 · WebGL 2',
    license: '纯前端 3D 自由探索',
    year: '2026',
    version: 'Three.js · OSM · WebGL 2',
    accentColor: '#f59e0b',
    accentGlow: 'rgba(245, 158, 11, 0.30)',
    title: '重返安工大 · 秀山漫游',
    tagline: '基于 Three.js 与 OpenStreetMap 地理数据构建的安徽工业大学秀山校区 WebGL 2 三维自由探索世界',
    summary:
      '从午后 14:32 的秀山校区东南门题名石出发，在约 1,573 × 1,014 米的开放校园三维世界中自由步行、骑自行车或电驴，体验昼夜流转、航拍俯瞰与全图传送。保留公开地理数据中的 115 处建筑轮廓、111 个道路和步行区域要素与 28 栋标注宿舍楼，涵盖振华图书馆（含可自由步入的门厅、书架与自修室）、西田径场、慧中路、六食堂一/二楼与东区阶梯教室，支持 6 套主角造型切换、第一/第三人称视角以及晴天/小雨/雨后天气切换。从 K 区西门沿连廊走到 K1 寝室，去八食堂的肯德基看看，或到数理楼四楼的 144 座大教室上晚自习。',
    motivation: [
      '大学校园里的许多记忆都附着在具体的空间动线上：午后东南门题名石前的树荫、沿着慧中路骑车去西田径场的微风、傍晚振华图书馆湖桥上的落日，以及夜晚亮起车灯回宿舍楼下的小路。',
      '我希望用纯 Web 前端把安徽工业大学秀山校区做成一座打开浏览器就能随时回去走一走的 3D 数字校园——没有任务顺序和时间限制，既能慢悠悠散步骑车，也能一键调成日落或夜景重温校园时光。'
    ],
    highlights: [
      '真实尺度开放校园漫游：以东经 118.548°、北纬 31.676° 为原点按米级投影构建 1,573 × 1,014 米校区，还原 115 处建筑轮廓、28 栋标注宿舍楼（A–N 与 6/7/8 号楼）、校园湖面与行道树荫',
      '步行时按 Q 骑电驴，按 B 骑自行车，骑行时按 B 下车。按住 S 刹停后倒车，天黑自动开灯。手机上可以用摇杆加速和倒车。一天约 24 分钟，可随时切换晴天、小雨和雨后。',
      '从凤翔路北门旁的外卖柜出发，去 L2 楼下的家乐园，再沿楼间小路骑到 K 区。按 F 可以俯瞰 G 区和 J 区之间的河道与树带。',
      '全图传送、航拍俯瞰与多处室内探索：M 键打开校园全图点击空地或宿舍号瞬移，F 键自由升降俯瞰校园，C 键轮换 6 套主角造型、V 键切换第一/第三人称；可无缝步入振华图书馆门厅与自修室，在 K 区西门右转沿连廊到 K1 门厅，按 E 进寝室。六食堂和八食堂可沿外梯上二楼，数理楼按 E 走楼梯或按 R 直达四楼教室',
      '在地图选择「阶教内廊」，穿过教室之间的敞开通道就能到达沿街商铺。从「阶教北梯」上二楼，可以沿弧形外廊看环形广场。六处通道的位置按航拍和校友回忆估建。',
      '从八食堂北侧的肯德基出发，沿凤鸣路逛 H 区商铺，再去六食堂、九食堂和逸夫楼食街。饭点人流会增多，结伴步行的学生会给骑车的人让路。沿东区阶梯教室外侧的弧形步道，还能找到打印店、库迪咖啡和阶教 103 菜鸟驿站。部分门面和室内布局按地图及校友回忆估建。',
      '在大操场东侧的篮球场、排球场、羽毛球场和网球场看学生对练。按 F 可俯瞰球场和步道，部分场地用途按航拍估建。'
    ],
    architecture: [
      '基于 OpenStreetMap 公开地理数据经 Python 管线提取建筑轮廓、道路网与绿地水系，结合 1 米精度栅格通行图与程序化建筑立面、楼梯、题名石、球场及绿化生成完整三维秀山校区。',
      '采用 Three.js WebGL 2 渲染管线，结合 Poly Haven HDR 天空光照、自定义昼夜大气着色器、湖面实时镜像反射（Reflector）、动态路灯辉光与骨骼动画状态机驱动骑行和校园 NPC 群体。',
      '为适配边缘静态托管与公网快速访问，将原 56 MB 单文件离线版拆分为核心脚本与独立的 GLB 模型、HDR 天空和贴图，首屏并行加载必要资源，并在进入校园后后台静默预取备用主角高精度模型。'
    ],
    stack: ['Three.js', 'WebGL 2', 'GLSL', 'OpenStreetMap', 'glTF / GLB', 'esbuild'],
    previewImage: '/showcase/app-ahut-gate.jpg',
    gallery: [
      {
        src: '/showcase/app-ahut-gate.jpg',
        label: '东南门与题名石',
        alt: '重返安工大秀山校区东南门题名石与午后林荫道实机画面'
      },
      {
        src: '/showcase/app-ahut-library-aerial.jpg',
        label: '振华图书馆航拍',
        alt: '重返安工大振华图书馆、湖面与连廊高空俯瞰画面'
      },
      {
        src: '/showcase/app-ahut-library-dusk.jpg',
        label: '图书馆湖畔日落',
        alt: '重返安工大傍晚日落时分振华图书馆湖桥视角'
      },
      {
        src: '/showcase/app-ahut-scooter.jpg',
        label: '慧中路骑电驴',
        alt: '学生骑薄荷绿电动车经过慧中路的斑马线'
      },
      {
        src: '/showcase/app-ahut-north.jpg',
        label: '北部宿舍区',
        alt: '俯瞰秀山校区北部宿舍楼、河道和沿岸树带'
      },
      {
        src: '/showcase/app-ahut-cycling.jpg',
        label: 'K1 公寓单车骑行',
        alt: '重返安工大 K1 学生公寓林荫道骑行实机画面'
      },
      {
        src: '/showcase/app-ahut-night.jpg',
        label: '东南门夜景车灯',
        alt: '重返安工大夜晚东南门骑行自动开启车灯画面'
      },
      {
        src: '/showcase/app-ahut-kfc.jpg',
        label: '八食堂肯德基',
        alt: '八食堂北侧外梯旁的肯德基、肯悦咖啡和来往学生'
      },
      {
        src: '/showcase/app-ahut-shops.jpg',
        label: '六食堂商铺',
        alt: '六食堂门前的校园水果、徽润超市和瑞幸咖啡'
      },
      {
        src: '/showcase/app-ahut-lecture-court.jpg',
        label: '阶教环形广场',
        alt: '阶梯教室弧形外廊、教室之间的开放通道与内院花坛'
      },
      {
        src: '/showcase/app-ahut-lecture-deck.jpg',
        label: '阶教二楼外廊',
        alt: '从阶梯教室二楼沿弧形走廊望向内院'
      },
      {
        src: '/showcase/app-ahut-lecture-shops.jpg',
        label: '阶教商铺',
        alt: '东区阶梯教室弧形步道旁的靓视光学和阶教 103 菜鸟驿站'
      },
      {
        src: '/showcase/app-ahut-sports.jpg',
        label: '大操场与球场',
        alt: '俯瞰西田径场、篮球场、网球场、排球场和羽毛球场'
      },
      {
        src: '/showcase/app-ahut-map.jpg',
        label: '秀山校区交互地图',
        alt: '重返安工大秀山校区全图与 28 栋宿舍楼传送界面'
      },
      {
        src: '/showcase/app-ahut-dorm.jpg',
        label: 'K1 四人寝',
        alt: 'K1 四人寝的上床下桌、黑色爬梯和花贴玻璃门'
      },
      {
        src: '/showcase/app-ahut-balcony.jpg',
        label: 'K1 晾衣阳台',
        alt: '从 K1 阳台栏杆向外看见晾晒衣物、树冠和对楼'
      },
      {
        src: '/showcase/app-ahut-classroom.jpg',
        label: '数理楼四楼教室',
        alt: '数理楼四楼自习室的九排四连座课桌、深色门和蓝框视力表'
      },
      {
        src: '/showcase/app-ahut-library-hall.jpg',
        label: '振华图书馆室内',
        alt: '振华图书馆门厅、书架区与自修室内空间实机画面'
      },
      {
        src: '/showcase/app-ahut-canteen2f.jpg',
        label: '第六食堂二楼',
        alt: '第六食堂二楼餐厅档口与用餐区室内实机画面'
      }
    ],
    links: [
      {
        label: '进入 3D 秀山校区漫游 ↗',
        href: '/ahut-campus/'
      },
      {
        label: '交流与反馈 →',
        href: '#about',
        internal: true
      }
    ]
  },
  {
    id: 'velovpn',
    categories: ['desktop', 'open-source'],
    platforms: ['macOS', 'Windows'],
    isOpenSource: true,
    status: 'MIT 开源 · v1.2.1 双端',
    license: 'MIT',
    year: '2026',
    version: 'v1.2.1 · macOS / Win',
    accentColor: '#10b981',
    accentGlow: 'rgba(16, 185, 129, 0.28)',
    title: 'VeloVPN（自制 UniVPN 双端客户端）',
    tagline: '独立开源的 macOS & Windows 双端 SSL VPN 客户端，兼容联软 UniVPN / 华为 SVN 协议',
    summary:
      '独立的原生 SSL VPN 客户端与核心引擎（v1.2.1），兼容联软科技（Leagsoft）UniVPN / 华为 SVN 网关协议（Legacy & V1 双代际）。macOS 端采用 Swift 5.9 + SwiftUI + Network.framework 零第三方依赖构建，支持免密 LaunchDaemon 后台服务与证书指纹绑定，MIT 开源并在 GitHub 提供 macOS / Windows 双端仓库与发行包。',
    motivation: [
      '企业与校园常用的联软 UniVPN / 华为 SVN 官方客户端界面陈旧、占用高，在新版系统与多架构设备上经常出现连接不稳定或反复弹出管理员密码框的问题。',
      '因此我依据开源社区协议分析从零实现了独立的轻量客户端 VeloVPN，覆盖双代际协议自动识别、自动备用 DNS、小包补齐与安全的路由自动清理，并以 MIT 协议开源维护。'
    ],
    highlights: [
      '双代际协议自动识别：无缝兼容 V1 网关（双通道 TLS + 0x66 IPv4 转发）与 Legacy 网关（单通道 ACL / REQVIP）',
      '免密后台服务（LaunchDaemon）：仅需一次管理员授权，后续连接与断开全程静默无弹窗，并兼容旧版配置迁移',
      '自动备用 DNS 与 MTU 调优：系统 DNS 超时自动回退公共 DNS 并保留 SNI；≤40B 小包自动补齐 NOP 选项防止被网关丢弃',
      '证书 SHA-256 指纹绑定与凭据安全：本地配置 0600 权限、密码绝不写入日志，断开时自动清理所有下发路由与虚拟网卡'
    ],
    architecture: [
      '核心协议库 VeloVPNProtocol 独立封装帧编解码、TLS 流、DNS 回退与 PacketPadder 校验和补齐，附完整单元测试与本地自签名模拟网关端到端测试。',
      'macOS 原生桌面端提供深海曜石黑毛玻璃界面、中心轨道脉冲连接按钮、4 格遥测条与顶部菜单栏快捷控制。',
      '通过 GitHub Releases 持续发布带 Developer ID 公证签名的 arm64 / x86_64 安装包与 SHA256 校验文件。'
    ],
    stack: ['SwiftUI', 'Network.framework', 'TLS 1.3', 'utun', 'macOS / Windows'],
    previewImage: '/showcase/app-velovpn.png',
    gallery: [
      {
        src: '/showcase/app-velovpn.png',
        label: 'VeloVPN 轨道核心主界面',
        alt: 'VeloVPN 自制 UniVPN 双端客户端暗色毛玻璃主界面'
      }
    ],
    links: [
      {
        label: '下载 macOS (Apple Silicon) ↓',
        href: '/files/VeloVPN-1.2.1-macOS-arm64.dmg',
        download: 'VeloVPN-1.2.1-macOS-arm64.dmg'
      },
      {
        label: '下载 macOS (Intel) ↓',
        href: '/files/VeloVPN-1.2.1-macOS-x86_64.dmg',
        download: 'VeloVPN-1.2.1-macOS-x86_64.dmg'
      },
      {
        label: 'GitHub 仓库 ↗',
        href: 'https://github.com/zwp2019/VeloVPN'
      }
    ]
  },
  {
    id: 'clipboard-manager-mac',
    featured: 'secondary',
    categories: ['desktop'],
    platforms: ['macOS'],
    isOpenSource: false,
    status: 'App Store 审核中 · 限时免费',
    license: '100% 离线本地存储',
    year: '2026',
    version: 'macOS 14.0+',
    accentColor: '#818cf8',
    accentGlow: 'rgba(129, 140, 248, 0.28)',
    title: 'Clipboard Board for macOS',
    tagline: '⌘⇧V 呼出的毛玻璃底部剪贴板画板与本地 OCR 检索工具',
    summary:
      '原生 macOS 14+ 剪贴板历史管理工具。常驻菜单栏，按 ⌘⇧V 在屏幕底部呼出非激活式毛玻璃卡片画板，支持文本、链接、代码、图片、文件与色值全类型记录，内置 Apple Vision 本地图片 OCR 与 SQLite 离线存储。',
    motivation: [
      '日常在编辑器、浏览器、终端与设计稿之间频繁切换时，系统剪贴板只能保留一条历史，反复切回复制非常打断心流。',
      '我希望做一款像系统原生组件一样轻盈克制的工具：按下快捷键瞬间呼出、不抢夺当前输入框焦点、截图里的文字也能直接搜出，并且所有数据 100% 留在本地磁盘。'
    ],
    highlights: [
      '非激活式 NSPanel 底部画板：⌘⇧V 极速呼出，选中后自动粘贴回原工作窗口不中断输入焦点',
      '完整覆盖文本、URL 链接、代码片段、图片、文件引用与色值预览等全类型剪贴板记录',
      '集成 Apple Vision 端侧图片文字 OCR 索引，无需联网即可毫秒级检索历史截图中的文字',
      '100% 本地 SQLite 离线存储，零云端同步、零遥测上报，App Store 审核期间开放限时免费直下'
    ],
    architecture: [
      '使用 AppKit NSPanel 管理悬浮层级与无焦点窗口行为，内部嵌入 SwiftUI 渲染高帧率毛玻璃卡片流。',
      '后台低开销监听 NSPasteboard changeCount，按内容哈希去重并异步触发 Apple Vision VNRecognizeTextRequest OCR 管线。',
      '本地 SQLite 数据库按类型与时间戳建立索引，支持关键词模糊过滤与大图缩略图分级缓存。'
    ],
    stack: ['SwiftUI', 'AppKit', 'Vision OCR', 'SQLite'],
    previewImage: '/showcase/app-clipboard-mac.png',
    gallery: [
      {
        src: '/showcase/app-clipboard-mac.png',
        label: '底部毛玻璃画板',
        alt: 'Clipboard Board for macOS 底部毛玻璃卡片剪贴板画板界面'
      }
    ],
    links: [
      {
        label: '高速下载 macOS 版 (.zip) ↓',
        href: '/files/ClipboardManager-macOS.zip',
        download: 'ClipboardManager-macOS.zip'
      },
      {
        label: '访问产品主页 ↗',
        href: 'https://clip.zhuangweiping.cn'
      }
    ]
  },
  {
    id: 'clipboard-manager-win',
    featured: 'secondary',
    categories: ['desktop', 'open-source'],
    platforms: ['Windows'],
    isOpenSource: true,
    status: 'Apache-2.0 开源 · v1.0.5',
    license: 'Apache-2.0',
    year: '2026',
    version: 'v1.0.5',
    accentColor: '#0ea5e9',
    accentGlow: 'rgba(14, 165, 233, 0.30)',
    title: 'Clipboard Manager for Windows',
    tagline: '基于 WinUI 3 与 .NET 10 的开源原生 Windows 剪贴板工具',
    summary:
      '开源原生 Windows 10/11 剪贴板历史工具。基于 WinUI 3 与 .NET 10 打造，按 Ctrl+Shift+V 极速呼出，支持 SQLite FTS5 中文全文检索、Windows 本地 OCR 搜图、收藏板与 100% 本地隐私存储。',
    motivation: [
      '在完成 macOS 剪贴板工具后，很多在 Windows 办公与开发的朋友也希望拥有同样顺手、无广告且注重隐私保护的底部卡片式剪贴板工具。',
      '我选择使用微软最新的 WinUI 3 + .NET 10 从零编写原生客户端，并以 Apache-2.0 协议完全开源，同步维护 GitHub 与 Gitee 双仓库以及国内直链安装包。'
    ],
    highlights: [
      'WinUI 3 原生 Fluent Design 质感，完整适配深色/浅色主题、高 DPI 缩放与多显示器定位',
      'SQLite FTS5 中文全文检索索引，配合分类过滤与收藏固定板，海量历史也能瞬间命中',
      '调用 Windows 本地 OCR 引擎提取截图文字并入库，离线状态下依然支持以文搜图',
      'Apache-2.0 完全开源，提供自建服务器高速安装包直链与 GitHub / Gitee 双仓同步'
    ],
    architecture: [
      '采用 .NET 10 + WinUI 3 原生桌面架构，通过 Win32 全局热键与剪贴板监听钩子实现毫秒级响应。',
      '基于 SQLite FTS5 构建本地全文索引，将图片落盘缓存与缩略图异步生成解耦，保持低内存占用。',
      '遵循严格隐私设计，所有剪贴板记录、OCR 文本与收藏板数据均保存在用户本机目录。'
    ],
    stack: ['WinUI 3', '.NET 10', 'SQLite FTS5', 'Windows OCR'],
    previewImage: '/showcase/app-clipboard-win.png',
    previewFit: 'contain',
    gallery: [
      {
        src: '/showcase/app-clipboard-win.png',
        label: 'Windows 底部卡片画板',
        alt: 'Clipboard Manager for Windows 超宽底部剪贴板历史画板界面'
      }
    ],
    links: [
      {
        label: '高速下载 v1.0.5 (.exe) ↓',
        href: 'https://zhuangweiping.cn/downloads/Setup-1.0.5.exe'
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
    id: 'aquapocket-widget',
    categories: ['ios'],
    platforms: ['iOS'],
    isOpenSource: false,
    status: '原生真机自研',
    license: '原生 SwiftUI 应用',
    year: '2026',
    version: 'iOS 17+',
    accentColor: '#2dd4bf',
    accentGlow: 'rgba(45, 212, 191, 0.26)',
    title: '微缸 AquaPocket',
    tagline: '搬到 iPhone 桌面与锁屏小组件的实时微生态鱼缸',
    summary:
      '自研原生 iOS 应用。基于 SwiftUI 与 WidgetKit 桌面小组件打造实时微生态鱼缸，支持锁屏与桌面直接喂食换水、水质状态模拟与轻量化手绘动画交互。',
    motivation: [
      '比起需要长时间沉浸的重度应用，我更喜欢能在碎片时间带来一丝松弛感的小物件——每次解锁手机时，桌面小组件里的鱼群正安静地游动。',
      '借助 iOS 17 的交互式 WidgetKit 与 Live Activity 能力，无需反复打开 App 主界面，就能直接在桌面完成喂食与换水照料。'
    ],
    highlights: [
      'WidgetKit 小 / 中 / 大三尺寸桌面小组件与灵动岛 Live Activity 实时生态状态同步',
      '内置轻量化微生态模拟引擎，包含水温、水质衰减、定时喂食与周期换水机制',
      '支持水彩 / 荧光手绘风格 DIY 装饰元素，兼顾视觉辨识度与低功耗刷新'
    ],
    architecture: [
      '通过 App Groups 在主应用与 Widget Extension 之间共享生态状态快照，确保桌面交互后毫秒级更新。',
      '利用 CoreAnimation 与时间线预测算法在 WidgetKit 刷新预算内呈现平滑自然的鱼群游动状态。'
    ],
    stack: ['SwiftUI', 'WidgetKit', 'CoreAnimation'],
    previewImage: '/showcase/app-aquapocket.png',
    gallery: [
      {
        src: '/showcase/app-aquapocket.png',
        label: '桌面微生态鱼缸',
        alt: '微缸 AquaPocket iOS 桌面小组件与主应用界面'
      }
    ],
    links: [
      {
        label: '交流与反馈 →',
        href: '#about',
        internal: true
      }
    ]
  },
  {
    id: 'boardzen',
    categories: ['ios'],
    platforms: ['iOS', 'iPadOS'],
    isOpenSource: false,
    status: 'iOS / iPadOS 原生自研',
    license: '原生 SwiftUI 应用',
    year: '2026',
    version: 'iOS 17+ · 多语种',
    accentColor: '#f59e0b',
    accentGlow: 'rgba(245, 158, 11, 0.26)',
    title: '弈境棋社 BoardZen（经典棋局汇总）',
    tagline: '纯 SwiftUI 离线经典棋类合集，收录国际象棋、中国象棋、围棋等与三级本地 AI',
    summary:
      '纯 Swift + SwiftUI 实现的离线棋类合集（iOS / iPadOS）。统一 BoardEngine 协议封装国际象棋、中国象棋、围棋、五子棋、黑白棋、国际跳棋、日本将棋等经典棋局，内置简单 / 一般 / 困难三级本地 Alpha-Beta AI 与双人同机模式，支持 5 语种本地化，零联网、零追踪隐私合规。',
    motivation: [
      '平时想在手机上下几盘棋，商店里大多是广告密集、体积臃肿且必须联网登录的单棋种应用，很难找到干净统一的离线棋类合集。',
      '所以我从零编写了纯 Swift 的 BoardEngine 核心引擎与原生 SwiftUI 界面，把多款世界经典棋类融进同一个安静克制的应用里，随时随地开局对弈。'
    ],
    highlights: [
      '多棋种一站式汇总：涵盖国际象棋、中国象棋、围棋（9/13/19 路）、五子棋、黑白棋、国际跳棋、日本将棋等经典规则',
      '三级本地 Alpha-Beta AI：支持简单 / 一般 / 困难分级对弈与提示悔棋，也支持双人同机离线切换',
      '100% 端侧本地运行：内置 PrivacyInfo.xcprivacy 隐私清单，无登录、无联网、无第三方广告与追踪 SDK',
      '完整适配 iPhone 与 iPad，支持简中 / 繁中 / 英语 / 日语 / 韩语 5 语种本地化'
    ],
    architecture: [
      '核心棋局规则与 AI 调度器抽离为独立 Swift Package（BoardEngine），所有棋种统一实现 BoardGameEngine 协议。',
      '针对国际象棋王车易位/升变、中国象棋九宫/蹩马腿/飞将、围棋打劫/提子/数子法贴目等完整边界规则编写单元测试覆盖。'
    ],
    stack: ['SwiftUI', 'BoardEngine', 'Alpha-Beta AI', '5 语种本地化'],
    previewImage: '/showcase/app-boardzen.png',
    gallery: [
      {
        src: '/showcase/app-boardzen.png',
        label: '主页与国际象棋 / 围棋',
        alt: '弈境棋社 BoardZen 首页、国际象棋与围棋实景界面'
      },
      {
        src: '/showcase/app-boardzen-more.png',
        label: '中国象棋 / 麻将 / 将棋',
        alt: '弈境棋社 BoardZen 中国象棋、麻将与日本将棋实景界面'
      }
    ],
    links: [
      {
        label: '项目支持页 ↗',
        href: 'https://github.com/zwp2019/boardzen-support'
      },
      {
        label: '交流与反馈 →',
        href: '#about',
        internal: true
      }
    ]
  },
  {
    id: 'lastchamber',
    categories: ['ios'],
    platforms: ['iOS', 'Web 试玩'],
    isOpenSource: false,
    status: '独立策略游戏',
    license: '独立原创',
    year: '2026',
    version: 'iOS + 网页试玩',
    accentColor: '#f43f5e',
    accentGlow: 'rgba(244, 63, 94, 0.28)',
    title: '电弧对决 LastChamber',
    tagline: '节奏紧凑的 6 槽高压轮盘策略博弈小游戏',
    summary:
      '原创策略博弈游戏。围绕 6 槽电弧转轮、已知弹量心算、扫描与过载 ×2 道具展开人与 AI（VEGA）的心理对抗，iOS 原生端搭配细腻触觉震动与多语种本地化，网页端可直接试玩精简版。',
    motivation: [
      '我想验证一套规则极简但决策张力极强的回合制博弈框架：不需要复杂教程，一局两分钟内就能体验概率推理、信息差与反杀的快感。',
      '除 iOS 原生版外，我还将核心规则抽离为纯前端状态机移植到本站的互动实验室，让访客点开就能直接和 VEGA AI 来一局。'
    ],
    highlights: [
      '极简 6 槽高压/空槽概率博弈：结合「扫描」透视与「过载 ×2」高风险翻盘道具',
      'iOS 原生版集成 CoreHaptics 细腻震动反馈、拟真音效与 10+ 语种本地化适配',
      '核心规则已移植至本站「互动实验室」，无需下载即可在浏览器实时对战 VEGA AI'
    ],
    architecture: [
      '将回合状态机、弹仓洗牌算法与 AI 概率决策权重彻底解耦，便于 iOS 与 Web 双端同源复用。',
      '界面层采用高精度 SVG 旋转转轮与受击震屏/闪光状态反馈，保证极小包体下仍有清晰打击感。'
    ],
    stack: ['Swift', 'CoreHaptics', 'Vue 3', 'SVG'],
    previewImage: '/showcase/app-lastchamber.png',
    gallery: [
      {
        src: '/showcase/app-lastchamber.png',
        label: 'LastChamber 主界面',
        alt: '电弧对决 LastChamber 策略轮盘博弈界面'
      },
      {
        src: '/showcase/miniprogram-game-showcase.png',
        label: '小游戏视觉展示',
        alt: '电弧对决小游戏形态互动展示图'
      }
    ],
    links: [
      {
        label: '在互动实验室试玩 →',
        href: '#playground',
        internal: true,
        playgroundTab: 'lastchamber'
      }
    ]
  },
  {
    id: 'shadowstick',
    categories: ['ios'],
    platforms: ['iOS'],
    isOpenSource: false,
    status: '独立动作游戏',
    license: '独立原创',
    year: '2026',
    version: 'iOS · SpriteKit',
    accentColor: '#fb7185',
    accentGlow: 'rgba(251, 113, 133, 0.24)',
    title: '影柴·刃零 ShadowStick',
    tagline: '水墨武侠美学与高速连招切兵器的 2D 动作实验',
    summary:
      '基于 SpriteKit 打造的独立动作游戏。融合水墨武侠剪影视觉、三兵器实时轮切连招、弹反与红蓝光慢动作处决演出，探索移动端触控动作手感边界。',
    motivation: [
      '一直以来对高帧率、强反馈的 2D 动作游戏很着迷。这个项目是我利用业余时间用 SpriteKit 打磨的一次手感实验：如何在只有触摸屏的设备上做出干脆利落的拼刀、闪避与兵器切换节奏。'
    ],
    highlights: [
      '三兵器实时轮切派生系统，不同武器拥有独立攻击前摇、击退距离与连段节奏',
      '红蓝光敌方招式预警机制，结合完美闪避子弹时间与慢动作处决特写',
      '高对比度水墨剪影与粒子残影演出，兼顾视觉风格化与真机稳定 60fps 帧率'
    ],
    architecture: [
      '基于 SpriteKit 物理碰撞掩码与有限状态机（FSM）编排角色动作、无敌帧与受击硬直。',
      '采用时间缩放（speed factor）与轻量屏幕抖动管线实现克制而爽快的打击顿帧（Hitstop）体验。'
    ],
    stack: ['Swift', 'SpriteKit', 'FSM 状态机'],
    previewImage: '/showcase/app-shadowstick.png',
    gallery: [
      {
        src: '/showcase/app-shadowstick.png',
        label: '水墨动作战斗画面',
        alt: '影柴·刃零 ShadowStick 水墨武侠 2D 动作战斗画面'
      }
    ],
    links: [
      {
        label: '交流开发细节 →',
        href: '#about',
        internal: true
      }
    ]
  },
  {
    id: 'corp-demo-site',
    categories: ['ai-web'],
    platforms: ['Web'],
    isOpenSource: false,
    status: '在线示范站',
    license: '前端交互实验',
    year: '2026',
    version: 'Vue 3 + Vite 7',
    accentColor: '#f59e0b',
    accentGlow: 'rgba(245, 158, 11, 0.26)',
    title: 'SOLAERA 品牌独立站实验',
    tagline: '暗曜声学与桌面硬件风格的多币种 DTC 前端交互样板',
    summary:
      '独立设计与部署的 DTC 品牌独立站前端实验（demo.zhuangweiping.cn）。完整实现 USD / EUR / GBP / CNY 四币种实时换算、色卡选款、42 国 DDP 包税路由展示、优惠码购物袋抽屉与深浅双主题。',
    motivation: [
      '平时写后端居多，我特意做了一个完整的消费硬件品牌独立站，用来系统打磨现代电商前端的视觉层次、响应式网格排版、状态管理与边缘部署体验。'
    ],
    highlights: [
      '支持 USD / EUR / GBP / CNY 实时汇率换算与多规格色卡切换，价格与购物袋金额同步联动',
      '内置 42 国海外仓 DDP 包税配送说明、满额免邮进度计算与优惠码购物袋抽屉',
      '深浅双主题流畅切换，配合 Cloudflare 全球边缘静态托管实现极速首屏加载'
    ],
    architecture: [
      '采用 Vue 3 Composition API 与响应式计算属性集中管理多币种汇率、规格 SKU 与购物车状态。',
      '静态资源经 Vite 7 打包后部署至 Cloudflare Workers 边缘节点，兼顾海外与国内访问稳定性。'
    ],
    stack: ['Vue 3', 'Vite 7', 'Cloudflare'],
    previewImage: '/showcase/corp-demo-hero.png',
    gallery: [
      {
        src: '/showcase/corp-demo-hero.png',
        label: 'SOLAERA 官网首屏',
        alt: 'SOLAERA 跨境品牌独立站首屏视觉预览'
      },
      {
        src: '/showcase/store/commerce-hero.png',
        label: 'Aura One 产品展台',
        alt: 'SOLAERA Aura One 声学氛围灯产品主视觉'
      }
    ],
    links: [
      {
        label: '访问在线示范站 ↗',
        href: 'https://demo.zhuangweiping.cn'
      },
      {
        label: '互动实验室预览 →',
        href: '#playground',
        internal: true,
        playgroundTab: 'solaera'
      }
    ]
  },
  {
    id: 'zhuangweiping-site',
    categories: ['ai-web', 'open-source'],
    platforms: ['Web', 'Cloudflare'],
    isOpenSource: true,
    status: '开源项目 · 持续迭代',
    license: 'Open Source',
    year: '2026',
    version: 'Vue 3 + Cloudflare',
    accentColor: '#a78bfa',
    accentGlow: 'rgba(167, 139, 250, 0.28)',
    title: 'ZWP 个人产出集站点源码',
    tagline: '极简精工双主题 SPA、静态 SEO 预渲染与边缘托管实践',
    summary:
      '你正在浏览的这个网站本身也是一个持续维护的开源项目。采用 Vue 3 + Vite 7 构建，内置深浅双主题圆形切换、独立作品与博文路由、构建期静态 HTML SEO 预渲染脚本，并托管于 Cloudflare Workers。',
    motivation: [
      '希望拥有一个完全由自己掌控、轻量干净、能持续沉淀软件产出与工程笔记的数字展厅，而不是被平台算法或模板约束。',
      '在改版为极简精工画廊风后，我去掉了多余的 3D 装饰，让加载速度更快、文字与界面截图更清晰，同时把静态 SEO 预渲染与边缘托管实践完整开源出来。'
    ],
    highlights: [
      '构建期自动为每篇技术博文与每款作品生成独立静态 HTML、专属 JSON-LD 与 sitemap.xml',
      '纯 CSS 双主题设计系统与 View Transitions 圆形切换动画，零重型 UI 框架依赖',
      '集成纯前端零存储 AI 模拟面试官（/interview/）与可试玩小游戏实验室，全站单仓可复用部署'
    ],
    architecture: [
      '使用 Vue 3 + Vite 7 + @cloudflare/vite-plugin，生产构建后由 scripts/generate-seo-pages.mjs 输出静态 SEO 页面。',
      '路由采用原生 History API 轻量管理，搭配 Cloudflare Workers `single-page-application` 托管，零后端维护成本。'
    ],
    stack: ['Vue 3', 'Vite 7', 'Cloudflare Workers', 'SEO'],
    previewImage: '/blog/threejs-shader-cover.png',
    gallery: [
      {
        src: '/blog/threejs-shader-cover.png',
        label: '双主题设计视觉',
        alt: 'ZWP 个人产出集站点双主题与前端视觉实验配图'
      }
    ],
    links: [
      {
        label: 'GitHub 仓库 ↗',
        href: 'https://github.com/zwp2019/zhuangweiping-site'
      },
      {
        label: 'Gitee 镜像 ↗',
        href: 'https://gitee.com/kyrie_zwp'
      },
      {
        label: '阅读部署笔记 →',
        href: '/blog/low-cost-edge-deploy/',
        internal: true
      }
    ],
    relatedArticleId: 'low-cost-edge-deploy'
  }
]
