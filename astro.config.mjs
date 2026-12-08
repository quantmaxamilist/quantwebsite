import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  devToolbar: { enabled: false },
  site: 'https://www.quantweb.co.uk',
  trailingSlash: 'ignore',
  build: { format: 'file', inlineStylesheets: 'always' },
  scopedStyleStrategy: 'class',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  server: { port: 4400 },
  integrations: [sitemap({ filter: (p) => !p.includes('/404') && !p.includes('/lab') })],
});
