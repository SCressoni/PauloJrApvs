import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import node from '@astrojs/node';

// Defina PUBLIC_SITE_URL no ambiente de build (ex.: https://www.seudominio.com.br)
const site = process.env.PUBLIC_SITE_URL || 'https://example.com';

export default defineConfig({
  site,
  base: process.env.PUBLIC_BASE || '/',
  output: 'static', // páginas estáticas; só /api/leads roda no servidor (prerender = false)
  adapter: node({ mode: 'standalone' }),
  integrations: [
    sitemap({ filter: (page) => !page.includes('/404') }),
  ],
  compressHTML: true,
  build: { inlineStylesheets: 'auto' },
  security: { checkOrigin: true },
});
