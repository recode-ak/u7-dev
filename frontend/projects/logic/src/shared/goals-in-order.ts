import type { GoalCardScreenDef } from '@u7-dev/ui';
import type { ParamsOf } from 'dmg-ui';
import { byDue } from './by-due';
import { closedLast } from './closed-last';
import type { NestedGoal } from './goal.types';

type Order = NonNullable<ParamsOf<typeof GoalCardScreenDef>['order']>;
type Sortable = Pick<NestedGoal, 'state' | 'step' | 'due'>;

/** Чем меньше, тем раньше: сперва то, что ждёт решения. */
const OPEN: Record<NestedGoal['step'], number> = {
  submitted: 0,
  started: 1,
  next: 2,
  accepted: 3,
  done: 3,
};

/** Закрытые внизу; недоделанное — раньше сделанного. */
const priority = ({ state, step }: Sortable) =>
  state === 'open' ? OPEN[step] : state === 'stopped' ? 4 : 5;

/** Закрытые внизу, кроме порядка плана; равные — как в плане. */
export const goalsInOrder = <G extends Sortable>(
  goals: readonly G[],
  order: Order = 'priority',
): readonly G[] => {
  if (order === 'plan') return goals;
  if (order === 'priority') {
    return goals.toSorted((a, b) => priority(a) - priority(b));
  }
  return closedLast(goals.toSorted(byDue));
};
