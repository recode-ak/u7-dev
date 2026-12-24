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

const NO_COMPANY = `Здравствуй, Сауле! Это бот компании u7-dev.

Делаем IT для компаний и госаппарата Уральска.

Сведения о компании сейчас не открываются, попробуй позже.

Есть задача для нас или хочешь здесь работать — загляни ниже и напиши руководителю.
Знакомство ничего не стоит и ни к чему не обязывает.

Я записал тебя, чтобы узнавать при встрече.`;

const NOTHING = `Здравствуй! Это бот компании u7-dev.

Делаем IT для компаний и госаппарата Уральска.

Сейчас не всё открывается, попробуй позже.

Есть задача для нас или хочешь здесь работать — загляни чуть позже, расскажу, как написать руководителю.
Знакомство ничего не стоит и ни к чему не обязывает.`;

const SHARED = 'им пользуются и соседние проекты.';
const OUTSIDER = `${SHARED} В самой компании ты от этого не состоишь.`;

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

/** Человек нажал «Что обо мне записано» — что ему пришло. */
const record = async (key: Key): Promise<string> => {
  await start(key);
  await world.person(key).press('Что обо мне записано');
  return world.person(key).last().text;
};

const records = () => {
  const { logger } = world.core.app.context;
  if (!(logger instanceof MemoryLogger)) throw new Error('журнал не в памяти');
  return logger.records;
};
const errors = () => records().filter(({ level }) => level === 'error');

describe('компания в «Старте»', () => {
  it('не состоит — полный вид без строки о месте', async () => {
    expect(await start('saule')).toBe(HELLO('Здравствуй, Сауле!'));
  });

  it('руководитель и член компании видят своё место', async () => {
    expect(await start('nurbolat')).toBe(
      HELLO('Здравствуй, Нурболат!', '\nТы в компании: руководитель'),
    );
    expect(await start('nurlan')).toBe(
      HELLO('Здравствуй, Нурлан!', '\nТы в компании: член компании'),
    );
  });

  it('в open-polis изменилось — следующий «Старт» показывает новое', async () => {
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

    expect(text).toStartWith('Здравствуй, Сауле! Это бот компании u8-dev.');
    expect(text).toContain('\nНовое описание.\n');
    expect(text).toContain('\nВ компании: 1 человек\n');
  });

  it('руководителя open-polis по имени не знает — строки о нём нет', async () => {
    const { leader } = COMPANY;
    service.replace([{ ...COMPANY, leader: { personId: leader.personId } }]);

    expect(await start('saule')).toBe(
      HELLO('Здравствуй, Сауле!').replace('Руководитель: Нурболат\n', ''),
    );
  });
});

describe('«Что обо мне записано»', () => {
  it('не состоит — так и сказано; состоит — ни слова', async () => {
    expect(await record('saule')).toEndWith(OUTSIDER);
    expect(await record('nurlan')).toEndWith(SHARED);
  });

  it('open-polis молчит — запись есть, о месте в компании ни слова', async () => {
    service.state = 'silent';

    const text = await record('saule');

    expect(text).toStartWith('Что о тебе записано\nИмя: Сауле\n');
    expect(text).toEndWith(SHARED);
  });
});

describe('open-polis не ответил', () => {
  it('молчит — остальное на месте, в журнале не ошибка; ожил — компания снова есть', async () => {
    service.state = 'silent';

    expect(await start('saule')).toBe(NO_COMPANY);
    expect(world.person('saule').labels()).toEqual([
      'О компании',
      'Хочу заказать',
      'Работать у нас',
      'Как мы работаем',
      'Руководитель',
      'Что обо мне записано',
    ]);
    expect(errors()).toEqual([]);

    service.state = 'alive';

    expect(await start('saule')).toBe(HELLO('Здравствуй, Сауле!'));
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
    await record('nurlan');
    service.replace([]);
    await record('nurlan');
    service.state = 'silent';
    await record('nurlan');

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
