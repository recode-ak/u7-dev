import type { Calendar } from './calendar';
import type { DeedNode, DeedTree } from './deed-tree';
import type { NestedGoal } from './goal.types';
import { goalWords } from './goal-words';
import type { ListedTask } from './task.types';
import { taskWords } from './task-words';

type Found = {
  readonly goals: readonly NestedGoal[] | undefined;
  readonly tasks: readonly ListedTask[] | undefined;
};
type Closed = NonNullable<NestedGoal['closed'] | ListedTask['closed']>;
type Ended = { readonly at: Closed['at']; readonly node: DeedNode };

/** Имена целей под местом, на любой глубине. */
const namesUnder = (
  byOuter: ReadonlyMap<string, readonly NestedGoal[]>,
  id: string,
): readonly (readonly [string, string])[] =>
  (byOuter.get(id) ?? []).flatMap(({ projectId, name }) => [
    [projectId, name] as const,
    ...namesUnder(byOuter, projectId),
  ]);

/**
 * Закрытое внутри проекта или цели на любой глубине, последнее — первым. Из
 * этих же строк и число на кнопке карточки: разойтись им не с чем.
 */
export const closedInside = (
  { goals = [], tasks = [] }: Found,
  id: string,
  calendar: Calendar,
): readonly DeedNode[] => {
  const under = new Map(
    namesUnder(
      Map.groupBy(goals, ({ goalId }) => goalId),
      id,
    ),
  );
  const isHere = (outer: string | undefined) =>
    outer === id || (outer !== undefined && under.has(outer));
  const placeOf = (outer: string | undefined) => {
    const place = outer === undefined ? undefined : under.get(outer);
    return place === undefined ? {} : { place };
  };
  const endedGoals = goals.flatMap((goal): readonly Ended[] => {
    const { projectId, goalId, name, closed } = goal;
    if (closed === undefined || !isHere(goalId)) return [];
    const words = `${goalWords(goal, undefined)} ${calendar.at(closed.at)}`;
    const node = { kind: 'goal', id: projectId, goalId, name, words } as const;
    return [
      { at: closed.at, node: { ...node, ...placeOf(goalId), inside: [] } },
    ];
  });
  const endedTasks = tasks.flatMap((task): readonly Ended[] => {
    const { taskId, text: name, goal, state, closed } = task;
    const outer = goal?.projectId;
    // Ставшая целью уже видна самой целью.
    if (closed === undefined || state === 'became' || !isHere(outer)) return [];
    const words = `${taskWords(task, undefined)} ${calendar.at(closed.at)}`;
    const node = { kind: 'task', id: taskId, name, words } as const;
    return [
      { at: closed.at, node: { ...node, ...placeOf(outer), inside: [] } },
    ];
  });
  return [...endedGoals, ...endedTasks]
    .toSorted((one, other) => other.at - one.at)
    .map(({ node }) => node);
};

/** Кнопка «Закрытые» карточки: прочиталось не всё — числа нет. */
export const closedButton = (
  found: Found,
  id: string,
  calendar: Calendar,
  { unread }: Pick<DeedTree, 'unread'>,
) => {
  const { length } = closedInside(found, id, calendar);
  if (length === 0) return {};
  return {
    hasClosed: true as const,
    ...(unread.length === 0 ? { closedCount: length } : {}),
  };
};
