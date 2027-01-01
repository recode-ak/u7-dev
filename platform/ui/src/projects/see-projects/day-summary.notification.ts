import { CompanyEvents } from '@u7-dev/domain/company/contract';
import { ListDaySummariesUcDef } from '@u7-dev/domain/reports/contract';
import { NotificationDef } from 'dmg-ui';
import * as v from 'valibot';
import { DaySummariesScreenDef } from './day-summaries.screen';
import { Deeds } from './deeds.fields';
import { SummaryBlockers } from './summary-blockers.fields';

const PAYLOAD = {
  companyId: '7b8f7a34-2f0d-4a53-9a43-2f1f4f0f2a10',
  personId: 'c0a4f9be-54d6-4b2b-8f0e-6f3a9f1d7e21',
  summaryId: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
  day: '2026-12-29',
} as const;

/** «Итог дня» — утром каждому организатору компании. */
export const DaySummaryNotificationDef = NotificationDef.define({
  name: 'daySummary',
  label: 'Итог дня',
  description: 'Что сделано в компании за день и что мешает.',
  event: CompanyEvents.summaryAnnounced,
  recipients: { from: 'payload', fields: ['personId'] },
  audience: ['Организаторам компании, и руководителю'],
  reads: [ListDaySummariesUcDef],
  data: v.object({
    day: v.pipe(v.string(), v.description('За какой день, словами')),
    words: v.pipe(
      v.optional(v.object({ text: v.string(), blockers: SummaryBlockers })),
      v.description('Рассказ и что мешает; нет — итог из дел или не прочлось'),
    ),
    deeds: v.pipe(
      v.optional(Deeds),
      v.description('Итог из дел; нет ни его, ни рассказа — polis не ответил'),
    ),
  }),
  links: () => [{ screen: DaySummariesScreenDef, label: 'Подробнее' }],
  examples: {
    usual: {
      label: 'Одно мешает',
      description: 'Сказано, в каком проекте.',
      payload: PAYLOAD,
      data: {
        day: '29 декабря',
        words: {
          text: 'Бот показывает вложенные цели, проект перенесён и сверен.',
          blockers: {
            shown: [
              {
                text: 'нет договора с банком',
                place: 'Сайт пекарни',
                maybeCleared: false,
              },
            ],
            more: 0,
          },
        },
      },
    },
    blocked: {
      label: 'Мешает многое',
      description: 'Возможно, снятая — после живых; остальные — числом.',
      payload: PAYLOAD,
      data: {
        day: '29 декабря',
        words: {
          text: 'Корзина считает сумму, оплата ещё не выпущена.',
          blockers: {
            shown: [
              {
                text: 'нет договора с банком',
                place: 'Сайт пекарни',
                maybeCleared: false,
              },
              { text: 'нет макета', maybeCleared: true },
            ],
            more: 3,
          },
        },
      },
    },
    clear: {
      label: 'Ничего не мешает',
      description: 'О помехах — ни слова.',
      payload: PAYLOAD,
      data: {
        day: '29 декабря',
        words: {
          text: 'Корзина считает сумму.',
          blockers: { shown: [], more: 0 },
        },
      },
    },
    deeds: {
      label: 'Итог из дел',
      description: 'Проекты, цели по состояниям и число помех.',
      payload: PAYLOAD,
      data: {
        day: '31 декабря',
        deeds: {
          projects: [
            {
              name: 'Разработка бота u7-dev',
              groups: [
                {
                  step: 'started',
                  goals: [
                    { name: 'Текущие работы до 3 января', due: '3 января' },
                  ],
                  total: 1,
                },
              ],
              steps: [{ step: 'started', count: 1 }],
              blockers: 1,
            },
          ],
        },
      },
    },
    unread: {
      label: 'Слова не прочитать',
      description: 'polis замолчал между отметкой и сообщением.',
      payload: PAYLOAD,
      data: { day: '29 декабря' },
    },
  },
});
