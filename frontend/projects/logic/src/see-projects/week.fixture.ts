import { ListWeeksUcDef } from '@u7-dev/domain/reports/contract';
import { WeekReportsScreenDef } from '@u7-dev/ui';
import { ok } from 'dmg-core';
import { testUuid } from 'dmg-core/testing';
import * as v from 'valibot';
import { NOW, POLIS_ID } from '../projects-kit.fixture';
import {
  ASKED,
  COMPANY,
  type Kit,
  open,
  polisWith,
  type Summary,
  summaryOf,
} from './company-day.fixture';
import type { Week } from './week-report';

// Недели из дел, как их отдаёт polis: 14–20 декабря собрана, сегодня — 24-е.

export type Report = Week['reports'][number];
export type WeekRow = NonNullable<Report['rows']>[number];

export const FROM = '2026-12-14';
export const TO = '2026-12-20';

/** Отчёт из дел за 14–20 декабря; прочее — в `over`. */
export const reportOf = (over: Partial<Report> = {}): Report => ({
  id: testUuid('week'),
  from: FROM,
  to: TO,
  made: 'deeds',
  at: NOW,
  ...over,
});
/** Отчёт компании: строки. */
export const rowsOf = (
  rows: readonly WeekRow[],
  over: Partial<Report> = {},
): Report => reportOf({ made: 'rows', rows: [...rows], ...over });
export const weekOf = (
  reports: readonly Report[],
  over: Partial<Week> = {},
): Week => ({ from: FROM, to: TO, reports: [...reports], days: [], ...over });

/** Чьи недели: по цели или по полису, как и спрашивают. */
export type Owned = { readonly id: string; readonly weeks: readonly Week[] };

/** polis с этими неделями, а если надо — и с итогами дней. */
export const weeksWith = (
  owned: readonly Owned[],
  ...summaries: readonly Summary[]
) => {
  const made = polisWith(...summaries);
  made.kit.ucs.answer(ListWeeksUcDef, ({ input }) => {
    const { polisId, goalId, from, to } = v.parse(ASKED, input);
    const weeks = owned.find(({ id }) => id === (goalId ?? polisId))?.weeks;
    return ok({
      weeks: (weeks ?? []).filter((one) => one.to >= from && one.from <= to),
      timeZone: 'Asia/Oral',
    });
  });
  return made;
};

/** Что на экране недели: данные и имена кнопок. */
export const weekAt = async (
  kit: Kit,
  params: Parameters<typeof WeekReportsScreenDef.at>[0] = {},
) => {
  const view = (await open(kit, WeekReportsScreenDef.at(params))).view();
  return {
    data: v.parse(WeekReportsScreenDef.data, view.data),
    names: view.actions.map(({ name }) => name),
  };
};

/** Отчёт недели, каким его видит экран: компании, а с `id` — цели или полиса. */
export const shownReport = async (
  reports: readonly Report[],
  whose: { readonly projectId?: string; readonly polisId?: string } = {},
) => {
  const id = whose.projectId ?? whose.polisId ?? POLIS_ID;
  const { kit } = weeksWith([{ id, weeks: [weekOf(reports)] }]);
  const { report } = (await weekAt(kit, whose)).data.week ?? {};
  if (report === undefined) throw new Error('отчёта на экране нет');
  return report;
};

/** Итог дня внутри недели: по нему ведёт «По дням». */
export const dayInside = (
  over: Partial<Summary> = {},
): Week['days'][number] => ({
  day: TO,
  summaries: [summaryOf({ polis: COMPANY, day: TO, ...over })],
  count: 1,
});
