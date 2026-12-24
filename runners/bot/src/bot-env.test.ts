import { describe, expect, it } from 'bun:test';
import type { EnvVars } from '@u7-dev/assembly';
import { testUuid } from 'dmg-core/testing';
import { BotEnv } from './bot-env';

// Переменные бота. Отказ называет переменную и никогда не повторяет значения:
// среди них токен.

const TOKEN = '123456:AAbb-cc_dd';
const POLIS_ID = testUuid('u7-dev');
const INVITATION_AUTHOR_ID = testUuid('nurbolat');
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
  it('токен, приложение и своя компания; люди — в файле бота', () => {
    const vars = {
      POLIS_URL: 'http://127.0.0.1:4200',
      POLIS_ID,
      INVITATION_AUTHOR_ID,
      INVITATION_PHONE: '+70000000000',
    };
    expect(parse({ ...VARS, ...vars })).toEqual({
      app: {
        mode: 'development',
        dataDir: '/tmp/app',
        users: { people: [], file: '/tmp/app/users-bot.json' },
        openPolis: { url: 'http://127.0.0.1:4200', app: 'u7-dev' },
      },
      token: TOKEN,
      polisId: POLIS_ID,
      invitationAuthorId: INVITATION_AUTHOR_ID,
      invitationPhone: '+70000000000',
    });
  });

  it.each([{}, { INVITATION_PHONE: '' }])(
    'телефона нет: %j — бот работает без него',
    (vars) => {
      expect(parse({ ...VARS, ...vars }).invitationPhone).toBeUndefined();
    },
  );

  it.each([
    ['нет токена', { BOT_TOKEN: undefined }, 'BOT_TOKEN: не задан токен бота'],
    [
      'телефон не той формы',
      { INVITATION_PHONE: '8 700 секрет' },
      'INVITATION_PHONE: ожидается номер вида «плюс и цифры», без пробелов',
    ],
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
    [
      'адрес open-polis без uuid компании',
      { POLIS_URL: 'http://127.0.0.1:4200' },
      'POLIS_ID: не задан uuid компании',
    ],
    [
      'адрес open-polis без автора приглашения',
      { POLIS_URL: 'http://127.0.0.1:4200', POLIS_ID },
      'INVITATION_AUTHOR_ID: не задан uuid автора приглашения',
    ],
  ])('%s — отказ с именем переменной', (_title, vars, text) => {
    expect(refusal({ ...VARS, ...vars })).toBe(text);
  });
});
