import { describe, expect, it } from 'bun:test';
import { AppEnvVars } from './env-vars';
import type { EnvVars, RunnerName } from './env-vars.types';

// Разбор общих переменных раннеров в AppEnv (ARC-09: окружение процесса
// читает только точка входа, класс получает его словарём).

const DIR = '/tmp/app';

const parse = (vars: EnvVars, runner: RunnerName = 'cli') =>
  new AppEnvVars(vars, runner).toAppEnv();

describe('AppEnvVars.toAppEnv', () => {
  it('все переменные заданы: люди — из сервиса, копия на сбой — в каталоге данных', () => {
    const vars = { APP_MODE: 'production', APP_DATA_DIR: DIR };
    expect(parse({ ...vars, USERS_URL: 'http://127.0.0.1:4100' })).toEqual({
      mode: 'production',
      dataDir: DIR,
      users: {
        url: 'http://127.0.0.1:4100',
        app: 'u7-dev',
        copy: '/tmp/app/users-copy-cli.json',
        copyMaxAge: 0,
      },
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
});
