import { fact } from '@u7-dev/chat-kit';
import { type Deeds, GOAL_STEPS } from '@u7-dev/ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';
import { cut } from '../shared/cut';
import { FULL, projectsText, type Size } from './company-text';
import {
  capital,
  closedBefore,
  counted,
  details,
  NO_GOAL_RECORDS,
  noGoalTasks,
  ownTasks,
  SPAN,
  stepWords,
  titleOf,
} from './deed-words';

// Итог из дел словами: цель — состояние, задачи или темы; проект — его цели.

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

const section = (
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
) => {
  if (state === undefined) {
    if (due !== undefined) fact(text.line(), 'Срок', due);
    return;
  }
  const { step, yours, people } = state;
  const words = yours ? 'ждёт твоей приёмки' : stepWords(state);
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
) => {
  if (done.length > 0) {
    const lines = done.map((task) => {
      const who = closedBy(task);
      return who === undefined ? task.text : `${task.text} (${who})`;
    });
    const title = apart ? 'Задачи прямо здесь, сделано' : 'Сделано';
    section(text, `${title} ${SPAN}`, lines, moreDone);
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

const goalLine = (goal: Goal): string => {
  const said = details(goal);
  return goal.name + (said === undefined ? '' : `: ${said}`) + briefOf(goal);
};

const groups = (text: TextBuilder, { groups = [], moreGoals }: Deeds) => {
  for (const group of groups) {
    section(
      text,
      titleOf(group, group.goals.length),
      group.goals.map(goalLine),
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
const aside = ({
  earlier,
  apart,
  tasks,
  due,
  blockers,
}: CurrentGoal): string => {
  const own = apart && tasks !== undefined;
  const said = [
    own ? `задачи прямо здесь: ${ownTasks(tasks)}` : undefined,
    earlier ? closedBefore() : details(own ? { due } : { tasks, due }),
    blockers === undefined ? undefined : `мешает: ${blockers}`,
  ].filter((part) => part !== undefined);
  return said.length === 0 ? '' : ` (${said.join(own ? '; ' : ', ')})`;
};

const current = (
  text: TextBuilder,
  { goals = [], tasks, records: said }: Current,
  { names, brief }: Size,
) => {
  text.paragraph().bold('Текущие');
  const shown = goals.slice(0, names);
  for (const goal of shown) {
    const line = goal.name + aside(goal) + briefOf(goal, brief);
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
  if (tasks !== undefined) noGoalTasks(text.line(), tasks);
  if (said !== undefined) records(text.line(), said, NO_GOAL_RECORDS);
};

const blockerLine = ({ text, place, said }: Blocker): string =>
  `${place === undefined ? '' : `${place}: `}${text} (${said})`;

/** Дела — под строкой с днём: о самом месте, о целях или проектах внутри, «Текущие». */
export const deedsText = (
  text: TextBuilder,
  deeds: Deeds,
  due: string | undefined,
  size = FULL,
) => {
  standing(text, deeds, due);
  projectsText(text, deeds, size);
  groups(text, deeds);
  if (deeds.tasks !== undefined) tasks(text, deeds.tasks);
  topics(text, deeds);
  if (deeds.blockers !== undefined) {
    const { shown, more } = deeds.blockers;
    section(text, 'Мешает', shown.map(blockerLine), more);
  }
  if (deeds.records !== undefined) records(text.paragraph(), deeds.records);
  if (deeds.current !== undefined) current(text, deeds.current, size);
};
