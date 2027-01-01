import { fact } from '@u7-dev/chat-kit';
import {
  type Deeds,
  GOAL_STEPS,
  SPANS,
  type SpanName,
  type WeekReport,
} from '@u7-dev/ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';
import { cut } from '../shared/cut';
import { EVER, facts, goalFacts } from '../shared/goal-count';
import { FULL, type How, projectsText, type Size } from './company-text';
import {
  capital,
  closedBefore,
  counted,
  details,
  HERE_RECORDS,
  NO_GOAL_RECORDS,
  noDetails,
  noGoalTasks,
  noRecords,
  ownTasks,
  type Span,
  silence,
  stepWords,
  titleOf,
} from './deed-words';

// Итог из дел словами: цель — состояние, задачи или темы; проект — его цели и
// проекты внутри.

type State = NonNullable<Deeds['state']>;
type Tasks = NonNullable<Deeds['tasks']>;
type Task = NonNullable<Tasks['open']>[number];
type Group = NonNullable<Deeds['groups']>[number];
type Goal = Group['goals'][number];
type People = NonNullable<State['people']>;
type Records = NonNullable<Deeds['records']>;
type Current = NonNullable<Deeds['current']>;
type CurrentGoal = NonNullable<Current['goals']>[number];
type Blocker = NonNullable<Deeds['blockers']>['shown'][number];

const NO_NAME = 'без имени';
/** Имена на их местах; прочих состояний polis людьми не сопровождает. */
const PEOPLE: Partial<Record<NonNullable<State['step']>, string>> = {
  started: 'Ведёт',
  submitted: 'Кто примет',
  accepted: 'Кто принял',
};

const names = (people: People) =>
  people.map(({ name = NO_NAME }) => name).join(', ');

export const section = (
  text: TextBuilder,
  title: string,
  lines: readonly string[],
  more = 0,
) => {
  text.paragraph().bold(title);
  for (const line of lines) text.line().text(line);
  if (more > 0) fact(text.line(), 'И ещё', more);
};

const standing = (
  text: TextBuilder,
  { state }: Deeds,
  due: string | undefined,
  span: Span,
) => {
  if (state === undefined) {
    if (due !== undefined) fact(text.line(), 'Срок', due);
    return;
  }
  const { step, yours, people } = state;
  const words = yours ? 'ждёт твоей приёмки' : stepWords(state, span);
  text.line().text(capital(words) + (due === undefined ? '' : `, срок ${due}`));
  const label = step === undefined ? undefined : PEOPLE[step];
  if (label !== undefined && people !== undefined && !yours) {
    fact(text.line(), label, names(people));
  }
};

const closedBy = ({ by, name }: Task): string | undefined => {
  if (by === 'agent') {
    return name === undefined ? 'агент' : `агент по поручению — ${name}`;
  }
  if (by === 'person') return name ?? NO_NAME;
  return by === 'app' ? 'приложение' : undefined;
};

const ledBy = ({ by, name }: Task): string | undefined => {
  if (by === 'person')
    return name === undefined ? 'в работе' : `делает ${name}`;
  if (by === 'nobody') return 'никто не взял';
  if (by === 'agent') return 'ведёт агент';
  return by === 'app' ? 'ведёт приложение' : undefined;
};

const tasks = (
  text: TextBuilder,
  { apart, done = [], moreDone, open = [], left = 0 }: Tasks,
  { during }: Span,
) => {
  if (done.length > 0) {
    const lines = done.map((task) => {
      const who = closedBy(task);
      return who === undefined ? task.text : `${task.text} (${who})`;
    });
    const title = apart ? 'Задачи прямо здесь, сделано' : 'Сделано';
    section(text, `${title} ${during}`, lines, moreDone);
  }
  if (open.length === 0) return;
  const label = apart ? 'Задач прямо здесь осталось' : 'Осталось задач';
  fact(text.paragraph(), label, left);
  const more = left - open.length;
  // О непоместившихся не известно, кто их ведёт: «агент» — только когда видны все.
  if (more === 0 && open.every(({ by }) => by === 'agent')) {
    text.text(', ведёт агент');
    return;
  }
  for (const task of open) {
    const who = ledBy(task);
    text.line().text(who === undefined ? task.text : `${task.text} — ${who}`);
  }
  if (more > 0) fact(text.line(), 'И ещё', more);
};

const topics = (
  text: TextBuilder,
  { tasks, topics = [], moreTopics }: Deeds,
) => {
  // Под открытыми задачами темы читались бы как ещё одна задача.
  const titled = tasks?.open !== undefined && topics.length > 0;
  if (titled) text.paragraph().bold('Что записали');
  for (const [index, { topic, text: said, people }] of topics.entries()) {
    const start = index === 0 && !titled;
    (start ? text.paragraph() : text.line()).bold(topic ?? 'Без темы');
    if (people !== undefined) text.text(` — ${names(people)}`);
    text.line().text(said);
  }
  if (moreTopics !== undefined) fact(text.line(), 'И ещё тем', moreTopics);
};

const briefOf = ({ brief }: Goal, room = FULL.brief) =>
  brief === undefined ? '' : ` — ${cut(brief, room)}`;

const goalLine = (goal: Goal, span: Span): string => {
  const said = details(goal, span);
  return [
    goal.name,
    said === undefined ? '' : `: ${said}`,
    goal.silent ? silence(said, span) : '',
    briefOf(goal),
  ].join('');
};

const groups = (
  text: TextBuilder,
  { groups = [], moreGoals }: Deeds,
  span: Span,
) => {
  for (const group of groups) {
    section(
      text,
      titleOf(group, group.goals.length, span),
      group.goals.map((goal) => goalLine(goal, span)),
    );
  }
  if (moreGoals !== undefined) {
    fact(text.paragraph(), 'И ещё целей', moreGoals);
  }
};

const records = (
  text: TextBuilder,
  { count, topic, more }: Records,
  label = 'Записей о работе',
) => {
  const rest =
    more === 0 ? '' : ` и ещё ${counted(more, 'тема', 'темы', 'тем')}`;
  fact(text, label, count);
  if (topic !== undefined) text.text(` — ${topic}${rest}`);
};

/** Что о цели из «Текущих» в скобках. */
const aside = (
  { earlier, silent, apart, tasks, due, blockers }: CurrentGoal,
  span: Span,
): string => {
  const own = apart && tasks !== undefined;
  const said = [
    own ? `задачи прямо здесь: ${ownTasks(tasks, span)}` : undefined,
    earlier
      ? closedBefore(span)
      : details(own ? { due } : { tasks, due }, span),
    silent ? noRecords(span) : undefined,
    blockers === undefined ? undefined : `мешает: ${blockers}`,
  ].filter((part) => part !== undefined);
  return said.length === 0 ? '' : ` (${said.join(own ? '; ' : ', ')})`;
};

const current = (
  text: TextBuilder,
  { goals = [], tasks, records: said }: Current,
  { names, brief, span }: How,
) => {
  text.paragraph().bold('Текущие');
  const shown = goals.slice(0, names);
  for (const goal of shown) {
    const line = goal.name + aside(goal, span) + briefOf(goal, brief);
    if (goal.step === undefined) text.line().text(line);
    else fact(text.line(), capital(GOAL_STEPS[goal.step].one), line);
  }
  const hidden = goals.slice(shown.length);
  if (hidden.length > 0) {
    const blockers = hidden.reduce(
      (all, { blockers = 0 }) => all + blockers,
      0,
    );
    const label = shown.length === 0 ? 'Целей' : 'И ещё целей';
    fact(text.line(), label, hidden.length);
    if (blockers > 0) text.text(`, мешает: ${blockers}`);
  }
  if (tasks !== undefined) noGoalTasks(text.line(), tasks, span);
  if (said !== undefined) records(text.line(), said, NO_GOAL_RECORDS);
};

const blockerLine = ({ text, place, said }: Blocker): string =>
  `${place === undefined ? '' : `${place}: `}${text} (записано ${said})`;

/** Сказано ли что-то до проектов: без заголовка они читались бы как цели. */
const hasOwn = (deeds: Deeds, count: ReturnType<typeof goalFacts>) =>
  count.length > 0 ||
  [
    deeds.state,
    deeds.groups,
    deeds.moreGoals,
    deeds.tasks,
    deeds.topics,
    deeds.blockers,
    deeds.records,
  ].some((part) => part !== undefined);

type Extra = {
  readonly size?: Size;
  readonly span?: SpanName;
  /** Счёт принятого за всё время у того, о ком итог. */
  readonly goals?: WeekReport['goals'];
  /** Итог сказал что-то и без дел: о пустых молчим. */
  readonly said?: boolean;
};

/**
 * Дела — под строкой с промежутком: сперва всё о самом месте, потом проекты
 * внутри, «Текущие» — последними. «Мешает» и счёт принятого — до проектов:
 * после них они читались бы как сказанное о последнем.
 */
export const deedsText = (
  text: TextBuilder,
  deeds: Deeds,
  due: string | undefined,
  { size = FULL, span: name = 'day', goals, said = false }: Extra = {},
) => {
  const span = SPANS[name];
  const count = goals === undefined ? [] : goalFacts(goals, EVER);
  const how = { ...size, span };
  standing(text, deeds, due, span);
  if (!said && Object.keys(deeds).length === 0) {
    text.paragraph().text(noDetails(span));
  }
  groups(text, deeds, span);
  if (deeds.tasks !== undefined) tasks(text, deeds.tasks, span);
  topics(text, deeds);
  if (deeds.blockers !== undefined) {
    const { shown, more } = deeds.blockers;
    section(text, 'Мешает', shown.map(blockerLine), more);
  }
  if (deeds.records !== undefined) {
    const label = deeds.records.apart ? HERE_RECORDS : undefined;
    records(text.paragraph(), deeds.records, label);
  }
  facts(text, count);
  if (deeds.projects?.length && hasOwn(deeds, count)) {
    text.paragraph().bold('Проекты');
  }
  projectsText(text, deeds, how);
  if (deeds.current !== undefined) current(text, deeds.current, how);
};
