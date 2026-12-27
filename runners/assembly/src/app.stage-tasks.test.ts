import { describe, expect, it } from 'bun:test';
import { CompanyModuleDef } from '@u7-dev/domain/company/contract';
import {
  AcceptStageUcDef,
  ListTasksUcDef,
  ProjectsModuleDef,
  SyncAppTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import { GuestCaller, SystemCaller, UserCaller } from 'dmg-core';
import { Trace } from 'dmg-core/app';
import {
  AwaitingBus,
  expectOk,
  MemoryLogger,
  testUuid,
  useTempDir,
} from 'dmg-core/testing';
import { company, project } from 'open-polis/connect';
import { App } from './app';

// Сверка задач о стадиях сборкой целиком: open-polis настоящий, в памяти.

const dir = useTempDir('app-stage-tasks-');
const [SYNC] = CompanyModuleDef.jobs;
const POLIS = testUuid('u7-dev');
const LEADER = testUuid('nurbolat');
const BAKERY = testUuid('bakery');
const stage = { result: 'Есть.', check: 'Открыть.' };

const setUp = (ownerApp?: 'u7-dev') => {
  const logger = new MemoryLogger();
  const { api } = new App(
    {
      mode: 'test',
      dataDir: dir().path,
      users: { people: [] },
      companyId: POLIS,
      openPolis: {
        app: 'u7-dev',
        companies: [
          company({
            polisId: POLIS,
            name: 'u7-dev',
            ownerApp,
            leader: { personId: LEADER, name: 'Нурболат' },
          }),
        ],
        projects: [
          project({
            projectId: BAKERY,
            polisId: POLIS,
            name: 'Сайт пекарни',
            result: 'Есть.',
            manager: LEADER,
            stages: [
              { name: 'Форма', ...stage, state: 'submitted' },
              { name: 'Оплата', ...stage, state: 'submitted' },
              { name: 'Чек', ...stage, state: 'started' },
            ],
          }),
        ],
      },
    },
    { bus: new AwaitingBus(), logger },
  );
  const sync = async () =>
    expectOk(await api.runJob(CompanyModuleDef, SYNC, Trace.forJob(SYNC)));
  /** Сколько «Прими стадию» открыто: пустая сверка закрывает все и считает. */
  const closeAll = async () => {
    const trace = Trace.forJob(SYNC);
    const caller = new SystemCaller<AppUser>({
      kind: 'job',
      module: CompanyModuleDef.name,
      name: SYNC.name,
    });
    const input = { kind: 'projects.acceptStage', items: [] };
    return expectOk(
      await api.dispatch(
        ProjectsModuleDef,
        SyncAppTasksUcDef.command(input),
        caller,
        trace,
      ),
    ).closed;
  };
  return { api, logger, sync, closeAll };
};

describe('сверка задач о стадиях', () => {
  it('сданные стадии — открытые задачи; повтор вторых не заводит', async () => {
    const { logger, sync, closeAll } = setUp('u7-dev');
    expect(await sync()).toEqual({ processed: 2, failed: 0 });
    await sync();
    expect(logger.records.filter(({ level }) => level === 'warn')).toEqual([]);
    expect(await closeAll()).toBe(2);
  });

  it('стадию приняли — следующая сверка закрывает задачу выполненной', async () => {
    const { api, sync, closeAll } = setUp('u7-dev');
    await sync();
    expectOk(
      await api.dispatch(
        ProjectsModuleDef,
        AcceptStageUcDef.command({
          projectId: BAKERY,
          stage: 1,
          words: 'Проверил.',
          basis: 'own',
        }),
        new UserCaller({ uuid: LEADER, hasRole: () => false }),
        Trace.fromRequest({ requestId: 'r-1' }),
      ),
    );
    await sync();
    const tasks = expectOk(
      await api.dispatch(
        ProjectsModuleDef,
        ListTasksUcDef.command({ polisId: POLIS }),
        new GuestCaller<AppUser>(),
        Trace.fromRequest({ requestId: 'r-2' }),
      ),
    );
    const states = tasks.map(({ app, state }) => [app?.refs?.stage, state]);
    expect(Object.fromEntries(states)).toEqual({ '1': 'done', '2': 'open' });
    expect(await closeAll()).toBe(1);
  });

  it('хозяин полиса не назван — задач нет, в журнале — почему', async () => {
    const { logger, sync, closeAll } = setUp();
    await sync();
    expect(await closeAll()).toBe(0);
    const warned = logger.records.filter(({ level }) => level === 'warn');
    expect(warned).toHaveLength(2);
    expect(warned[0]?.message).toContain('ACCESS_DENIED');
  });
});
