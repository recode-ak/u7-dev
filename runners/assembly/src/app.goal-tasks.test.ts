import { describe, expect, it } from 'bun:test';
import { CompanyModuleDef } from '@u7-dev/domain/company/contract';
import {
  AcceptGoalUcDef,
  AddGoalUcDef,
  ListTasksUcDef,
  ProjectsModuleDef,
  StartGoalUcDef,
  SubmitGoalUcDef,
  SyncAppTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import { type Command, GuestCaller, SystemCaller, UserCaller } from 'dmg-core';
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

// Сверка задач о целях сборкой целиком: open-polis настоящий, в памяти.

const dir = useTempDir('app-goal-tasks-');
const [SYNC] = CompanyModuleDef.jobs;
const POLIS = testUuid('u7-dev');
const LEADER = testUuid('nurbolat');
const BAKERY = testUuid('bakery');
const FORM = testUuid('form');
const PAYMENT = testUuid('payment');
const RECEIPT = testUuid('receipt');
const leader = new UserCaller<AppUser>({ uuid: LEADER, hasRole: () => false });

const setUp = async (ownerApp?: 'u7-dev') => {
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
          }),
        ],
      },
    },
    { bus: new AwaitingBus(), logger },
  );
  /** Команда руководителя. */
  const act = async <D extends (typeof ProjectsModuleDef.useCases)[number]>(
    command: Command<D>,
  ) =>
    expectOk(
      await api.dispatch(
        ProjectsModuleDef,
        command,
        leader,
        Trace.fromRequest({ requestId: crypto.randomUUID() }),
      ),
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
    const input = { kind: 'projects.acceptGoal', items: [] };
    return expectOk(
      await api.dispatch(
        ProjectsModuleDef,
        SyncAppTasksUcDef.command(input),
        caller,
        trace,
      ),
    ).closed;
  };
  const goal = async (projectId: string, name: string) => {
    const said = { goalId: BAKERY, projectId, name, result: 'Есть.' };
    await act(AddGoalUcDef.command(said));
    await act(StartGoalUcDef.command({ projectId }));
  };
  await goal(FORM, 'Форма');
  await goal(PAYMENT, 'Оплата');
  await goal(RECEIPT, 'Чек');
  for (const projectId of [FORM, PAYMENT]) {
    const said = { projectId, ready: 'Готово.', where: 'На сайте.' };
    await act(SubmitGoalUcDef.command(said));
  }
  return { api, act, logger, sync, closeAll };
};

describe('сверка задач о целях', () => {
  it('сданные цели — открытые задачи; повтор вторых не заводит', async () => {
    const { logger, sync, closeAll } = await setUp('u7-dev');
    expect(await sync()).toEqual({ processed: 2, failed: 0 });
    await sync();
    expect(logger.records.filter(({ level }) => level === 'warn')).toEqual([]);
    expect(await closeAll()).toBe(2);
  });

  it('цель приняли — следующая сверка закрывает задачу выполненной', async () => {
    const { api, act, sync, closeAll } = await setUp('u7-dev');
    await sync();
    await act(
      AcceptGoalUcDef.command({
        projectId: FORM,
        words: 'Проверил.',
        basis: 'own',
      }),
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
    const states = tasks.map(({ app, state }) => [app?.refs?.projectId, state]);
    expect(Object.fromEntries(states)).toEqual({
      [FORM]: 'done',
      [PAYMENT]: 'open',
    });
    expect(await closeAll()).toBe(1);
  });

  it('хозяин полиса не назван — задач нет, в журнале — почему', async () => {
    const { logger, sync, closeAll } = await setUp();
    await sync();
    expect(await closeAll()).toBe(0);
    const warned = logger.records.filter(({ level }) => level === 'warn');
    expect(warned).toHaveLength(2);
    expect(warned[0]?.message).toContain('ACCESS_DENIED');
  });
});
