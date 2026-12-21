import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'roots',
    compatibilityDate: '2026-08-04',
    compatibilityFlags: ['nodejs_compat', 'fetch_iterable_type_support'],
    entrypoint: '@astrojs/cloudflare/entrypoints/server',
    observability: {
      enabled: true,
    },
    assets: {
      runWorkerFirst: true,
    },
    env: {
      ASSETS: bindings.assets(),
    },
  },
});
