import type { GoalCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { goalRow, openTasks, taskRow, unreadOf } from './deed-rows';
import type { NestedGoal } from './goal.types';
import { goalsInOrder } from './goals-in-order';
import { pageOf } from './page-of';
import type { ListedTask } from './task.types';
import { taskCount } from './task-words';

type Data = DataOf<typeof GoalCardScreenDef>;
type Deed = NonNullable<Data['deeds']>[number];
type Inside = Pick<Data, 'deeds' | 'page' | 'more' | 'tasks' | 'unread'>;

/** Закрытая цель — после задач: впереди то, где ещё есть чей-то ход. */
const goalDeeds = (
  goals: readonly NestedGoal[],
  reader: string | undefined,
): { open: Deed[]; closed: Deed[] } => {
  const all = goalsInOrder(goals).map(
    (goal): Deed => ({
      ...goalRow(goal, goals, reader),
      group: goal.state === 'open' ? 'goals' : 'closedGoals',
    }),
  );
  return {
    open: all.filter(({ group }) => group === 'goals'),
    closed: all.filter(({ group }) => group === 'closedGoals'),
  };
};

/** Страница дел внутри цели; `undefined` — не прочиталось, а не пусто. */
export const goalInside = (
  goals: readonly NestedGoal[] | undefined,
  tasks: readonly ListedTask[] | undefined,
  { page, reader }: { page?: number | undefined; reader?: string | undefined },
): Inside => {
  const { open, closed } = goalDeeds(goals ?? [], reader);
  const tasksOpen = openTasks(tasks ?? []).map(
    (task, index): Deed => ({
      ...taskRow(task, index, reader),
      group: 'tasks',
    }),
  );
  const { items: deeds, place } = pageOf([...open, ...tasksOpen, ...closed], {
    page,
  });
  const count = taskCount(tasks ?? []);
  return {
    ...(deeds.length === 0 ? {} : { deeds }),
    ...place,
    ...(count === undefined ? {} : { tasks: count }),
    ...unreadOf(goals, tasks),
  };
};
