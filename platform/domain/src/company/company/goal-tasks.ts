import type { InputOf } from 'dmg-core';
import type { SyncAppTasksUcDef } from '../../projects/contract';

type Person = { readonly personId: string };

/** Ход вложенной цели — что из ответа open-polis нужно правилам. */
type GoalMoves = {
  readonly state: 'open' | 'completed' | 'stopped';
  readonly step: 'next' | 'started' | 'submitted' | 'accepted' | 'done';
  readonly submission?: { readonly at: number } | undefined;
  readonly returned?: { readonly at: number; readonly by: Person } | undefined;
};

/** Цель, которая ждёт приёмки или доделки. */
export type AwaitingGoal = GoalMoves & {
  readonly projectId: string;
  readonly name: string;
  readonly manager: Person;
  readonly managerLeft: boolean;
  /** Кто вправе принять сейчас; решает open-polis. Пусто — некому. */
  readonly acceptors: readonly Person[];
};

/** Задача, какой её ждёт open-polis. */
export type GoalTask = InputOf<typeof SyncAppTasksUcDef>['items'][number];

/** Виды задач о целях: имена в open-polis, карточка находится по ним. */
export const GoalTaskKind = {
  accept: 'projects.acceptGoal',
  rework: 'projects.reworkGoal',
} as const;

export type GoalTasks = Readonly<
  Record<keyof typeof GoalTaskKind, readonly GoalTask[]>
>;

/** Имя цели бывает длиной во весь предел строки open-polis, 500 знаков. */
const NAME_ROOM = 400;
const short = (name: string) =>
  name.length > NAME_ROOM ? `${name.slice(0, NAME_ROOM).trimEnd()}…` : name;

const isWaiting = ({ state, step }: GoalMoves) =>
  state === 'open' && step === 'submitted';
const isBack = ({ state, step, returned }: GoalMoves) =>
  state === 'open' && step === 'started' && returned !== undefined;

/**
 * Кого ждут цели компании. Место — её «Текущие», а не сама цель: открытая
 * внутри цели не дала бы её закрыть, а закрыть задачу человек не может.
 */
export const goalTasks = (
  goals: readonly AwaitingGoal[],
  { polisId }: { readonly polisId: string },
): GoalTasks => {
  const task = (
    what: string,
    { projectId, name }: AwaitingGoal,
    people: readonly Person[],
    since: number,
  ): GoalTask => ({
    key: projectId,
    text: `${what} «${short(name)}»`,
    refs: { projectId },
    personIds: people.map(({ personId }) => personId),
    polisId,
    since,
  });
  return {
    accept: goals.flatMap((goal) =>
      isWaiting(goal) && goal.submission && goal.acceptors.length > 0
        ? [task('Прими цель', goal, goal.acceptors, goal.submission.at)]
        : [],
    ),
    // Вернул тот, кто ведёт, — он и так знает.
    rework: goals.flatMap((goal) =>
      isBack(goal) &&
      goal.returned &&
      !goal.managerLeft &&
      goal.returned.by.personId !== goal.manager.personId
        ? [task('Доделай цель', goal, [goal.manager], goal.returned.at)]
        : [],
    ),
  };
};

/**
 * Сделано ли то, о чём просила открытая задача; нет — она ещё ждёт или больше
 * не нужна: цель остановили или её закрыло приложение. Другое `since` — задача
 * о прошлой сдаче или прошлом возврате.
 */
export const isGoalTaskDone = (
  kind: keyof typeof GoalTaskKind,
  goal: GoalMoves,
  since: number,
): boolean => {
  if (goal.step === 'accepted') return true;
  if (kind === 'accept') {
    return isWaiting(goal) ? goal.submission?.at !== since : isBack(goal);
  }
  return isBack(goal) ? goal.returned?.at !== since : isWaiting(goal);
};
