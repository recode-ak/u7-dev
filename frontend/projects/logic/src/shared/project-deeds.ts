import type { ProjectCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { goalRow, openTasks, taskRow, unreadOf } from './deed-rows';
import type { NestedGoal } from './goal.types';
import { goalsInOrder } from './goals-in-order';
import { pageOf } from './page-of';
import type { ListedTask } from './task.types';
import { taskCount } from './task-words';

type Data = DataOf<typeof ProjectCardScreenDef>;
type Deed = NonNullable<Data['deeds']>[number];
type Inside = Pick<
  Data,
  'deeds' | 'moreTasks' | 'page' | 'more' | 'finished' | 'unread'
>;

/** Целей на странице меньше, чем в списках: под каждой ещё и её задачи. */
const GOALS = 6;
/** Задач прямо в проекте и задач под целью. */
const TASKS = 8;
const TASKS_OF_GOAL = 3;

const inside = (tasks: readonly ListedTask[], goalId: string) =>
  tasks.filter(({ goal }) => goal?.projectId === goalId);

/** Сколько не поместилось; поместились все — поля нет. */
const rest = (all: readonly unknown[], shown: number) =>
  all.length > shown ? { moreTasks: all.length - shown } : {};

const tasksOfGoal = (
  tasks: readonly ListedTask[],
  reader: string | undefined,
): Pick<Deed, 'tasks' | 'moreTasks'> => {
  if (tasks.length === 0) return {};
  return {
    tasks: tasks.slice(0, TASKS_OF_GOAL).map((task, index) => {
      const { name, words } = taskRow(task, index, reader);
      return { name, words };
    }),
    ...rest(tasks, TASKS_OF_GOAL),
  };
};

/** Закрытые цели проекта и задачи в нём и в его целях; снятые не в счёт. */
const finishedOf = (
  goals: readonly NestedGoal[],
  tasks: readonly ListedTask[],
  projectId: string,
): Pick<Data, 'finished'> => {
  const ours = new Set([projectId, ...goals.map((goal) => goal.projectId)]);
  const closed = goals.filter(({ state }) => state === 'completed').length;
  const done =
    taskCount(tasks.filter(({ goal }) => goal && ours.has(goal.projectId)))
      ?.done ?? 0;
  if (closed + done === 0) return {};
  return {
    finished: {
      ...(closed === 0 ? {} : { goals: closed }),
      ...(done === 0 ? {} : { tasks: done }),
    },
  };
};

/**
 * Что внутри открытого проекта: задачи прямо в нём — на первой странице, цели
 * страницами. `undefined` — не прочиталось, а не пусто.
 */
export const projectInside = (
  goals: readonly NestedGoal[] | undefined,
  tasks: readonly ListedTask[] | undefined,
  {
    projectId,
    page,
    reader,
  }: {
    projectId: string;
    page?: number | undefined;
    reader?: string | undefined;
  },
): Inside => {
  const plan = goals ?? [];
  const open = openTasks(tasks ?? []);
  const going = goalsInOrder(plan.filter(({ state }) => state === 'open'));
  const { items, place } = pageOf(going, { page, size: GOALS });
  const own = (place.page ?? 1) === 1 ? inside(open, projectId) : [];
  const deeds: Deed[] = [
    ...own.slice(0, TASKS).map(
      (task, index): Deed => ({
        ...taskRow(task, index, reader),
        group: 'tasks',
      }),
    ),
    ...items.map(
      (goal): Deed => ({
        ...goalRow(goal, plan, reader),
        group: 'goals',
        ...tasksOfGoal(inside(open, goal.projectId), reader),
      }),
    ),
  ];
  return {
    ...(deeds.length === 0 ? {} : { deeds }),
    ...rest(own, TASKS),
    ...place,
    // Без целей не узнать, чьи задачи закрыты: неполное число соврало бы.
    ...(goals === undefined ? {} : finishedOf(goals, tasks ?? [], projectId)),
    ...unreadOf(goals, tasks),
  };
};
