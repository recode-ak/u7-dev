import { fact } from '@u7-dev/chat-kit';
import { type Deeds, GOAL_STEPS } from '@u7-dev/ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';
import { capital } from '../shared/capital';
import { cut } from '../shared/cut';
import { EVER, goalFacts } from '../shared/goal-count';
import {
  closedBefore,
  details,
  HERE_RECORDS,
  NO_GOAL_RECORDS,
  noGoalTasks,
  noRecords,
  ownTasks,
  type Span,
  silence,
  stepWords,
  titleOf,
} from './deed-words';

// Проекты внутри итога: имя, под ним состояния с именами целей и число помех.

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

/** Сколько помещаем и какими словами говорим о промежутке. */
export type How = Size & { readonly span: Span };

const NOTHING = {
  goals: 'Целей нет',
  open: 'Открытых целей нет',
  data: 'Данных нет',
} as const;

const standing = (
  text: TextBuilder,
  { state, apart, silent, ...rest }: Project,
  span: Span,
) => {
  const said = apart ? undefined : details(rest, span);
  if (state === undefined) {
    if (said !== undefined) text.line().text(capital(said));
    return;
  }
  const words = capital(stepWords(state, span));
  if (said === undefined) text.line().text(words);
  else fact(text.line(), words, said);
  if (silent) text.text(silence(said, span));
};

const rest = (count: number) => (count > 0 ? ` и ещё ${count}` : '');

const named = (
  text: TextBuilder,
  groups: Groups,
  moreGoals: number,
  { names, span }: How,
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
      titleOf(group, shown.length + hidden, span),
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
  span: Span,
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
    ...(closed === 0
      ? []
      : [{ label: closedBefore(span, closed), count: closed }]),
    ...(more > 0 ? [{ label: 'ещё целей', count: more }] : []),
  ];
  for (const [index, { label, count }] of said.entries()) {
    if (index === 0) fact(text.line(), capital(label), count);
    else text.text(`, ${label}: ${count}`);
  }
};

const currentGoals = (
  goals: NonNullable<Current['goals']>,
  { names, span }: How,
): string => {
  if (names === 0) return `целей ${goals.length}`;
  const shown = goals.slice(0, names).map(({ name, silent, ...state }) => {
    if (state.earlier) return `${name} (${closedBefore(span)})`;
    if (state.step === undefined) return name;
    const words = [
      stepWords(state, span),
      ...(silent ? [noRecords(span)] : []),
    ];
    return `${name} (${words.join(', ')})`;
  });
  return shown.join(', ') + rest(goals.length - shown.length);
};

/** «Текущие» проекта: цели, под ними — задачи и записи без цели. */
const currentLines = (
  text: TextBuilder,
  { goals = [], tasks, records }: Current,
  how: How,
) => {
  if (goals.length > 0) {
    fact(text.line(), 'Текущие', currentGoals(goals, how));
  }
  if (tasks !== undefined) noGoalTasks(text.line(), tasks, how.span);
  if (records !== undefined) {
    fact(text.line(), NO_GOAL_RECORDS, records.count);
  }
};

const project = (text: TextBuilder, one: Project, how: How) => {
  const { name, nothing, brief, groups = [], moreGoals = 0, current } = one;
  text.paragraph().bold(name);
  standing(text, one, how.span);
  if (nothing !== undefined) text.line().text(NOTHING[nothing]);
  if (brief !== undefined && how.brief > 0) {
    text.line().text(cut(brief, how.brief));
  }
  if (one.counted !== undefined) {
    for (const [label, value] of goalFacts(one.counted, EVER)) {
      fact(text.line(), label, value);
    }
  }
  if (how.names > 0) named(text, groups, moreGoals, how);
  else numbers(text, one, how.span);
  if (one.apart && one.tasks !== undefined) {
    fact(text.line(), 'Задачи прямо здесь', ownTasks(one.tasks, how.span));
  }
  if (one.records !== undefined) {
    fact(text.line(), HERE_RECORDS, one.records);
  }
  if (current !== undefined) currentLines(text, current, how);
  if (one.blockers !== undefined) fact(text.line(), 'Мешает', one.blockers);
};

/** Проекты — по абзацу; непоместившиеся — числом. */
export const projectsText = (
  text: TextBuilder,
  { projects = [], moreProjects }: Deeds,
  how: How,
) => {
  for (const one of projects) project(text, one, how);
  if (moreProjects !== undefined) {
    fact(text.paragraph(), 'Ещё проектов', moreProjects);
  }
};
