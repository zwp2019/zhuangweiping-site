<template>
  <footer class="site-footer">
    <div class="container footer-inner">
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
  padding: 28px 0 84px;
  border-top: 1px solid var(--border);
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
