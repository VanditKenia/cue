import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Link-preview crawlers need an absolute og:image URL. Use SITE_URL if set, else Vercel's production host.
const siteUrl = () => {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  return process.env.SITE_URL?.replace(/\/$/, '') || (host ? `https://${host}` : '');
};
const siteUrlPlugin = (): Plugin => ({
  name: 'site-url',
  transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl()),
});

export default defineConfig({
  plugins: [react(), tailwindcss(), siteUrlPlugin()],
  test: { include: ['tests/**/*.test.ts'] },
});
