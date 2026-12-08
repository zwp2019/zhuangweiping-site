# zhuangweiping.cn · ZWP Studio 全栈技术博客与接单官网

基于 **Vite 7 + Vue 3 + Three.js** 构建的个人全栈接单门户与图文技术博客（深浅双主题），配套独立子域名跨境电商定制示范站 **SOLAERA**（[demo-site](./demo-site)）。

- 主站线上域名：`https://zhuangweiping.cn`（Cloudflare Workers 预览：`https://zhuangweiping-site.zhuangweiping.workers.dev`）
- 跨境电商示例站：`https://demo.zhuangweiping.cn`（Cloudflare Workers 预览：`https://zhuangweiping-demo.zhuangweiping.workers.dev`）

## 目录结构

```text
个人网站/
├── .github/workflows/deploy-ecs.yml  # GitHub Actions 推送自动构建并部署到宝塔服务器
├── cloudflare.config.ts              # 主站 Cloudflare Workers 配置 (zhuangweiping.cn)
├── public/
│   ├── wechat-qr.png                 # 纯净版微信二维码
│   ├── blog/                         # 8 篇博文封面大图与架构图
│   └── showcase/                     # 官网 / 小程序 / 微缸 / 电弧对决 / 影柴·刃零 showcase 图集
├── src/
│   ├── data/
│   │   ├── siteContent.js            # 接单服务、案例图集、实验项目与联系配置
│   │   └── articles.js               # 8 篇图文全栈技术博文（Java/MySQL/信创/Three.js/SwiftUI/AI SSE）
│   └── components/                   # 3D Hero、交互微商城预览、博客图文全文页、实验室、微信联系
└── demo-site/                        # 独立 SOLAERA 跨境出海品牌独立站演示（demo.zhuangweiping.cn）
```

## 本地开发

需要 Node.js 22+：

```bash
# 运行主站
npm install
npm run dev

# 运行跨境电商示例站
cd demo-site
npm install
npm run dev
```

## GitHub Actions 自动部署到阿里云宝塔

每次推送代码到 `main` 分支，[deploy-ecs.yml](./.github/workflows/deploy-ecs.yml) 会自动在云端使用 Node 22 打包主站和示例站，并通过 `SSH + rsync` 增量同步到服务器目录。

在 GitHub 仓库 `Settings -> Secrets and variables -> Actions` 中配置以下 Repository Secrets：

| Secret 名称 | 必填 | 示例值 / 说明 |
| --- | --- | --- |
| `ECS_HOST` | 是 | 服务器公网 IP（例如 `121.40.18.112`） |
| `ECS_SSH_KEY` | 是 | 用于登录服务器的 SSH 私钥全文（包含 `BEGIN ... KEY` 与 `END ... KEY`） |
| `ECS_USER` | 否 | SSH 用户名，默认 `root` |
| `ECS_PORT` | 否 | SSH 端口，默认 `22` |
| `ECS_SITE_DIR` | 否 | 主站宝塔根目录，默认 `/www/website` |
| `ECS_DEMO_DIR` | 否 | 示例站宝塔根目录（如 `/www/wwwroot/demo`，不填则跳过同步示例站） |

## 部署到 Cloudflare

```bash
# 部署主站
cf deploy

# 部署跨境电商示例站
cd demo-site && cf deploy
```
