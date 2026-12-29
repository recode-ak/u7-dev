import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import { ListWeeksUcDef } from '@u7-dev/domain/reports/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { SummaryTimesScreenDef } from '../shared/summary-times.screen';
import { DaySummariesScreenDef } from './day-summaries.screen';
import { SummaryBlockers } from './summary-blockers.fields';
import {
  CARRIED_EXAMPLE,
  WEEK_EXAMPLES,
  WeekReport,
} from './week-report.fields';

const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
const BEFORE = '2026-12-27';
const AFTER = '2027-01-04';

const neighbour = (what: string) =>
  v.pipe(v.optional(F.day('День')), v.description(what));

/** Что сделали за неделю: в проекте или во всей компании. */
export const WeekReportsScreenDef = ScreenDef.define({
  name: 'weekReports',
  label: 'Итоги недель',
  description:
    'Итог одной недели — о проекте рассказом, о компании по проектам; соседние недели листают.',
  params: v.strictObject({
    projectId: v.pipe(
      v.optional(F.uuid('проекта')),
      v.description('Чей итог; нет — всей компании'),
    ),
    day: v.pipe(
      v.optional(F.day('День')),
      v.description('Любой день недели; нет — последняя с итогом'),
    ),
  }),
  reads: [GetProjectUcDef, ListWeeksUcDef],
  data: v.object({
    name: v.pipe(
      v.optional(v.string()),
      v.description('Имя проекта; нет — о компании или сейчас не прочитать'),
    ),
    week: v.pipe(
      v.optional(
        v.object({
          words: v.pipe(v.string(), v.description('Дни недели, словами')),
          told: v.pipe(
            v.optional(F.day('День')),
            v.description('Последний её день с рассказом; нет — таких нет'),
          ),
          report: v.optional(WeekReport),
          wait: v.pipe(
            v.optional(v.object({ gather: v.optional(v.string()) })),
            v.description(
              'Итога ещё нет, но будет; `gather` — когда соберут, нет его — уже собирают',
            ),
          ),
          quiet: v.pipe(
            v.optional(v.picklist(['noRecords', 'noData'])),
            v.description(
              'Почему нечего рассказать: записей не было или данных не прислали; нет — есть что',
            ),
          ),
          carried: v.pipe(
            SummaryBlockers,
            v.description('Что мешает с прошлых недель; в эту о нём молчали'),
          ),
        }),
      ),
      v.description('Неделя; нет — показать нечего'),
    ),
    empty: v.pipe(
      v.boolean(),
      v.description('Недель ещё нет; нет ни их, ни этого — polis не ответил'),
    ),
    earlier: neighbour('День предыдущей недели'),
    later: neighbour('День следующей недели'),
  }),
  actions: {
    earlier: {
      label: '« Раньше',
      description: 'Предыдущая неделя.',
      to: (): readonly AnyScreenDef[] => [WeekReportsScreenDef],
    },
    later: {
      label: 'Позже »',
      description: 'Следующая неделя.',
      to: (): readonly AnyScreenDef[] => [WeekReportsScreenDef],
    },
    days: {
      label: 'По дням',
      description: 'Итоги дней, с последнего дня этой недели.',
      to: (): readonly AnyScreenDef[] => [DaySummariesScreenDef],
    },
    times: {
      label: 'Когда собирают',
      description: 'Расписание итогов; только у итогов компании.',
      to: (): readonly AnyScreenDef[] => [SummaryTimesScreenDef],
    },
  },
  examples: {
    company: {
      label: 'Неделя компании',
      description: 'По абзацу на проект, записи мимо них — числом.',
      params: { day: BEFORE },
      data: {
        week: {
          words: '28 декабря – 3 января',
          told: '2027-01-03',
          report: WEEK_EXAMPLES.company,
          carried: { shown: [], more: 0 },
        },
        empty: false,
        earlier: BEFORE,
        later: AFTER,
      },
    },
    project: {
      label: 'Неделя проекта',
      description: 'Рассказ, помеха, срок и счёт.',
      params: { projectId: ID },
      data: {
        name: 'Сайт пекарни',
        week: {
          words: '28 декабря – 3 января',
          told: '2027-01-03',
          report: WEEK_EXAMPLES.project,
          carried: { shown: [], more: 0 },
        },
        empty: false,
        earlier: BEFORE,
      },
    },
    countOnly: {
      label: 'Одно число записей',
      description: 'Работали, но рассказов о проектах нет.',
      params: { day: BEFORE },
      data: {
        week: {
          words: '21 – 27 декабря',
          report: {
            made: 'asIs',
            blockers: { shown: [], more: 0 },
            rows: [],
            moreRows: 0,
            other: { count: 35, blockers: { shown: [], more: 0 } },
            missed: 0,
          },
          carried: { shown: [], more: 0 },
        },
        empty: false,
        later: '2026-12-28',
      },
    },
    waiting: {
      label: 'Неделя идёт',
      description: 'Сказано, когда соберут.',
      params: { day: AFTER },
      data: {
        week: {
          words: '4 – 10 января',
          told: '2027-01-05',
          wait: { gather: '9:00 11 января' },
          carried: { shown: [], more: 0 },
        },
        empty: false,
        earlier: '2027-01-03',
      },
    },
    gathering: {
      label: 'Собирают прямо сейчас',
      description: 'Час настал, а итога ещё нет.',
      params: { projectId: ID, day: AFTER },
      data: {
        name: 'Сайт пекарни',
        week: {
          words: '4 – 10 января',
          told: '2027-01-05',
          wait: {},
          carried: { shown: [], more: 0 },
        },
        empty: false,
        earlier: '2027-01-03',
      },
    },
    quiet: {
      label: 'Неделя без записей',
      description: 'Помеха с прошлой недели не потерялась.',
      params: { day: BEFORE },
      data: {
        week: {
          words: '21 – 27 декабря',
          quiet: 'noRecords',
          carried: CARRIED_EXAMPLE,
        },
        empty: false,
        earlier: '2026-12-20',
        later: '2026-12-28',
      },
    },
    noData: {
      label: 'Данных не прислали',
      description: 'Не «ничего не делали»: приложение за неделю промолчало.',
      params: { projectId: ID, day: BEFORE },
      data: {
        name: 'Сайт пекарни',
        week: {
          words: '21 – 27 декабря',
          quiet: 'noData',
          carried: { shown: [], more: 0 },
        },
        empty: false,
        later: '2026-12-28',
      },
    },
    untold: {
      label: 'Записи есть, итога нет',
      description: 'Неделю не собирали или приложение промолчало.',
      params: { projectId: ID, day: BEFORE },
      data: {
        name: 'Сайт пекарни',
        week: {
          words: '21 – 27 декабря',
          told: BEFORE,
          carried: { shown: [], more: 0 },
        },
        empty: false,
        later: '2026-12-28',
      },
    },
    recordsOnly: {
      label: 'Одни записи',
      description: 'Ни итога недели, ни итогов дней: по дням вести некуда.',
      params: { projectId: ID, day: BEFORE },
      data: {
        name: 'Сайт пекарни',
        week: {
          words: '21 – 27 декабря',
          carried: { shown: [], more: 0 },
        },
        empty: false,
        later: '2026-12-28',
      },
    },
    empty: {
      label: 'Недель нет',
      description: 'Дело только завели.',
      params: { projectId: ID },
      data: { name: 'Сайт пекарни', empty: true },
    },
    silent: {
      label: 'Итоги не прочитать',
      description: 'open-polis молчит.',
      params: { projectId: ID },
      data: { empty: false },
    },
  },
});
