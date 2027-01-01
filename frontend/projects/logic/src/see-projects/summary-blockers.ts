import type { ListDaySummariesUcDef } from '@u7-dev/domain/reports/contract';
import type { SummaryBlockers } from '@u7-dev/ui';
import type { OutputOf } from 'dmg-core';

export type DaySummary = OutputOf<
  typeof ListDaySummariesUcDef
>['summaries'][number];
type Words = NonNullable<DaySummary['words']>;
type Blocker = NonNullable<Words['blockers']>[number];
/** О ком итог: о цели или о полисе. */
export type About = {
  readonly polis?: { readonly polisId: string };
  readonly goal?: { readonly projectId: string } | undefined;
};

/** Где мешает; там же, о чём сам итог, — не повторяем. */
export const placeOf = (
  { polis, goal }: Pick<Blocker, 'polis' | 'goal'>,
  about: About,
): { readonly place?: string } => {
  if (goal !== undefined) {
    return goal.projectId === about.goal?.projectId ? {} : { place: goal.name };
  }
  return polis.polisId === about.polis?.polisId ? {} : { place: polis.name };
};

/** Помехи итога; «возможно, снятые» — после живых. */
export const summaryBlockers = (
  { blockers = [], moreBlockers = 0 }: Words,
  about: DaySummary,
): SummaryBlockers => {
  const shown = blockers.map((blocker) => ({
    text: blocker.text,
    ...placeOf(blocker, about),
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
