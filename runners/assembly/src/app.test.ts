import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { USER_NAME_DEFAULT } from '@u7-dev/domain/user/contract';
import { GuestCaller, UserCaller } from 'dmg-core';
import { Trace } from 'dmg-core/app';
import {
  AwaitingBus,
  expectErr,
  expectOk,
  MemoryLogger,
  TestWorld,
  testUuid,
} from 'dmg-core/testing';
import { person } from 'open-users/connect';
import { App } from './app';

// Приложение целиком: окружение → контекст, резолвер Caller, запуск и
// остановка реакций. Порты подменены, данные — во временном каталоге.
// Сценарий через модули — на мире тестов (`TestWorld` из
// dmg-core/testing): мир строит это же приложение над своими портами.

const USER = '5e3d1c2b-7a6f-4e8d-b9c0-a1f2e3d4c5b6';
const PRINCIPAL = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';
const REQ = Trace.fromRequest({ requestId: 'r-1' });
const CLI = Trace.fromRequest({ requestId: 'r-2', channel: { name: 'cli' } });
const HTTP = Trace.fromRequest({ requestId: 'r-3', channel: { name: 'http' } });

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'app-'));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

/** Кого знает сервис людей: у второй имени нет — только заглушка. */
const people = [
  person({ uuid: USER, name: 'Сауле', telegramId: 1001 }),
  person({
    uuid: PRINCIPAL,
    name: USER_NAME_DEFAULT,
    telegramId: 1002,
    nameSource: 'default',
  }),
];

/** Компания этим тестам не нужна. */
const openPolis = { companies: [] };

function makeApp(): App {
  return new App(
    { mode: 'test', dataDir: dir, users: { people }, openPolis },
    { bus: new AwaitingBus(), logger: new MemoryLogger() },
  );
}

describe('App.start', () => {
  it('повторный start() без остановки — исключение; после остановки — можно', () => {
    const app = makeApp();
    const stop = app.start();
    expect(() => app.start()).toThrow();
    stop();
    expect(() => app.start()).not.toThrow();
  });
});

describe('App.callers', () => {
  it('нет идентичности — GuestCaller на любом канале', async () => {
    expect(
      expectOk(await makeApp().callers.resolve(undefined, CLI)),
    ).toBeInstanceOf(GuestCaller);
  });

  it('сервис людей знает — с любого канала UserCaller с именем, без ролей', async () => {
    const app = makeApp();
    for (const trace of [CLI, REQ, HTTP]) {
      const caller = expectOk(await app.callers.resolve(USER, trace));

      expect(caller.toLog()).toEqual({ kind: 'user', subjectId: USER });
      const user = caller instanceof UserCaller ? caller.user : undefined;
      expect(user?.name).toBe('Сауле');
      expect(user?.hasRole('admin')).toBe(false);
    }
  });

  it('имя-заглушка сервиса людей — не имя: у человека его нет', async () => {
    const caller = expectOk(await makeApp().callers.resolve(PRINCIPAL, CLI));

    expect(caller).toBeInstanceOf(UserCaller);
    expect(caller instanceof UserCaller && 'name' in caller.user).toBe(false);
  });

  it('сервис людей не знает — GuestCaller, а не человек на веру', async () => {
    const res = await makeApp().callers.resolve(testUuid('stranger'), CLI);
    expect(expectOk(res)).toBeInstanceOf(GuestCaller);
  });

  it('заявка на делегирование — DELEGATION_DENIED disabled, не UserCaller', async () => {
    const claim = {
      principalId: PRINCIPAL,
      actorId: USER,
      delegationId: 'd-1',
    };

    const res = await makeApp().callers.resolve(USER, CLI, claim);

    expect(expectErr(res, 'DELEGATION_DENIED').payload).toEqual({
      reason: 'disabled',
    });
  });
});

describe('App на мире тестов', () => {
  it('сборка встаёт в мир: start и stop — через мир, человек по ключу — Caller резолвера', async () => {
    const uuid = testUuid('olga');
    const known = person({ uuid, name: 'Ольга', telegramId: 1003 });
    const world = await TestWorld.create({
      app: (ports) =>
        new App(
          { mode: 'test', dataDir: dir, users: { people: [known] }, openPolis },
          ports,
        ),
      persons: { olga: {} },
      start: (app) => app.start(),
      caller: async (app, uuid) =>
        expectOk(await app.callers.resolve(uuid, CLI)),
    });
    try {
      const olga = await world.as('olga');

      expect(olga.toLog()).toEqual({ kind: 'user', subjectId: uuid });
      expect(() => world.app.start()).toThrow();
    } finally {
      await world.stop();
    }
    expect(() => world.app.start()).not.toThrow();
  });
});
