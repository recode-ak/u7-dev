import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { ListDaySummariesUcDef } from '@u7-dev/domain/reports/contract';
import {
  DaySummariesScreenDef,
  ReportPartsScreenDef,
  WeekReportsScreenDef,
} from '@u7-dev/ui';
import { type OutputOf, ok } from 'dmg-core';
import { Trace } from 'dmg-core/app';
import { testUuid } from 'dmg-core/testing';
import type { Address } from 'dmg-ui';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import * as v from 'valibot';
import { MANAGER, NOW, POLIS_ID, projectsKit } from '../projects-kit.fixture';

// Итоги дня компании, как их отдаёт polis, и ходьба по экранам кнопками.

export type Summary = OutputOf<
  typeof ListDaySummariesUcDef
>['summaries'][number];
export type Said = NonNullable<Summary['deeds']>;
export type ProjectRow = NonNullable<Said['projects']>[number];
type GoalRow = NonNullable<Said['goals']>[number];

export const DAY = '2026-12-22';
/** Пять утра 23 декабря в Уральске: конец дня 22-го. */
export const END = Date.UTC(2026, 11, 23);
export const HOUR = 60 * 60 * 1000;
export const COMPANY = { polisId: POLIS_ID, name: 'u7-dev' };
export const OWN = { polisId: testUuid('own'), name: 'Сайт пекарни' };

/** Проект, внутри которого стоит «Сайт пекарни». */
export const OUTER = { polisId: testUuid('outer'), name: 'Торговый дом' };
const OWN_ONLY = { polisId: OWN.polisId };

export const goalOf = (name: string) => ({ projectId: testUuid(name), name });
export const stateOf = (step: string) => ({ step, at: NOW });
export const earlier = (step: string) => ({
  ...stateOf(step),
  earlier: true as const,
});
export const goalRow = (
  name: string,
  step: string,
  over: Partial<GoalRow> = {},
): GoalRow => ({ goal: goalOf(name), state: stateOf(step), count: 1, ...over });

/** Итог за 22 декабря; о ком — в `over`, без него — о самой компании. */
export const summaryOf = (over: Partial<Summary> = {}): Summary => ({
  id: testUuid('company'),
  polis: COMPANY,
  day: DAY,
  from: END - 24 * HOUR,
  to: END,
  timeZone: 'Asia/Oral',
  made: 'deeds',
  missed: 0,
  deeds: {},
  ...over,
});

export const ASKED = v.object({
  polisId: v.optional(v.string()),
  goalId: v.optional(v.string()),
  from: v.string(),
  to: v.string(),
});

/** Карточка проекта со своей компанией; кто над ним — в `over`. */
export const polisCard = (
  over: Partial<OutputOf<typeof GetPolisUcDef>> = {},
): OutputOf<typeof GetPolisUcDef> => ({
  ...OWN,
  kind: 'project',
  enrollmentOpen: false,
  since: NOW,
  leader: { personId: MANAGER },
  members: [],
  inside: [],
  ...over,
});

/** polis с этими итогами: отдаёт, как и он, по цели, по полису и по дням. */
export const polisWith = (...summaries: readonly Summary[]) => {
  const made = projectsKit();
  made.kit.ucs.answer(ListDaySummariesUcDef, ({ input }) => {
    const { polisId, goalId, from, to } = v.parse(ASKED, input);
    return ok({
      summaries: summaries.filter(
        ({ polis, goal, day }) =>
          (goalId === undefined
            ? polis.polisId === polisId
            : goal?.projectId === goalId) &&
          day >= from &&
          day <= to,
      ),
      upTo: NOW,
    });
  });
  made.kit.ucs.answer(GetPolisUcDef, ok(polisCard()));
  return made;
};
export type Kit = ReturnType<typeof projectsKit>['kit'];

export const open = (kit: Kit, address: Address) =>
  kit.runtime.open(address, RuntimeKit.options({}));

/** Что на экране дня: данные и имена кнопок. */
export const dayAt = async (
  kit: Kit,
  params: Parameters<typeof DaySummariesScreenDef.at>[0] = {},
) => {
  const view = (await open(kit, DaySummariesScreenDef.at(params))).view();
  return {
    data: v.parse(DaySummariesScreenDef.data, view.data),
    names: view.actions.map(({ name }) => name),
  };
};
export const partsAt = async (
  kit: Kit,
  params: Parameters<typeof ReportPartsScreenDef.at>[0],
) =>
  v.parse(
    ReportPartsScreenDef.data,
    (await open(kit, ReportPartsScreenDef.at(params))).view().data,
  );

/** Нажать кнопку; куда привело — адресом. */
export const press = async (
  kit: Kit,
  address: Address,
  action: string,
  input: Readonly<Record<string, unknown>> = {},
): Promise<Address> => {
  const screen = await open(kit, address);
  const done = await screen.act({
    action,
    input,
    revision: screen.view().revision,
    confirmed: true,
    trace: Trace.fromRequest({ requestId: 'r-1' }),
  });
  if (!('address' in done)) throw new Error(`не перешли: ${done.kind}`);
  const { screen: to, params } = done.address;
  if (to.endsWith(`/${ReportPartsScreenDef.name}`)) {
    return ReportPartsScreenDef.at(
      v.parse(ReportPartsScreenDef.params, params),
    );
  }
  if (to.endsWith(`/${WeekReportsScreenDef.name}`)) {
    return WeekReportsScreenDef.at(
      v.parse(WeekReportsScreenDef.params, params),
    );
  }
  return DaySummariesScreenDef.at(
    v.parse(DaySummariesScreenDef.params, params),
  );
};

/** Чья цель и куда ведёт «вверх»: сама карточка, имя кнопки и чей итог. */
export const GOAL_ABOVE = [
  ['наш полис', { polis: COMPANY }, 'company', {}],
  // Свой полис узнаём по id: вид ему не указ.
  [
    'наш полис, каким бы вид ни пришёл',
    { polis: { ...COMPANY, kind: 'department' } },
    'company',
    {},
  ],
  ['проект', { polis: { ...OWN, kind: 'project' } }, 'project', OWN_ONLY],
  [
    'подразделение',
    { polis: { ...OWN, kind: 'department' } },
    'department',
    OWN_ONLY,
  ],
  [
    'другая компания',
    { polis: { ...OWN, kind: 'company' } },
    'upper',
    OWN_ONLY,
  ],
  ['вида нет', { polis: OWN }, 'upper', OWN_ONLY],
  ['вид незнакомый', { polis: { ...OWN, kind: 'guild' } }, 'upper', OWN_ONLY],
] as const;

/** Полис, чей итог открыт: кто над ним в его карточке. */
export const POLIS_ABOVE = [
  ['над ним наша компания', { parent: COMPANY }, 'company', {}],
  ['над ним другой', { parent: OUTER }, 'upper', { polisId: OUTER.polisId }],
  ['над ним никого', {}, 'company', {}],
] as const;

/** Дела компании, какими их видит экран. */
export const companyDeeds = async (deeds: Said) => {
  const { kit } = polisWith(summaryOf({ deeds }));
  const { summary } = (await dayAt(kit)).data;
  if (summary?.kind !== 'deeds') throw new Error(`не дела: ${summary?.kind}`);
  return summary.deeds;
};
