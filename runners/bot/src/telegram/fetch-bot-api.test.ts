import { afterEach, describe, expect, it } from 'bun:test';
import { inspect } from 'node:util';
import type { BotApiMethod } from 'dmg-ui/tg-bot';
import { FakeBotApi } from './fake-bot-api.fixture';
import { FetchBotApi } from './fetch-bot-api';

// Адаптер Bot API на проводе: что ушло в Telegram и что вернулось боту.

const TOKEN = '123456:secret-token';

let server: FakeBotApi;
afterEach(() => server.stop());

const connect = (
  responders: ConstructorParameters<typeof FakeBotApi>[0] = {},
) => {
  server = new FakeBotApi(responders);
  return new FetchBotApi(TOKEN, { root: server.root });
};

const METHODS = [
  'sendMessage',
  'editMessageText',
  'editMessageReplyMarkup',
  'answerCallbackQuery',
  'setMyCommands',
  'banChatMember',
  'unbanChatMember',
  'approveChatJoinRequest',
  'declineChatJoinRequest',
  'createForumTopic',
  'editForumTopic',
  'deleteForumTopic',
  'deleteMessage',
] as const satisfies readonly BotApiMethod[];

describe('FetchBotApi', () => {
  it.each(METHODS)('%s — своим методом, параметры как есть', async (method) => {
    const api = connect();
    const params = { chat_id: 7, text: 'Привет', reply_markup: { a: [[1]] } };

    const res = await api[method](params as never);

    expect(res).toEqual({ ok: true, result: true });
    expect(server.calls).toEqual([
      { method, path: `/bot${TOKEN}/${method}`, body: params },
    ]);
  });

  it('отказ Telegram — значение с полями ответа', async () => {
    const api = connect({
      sendMessage: () =>
        FakeBotApi.refusal(429, 'Too Many Requests', {
          parameters: { retry_after: 5, лишнее: 1 },
        }),
    });

    expect(await api.sendMessage({ chat_id: 7, text: 'x' })).toEqual({
      ok: false,
      error_code: 429,
      description: 'Too Many Requests',
      parameters: { retry_after: 5 },
    });
  });

  it.each([
    ['не JSON', () => new Response('<html>502</html>', { status: 502 })],
    ['JSON не той формы', () => Response.json({ hello: 1 })],
  ])('%s — сбой транспорта', async (_title, answer) => {
    const api = connect({ sendMessage: answer });

    await expect(api.sendMessage({ chat_id: 7, text: 'x' })).rejects.toThrow(
      /^сбой транспорта Bot API$/,
    );
  });

  it('перенаправление — сбой транспорта, по новому адресу не идём', async () => {
    const elsewhere = new FakeBotApi();
    try {
      const api = connect({
        sendMessage: () =>
          Response.redirect(`${elsewhere.root}/bot/sendMessage`, 307),
      });

      await expect(api.sendMessage({ chat_id: 7, text: 'x' })).rejects.toThrow(
        /^сбой транспорта Bot API$/,
      );
      expect(elsewhere.calls).toEqual([]);
    } finally {
      await elsewhere.stop();
    }
  });

  it('сети нет — сбой транспорта; ни токена, ни текста в ошибке', async () => {
    const api = connect();
    await server.stop();

    const error = await api
      .sendMessage({ chat_id: 7, text: 'личное' })
      .catch((caught: unknown) => caught);

    const seen = inspect(error, { depth: 10, showHidden: true });
    expect(seen).toContain('сбой транспорта Bot API');
    expect(seen).not.toContain('secret-token');
    expect(seen).not.toContain('личное');
  });

  it('Telegram не отвечает — сбой по сроку, а не вечное ожидание', async () => {
    server = new FakeBotApi({
      sendMessage: (_call, signal) => FakeBotApi.hang(signal),
    });
    const api = new FetchBotApi(TOKEN, { root: server.root, timeout: 50 });

    await expect(api.sendMessage({ chat_id: 7, text: 'x' })).rejects.toThrow(
      'сбой транспорта Bot API',
    );
  });
});
