import { afterEach, describe, expect, it } from 'bun:test';
import { inspect } from 'node:util';
import { MemoryLogger } from 'dmg-core/testing';
import { TELEGRAM_ALLOWED_UPDATES } from 'dmg-ui/tg-bot';
import { FakeBotApi } from './fake-bot-api.fixture';
import { FetchBotApi } from './fetch-bot-api';
import { TelegramPolling } from './telegram-polling';

// Опрос getUpdates на проводе: поддельный Bot API отдаёт ответы по очереди,
// дальше держит запрос до отмены. Паузы — без настоящего ожидания.

const TOKEN = '123456:secret-token';
/** Пауза в тесте мгновенна: опрос, который не кончается, падает, а не крутится. */
const MAX_PAUSES = 10;

let server: FakeBotApi;
afterEach(() => server.stop());

type Answer = () => Response;
const updates =
  (...ids: number[]): Answer =>
  () =>
    FakeBotApi.result(ids.map((id) => ({ update_id: id })));

/** Ответы кончились — опрос остановлен: тест не ждёт вечно, если отказ пропущен. */
const connect = (answers: readonly Answer[]) => {
  const queue = [...answers];
  server = new FakeBotApi({
    getMe: () => FakeBotApi.result({ id: 123456, username: 'u7_bot' }),
    getUpdates: (_call, signal) => {
      const answer = queue.shift();
      if (answer !== undefined) return answer();
      polling.stop();
      return FakeBotApi.hang(signal);
    },
  });
  const logger = new MemoryLogger();
  const pauses: number[] = [];
  const polling = new TelegramPolling({
    api: new FetchBotApi(TOKEN, { root: server.root }),
    logger,
    pause: async (ms) => {
      pauses.push(ms);
      if (pauses.length > MAX_PAUSES) throw new Error('опрос зациклился');
    },
  });
  return { polling, logger, pauses };
};

/** Прогон до конца заготовленных ответов: принятое и пройденные паузы. */
async function drain(
  answers: readonly Answer[],
  receive: (id: number) => void = () => {},
) {
  const received: number[] = [];
  const { polling, logger, pauses } = connect(answers);
  await polling.start({
    receive: async (update) => {
      const { update_id } = update as { update_id: number };
      received.push(update_id);
      receive(update_id);
    },
  });
  return { received, logger, pauses };
}

const offsets = () => server.of('getUpdates').map(({ body }) => body.offset);

describe('TelegramPolling', () => {
  it('identify — номер и имя бота', async () => {
    const { polling } = connect([]);

    expect(await polling.identify()).toEqual({
      id: 123456,
      username: 'u7_bot',
    });
  });

  it('identify при отказе Telegram — ошибка с его кодом', async () => {
    server = new FakeBotApi({
      getMe: () => FakeBotApi.refusal(401, 'Unauthorized'),
    });
    const polling = new TelegramPolling({
      api: new FetchBotApi(TOKEN, { root: server.root }),
      logger: new MemoryLogger(),
    });

    await expect(polling.identify()).rejects.toMatchObject({ code: 401 });
  });

  it('снимает вебхук, просит виды апдейтов dmg-ui, подаёт по порядку и сдвигает offset', async () => {
    const { received } = await drain([updates(5, 6), updates(9)]);

    expect(received).toEqual([5, 6, 9]);
    expect(offsets()).toEqual([0, 7, 10]);
    expect(server.calls[0]?.method).toBe('deleteWebhook');
    expect(server.of('getUpdates')[0]?.body.allowed_updates).toEqual([
      ...TELEGRAM_ALLOWED_UPDATES,
    ]);
  });

  it('сбой обработки одного апдейта — запись без данных, следующий идёт дальше', async () => {
    const { received, logger } = await drain([updates(1, 2)], (id) => {
      if (id === 1) throw new Error('личное');
    });

    expect(received).toEqual([1, 2]);
    expect(logger.records).toHaveLength(1);
    expect(inspect(logger.records)).not.toContain('личное');
  });

  it('сбой сети и сбой Telegram — пауза и повтор с того же места', async () => {
    const { received, pauses, logger } = await drain([
      updates(1),
      () => new Response('<html>', { status: 502 }),
      () => FakeBotApi.refusal(500, 'Internal'),
      updates(2),
    ]);

    expect(received).toEqual([1, 2]);
    expect(offsets()).toEqual([0, 2, 2, 2, 3]);
    expect(pauses).toEqual([3000, 3000]);
    expect(inspect(logger.records)).not.toContain('secret-token');
  });

  it('429 — ждём, сколько просит Telegram', async () => {
    const { pauses } = await drain([
      () => FakeBotApi.refusal(429, 'x', { parameters: { retry_after: 7 } }),
    ]);

    expect(pauses).toEqual([7000]);
  });

  it.each([401, 404, 409])(
    '%i — опрос кончается ошибкой с кодом',
    async (code) => {
      const { polling } = connect([() => FakeBotApi.refusal(code, 'x')]);

      await expect(
        polling.start({ receive: async () => {} }),
      ).rejects.toMatchObject({ code });
    },
  );

  it('остановка посреди пачки — пачка дообработана, нового запроса нет', async () => {
    const { polling } = connect([updates(1, 2)]);
    const received: unknown[] = [];

    await polling.start({
      receive: async (update) => {
        received.push(update);
        polling.stop();
      },
    });

    expect(received).toHaveLength(2);
    expect(server.of('getUpdates')).toHaveLength(1);
  });

  it('пауза настоящая: до повтора ждём', async () => {
    let polling: TelegramPolling | undefined;
    const at: number[] = [];
    server = new FakeBotApi({
      getUpdates: () => {
        at.push(performance.now());
        if (at.length === 2) polling?.stop();
        return FakeBotApi.refusal(429, 'x', {
          parameters: { retry_after: 0.1 },
        });
      },
    });
    polling = new TelegramPolling({
      api: new FetchBotApi(TOKEN, { root: server.root }),
      logger: new MemoryLogger(),
    });

    await polling.start({ receive: async () => {} });

    const [first = 0, second = 0] = at;
    expect(second - first).toBeGreaterThan(80);
  });

  it('остановка в паузе — без ожидания', async () => {
    server = new FakeBotApi({
      getUpdates: () =>
        FakeBotApi.refusal(429, 'x', {
          parameters: { retry_after: 3600 },
        }),
    });
    const polling = new TelegramPolling({
      api: new FetchBotApi(TOKEN, { root: server.root }),
      logger: {
        error: () => {},
        warn: () => polling.stop(),
      },
    });

    await polling.start({ receive: async () => {} });

    expect(server.of('getUpdates')).toHaveLength(1);
  });
});
