import type { Config } from '@react-router/dev/config';

export default {
  appDirectory: 'app',
  // No runtime server: the site is built to static files that any host can serve.
  ssr: false,
  // Pre-render every static route to real HTML at build time (good for SEO,
  // fast first paint, works without JavaScript for reading content).
  prerender: true,
} satisfies Config;
