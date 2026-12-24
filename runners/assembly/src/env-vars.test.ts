import { describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import { AppEnvVars } from './env-vars';
import type { EnvVars, RunnerName } from './env-vars.types';

// Разбор общих переменных раннеров в AppEnv (ARC-09: окружение процесса
// читает только точка входа, класс получает его словарём).

const DIR = '/tmp/app';

const POLIS_URL = 'http://127.0.0.1:4200';
const POLIS_ID = testUuid('u7-dev');

const parse = (vars: EnvVars, runner: RunnerName = 'cli') =>
  new AppEnvVars(vars, runner).toAppEnv();

const polisId = (vars: EnvVars) => new AppEnvVars(vars, 'bot').polisId();

describe('AppEnvVars.toAppEnv', () => {
  it('все переменные заданы: люди и компания — из сервисов, копия людей — в каталоге данных', () => {
    const vars = { APP_MODE: 'production', APP_DATA_DIR: DIR, POLIS_URL };
    expect(parse({ ...vars, USERS_URL: 'http://127.0.0.1:4100' })).toEqual({
      mode: 'production',
      dataDir: DIR,
      users: {
        url: 'http://127.0.0.1:4100',
        app: 'u7-dev',
        copy: '/tmp/app/users-copy-cli.json',
        copyMaxAge: 0,
      },
      openPolis: { url: POLIS_URL, app: 'u7-dev' },
    });
  });

  it('нет USERS_URL (или пустой) — люди из файла каталога данных, без примеров', () => {
    const users = { people: [], file: '/tmp/app/users-cli.json' };
    expect(parse({ APP_DATA_DIR: DIR }).users).toEqual(users);
    expect(parse({ APP_DATA_DIR: DIR, USERS_URL: '' }).users).toEqual(users);
  });

  it('файлы людей у каждого раннера свои', () => {
    const url = 'http://127.0.0.1:4100';
    expect(parse({ APP_DATA_DIR: DIR }, 'bot').users).toMatchObject({
      file: '/tmp/app/users-bot.json',
    });
    expect(
      parse({ APP_DATA_DIR: DIR, USERS_URL: url }, 'bot').users,
    ).toMatchObject({ copy: '/tmp/app/users-copy-bot.json' });
  });

  it('нет USERS_URL (или пустой) в production — исключение конфигурации', () => {
    const vars = { APP_MODE: 'production', APP_DATA_DIR: DIR };
    const reason = 'USERS_URL: в production нужен адрес сервиса людей';
    expect(() => parse(vars)).toThrow(reason);
    expect(() => parse({ ...vars, USERS_URL: '' })).toThrow(reason);
  });

  it('USERS_URL — не адрес http(s) — исключение с именем переменной, без значения', () => {
    for (const url of ['люди', 'localhost:4100', 'ftp://127.0.0.1']) {
      expect(() => parse({ APP_DATA_DIR: DIR, USERS_URL: url })).toThrow(
        /^USERS_URL: ожидается адрес http:\/\/ или https:\/\/$/,
      );
    }
    const url = 'https://people.example';
    expect(parse({ APP_DATA_DIR: DIR, USERS_URL: url }).users).toMatchObject({
      url,
    });
  });

  it('по умолчанию — development', () => {
    expect(parse({ APP_DATA_DIR: DIR }).mode).toBe('development');
  });

  it('нет APP_DATA_DIR (или пустой) — исключение конфигурации', () => {
    expect(() => parse({})).toThrow('APP_DATA_DIR: не задан каталог данных');
    expect(() => parse({ APP_DATA_DIR: '' })).toThrow('APP_DATA_DIR');
  });

  it('APP_MODE пустой — development', () => {
    expect(parse({ APP_DATA_DIR: DIR, APP_MODE: '' }).mode).toBe('development');
  });

  it('неизвестный режим — исключение с перечнем допустимых, без значения', () => {
    expect(() => parse({ APP_DATA_DIR: DIR, APP_MODE: 'prod' })).toThrow(
      /^APP_MODE: ожидается test \| development \| production$/,
    );
  });

  it('нет POLIS_URL (или пустой) — компания для разработки, одна', () => {
    for (const vars of [{}, { POLIS_URL: '' }]) {
      const { openPolis } = parse({ APP_DATA_DIR: DIR, ...vars });

      expect(openPolis).toMatchObject({
        companies: [{ name: 'u7-dev', leader: { name: 'Нурболат' } }],
      });
    }
  });

  it('нет POLIS_URL (или пустой) в production — исключение конфигурации', () => {
    const vars = {
      APP_MODE: 'production',
      APP_DATA_DIR: DIR,
      USERS_URL: 'http://127.0.0.1:4100',
    };
    const reason = 'POLIS_URL: в production нужен адрес сервиса компаний';
    expect(() => parse(vars)).toThrow(reason);
    expect(() => parse({ ...vars, POLIS_URL: '' })).toThrow(reason);
  });

  it('POLIS_URL — не адрес http(s) — исключение с именем переменной, без значения', () => {
    expect(() =>
      parse({ APP_DATA_DIR: DIR, POLIS_URL: 'localhost:4200' }),
    ).toThrow(/^POLIS_URL: ожидается адрес http:\/\/ или https:\/\/$/);
  });

  it('uuid компании нужен не всем: адрес есть, POLIS_ID нет — окружение годное', () => {
    expect(parse({ APP_DATA_DIR: DIR, POLIS_URL }).openPolis).toEqual({
      url: POLIS_URL,
      app: 'u7-dev',
    });
  });
});

describe('AppEnvVars.polisId', () => {
  it('uuid из настройки — с сервисом и без', () => {
    expect(polisId({ POLIS_ID })).toBe(POLIS_ID);
    expect(polisId({ POLIS_ID, POLIS_URL })).toBe(POLIS_ID);
  });

  it('uuid заглавными — та же компания, строчными', () => {
    expect(polisId({ POLIS_ID: POLIS_ID.toUpperCase() })).toBe(POLIS_ID);
  });

  it('под тем же uuid — и компания для разработки', () => {
    for (const vars of [{}, { POLIS_ID }, { POLIS_ID: '' }]) {
      expect(parse({ APP_DATA_DIR: DIR, ...vars }).openPolis).toMatchObject({
        companies: [{ polisId: polisId(vars) }],
      });
    }
  });

  it('адрес есть, а uuid нет (или пустой) — исключение', () => {
    const reason = /^POLIS_ID: не задан uuid компании$/;
    expect(() => polisId({ POLIS_URL })).toThrow(reason);
    expect(() => polisId({ POLIS_URL, POLIS_ID: '' })).toThrow(reason);
  });

  it('не uuid — исключение без значения', () => {
    expect(() => polisId({ POLIS_ID: 'u7-dev' })).toThrow(
      /^POLIS_ID: ожидается uuid компании$/,
    );
  });
});

describe('AppEnvVars.invitationAuthorId', () => {
  const authorId = (vars: EnvVars) =>
    new AppEnvVars(vars, 'bot').invitationAuthorId();
  const INVITATION_AUTHOR_ID = testUuid('nurbolat');

  it('uuid из настройки; без open-polis и настройки — руководитель компании для разработки', () => {
    expect(authorId({ INVITATION_AUTHOR_ID, POLIS_URL })).toBe(
      INVITATION_AUTHOR_ID,
    );
    expect(parse({ APP_DATA_DIR: DIR }).openPolis).toMatchObject({
      companies: [{ leader: { personId: authorId({}) } }],
    });
  });

  it('адрес есть, а uuid нет; не uuid — исключение без значения', () => {
    expect(() => authorId({ POLIS_URL })).toThrow(
      /^INVITATION_AUTHOR_ID: не задан uuid автора приглашения$/,
    );
    expect(() => authorId({ INVITATION_AUTHOR_ID: 'nurbolat' })).toThrow(
      /^INVITATION_AUTHOR_ID: ожидается uuid автора приглашения$/,
    );
  });
});
