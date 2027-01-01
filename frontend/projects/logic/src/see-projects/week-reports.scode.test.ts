import { describe, expect, it } from 'bun:test';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import {
  GetSummaryTimeUcDef,
  GetWeekTimeUcDef,
  ListWeeksUcDef,
} from '@u7-dev/domain/reports/contract';
import {
  DaySummariesScreenDef,
  SummaryTimesScreenDef,
  type WeekReportNotificationDef,
  WeekReportsScreenDef,
} from '@u7-dev/ui';
import { CoreErrors, ErrorDef, err, ok } from 'dmg-core';
import { MemoryLogger, testUuid } from 'dmg-core/testing';
import type { NotificationPayloadOf } from 'dmg-ui';
import { ReadStub } from 'dmg-ui/testing';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import * as v from 'valibot';
import {
  MANAGER,
  NOW,
  POLIS_ID,
  PROJECT_ID,
  projectsKit,
} from '../projects-kit.fixture';
import type { Week } from './week-report';
import { WeekReportNotificationCode } from './week-report.ncode';

// Сегодня четверг 24 декабря 2026; недели — с понедельника по воскресенье.

const POLIS = { polisId: POLIS_ID, name: 'u7-dev' };
const BAKERY = { projectId: PROJECT_ID, name: 'Сайт пекарни' };
const FORM = { projectId: testUuid('form'), name: 'Форма' };
const HOUR = 60 * 60 * 1000;
const Asked = v.object({ from: v.string(), to: v.string() });

type Report = Week['reports'][number];
type Blocker = NonNullable<Week['carried']>[number];

const blocker = (text: string, over: Partial<Blocker> = {}): Blocker => ({
  text,
  polis: POLIS,
  goal: BAKERY,
  day: '2026-12-15',
  ...over,
});
const report = (over: Partial<Report> = {}): Report => ({
  id: testUuid('week'),
  from: '2026-12-14',
  to: '2026-12-20',
  made: 'model',
  at: NOW,
  words: { text: 'Собрали корзину.', at: NOW },
  ...over,
});
/** Итог последнего дня недели: по нему ведёт «По дням». */
const daySummary = (
  day: string,
): Week['days'][number]['summaries'][number] => ({
  id: testUuid(day),
  polis: POLIS,
  goal: BAKERY,
  day,
  from: Date.parse(day),
  to: Date.parse(day) + 24 * HOUR,
  timeZone: 'Asia/Oral',
  words: { text: 'Собрали корзину.' },
  made: 'model',
  missed: 0,
});
const week = (from: string, to: string, over: Partial<Week> = {}): Week => ({
  from,
  to,
  reports: [report({ from, to })],
  days: [{ day: to, summaries: [daySummary(to)], count: 1 }],
  ...over,
});

const OLD = week('2026-12-07', '2026-12-13');
const LAST = week('2026-12-14', '2026-12-20');
/** Слова приложение стёрло. */
const ERASED: Report = {
  id: testUuid('erased'),
  from: '2026-12-14',
  to: '2026-12-20',
  made: 'app',
  at: NOW,
};
/** Идёт сейчас: соберут в понедельник в девять. */
const CURRENT = week('2026-12-21', '2026-12-27', {
  reports: [],
  pending: true,
  gatherAt: Date.UTC(2026, 11, 28, 4),
});

type Params = Parameters<typeof WeekReportsScreenDef.at>[0];

/** Открывает страницу; сервис отдаёт недели, которые задевают спрошенные дни. */
const open = async (
  weeks: readonly Week[],
  params: Params = { projectId: PROJECT_ID },
) => {
  const { kit } = projectsKit();
  const asked: { from: string; to: string }[] = [];
  kit.ucs.answer(ListWeeksUcDef, ({ input }) => {
    const { from, to } = v.parse(Asked, input);
    asked.push({ from, to });
    return ok({
      weeks: weeks.filter((one) => one.to >= from && one.from <= to),
      timeZone: 'Asia/Oral',
    });
  });
  const opened = await kit.runtime.open(
    WeekReportsScreenDef.at(params),
    RuntimeKit.options({}),
  );
  const shown = await opened.view();
  return { ...shown, names: shown.actions.map(({ name }) => name), asked };
};

describe('итоги недель', () => {
  it('открывают последнюю собранную, а не ту, что идёт', async () => {
    const { data, names } = await open([OLD, LAST, CURRENT]);
    expect(data).toMatchObject({
      name: 'Сайт пекарни',
      week: {
        words: '14 – 20 декабря',
        report: { text: 'Собрали корзину.', made: 'retold' },
      },
      empty: false,
      earlier: '2026-12-13',
      later: '2026-12-21',
    });
    expect(names).toEqual(['earlier', 'later', 'days']);
  });

  it('по дню — его неделя с соседними; читают месяц в обе стороны', async () => {
    const { data, asked } = await open([OLD, LAST, CURRENT], {
      day: '2026-12-16',
    });
    expect(data).toMatchObject({
      week: { words: '14 – 20 декабря' },
      earlier: '2026-12-13',
      later: '2026-12-21',
    });
    expect(asked).toEqual([{ from: '2026-11-16', to: '2026-12-25' }]);
  });

  it('идёт — сказано, когда соберут; час настал — что собирают', async () => {
    const day = { day: '2026-12-24' };
    expect((await open([LAST, CURRENT], day)).data).toMatchObject({
      week: { wait: { gather: '9:00 28 декабря' } },
    });
    const due = { ...CURRENT, gatherAt: NOW - HOUR };
    const { data } = await open([LAST, due], day);
    expect(data).toMatchObject({ week: { wait: {} } });
    expect(data).not.toHaveProperty('week.wait.gather');
  });

  it('за месяц итога нет — ищут за год, одним запросом', async () => {
    const far = week('2026-06-01', '2026-06-07');
    const { data, asked } = await open([far, CURRENT]);
    expect(data).toMatchObject({
      week: { words: '1 – 7 июня' },
      later: '2026-12-21',
    });
    expect(asked).toEqual([
      { from: '2026-11-25', to: '2026-12-25' },
      { from: '2025-12-25', to: '2026-12-25' },
    ]);
  });

  it('итогов не было вовсе — открывают неделю, что идёт', async () => {
    expect((await open([CURRENT])).data).toMatchObject({
      week: { words: '21 – 27 декабря', wait: {} },
    });
  });

  it('недель нет и polis молчит — разные ответы', async () => {
    expect((await open([])).data).toEqual({
      name: 'Сайт пекарни',
      empty: true,
    });

    const { kit } = projectsKit();
    kit.ucs.answer(
      ListWeeksUcDef,
      err(
        ErrorDef.serialize(
          CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' }),
        ),
      ),
    );
    const opened = await kit.runtime.open(
      WeekReportsScreenDef.at({ projectId: PROJECT_ID }),
      RuntimeKit.options({}),
    );
    expect((await opened.view()).data).toEqual({
      name: 'Сайт пекарни',
      empty: false,
    });
  });

  it('без записей: прежняя помеха видна, а «По дням» вести некуда', async () => {
    const quiet = week('2026-12-14', '2026-12-20', {
      reports: [],
      days: [],
      carried: [blocker('нет цен', { day: '2026-12-10' })],
    });
    const { data, names } = await open([OLD, quiet], { day: '2026-12-20' });
    expect(data).toMatchObject({
      week: {
        quiet: 'noRecords',
        carried: {
          shown: [
            { text: 'нет цен', said: '10 декабря', place: 'Сайт пекарни' },
          ],
        },
      },
    });
    expect(names).toEqual(['earlier', 'times']);
  });

  it('одни записи, итогов дней нет — не тихая, но «По дням» вести некуда', async () => {
    const records = week('2026-12-14', '2026-12-20', {
      reports: [],
      days: [{ day: '2026-12-18', summaries: [], count: 3 }],
    });
    const { data, names } = await open([records], { day: '2026-12-20' });
    expect(data).not.toHaveProperty('week.quiet');
    expect(data).not.toHaveProperty('week.told');
    expect(names).not.toContain('days');
  });

  it('«Данных нет» во все дни — не «записей нет», и «По дням» вести некуда', async () => {
    const day = '2026-12-18';
    const marked = { ...daySummary(day), made: 'none' };
    const silent = week('2026-12-14', '2026-12-20', {
      reports: [],
      days: [{ day, summaries: [marked], count: 0 }],
    });
    const { data, names } = await open([silent], { day });
    expect(data).toMatchObject({ week: { quiet: 'noData' } });
    expect(names).not.toContain('days');
  });

  it('записи дня стёрли, а рассказ о нём остался — неделя не тихая', async () => {
    const day = '2026-12-17';
    const told = week('2026-12-14', '2026-12-20', {
      reports: [],
      days: [
        { day, summaries: [daySummary(day)], count: 0 },
        {
          day: '2026-12-20',
          summaries: [{ ...daySummary('2026-12-20'), made: 'none' }],
          count: 0,
        },
      ],
    });
    const { data } = await open([told], { day });
    expect(data).toMatchObject({ week: { told: day } });
    expect(data).not.toHaveProperty('week.quiet');
  });

  it('стёртый приложением и о труде одного человека — мимо, показывают собранный', async () => {
    const erased = week('2026-12-14', '2026-12-20', {
      reports: [
        ERASED,
        report({ made: 'app', person: { personId: MANAGER } }),
        report(),
      ],
    });
    expect((await open([erased])).data).toMatchObject({
      week: { report: { text: 'Собрали корзину.', made: 'retold' } },
    });
  });

  it('перечень итогов дней — весь, по строкам; их пересказала модель', async () => {
    const text = 'Собрали корзину.\n18 декабря: Выбрали банк.';
    const listed = week('2026-12-14', '2026-12-20', {
      reports: [report({ made: 'list', words: { text, at: NOW } })],
    });
    expect((await open([listed])).data).toMatchObject({
      week: { report: { text, made: 'retold' } },
    });
  });

  it('проект: своё имя у помехи не повторяют, снятые — после живых', async () => {
    const told = week('2026-12-14', '2026-12-20', {
      reports: [
        report({
          words: {
            text: 'Собрали корзину.',
            at: NOW,
            blockers: [
              blocker('нет макета', { maybeCleared: { day: '2026-12-18' } }),
              blocker('нет цен'),
              blocker('нет почты', { goal: FORM }),
            ],
            moreBlockers: 2,
          },
          standing: { due: '2027-02-01', accepted: 1, total: 3 },
          missed: 4,
        }),
      ],
    });
    expect((await open([told])).data).toMatchObject({
      week: {
        report: {
          blockers: {
            shown: [
              { text: 'нет цен', maybeCleared: false },
              { text: 'нет почты', place: 'Форма', maybeCleared: false },
              { text: 'нет макета', maybeCleared: true },
            ],
            more: 2,
          },
          due: '1 февраля 2027',
          goals: { accepted: 1, done: 0, total: 3 },
          missed: 4,
        },
      },
    });
  });
});

describe('неделя компании', () => {
  const rows = (...made: readonly string[]) =>
    week('2026-12-14', '2026-12-20', {
      reports: [
        {
          ...ERASED,
          made: 'rows',
          rows: made.map((one) => ({
            polis: POLIS,
            goal: BAKERY,
            made: one,
            brief: 'Собрали корзину.',
            blockers: [blocker('нет цен')],
          })),
          moreRows: 2,
          other: { count: 3 },
        },
      ],
    });

  it('по строке на проект, прочее — числом; расписание — отсюда', async () => {
    const { data, names } = await open([rows('app')], {});
    expect(data).toMatchObject({
      week: {
        report: {
          made: 'asIs',
          rows: [
            {
              name: 'Сайт пекарни',
              brief: 'Собрали корзину.',
              blockers: { shown: [{ text: 'нет цен' }], more: 0 },
            },
          ],
          moreRows: 2,
          other: { count: 3 },
        },
      },
    });
    expect(data).not.toHaveProperty('name');
    expect(names).toEqual(['projects', 'days', 'times']);
  });

  it('строка без начала рассказа — неделя открывается', async () => {
    const one = rows('app');
    const bare = one.reports.map((told) => ({
      ...told,
      rows: told.rows?.map(({ polis, goal, made }) => ({ polis, goal, made })),
    }));
    const { data } = await open([{ ...one, reports: bare }], {});
    expect(data).toMatchObject({
      week: { report: { rows: [{ name: 'Сайт пекарни' }] } },
    });
    expect(data).not.toHaveProperty('week.report.rows.0.brief');
  });

  it('приложение прислало слова о компании — строки проектов рядом', async () => {
    const both = rows('app');
    const sent = {
      ...both,
      reports: [report({ made: 'app' }), ...both.reports],
    };
    expect((await open([sent], {})).data).toMatchObject({
      week: {
        report: {
          text: 'Собрали корзину.',
          made: 'asIs',
          rows: [{ name: 'Сайт пекарни' }],
          moreRows: 2,
        },
      },
    });
  });

  it('хоть одну строку пересказала модель — предупреждают', async () => {
    expect((await open([rows('app', 'model')], {})).data).toMatchObject({
      week: { report: { made: 'retold' } },
    });
  });
});

describe('расписание недели', () => {
  const shown = async (gatherAt: number, from: string) => {
    const { kit } = projectsKit();
    const silent = err(
      ErrorDef.serialize(
        CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' }),
      ),
    );
    kit.ucs.answer(GetPolisUcDef, silent);
    kit.ucs.answer(GetSummaryTimeUcDef, silent);
    kit.ucs.answer(
      GetWeekTimeUcDef,
      ok({
        company: POLIS,
        weekday: 2,
        hour: 9,
        timeZone: 'Asia/Oral',
        week: { from, to: '2026-12-28', gatherAt },
      }),
    );
    const opened = await kit.runtime.open(
      SummaryTimesScreenDef.at({}),
      RuntimeKit.options({}),
    );
    return (await opened.view()).data;
  };

  it('час настал — собирают сейчас, а не «соберут» в прошлом', async () => {
    const data = await shown(NOW, '2026-12-28');
    expect(data).toMatchObject({ week: { words: '28 декабря' } });
    expect(data).not.toHaveProperty('week.gather');
  });

  it('час впереди — когда соберут', async () => {
    expect(await shown(Date.UTC(2026, 11, 29, 4), '2026-12-22')).toMatchObject({
      week: { words: '22 – 28 декабря', gather: '9:00 29 декабря' },
    });
  });
});

describe('сообщение «Итог недели»', () => {
  const payload: NotificationPayloadOf<typeof WeekReportNotificationDef> = {
    companyId: POLIS_ID,
    personId: testUuid('nurbolat'),
    from: LAST.from,
    to: LAST.to,
    lastDay: { summaryId: testUuid('sunday'), day: LAST.to },
  };
  const place = { locale: 'ru-RU', timeZone: 'Asia/Oral' };
  const note = new WeekReportNotificationCode({
    polisId: POLIS_ID,
    clock: () => NOW,
    logger: new MemoryLogger(),
  });

  it('слова — той недели, о которой событие', async () => {
    const stub = new ReadStub().answer(
      ListWeeksUcDef,
      ok({ weeks: [OLD, LAST], timeZone: 'Asia/Oral' }),
    );
    expect(
      await note.load(stub.notificationContext({ payload, place })),
    ).toMatchObject(
      ok({ words: '14 – 20 декабря', report: { text: 'Собрали корзину.' } }),
    );
  });

  it('polis замолчал — уходит без слов: второго не будет', async () => {
    const stub = new ReadStub().answer(
      ListWeeksUcDef,
      CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'polis' }),
    );
    expect(
      await note.load(stub.notificationContext({ payload, place })),
    ).toEqual(
      ok({ words: '14 – 20 декабря', carried: { shown: [], more: 0 } }),
    );
  });

  it('«Итог дня» — только если о последнем дне ещё не говорили', () => {
    const toWeek = WeekReportsScreenDef.at({ day: LAST.to });
    expect(note.links(undefined, payload)).toEqual([
      toWeek,
      DaySummariesScreenDef.at({
        day: LAST.to,
        summaryId: testUuid('sunday'),
      }),
    ]);
    const { companyId, personId, from, to } = payload;
    expect(note.links(undefined, { companyId, personId, from, to })).toEqual([
      toWeek,
    ]);
  });
});
