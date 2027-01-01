import {
  type ListWeeksUcDef,
  mainStory,
} from '@u7-dev/domain/reports/contract';
import type { SummaryBlockers, WeekReport, WeekRow } from '@u7-dev/ui';
import type { OutputOf } from 'dmg-core';
import type { Calendar } from '../shared/calendar';

export type Week = OutputOf<typeof ListWeeksUcDef>['weeks'][number];
type Report = Week['reports'][number];
type Row = NonNullable<Report['rows']>[number];
type Blocker = NonNullable<Week['carried']>[number];
type Blockers = {
  readonly blockers?: readonly Blocker[] | undefined;
  readonly moreBlockers?: number | undefined;
};

/**
 * Дословно — только присланное приложением. Перечень polis складывает из
 * итогов дней, а их пересказала модель; незнакомое — тоже предупредить честнее.
 */
const madeOf = (makes: readonly string[]): WeekReport['made'] =>
  makes.every((made) => made === 'app') ? 'asIs' : 'retold';

const nameOf = ({ polis, goal }: Pick<Row, 'polis' | 'goal'>) =>
  goal?.name ?? polis.name;

/** Помехи; «возможно, снятые» — после живых, место — если оно не `about`. */
const blockersOf = (
  { blockers = [], moreBlockers = 0 }: Blockers,
  about: string | undefined,
): SummaryBlockers => {
  const shown = blockers.map((blocker) => ({
    text: blocker.text,
    ...(nameOf(blocker) === about ? {} : { place: nameOf(blocker) }),
    maybeCleared: blocker.maybeCleared !== undefined,
  }));
  return {
    shown: [
      ...shown.filter(({ maybeCleared }) => !maybeCleared),
      ...shown.filter(({ maybeCleared }) => maybeCleared),
    ],
    more: moreBlockers,
  };
};

const standingOf = (
  standing: Report['standing'],
  calendar: Calendar,
): Pick<WeekRow, 'due' | 'goals'> => {
  const { due, accepted, done = 0, total } = standing ?? {};
  return {
    ...(due === undefined ? {} : { due: calendar.day(due) }),
    ...(accepted === undefined || total === undefined
      ? {}
      : { goals: { accepted, done, total } }),
  };
};

const rowOf = (row: Row, calendar: Calendar): WeekRow => ({
  name: nameOf(row),
  ...(row.brief === undefined ? {} : { brief: row.brief }),
  blockers: blockersOf(row, nameOf(row)),
  ...standingOf(row.standing, calendar),
});

/** Итог недели, каким его показывают. */
export const weekReport = (
  week: Week,
  about: string | undefined,
  calendar: Calendar,
): WeekReport | undefined => {
  const main = mainStory(week.reports);
  if (main === undefined) return undefined;
  const { words, standing, missed = 0 } = main;
  // О компании прислали рассказ — строки проектов стоят за ним, и помехи в них.
  const {
    rows,
    moreRows = 0,
    other,
  } = week.reports.find((one) => one.rows !== undefined) ?? main;
  return {
    ...(words === undefined ? {} : { text: words.text }),
    made: madeOf([
      ...(main.rows === undefined ? [main.made] : []),
      ...(rows ?? []).map(({ made }) => made),
    ]),
    blockers: blockersOf(words ?? {}, about),
    ...standingOf(standing, calendar),
    rows: (rows ?? []).map((row) => rowOf(row, calendar)),
    moreRows,
    ...(other && {
      other: { count: other.count, blockers: blockersOf(other, about) },
    }),
    missed,
  };
};

/** Прежние помехи, о которых в эту неделю молчали; с днём, когда сказали. */
export const carriedBlockers = (
  { carried = [] }: Week,
  about: string | undefined,
  calendar: Calendar,
): SummaryBlockers => ({
  shown: carried.map((blocker) => ({
    text: blocker.text,
    ...(nameOf(blocker) === about ? {} : { place: nameOf(blocker) }),
    said: calendar.day(blocker.day),
    maybeCleared: blocker.maybeCleared !== undefined,
  })),
  more: 0,
});
