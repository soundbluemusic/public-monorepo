/**
 * @fileoverview 개념 관계(선행·다음·관련)를 화면 링크로 바꾸기
 *
 * 관계 목록에는 개념 id 또는 대분류 분야 id(fields.ts)만 둘 수 있다.
 * 개념이면 개념 쪽으로, 분야면 분야 쪽으로 링크한다.
 */
import { conceptsById } from './concepts';
import { fields } from './fields';
import type { MathConcept } from './types';

/** 화면에 링크로 보이는 관계 종류 (applications는 화면에 표시하지 않음) */
export const VISIBLE_RELATION_KEYS = ['prerequisites', 'nextTopics', 'related'] as const;

export interface RelationLink {
  kind: 'concept' | 'field';
  path: string;
  name: { ko: string; en: string };
}

const fieldsById = new Map(fields.map((f) => [f.id, f]));

/** 관계 id를 링크 정보로 바꾼다. 개념도 분야도 아니면 undefined */
export function resolveRelation(id: string): RelationLink | undefined {
  const concept = conceptsById.get(id);
  if (concept) return { kind: 'concept', path: `/concept/${id}`, name: concept.name };
  const field = fieldsById.get(id as MathConcept['field']);
  if (field) return { kind: 'field', path: `/field/${id}`, name: field.name };
  return undefined;
}
