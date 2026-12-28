import { describe, expect, it } from 'bun:test';
import { CompanyModuleDef } from '@u7-dev/domain/company/contract';
import {
  AcceptGoalUcDef,
  AddGoalUcDef,
  AssignManagerUcDef,
  ListTasksUcDef,
  ProjectNoticeEvents,
  ProjectsModuleDef,
  StartGoalUcDef,
  SubmitGoalUcDef,
  SyncAppTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  type Command,
  GuestCaller,
  type InputOf,
  SystemCaller,
  UserCaller,
} from 'dmg-core';
import { Trace } from 'dmg-core/app';
import {
  AwaitingBus,
  expectOk,
  MemoryLogger,
  testEnvelope,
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
const NURLAN = testUuid('nurlan');
const BAKERY = testUuid('bakery');
const FORM = testUuid('form');
const PAYMENT = testUuid('payment');
const RECEIPT = testUuid('receipt');
const leader = new UserCaller<AppUser>({ uuid: LEADER, hasRole: () => false });

const setUp = async (ownerApp?: 'u7-dev') => {
  const logger = new MemoryLogger();
  const bus = new AwaitingBus();
  const app = new App(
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
            members: [{ personId: NURLAN, name: 'Нурлан', voice: false }],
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
    { bus, logger },
  );
  const { api } = app;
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
  /** Сверить вид задач от имени приложения. */
  const syncKind = async (input: InputOf<typeof SyncAppTasksUcDef>) =>
    expectOk(
      await api.dispatch(
        ProjectsModuleDef,
        SyncAppTasksUcDef.command(input),
        new SystemCaller<AppUser>({
          kind: 'job',
          module: CompanyModuleDef.name,
          name: SYNC.name,
        }),
        Trace.forJob(SYNC),
      ),
    );
  /** Сколько «Прими цель» открыто: пустая сверка закрывает все и считает. */
  const closeAll = async () =>
    (await syncKind({ kind: 'projects.acceptGoal', items: [] })).closed;
  /** Задачи компании, и закрытые: вид, ключ, исход и кого ждут. */
  const tasks = async () => {
    const found = expectOk(
      await api.dispatch(
        ProjectsModuleDef,
        ListTasksUcDef.command({ polisId: POLIS }),
        new GuestCaller<AppUser>(),
        Trace.fromRequest({ requestId: crypto.randomUUID() }),
      ),
    );
    return found.map(({ app: ours, state, people }) => ({
      kind: ours?.kind,
      key: ours?.key,
      state,
      people: people?.map(({ person }) => person.personId),
    }));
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
  return { app, bus, act, logger, sync, syncKind, closeAll, tasks };
};

describe('сверка задач о целях', () => {
  it('сданные цели — открытые задачи; повтор вторых не заводит', async () => {
    const { logger, sync, closeAll } = await setUp('u7-dev');
    expect(await sync()).toEqual({ processed: 4, failed: 0 });
    await sync();
    expect(logger.records.filter(({ level }) => level === 'warn')).toEqual([]);
    expect(await closeAll()).toBe(2);
  });

  it('цель приняли — следующая сверка закрывает задачу выполненной', async () => {
    const { act, sync, closeAll, tasks } = await setUp('u7-dev');
    await sync();
    await act(
      AcceptGoalUcDef.command({
        projectId: FORM,
        words: 'Проверил.',
        basis: 'own',
      }),
    );
    await sync();
    const states = (await tasks()).map(({ key, state }) => [key, state]);
    expect(Object.fromEntries(states)).toEqual({
      [FORM]: 'done',
      [PAYMENT]: 'open',
    });
    expect(await closeAll()).toBe(1);
  });

  it('стадии перенесли в цели — старые «Прими стадию» и «Доделай» отменены, новая одна', async () => {
    const { sync, syncKind, tasks } = await setUp('u7-dev');
    for (const kind of ['projects.acceptStage', 'projects.reworkStage']) {
      const item = {
        key: `${BAKERY}:1`,
        text: 'Стадия «Форма»',
        polisId: POLIS,
        personIds: [LEADER],
        refs: { projectId: BAKERY, stage: '1' },
        since: Date.now(),
      };
      expect(await syncKind({ kind, items: [item] })).toMatchObject({
        opened: 1,
      });
    }

    expect((await sync()).failed).toBe(0);

    const seen = (await tasks()).map(({ kind, key, state }) => [
      kind,
      key,
      state,
    ]);
    expect(seen).toHaveLength(4);
    expect(seen).toEqual(
      expect.arrayContaining([
        ['projects.acceptStage', `${BAKERY}:1`, 'cancelled'],
        ['projects.reworkStage', `${BAKERY}:1`, 'cancelled'],
        ['projects.acceptGoal', FORM, 'open'],
        ['projects.acceptGoal', PAYMENT, 'open'],
      ]),
    );
  });

  it('сменился тот, кто ведёт внешнюю, — задача уходит новому, прежний её не видит', async () => {
    const { act, sync, tasks } = await setUp('u7-dev');
    await sync();
    const whose = async () =>
      (await tasks())
        .filter(({ state }) => state === 'open')
        .map(({ people }) => people);
    expect(await whose()).toEqual([[LEADER], [LEADER]]);

    const reason = 'Дальше ведёт Нурлан.';
    await act(
      AssignManagerUcDef.command({
        projectId: BAKERY,
        managerId: NURLAN,
        reason,
      }),
    );
    await sync();

    expect(await whose()).toEqual([[NURLAN], [NURLAN]]);
  });

  const top = { app: 'u7-dev', polisId: POLIS, projectId: BAKERY };
  const nested = { ...top, projectId: FORM, goalId: BAKERY };
  it.each([
    testEnvelope(ProjectNoticeEvents.nestedAwaits, nested),
    testEnvelope(ProjectNoticeEvents.nestedBack, nested),
    testEnvelope(ProjectNoticeEvents.nestedClosed, {
      ...nested,
      outcome: 'completed',
    }),
    testEnvelope(ProjectNoticeEvents.closed, { ...top, outcome: 'completed' }),
    testEnvelope(ProjectNoticeEvents.acceptorChanged, top),
  ])('пришла весть $name — задачи сверены', async (envelope) => {
    const { app, bus, tasks } = await setUp('u7-dev');
    const stop = app.start();
    try {
      expect(await tasks()).toEqual([]);
      await bus.deliver(envelope);
      expect(await tasks()).toHaveLength(2);
    } finally {
      stop();
    }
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
