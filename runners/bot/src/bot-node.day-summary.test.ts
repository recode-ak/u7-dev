import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import type { App } from '@u7-dev/assembly';
import { CompanyModuleDef } from '@u7-dev/domain/company/contract';
import { Trace } from 'dmg-core/app';
import { expectOk, testUuid, useTempDir } from 'dmg-core/testing';
import { company, project } from 'open-polis/connect';
import { person } from 'open-users/connect';
import {
  type BotWorld,
  botWorld,
  COMPANY,
  LEADER,
  PERSONS,
  POLIS_ID,
  sayAs,
} from './bot-world.fixture';
import { PolisService } from './polis-service.fixture';

// «Итог дня» целиком: сообщение утром, страница за ним и страница проекта.
// Итоги собирает сам open-polis — здесь за него отвечает подставной сервис.

const [, ANNOUNCE] = CompanyModuleDef.jobs;
const NURLAN = testUuid('nurlan');
const SAULE = testUuid('saule');
const BAKERY = testUuid('bakery');
const HOUR = 60 * 60 * 1000;
/** Пять утра 30 декабря в Уральске: итог за 29-е собран. */
const TO = Date.UTC(2026, 11, 30);
const NINE = TO + 4 * HOUR;
const PLACE = { polisId: POLIS_ID, name: 'u7-dev' };

const summary = {
  id: testUuid('summary-29'),
  polis: PLACE,
  day: '2026-12-29',
  from: TO - 24 * HOUR,
  to: TO,
  timeZone: 'Asia/Oral',
  words: {
    text: 'Бот показывает вложенные цели, проект перенесён и сверен.',
    blockers: [
      {
        text: 'нет договора с банком',
        polis: PLACE,
        goal: { projectId: BAKERY, name: 'Сайт пекарни' },
      },
    ],
  },
  made: 'model',
  missed: 0,
};
const before = {
  ...summary,
  id: testUuid('summary-25'),
  day: '2026-12-25',
  from: summary.from - 96 * HOUR,
  to: summary.to - 96 * HOUR,
  words: { text: 'Готовили перенос.' },
};

const dir = useTempDir('bot-day-summary-');
let world: BotWorld;
let service: PolisService;
let app: App;

/** Бот поднялся на тех же данных, на часах — `at`. */
const start = async (at: number) => {
  world = await botWorld(
    () => ({
      people: [
        LEADER,
        person({
          uuid: NURLAN,
          name: 'Нурлан',
          telegramId: PERSONS.nurlan.telegram,
        }),
        person({
          uuid: SAULE,
          name: 'Сауле',
          telegramId: PERSONS.saule.telegram,
        }),
      ],
    }),
    { url: service.url, app: 'u7-dev' },
    undefined,
    (made) => {
      app = made;
    },
    dir(),
  );
  world.core.setNow(at);
};
beforeEach(async () => {
  service = new PolisService(
    [
      company({
        ...COMPANY,
        ownerApp: 'u7-dev',
        members: [
          { personId: NURLAN, name: 'Нурлан', voice: true, organizer: true },
          { personId: SAULE, name: 'Сауле', voice: true },
        ],
      }),
    ],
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
  service.answers.set('listDaySummaries', { summaries: [summary], upTo: TO });
  await start(NINE);
});
afterEach(async () => {
  await world.cleanup();
  await service.stop();
});

/** Прогон задания в час `at`. */
const tick = async (at: number) => {
  world.core.setNow(at);
  const report = expectOk(
    await app.api.runJob(CompanyModuleDef, ANNOUNCE, Trace.forJob(ANNOUNCE)),
  );
  await world.settled();
  return report;
};
/** Новые сообщения мира: правка прежнего не в счёт. */
const sent = () =>
  world.telegram.journal.filter(({ method }) => method === 'sendMessage');

describe('сообщение «Итог дня»', () => {
  it('в девять — по одному каждому организатору; ни раньше, ни второй раз', async () => {
    await tick(NINE - 1);
    expect(sent()).toEqual([]);

    await tick(NINE);
    await tick(NINE + HOUR / 2);

    expect(sent()).toHaveLength(2);
    for (const key of ['nurbolat', 'nurlan'] as const) {
      expect(world.person(key).last().text).toBe(
        [
          'Итог дня: 29 декабря',
          'Бот показывает вложенные цели, проект перенесён и сверен.',
          '',
          'Мешает: нет договора с банком (Сайт пекарни)',
        ].join('\n'),
      );
    }
  });

  it('перезапустили на тех же данных — о сказанном молчит, о новом дне скажет', async () => {
    await tick(NINE);
    await world.cleanup();

    await start(NINE + HOUR);
    await tick(NINE + HOUR);
    expect(sent()).toEqual([]);

    const next = {
      ...summary,
      id: testUuid('summary-30'),
      day: '2026-12-30',
      from: TO,
      to: TO + 24 * HOUR,
    };
    service.answers.set('listDaySummaries', { summaries: [summary, next] });
    await tick(NINE + 24 * HOUR);
    expect(sent()).toHaveLength(2);
    expect(world.person('nurbolat').last().text).toStartWith(
      'Итог дня: 30 декабря',
    );
  });

  it('бот лежал — приходит только последний', async () => {
    service.answers.set('listDaySummaries', { summaries: [before, summary] });
    await tick(NINE);
    expect(sent()).toHaveLength(2);
    expect(world.person('nurlan').last().text).toContain('29 декабря');
  });

  it('polis молчит — ничего не ушло; ответил — ушло', async () => {
    service.state = 'silent';
    expect(await tick(NINE)).toEqual({ processed: 0, failed: 1 });
    expect(sent()).toEqual([]);

    service.state = 'alive';
    await tick(NINE + HOUR / 2);
    expect(sent()).toHaveLength(2);
  });

  it('«Подробнее» — страница этого дня, с неё листают назад', async () => {
    await tick(NINE);
    service.answers.set('listDaySummaries', { summaries: [before, summary] });
    const leader = world.person('nurbolat');
    await leader.press('Подробнее');
    expect(leader.last().text).toStartWith('u7-dev\nИтог дня: 29 декабря');

    await leader.press('« Раньше');
    expect(leader.last().text).toStartWith('u7-dev\nИтог дня: 25 декабря');
    await leader.press('Позже »');
    expect(leader.last().text).toContain('Итог дня: 29 декабря');
  });
});

describe('«Итоги дней» проекта', () => {
  const open = async () => {
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');
    await saule.press('Дела');
    const row = saule.labels().find((one) => one.endsWith('Сайт пекарни'));
    await saule.press(row ?? 'Сайт пекарни');
    await saule.press('Итоги дней');
    return saule;
  };

  it('последний день, подписи — жирным; назад — на карточку', async () => {
    const goal = { projectId: BAKERY, name: 'Сайт пекарни' };
    service.answers.set('listDaySummaries', {
      summaries: [
        {
          ...summary,
          goal,
          words: {
            text: 'Корзина считает сумму.',
            people: [
              { person: { personId: NURLAN, name: 'Нурлан' }, text: 'расчёт' },
            ],
            blockers: [{ text: 'нет цен', polis: PLACE, goal }],
          },
          standing: { due: '2027-02-01', accepted: 3, done: 1, total: 5 },
          missed: 1,
        },
      ],
    });
    const saule = await open();
    const { text, entities } = saule.last();
    expect(text).toBe(
      [
        'Сайт пекарни',
        'Итог дня: 29 декабря',
        '',
        'Корзина считает сумму.',
        '',
        'Кто что сделал:',
        'Нурлан — расчёт',
        '',
        'Мешает:',
        'нет цен',
        '',
        'Срок: 1 февраля 2027',
        'Принято целей: 3 из 5',
        'Сделано без приёмки: 1',
        '',
        'Пересказала модель, возможны неточности. Не вошло записей: 1.',
      ].join('\n'),
    );
    expect(
      entities
        .filter(({ type }) => type === 'bold')
        .map(({ offset, length }) => text.slice(offset, offset + length)),
    ).toEqual([
      'Сайт пекарни',
      'Итог дня:',
      'Кто что сделал:',
      'Мешает:',
      'Срок:',
      'Принято целей:',
      'Сделано без приёмки:',
    ]);
    await saule.press('Назад');
    expect(saule.labels()).toContain('Итоги дней');
  });

  it('итогов ещё нет — сказано, когда ждать; polis молчит — сказано и это', async () => {
    service.answers.set('listDaySummaries', { summaries: [] });
    service.answers.set('getSummaryTime', {
      company: PLACE,
      hour: 5,
      timeZone: 'Asia/Oral',
      next: TO + 24 * HOUR,
    });
    const saule = await open();
    expect(saule.last().text).toContain(
      'Итогов пока нет. Первый соберут в 5:00 31 декабря, если за день что-то сделают.',
    );

    service.faults.set('listDaySummaries', 'refused');
    await saule.press('Назад');
    await saule.press('Итоги дней');
    expect(saule.last().text).toContain('Итоги сейчас не открываются');
  });
});
