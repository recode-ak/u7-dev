import { describe, expect, it } from 'bun:test';
import { ListDaySummariesUcDef } from '@u7-dev/domain/reports/contract';
import {
  DaySummariesScreenDef,
  type DaySummaryNotificationDef,
} from '@u7-dev/ui';
import { CoreErrors, ok } from 'dmg-core';
import { MemoryLogger, testUuid } from 'dmg-core/testing';
import type { NotificationPayloadOf } from 'dmg-ui';
import { ReadStub } from 'dmg-ui/testing';
import { DaySummaryNotificationCode } from './day-summary.ncode';

// Слова в событие не кладут: сообщение читает их само, от имени получателя.

const PLACE = { locale: 'ru-RU', timeZone: 'Asia/Oral' };
const POLIS = { polisId: testUuid('u7-dev'), name: 'u7-dev' };
/** Девять утра 30 декабря в Уральске. */
const NOW = Date.UTC(2026, 11, 30, 4);
const payload: NotificationPayloadOf<typeof DaySummaryNotificationDef> = {
  companyId: POLIS.polisId,
  personId: testUuid('nurbolat'),
  summaryId: testUuid('second'),
  day: '2026-12-29',
};
const summary = (id: string, text?: string) => ({
  id: testUuid(id),
  polis: POLIS,
  day: '2026-12-29',
  from: 0,
  to: 1,
  timeZone: 'Asia/Oral',
  ...(text === undefined ? {} : { words: { text } }),
  made: 'model',
  missed: 0,
});

const note = new DaySummaryNotificationCode({
  polisId: POLIS.polisId,
  clock: () => NOW,
  logger: new MemoryLogger(),
});

describe('сообщение «Итог дня»', () => {
  it('слова — того итога, о котором событие; «Подробнее» ведёт на него', async () => {
    const stub = new ReadStub().answer(
      ListDaySummariesUcDef,
      ok({ summaries: [summary('first', 'Утро'), summary('second', 'Вечер')] }),
    );
    expect(
      await note.load(stub.notificationContext({ payload, place: PLACE })),
    ).toEqual(
      ok({
        day: '29 декабря',
        words: { text: 'Вечер', blockers: { shown: [], more: 0 } },
      }),
    );
    expect(note.links(undefined, payload)).toEqual([
      DaySummariesScreenDef.at({
        day: '2026-12-29',
        summaryId: testUuid('second'),
      }),
    ]);
  });

  it('polis замолчал — сообщение уходит без слов: второго не будет', async () => {
    const stub = new ReadStub().answer(
      ListDaySummariesUcDef,
      CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'polis' }),
    );
    expect(
      await note.load(stub.notificationContext({ payload, place: PLACE })),
    ).toEqual(ok({ day: '29 декабря' }));
  });

  it('итог без слов — сообщение уходит и не падает', async () => {
    const stub = new ReadStub().answer(
      ListDaySummariesUcDef,
      ok({ summaries: [summary('second')] }),
    );
    expect(
      await note.load(stub.notificationContext({ payload, place: PLACE })),
    ).toEqual(ok({ day: '29 декабря' }));
  });

  it('итог из дел — те же дела, что на экране, вместо слов', async () => {
    const own = { polisId: testUuid('own'), name: 'Сайт пекарни' };
    const deeds = {
      projects: [{ polis: own, goalsTotal: 0, blockersTotal: 2 }],
      moreProjects: 1,
      outside: { count: 3 },
    };
    const stub = new ReadStub().answer(
      ListDaySummariesUcDef,
      ok({ summaries: [{ ...summary('second'), made: 'deeds', deeds }] }),
    );
    expect(
      await note.load(stub.notificationContext({ payload, place: PLACE })),
    ).toEqual(
      ok({
        day: '29 декабря',
        deeds: {
          projects: [{ name: 'Сайт пекарни', nothing: 'goals', blockers: 2 }],
          moreProjects: 1,
          current: { records: { count: 3, more: 0 } },
        },
      }),
    );
  });

  it('помех и тем словами нет, даже если polis их пришлёт', async () => {
    const deeds = {
      outside: { count: 3 },
      topics: [{ topic: 'Тайна', text: 'Тайна', at: 0, count: 1 }],
      blockers: [{ text: 'Тайная помеха', polis: POLIS, day: '2026-12-29' }],
    };
    const stub = new ReadStub().answer(
      ListDaySummariesUcDef,
      ok({ summaries: [{ ...summary('second'), made: 'deeds', deeds }] }),
    );
    expect(
      await note.load(stub.notificationContext({ payload, place: PLACE })),
    ).toEqual(
      ok({
        day: '29 декабря',
        deeds: { current: { records: { count: 3, more: 0 } } },
      }),
    );
  });
});
