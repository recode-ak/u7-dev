import type { ListProjectsUcDef } from '@u7-dev/domain/projects/contract';
import type { ProjectCardScreenDef } from '@u7-dev/ui';
import type { OutputOf } from 'dmg-core';
import type { ParamsOf } from 'dmg-ui';
import { byDue } from './by-due';
import { closedLast } from './closed-last';

type Order = NonNullable<ParamsOf<typeof ProjectCardScreenDef>['order']>;
type Sortable = Pick<
  OutputOf<typeof ListProjectsUcDef>[number],
  'state' | 'due' | 'goals'
>;

/** Чем меньше, тем раньше: сперва те, где есть что принять. */
const priority = ({ goals }: Sortable) => ((goals?.submitted ?? 0) > 0 ? 0 : 1);

/** Закрытые внизу при любом порядке; равные остаются в порядке заведения. */
export const inOrder = <P extends Sortable>(
  projects: readonly P[],
  order: Order = 'priority',
): readonly P[] => {
  if (order === 'since') return closedLast(projects);
  if (order === 'due') return closedLast(projects.toSorted(byDue));
  return closedLast(projects.toSorted((a, b) => priority(a) - priority(b)));
};
