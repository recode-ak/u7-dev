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
  'deeds' | 'moreTasks' | 'page' | 'more' | 'finished' | 'beyond' | 'unread'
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
    tasks: tasks.slice(0, TASKS_OF_GOAL).map((task) => {
      const { name, words } = taskRow(task, reader);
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

/** Открытые цели прямо внутри этой; нет ни одной — поля нет. */
const insideOf = ({ goals }: NestedGoal): Pick<Deed, 'inside'> => {
  if (goals === undefined) return {};
  const { total, accepted, done, submitted } = goals;
  const open = total - accepted - done;
  if (open === 0) return {};
  return { inside: { open, ...(submitted === 0 ? {} : { submitted }) } };
};

/** Открыто больше, чем помещается на карточку: остальное — «Всем деревом». */
const beyondOf = (
  plan: readonly NestedGoal[],
  open: readonly ListedTask[],
  projectId: string,
): Pick<Data, 'beyond'> => {
  const going = plan.filter(({ state }) => state === 'open');
  const isBeyond =
    going.length > GOALS ||
    inside(open, projectId).length > TASKS ||
    plan.some((goal) => {
      // Закрытой цели на карточке нет — не видно и ни одной её задачи.
      const room = goal.state === 'open' ? TASKS_OF_GOAL : 0;
      return (
        insideOf(goal).inside !== undefined ||
        inside(open, goal.projectId).length > room
      );
    });
  return isBeyond ? { beyond: true } : {};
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
    ...own
      .slice(0, TASKS)
      .map((task): Deed => ({ ...taskRow(task, reader), group: 'tasks' })),
    ...items.map(
      (goal): Deed => ({
        ...goalRow(goal, plan, reader),
        group: 'goals',
        ...insideOf(goal),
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
    ...beyondOf(plan, open, projectId),
    ...unreadOf(goals, tasks),
  };
};
