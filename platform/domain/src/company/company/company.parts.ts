import { F } from 'dmg-core';
import type * as v from 'valibot';

/** Личное руководителя: принадлежит написавшему и уходит вместе с ним. */
export const PERSONAL_PARTS = ['invitation'] as const;

/** Тексты страниц: принадлежат компании, при смене руководителя остаются. */
export const PAGE_PARTS = [
  'order',
  'orderContact',
  'work',
  'workContact',
  'howWeWork',
] as const;

export type PagePart = (typeof PAGE_PARTS)[number];

/** Что руководитель правит в «Приёмной». */
export const CompanyPart = F.picklist(
  [...PERSONAL_PARTS, ...PAGE_PARTS],
  'Часть «Приёмной»',
);

export type CompanyPart = (typeof PERSONAL_PARTS)[number] | PagePart;

/** Что компания записала о себе в open-polis; правит это тоже руководитель. */
export const CompanyRecord = F.picklist(
  ['description', 'voicePath'],
  'Запись о компании',
);

export type CompanyRecord = v.InferOutput<typeof CompanyRecord>;

export const isPage = (part: CompanyPart): part is PagePart =>
  PAGE_PARTS.some((page) => page === part);
