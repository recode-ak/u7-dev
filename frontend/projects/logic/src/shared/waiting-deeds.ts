import {
  ListAwaitingGoalsUcDef,
  ListNestedGoalsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { CurrentDeedsScreenDef, type WaitingDeedsScreenDef } from '@u7-dev/ui';
import type { DataOf, ReadPort } from 'dmg-ui';
import { answered } from './answered';
import type { NestedGoal } from './goal.types';
import { acceptorWords, goalWords, waits, waitsFor } from './goal-words';
import type { ProjectsSource } from './projects-source.types';
import type { ListedTask } from './task.types';
import { isNobodys, isOffered, openTasks, taskWords } from './task-words';

type Reader = string | undefined;
type Row = DataOf<typeof WaitingDeedsScreenDef>['deeds'][number];
/** Дело, которого ждут; кнопку ставит экран. */
type WaitingDeed = Omit<Row, 'line'>;
type Waiting = WaitingDeed & { readonly since: number };

type Found = {
  readonly goals: readonly NestedGoal[];
  readonly tasks: readonly ListedTask[];
  /** Все цели внутри целей: по ним видно, где задача; нет — не прочитать. */
  readonly nested: readonly NestedGoal[] | undefined;
};

/** Группы в том порядке, в каком их показывают. */
const GROUPS = ['yours', 'nobody', 'acceptance'] as const;

/** Своё — словом о деле: там рядом и приёмка, и задача; чужое — кто примет. */
const goalSaid = (
  goal: NestedGoal,
  reader: Reader,
): Pick<Waiting, 'group' | 'words'> => {
  if (waitsFor(goal, reader)) {
    return { group: 'yours', words: goalWords(goal, reader) };
  }
  const words = acceptorWords(goal);
  return { group: 'acceptance', ...(words === undefined ? {} : { words }) };
};

const ofGoal = (goal: NestedGoal, reader: Reader): Waiting => ({
  id: goal.projectId,
  goalId: goal.goalId,
  kind: 'goal',
  name: goal.name,
  ...goalSaid(goal, reader),
  place: goal.within.map(({ name }) => name),
  since: goal.submission?.at ?? goal.since,
});

/** Цели нет среди вложенных — значит, она верхняя. */
const placeOf = (
  { goal }: ListedTask,
  nested: Found['nested'],
): Pick<WaitingDeed, 'place'> => {
  if (goal === undefined) return { place: [CurrentDeedsScreenDef.label] };
  if (nested === undefined) return {};
  const within =
    nested.find(({ projectId }) => projectId === goal.projectId)?.within ?? [];
  return { place: [...within.map(({ name }) => name), goal.name] };
};

const ofTask = (
  task: ListedTask,
  nested: Found['nested'],
  reader: Reader,
): Waiting => ({
  id: task.taskId,
  kind: 'task',
  name: task.text,
  // Исполнитель ушёл — взять её нельзя и тому, кому её предлагали.
  ...(isOffered(task, reader)
    ? { group: 'yours', words: taskWords(task, reader) }
    : { group: 'nobody' }),
  ...placeOf(task, nested),
  since: task.since,
});

/** Сданное без приёмки и задачи, которые ждут, кто возьмёт. */
const awaited = ({ goals, tasks }: Pick<Found, 'goals' | 'tasks'>) => ({
  goals: goals.filter(waits),
  tasks: openTasks(tasks).filter(isNobodys),
});

/** Сколько дел ждут: столько же строк на их экране. */
export const waitingCount = (found: Pick<Found, 'goals' | 'tasks'>): number => {
  const { goals, tasks } = awaited(found);
  return goals.length + tasks.length;
};

/**
 * Дела, которых ждут, в порядке показа: что ждёт читателя, что никто не взял,
 * что примут другие; внутри — кто ждёт дольше. Дела агента и приложений сюда
 * не входят: их ход известен.
 */
export const waitingDeeds = (
  { nested, ...found }: Found,
  reader: Reader,
): readonly WaitingDeed[] => {
  const { goals, tasks } = awaited(found);
  return [
    ...goals.map((goal) => ofGoal(goal, reader)),
    ...tasks.map((task) => ofTask(task, nested, reader)),
  ]
    .toSorted(
      (a, b) =>
        GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || a.since - b.since,
    )
    .map(({ since, ...deed }) => deed);
};

type Reads = ReadPort<{
  readonly reads: readonly [
    typeof ListAwaitingGoalsUcDef,
    typeof ListTasksUcDef,
    typeof ListNestedGoalsUcDef,
  ];
}>;
type Unread = NonNullable<
  DataOf<typeof WaitingDeedsScreenDef>['unread']
>[number];

/** Ждущие дела компании и чего из них сейчас не прочитать. */
export const readWaitingDeeds = async (
  source: ProjectsSource,
  read: Reads,
  reader: Reader,
): Promise<{
  readonly deeds: readonly WaitingDeed[];
  readonly unread: readonly Unread[];
}> => {
  const { polisId } = source;
  const [awaiting, listed, inside] = await Promise.all([
    read(ListAwaitingGoalsUcDef, { polisId }),
    read(ListTasksUcDef, { polisId }),
    read(ListNestedGoalsUcDef, { polisId }),
  ]);
  const goals = answered(source, 'сданные цели', awaiting);
  const tasks = answered(source, 'задачи компании', listed);
  const nested = answered(source, 'цели компании', inside);
  const deeds = waitingDeeds(
    { goals: goals ?? [], tasks: tasks ?? [], nested },
    reader,
  );
  return {
    deeds,
    unread: [
      ...(goals === undefined ? (['goals'] as const) : []),
      ...(tasks === undefined ? (['tasks'] as const) : []),
      // Места не прочитались, но всем известны — говорить не о чем.
      ...(deeds.some(({ place }) => place === undefined)
        ? (['places'] as const)
        : []),
    ],
  };
};
