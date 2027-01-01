import type { Deeds } from '@u7-dev/ui';
import {
  currentOf,
  groupsOf,
  type ProjectRow,
  peopleOf,
  type Reading,
  type Row,
  recordsOf,
  type Said,
  stateOf,
} from './deed-goals';
import { currentRow, projectOf } from './deed-projects';
import { placeOf } from './summary-blockers';

// Итог из дел целиком: чей бы он ни был. Цель — `deed-goals.ts`, проект внутри
// итога — `deed-projects.ts`.

type Task = NonNullable<NonNullable<Said['tasks']>['open']>[number];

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
    const { records } = recordsOf(said, closed);
    return {
      ...step,
      ...(tasks === undefined ? {} : { tasks: { apart: true, ...tasks } }),
      ...(records === undefined
        ? {}
        : { records: { ...records, apart: true } }),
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
