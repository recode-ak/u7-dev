import { type Deeds, GOAL_STEPS } from '@u7-dev/ui';
import type { Calendar } from '../shared/calendar';
import { type DaySummary, placeOf } from './summary-blockers';

type Said = NonNullable<DaySummary['deeds']>;
type Row = NonNullable<Said['goals']>[number];
type Task = NonNullable<NonNullable<Said['tasks']>['open']>[number];
type Step = keyof typeof GOAL_STEPS;
type GoalShown = NonNullable<Deeds['groups']>[number]['goals'][number];
type Current = NonNullable<Deeds['current']>;

/** О ком итог, по чьим дням и кто его читает. */
type Reading = {
  readonly about: Pick<DaySummary, 'polis' | 'goal'>;
  readonly calendar: Calendar;
  /** Нет — читатель не назвался. */
  readonly reader: string | undefined;
};

const isStep = (step: string): step is Step => Object.hasOwn(GOAL_STEPS, step);

/** Незнакомое — без состояния: polis заведёт новое раньше, чем бот его узнает. */
const stepOf = (step: string): { readonly step?: Step } =>
  isStep(step) ? { step } : {};

const CLOSED: ReadonlySet<string> = new Set(['accepted', 'done', 'stopped']);

/** Закрыта: срок и оставшиеся задачи уже ни о чём не говорят. */
export const isClosed = (state: Said['state']): boolean =>
  state !== undefined && (state.earlier === true || CLOSED.has(state.step));

const peopleOf = (people: NonNullable<Said['state']>['people'] = []) =>
  people.length === 0
    ? {}
    : {
        people: people.map(({ name }) => (name === undefined ? {} : { name })),
      };

const stateOf = (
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

const LED: ReadonlyMap<string, 'nobody' | 'person' | 'app'> = new Map([
  ['waiting', 'nobody'],
  ['active', 'person'],
  ['open', 'app'],
]);

/** Агента смотрим первым: человек рядом с ним — за кого он закрыл, а не исполнитель. */
const ledBy = ({
  agent,
  state,
  person,
}: Task): 'nobody' | 'person' | 'agent' | 'app' | undefined => {
  if (agent) return 'agent';
  if (state === 'done') return person === undefined ? 'app' : 'person';
  return LED.get(state);
};

const taskOf = (task: Task) => {
  const by = ledBy(task);
  const name = task.person?.name;
  return {
    text: task.text,
    ...(by === undefined ? {} : { by }),
    ...(name === undefined ? {} : { name }),
  };
};

/** Задачи за день; закрыты раньше и ни одной открытой — показать нечего. */
const tasksOf = ({
  done = [],
  open = [],
  moreDone = 0,
  moreOpen = 0,
}: Partial<NonNullable<Said['tasks']>> = {}): Pick<Deeds, 'tasks'> => {
  if (done.length === 0 && open.length === 0) return {};
  return {
    tasks: {
      ...(done.length === 0 ? {} : { done: done.map(taskOf) }),
      ...(moreDone === 0 ? {} : { moreDone }),
      ...(open.length === 0
        ? {}
        : { open: open.map(taskOf), left: open.length + moreOpen }),
    },
  };
};

const topicsOf = ({
  topics = [],
  moreTopics = 0,
}: Said): Pick<Deeds, 'topics' | 'moreTopics'> => ({
  ...(topics.length === 0
    ? {}
    : {
        topics: topics.map(({ topic, text, people }) => ({
          ...(topic === undefined ? {} : { topic }),
          text,
          ...peopleOf(people),
        })),
      }),
  ...(moreTopics === 0 ? {} : { moreTopics }),
});

/**
 * Записанное на само место: сколько, последняя тема и сколько ещё тем. Закрытую
 * задачу polis считает и записью, а она уже названа рядом — вычитаем. Тем может
 * не быть и при записях: темой становится не всякая.
 */
const recordsOf = (
  { outside, topics = [], moreTopics = 0 }: Said,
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

const goalOf = (
  { goal, state, tasks, due, brief }: Row,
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
 * По состояниям; порядок — polis, у него сперва то, что ждёт приёмки. Закрытые
 * раньше — последними и вместе: в этот день их не принимали и не закрывали.
 */
const groupsOf = (
  goals: readonly Row[],
  calendar: Calendar,
): Pick<Deeds, 'groups'> => {
  if (goals.length === 0) return {};
  const shown = (rows: readonly Row[]) =>
    rows.map((row) => goalOf(row, calendar));
  const earlier = goals.filter(({ state }) => state.earlier);
  const groups = Map.groupBy(
    goals.filter(({ state }) => !state.earlier),
    ({ state }) => stepOf(state.step).step,
  );
  return {
    groups: [
      ...[...groups].map(([step, rows]) => ({
        ...(step === undefined ? {} : { step }),
        goals: shown(rows),
      })),
      ...(earlier.length === 0
        ? []
        : [{ earlier: true as const, goals: shown(earlier) }]),
    ],
  };
};

const currentOf = (
  goals: readonly Row[],
  said: Said,
  calendar: Calendar,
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
            ...goalOf(row, calendar),
          })),
        }),
    ...(done + open === 0 ? {} : { tasks: { done, left: open } }),
    ...recordsOf(said, done),
  };
  return Object.keys(current).length === 0 ? {} : { current };
};

const blockersOf = (
  { blockers = [], moreBlockers = 0 }: Said,
  { about, calendar }: Reading,
): Pick<Deeds, 'blockers'> =>
  blockers.length === 0
    ? {}
    : {
        blockers: {
          shown: blockers.map((blocker) => ({
            text: blocker.text,
            ...placeOf(blocker, about),
            said: calendar.day(blocker.day),
          })),
          more: moreBlockers,
        },
      };

/** О самой цели: с вложенными — как проект, без них — задачи и темы. */
const goalDeeds = (said: Said, { reader }: Reading): Deeds => {
  const { state, goals, steps, outside } = said;
  const nested =
    goals !== undefined || steps !== undefined || outside !== undefined;
  // «В работе» у цели с вложенными — не новость: где дело стоит, говорят они.
  const step =
    state === undefined || (nested && state.step === 'started')
      ? {}
      : stateOf(state, reader);
  const { tasks } = tasksOf(said.tasks);
  const closed = (tasks?.done?.length ?? 0) + (tasks?.moreDone ?? 0);
  if (nested) {
    return {
      ...step,
      ...(tasks === undefined ? {} : { tasks: { apart: true, ...tasks } }),
      ...recordsOf(said, closed),
    };
  }
  return {
    ...step,
    ...(tasks === undefined ? {} : { tasks }),
    // Закрытые задачи говорят о дне сами; темы — когда закрытых нет.
    ...(closed === 0 ? topicsOf(said) : {}),
  };
};

/** Итог из дел, каким его показывают. */
export const deedsOf = (said: Said, reading: Reading): Deeds => {
  const { about, calendar } = reading;
  const { goals = [], moreGoals = 0 } = said;
  const ofGoal = about.goal !== undefined;
  // «Текущие» бывают у проекта со своей компанией: итог тогда о ней, не о цели.
  const isCurrent = ({ current }: Row) => !ofGoal && current === true;
  return {
    ...(ofGoal
      ? goalDeeds(said, reading)
      : currentOf(goals.filter(isCurrent), said, calendar)),
    ...groupsOf(
      goals.filter((row) => !isCurrent(row)),
      calendar,
    ),
    ...(moreGoals === 0 ? {} : { moreGoals }),
    ...blockersOf(said, reading),
  };
};
