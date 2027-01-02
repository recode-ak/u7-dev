import type { NestedGoal } from './goal.types';

/**
 * Ступени сверху вниз: остальные — цели внутри верхней, а сама она — проект или
 * цель из «Текущих».
 */
export const deedPath = (
  steps: NestedGoal['within'],
  top: 'project' | 'goal' = 'project',
) =>
  steps.map(({ name }, index) => ({
    kind: index === 0 ? top : ('goal' as const),
    name,
  }));
