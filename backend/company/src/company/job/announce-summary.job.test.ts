import { beforeEach, describe, expect, it } from 'bun:test';
import {
  AnnounceSummaryJobDef,
  CompanyAr,
  CompanyModuleDef,
} from '@u7-dev/domain/company';
import { GetPolisUcDef, PolisModuleDef } from '@u7-dev/domain/polis/contract';
import {
  ListDaySummariesUcDef,
  ReportsModuleDef,
} from '@u7-dev/domain/reports/contract';
import { CoreErrors, type InputOf, type OutputOf, ok } from 'dmg-core';
import { ModuleFacades, Trace } from 'dmg-core/app';
import {
  expectOk,
  StubFacade,
  testAppContext,
  testUuid,
} from 'dmg-core/testing';
import { CompanyRepoFake } from '../company.repo.fake';
import { AnnounceSummaryJob } from './announce-summary.job';

// Рассылка: что читаем, кому говорим и когда не отмечаем. Пора ли и какой
// итог — summary-to-announce.test.ts.

type Summary = OutputOf<typeof ListDaySummariesUcDef>['summaries'][number];
type Members = OutputOf<typeof GetPolisUcDef>['members'];

const ID = testUuid('u7-dev');
const NURBOLAT = testUuid('nurbolat');
const NURLAN = testUuid('nurlan');
const HOUR = 60 * 60 * 1000;
/** Пять утра 30 декабря в Уральске. */
const TO = Date.UTC(2026, 11, 30);
const NINE = TO + 4 * HOUR;

const SUMMARY: Summary = {
  id: testUuid('summary'),
  polis: { polisId: ID, name: 'u7-dev' },
  day: '2026-12-29',
  from: TO - 24 * HOUR,
  to: TO,
  timeZone: 'Asia/Oral',
  words: { text: 'Бот показывает вложенные цели.' },
  made: 'model',
  missed: 0,
};
const member = (personId: string, organizer: boolean): Members[number] => ({
  person: { personId },
  since: 0,
  voice: true,
  ...(organizer ? { organizerSince: 0 } : {}),
});
const POLIS: OutputOf<typeof GetPolisUcDef> = {
  polisId: ID,
  name: 'u7-dev',
  kind: 'company',
  enrollmentOpen: false,
  since: 0,
  leader: { personId: NURBOLAT },
  members: [
    member(NURBOLAT, true),
    member(testUuid('saule'), false),
    member(NURLAN, true),
  ],
  inside: [
    {
      polisId: testUuid('bakery'),
      name: 'Пекарня',
      kind: 'project',
      parentId: ID,
      members: [member(testUuid('boris'), true)],
    },
  ],
};

const SILENT = () => CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'polis' });

let repo: CompanyRepoFake;
let reports: StubFacade<typeof ReportsModuleDef>;
let polis: StubFacade<typeof PolisModuleDef>;
let asked: InputOf<typeof ListDaySummariesUcDef>[];

beforeEach(() => {
  repo = new CompanyRepoFake();
  asked = [];
  reports = new StubFacade(ReportsModuleDef);
  reports.answer(ListDaySummariesUcDef, (input) => {
    asked.push(input);
    return ok({ summaries: [SUMMARY], upTo: TO });
  });
  polis = new StubFacade(PolisModuleDef);
  polis.answer(GetPolisUcDef, () => ok(POLIS));
});

/** Прогон в миг `at`: как после перезапуска — от задания остаётся только хранилище. */
const run = async (at = NINE, companyId: string | undefined = ID) => {
  const { app, published } = testAppContext({ at });
  const job = new AnnounceSummaryJob(
    {
      app,
      facades: new ModuleFacades([reports, polis]),
      companyRepo: repo,
      companyId,
    },
    CompanyModuleDef,
  );
  const report = expectOk(
    await job.handle(Trace.forJob(AnnounceSummaryJobDef)),
  );
  return { report, told: published.map(({ payload }) => payload) };
};
const announced = (personId: string) => ({
  companyId: ID,
  personId,
  summaryId: SUMMARY.id,
  day: '2026-12-29',
});

describe('рассылка итога дня', () => {
  it('идёт при старте и раз в полчаса', () => {
    expect(AnnounceSummaryJobDef.schedule).toEqual({
      kind: 'interval',
      intervalMs: 30 * 60 * 1000,
      runAtStart: true,
    });
  });

  it('говорит организаторам компании — не членам и не тем, кто ведёт проект внутри', async () => {
    const { report, told } = await run();
    expect(report).toEqual({ processed: 1, failed: 0 });
    expect(told).toEqual([announced(NURBOLAT), announced(NURLAN)]);
    expect(asked).toEqual([
      { polisId: ID, from: '2026-12-27', to: '2026-12-31' },
    ]);
  });

  it('тексты правят, пока читаем организаторов, — говорит сразу, правка цела', async () => {
    await repo.save(CompanyAr.create({ uuid: ID }, TO));
    polis.answer(GetPolisUcDef, async () => {
      const company = await repo.findById(ID);
      if (company === undefined) throw new Error('компании нет');
      expectOk(company.edit('work', 'Приходи', NURBOLAT, NINE));
      await repo.save(company);
      return ok(POLIS);
    });
    const { report, told } = await run();
    expect(report).toEqual({ processed: 1, failed: 0 });
    expect(told).toHaveLength(2);
    expect((await repo.findById(ID))?.pageOf('work')).toBe('Приходи');
  });

  it('пока читаем организаторов, о нём уже сказали — молчит', async () => {
    polis.answer(GetPolisUcDef, async () => {
      const company = CompanyAr.create({ uuid: ID }, TO);
      expectOk(company.announce(SUMMARY, [], NINE));
      await repo.save(company);
      return ok(POLIS);
    });
    expect(await run()).toEqual({
      report: { processed: 1, failed: 0 },
      told: [],
    });
  });

  it('второй раз о том же молчит', async () => {
    await run();
    expect((await run(NINE + HOUR)).told).toEqual([]);
    expect((await run(NINE + 24 * HOUR)).told).toEqual([]);
    expect(polis.received).toHaveLength(1);
  });

  it('рано — ни отметки, ни вопроса, кто организатор', async () => {
    expect((await run(NINE - 1)).told).toEqual([]);
    expect(polis.received).toEqual([]);
    expect(await repo.findById(ID)).toBeUndefined();
    expect((await run()).told).toHaveLength(2);
  });

  it('за день ничего не сделано — молчит', async () => {
    reports.answer(ListDaySummariesUcDef, () =>
      ok({ summaries: [], upTo: TO }),
    );
    expect((await run()).told).toEqual([]);
  });

  it('итог не прочитан — отметки нет, в следующий раз скажет', async () => {
    reports.answer(ListDaySummariesUcDef, SILENT);
    expect(await run()).toEqual({
      report: { processed: 0, failed: 1 },
      told: [],
    });
    expect(await repo.findById(ID)).toBeUndefined();

    reports.answer(ListDaySummariesUcDef, () => ok({ summaries: [SUMMARY] }));
    expect((await run(NINE + HOUR / 2)).told).toHaveLength(2);
  });

  it('организаторы не прочитаны — то же', async () => {
    polis.answer(GetPolisUcDef, SILENT);
    expect((await run()).report).toEqual({ processed: 0, failed: 1 });
    expect(await repo.findById(ID)).toBeUndefined();

    polis.answer(GetPolisUcDef, () => ok(POLIS));
    expect((await run(NINE + HOUR / 2)).told).toHaveLength(2);
  });

  it('тексты «Приёмной» не тронуты: правленые целы', async () => {
    const company = CompanyAr.create({ uuid: ID }, TO);
    expectOk(company.edit('work', 'Приходи', NURBOLAT, TO));
    await repo.save(company);
    expect((await run()).told).toHaveLength(2);
    expect((await repo.findById(ID))?.pageOf('work')).toBe('Приходи');
  });

  it('компанию не назвали — делать нечего', async () => {
    const { app } = testAppContext({ at: NINE });
    const job = new AnnounceSummaryJob(
      {
        app,
        facades: new ModuleFacades([reports, polis]),
        companyRepo: repo,
      },
      CompanyModuleDef,
    );
    expect(
      expectOk(await job.handle(Trace.forJob(AnnounceSummaryJobDef))),
    ).toEqual({ processed: 0, failed: 0 });
    expect(asked).toEqual([]);
  });
});
