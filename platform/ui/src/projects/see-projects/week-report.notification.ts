import { CompanyEvents } from '@u7-dev/domain/company/contract';
import { ListWeeksUcDef } from '@u7-dev/domain/reports/contract';
import { NotificationDef } from 'dmg-ui';
import * as v from 'valibot';
import { DaySummariesScreenDef } from './day-summaries.screen';
import { SummaryBlockers } from './summary-blockers.fields';
import {
  CARRIED_EXAMPLE,
  WEEK_EXAMPLES,
  WeekReport,
} from './week-report.fields';
import { WeekReportsScreenDef } from './week-reports.screen';

const WITHOUT_DAY = {
  companyId: '7b8f7a34-2f0d-4a53-9a43-2f1f4f0f2a10',
  personId: 'c0a4f9be-54d6-4b2b-8f0e-6f3a9f1d7e21',
  from: '2026-12-28',
  to: '2027-01-03',
} as const;
const PAYLOAD = {
  ...WITHOUT_DAY,
  lastDay: {
    summaryId: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
    day: '2027-01-03',
  },
} as const;

/** «Итог недели» — каждому организатору компании, когда собран. */
export const WeekReportNotificationDef = NotificationDef.define({
  name: 'weekReport',
  label: 'Итог недели',
  description: 'Что сделано за неделю по проектам компании и что мешает.',
  event: CompanyEvents.weekAnnounced,
  recipients: { from: 'payload', fields: ['personId'] },
  audience: ['Организаторам компании, и руководителю'],
  reads: [ListWeeksUcDef],
  data: v.object({
    words: v.pipe(v.string(), v.description('Дни недели, словами')),
    report: v.pipe(
      v.optional(WeekReport),
      v.description('Итог; нет — polis не ответил'),
    ),
    carried: v.pipe(
      SummaryBlockers,
      v.description('Что мешает с прошлых недель; в эту о нём молчали'),
    ),
  }),
  links: () => [
    { screen: WeekReportsScreenDef, label: 'Подробнее' },
    { screen: DaySummariesScreenDef, label: 'Итог дня' },
  ],
  examples: {
    usual: {
      label: 'Два проекта',
      description: 'Последний день недели — кнопкой.',
      payload: PAYLOAD,
      data: {
        words: '28 декабря – 3 января',
        report: WEEK_EXAMPLES.company,
        carried: { shown: [], more: 0 },
      },
    },
    carried: {
      label: 'Один проект молчит',
      description: 'Его прежняя помеха видна; о дне уже сказали раньше.',
      payload: WITHOUT_DAY,
      data: {
        words: '28 декабря – 3 января',
        report: {
          ...WEEK_EXAMPLES.company,
          rows: [WEEK_EXAMPLES.company.rows[1]],
          moreRows: 3,
          other: undefined,
        },
        carried: CARRIED_EXAMPLE,
      },
    },
    deeds: {
      label: 'Из дел',
      description: 'Проекты по состояниям, счёт компании — шапкой.',
      payload: PAYLOAD,
      data: {
        words: '28 декабря – 3 января',
        report: WEEK_EXAMPLES.companyDeeds,
        carried: { shown: [], more: 0 },
      },
    },
    unread: {
      label: 'Итог не прочитать',
      description: 'polis замолчал между отметкой и сообщением.',
      payload: PAYLOAD,
      data: {
        words: '28 декабря – 3 января',
        carried: { shown: [], more: 0 },
      },
    },
  },
});
