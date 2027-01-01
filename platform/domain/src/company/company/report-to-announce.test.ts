import { describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import { reportToAnnounce, type WeekReport } from './report-to-announce';
import type { DaySummary } from './summary-to-announce';

// Уральск — UTC+5: пять утра там — полночь по UTC, девять — четыре.
// Неделя 28 декабря – 3 января, собирают в понедельник 4 января в 9:00.

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
/** Пять утра понедельника: кончилось воскресенье. */
const CLOSED = Date.UTC(2027, 0, 4);
const NINE = CLOSED + 4 * HOUR;
const WAIT_UNTIL = NINE + 3.5 * HOUR;

const WEEK: WeekReport = {
  from: '2026-12-28',
  to: '2027-01-03',
  reports: [{ words: { text: 'Собрали корзину.', at: 0 } }],
};
const PENDING: WeekReport = { ...WEEK, reports: [], pending: true };
const BEFORE: WeekReport = {
  from: '2026-12-21',
  to: '2026-12-27',
  reports: [{ words: { text: 'Собрали корзину.', at: 0 } }],
};

const sunday = (more: Partial<DaySummary> = {}): DaySummary => ({
  id: testUuid('sunday'),
  day: '2027-01-03',
  to: CLOSED,
  timeZone: 'Asia/Oral',
  made: 'model',
  ...more,
});
/** Этим днём кончается неделя. */
const LAST_DAY = { weekId: testUuid('week'), from: WEEK.from, to: WEEK.to };
/** Воскресенье, когда неделю ещё не собрали. */
const WAITING = sunday({
  week: { ...LAST_DAY, gatherAt: NINE, waitUntil: WAIT_UNTIL },
});

type Case = {
  readonly summaries?: readonly DaySummary[];
  readonly weeks?: readonly WeekReport[];
  readonly at?: number;
  readonly announcedTo?: number;
  readonly announcedWeek?: string;
};

/** О чём скажет бот: за какой день и за какую неделю. */
const told = ({
  summaries = [sunday()],
  weeks = [BEFORE, WEEK],
  at = NINE,
  ...said
}: Case) => {
  const report = reportToAnnounce(
    { summaries, weeks, timeZone: 'Asia/Oral' },
    said,
    at,
  );
  return report && { day: report.summary?.day, week: report.week?.to };
};

describe('неделя собрана', () => {
  it('одно сообщение — о неделе, последний её день — в нём же', () => {
    expect(told({})).toEqual({ day: '2027-01-03', week: '2027-01-03' });
  });

  it.each([
    ['08:59', NINE - 1, undefined],
    ['20:59', NINE + 12 * HOUR - 1, '2027-01-03'],
    ['21:00', NINE + 12 * HOUR, undefined],
    ['девять вторника', NINE + DAY, '2027-01-03'],
    ['двадцать часов вторника', NINE + DAY + 11 * HOUR, '2027-01-03'],
    ['девять среды', NINE + 2 * DAY, undefined],
  ])('%s', (_, at, week) => {
    expect(told({ at, summaries: [] })?.week).toBe(week);
  });

  it('о дне уже сказали — неделя отдельно', () => {
    expect(told({ at: NINE + 4 * HOUR, announcedTo: CLOSED })).toEqual({
      day: undefined,
      week: '2027-01-03',
    });
  });

  it('о неделе уже сказали — молчит', () => {
    expect(
      told({ announcedTo: CLOSED, announcedWeek: '2027-01-03' }),
    ).toBeUndefined();
  });

  it('о неделе уже сказали, кончился новый день — скажет о нём', () => {
    const monday = sunday({ day: '2027-01-04', to: CLOSED + DAY });
    expect(
      told({
        summaries: [sunday(), monday],
        at: NINE + DAY,
        announcedTo: CLOSED,
        announcedWeek: '2027-01-03',
      }),
    ).toEqual({ day: '2027-01-04', week: undefined });
  });

  it('бот лежал до вторника: неделя, а новый день — следующим сообщением', () => {
    const monday = sunday({ day: '2027-01-04', to: CLOSED + DAY });
    const summaries = [sunday(), monday];
    const at = NINE + DAY;
    expect(told({ summaries, at })).toEqual({
      day: undefined,
      week: '2027-01-03',
    });
    expect(told({ summaries, at, announcedWeek: '2027-01-03' })).toEqual({
      day: '2027-01-04',
      week: undefined,
    });
  });

  it('старшая неделя после новой не уходит', () => {
    expect(
      told({ weeks: [BEFORE], summaries: [], announcedWeek: '2027-01-03' }),
    ).toBeUndefined();
  });
});

describe('неделю ещё собирают', () => {
  const weeks = [BEFORE, PENDING];

  it('ждёт её вместе с днём до срока, потом говорит о дне одном', () => {
    const waiting = { weeks, summaries: [WAITING] };
    expect(told(waiting)).toBeUndefined();
    expect(told({ ...waiting, at: WAIT_UNTIL - 1 })).toBeUndefined();
    expect(told({ ...waiting, at: WAIT_UNTIL })).toEqual({
      day: '2027-01-03',
      week: undefined,
    });
  });

  it('соберут вечером — утром говорит о дне, не дожидаясь', () => {
    const evening = NINE + 9 * HOUR;
    const summaries = [
      sunday({
        week: { ...LAST_DAY, gatherAt: evening, waitUntil: evening + HOUR },
      }),
    ];
    expect(told({ weeks, summaries })).toEqual({
      day: '2027-01-03',
      week: undefined,
    });
  });
});

describe('о неделе сказать нечего', () => {
  it('обработана без отчёта — только день', () => {
    const weeks = [BEFORE, { ...WEEK, reports: [] }];
    expect(told({ weeks, summaries: [sunday({ week: LAST_DAY })] })).toEqual({
      day: '2027-01-03',
      week: undefined,
    });
  });

  it('у проектов рассказов нет, одно число записей — не новость', () => {
    const counted = { ...WEEK, reports: [{ rows: [], other: { count: 35 } }] };
    expect(told({ weeks: [counted] })).toEqual({
      day: '2027-01-03',
      week: undefined,
    });
    expect(told({ summaries: [], weeks: [counted] })).toBeUndefined();
  });

  it('строка о проекте без слов о компании — новость', () => {
    const rows = [
      {
        polis: { polisId: testUuid('bakery'), name: 'Сайт пекарни' },
        made: 'list',
        brief: 'Собрали корзину.',
      },
    ];
    expect(
      told({ summaries: [], weeks: [{ ...WEEK, reports: [{ rows }] }] }),
    ).toMatchObject({ week: WEEK.to });
  });

  it('число записей и помеха среди них — уже новость', () => {
    const blockers = [
      {
        text: 'нет цен',
        polis: { polisId: testUuid('u7-dev'), name: 'u7-dev' },
        day: '2026-12-30',
      },
    ];
    const weeks = [
      { ...WEEK, reports: [{ rows: [], other: { count: 35, blockers } }] },
    ];
    expect(told({ summaries: [], weeks })).toMatchObject({ week: WEEK.to });
  });

  const moved = {
    polis: { polisId: testUuid('bakery'), name: 'Сайт пекарни' },
    made: 'deeds',
    goalsTotal: 1,
  };

  it('тихая, хоть и со строками, — не новость, а её последний день — новость', () => {
    const quiet = {
      ...WEEK,
      reports: [{ rows: [moved], quiet: true as const }],
    };
    expect(told({ summaries: [], weeks: [quiet] })).toBeUndefined();
    const summaries = [sunday({ week: LAST_DAY })];
    expect(told({ summaries, weeks: [quiet] })).toEqual({
      day: '2027-01-03',
      week: undefined,
    });
  });

  it.each([
    ['строки из дел', { rows: [moved] }, WEEK.to],
    ['дела без строк', { deeds: { count: 1 } }, WEEK.to],
    [
      'закрыты задачи без цели',
      { rows: [], outside: { count: 2, tasks: { done: 2, open: 0 } } },
      WEEK.to,
    ],
    [
      'без цели — одни записи и открытые задачи',
      { rows: [], outside: { count: 2, tasks: { done: 0, open: 3 } } },
      undefined,
    ],
    ['без цели — одни записи', { rows: [], outside: { count: 2 } }, undefined],
  ])('%s', (_name, report, week) => {
    const weeks = [{ ...WEEK, reports: [report] }];
    expect(told({ summaries: [], weeks })?.week).toBe(week);
  });

  it('день посреди недели — как прежде', () => {
    const wednesday = sunday({ day: '2026-12-30', to: CLOSED - 4 * DAY });
    expect(
      told({
        weeks: [BEFORE, PENDING],
        summaries: [wednesday],
        at: NINE - 4 * DAY,
      }),
    ).toEqual({ day: '2026-12-30', week: undefined });
  });
});
