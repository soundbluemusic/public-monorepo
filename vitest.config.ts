import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  oxc: {
    jsx: { runtime: 'automatic' },
  },
  resolve: {
    alias: {
      '@soundblue/core': path.resolve(import.meta.dirname, 'packages/core/src'),
      '@soundblue/config': path.resolve(import.meta.dirname, 'packages/config/src'),
      '@soundblue/data': path.resolve(import.meta.dirname, 'packages/data/src'),
      '@soundblue/platform': path.resolve(import.meta.dirname, 'packages/platform/src'),
      '@soundblue/i18n': path.resolve(import.meta.dirname, 'packages/i18n/src'),
      '@soundblue/search': path.resolve(import.meta.dirname, 'packages/search/src'),
      '@soundblue/seo': path.resolve(import.meta.dirname, 'packages/seo/src'),
      '@soundblue/pwa': path.resolve(import.meta.dirname, 'packages/pwa/src'),
      '@soundblue/features': path.resolve(import.meta.dirname, 'packages/features/src'),
      '@soundblue/ui': path.resolve(import.meta.dirname, 'packages/ui/src'),
    },
  },
  test: {
    // 통과한 시험 출력은 숨기고 실패한 시험과 요약만 보인다 (출력이 대화·로그에 쌓이지 않게)
    reporters: ['minimal'],
    silent: 'passed-only',
    globals: true,
    environment: 'jsdom',
    include: ['tests/**/*.{test,spec}.{ts,tsx}'],
    exclude: ['node_modules', 'build', 'dist', '**/e2e/**'],
    setupFiles: ['./tests/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'json', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'build/',
        'dist/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/types/',
        '**/types.ts',
        'tests/**',
        '**/e2e/**',
        'apps/**/routes/**',
        'apps/**/app/root.tsx',
        'apps/**/app/entry.*.tsx',
        'apps/**/components/**',
        'apps/**/i18n/**',
        'apps/**/data/**',
        'apps/**/scripts/**',
        'scripts/**',
        '**/*.cjs',
        '**/*.mjs',
      ],
      include: [
        'apps/*/app/lib/**/*.ts',
        'packages/core/src/**/!(index).ts',
        'packages/platform/src/**/!(index).ts',
        'packages/i18n/src/**/!(index).ts',
        'packages/search/src/**/!(index).ts',
        'packages/seo/src/**/!(index).ts',
        'packages/features/src/**/!(index).ts',
        'packages/pwa/src/**/!(index).{ts,tsx}',
        'packages/ui/src/**/!(index).{ts,tsx}',
        'packages/data/src/**/!(index).ts',
      ],
      thresholds: {
        global: {
          statements: 80,
          branches: 80,
          functions: 80,
          lines: 80,
        },
      },
    },
  },
});
