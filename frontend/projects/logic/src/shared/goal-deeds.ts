import type { GoalCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import type { NestedGoal } from './goal.types';
import { goalLine, goalWords } from './goal-words';
import { goalsInOrder } from './goals-in-order';
import { namedLine, shortPerson } from './named-line';
import { pageOf } from './page-of';
import type { ListedTask } from './task.types';
import { taskCount, taskWords } from './task-words';

type Data = DataOf<typeof GoalCardScreenDef>;
type Deed = NonNullable<Data['deeds']>[number];
type Inside = Pick<Data, 'deeds' | 'page' | 'more' | 'tasks' | 'unread'>;

/** Номера целей и задач свои: по знаку видно, чей это номер. */
const GOAL_MARK = '🎯 ';

/** Закрытая цель — после задач: впереди то, где ещё есть чей-то ход. */
const goalDeeds = (
  goals: readonly NestedGoal[],
  reader: string | undefined,
): { open: Deed[]; closed: Deed[] } => {
  const deed = (goal: NestedGoal): Deed => {
    const number = goals.indexOf(goal) + 1;
    return {
      id: goal.projectId,
      group: goal.state === 'open' ? 'goals' : 'closedGoals',
      number,
      name: goal.name,
      words: goalWords(goal, reader),
      line: goalLine(number, goal, reader, GOAL_MARK),
    };
  };
  const all = goalsInOrder(goals).map(deed);
  return {
    open: all.filter(({ group }) => group === 'goals'),
    closed: all.filter(({ group }) => group === 'closedGoals'),
  };
};

const taskDeeds = (
  tasks: readonly ListedTask[],
  reader: string | undefined,
): Deed[] =>
  tasks
    .filter(({ closed }) => closed === undefined)
    .map((task, index) => {
      const number = index + 1;
      return {
        id: task.taskId,
        group: 'tasks',
        number,
        name: task.text,
        words: taskWords(task, reader),
        line: namedLine(
          task.text,
          taskWords(task, reader, shortPerson),
          `${number}. `,
        ),
      };
    });

/** Страница дел внутри цели; `undefined` — не прочиталось, а не пусто. */
export const goalInside = (
  goals: readonly NestedGoal[] | undefined,
  tasks: readonly ListedTask[] | undefined,
  { page, reader }: { page?: number | undefined; reader?: string | undefined },
): Inside => {
  const { open, closed } = goalDeeds(goals ?? [], reader);
  const all = [...open, ...taskDeeds(tasks ?? [], reader), ...closed];
  const { items: deeds, place } = pageOf(all, page);
  const count = taskCount(tasks ?? []);
  const unread = [
    ...(goals === undefined ? (['goals'] as const) : []),
    ...(tasks === undefined ? (['tasks'] as const) : []),
  ];
  return {
    ...(deeds.length === 0 ? {} : { deeds }),
    ...place,
    ...(count === undefined ? {} : { tasks: count }),
    ...(unread.length === 0 ? {} : { unread }),
  };
};
