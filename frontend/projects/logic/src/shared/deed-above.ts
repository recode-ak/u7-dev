import type { GoalCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import type { NestedGoal } from './goal.types';

/** Прямая внешняя сама стоит внутри чего-то — значит, она цель, а не проект. */
export const aboveOf = (
  within: NestedGoal['within'],
): Pick<DataOf<typeof GoalCardScreenDef>, 'above'> => {
  const direct = within.at(-1);
  if (direct === undefined) return {};
  const { projectId } = direct;
  const outer = within.at(-2);
  return {
    above:
      outer === undefined
        ? { projectId }
        : { goalId: outer.projectId, projectId },
  };
};
