import {
  type CurrentRow,
  currentOf,
  goalOf,
  grouped,
  isClosed,
  isSilent,
  live,
  notedOf,
  ownTasks,
  type Project,
  type ProjectRow,
  type Reading,
  type Row,
  type Step,
  silentIf,
  stateOf,
} from './deed-goals';

// Проект внутри итога: цели по состояниям со счётом, а цель прямо в компании —
// сама дело или тоже проект.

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
 * Начатые делятся на стоящие и прочие — тогда у каждых только видимые: начатую
 * на этой неделе polis ставит среди двигавшихся и без записей, поэтому о
 * непоместившихся не известно, стоят ли они. Их считает `moreGoals`.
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
  const shown = (rows: readonly Row[], total = rows.length) => ({
    goals: rows.map((row) => goalOf(row, reading.calendar)),
    total,
  });
  const groups = grouped(goals.filter(({ current }) => !current)).flatMap(
    ({ rows, ...stand }) => {
      const silent = rows.filter((row) => isSilent(row, reading));
      if (silent.length === 0) {
        const all = counted.find(({ step }) => step === stand.step)?.count ?? 0;
        return [{ ...stand, ...shown(rows, Math.max(rows.length, all)) }];
      }
      const moved = rows.filter((row) => !isSilent(row, reading));
      return [
        ...(moved.length === 0 ? [] : [{ ...stand, ...shown(moved) }]),
        { ...stand, silent: true as const, ...shown(silent) },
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

/** Проект со своей компанией; срока у него нет: чем выше итог, тем короче. */
const ownProject = (row: ProjectRow, reading: Reading): Project => {
  const { goals = [], goalsTotal } = row;
  const inside = countedGroups(goals, row, reading);
  return {
    name: row.polis.name,
    ...(goalsTotal === 0
      ? { nothing: 'goals' }
      : nothingOf(row, inside, reading)),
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
  const { state, goals = [], goalsTotal, outside, blockersTotal = 0 } = row;
  const nested = (goalsTotal ?? 0) > 0;
  const said = ownTasks(row, goalOf({ ...row, goal }, reading.calendar));
  const { tasks, due, name } = said;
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
      ...(blockersTotal > 0 ? {} : notedOf(row, said)),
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

export const projectOf = (row: ProjectRow, reading: Reading): Project => ({
  ...(row.goal === undefined
    ? ownProject(row, reading)
    : directGoal(row, row.goal, reading)),
  ...(row.brief === undefined ? {} : { brief: row.brief }),
  ...(row.counted === undefined ? {} : { counted: row.counted }),
  ...live(row.blockersTotal),
});

/** Строка — цель из «Текущих» компании. */
export const currentRow = (row: ProjectRow): CurrentRow | undefined => {
  const { goal, state, current, count } = row;
  return current && goal !== undefined && state !== undefined
    ? // Не сказали, сколько записей, — не значит, что их нет.
      { ...row, goal, state, count: count ?? 1 }
    : undefined;
};
