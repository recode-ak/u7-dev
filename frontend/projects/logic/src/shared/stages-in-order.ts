import type { StageCardScreenDef } from '@u7-dev/ui';
import type { ParamsOf } from 'dmg-ui';
import { byDue } from './by-due';

type Order = NonNullable<ParamsOf<typeof StageCardScreenDef>['order']>;
type State = 'next' | 'started' | 'submitted' | 'accepted';
type Sortable = { readonly state: State; readonly due?: string | undefined };

/** Чем меньше, тем раньше: сперва то, что ждёт решения. */
const PRIORITY: Record<State, number> = {
  submitted: 0,
  started: 1,
  next: 2,
  accepted: 3,
};

/** Равные остаются в порядке плана: сортировка устойчива. */
export const stagesInOrder = <S extends Sortable>(
  stages: readonly S[],
  order: Order = 'priority',
): readonly S[] => {
  if (order === 'plan') return stages;
  if (order === 'priority') {
    return stages.toSorted((a, b) => PRIORITY[a.state] - PRIORITY[b.state]);
  }
  return stages.toSorted(byDue);
};
