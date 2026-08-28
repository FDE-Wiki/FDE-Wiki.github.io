<script setup lang="ts">
// 留言板评论组件：giscus(GitHub Discussions)加载器。
// 设计要点:
//   - onMounted 才注入 → 仅客户端执行,不影响 SSG;页面切换时随组件卸载
//   - 暗色模式:初始跟随站点主题;切换时通过 postMessage 通知 giscus 热更新,无需重载 iframe
//   - 配置集中在此,换仓库/分类只改 GISCUS_PARAMS
import { useData } from 'vitepress';
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';

const { isDark } = useData();

const GISCUS_PARAMS = {
  'repo': 'FDE-Wiki/FDE-Wiki.github.io',
  'repoId': 'R_kgDOUEnYyA',
  'category': 'General',
  'categoryId': 'DIC_kwDOUEnYyM4DEXFf',
  'mapping': 'pathname',
  'strict': '1',
  'reactionsEnabled': '1',
  'emitMetadata': '0',
  'inputPosition': 'top',
  'lang': 'zh-CN',
  'loading': 'lazy'
};

const theme = ref<'light' | 'dark'>(isDark.value ? 'dark' : 'light');

const src = () =>
  'https://giscus.app/client.js?' +
  new URLSearchParams({ ...GISCUS_PARAMS, 'theme': theme.value }).toString();

let container: HTMLElement | null = null;

onMounted(() => {
  container = document.getElementById('giscus-container');
  if (!container || container.querySelector('script')) return;
  const s = document.createElement('script');
  s.src = src();
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.setAttribute('data-theme', theme.value);
  container.appendChild(s);
});

// 暗色切换 → 通知已挂载的 giscus iframe 热切主题(giscus 官方支持的消息协议)
watch(isDark, (dark) => {
  theme.value = dark ? 'dark' : 'light';
  const iframe = container?.querySelector<HTMLIFrameElement>('iframe.giscus-frame');
  iframe?.contentWindow?.postMessage(
    { giscus: { setConfig: { theme: theme.value } } },
    'https://giscus.app'
  );
});

onBeforeUnmount(() => { container = null; });
</script>

<template>
  <section class="giscus-wrap" aria-label="留言讨论区">
    <div id="giscus-container" class="giscus-container"></div>
  </section>
</template>

<style scoped>
.giscus-wrap {
  margin-top: 2rem;
  border-top: 1px solid var(--vp-c-divider);
  padding-top: 1.5rem;
}
.giscus-container :deep(iframe) {
  width: 100%;
}
</style>
