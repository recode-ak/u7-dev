import { TASK_CLOSED, TASK_ENDS, TASK_TURN } from '@u7-dev/ui';
import type { Task } from './task.types';

type Worded = Pick<Task, 'state' | 'vacant'> & {
  readonly agent?: Task['agent'];
  readonly app?: unknown;
  readonly assignee?: Task['assignee'];
  readonly closed?: unknown;
};

/** Чей ход, а у закрытой — чем кончилась; `short` укорачивает имя для кнопки. */
export const taskWords = (
  { state, closed, agent, app, vacant, assignee }: Worded,
  reader: string | undefined,
  short = (name: string) => name,
): string => {
  if (closed !== undefined) return TASK_ENDS.get(state) ?? TASK_CLOSED;
  if (agent) return TASK_TURN.agent;
  if (app !== undefined) return TASK_TURN.app;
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
  tasks: readonly Pick<Worded, 'state' | 'closed'>[],
): { done: number; total: number } | undefined => {
  const open = tasks.filter(({ closed }) => closed === undefined).length;
  const done = tasks.filter(
    ({ closed, state }) => closed !== undefined && state === 'done',
  ).length;
  return open + done === 0 ? undefined : { done, total: open + done };
};
