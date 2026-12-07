import { defineConfig } from "@cloudflare/config";

export default defineConfig({
  accountId: "8a6a69cb127c3674f0b67abaa8f62856",
  worker: {
    name: "zhuangweiping-site",
    compatibilityDate: "2026-12-07",
    workersDev: true,
    domains: ["zhuangweiping.cn", "www.zhuangweiping.cn"],
    assets: {
      notFoundHandling: "single-page-application",
    },
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
  },
});
