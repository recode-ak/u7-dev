import { fact } from '@u7-dev/chat-kit';
import { type Deeds, GOAL_STEPS } from '@u7-dev/ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';

// Итог из дел словами: цель — состояние, задачи или темы; проект — его цели.

type State = NonNullable<Deeds['state']>;
type Tasks = NonNullable<Deeds['tasks']>;
type Task = NonNullable<Tasks['open']>[number];
type Group = NonNullable<Deeds['groups']>[number];
type Goal = Group['goals'][number];
type People = NonNullable<State['people']>;
type Records = NonNullable<Deeds['records']>;
type Blocker = NonNullable<Deeds['blockers']>['shown'][number];

const NO_NAME = 'без имени';
const SPAN = 'за день';
/** Имена на их местах; прочих состояний polis людьми не сопровождает. */
const PEOPLE: Partial<Record<NonNullable<State['step']>, string>> = {
  started: 'Ведёт',
  submitted: 'Кто примет',
  accepted: 'Кто принял',
};

const RULES = new Intl.PluralRules('ru');
/** «1 задача», «3 задачи», «6 задач». */
const counted = (
  count: number,
  one: string,
  few: string,
  many: string,
): string => {
  const form = RULES.select(count);
  return `${count} ${form === 'one' ? one : form === 'few' ? few : many}`;
};

const capital = (words: string) =>
  words.charAt(0).toUpperCase() + words.slice(1);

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
  const { step, earlier, yours, people } = state;
  const closed = step === undefined ? 'закрыта' : GOAL_STEPS[step].one;
  const words = yours
    ? 'ждёт твоей приёмки'
    : `${closed}${earlier ? ' раньше' : ''}`;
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
    const title = apart ? 'Отдельные задачи, сделано' : 'Сделано';
    section(text, `${title} ${SPAN}`, lines, moreDone);
  }
  if (open.length === 0) return;
  const label = apart ? 'Отдельных задач осталось' : 'Осталось задач';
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

const topics = (text: TextBuilder, { topics = [], moreTopics }: Deeds) => {
  for (const [index, { topic, text: said, people }] of topics.entries()) {
    (index === 0 ? text.paragraph() : text.line()).bold(topic ?? 'Без темы');
    if (people !== undefined) text.text(` — ${names(people)}`);
    text.line().text(said);
  }
  if (moreTopics !== undefined) fact(text.line(), 'И ещё тем', moreTopics);
};

/** Счёт задач и срок; нечего сказать — `undefined`. */
const details = ({ tasks, due }: Goal): string | undefined => {
  const said = [
    ...(tasks === undefined
      ? []
      : [
          `${counted(tasks.done, 'задача', 'задачи', 'задач')} из ${tasks.total}`,
          ...(tasks.today === 0 ? [] : [`${SPAN} ${tasks.today}`]),
        ]),
    ...(due === undefined ? [] : [`срок ${due}`]),
  ];
  return said.length === 0 ? undefined : said.join(', ');
};

const briefOf = ({ brief }: Goal) => (brief === undefined ? '' : ` — ${brief}`);

const goalLine = (goal: Goal): string => {
  const said = details(goal);
  return goal.name + (said === undefined ? '' : `: ${said}`) + briefOf(goal);
};

const titleOf = ({ step, earlier, goals }: Group): string => {
  const form = goals.length === 1 ? 'one' : 'many';
  if (earlier) {
    return `${form === 'one' ? 'Закрыта' : 'Закрыты'} раньше, есть записи`;
  }
  return step === undefined ? 'Другие цели' : capital(GOAL_STEPS[step][form]);
};

const groups = (text: TextBuilder, { groups = [], moreGoals }: Deeds) => {
  for (const group of groups) {
    section(text, titleOf(group), group.goals.map(goalLine));
  }
  if (moreGoals !== undefined) {
    fact(text.paragraph(), 'И ещё целей', moreGoals);
  }
};

const records = (text: TextBuilder, { count, topic, more }: Records) => {
  const rest =
    more === 0 ? '' : ` и ещё ${counted(more, 'тема', 'темы', 'тем')}`;
  fact(text, 'Записей', count);
  if (topic !== undefined) text.text(` — ${topic}${rest}`);
};

const current = (
  text: TextBuilder,
  { goals = [], tasks, records: said }: NonNullable<Deeds['current']>,
) => {
  text.paragraph().bold('Текущие');
  for (const { step, earlier, ...goal } of goals) {
    const more = earlier ? 'закрыта раньше' : details(goal);
    const line =
      goal.name + (more === undefined ? '' : ` (${more})`) + briefOf(goal);
    if (step === undefined) text.line().text(line);
    else fact(text.line(), capital(GOAL_STEPS[step].one), line);
  }
  if (tasks !== undefined) {
    const { done, left } = tasks;
    if (done === 0) fact(text.line(), 'Осталось задач', left);
    else {
      fact(text.line(), `Сделано задач ${SPAN}`, done);
      if (left > 0) text.text(`, осталось: ${left}`);
    }
  }
  if (said !== undefined) records(text.line(), said);
};

const blockerLine = ({ text, place, said }: Blocker): string =>
  `${place === undefined ? '' : `${place}: `}${text} (${said})`;

/** Дела — под строкой с днём: сперва о самом месте, потом о целях внутри. */
export const deedsText = (
  text: TextBuilder,
  deeds: Deeds,
  due: string | undefined,
) => {
  standing(text, deeds, due);
  groups(text, deeds);
  if (deeds.tasks !== undefined) tasks(text, deeds.tasks);
  topics(text, deeds);
  if (deeds.blockers !== undefined) {
    const { shown, more } = deeds.blockers;
    section(text, 'Мешает', shown.map(blockerLine), more);
  }
  if (deeds.records !== undefined) records(text.paragraph(), deeds.records);
  if (deeds.current !== undefined) current(text, deeds.current);
};
