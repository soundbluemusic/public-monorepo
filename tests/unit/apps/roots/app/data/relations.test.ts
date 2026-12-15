/**
 * 실제 roots 데이터의 관계(선행·다음·관련)가 모두 있는 개념이나 분야를 가리키는지 검사한다.
 * 끊긴 관계는 화면에 링크 없이 id 글자로 남기 때문에 막는다.
 */
import { describe, expect, it } from 'vitest';
import { allConcepts } from '../../../../../../apps/roots/app/data/concepts';
import {
  resolveRelation,
  VISIBLE_RELATION_KEYS,
} from '../../../../../../apps/roots/app/data/relations';

describe('roots concept relations', () => {
  it('every visible relation points to an existing concept or field', () => {
    const broken: string[] = [];
    for (const concept of allConcepts) {
      for (const key of VISIBLE_RELATION_KEYS) {
        for (const id of concept.relations[key]) {
          if (!resolveRelation(id)) broken.push(`${concept.id}.${key} -> ${id}`);
        }
      }
    }
    expect(broken).toEqual([]);
  });

  it('no concept lists itself or the same target twice', () => {
    const problems: string[] = [];
    for (const concept of allConcepts) {
      for (const key of VISIBLE_RELATION_KEYS) {
        const ids = concept.relations[key];
        if (ids.includes(concept.id)) problems.push(`${concept.id}.${key} -> self`);
        if (new Set(ids).size !== ids.length) problems.push(`${concept.id}.${key} has duplicates`);
      }
    }
    expect(problems).toEqual([]);
  });

  it('resolves concepts and fields to their pages', () => {
    expect(resolveRelation('limit')?.path).toBe('/concept/limit');
    expect(resolveRelation('probability')?.path).toBe('/field/probability');
    expect(resolveRelation('no-such-concept')).toBeUndefined();
  });
});
