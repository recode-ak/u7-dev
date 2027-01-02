import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import { ListWeeksUcDef } from '@u7-dev/domain/reports/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { SummaryTimesScreenDef } from '../shared/summary-times.screen';
import { CurrentDeedsScreenDef } from './current-deeds.screen';
import { DaySummariesScreenDef } from './day-summaries.screen';
import { Above, Inside } from './levels.fields';
import { ReportPartsScreenDef } from './report-parts.screen';
import { SummaryBlockers } from './summary-blockers.fields';
import {
  CARRIED_EXAMPLE,
  WEEK_EXAMPLES,
  WeekReport,
} from './week-report.fields';

const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
const BEFORE = '2026-12-27';
const AFTER = '2027-01-04';
/** Неделя, с которой есть ходы вниз и вверх. */
const MOVED = {
  words: '28 декабря – 3 января',
  from: '2026-12-28',
  to: '2027-01-03',
  told: '2027-01-03',
  carried: { shown: [], more: 0 },
} as const;

const neighbour = (what: string) =>
  v.pipe(v.optional(F.day('День')), v.description(what));

/** Что сделали за неделю: в проекте или во всей компании. */
export const WeekReportsScreenDef = ScreenDef.define({
  name: 'weekReports',
  label: 'Итоги недель',
  description:
    'Итог одной недели — о компании, проекте или цели: что сделано, что стоит и что мешает; соседние недели листают.',
  params: v.strictObject({
    projectId: v.pipe(
      v.optional(F.uuid('проекта')),
      v.description('Чей итог; нет ни его, ни полиса — всей компании'),
    ),
    polisId: v.pipe(
      v.optional(F.uuid('полиса')),
      v.description(
        'Чей итог, когда у проекта своя компания; назван и проект — берём его',
      ),
    ),
    day: v.pipe(
      v.optional(F.day('День')),
      v.description('Любой день недели; нет — последняя с итогом'),
    ),
    from: v.pipe(
      v.optional(F.day('День')),
      v.description(
        'Первый день недели, с которой перешли: открыть только её; нет — можно и соседнюю',
      ),
    ),
  }),
  reads: [GetProjectUcDef, GetPolisUcDef, ListWeeksUcDef],
  data: v.object({
    name: v.pipe(
      v.optional(v.string()),
      v.description(
        'Имя проекта или компании; нет — прежняя неделя компании или сейчас не прочитать',
      ),
    ),
    week: v.pipe(
      v.optional(
        v.object({
          words: v.pipe(v.string(), v.description('Дни недели, словами')),
          from: v.pipe(
            v.optional(F.day('День')),
            v.description(
              'Первый её день: с ним идут вниз и вверх; нет — ходов нет',
            ),
          ),
          to: v.pipe(
            v.optional(F.day('День')),
            v.description('Последний её день; нет — ходов нет'),
          ),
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
    missing: v.pipe(
      v.optional(v.string()),
      v.description(
        'Дни недели, словами: перешли за её итогом, а его здесь нет; другая не открыта',
      ),
    ),
    inside: Inside,
    above: Above,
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
    projects: {
      label: 'Выбрать проект',
      description: 'Проекты этого итога: у каждого свой за ту же неделю.',
      to: (): readonly AnyScreenDef[] => [ReportPartsScreenDef],
    },
    goals: {
      label: 'Выбрать цель',
      description: 'Цели этого итога: у каждой свой за ту же неделю.',
      to: (): readonly AnyScreenDef[] => [ReportPartsScreenDef],
    },
    current: {
      label: 'Текущие',
      description:
        'Открытые дела вне проектов; только у итога компании, где о них сказано.',
      to: (): readonly AnyScreenDef[] => [CurrentDeedsScreenDef],
    },
    company: {
      label: 'Итог компании',
      description: 'Итог компании за ту же неделю.',
      to: (): readonly AnyScreenDef[] => [WeekReportsScreenDef],
    },
    project: {
      label: 'Итог проекта',
      description: 'Итог проекта, где стоит цель, за ту же неделю.',
      to: (): readonly AnyScreenDef[] => [WeekReportsScreenDef],
    },
    department: {
      label: 'Итог подразделения',
      description: 'Итог подразделения, где стоит цель, за ту же неделю.',
      to: (): readonly AnyScreenDef[] => [WeekReportsScreenDef],
    },
    upper: {
      label: 'На уровень выше',
      description:
        'Итог того, внутри чего стоит это место, за ту же неделю; проект это или подразделение, неизвестно.',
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
    companyDeeds: {
      label: 'Неделя компании из дел',
      description:
        'Названо и то, что не двигалось; шапка — из счёта, а не из строк.',
      params: { day: BEFORE },
      data: {
        name: 'u7-dev',
        week: { ...MOVED, report: WEEK_EXAMPLES.companyDeeds },
        empty: false,
        inside: { kind: 'projects', summaryId: ID },
        earlier: BEFORE,
        later: AFTER,
      },
    },
    projectDeeds: {
      label: 'Неделя проекта из дел',
      description: 'Цели по состояниям, у одной записей нет; помеха с днём.',
      params: { projectId: ID },
      data: {
        name: 'Разработка бота u7-dev',
        week: { ...MOVED, report: WEEK_EXAMPLES.projectDeeds },
        empty: false,
        inside: { kind: 'goals', summaryId: ID },
        above: { kind: 'company' },
        earlier: BEFORE,
      },
    },
    goalDeeds: {
      label: 'Неделя цели из дел',
      description: 'Вложенных нет — ниже некуда.',
      params: { projectId: ID },
      data: {
        name: 'Код-ревью и парное программирование',
        week: { ...MOVED, report: WEEK_EXAMPLES.goalDeeds },
        empty: false,
        above: { kind: 'project', projectId: ID },
        earlier: BEFORE,
      },
    },
    quietDeeds: {
      label: 'Тихая неделя',
      description: 'Ничего не двигалось, но видно, что стоит.',
      params: { polisId: ID },
      data: {
        name: 'Школа',
        week: { ...MOVED, told: undefined, report: WEEK_EXAMPLES.quietDeeds },
        empty: false,
        inside: { kind: 'goals', summaryId: ID },
        above: { kind: 'company' },
        earlier: BEFORE,
      },
    },
    rowless: {
      label: 'Строк нет, а неделя не тихая',
      description: 'Её могли не собрать: «записей нет» не говорим.',
      params: { day: BEFORE },
      data: {
        name: 'u7-dev',
        week: { ...MOVED, report: WEEK_EXAMPLES.rowless },
        empty: false,
        earlier: BEFORE,
      },
    },
    insideDepartment: {
      label: 'Цель подразделения',
      description: 'Вверх — к подразделению.',
      params: { projectId: ID },
      data: {
        name: 'Набор',
        week: { ...MOVED, report: WEEK_EXAMPLES.goalDeeds },
        empty: false,
        above: { kind: 'department', polisId: ID },
        earlier: BEFORE,
      },
    },
    insideUpper: {
      label: 'Проект внутри другого',
      description: 'Проект над ним или подразделение, неизвестно.',
      params: { polisId: ID },
      data: {
        name: 'Весенний поток',
        week: { ...MOVED, report: WEEK_EXAMPLES.quietDeeds },
        empty: false,
        inside: { kind: 'goals', summaryId: ID },
        above: { kind: 'upper', polisId: ID },
        earlier: BEFORE,
      },
    },
    innerProjects: {
      label: 'Проект, внутри которого проекты',
      description: 'Своё и проекты внутри: вниз — двумя кнопками.',
      params: { polisId: ID },
      data: {
        name: 'Школа',
        week: {
          ...MOVED,
          report: {
            ...WEEK_EXAMPLES.goalDeeds,
            due: undefined,
            deeds: {
              groups: [{ step: 'started', goals: [{ name: 'Анкеты' }] }],
              projects: [
                {
                  name: 'Весенний поток',
                  state: { step: 'submitted' },
                  blockers: 2,
                },
              ],
            },
          },
        },
        empty: false,
        inside: { kind: 'both', summaryId: ID },
        above: { kind: 'company' },
        earlier: BEFORE,
        later: AFTER,
      },
    },
    missing: {
      label: 'За эту неделю итога нет',
      description: 'Перешли с итога другой ступени; другая неделя не открыта.',
      params: { projectId: ID, day: '2027-01-03', from: '2026-12-28' },
      data: {
        name: 'Сайт пекарни',
        empty: false,
        missing: '28 декабря – 3 января',
        above: { kind: 'company' },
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
