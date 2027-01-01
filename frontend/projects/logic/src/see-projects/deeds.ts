import { type Deeds, GOAL_STEPS, type SpanName } from '@u7-dev/ui';
import type { Calendar } from '../shared/calendar';
import { type About, type DaySummary, placeOf } from './summary-blockers';

type ProjectRow = NonNullable<
  NonNullable<DaySummary['deeds']>['projects']
>[number] & {
  /** Счёт принятого у строки прежней недели. */
  readonly counted?: Project['counted'];
};
type Said = Omit<NonNullable<DaySummary['deeds']>, 'projects'> & {
  readonly projects?: readonly ProjectRow[] | undefined;
};
type Row = NonNullable<Said['goals']>[number];
type Task = NonNullable<NonNullable<Said['tasks']>['open']>[number];
type Step = keyof typeof GOAL_STEPS;
type Group = NonNullable<Deeds['groups']>[number];
type GoalShown = Group['goals'][number];
type Current = NonNullable<Deeds['current']>;
type Project = NonNullable<Deeds['projects']>[number];
/** Цель без состояния — из строки проекта: его там может не быть. */
type Named = Pick<Row, 'goal' | 'tasks' | 'due' | 'brief'> & {
  readonly state?: Said['state'];
};
type CurrentRow = Row & Pick<ProjectRow, 'blockersTotal' | 'goalsTotal'>;

/** О ком итог, за какой промежуток, по чьим дням и кто его читает. */
type Reading = {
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

/** Задачи за промежуток; закрыты раньше и ни одной открытой — показать нечего. */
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
const ownTasks = (
  { goalsTotal = 0 }: Pick<ProjectRow, 'goalsTotal'>,
  { tasks, ...goal }: GoalShown,
): GoalShown & Pick<Project, 'apart'> => {
  if (tasks === undefined) return goal;
  if (goalsTotal === 0) return { ...goal, tasks };
  return tasks.today === 0 ? goal : { ...goal, apart: true, tasks };
};

const goalOf = (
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
 * что двигалось.
 */
const isSilent = (
  { state, count }: Pick<ProjectRow, 'state' | 'count'>,
  { span }: Reading,
): boolean =>
  span === 'week' && state?.step === 'started' && !state.earlier && count === 0;
const silentIf = (silent: boolean) => (silent ? { silent: true as const } : {});

type Grouped = Pick<Group, 'step' | 'earlier'> & {
  readonly rows: readonly Row[];
};
/**
 * По состояниям; порядок — polis, у него сперва то, что ждёт приёмки. Закрытые
 * раньше — последними и вместе: в этот промежуток их не принимали.
 */
const grouped = (goals: readonly Row[]): readonly Grouped[] => {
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

const groupsOf = (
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

const live = (blockers = 0) => (blockers === 0 ? {} : { blockers });

const currentOf = (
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

/** В том порядке, в каком polis ставит цели. */
const STEPS = [
  'submitted',
  'accepted',
  'done',
  'stopped',
  'started',
  'next',
] as const satisfies readonly Step[];

/** Счёт состояний без видимых «Текущих»: они стоят отдельно, а у polis они в нём. */
const stepsOf = (
  steps: ProjectRow['steps'] = {},
  current: readonly Row[],
): NonNullable<Project['steps']> =>
  STEPS.flatMap((step) => {
    const apart = current.filter(
      ({ state }) => !state.earlier && state.step === step,
    );
    const count = (steps[step] ?? 0) - apart.length;
    return count <= 0 ? [] : [{ step, count }];
  });

/**
 * Цели внутри строки проекта: у состояния — счёт вместе с непоместившимися.
 * Стоящие без записей polis ставит после прочих начатых: видна хоть одна —
 * непоместившиеся тоже из них.
 */
const countedGroups = (
  goals: readonly Row[],
  { steps, moreGoals = 0 }: ProjectRow,
  reading: Reading,
): Pick<Project, 'groups' | 'moreGoals' | 'steps'> => {
  const counted = stepsOf(
    steps,
    goals.filter(({ current }) => current),
  );
  const shown = (rows: readonly Row[], total: number) => ({
    goals: rows.map((row) => goalOf(row, reading.calendar)),
    total,
  });
  const groups = grouped(goals.filter(({ current }) => !current)).flatMap(
    ({ rows, ...stand }) => {
      const all = counted.find(({ step }) => step === stand.step)?.count ?? 0;
      const total = Math.max(rows.length, all);
      const silent = rows.filter((row) => isSilent(row, reading));
      const moved = rows.filter((row) => !isSilent(row, reading));
      if (silent.length === 0) return [{ ...stand, ...shown(rows, total) }];
      return [
        ...(moved.length === 0
          ? []
          : [{ ...stand, ...shown(moved, moved.length) }]),
        {
          ...stand,
          silent: true as const,
          ...shown(silent, total - moved.length),
        },
      ];
    },
  );
  return {
    ...(groups.length === 0 ? {} : { groups }),
    ...(moreGoals === 0 ? {} : { moreGoals }),
    ...(counted.length === 0 ? {} : { steps: counted }),
  };
};

/**
 * Почему о целях ни слова. О неделе «данных нет» polis не говорит, а в дне
 * видно только то, что двигалось: об открытых он не скажет.
 */
const nothingOf = (
  { goalsTotal, goals = [], brief }: ProjectRow,
  inside: ReturnType<typeof countedGroups>,
  { span }: Reading,
): Pick<Project, 'nothing'> => {
  if (span === 'day') {
    return goalsTotal === undefined && brief === undefined
      ? { nothing: 'data' }
      : {};
  }
  const none = goals.length === 0 && Object.keys(inside).length === 0;
  return none && goalsTotal !== undefined && goalsTotal > 0
    ? { nothing: 'open' }
    : {};
};

/** Проект со своей компанией. */
const ownProject = (row: ProjectRow, reading: Reading): Project => {
  const { goals = [], goalsTotal, due } = row;
  const inside = countedGroups(goals, row, reading);
  return {
    name: row.polis.name,
    ...(goalsTotal === 0
      ? { nothing: 'goals' }
      : nothingOf(row, inside, reading)),
    ...(due === undefined ? {} : { due: reading.calendar.day(due) }),
    ...inside,
    ...currentOf(
      goals.filter(({ current }) => current),
      row,
      reading,
    ),
  };
};

/** Цель прямо в компании: с вложенными — проект, без них — сама дело. */
const directGoal = (
  row: ProjectRow,
  goal: Row['goal'],
  reading: Reading,
): Project => {
  const { state, goals = [], goalsTotal, outside } = row;
  const nested = (goalsTotal ?? 0) > 0;
  const { tasks, due, name } = ownTasks(
    row,
    goalOf({ ...row, goal }, reading.calendar),
  );
  const standing =
    state === undefined || (nested && state.step === 'started')
      ? {}
      : stateOf({ ...state, people: undefined }, undefined);
  const inside = countedGroups(goals, row, reading);
  if (!nested) {
    return {
      name,
      ...nothingOf(row, inside, reading),
      ...standing,
      ...silentIf(isSilent(row, reading)),
      ...(tasks === undefined ? {} : { tasks }),
      ...(due === undefined ? {} : { due }),
    };
  }
  const records = (outside?.count ?? 0) - (row.tasks?.done ?? 0);
  // Есть цели — о промежутке говорят они; нет или без записей — записи на неё.
  const unsaid =
    inside.groups === undefined || inside.groups.some(({ silent }) => silent);
  return {
    name,
    ...standing,
    ...(isClosed(state) ? {} : nothingOf(row, inside, reading)),
    ...(tasks === undefined ? {} : { apart: true, tasks }),
    ...(unsaid && records > 0 ? { records } : {}),
    ...inside,
  };
};

const projectOf = (row: ProjectRow, reading: Reading): Project => ({
  ...(row.goal === undefined
    ? ownProject(row, reading)
    : directGoal(row, row.goal, reading)),
  ...(row.brief === undefined ? {} : { brief: row.brief }),
  ...(row.counted === undefined ? {} : { counted: row.counted }),
  ...live(row.blockersTotal),
});

/** Строка — цель из «Текущих» компании. */
const currentRow = (row: ProjectRow): CurrentRow | undefined => {
  const { goal, state, current, count } = row;
  return current && goal !== undefined && state !== undefined
    ? // Не сказали, сколько записей, — не значит, что их нет.
      { ...row, goal, state, count: count ?? 1 }
    : undefined;
};

/** О самой цели: с вложенными — как проект, без них — задачи и темы. */
const goalDeeds = (said: Said, { reader }: Reading): Deeds => {
  const { state, goals, steps, projects, outside, count = 0 } = said;
  const nested = [goals, steps, projects, outside].some(
    (inside) => inside !== undefined,
  );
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
  // Закрытые задачи говорят о промежутке сами: темы рядом с ними — строкой.
  const topics = closed === 0 ? topicsOf(said) : {};
  return {
    ...step,
    ...(tasks === undefined ? {} : { tasks }),
    ...topics,
    ...(topics.topics === undefined
      ? recordsOf({ ...said, outside: { count } }, closed)
      : {}),
  };
};

/**
 * Итог из дел, каким его показывают: всё, что пришло, о ком бы он ни был.
 * Чей он, знает `about`, а не состав ответа: проекты бывают и внутри проекта.
 */
export const deedsOf = (all: Said, reading: Reading): Deeds => {
  const said = reading.ofCompany
    ? { ...all, topics: [], moreTopics: 0, blockers: [] }
    : all;
  const { goals = [], moreGoals = 0, projects = [], moreProjects = 0 } = said;
  // «Текущие» — у полиса: у цели всё, что внутри, стоит в ней самой.
  const ofGoal = reading.about.goal !== undefined;
  const isCurrent = ({ current }: Row) => !ofGoal && current === true;
  const currentOne = (row: ProjectRow) =>
    ofGoal ? undefined : currentRow(row);
  const rows = projects.filter((row) => currentOne(row) === undefined);
  return {
    ...(ofGoal
      ? goalDeeds(said, reading)
      : currentOf(
          [
            ...goals.filter(isCurrent),
            ...projects.map(currentOne).filter((row) => row !== undefined),
          ],
          said,
          reading,
        )),
    ...groupsOf(
      goals.filter((row) => !isCurrent(row)),
      reading,
    ),
    ...(moreGoals === 0 ? {} : { moreGoals }),
    ...(rows.length === 0
      ? {}
      : { projects: rows.map((row) => projectOf(row, reading)) }),
    ...(moreProjects === 0 ? {} : { moreProjects }),
    ...blockersOf(said, reading),
  };
};
