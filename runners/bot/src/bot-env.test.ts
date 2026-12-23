import { describe, expect, it } from 'bun:test';
import type { EnvVars } from '@u7-dev/assembly';
import { BotEnv } from './bot-env';

// Переменные бота. Отказ называет переменную и никогда не повторяет значения:
// среди них токен.

const TOKEN = '123456:AAbb-cc_dd';
const VARS = { APP_DATA_DIR: '/tmp/app', BOT_TOKEN: TOKEN };

const parse = (vars: EnvVars) => new BotEnv(vars).read();

const refusal = (vars: EnvVars): string => {
  try {
    parse(vars);
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  throw new Error('окружение принято');
};

describe('BotEnv.read', () => {
  it('токен и приложение; люди — в файле бота', () => {
    expect(parse(VARS)).toEqual({
      app: {
        mode: 'development',
        dataDir: '/tmp/app',
        users: { people: [], file: '/tmp/app/users-bot.json' },
      },
      token: TOKEN,
    });
  });

  it.each([
    ['нет токена', { BOT_TOKEN: undefined }, 'BOT_TOKEN: не задан токен бота'],
    ['токен пустой', { BOT_TOKEN: '' }, 'BOT_TOKEN: не задан токен бота'],
    [
      'токен не той формы',
      { BOT_TOKEN: 'секрет/../x' },
      'BOT_TOKEN: не похож на токен бота',
    ],
    [
      'токен с лишним в конце',
      { BOT_TOKEN: `${TOKEN} x` },
      'BOT_TOKEN: не похож на токен бота',
    ],
    [
      'нет каталога данных',
      { APP_DATA_DIR: '' },
      'APP_DATA_DIR: не задан каталог данных',
    ],
    [
      'адрес людей негодный',
      { USERS_URL: 'localhost:4100' },
      'USERS_URL: ожидается адрес http:// или https://',
    ],
  ])('%s — отказ с именем переменной', (_title, vars, text) => {
    expect(refusal({ ...VARS, ...vars })).toBe(text);
  });
});
