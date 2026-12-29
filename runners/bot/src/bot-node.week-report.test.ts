import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import type { App } from '@u7-dev/assembly';
import { CompanyModuleDef } from '@u7-dev/domain/company/contract';
import { Trace } from 'dmg-core/app';
import { expectOk, testUuid, useTempDir } from 'dmg-core/testing';
import { company, project } from 'open-polis/connect';
import {
  type BotWorld,
  botWorld,
  COMPANY,
  LEADER,
  POLIS_ID,
} from './bot-world.fixture';
import { PolisService } from './polis-service.fixture';

// «Итог недели» целиком: одно сообщение за неделю и её последний день, страница
// недели за ним и дорога к дням. Недели собирает open-polis — здесь за него
// отвечает подставной сервис.

const [, ANNOUNCE] = CompanyModuleDef.jobs;
const BAKERY = testUuid('bakery');
const HOUR = 60 * 60 * 1000;
/** Девять утра понедельника 4 января 2027 в Уральске. */
const NINE = Date.UTC(2027, 0, 4, 4);
const PLACE = { polisId: POLIS_ID, name: 'u7-dev' };
const GOAL = { projectId: BAKERY, name: 'Сайт пекарни' };

const blocker = {
  text: 'нет цен',
  polis: PLACE,
  goal: GOAL,
  day: '2026-12-30',
};
const sunday = {
  id: testUuid('summary-3'),
  polis: PLACE,
  day: '2027-01-03',
  from: NINE - 28 * HOUR,
  to: NINE - 4 * HOUR,
  timeZone: 'Asia/Oral',
  words: { text: 'Проверили форму.' },
  made: 'model',
  missed: 0,
};
const story = (from: string, to: string) => ({
  id: testUuid(`week-${to}`),
  from,
  to,
  made: 'rows',
  at: NINE,
  rows: [
    {
      polis: PLACE,
      goal: GOAL,
      made: 'model',
      brief: 'Собрали корзину.',
      blockers: [blocker],
      standing: { due: '2027-02-01', accepted: 1, total: 3 },
    },
  ],
});
const week = (from: string, to: string) => ({
  from,
  to,
  reports: [story(from, to)],
  days: [{ day: to, summaries: [{ ...sunday, day: to }], count: 2 }],
});
const LAST = week('2026-12-28', '2027-01-03');
const OLD = week('2026-12-21', '2026-12-27');

const dir = useTempDir('bot-week-report-');
let world: BotWorld;
let service: PolisService;
let app: App;

beforeEach(async () => {
  service = new PolisService(
    [company({ ...COMPANY, ownerApp: 'u7-dev' })],
    [
      project({
        projectId: BAKERY,
        polisId: POLIS_ID,
        name: 'Сайт пекарни',
        result: 'Заказы приходят с сайта.',
        manager: LEADER.uuid,
      }),
    ],
  );
  service.answers.set('listDaySummaries', {
    summaries: [sunday],
    upTo: sunday.to,
  });
  service.answers.set('listWeeks', {
    weeks: [OLD, LAST],
    timeZone: 'Asia/Oral',
  });
  world = await botWorld(
    () => ({ people: [LEADER] }),
    { url: service.url, app: 'u7-dev' },
    undefined,
    (made) => {
      app = made;
    },
    dir(),
  );
  world.core.setNow(NINE);
});
afterEach(async () => {
  await world.cleanup();
  await service.stop();
});

/** Прогон задания в час `at`. */
const tick = async (at: number) => {
  world.core.setNow(at);
  expectOk(
    await app.api.runJob(CompanyModuleDef, ANNOUNCE, Trace.forJob(ANNOUNCE)),
  );
  await world.settled();
};
const sent = () =>
  world.telegram.journal.filter(({ method }) => method === 'sendMessage');

describe('сообщение «Итог недели»', () => {
  it('в понедельник в девять — одно за неделю и воскресенье; ни раньше, ни второй раз', async () => {
    await tick(NINE - 1);
    expect(sent()).toEqual([]);

    await tick(NINE);
    await tick(NINE + HOUR / 2);

    expect(sent()).toHaveLength(1);
    const leader = world.person('nurbolat');
    expect(leader.last().text).toBe(
      [
        'Итог недели: 28 декабря – 3 января',
        '',
        'Сайт пекарни',
        'Собрали корзину.',
        'Мешает: нет цен',
        'Срок: 1 февраля. Принято целей: 1 из 3.',
      ].join('\n'),
    );
    expect(leader.labels()).toEqual(['Подробнее', 'Итог дня']);
  });

  it('неделю ещё собирают — ждём; не дождались — день уходит один, неделя потом', async () => {
    const gatherAt = NINE - HOUR;
    const waitUntil = NINE + 2 * HOUR;
    service.answers.set('listDaySummaries', {
      summaries: [
        {
          ...sunday,
          week: {
            weekId: LAST.reports[0]?.id,
            from: LAST.from,
            to: LAST.to,
            gatherAt,
            waitUntil,
          },
        },
      ],
    });
    service.answers.set('listWeeks', {
      weeks: [OLD, { ...LAST, reports: [], pending: true, gatherAt }],
      timeZone: 'Asia/Oral',
    });
    await tick(NINE);
    expect(sent()).toEqual([]);

    await tick(waitUntil);
    expect(sent()).toHaveLength(1);
    expect(world.person('nurbolat').last().text).toStartWith('Итог дня:');

    service.answers.set('listWeeks', {
      weeks: [OLD, LAST],
      timeZone: 'Asia/Oral',
    });
    await tick(waitUntil + HOUR / 2);
    expect(sent()).toHaveLength(2);
    const leader = world.person('nurbolat');
    expect(leader.last().text).toStartWith('Итог недели:');
    expect(leader.labels()).toEqual(['Подробнее']);
  });

  it('«Подробнее» — эта неделя; листают назад, спускаются к дням и обратно', async () => {
    await tick(NINE);
    const leader = world.person('nurbolat');
    await leader.press('Подробнее');
    expect(leader.last().text).toContain('28 декабря – 3 января');
    expect(leader.last().text).toContain('Мешает: нет цен');

    await leader.press('« Раньше');
    expect(leader.last().text).toContain('21 – 27 декабря 2026');
    await leader.press('Позже »');
    await leader.press('По дням');
    expect(leader.last().text).toContain('Итог дня: 3 января');
    await leader.press('По неделям');
    expect(leader.last().text).toContain('28 декабря – 3 января');
  });

  it('polis замолчал, пока открывали, — страница так и говорит', async () => {
    service.answers.set('listWeeks', {
      weeks: [LAST],
      timeZone: 'Asia/Oral',
    });
    await tick(NINE);
    service.faults.set('listWeeks', 'refused');
    const leader = world.person('nurbolat');
    await leader.press('Подробнее');
    expect(leader.last().text).toContain('Итоги сейчас не открываются');
  });
});
