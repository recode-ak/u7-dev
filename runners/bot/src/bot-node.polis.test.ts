import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { inspect } from 'node:util';
import { MemoryLogger, testUuid } from 'dmg-core/testing';
import { person } from 'open-users/connect';
import {
  type BotWorld,
  botWorld,
  COMPANY,
  HELLO,
  PERSONS,
  sayAs,
} from './bot-world.fixture';
import { PolisService } from './polis-service.fixture';

// open-polis за настоящим HTTP: полный «Старт» каждому, кто как связан с
// компанией, и все строки сбоя. Люди — в памяти; сбой open-users при живой
// компании — bot-node.users.test.ts.

const NO_COMPANY = `Привет, Сауле! Это бот компании u7-dev.

Мы делаем приложения в Уральске, в первую очередь для местных компаний и города.

Есть задача или хочешь работать с нами — заходи в «Приёмную»: там всё о нас и как написать руководителю.`;

const NOTHING = `Привет! Это бот компании u7-dev.

Мы делаем приложения в Уральске, в первую очередь для местных компаний и города.

Сейчас не всё открывается, попробуй чуть позже.

Есть задача или хочешь работать с нами — загляни чуть позже, расскажу, как написать руководителю.`;

const CLOSED = 'Сведения о компании сейчас не открываются, загляни чуть позже.';

type Key = keyof typeof PERSONS;

const people = (Object.keys(PERSONS) as Key[]).map((key) =>
  person({
    uuid: testUuid(key),
    name: PERSONS[key].name,
    telegramId: PERSONS[key].telegram,
  }),
);

let service: PolisService;
let world: BotWorld;
beforeEach(async () => {
  service = new PolisService([COMPANY]);
  world = await botWorld(() => ({ people }), {
    url: service.url,
    app: 'u7-dev',
  });
});
afterEach(async () => {
  await world.cleanup();
  await service.stop();
});

/** Человек нажал «Старт» — что ему пришло. */
const start = async (key: Key): Promise<string> => {
  await sayAs(world, key, { first_name: PERSONS[key].name });
  return world.person(key).last().text;
};

/** Человек зашёл в «Приёмную» — что ему пришло. */
const lobby = async (key: Key): Promise<string> => {
  await start(key);
  await world.person(key).press('Приёмная');
  return world.person(key).last().text;
};

const records = () => {
  const { logger } = world.core.app.context;
  if (!(logger instanceof MemoryLogger)) throw new Error('журнал не в памяти');
  return logger.records;
};
const errors = () => records().filter(({ level }) => level === 'error');

describe('компания в «Старте» и в «Приёмной»', () => {
  it('«Старт» — описание из open-polis', async () => {
    expect(await start('saule')).toBe(HELLO('Привет, Сауле!'));
  });

  it('в «Приёмной» руководитель и член компании видят своё место, посторонний — нет', async () => {
    expect(await lobby('nurbolat')).toContain('\nТы в компании: руководитель');
    expect(await lobby('nurlan')).toContain('\nТы в компании: член компании');
    expect(await lobby('saule')).not.toContain('Ты в компании');
  });

  it('в open-polis изменилось — следующий вход показывает новое', async () => {
    await start('saule');
    service.replace([
      {
        ...COMPANY,
        name: 'u8-dev',
        description: 'Новое описание.',
        members: [],
      },
    ]);

    const text = await start('saule');

    expect(text).toStartWith('Привет, Сауле! Это бот компании u8-dev.');
    expect(text).toContain('\nНовое описание.\n');
    expect(await lobby('saule')).toContain('\nВ компании: 1 человек\n');
  });

  it('руководителя open-polis по имени не знает — строки о нём нет', async () => {
    const { leader } = COMPANY;
    service.replace([{ ...COMPANY, leader: { personId: leader.personId } }]);

    const text = await lobby('saule');

    expect(text).toContain('\n\nВ компании: 2 человека\n');
    expect(text).not.toContain('Руководитель:');
  });
});

describe('open-polis не ответил', () => {
  it('молчит — остальное на месте, в журнале не ошибка; ожил — компания снова есть', async () => {
    service.state = 'silent';

    expect(await start('saule')).toBe(NO_COMPANY);
    expect(await lobby('saule')).toContain(CLOSED);
    expect(errors()).toEqual([]);

    service.state = 'alive';

    expect(await start('saule')).toBe(HELLO('Привет, Сауле!'));
  });

  it('завис — ждём срок подключения и отвечаем без компании', async () => {
    service.state = 'hung';

    expect(await start('saule')).toBe(NO_COMPANY);
    expect(errors()).toEqual([]);
  }, 15_000);

  it('нашей компании там нет — вид тот же, в журнале ошибка', async () => {
    service.replace([{ ...COMPANY, polisId: testUuid('other') }]);

    expect(await start('saule')).toBe(NO_COMPANY);
    expect(errors()).toMatchObject([{ meta: { code: 'POLIS_NOT_FOUND' } }]);
  });

  it('ни имён, ни uuid людей в журнале нет', async () => {
    await lobby('nurlan');
    service.replace([]);
    await lobby('nurlan');
    service.state = 'silent';
    await lobby('nurlan');

    const seen = inspect(records(), { depth: 10 });
    expect(seen).toContain('Сервис недоступен');
    expect(seen).toContain('POLIS_NOT_FOUND');
    for (const { uuid, name } of people) {
      expect(seen).not.toContain(uuid);
      expect(seen).not.toContain(name);
    }
  });
});

describe('open-users тоже молчит', () => {
  it('молчат оба — о боте и «не всё открывается», без кнопок', async () => {
    const closed = Bun.serve({ port: 0, fetch: () => new Response() });
    const url = `http://127.0.0.1:${closed.port}`;
    await closed.stop(true);
    await world.cleanup();
    world = await botWorld(() => ({ url, app: 'u7-dev' }), {
      url: service.url,
      app: 'u7-dev',
    });
    service.state = 'silent';

    expect(await start('saule')).toBe(NOTHING);
    expect(world.person('saule').last().keyboard).toEqual([]);
  });
});
