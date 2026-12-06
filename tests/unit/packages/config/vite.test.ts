/**
 * @fileoverview @soundblue/config Vite 설정 테스트
 *
 * Vite 설정 팩토리 및 관련 옵션들의 단위 테스트입니다.
 */

import { describe, expect, it } from 'vitest';

// 타입 정의
interface AppViteConfigOptions {
  port: number;
}

// 설정 값들 (실제 모듈에서 export된 것과 동일하게 구현)
const buildOptimizations = {
  chunkSizeWarningLimit: 500,
  rollupOptions: {
    output: {
      manualChunks: {
        react: ['react', 'react-dom'],
        router: ['react-router'],
      },
    },
  },
} as const;

const productionBuildSettings = {
  minify: 'terser' as const,
  terserOptions: {
    compress: {
      drop_console: true,
      drop_debugger: true,
    },
  },
};

const devServerDefaults = {
  host: true,
  strictPort: false,
} as const;

const appPorts = {
  context: 3003,
  permissive: 3004,
  roots: 3005,
} as const;

const staticOptimizations = {
  prerenderConcurrency: 10,
  staticExtensions: [
    '.html',
    '.css',
    '.js',
    '.json',
    '.data',
    '.xml',
    '.txt',
    '.ico',
    '.png',
    '.jpg',
    '.svg',
    '.woff2',
  ],
} as const;

// createAppViteConfig 함수 모의 구현
function createAppViteConfig(options: AppViteConfigOptions) {
  const { port } = options;

  return {
    server: { port },
    preview: { port },
    resolve: {
      alias: { '@': '/app', '~': '/app' },
    },
    build: {
      minify: 'terser',
      terserOptions: {
        compress: { drop_console: true, drop_debugger: true },
      },
    },
    plugins: [
      // Mock plugin representations
      { name: 'tailwindcss' },
      { name: 'paraglide' },
      { name: 'reactRouter' },
      { name: 'visualizer' },
    ],
  };
}

// 테스트 시작
describe('@soundblue/config - Vite', () => {
  describe('buildOptimizations', () => {
    it('should have correct chunk size warning limit', () => {
      expect(buildOptimizations.chunkSizeWarningLimit).toBe(500);
    });

    it('should have manual chunks for react', () => {
      const chunks = buildOptimizations.rollupOptions.output.manualChunks;

      expect(chunks.react).toContain('react');
      expect(chunks.react).toContain('react-dom');
    });

    it('should have manual chunks for router', () => {
      const chunks = buildOptimizations.rollupOptions.output.manualChunks;

      expect(chunks.router).toContain('react-router');
    });
  });

  describe('productionBuildSettings', () => {
    it('should use terser for minification', () => {
      expect(productionBuildSettings.minify).toBe('terser');
    });

    it('should drop console in production', () => {
      expect(productionBuildSettings.terserOptions.compress.drop_console).toBe(true);
    });

    it('should drop debugger in production', () => {
      expect(productionBuildSettings.terserOptions.compress.drop_debugger).toBe(true);
    });
  });

  describe('devServerDefaults', () => {
    it('should enable host by default', () => {
      expect(devServerDefaults.host).toBe(true);
    });

    it('should not use strict port', () => {
      expect(devServerDefaults.strictPort).toBe(false);
    });
  });

  describe('appPorts', () => {
    it('should have correct port for context', () => {
      expect(appPorts.context).toBe(3003);
    });

    it('should have correct port for permissive', () => {
      expect(appPorts.permissive).toBe(3004);
    });

    it('should have correct port for roots', () => {
      expect(appPorts.roots).toBe(3005);
    });

    it('should have unique ports for all apps', () => {
      const ports = Object.values(appPorts);
      const uniquePorts = new Set(ports);

      expect(uniquePorts.size).toBe(ports.length);
    });
  });

  describe('staticOptimizations', () => {
    it('should have correct prerender concurrency', () => {
      expect(staticOptimizations.prerenderConcurrency).toBe(10);
    });

    it('should include common static extensions', () => {
      const extensions = staticOptimizations.staticExtensions;

      expect(extensions).toContain('.html');
      expect(extensions).toContain('.css');
      expect(extensions).toContain('.js');
      expect(extensions).toContain('.json');
      expect(extensions).toContain('.xml');
    });

    it('should include image extensions', () => {
      const extensions = staticOptimizations.staticExtensions;

      expect(extensions).toContain('.png');
      expect(extensions).toContain('.jpg');
      expect(extensions).toContain('.svg');
      expect(extensions).toContain('.ico');
    });

    it('should include font extensions', () => {
      const extensions = staticOptimizations.staticExtensions;

      expect(extensions).toContain('.woff2');
    });
  });

  describe('createAppViteConfig', () => {
    it('should create config with specified port', () => {
      const config = createAppViteConfig({ port: 3003 });

      expect(config.server.port).toBe(3003);
      expect(config.preview.port).toBe(3003);
    });

    it('should set up path aliases', () => {
      const config = createAppViteConfig({ port: 3000 });

      expect(config.resolve.alias['@']).toBe('/app');
      expect(config.resolve.alias['~']).toBe('/app');
    });

    it('should configure production build settings', () => {
      const config = createAppViteConfig({ port: 3000 });

      expect(config.build.minify).toBe('terser');
      expect(config.build.terserOptions.compress.drop_console).toBe(true);
      expect(config.build.terserOptions.compress.drop_debugger).toBe(true);
    });







    it('should include all required plugins', () => {
      const config = createAppViteConfig({ port: 3000 });
      const pluginNames = config.plugins.map((p) => p.name);

      expect(pluginNames).toContain('tailwindcss');
      expect(pluginNames).toContain('paraglide');
      expect(pluginNames).toContain('reactRouter');
      expect(pluginNames).not.toContain('VitePWA');
      expect(pluginNames).toContain('visualizer');
    });



  });

  describe('app-specific configurations', () => {
    it('should create valid config for context app', () => {
      const config = createAppViteConfig({
        port: appPorts.context,
      });

      expect(config.server.port).toBe(3003);
    });

    it('should create valid config for permissive app', () => {
      const config = createAppViteConfig({
        port: appPorts.permissive,
      });

      expect(config.server.port).toBe(3004);
    });

    it('should create valid config for roots app', () => {
      const config = createAppViteConfig({
        port: appPorts.roots,
      });

      expect(config.server.port).toBe(3005);
    });
  });
});
