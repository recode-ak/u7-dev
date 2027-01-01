import { fact, whole } from '@u7-dev/chat-kit';
import {
  SPANS,
  type SummaryBlockers,
  type WeekReport,
  WeekReportsScreenDef,
} from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';
import { facts, goalFacts } from '../shared/goal-count';
import { blockerText } from './blocker-text';
import { FULL } from './company-text';
import { levelRows } from './level-rows';
import { carriedText, weekText } from './week-deeds-text';

type Week = NonNullable<DataOf<typeof WeekReportsScreenDef>['week']>;

const SILENT = 'Итоги сейчас не открываются, загляни чуть позже.';
const EMPTY = 'Недель ещё нет.';
const GATHERING = 'Итог сейчас собирают, загляни чуть позже.';
const QUIET = {
  noRecords: 'За неделю записей нет.',
  noData: 'Данных за неделю нет: их не прислали.',
} as const;
const UNTOLD = 'Итога за эту неделю нет, а итоги дней есть — смотри по дням.';
const RECORDS_ONLY =
  'Итога за эту неделю нет, и итогов дней тоже, хотя записи были.';
/** Строк нет: «вне этих проектов» было бы ни о чём. */
const NO_ROWS = 'Рассказов о проектах нет, а записей за неделю';
const MADE = {
  retold: 'Пересказала модель, возможны неточности.',
  asIs: undefined,
} as const;

const blockers = (
  text: TextBuilder,
  label: string,
  { shown, more }: SummaryBlockers,
) => {
  if (shown.length === 0 && more === 0) return;
  text.line().bold(label);
  if (shown.length === 1 && shown[0] && more === 0) {
    text.text(` ${blockerText(shown[0])}`);
    return;
  }
  for (const blocker of shown) text.line().text(blockerText(blocker));
  if (more > 0) fact(text.line(), 'И ещё', more);
};

const standing = (
  text: TextBuilder,
  { due, goals }: Pick<WeekReport, 'due' | 'goals'>,
) => {
  const list = [
    ...(due === undefined ? [] : ([['Срок', due]] as const)),
    ...(goals === undefined ? [] : goalFacts(goals)),
  ];
  for (const [label, value] of list) fact(text.line(), label, value);
};

const rows = (text: TextBuilder, { rows, moreRows, other }: WeekReport) => {
  for (const row of rows) {
    text.paragraph().bold(row.name);
    if (row.brief !== undefined) text.line().text(row.brief);
    blockers(text, 'Мешает:', row.blockers);
    standing(text, row);
  }
  if (moreRows > 0) facts(text, [['Ещё проектов', moreRows]]);
  if (other === undefined) return;
  if (rows.length > 0) {
    facts(text, [['Записей вне этих проектов', other.count]]);
  } else facts(text, [[NO_ROWS, other.count]]);
  blockers(text, 'Мешает:', other.blockers);
};

/** Прежняя неделя: рассказы и помехи словами. */
const retold = (text: TextBuilder, told: WeekReport) => {
  if (told.text !== undefined) text.paragraph().text(told.text);
  if (told.blockers.shown.length > 0 || told.blockers.more > 0) {
    blockers(text.line(), 'Мешает:', told.blockers);
  }
  if (told.due !== undefined || told.goals !== undefined) {
    standing(text.line(), told);
  }
  rows(text, told);
};

const report = (text: TextBuilder, told: WeekReport) => {
  if (told.deeds === undefined) retold(text, told);
  else {
    weekText(text, told);
    if (told.goals !== undefined) facts(text, goalFacts(told.goals));
  }
  const said = [
    MADE[told.made],
    told.missed > 0 ? `Не вошло записей: ${told.missed}.` : undefined,
  ].filter((note) => note !== undefined);
  if (said.length > 0) text.paragraph().text(said.join(' '));
};

/** Итога нет: будет ли и что тогда было. */
const without = ({ wait, quiet, told }: Week): string => {
  if (wait === undefined) {
    if (quiet !== undefined) return QUIET[quiet];
    return told === undefined ? RECORDS_ONLY : UNTOLD;
  }
  if (wait.gather === undefined) return GATHERING;
  return `Неделя ещё не собрана. Итог будет после ${wait.gather}.`;
};

const instead = (empty: boolean, missing: string | undefined): string => {
  if (missing !== undefined) return `За ${missing} итога здесь нет.`;
  return empty ? EMPTY : SILENT;
};

/** «Итоги недель» в беседе. */
export const WeekReportsView = ScreenPresenter.of(WeekReportsScreenDef, {
  render: ({ data }, kit) => {
    if (data === undefined) return kit.message(WeekReportsScreenDef.label);
    const { name, week, empty, missing } = data;
    const options = levelRows(kit.options, 'days');
    const text = new TextBuilder();
    if (name !== undefined) text.bold(name).line();
    if (week === undefined) {
      text.text(WeekReportsScreenDef.label);
      text.paragraph().text(instead(empty, missing));
      return kit.message(text.build(), options);
    }
    fact(text, SPANS.week.title, week.words);
    if (week.report === undefined) text.paragraph().text(without(week));
    else report(text, week.report);
    if (week.report?.deeds !== undefined) {
      carriedText(text, week.carried, FULL.names);
    } else if (week.carried.shown.length > 0) {
      blockers(text.line(), 'Мешает с прошлых недель:', week.carried);
    }
    return whole(kit, text.build(), options);
  },
});
