import { fact } from '@u7-dev/chat-kit';
import { type Deeds, GOAL_STEPS } from '@u7-dev/ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';
import { cut } from '../shared/cut';
import {
  capital,
  closedBefore,
  details,
  NO_GOAL_RECORDS,
  noGoalTasks,
  ownTasks,
  stepWords,
  titleOf,
} from './deed-words';

// Проекты компании: имя, под ним состояния с именами целей и число помех.

type Project = NonNullable<Deeds['projects']>[number];
type Groups = NonNullable<Project['groups']>;
type Current = NonNullable<Project['current']>;

/** Сколько помещаем: имён целей в каждом состоянии и знаков рассказа. */
export type Size = { readonly names: number; readonly brief: number };
/** На экране — всё: длинное делится на сообщения. */
export const FULL: Size = {
  names: Number.POSITIVE_INFINITY,
  brief: Number.POSITIVE_INFINITY,
};

const NOTHING = { goals: 'Целей нет', data: 'Данных нет' } as const;

const standing = (text: TextBuilder, { state, apart, ...rest }: Project) => {
  const said = apart ? undefined : details(rest);
  if (state === undefined) {
    if (said !== undefined) text.line().text(capital(said));
  } else if (said === undefined) {
    text.line().text(capital(stepWords(state)));
  } else fact(text.line(), capital(stepWords(state)), said);
};

const rest = (count: number) => (count > 0 ? ` и ещё ${count}` : '');

const named = (
  text: TextBuilder,
  groups: Groups,
  moreGoals: number,
  { names }: Size,
) => {
  // Сказанное в строке состояния второй раз под целями не считаем.
  let said = 0;
  for (const group of groups) {
    const shown = group.goals.slice(0, names);
    const hidden = names === FULL.names ? 0 : group.total - shown.length;
    if (hidden > 0) said += group.total - group.goals.length;
    const line = shown
      .map(({ name, due }) =>
        due === undefined ? name : `${name} (срок ${due})`,
      )
      .join(', ');
    fact(
      text.line(),
      titleOf(group, shown.length + hidden),
      line + rest(hidden),
    );
  }
  if (moreGoals > said) fact(text.line(), 'И ещё целей', moreGoals - said);
};

const sum = (counts: readonly number[]) => counts.reduce((a, b) => a + b, 0);

/**
 * Одним счётом: «Ждут приёмки: 3, в работе: 5, закрыты до этого дня: 1». Чего
 * в счёте состояний нет, добавляем: цели проекта не пропадают молча.
 */
const numbers = (
  text: TextBuilder,
  { groups = [], steps = [], moreGoals = 0 }: Project,
) => {
  const closed = groups.find(({ earlier }) => earlier)?.total ?? 0;
  const all = sum(groups.map(({ goals }) => goals.length)) + moreGoals;
  if (steps.length === 0 && all > closed) {
    fact(text.line(), 'Целей', all);
    return;
  }
  const more = all - closed - sum(steps.map(({ count }) => count));
  const said = [
    ...steps.map(({ step, count }) => ({
      label: GOAL_STEPS[step][count === 1 ? 'one' : 'many'],
      count,
    })),
    ...(closed === 0 ? [] : [{ label: closedBefore(closed), count: closed }]),
    ...(more > 0 ? [{ label: 'ещё целей', count: more }] : []),
  ];
  for (const [index, { label, count }] of said.entries()) {
    if (index === 0) fact(text.line(), capital(label), count);
    else text.text(`, ${label}: ${count}`);
  }
};

const currentGoals = (
  goals: NonNullable<Current['goals']>,
  names: number,
): string => {
  if (names === 0) return `целей ${goals.length}`;
  const shown = goals.slice(0, names).map(({ name, ...state }) => {
    if (state.earlier) return `${name} (${closedBefore()})`;
    return state.step === undefined ? name : `${name} (${stepWords(state)})`;
  });
  return shown.join(', ') + rest(goals.length - shown.length);
};

/** «Текущие» проекта: цели, под ними — задачи и записи без цели. */
const currentLines = (
  text: TextBuilder,
  { goals = [], tasks, records }: Current,
  { names }: Size,
) => {
  if (goals.length > 0) {
    fact(text.line(), 'Текущие', currentGoals(goals, names));
  }
  if (tasks !== undefined) noGoalTasks(text.line(), tasks);
  if (records !== undefined) {
    fact(text.line(), NO_GOAL_RECORDS, records.count);
  }
};

const project = (text: TextBuilder, one: Project, size: Size) => {
  const { name, nothing, brief, groups = [], moreGoals = 0, current } = one;
  text.paragraph().bold(name);
  standing(text, one);
  if (nothing !== undefined) text.line().text(NOTHING[nothing]);
  if (brief !== undefined && size.brief > 0) {
    text.line().text(cut(brief, size.brief));
  }
  if (size.names > 0) named(text, groups, moreGoals, size);
  else numbers(text, one);
  if (one.apart && one.tasks !== undefined) {
    fact(text.line(), 'Задачи прямо здесь', ownTasks(one.tasks));
  }
  if (one.records !== undefined) {
    fact(text.line(), 'Записей о работе', one.records);
  }
  if (current !== undefined) currentLines(text, current, size);
  if (one.blockers !== undefined) fact(text.line(), 'Мешает', one.blockers);
};

/** Проекты — по абзацу; непоместившиеся — числом. */
export const projectsText = (
  text: TextBuilder,
  { projects = [], moreProjects }: Deeds,
  size: Size,
) => {
  for (const one of projects) project(text, one, size);
  if (moreProjects !== undefined) {
    fact(text.paragraph(), 'Ещё проектов', moreProjects);
  }
};
