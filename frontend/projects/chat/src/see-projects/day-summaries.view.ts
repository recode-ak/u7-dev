import { fact, whole } from '@u7-dev/chat-kit';
import { DaySummariesScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import {
  ScreenPresenter,
  TextBuilder,
  type ViewOption,
  ViewRows,
} from 'dmg-ui/chat-ui';
import { facts, goalFacts } from '../shared/goal-count';
import { blockerText } from './blocker-text';
import { deedsText } from './deeds-text';

type Data = DataOf<typeof DaySummariesScreenDef>;
type Summary = NonNullable<Data['summary']>;
type Words = Extract<Summary, { readonly kind: 'words' }>;
type Empty = NonNullable<Data['empty']>;

const SILENT = 'Итоги сейчас не открываются, загляни чуть позже.';
const NO_DATA = 'Данных нет.';
const NO_NAME = 'Без имени';
const MADE = {
  retold: 'Пересказала модель, возможны неточности.',
  listed: 'Это перечень записей, без пересказа.',
  asIs: undefined,
} as const;

const people = (text: TextBuilder, { people }: Words) => {
  if (people.length === 0) return;
  text.paragraph().bold('Кто что сделал:');
  for (const { name = NO_NAME, text: did } of people) {
    text.line().text(did === undefined ? name : `${name} — ${did}`);
  }
};

const blockers = (text: TextBuilder, { blockers }: Words) => {
  const { shown, more } = blockers;
  if (shown.length === 0 && more === 0) return;
  text.paragraph().bold('Мешает:');
  for (const blocker of shown) text.line().text(blockerText(blocker));
  if (more > 0) fact(text.line(), 'И ещё', more);
};

const standing = (
  text: TextBuilder,
  { due, goals }: Pick<Summary, 'due' | 'goals'>,
) =>
  facts(text, [
    ...(due === undefined ? [] : ([['Срок', due]] as const)),
    ...(goals === undefined ? [] : goalFacts(goals)),
  ]);

/** Чему здесь верить и чего нет. */
const notes = (text: TextBuilder, summary: Summary) => {
  const { missed } = summary;
  const said = [
    summary.kind === 'words' ? MADE[summary.made] : undefined,
    missed > 0 ? `Не вошло записей: ${missed}.` : undefined,
  ].filter((note) => note !== undefined);
  if (said.length > 0) text.paragraph().text(said.join(' '));
};

/** Что сделано: рассказом, из дел или сказать нечего. */
const told = (text: TextBuilder, summary: Summary) => {
  if (summary.kind === 'deeds') {
    const { deeds, due, goals } = summary;
    deedsText(text, deeds, due);
    standing(text, { goals });
    return;
  }
  if (summary.kind === 'words') {
    text.paragraph().text(summary.text);
    people(text, summary);
    blockers(text, summary);
  } else text.paragraph().text(NO_DATA);
  standing(text, summary);
};

/** Куда листать дальше некуда. */
const END = {
  earlier: 'За год до этого дня итогов нет.',
  later: 'Позже итогов нет.',
} as const;

/** Итогов нет: сказать, когда ждать, а не показать пустое. */
const wait = ({ ever, next }: Empty): string => {
  const when =
    next === undefined
      ? 'Их собирают раз в день'
      : `${ever ? 'Следующий' : 'Первый'} соберут в ${next}`;
  return `${ever ? 'За год итогов нет.' : 'Итогов пока нет.'} ${when}, если за день что-то сделают.`;
};

/** Что сказать вместо итога. */
const instead = ({ empty, missing }: Pick<Data, 'empty' | 'missing'>) => {
  if (missing !== undefined) return `За ${missing} итога здесь нет.`;
  return empty === undefined ? SILENT : wait(empty);
};

const LEVELS: readonly string[] = ['projects', 'goals', 'company', 'project'];

/** Вниз и вверх — рядом, и неделя с ними, пока в ряду не больше двух. */
const rows = (options: readonly ViewOption[]) => {
  const levels = options.filter(
    (option) => option.kind === 'action' && LEVELS.includes(option.name),
  );
  return ViewRows.of(options)
    .join('turn', ['earlier', 'later'])
    .join('level', levels.length > 1 ? LEVELS : [...LEVELS, 'weeks']).options;
};

/** «Итоги дней» в беседе. */
export const DaySummariesView = ScreenPresenter.of(DaySummariesScreenDef, {
  render: ({ data }, kit) => {
    if (data === undefined) return kit.message(DaySummariesScreenDef.label);
    const { name, summary, empty, missing, end } = data;
    const options = rows(kit.options);
    const text = new TextBuilder();
    if (name !== undefined) text.bold(name).line();
    if (summary === undefined) {
      text.text(DaySummariesScreenDef.label);
      text.paragraph().text(instead({ empty, missing }));
      return kit.message(text.build(), options);
    }
    fact(text, 'Итог дня', summary.day);
    if (summary.span !== undefined) text.text(`, ${summary.span}`);
    told(text, summary);
    notes(text, summary);
    if (end !== undefined) text.paragraph().text(END[end]);
    return whole(kit, text.build(), options);
  },
});
