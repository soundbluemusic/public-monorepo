import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  adapter: cloudflare({
    imageService: 'passthrough',
  }),
  // 어댑터가 기본으로 켜는 SESSION KV 바인딩은 쓰지 않으므로 끈다(배포 때 빈 KV가 생기지 않게).
  session: { driver: { entrypoint: 'unstorage/drivers/null' } },
  output: 'server',
  server: { port: 3005 },
  srcDir: './src',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ko'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
    // Pre-bundle passthrough image and JSON logger modules before the Worker starts.
    optimizeDeps: { include: ['astro/assets/services/noop', 'astro/logger/json'] },
  },
});
