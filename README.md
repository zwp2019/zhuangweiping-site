# zhuangweiping.cn · 庄卫平全栈技术博客与接单官网

基于 **Vite 7 + Vue 3 + Three.js** 构建的个人全栈接单门户与技术博客（深浅双主题），配套独立子域名企业官网示例站 **星云智联 NebulaIoT**（[demo-site](./demo-site)）。

- 主站线上域名：`https://zhuangweiping.cn`（Cloudflare Workers 预览：`https://zhuangweiping-site.zhuangweiping.workers.dev`）
- 企业官网示例站：`https://demo.zhuangweiping.cn`（Cloudflare Workers 预览：`https://zhuangweiping-demo.zhuangweiping.workers.dev`）

## 目录结构

```text
个人网站/
├── cloudflare.config.ts       # 主站 Cloudflare Workers 配置 (zhuangweiping.cn)
├── public/
│   ├── wechat-qr.png          # 微信二维码
│   └── showcase/              # 官网 / 小程序 / iOS & 安卓 App 作品展示图
├── src/
│   ├── data/
│   │   ├── siteContent.js     # 接单服务、案例图集、实验项目与联系配置
│   │   └── articles.js        # 8 篇全栈技术博文（Java/MySQL/信创/Three.js/SwiftUI/AI SSE）
│   └── components/            # 3D Hero、服务与图集切换、博客检索与阅读弹窗、实验室、微信联系
└── demo-site/                 # 独立企业官网定制示范站（demo.zhuangweiping.cn）
```

## 本地开发

需要 Node.js 22+：

```bash
# 运行主站
npm install
npm run dev

# 运行企业官网示例站
cd demo-site
npm install
npm run dev
```

## 部署到 Cloudflare

```bash
# 部署主站
cf deploy

# 部署企业官网示例站
cd demo-site && cf deploy
```
