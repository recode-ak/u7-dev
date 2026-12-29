import type { ListDaySummariesUcDef } from '@u7-dev/domain/reports/contract';
import type { SummaryBlockers } from '@u7-dev/ui';
import type { OutputOf } from 'dmg-core';

export type DaySummary = OutputOf<
  typeof ListDaySummariesUcDef
>['summaries'][number];
type Blocker = NonNullable<DaySummary['words']['blockers']>[number];

/** Где мешает; там же, о чём сам итог, — не повторяем. */
const placeOf = (
  { polis, goal }: Blocker,
  about: DaySummary,
): { readonly place?: string } => {
  if (goal !== undefined) {
    return goal.projectId === about.goal?.projectId ? {} : { place: goal.name };
  }
  return polis.polisId === about.polis.polisId ? {} : { place: polis.name };
};

/** Помехи итога; «возможно, снятые» — после живых. */
export const summaryBlockers = (summary: DaySummary): SummaryBlockers => {
  const { blockers = [], moreBlockers = 0 } = summary.words;
  const shown = blockers.map((blocker) => ({
    text: blocker.text,
    ...placeOf(blocker, summary),
    maybeCleared: blocker.maybeCleared !== undefined,
  }));
  return {
    shown: [
      ...shown.filter(({ maybeCleared }) => !maybeCleared),
      ...shown.filter(({ maybeCleared }) => maybeCleared),
    ],
    more: moreBlockers,
  };
};
