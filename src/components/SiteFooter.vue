<template>
  <footer class="site-footer">
    <div v-if="footer.mottos && footer.mottos.length" class="container footer-mottos">
      <div
        v-for="(item, idx) in footer.mottos"
        :key="item.author"
        class="motto-item"
        :class="{ 'with-divider': idx > 0 }"
      >
        <blockquote class="motto-quote" :class="`lang-${item.lang || 'en'}`">
          {{ item.lang === 'zh' ? `「${item.quote}」` : `“${item.quote}”` }}
        </blockquote>
        <cite class="motto-author hud-mono">— {{ item.author }}</cite>
      </div>
    </div>

    <div
      class="container footer-inner"
      :class="{ 'has-motto': footer.mottos && footer.mottos.length }"
    >
      <div class="footer-left">
        <span class="footer-brand">{{ footer.brand }}</span>
        <span class="footer-copy">{{ footer.copyright }}</span>
      </div>

      <div class="footer-legal">
        <a :href="footer.icpUrl" target="_blank" rel="noopener noreferrer">
          {{ footer.icpNumber }}
        </a>
        <span class="sep">·</span>
        <a
          v-if="footer.githubUrl"
          :href="footer.githubUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ footer.policeNumber }} ↗
        </a>
        <span v-else>{{ footer.policeNumber }}</span>
        <template v-if="footer.giteeUrl">
          <span class="sep">·</span>
          <a :href="footer.giteeUrl" target="_blank" rel="noopener noreferrer">
            {{ footer.giteeLabel || 'Gitee' }} ↗
          </a>
        </template>
        <template v-if="footer.bilibiliUrl">
          <span class="sep">·</span>
          <a :href="footer.bilibiliUrl" target="_blank" rel="noopener noreferrer">
            {{ footer.bilibiliLabel || '哔哩哔哩' }} ↗
          </a>
        </template>
      </div>
    </div>
  </footer>
</template>

<script setup>
defineProps({
  footer: {
    type: Object,
    required: true
  }
})
</script>

<style scoped>
.site-footer {
  position: relative;
  z-index: 2;
  padding: 54px 0 84px;
  border-top: 1px solid var(--border);
}

.footer-mottos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: center;
  padding-bottom: 44px;
}

.motto-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
  padding: 8px 28px;
}

.motto-item.with-divider {
  border-left: 1px solid var(--border);
}

.motto-quote {
  margin: 0;
  font-family: Georgia, "Times New Roman", "Songti SC", "STSong", "Noto Serif SC", serif;
  font-size: clamp(20px, 2.4vw, 28px);
  font-weight: 400;
  line-height: 1.35;
  background: var(--title-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.motto-quote.lang-en {
  font-style: italic;
  letter-spacing: 0.015em;
}

.motto-quote.lang-zh {
  font-style: normal;
  letter-spacing: 0.12em;
}

.motto-author {
  font-style: normal;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.22em;
  color: var(--text-muted);
}

.footer-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  font-size: 12.5px;
  color: var(--text-muted);
}

.footer-inner.has-motto {
  padding-top: 24px;
  border-top: 1px solid var(--border);
}

.footer-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.footer-brand {
  font-weight: 600;
  color: var(--text-primary);
}

.footer-legal {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.footer-legal a:hover {
  color: var(--text-primary);
}

@media (max-width: 720px) {
  .footer-mottos {
    grid-template-columns: 1fr;
    gap: 20px;
    padding-bottom: 36px;
  }
  .motto-item {
    padding: 6px 12px;
  }
  .motto-item.with-divider {
    border-left: none;
    border-top: 1px solid var(--border);
    padding-top: 24px;
  }
}
</style>
