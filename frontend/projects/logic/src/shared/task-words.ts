import { TASK_CLOSED, TASK_ENDS, TASK_TURN } from '@u7-dev/ui';
import { taskActions } from 'open-polis/tasks-ui';
import type { Task } from './task.types';

type Worded = Omit<Task, 'goal'>;
type Counted = Pick<Task, 'state'> & { readonly closed?: unknown };

/** Ждёт, кто возьмёт; у агента и приложения ход свой. */
export const isNobodys = ({ agent, app, vacant, assignee }: Worded): boolean =>
  !agent && app === undefined && (vacant || assignee === undefined);

/** Ждёт читателя: предложена ему, и взять её он ещё может. */
export const isOffered = (task: Worded, reader: string | undefined): boolean =>
  taskActions(task, reader).take;

/** Чей ход, а у закрытой — чем кончилась; `short` укорачивает имя для кнопки. */
export const taskWords = (
  task: Worded,
  reader: string | undefined,
  short = (name: string) => name,
): string => {
  const { state, closed, agent, app, vacant, assignee } = task;
  if (closed !== undefined) return TASK_ENDS.get(state) ?? TASK_CLOSED;
  if (agent) return TASK_TURN.agent;
  if (app !== undefined) return TASK_TURN.app;
  if (isOffered(task, reader)) return TASK_TURN.offered;
  if (vacant || assignee === undefined) return TASK_TURN.nobody;
  const { personId, name } = assignee.person;
  return personId === reader
    ? TASK_TURN.reader
    : TASK_TURN.person(name === undefined ? name : short(name));
};

/**
 * Сделанные из открытых и сделанных: отменённые, отказанные и ставшие целью
 * никто уже не сделает. Считать нечего — `undefined`.
 */
export const taskCount = (
  tasks: readonly Counted[],
): { done: number; total: number } | undefined => {
  const open = tasks.filter(({ closed }) => closed === undefined).length;
  const done = tasks.filter(
    ({ closed, state }) => closed !== undefined && state === 'done',
  ).length;
  return open + done === 0 ? undefined : { done, total: open + done };
};
