import { GetProjectWorkUcDef } from '@u7-dev/domain/labor/contract';
import {
  GetProjectUcDef,
  ListNestedGoalsUcDef,
} from '@u7-dev/domain/projects/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, fieldShow, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { DaysText } from '../shared/days-text';

/** Больше тем заказчик за раз не прочтёт (agora R-118). */
export const TOPICS_MAX = 5;

const Period = v.pipe(
  v.picklist(['week', 'yesterday', 'days']),
  v.description(
    'За неделю — сегодня и шесть дней до него; за вчера; за выбранные дни',
  ),
);

const minutes = (what: string) => v.pipe(v.number(), v.description(what));

const Work = v.object({
  running: v.pipe(v.boolean(), v.description('Работают ли прямо сейчас')),
  movedAt: v.pipe(
    v.optional(v.string()),
    v.description('День последней работы словами; нет — записей ещё не было'),
  ),
  topics: v.pipe(
    v.array(
      v.object({
        topic: v.pipe(v.string(), v.description('Тема')),
        goal: v.pipe(
          v.optional(v.string()),
          v.description(
            'Имя вложенной цели, чья это тема; нет — самого проекта, или имя не прочитать',
          ),
        ),
        phrase: v.pipe(v.string(), v.description('Последнее, что сделали')),
        blocker: v.pipe(
          v.optional(v.string()),
          v.description('Что мешает; нет — о помехе не говорили'),
        ),
      }),
    ),
    v.description(
      'Сделанное по темам: сверху те, где что-то мешает, дальше новые',
    ),
  ),
  more: v.pipe(v.number(), v.description('Сколько тем не поместилось')),
  human: minutes('Время людей, минуты'),
  shared: minutes('Сколько из времени людей записано и другому проекту'),
  agents: minutes('Время агентов без человека, минуты'),
  people: v.pipe(v.array(v.string()), v.description('Кто работал, имена')),
  unnamed: v.pipe(v.number(), v.description('Сколько работавших без имени')),
  waiting: v.pipe(
    v.boolean(),
    v.description('Есть работа, которая ещё не записана'),
  ),
});

const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';

const WORK = {
  running: true,
  movedAt: '12 января',
  topics: [
    {
      topic: 'Оплата',
      phrase: 'Выбрали, кто принимает оплату',
      blocker: 'Нет договора с банком',
    },
    {
      topic: 'Оплата',
      goal: 'Форма заказа',
      phrase: 'Форма отправляет заказ',
    },
  ],
  more: 0,
  human: 65,
  shared: 15,
  agents: 40,
  people: ['Нурлан', 'Нурболат'],
  unnamed: 0,
  waiting: true,
} as const;

/** Что сделано по проекту за неделю, вчера или выбранные дни. */
export const ProjectWorkScreenDef = ScreenDef.define({
  name: 'projectWork',
  label: 'Работы по датам',
  description: 'Сделанное по темам, помехи и время людей и агентов.',
  params: v.strictObject({
    projectId: F.uuid('проекта'),
    period: Period,
    days: v.optional(DaysText),
  }),
  reads: [GetProjectUcDef, GetProjectWorkUcDef, ListNestedGoalsUcDef],
  data: v.object({
    period: Period,
    span: v.pipe(
      v.optional(v.string()),
      v.description('Выбранные дни словами; нет — неделя или вчера'),
    ),
    name: v.pipe(
      v.optional(v.string()),
      v.description('Имя проекта; нет — сейчас не прочитать'),
    ),
    work: v.pipe(
      v.optional(Work),
      v.description('Работа за промежуток; нет — сейчас не прочитать'),
    ),
  }),
  actions: {
    yesterday: {
      label: 'За вчера',
      description: 'То же за вчерашний день.',
      to: (): readonly AnyScreenDef[] => [ProjectWorkScreenDef],
    },
    week: {
      label: 'За неделю',
      description: 'То же за неделю.',
      to: (): readonly AnyScreenDef[] => [ProjectWorkScreenDef],
    },
    days: {
      label: 'Выбрать дни',
      description: 'То же за дни, которые назвал человек.',
      input: v.object({
        days: v.pipe(DaysText, fieldShow({ label: false })),
      }),
      to: (): readonly AnyScreenDef[] => [ProjectWorkScreenDef],
    },
  },
  examples: {
    chosenDays: {
      label: 'Выбранные дни',
      description: 'Промежуток назван словами.',
      params: {
        projectId: ID,
        period: 'days',
        days: '10.01.2026 - 12.01.2026',
      },
      data: {
        period: 'days',
        span: '10 января – 12 января',
        name: 'Сайт пекарни',
        work: WORK,
      },
    },
    busyWeek: {
      label: 'Работали неделю',
      description: 'Две темы, одна стоит; работа идёт.',
      params: { projectId: ID, period: 'week' },
      data: { period: 'week', name: 'Сайт пекарни', work: WORK },
    },
    manyTopics: {
      label: 'Тем больше, чем помещается',
      description: 'Остальные — числом.',
      params: { projectId: ID, period: 'yesterday' },
      data: {
        period: 'yesterday',
        name: 'Сайт пекарни',
        work: {
          ...WORK,
          running: false,
          topics: [WORK.topics[1]],
          more: 3,
          shared: 0,
          agents: 0,
          people: ['Нурлан'],
          waiting: false,
        },
      },
    },
    namedAsGoal: {
      label: 'Темы названы как цели',
      description: 'Имя цели повторяют, только чтобы отличить тёзку.',
      params: { projectId: ID, period: 'week' },
      data: {
        period: 'week',
        name: 'Сайт пекарни',
        work: {
          ...WORK,
          topics: [
            { topic: 'Форма заказа', phrase: 'Решили, что в ней спрашивать' },
            {
              topic: 'Форма заказа',
              goal: 'Форма заказа',
              phrase: 'Форма отправляет заказ',
            },
            { topic: 'Доставка', goal: 'Доставка', phrase: 'Нашли курьера' },
          ],
        },
      },
    },
    quietWeek: {
      label: 'За неделю не работали',
      description: 'Последняя работа — раньше.',
      params: { projectId: ID, period: 'week' },
      data: {
        period: 'week',
        name: 'Сайт пекарни',
        work: {
          running: false,
          movedAt: '12 января',
          topics: [],
          more: 0,
          human: 0,
          shared: 0,
          agents: 0,
          people: [],
          unnamed: 0,
          waiting: false,
        },
      },
    },
    noRecords: {
      label: 'Записей о работе нет',
      description: 'Ещё не работали или записей не вели.',
      params: { projectId: ID, period: 'week' },
      data: {
        period: 'week',
        name: 'Сайт пекарни',
        work: {
          running: false,
          topics: [],
          more: 0,
          human: 0,
          shared: 0,
          agents: 0,
          people: [],
          unnamed: 0,
          waiting: false,
        },
      },
    },
    pastMidnight: {
      label: 'Вчера работали, слова — в сегодняшнем дне',
      description: 'Работа шла через полночь; один не назвался.',
      params: { projectId: ID, period: 'yesterday' },
      data: {
        period: 'yesterday',
        name: 'Сайт пекарни',
        work: { ...WORK, running: false, topics: [], shared: 0, unnamed: 1 },
      },
    },
    freshToday: {
      label: 'Вчера не работали, сегодня работают',
      description: 'Сегодняшнее — за неделю.',
      params: { projectId: ID, period: 'yesterday' },
      data: {
        period: 'yesterday',
        name: 'Сайт пекарни',
        work: {
          ...WORK,
          topics: [],
          human: 0,
          shared: 0,
          agents: 0,
          people: [],
        },
      },
    },
    agentsOnly: {
      label: 'Работал только ИИ',
      description: 'Времени людей нет.',
      params: { projectId: ID, period: 'week' },
      data: {
        period: 'week',
        name: 'Сайт пекарни',
        work: {
          ...WORK,
          running: false,
          topics: [WORK.topics[1]],
          human: 0,
          shared: 0,
          people: [],
          waiting: false,
        },
      },
    },
    workSilent: {
      label: 'Работу не прочитать',
      description: 'open-polis молчит.',
      params: { projectId: ID, period: 'week' },
      data: { period: 'week' },
    },
  },
});
