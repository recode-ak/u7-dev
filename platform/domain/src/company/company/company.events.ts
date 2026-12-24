import { EventDef, F } from 'dmg-core';
import * as v from 'valibot';
import { CompanyPart } from './company.parts';

const payload = v.object({
  companyId: F.uuid('компании'),
  part: CompanyPart,
  authorId: F.uuid('того, кто правил'),
});

/** Самого текста в событиях нет: среди частей — личный телефон. */
export const CompanyEvents = EventDef.define('company.company', {
  textEdited: {
    label: 'Текст изменён',
    description: 'Руководитель записал новый текст части «Приёмной».',
    payload,
  },
  textRestored: {
    label: 'Возвращён прежний текст',
    description: 'Руководитель вернул прежний текст части «Приёмной».',
    payload,
  },
});
