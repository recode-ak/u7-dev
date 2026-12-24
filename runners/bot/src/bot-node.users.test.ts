import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { inspect } from 'node:util';
import { UserModuleDef } from '@u7-dev/domain/user/contract';
import { CoreErrors, type Identified } from 'dmg-core';
import { ApiApp, CommandEndpoint } from 'dmg-core/app';
import { testAppContext } from 'dmg-core/testing';
import { users } from 'open-users/connect';
import {
  type BotWorld,
  botWorld,
  HELLO,
  PERSONS,
  sayAs,
} from './bot-world.fixture';

// open-users за настоящим HTTP, посреди пути он замолкает. Кого бот уже
// видел — узнаёт по копии; кого нет — честно говорит, что узнать не вышло, а
// компанию показывает. Оба сервиса молчат — bot-node.polis.test.ts.

const UNKNOWN = `Здравствуй! Сейчас не получается тебя узнать, попробуй позже.

Делаем приложения для Уральска.
Живём как полис.

О компании
Руководитель: Нурболат
В компании: 2 человека

Есть задача для нас или хочешь здесь работать — загляни чуть позже, расскажу, как написать руководителю.
Знакомство ничего не стоит и ни к чему не обязывает.`;

let world: BotWorld;
let silent: boolean;
let broken: boolean;
let service: ReturnType<typeof Bun.serve>;
beforeEach(async () => {
  silent = false;
  broken = false;
  const { app } = testAppContext();
  const people = new ApiApp<Identified>(app, [users({ people: [] })]);
  const entry = new CommandEndpoint(people, [UserModuleDef], app.logger);
  service = Bun.serve({
    hostname: '127.0.0.1',
    port: 0,
    fetch: (request) => {
      if (broken) {
        const error = CoreErrors.ACCESS_DENIED.make({
          rule: 'x',
          denyMessage: 'x',
        });
        return Response.json({ ok: false, error });
      }
      return silent ? new Response('', { status: 503 }) : entry.handle(request);
    },
  });
  world = await botWorld((dir) => ({
    url: `http://127.0.0.1:${service.port}`,
    app: 'u7-dev',
    copy: dir.file('users-copy.json'),
    copyMaxAge: 0,
  }));
});
afterEach(async () => {
  await world.cleanup();
  await service.stop(true);
});

describe('open-users молчит', () => {
  it('человек в копии — обычный «Старт» и своя запись, о сбое ни слова', async () => {
    await sayAs(world, 'saule', { first_name: 'Сауле' });
    const saule = world.person('saule');
    const usual = saule.last().text;
    silent = true;

    await sayAs(world, 'saule', { first_name: 'Сауле' });
    expect(saule.last().text).toBe(usual);
    expect(usual).toBe(HELLO('Здравствуй, Сауле!'));

    await saule.press('Что обо мне записано');
    expect(saule.last().text).toStartWith('Что о тебе записано\nИмя: Сауле\n');
  });

  it('в копии нет — компания и «позже», без кнопок и без «я записал тебя»', async () => {
    silent = true;

    await sayAs(world, 'nurlan', { first_name: 'Нурлан' });

    const [line, ...more] = world.person('nurlan').lines();
    expect(more).toEqual([]);
    expect(line?.text).toBe(UNKNOWN);
    expect(line?.keyboard).toEqual([]);
  });

  it('open-users отказал непредвиденно — тот же ответ и ошибка в журнале', async () => {
    broken = true;

    await sayAs(world, 'nurlan', { first_name: 'Нурлан' });

    expect(world.person('nurlan').last().text).toBe(UNKNOWN);
    const seen = inspect(world.core.app.context.logger, { depth: 10 });
    expect(seen).toContain('open-users не узнал человека');
    expect(seen).toContain('stack');
    expect(seen).not.toContain('Нурлан');
    expect(seen).not.toContain(String(PERSONS.nurlan.telegram));
  });

  it('нажатие того, кого не узнать, — короткий ответ, место не меняется', async () => {
    const { telegram } = PERSONS.nurlan;
    silent = true;

    await world.receive(world.updates.press(telegram, 'abcde1', 1));

    expect(world.telegram.journal.at(-1)).toMatchObject({
      method: 'answerCallbackQuery',
      params: { text: 'Сейчас не получается тебя узнать, попробуй позже.' },
    });
    expect(world.person('nurlan').lines()).toEqual([]);
  });

  it('сервис ожил — человек записан и встречен по имени', async () => {
    silent = true;
    await sayAs(world, 'nurlan', { first_name: 'Нурлан' });
    silent = false;

    await sayAs(world, 'nurlan', { first_name: 'Нурлан' });

    expect(world.person('nurlan').last().text).toStartWith(
      'Здравствуй, Нурлан!',
    );
  });

  it('в журнале нет ни имени, ни номера человека', async () => {
    silent = true;

    await sayAs(world, 'nurlan', { first_name: 'Нурлан' });

    const seen = inspect(world.core.app.context.logger, { depth: 10 });
    expect(seen).toContain('open-users молчит');
    expect(seen).not.toContain('Нурлан');
    expect(seen).not.toContain(String(PERSONS.nurlan.telegram));
  });
});
