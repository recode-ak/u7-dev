import type { NestedGoal } from './goal.types';

/** Счёт целей внутри — полем `goals`; внутри ничего — поля нет. */
export const goalCount = (goals: NestedGoal['goals']) => {
  if (goals === undefined) return {};
  const { accepted, done, submitted, started, total } = goals;
  return { goals: { accepted, done, submitted, started, total } };
};
