import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { RenameUserUcDef, UserModuleDef } from '@u7-dev/domain/user/contract';
import { type Identified, UserCaller } from 'dmg-core';
import { ApiApp, CommandEndpoint, Trace } from 'dmg-core/app';
import {
  AwaitingBus,
  expectErr,
  expectOk,
  MemoryLogger,
  testAppContext,
  testUuid,
  useTempDir,
} from 'dmg-core/testing';
import { person, users } from 'open-users/connect';
import { App } from './app';

// Приложение и сервис людей за настоящим HTTP: сервис выключают посреди
// теста. Сервис спрашивают всегда, копия отвечает только на сбой.

const SAULE = testUuid('saule');
const OLEG = testUuid('oleg');

const PEOPLE = [
  person({ uuid: SAULE, name: 'Сауле', telegramId: 1001 }),
  person({ uuid: OLEG, name: 'Олег', telegramId: 1002 }),
];

const dir = useTempDir('app-users-');
const trace = () => Trace.fromRequest({ requestId: crypto.randomUUID() });

let people: ApiApp<Identified>;
let service: ReturnType<typeof Bun.serve>;
let logger: MemoryLogger;
beforeEach(() => {
  logger = new MemoryLogger();
  const { app } = testAppContext();
  people = new ApiApp<Identified>(app, [users({ people: PEOPLE })]);
  const entry = new CommandEndpoint(people, [UserModuleDef], app.logger);
  service = Bun.serve({ hostname: '127.0.0.1', port: 0, fetch: entry.handle });
});
const switchOff = () => service.stop(true);
afterEach(switchOff);

const makeApp = () =>
  new App(
    {
      mode: 'test',
      dataDir: dir().path,
      users: {
        url: `http://127.0.0.1:${service.port}`,
        app: 'u7-dev',
        copy: dir().file('users-copy.json'),
        copyMaxAge: 0,
      },
      openPolis: { companies: [] },
    },
    { bus: new AwaitingBus(), logger },
  );

/** Имя человека, как его узнало приложение. */
async function nameOf(app: App, uuid: string): Promise<string | undefined> {
  const caller = expectOk(await app.callers.resolve(uuid, trace()));
  return caller instanceof UserCaller ? caller.user.name : undefined;
}

describe('App и сервис людей по HTTP', () => {
  it('имя сменилось в сервисе — следующий вход видит новое', async () => {
    const app = makeApp();
    expect(await nameOf(app, SAULE)).toBe('Сауле');

    expectOk(
      await people.dispatch(
        UserModuleDef,
        RenameUserUcDef.command({ name: 'Сауле А.' }),
        new UserCaller({ uuid: SAULE }),
        trace(),
      ),
    );

    expect(await nameOf(app, SAULE)).toBe('Сауле А.');
  });

  it('сервис выключен: знакомый — из копии, остальным отказ, а не гость', async () => {
    const app = makeApp();
    await nameOf(app, SAULE);
    await switchOff();

    expect(await nameOf(app, SAULE)).toBe('Сауле');
    const res = await app.callers.resolve(OLEG, trace());

    expect(expectErr(res, 'SERVICE_UNAVAILABLE').payload).toEqual({
      service: 'user',
    });
    expect(logger.records.map(({ message }) => message)).toContain(
      'Сервис недоступен: нет ответа',
    );
  });
});
