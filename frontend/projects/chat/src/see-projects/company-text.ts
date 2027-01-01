import { fact } from '@u7-dev/chat-kit';
import { type Deeds, GOAL_STEPS } from '@u7-dev/ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';
import { cut } from '../shared/cut';
import { capital, details, SPAN, stepWords, titleOf } from './deed-words';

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
  if (apart && rest.tasks !== undefined) {
    const { done, total, today } = rest.tasks;
    fact(text.line(), `Отдельных задач сделано ${SPAN}`, today);
    if (total > done) text.text(`, осталось: ${total - done}`);
  }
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

/** Одним счётом: «Ждут приёмки: 3, в работе: 5, закрыты раньше: 1». */
const numbers = (text: TextBuilder, { groups = [], steps = [] }: Project) => {
  const closed = groups.find(({ earlier }) => earlier)?.total ?? 0;
  const said = [
    ...steps.map(({ step, count }) => ({
      label: GOAL_STEPS[step][count === 1 ? 'one' : 'many'],
      count,
    })),
    ...(closed === 0
      ? []
      : [
          {
            label: closed === 1 ? 'закрыта раньше' : 'закрыты раньше',
            count: closed,
          },
        ]),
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
    const known = state.step !== undefined || state.earlier;
    return known
      ? `${name} — ${state.earlier ? 'закрыта раньше' : stepWords(state)}`
      : name;
  });
  return shown.join(', ') + rest(goals.length - shown.length);
};

/** «Текущие» проекта — одной строкой. */
const currentLine = (
  text: TextBuilder,
  { goals = [], tasks, records }: Current,
  { names }: Size,
) => {
  const said = [
    ...(goals.length === 0 ? [] : [currentGoals(goals, names)]),
    ...(tasks === undefined
      ? []
      : [
          [
            ...(tasks.done === 0
              ? []
              : [`сделано задач ${SPAN} ${tasks.done}`]),
            ...(tasks.left === 0
              ? []
              : [`осталось ${tasks.done === 0 ? 'задач ' : ''}${tasks.left}`]),
          ].join(', '),
        ]),
    ...(records === undefined ? [] : [`записей ${records.count}`]),
  ];
  fact(text.line(), 'Текущие', said.join('; '));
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
  if (one.records !== undefined) fact(text.line(), 'Записей', one.records);
  if (current !== undefined) currentLine(text, current, size);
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
