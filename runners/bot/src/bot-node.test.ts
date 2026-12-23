import { afterEach, describe, expect, it } from 'bun:test';
import {
  GetUserByTelegramIdUcDef,
  UserErrors,
  UserModuleDef,
} from '@u7-dev/domain/user/contract';
import { SystemCaller } from 'dmg-core';
import { Trace } from 'dmg-core/app';
import { type BotWorld, botWorld, PERSONS, sayAs } from './bot-world.fixture';

// Путь первого бота на мире Telegram, люди — в памяти: первый вход, повторный,
// без имени, своя запись и «Назад»; кого бот не записывает.

const HELLO = (greeting: string) => `${greeting} Это бот компании u7-dev.

Делаем IT для компаний и госаппарата Уральска.

Сведения о компании сейчас не открываются, попробуйте позже.

Мы только начинаем: заказать работу или прийти в команду через бота пока нельзя.
Знакомство ничего не стоит и ни к чему не обязывает.

Вы записаны, чтобы я узнавал вас при встрече.`;

const NOT_STATED =
  'Это общий список людей: им пользуются и соседние проекты, например школа программирования.';

let world: BotWorld;
afterEach(() => world.cleanup());

const start = async () => {
  world = await botWorld((dir) => ({
    people: [],
    file: dir.file('users.json'),
  }));
  return world;
};

const FROM = { kind: 'app', module: 'open-users', name: 'visitors' } as const;

/** Кем записан человек с этим номером; не записан — `undefined`. */
const recorded = async (telegramId: number) => {
  const res = await world.core.app.api.dispatch(
    UserModuleDef,
    GetUserByTelegramIdUcDef.command({ telegramId }),
    new SystemCaller(FROM),
    Trace.fromRequest({ requestId: crypto.randomUUID() }),
  );
  if (res.ok) return res.value;
  expect(res.error.code).toBe(UserErrors.TELEGRAM_NOT_FOUND.code);
  return undefined;
};

const { telegram: SAULE } = PERSONS.saule;

describe('первый вход', () => {
  it('записан в open-users и встречен по имени, open-polis молчит', async () => {
    await start();

    await sayAs(world, 'saule', { first_name: 'Сауле', username: 'saule' });

    const saule = world.person('saule');
    expect(saule.last().text).toBe(HELLO('Здравствуйте, Сауле!'));
    expect(saule.labels()).toEqual(['Что обо мне записано']);
    expect(await recorded(SAULE)).toMatchObject({
      name: 'Сауле',
      nick: 'saule',
      telegramId: SAULE,
    });
  });

  it('второй раз — тот же человек, а не вторая запись; ник сверен', async () => {
    await start();
    await sayAs(world, 'saule', { first_name: 'Сауле', username: 'saule' });
    const first = await recorded(SAULE);

    await sayAs(world, 'saule', { first_name: 'Другое', username: 'new_nick' });

    expect(world.person('saule').last().text).toBe(
      HELLO('Здравствуйте, Сауле!'),
    );
    expect(await recorded(SAULE)).toMatchObject({
      uuid: first?.uuid,
      name: 'Сауле',
      nick: 'new_nick',
    });
  });

  it('пригодного имени нет — «Здравствуйте!», без имени-заглушки', async () => {
    await start();

    await sayAs(world, 'saule', { first_name: '\u3164' });

    expect(world.person('saule').last().text).toBe(HELLO('Здравствуйте!'));
  });

  it('двое — каждый под своим именем', async () => {
    await start();
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    await sayAs(world, 'nurlan', { first_name: 'Нурлан' });

    expect(world.person('nurlan').last().text).toStartWith(
      'Здравствуйте, Нурлан!',
    );
    expect(world.person('saule').last().text).toStartWith(
      'Здравствуйте, Сауле!',
    );
  });
});

describe('«Что обо мне записано»', () => {
  it('своя запись; «Назад» — снова «Старт»', async () => {
    await start();
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');

    await saule.press('Что обо мне записано');

    expect(saule.last().text).toMatch(
      /^Что о вас записано\nИмя: Сауле\nTelegram: ваш номер и ник, если он есть\nЗаписаны с \d{1,2} [а-я]+ \d{4}\n\n/,
    );
    expect(saule.last().text).toEndWith(NOT_STATED);

    await saule.press('Назад');

    expect(saule.last().text).toBe(HELLO('Здравствуйте, Сауле!'));
  });

  it('после перезапуска бота старая кнопка устарела — новый «Старт»', async () => {
    await start();
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    await world.restart();

    await world.person('saule').press('Что обо мне записано');

    expect(world.person('saule').last().text).toBe(
      `Эта кнопка устарела.\n\n${HELLO('Здравствуйте, Сауле!')}`,
    );
  });
});

describe('кого бот не записывает', () => {
  const GROUP = -100500;

  it('группа — ни записи, ни ответа', async () => {
    await start();

    await world.receive(world.updates.groupText(GROUP, SAULE, '/start'));

    expect(await recorded(SAULE)).toBeUndefined();
    expect(world.telegram.chat(GROUP)).toEqual([]);
  });

  it('другой бот — ни записи, ни ответа', async () => {
    await start();
    const update = world.updates.text(SAULE, '/start');
    const { message } = update;

    await world.receive({
      ...update,
      message: { ...message, from: { ...message.from, is_bot: true } },
    });

    expect(await recorded(SAULE)).toBeUndefined();
    expect(world.person('saule').lines()).toEqual([]);
  });

  it('чужое нажатие в личном чате — не исполнено, нажавший не записан', async () => {
    await start();
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const [line] = world.person('saule').lines();
    const button = line?.keyboard[0]?.[0];
    const data = button && 'callback_data' in button && button.callback_data;
    const update = world.updates.press(
      SAULE,
      data || '',
      line?.message_id ?? 0,
    );
    const { callback_query } = update;
    const stranger = { ...callback_query.from, id: PERSONS.nurlan.telegram };

    await world.receive({
      ...update,
      callback_query: { ...callback_query, from: stranger },
    });

    expect(await recorded(PERSONS.nurlan.telegram)).toBeUndefined();
    expect(world.person('saule').lines()).toHaveLength(1);
  });

  it.each([[null], ['строка'], [{}], [{ message: { chat: 1 } }]])(
    'апдейт не той формы (%p) — бот жив',
    async (update) => {
      await start();

      await world.receive(update);
      await sayAs(world, 'saule', { first_name: 'Сауле' });

      expect(world.person('saule').lines()).toHaveLength(1);
    },
  );
});
