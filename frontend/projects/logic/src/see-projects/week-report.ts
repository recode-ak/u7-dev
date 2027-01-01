import {
  type ListWeeksUcDef,
  mainStory,
} from '@u7-dev/domain/reports/contract';
import type { SummaryBlockers, WeekReport, WeekRow } from '@u7-dev/ui';
import type { OutputOf } from 'dmg-core';
import type { Calendar } from '../shared/calendar';
import { isClosed } from './deed-goals';
import { deedsOf } from './deeds';
import type { About } from './summary-blockers';

export type Week = OutputOf<typeof ListWeeksUcDef>['weeks'][number];
type Report = Week['reports'][number];
type Row = NonNullable<Report['rows']>[number];
type Blocker = NonNullable<Week['carried']>[number];
type Blockers = {
  readonly blockers?: readonly Blocker[] | undefined;
  readonly moreBlockers?: number | undefined;
};

/**
 * Дословно — только дела и присланное приложением. Перечень polis складывает из
 * итогов дней, а их пересказала модель; незнакомое — тоже предупредить честнее.
 */
const AS_IS: ReadonlySet<string> = new Set(['app', 'deeds']);
const madeOf = (makes: readonly string[]): WeekReport['made'] =>
  makes.every((made) => AS_IS.has(made)) ? 'asIs' : 'retold';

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

/** О компании прислали рассказ — строки проектов стоят за ним, и помехи в них. */
const storiesOf = ({ reports }: Week) => {
  const main = mainStory(reports);
  return (
    main && {
      main,
      listed: reports.find(({ rows }) => rows !== undefined) ?? main,
    }
  );
};

/** Неделя из дел; прежние показываем, как показывали. */
export const isFresh = (week: Week): boolean => {
  const stories = storiesOf(week);
  if (stories === undefined) return false;
  const { main, listed } = stories;
  return (
    main.deeds !== undefined ||
    main.quiet === true ||
    listed.steps !== undefined ||
    listed.outside !== undefined ||
    (listed.rows ?? []).some(
      ({ made, state, goalsTotal }) =>
        made === 'deeds' || state !== undefined || goalsTotal !== undefined,
    )
  );
};

/**
 * Всё рассказали приложения: дел нет, показана как прежняя, но у каждой строки
 * своя неделя есть. Собранная до выпуска — неотличима и тоже ведёт вниз. Без
 * строк ответ не важен: вести не к кому.
 */
const byApps = (week: Week): boolean =>
  (storiesOf(week)?.listed.rows ?? []).every(({ made }) => made === 'app');

/** Ведёт ли неделя к тем, кто в её строках. */
export const leadsDown = (week: Week): boolean => isFresh(week) || byApps(week);

/** Что внутри недели: у компании — строки, у прочих — в делах. */
export const weekInside = (week: Week) => {
  const { main, listed } = storiesOf(week) ?? {};
  const { rows, moreRows } = listed ?? {};
  return {
    ...main?.deeds,
    ...(rows === undefined ? {} : { projects: rows }),
    ...(moreRows === undefined ? {} : { moreProjects: moreRows }),
  };
};

/** Отчёт, чьи это строки: по нему их находит список. */
export const insideId = (week: Week): string | undefined =>
  storiesOf(week)?.listed.id;

/** Чья неделя — по итогам дней в ней. */
export const nameIn = ({ days }: Week): string | undefined => {
  const told = days.flatMap(({ summaries }) => summaries).at(-1);
  return told && (told.goal ?? told.polis).name;
};

/**
 * Строка прежней недели рядом с новыми: помехи числом, счёт — её. Срока не
 * берём: проект это или цель, по ней не узнать, а у проекта его не показываем.
 */
const plainRow = ({
  blockers = [],
  moreBlockers = 0,
  standing = {},
  ...row
}: Omit<Row, 'made'>) => {
  const { accepted, done = 0, total } = standing;
  return {
    ...row,
    blockersTotal: row.blockersTotal ?? blockers.length + moreBlockers,
    ...(accepted === undefined || total === undefined
      ? {}
      : { counted: { accepted, done, total } }),
  };
};

const totalsOf = ({
  accepted = 0,
  submitted = 0,
}: NonNullable<Report['steps']>): Pick<WeekReport, 'totals'> =>
  accepted + submitted === 0
    ? {}
    : {
        totals: {
          ...(accepted === 0 ? {} : { accepted }),
          ...(submitted === 0 ? {} : { submitted }),
        },
      };

/** О ком неделя и кто её читает. */
export type Asker = {
  readonly about: About;
  readonly ofCompany: boolean;
  /** Имя того, о ком; нет — места у помех названы все. */
  readonly name: string | undefined;
  readonly reader: string | undefined;
};

/** Итог недели, каким его показывают. */
export const weekReport = (
  week: Week,
  { name, ...asker }: Asker,
  calendar: Calendar,
): WeekReport | undefined => {
  const stories = storiesOf(week);
  if (stories === undefined) return undefined;
  const { main, listed } = stories;
  const { words, missed = 0 } = main;
  const { rows = [], moreRows = 0, other } = listed;
  const report = {
    ...(words === undefined ? {} : { text: words.text }),
    made: madeOf([
      ...(main.rows === undefined ? [main.made] : []),
      ...rows.map(({ made }) => made),
    ]),
    blockers: blockersOf(words ?? {}, name),
    ...(other && {
      other: { count: other.count, blockers: blockersOf(other, name) },
    }),
    missed,
  };
  const { due, goals } = standingOf(main.standing, calendar);
  const count = goals === undefined ? {} : { goals };
  if (!isFresh(week)) {
    return {
      ...report,
      ...(due === undefined ? {} : { due }),
      ...count,
      rows: rows.map((row) => rowOf(row, calendar)),
      moreRows,
    };
  }
  const { outside = main.deeds?.outside } = listed;
  const inside = weekInside(week);
  const said = {
    ...inside,
    ...(inside.projects && { projects: inside.projects.map(plainRow) }),
    outside,
  };
  return {
    ...report,
    ...(due === undefined || isClosed(main.deeds?.state) ? {} : { due }),
    ...count,
    rows: [],
    moreRows: 0,
    deeds: deedsOf(said, { ...asker, span: 'week', calendar }),
    ...(main.quiet ? { quiet: true } : {}),
    ...(listed.rows?.length === 0 && !main.quiet ? { rowless: true } : {}),
    ...totalsOf(listed.steps ?? {}),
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
