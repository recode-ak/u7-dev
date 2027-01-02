import type { NestedGoal } from './goal.types';
import { goalLine, goalWords } from './goal-words';
import { namedLine, shortName } from './named-line';
import type { ListedTask } from './task.types';
import { taskWords } from './task-words';

type Reader = string | undefined;

/** По знаку видно, что это цель, а не задача. */
export const GOAL_MARK = '🎯 ';

/** Цель строкой; номер — по плану, поэтому нужны и соседи. */
export const goalRow = (
  goal: NestedGoal,
  plan: readonly NestedGoal[],
  reader: Reader,
) => {
  const number = plan.indexOf(goal) + 1;
  return {
    id: goal.projectId,
    number,
    name: goal.name,
    words: goalWords(goal, reader),
    line: goalLine(number, goal, reader, GOAL_MARK),
  };
};

export const openTasks = (
  tasks: readonly ListedTask[],
): readonly ListedTask[] => tasks.filter(({ closed }) => closed === undefined);

/** Открытая задача строкой: номер в плане бывает только у цели. */
export const taskRow = (
  task: Omit<ListedTask, 'goal'>,
  reader: Reader,
  mark = '– ',
) => ({
  id: task.taskId,
  name: task.text,
  words: taskWords(task, reader),
  line: namedLine(task.text, taskWords(task, reader, shortName), mark),
});

/** Чего не прочитать; прочитано всё — поля нет. */
export const unreadOf = (goals: unknown, tasks: unknown) => {
  const unread = [
    ...(goals === undefined ? (['goals'] as const) : []),
    ...(tasks === undefined ? (['tasks'] as const) : []),
  ];
  return unread.length === 0 ? {} : { unread };
};
