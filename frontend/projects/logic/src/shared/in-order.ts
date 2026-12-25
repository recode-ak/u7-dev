import type { ListProjectsUcDef } from '@u7-dev/domain/projects/contract';
import type { ProjectCardScreenDef } from '@u7-dev/ui';
import type { OutputOf } from 'dmg-core';
import type { ParamsOf } from 'dmg-ui';
import { byDue } from './by-due';

type Order = NonNullable<ParamsOf<typeof ProjectCardScreenDef>['order']>;
type Sortable = Pick<
  OutputOf<typeof ListProjectsUcDef>[number],
  'state' | 'due' | 'progress'
>;

/** Чем меньше, тем раньше: сперва те, где есть что принять, закрытые внизу. */
const priority = ({ state, progress }: Sortable) =>
  state !== 'open' ? 2 : progress.submitted > 0 ? 0 : 1;

/** Равные остаются в порядке заведения: так и список, и листание. */
export const inOrder = <P extends Sortable>(
  projects: readonly P[],
  order: Order = 'priority',
): readonly P[] => {
  if (order === 'since') return projects;
  if (order === 'due') return projects.toSorted(byDue);
  return projects.toSorted((a, b) => priority(a) - priority(b));
};
