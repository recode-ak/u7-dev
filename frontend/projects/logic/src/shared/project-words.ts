import type { ListProjectsUcDef } from '@u7-dev/domain/projects/contract';
import { GOAL_STEPS } from '@u7-dev/ui';
import type { OutputOf } from 'dmg-core';

type Project = Pick<
  OutputOf<typeof ListProjectsUcDef>[number],
  'state' | 'goals'
>;

const CLOSED = { completed: 'выполнен', stopped: 'остановлен' } as const;

/** Чего ждут открытые цели, нули не в счёт; закрытый проект — чем кончился. */
export const projectWords = ({ state, goals }: Project): string | undefined => {
  if (state !== 'open') return CLOSED[state];
  if (goals === undefined) return undefined;
  const { accepted, done, submitted, started, total } = goals;
  const counts = [
    [GOAL_STEPS.submitted.many, submitted],
    [GOAL_STEPS.started.many, started],
    // Остановленных в `total` нет, остальные названы счётом.
    [GOAL_STEPS.next.many, total - accepted - done - submitted - started],
  ] as const;
  const said = counts.filter(([, count]) => count > 0);
  if (said.length === 0) return undefined;
  return said.map(([step, count]) => `${step}: ${count}`).join(', ');
};
