/**
 * @fileoverview Unit tests for Search Adapters
 *
 * 각 앱별 검색 설정 어댑터(context, roots)를 테스트합니다.
 * 검색 필드, 저장 필드, 부스트 설정 등이 올바르게 구성되었는지 확인합니다.
 */

import { contextSearchConfig } from '@soundblue/search/adapters/context';
import { rootsSearchConfig } from '@soundblue/search/adapters/roots';
import type { SearchConfig } from '@soundblue/search/core/types';
import { describe, expect, it } from 'vitest';

describe('Search Adapters', () => {
  describe('contextSearchConfig (한국어 사전)', () => {
    it('should have required fields for Korean dictionary search', () => {
      expect(contextSearchConfig.fields).toBeDefined();
      expect(Array.isArray(contextSearchConfig.fields)).toBe(true);
      expect(contextSearchConfig.fields.length).toBeGreaterThan(0);
    });

    it('should include korean field for Hangul search', () => {
      expect(contextSearchConfig.fields).toContain('korean');
    });

    it('should include romanization field', () => {
      expect(contextSearchConfig.fields).toContain('romanization');
    });

    it('should include translation fields', () => {
      expect(contextSearchConfig.fields).toContain('translations.en.word');
      expect(contextSearchConfig.fields).toContain('translations.ko.word');
    });

    it('should have storeFields for result display', () => {
      expect(contextSearchConfig.storeFields).toBeDefined();
      expect(contextSearchConfig.storeFields).toContain('id');
      expect(contextSearchConfig.storeFields).toContain('korean');
      expect(contextSearchConfig.storeFields).toContain('romanization');
      expect(contextSearchConfig.storeFields).toContain('categoryId');
      expect(contextSearchConfig.storeFields).toContain('difficulty');
    });

    it('should have search options with boost settings', () => {
      expect(contextSearchConfig.searchOptions).toBeDefined();
      expect(contextSearchConfig.searchOptions?.boost).toBeDefined();
    });

    it('should boost Korean field highest', () => {
      const boost = contextSearchConfig.searchOptions?.boost;
      expect(boost?.korean).toBe(3);
      expect(boost?.['translations.en.word']).toBe(2);
      expect(boost?.romanization).toBe(1.5);
    });

    it('should enable fuzzy matching', () => {
      expect(contextSearchConfig.searchOptions?.fuzzy).toBe(0.2);
    });

    it('should enable prefix matching', () => {
      expect(contextSearchConfig.searchOptions?.prefix).toBe(true);
    });

    it('should be a valid SearchConfig', () => {
      const config: SearchConfig = contextSearchConfig;
      expect(config).toBeDefined();
    });
  });

  describe('rootsSearchConfig (수학 개념)', () => {
    it('should have required fields for math concept search', () => {
      expect(rootsSearchConfig.fields).toBeDefined();
      expect(Array.isArray(rootsSearchConfig.fields)).toBe(true);
      expect(rootsSearchConfig.fields.length).toBeGreaterThan(0);
    });

    it('should include multilingual name fields', () => {
      expect(rootsSearchConfig.fields).toContain('name.ko');
      expect(rootsSearchConfig.fields).toContain('name.en');
    });

    it('should include categorization fields', () => {
      expect(rootsSearchConfig.fields).toContain('tags');
      expect(rootsSearchConfig.fields).toContain('field');
      expect(rootsSearchConfig.fields).toContain('subfield');
    });

    it('should have storeFields for result display', () => {
      expect(rootsSearchConfig.storeFields).toBeDefined();
      expect(rootsSearchConfig.storeFields).toContain('id');
      expect(rootsSearchConfig.storeFields).toContain('name');
      expect(rootsSearchConfig.storeFields).toContain('field');
      expect(rootsSearchConfig.storeFields).toContain('subfield');
      expect(rootsSearchConfig.storeFields).toContain('difficulty');
    });

    it('should boost name fields highest', () => {
      const boost = rootsSearchConfig.searchOptions?.boost;
      expect(boost?.['name.ko']).toBe(3);
      expect(boost?.['name.en']).toBe(3);
      expect(boost?.tags).toBe(1.5);
      expect(boost?.field).toBe(1);
    });

    it('should enable fuzzy and prefix matching', () => {
      expect(rootsSearchConfig.searchOptions?.fuzzy).toBe(0.2);
      expect(rootsSearchConfig.searchOptions?.prefix).toBe(true);
    });

    it('should be a valid SearchConfig', () => {
      const config: SearchConfig = rootsSearchConfig;
      expect(config).toBeDefined();
    });
  });

  describe('Config Consistency', () => {
    const allConfigs = [
      { name: 'context', config: contextSearchConfig },
      { name: 'roots', config: rootsSearchConfig },
    ];

    it('all configs should have fields array', () => {
      for (const { name, config } of allConfigs) {
        expect(config.fields, `${name} should have fields`).toBeDefined();
        expect(Array.isArray(config.fields), `${name}.fields should be array`).toBe(true);
      }
    });

    it('all configs should have storeFields array', () => {
      for (const { name, config } of allConfigs) {
        expect(config.storeFields, `${name} should have storeFields`).toBeDefined();
        expect(Array.isArray(config.storeFields), `${name}.storeFields should be array`).toBe(true);
      }
    });

    it('all configs should have searchOptions', () => {
      for (const { name, config } of allConfigs) {
        expect(config.searchOptions, `${name} should have searchOptions`).toBeDefined();
      }
    });

    it('all configs should have consistent fuzzy value', () => {
      for (const { name, config } of allConfigs) {
        expect(config.searchOptions?.fuzzy, `${name} should have fuzzy: 0.2`).toBe(0.2);
      }
    });

    it('all configs should enable prefix matching', () => {
      for (const { name, config } of allConfigs) {
        expect(config.searchOptions?.prefix, `${name} should have prefix: true`).toBe(true);
      }
    });

    it('all configs should have boost settings', () => {
      for (const { name, config } of allConfigs) {
        expect(config.searchOptions?.boost, `${name} should have boost`).toBeDefined();
        expect(typeof config.searchOptions?.boost, `${name}.boost should be object`).toBe('object');
      }
    });
  });

  describe('Search Config Type Safety', () => {
    it('contextSearchConfig should satisfy SearchConfig interface', () => {
      const config: SearchConfig = contextSearchConfig;
      expect(config.fields).toBeDefined();
    });

    it('rootsSearchConfig should satisfy SearchConfig interface', () => {
      const config: SearchConfig = rootsSearchConfig;
      expect(config.fields).toBeDefined();
    });

  });
});
