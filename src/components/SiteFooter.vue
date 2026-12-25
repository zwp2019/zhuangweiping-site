<template>
  <footer class="site-footer">
    <div v-if="footer.motto" class="container footer-motto">
      <blockquote class="motto-quote">“{{ footer.motto }}”</blockquote>
      <cite v-if="footer.mottoAuthor" class="motto-author hud-mono">
        — {{ footer.mottoAuthor.toUpperCase() }}
      </cite>
    </div>

    <div class="container footer-inner" :class="{ 'has-motto': Boolean(footer.motto) }">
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
  padding: 52px 0 84px;
  border-top: 1px solid var(--border);
}

.footer-motto {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
  padding-bottom: 42px;
}

.motto-quote {
  margin: 0;
  font-family: Georgia, "Times New Roman", "Songti SC", "STSong", serif;
  font-style: italic;
  font-size: clamp(22px, 3vw, 32px);
  font-weight: 400;
  letter-spacing: 0.015em;
  line-height: 1.3;
  background: var(--title-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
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
</style>
