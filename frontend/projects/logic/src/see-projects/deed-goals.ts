import { type Deeds, GOAL_STEPS, type SpanName } from '@u7-dev/ui';
import type { Calendar } from '../shared/calendar';
import type { About, DaySummary } from './summary-blockers';

// Цель в итоге из дел: состояние, счёт задач, записи, группы и «Текущие».

export type ProjectRow = NonNullable<
  NonNullable<DaySummary['deeds']>['projects']
>[number] & {
  /** Счёт принятого у строки прежней недели. */
  readonly counted?: Project['counted'];
};

export type Said = Omit<NonNullable<DaySummary['deeds']>, 'projects'> & {
  readonly projects?: readonly ProjectRow[] | undefined;
};

export type Row = NonNullable<Said['goals']>[number];

export type Step = keyof typeof GOAL_STEPS;

type Group = NonNullable<Deeds['groups']>[number];

type GoalShown = Group['goals'][number];

type Current = NonNullable<Deeds['current']>;

export type Project = NonNullable<Deeds['projects']>[number];

/** Цель без состояния — из строки проекта: его там может не быть. */
type Named = Pick<Row, 'goal' | 'tasks' | 'due' | 'brief'> & {
  readonly state?: Said['state'];
};

export type CurrentRow = Row & Pick<ProjectRow, 'blockersTotal' | 'goalsTotal'>;

/** О ком итог, за какой промежуток, по чьим дням и кто его читает. */
export type Reading = {
  readonly about: About;
  /** О всей компании: тем и помех словами в её общем итоге нет. */
  readonly ofCompany: boolean;
  readonly span: SpanName;
  readonly calendar: Calendar;
  /** Нет — читатель не назвался. */
  readonly reader: string | undefined;
};

const isStep = (step: string): step is Step => Object.hasOwn(GOAL_STEPS, step);

/** Незнакомое — без состояния: polis заведёт новое раньше, чем бот его узнает. */
export const stepOf = (step: string): { readonly step?: Step } =>
  isStep(step) ? { step } : {};

const CLOSED: ReadonlySet<string> = new Set(['accepted', 'done', 'stopped']);

/** Закрыта: срок и оставшиеся задачи уже ни о чём не говорят. */
export const isClosed = (state: Said['state']): boolean =>
  state !== undefined && (state.earlier === true || CLOSED.has(state.step));

export const peopleOf = (people: NonNullable<Said['state']>['people'] = []) =>
  people.length === 0
    ? {}
    : {
        people: people.map(({ name }) => (name === undefined ? {} : { name })),
      };

export const stateOf = (
  { step, earlier, people }: NonNullable<Said['state']>,
  reader: string | undefined,
): Pick<Deeds, 'state'> => {
  if (!isStep(step) && !earlier) return {};
  const yours =
    step === 'submitted' &&
    people?.some(({ personId }) => personId === reader) === true;
  return {
    state: {
      ...stepOf(step),
      ...(earlier ? { earlier } : {}),
      ...(yours ? { yours } : {}),
      ...peopleOf(people),
    },
  };
};

/**
 * Записанное на само место: сколько, последняя тема и сколько ещё тем. Закрытую
 * задачу polis считает и записью, а она уже названа рядом — вычитаем. Тем может
 * не быть и при записях: темой становится не всякая.
 */
export const recordsOf = (
  {
    outside,
    topics = [],
    moreTopics = 0,
  }: Pick<Said, 'outside' | 'topics' | 'moreTopics'>,
  closed: number,
) => {
  const count = (outside?.count ?? 0) - closed;
  if (count <= 0) return {};
  const [last, ...others] = topics
    .map(({ topic }) => topic)
    .filter((topic) => topic !== undefined);
  return {
    records: {
      count,
      ...(last === undefined ? {} : { topic: last }),
      more: others.length + moreTopics,
    },
  };
};

/** Внутри есть другие цели: о её собственных задачах — только когда их закрывали. */
export const ownTasks = (
  { goalsTotal = 0 }: Pick<ProjectRow, 'goalsTotal'>,
  { tasks, ...goal }: GoalShown,
): GoalShown & Pick<Project, 'apart'> => {
  if (tasks === undefined) return goal;
  if (goalsTotal === 0) return { ...goal, tasks };
  return tasks.today === 0 ? goal : { ...goal, apart: true, tasks };
};

export const goalOf = (
  { goal, state, tasks, due, brief }: Named,
  calendar: Calendar,
): GoalShown => {
  const closed = isClosed(state);
  return {
    name: goal.name,
    ...(closed || tasks === undefined || tasks.total === 0
      ? {}
      : {
          tasks: {
            done: tasks.doneTotal,
            total: tasks.total,
            today: tasks.done,
          },
        }),
    ...(closed || due === undefined ? {} : { due: calendar.day(due) }),
    ...(brief === undefined ? {} : { brief }),
  };
};

/**
 * Начата, а записей за неделю нет. В дне так не говорим: там видно только то,
 * что двигалось. О рассказанной приложением — тоже: записей в ней polis не
 * считает, ноль там ни о чём.
 */
export const isSilent = (
  { state, count, brief }: Pick<ProjectRow, 'state' | 'count' | 'brief'>,
  { span }: Reading,
): boolean =>
  span === 'week' &&
  state?.step === 'started' &&
  !state.earlier &&
  count === 0 &&
  brief === undefined;

export const silentIf = (silent: boolean) =>
  silent ? { silent: true as const } : {};

/**
 * Кроме состояния, сказать нечего — говорим, сколько записей. Закрытую задачу
 * polis считает и записью: у закрытой цели задач не видно, и её вычитаем. Только
 * о цели без вложенных: чужих закрытых задач из числа не вычесть.
 */
export const notedOf = (
  { count = 0, tasks }: Pick<ProjectRow, 'count' | 'tasks'>,
  said: GoalShown,
): Pick<Project, 'noted'> => {
  const noted = count - (tasks?.done ?? 0);
  const isSaid = [said.tasks, said.due, said.brief].some(
    (part) => part !== undefined,
  );
  return isSaid || noted <= 0 ? {} : { noted };
};

type Grouped = Pick<Group, 'step' | 'earlier'> & {
  readonly rows: readonly Row[];
};

/**
 * По состояниям; порядок — polis, у него сперва то, что ждёт приёмки. Закрытые
 * раньше — последними и вместе: в этот промежуток их не принимали.
 */
export const grouped = (goals: readonly Row[]): readonly Grouped[] => {
  const earlier = goals.filter(({ state }) => state.earlier);
  const groups = Map.groupBy(
    goals.filter(({ state }) => !state.earlier),
    ({ state }) => stepOf(state.step).step,
  );
  return [
    ...[...groups].map(([step, rows]) => ({
      ...(step === undefined ? {} : { step }),
      rows,
    })),
    ...(earlier.length === 0
      ? []
      : [{ earlier: true as const, rows: earlier }]),
  ];
};

export const groupsOf = (
  goals: readonly Row[],
  reading: Reading,
): Pick<Deeds, 'groups'> =>
  goals.length === 0
    ? {}
    : {
        groups: grouped(goals).map(({ rows, ...stand }) => ({
          ...stand,
          goals: rows.map((row) => ({
            ...goalOf(row, reading.calendar),
            ...silentIf(isSilent(row, reading)),
          })),
        })),
      };

export const live = (blockers = 0) => (blockers === 0 ? {} : { blockers });

export const currentOf = (
  goals: readonly CurrentRow[],
  said: Pick<Said, 'outside' | 'topics' | 'moreTopics'>,
  reading: Reading,
): Pick<Deeds, 'current'> => {
  const { done = 0, open = 0 } = said.outside?.tasks ?? {};
  const current: Current = {
    ...(goals.length === 0
      ? {}
      : {
          goals: goals.map((row) => ({
            ...(row.state.earlier
              ? { earlier: row.state.earlier }
              : stepOf(row.state.step)),
            ...silentIf(isSilent(row, reading)),
            ...ownTasks(row, goalOf(row, reading.calendar)),
            ...live(row.blockersTotal),
          })),
        }),
    ...(done + open === 0 ? {} : { tasks: { done, left: open } }),
    ...recordsOf(said, done),
  };
  return Object.keys(current).length === 0 ? {} : { current };
};
