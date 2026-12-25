import { afterEach, describe, expect, it } from 'bun:test';
import {
  GetUserByTelegramIdUcDef,
  UserErrors,
  UserModuleDef,
} from '@u7-dev/domain/user/contract';
import { SystemCaller } from 'dmg-core';
import { Trace } from 'dmg-core/app';
import {
  type BotWorld,
  botWorld,
  HELLO,
  PERSONS,
  sayAs,
} from './bot-world.fixture';

// Путь первого бота на мире Telegram, люди и компания — в памяти: первый
// вход, повторный, без имени, «Помощь» и «Назад»; кого бот не записывает.
// Компания и её сбои — bot-node.polis.test.ts.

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
  it('записан в open-users и встречен по имени, компания показана', async () => {
    await start();

    await sayAs(world, 'saule', { first_name: 'Сауле', username: 'saule' });

    const saule = world.person('saule');
    expect(saule.last().text).toBe(HELLO('Привет, Сауле!'));
    expect(saule.labels()).toEqual(['Приёмная', 'Проекты', 'Помощь']);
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

    expect(world.person('saule').last().text).toBe(HELLO('Привет, Сауле!'));
    expect(await recorded(SAULE)).toMatchObject({
      uuid: first?.uuid,
      name: 'Сауле',
      nick: 'new_nick',
    });
  });

  it('пригодного имени нет — «Привет!», без имени-заглушки', async () => {
    await start();

    await sayAs(world, 'saule', { first_name: '\u3164' });

    expect(world.person('saule').last().text).toBe(HELLO('Привет!'));
  });

  it('двое — каждый под своим именем', async () => {
    await start();
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    await sayAs(world, 'nurlan', { first_name: 'Нурлан' });

    expect(world.person('nurlan').last().text).toStartWith('Привет, Нурлан!');
    expect(world.person('saule').last().text).toStartWith('Привет, Сауле!');
  });
});

describe('«Помощь»', () => {
  it('сказано, что бот хранит о человеке; «Назад» — снова «Старт»', async () => {
    await start();
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');

    await saule.press('Помощь');

    expect(saule.last().text).toContain(
      'О тебе я храню имя, ник и Telegram ID',
    );
    expect(saule.labels()).toEqual([
      'Обсудить заказ',
      'Обсудить работу',
      'Назад',
    ]);

    await saule.press('Назад');

    expect(saule.last().text).toBe(HELLO('Привет, Сауле!'));
  });

  it('после перезапуска бота старая кнопка устарела — новый «Старт»', async () => {
    await start();
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    await world.restart();

    await world.person('saule').press('Помощь');

    expect(world.person('saule').last().text).toBe(
      `Эта кнопка устарела.\n\n${HELLO('Привет, Сауле!')}`,
    );
  });
});

describe('текст вместо кнопки', () => {
  it('ответ и тот же экран с кнопками — одним сообщением', async () => {
    await start();
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');

    await saule.say('привет');

    expect(saule.last().text).toBe(
      `Текст я здесь не разбираю — нажми кнопку ниже.\n\n${HELLO('Привет, Сауле!')}`,
    );
    expect(saule.labels()).toEqual(['Приёмная', 'Проекты', 'Помощь']);
  });

  it('справка называет ввод и /cancel, но не то, чего в боте нет: номера и сообщения первым', async () => {
    await start();
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');

    await saule.say('/help');

    const help = () => `${saule.last().text}\n${saule.labels().join('\n')}`;
    expect(help()).toContain('Как со мной работать:');
    expect(help()).toContain('Ввод и отмена');
    expect(help()).not.toContain('номера');
    expect(help()).not.toContain('Сообщения от меня');

    await saule.press('Команды');

    expect(help()).toContain('/help — эта справка.');
    expect(help()).toContain('/cancel — бросить ввод.');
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
