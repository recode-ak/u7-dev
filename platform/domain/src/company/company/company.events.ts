import { EventDef, F } from 'dmg-core';
import * as v from 'valibot';
import { CompanyPart } from './company.parts';

const payload = v.object({
  companyId: F.uuid('компании'),
  part: CompanyPart,
  authorId: F.uuid('того, кто правил'),
});

/** Самого текста, и слов итога, в событиях нет: в тексте бывают личные телефоны. */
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
  summaryAnnounced: {
    label: 'Пора сказать об итоге дня',
    description:
      'Итог дня компании собран, и настало утро: об этом говорят организатору, каждому своё событие.',
    payload: v.object({
      companyId: F.uuid('компании'),
      personId: F.uuid('организатора'),
      summaryId: F.uuid('итога дня'),
      day: F.day('За какой день итог'),
    }),
  },
});
