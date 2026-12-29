import { afterEach, describe, expect, it } from 'bun:test';
import { inspect } from 'node:util';
import { MemoryLogger, useTempDir } from 'dmg-core/testing';
import { TestUpdates } from 'dmg-ui/tg-bot/testing';
import { BotRunner } from './bot-runner';
import { COMPANY, POLIS_ID } from './bot-world.fixture';
import { PolisService } from './polis-service.fixture';
import { FakeBotApi } from './telegram/fake-bot-api.fixture';

// Процесс бота от окружения до кода выхода, Telegram — поддельный, на проводе.

const TOKEN = '7350007777:secret-token';
const dir = useTempDir('bot-runner-');

let server: FakeBotApi | undefined;
afterEach(async () => {
  await server?.stop();
  server = undefined;
});

const ME = () => FakeBotApi.result({ id: 7350007777, username: 'u7_bot' });

async function run(
  responders: ConstructorParameters<typeof FakeBotApi>[0],
  vars: Record<string, string> = {},
  stop?: (runner: BotRunner) => void,
) {
  server = new FakeBotApi({ getMe: ME, ...responders });
  const lines: string[] = [];
  const logger = new MemoryLogger();
  const runner = new BotRunner({
    vars: { APP_DATA_DIR: dir().path, BOT_TOKEN: TOKEN, ...vars },
    out: (line) => lines.push(`out: ${line}`),
    err: (line) => lines.push(`err: ${line}`),
    root: server.root,
    logger,
  });
  stop?.(runner);
  const code = await runner.run();
  return { code, lines, logger };
}

type Keyboard = {
  readonly inline_keyboard: readonly (readonly {
    readonly text: string;
    readonly callback_data?: string;
  }[])[];
};

/** Нажатие кнопки `label` под последним видом сообщения — её же данными. */
const pressed = (updates: TestUpdates, label: string) => {
  const shown = [
    ...(server?.of('sendMessage') ?? []),
    ...(server?.of('editMessageText') ?? []),
  ].at(-1)?.body.reply_markup;
  const button = (shown as Keyboard | undefined)?.inline_keyboard
    .flat()
    .find(({ text }) => text === label);
  if (button?.callback_data === undefined) throw new Error(`нет «${label}»`);
  return updates.press(7001, button.callback_data, 2);
};

/** Бот принял с провода `/start`, затем нажатия `presses`, и остановлен. */
async function answerStart(
  vars: Record<string, string> = {},
  ...presses: string[]
) {
  const updates = new TestUpdates();
  const queue: (() => unknown)[] = [() => updates.text(7001, '/start')];
  for (const press of presses) queue.push(() => pressed(updates, press));
  let runner: BotRunner | undefined;
  const res = await run(
    {
      getUpdates: (_call, signal) => {
        const next = queue.shift();
        if (next !== undefined) return FakeBotApi.result([next()]);
        runner?.stop();
        return FakeBotApi.hang(signal);
      },
      sendMessage: () => FakeBotApi.result({ message_id: 2 }),
    },
    vars,
    (made) => {
      runner = made;
    },
  );
  return { ...res, sent: server?.of('sendMessage') ?? [] };
}

describe('BotRunner', () => {
  it('/start с провода — «Старт» в ответ; остановка — код 0', async () => {
    const { code, lines, sent, logger } = await answerStart();

    expect(code).toBe(0);
    // Задания заводит процесс бота; остановка их дождалась — код 0.
    expect(logger.records.map(({ message }) => message)).toContainEqual(
      expect.stringContaining("Зарегистрирован job 'syncGoalTasks'"),
    );
    expect(lines).toEqual(['out: Готов: @u7_bot']);
    expect(sent).toHaveLength(1);
    expect(sent[0]?.body.chat_id).toBe(7001);
    expect(sent[0]?.body.text).toStartWith('Привет, Тест!');
    // Без адреса open-polis — компания для разработки.
    expect(sent[0]?.body.text).toContain('\nМы делаем приложения');
    expect(server?.of('setMyCommands')[0]?.body.commands).toMatchObject([
      { command: 'start' },
      { command: 'tasks' },
      { command: 'authored' },
      { command: 'done' },
    ]);
  });

  it('Telegram ответил — рядом с данными лежит файл состояния', async () => {
    await answerStart();

    expect(await Bun.file(dir().file('status.json')).json()).toMatchObject({
      service: 'u7-dev-bot',
      level: 'ok',
    });
  });

  it('Telegram не ответил ни разу — файла состояния нет', async () => {
    await run({ getMe: () => new Response('<html>', { status: 502 }) });

    expect(await Bun.file(dir().file('status.json')).exists()).toBe(false);
  });

  it('токен занят другим процессом — файла состояния нет, хотя Telegram отвечает', async () => {
    const { code } = await run({
      getUpdates: () => FakeBotApi.refusal(409, 'Conflict'),
    });

    expect(code).toBe(1);
    expect(await Bun.file(dir().file('status.json')).exists()).toBe(false);
  });

  it('POLIS_URL и POLIS_ID заданы — компания из сервиса', async () => {
    const service = new PolisService([COMPANY]);
    try {
      const { sent } = await answerStart({
        POLIS_URL: service.url,
        POLIS_ID,
      });

      expect(sent[0]?.body.text).toContain('\nЖивём как полис.\n');
    } finally {
      await service.stop();
    }
  });

  it('кнопки с провода ведут до «Руководителя»', async () => {
    await answerStart({}, 'Приёмная', 'Руководитель');

    expect(server?.of('editMessageText').at(-1)?.body.text).toStartWith(
      'Привет! Я Нурболат, руковожу u7-dev.\n',
    );
  });

  it('негодное окружение — одна строка, код 3, в Telegram не ходили', async () => {
    const { code, lines } = await run({}, { BOT_TOKEN: '' });

    expect(code).toBe(3);
    expect(lines).toEqual(['err: BOT_TOKEN: не задан токен бота']);
    expect(server?.calls).toEqual([]);
  });

  it('копия людей испорчена — строка с файлом, код 3, в Telegram не ходили', async () => {
    const copy = dir().file('users-copy-bot.json');
    await Bun.write(copy, JSON.stringify([{ user: { name: 'Сауле' } }]));

    const { code, lines } = await run(
      {},
      {
        USERS_URL: 'http://127.0.0.1:1',
        POLIS_URL: 'http://127.0.0.1:1',
        POLIS_ID: '3f0c8a52-6d1e-4b7a-9c35-2e8f41d07b96',
      },
    );

    expect(code).toBe(3);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain(copy);
    expect(lines[0]).not.toContain('Сауле');
    expect(server?.calls).toEqual([]);
  });

  it('файл компании испорчен — строка с файлом, код 3, в Telegram не ходили', async () => {
    const file = dir().file('company.company.json');
    await Bun.write(file, JSON.stringify([{ texts: { phone: '+7000' } }]));

    const { code, lines } = await run({});

    expect(code).toBe(3);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain(file);
    expect(lines[0]).not.toContain('+7000');
    expect(server?.calls).toEqual([]);
  });

  it.each([401, 404])('Telegram не знает токена (%i) — код 3', async (code) => {
    const res = await run({ getMe: () => FakeBotApi.refusal(code, 'x') });

    expect(res.code).toBe(3);
    expect(res.lines).toEqual([
      'err: BOT_TOKEN: Telegram не принимает токен бота',
    ]);
  });

  it('на токене работает другой процесс — понятная строка, код 1', async () => {
    const { code, lines } = await run({
      getUpdates: () => FakeBotApi.refusal(409, 'Conflict'),
    });

    expect(code).toBe(1);
    expect(lines.at(-1)).toBe(
      'err: На этом токене уже работает другой процесс бота (409): остановите его и запустите снова.',
    );
  });

  it('иной отказ Telegram — строка с кодом, код 1', async () => {
    const { code, lines } = await run({
      getMe: () => FakeBotApi.refusal(400, 'x'),
    });

    expect(code).toBe(1);
    expect(lines).toEqual(['err: Telegram отказал боту: код 400.']);
  });

  it('Telegram недоступен при запуске — строка без токена, код 1', async () => {
    const { code, lines } = await run({
      getMe: () => new Response('<html>', { status: 502 }),
    });

    expect(code).toBe(1);
    expect(lines).toEqual(['err: Telegram не отвечает: проверьте сеть.']);
  });

  it('сбой не в сети — так и сказано, ошибка в журнале, код 1', async () => {
    const { code, lines, logger } = await run({
      getUpdates: () => FakeBotApi.result('не список'),
    });

    expect(code).toBe(1);
    expect(lines.at(-1)).toBe(
      'err: Бот остановился из-за внутренней ошибки: подробности в журнале.',
    );
    const seen = inspect(logger, { depth: 10 });
    expect(seen).toContain('бот остановился');
    expect(seen).toContain('ValiError');
    expect(seen).toContain('telegram-polling.ts');
    expect(seen).not.toContain('secret-token');
  });

  it('остановка, пока Telegram молчит при запуске, — сразу код 0', async () => {
    let runner: BotRunner | undefined;
    const { code, lines } = await run(
      {
        getMe: (_call, signal) => {
          runner?.stop();
          return FakeBotApi.hang(signal);
        },
      },
      {},
      (made) => {
        runner = made;
      },
    );

    expect(code).toBe(0);
    expect(lines).toEqual([]);
  });
});
