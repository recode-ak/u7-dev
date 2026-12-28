import { beforeEach, describe, expect, it } from 'bun:test';
import { CompanyModuleDef, SyncGoalTasksJobDef } from '@u7-dev/domain/company';
import {
  CloseAppTaskUcDef,
  GetProjectUcDef,
  ListAppTasksUcDef,
  ListAwaitingGoalsUcDef,
  ProjectErrors,
  ProjectsModuleDef,
  SyncAppTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { CoreErrors, type InputOf, type OutputOf, ok } from 'dmg-core';
import { ModuleFacades, Trace } from 'dmg-core/app';
import {
  expectOk,
  StubFacade,
  testAppContext,
  testUuid,
} from 'dmg-core/testing';
import { createCompanyModule } from '../../company.module';
import { CompanyRepoFake } from '../company.repo.fake';
import { SyncGoalTasksJob } from './sync-goal-tasks.job';

// Сверка: что уходит в open-polis и когда не уходит ничего. Кого какая цель
// ждёт — goal-tasks.test.ts.

type Goal = OutputOf<typeof ListAwaitingGoalsUcDef>[number];
type Project = OutputOf<typeof GetProjectUcDef>;
type Synced = InputOf<typeof SyncAppTasksUcDef>;

const ID = testUuid('u7-dev');
const NURBOLAT = { personId: testUuid('nurbolat') };
const NURLAN = { personId: testUuid('nurlan') };
const BAKERY = testUuid('bakery');
const FORM = testUuid('form');
const CHECK = testUuid('check');
const OLD = testUuid('old');
const AT = Date.UTC(2026, 11, 26);
const said = (text: string) => ({ text, at: AT });

const goal = (projectId: string, more: Partial<Goal> = {}): Goal => ({
  projectId,
  goalId: BAKERY,
  name: 'Форма',
  result: 'Есть.',
  manager: NURLAN,
  managerLeft: false,
  state: 'open',
  step: 'started',
  dueMoves: 0,
  since: AT,
  within: [{ projectId: BAKERY, name: 'Сайт' }],
  acceptors: [NURBOLAT],
  ...more,
});
const submitted = (projectId: string) =>
  goal(projectId, {
    step: 'submitted',
    submission: {
      by: NURLAN,
      at: AT,
      ready: said('Готово.'),
      where: said('Тут.'),
    },
  });
const returned = (projectId: string) =>
  goal(projectId, {
    returned: { by: NURBOLAT, at: AT, times: 1, words: said('Нет фото.') },
  });
/** Цель, как её отдаёт `getProject`. */
const read = (nested: Goal | undefined): Project => ({
  projectId: nested?.projectId ?? BAKERY,
  polis: { polisId: ID, name: 'u7-dev' },
  name: 'Форма',
  result: 'Есть.',
  manager: NURLAN,
  managerLeft: false,
  state: nested?.state ?? 'open',
  dueMoves: 0,
  progress: {
    accepted: 0,
    total: 0,
    submitted: 0,
    started: 0,
    addedAfterStart: 0,
    removed: 0,
    split: 0,
    dueMoves: 0,
  },
  since: AT,
  stages: [],
  dropped: [],
  nested,
});

/** Что ждёт хода и что его уже не ждёт. */
let awaiting: Goal[];
let others: Goal[];
let projects: StubFacade<typeof ProjectsModuleDef>;
let sent: Synced[];
let closed: InputOf<typeof CloseAppTaskUcDef>[];
let open: OutputOf<typeof ListAppTasksUcDef>;
let ctx: ReturnType<typeof testAppContext>;

beforeEach(() => {
  awaiting = [submitted(FORM), returned(CHECK)];
  others = [];
  sent = [];
  closed = [];
  open = [];
  ctx = testAppContext();
  projects = new StubFacade(ProjectsModuleDef);
  projects.answer(ListAwaitingGoalsUcDef, () => ok(awaiting));
  projects.answer(GetProjectUcDef, ({ projectId }) => {
    const one = others.find((it) => it.projectId === projectId);
    return one ? ok(read(one)) : ProjectErrors.NOT_FOUND.err({ projectId });
  });
  projects.answer(ListAppTasksUcDef, ({ app, kind }) =>
    ok(open.filter((it) => it.app?.name === app && it.app.kind === kind)),
  );
  projects.answer(CloseAppTaskUcDef, (input) => {
    closed.push(input);
    return ok({ closed: true });
  });
  projects.answer(SyncAppTasksUcDef, (input) => {
    sent.push(input);
    return ok({ opened: 0, closed: 0, refused: [] });
  });
});

const task = (
  projectId: string,
  kind = 'projects.acceptGoal',
): (typeof open)[number] => ({
  taskId: testUuid(`${kind} ${projectId}`),
  polis: { polisId: ID, name: 'u7-dev' },
  text: 'Цель',
  state: 'open',
  since: AT,
  people: [],
  vacant: false,
  app: {
    name: 'u7-dev',
    kind,
    key: projectId,
    refs: { projectId },
    since: AT,
  },
});

const deps = () => ({
  app: ctx.app,
  facades: new ModuleFacades([projects]),
  companyRepo: new CompanyRepoFake(),
  companyId: ID,
});
const run = async () =>
  expectOk(
    await new SyncGoalTasksJob(deps(), CompanyModuleDef).handle(
      Trace.forJob(SyncGoalTasksJobDef),
    ),
  );
/** Что ушло о целях; ушедшие виды — отдельным тестом. */
const keys = () =>
  sent
    .filter(({ kind }) => kind.endsWith('Goal'))
    .map(({ kind, items }) => [kind, items.map(({ key }) => key)]);

describe('сверка задач о целях', () => {
  it('идёт при старте и раз в час: о смене решающего open-polis не сообщает', () => {
    expect(SyncGoalTasksJobDef.schedule).toEqual({
      kind: 'interval',
      intervalMs: 60 * 60 * 1000,
      runAtStart: true,
    });
  });

  it('задачи о стадиях — пустым списком: open-polis отменит оставшиеся', async () => {
    await run();
    expect(sent.filter(({ kind }) => kind.endsWith('Stage'))).toEqual([
      { kind: 'projects.acceptStage', items: [] },
      { kind: 'projects.reworkStage', items: [] },
    ]);
  });

  it('виды стадий сорвались — цели сверены, а срыв посчитан', async () => {
    projects.answer(SyncAppTasksUcDef, (input) => {
      if (input.kind.endsWith('Stage')) {
        return CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'projects' });
      }
      sent.push(input);
      return ok({ opened: 1, closed: 0, refused: [] });
    });
    expect(await run()).toEqual({ processed: 2, failed: 2 });
    expect(keys()).toEqual([
      ['projects.acceptGoal', [FORM]],
      ['projects.reworkGoal', [CHECK]],
    ]);
  });

  it('два прогона разом — второй читает цели, когда первый всё записал', async () => {
    const module = createCompanyModule(deps());
    const go = () =>
      module.runJob(SyncGoalTasksJobDef, Trace.forJob(SyncGoalTasksJobDef));
    const [first, second] = await Promise.all([go(), go()]);
    expectOk(first);
    expectOk(second);
    const order = projects.received.map(({ def }) => def);
    const reads = order.flatMap((def, at) =>
      def === ListAwaitingGoalsUcDef ? [at] : [],
    );
    const half = order.length / 2;
    expect(reads).toEqual([0, half]);
    expect(order.slice(0, half)).toEqual(order.slice(half));
    expect(order[half - 1]).toBe(SyncAppTasksUcDef);
  });

  it('оба вида уходят списком, цели прочитаны одним запросом', async () => {
    expect(await run()).toEqual({ processed: 4, failed: 0 });
    expect(keys()).toEqual([
      ['projects.acceptGoal', [FORM]],
      ['projects.reworkGoal', [CHECK]],
    ]);
    const asked = projects.received.map(({ def }) => def);
    expect(asked.filter((def) => def === ListAwaitingGoalsUcDef)).toHaveLength(
      1,
    );
    expect(asked).not.toContain(GetProjectUcDef);
  });

  it('никто ничего не ждёт — уходят пустые списки: лишнее закроется', async () => {
    awaiting = [];
    await run();
    expect(keys()).toEqual([
      ['projects.acceptGoal', []],
      ['projects.reworkGoal', []],
    ]);
  });

  it('цели не прочитаны — задачи о них не тронуты', async () => {
    projects.answer(ListAwaitingGoalsUcDef, () =>
      CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'projects' }),
    );
    expect(await run()).toEqual({ processed: 2, failed: 2 });
    expect(keys()).toEqual([]);
  });

  it('строку не взяли — предупреждение с ключом и кодом', async () => {
    projects.answer(SyncAppTasksUcDef, ({ items }) =>
      ok({
        opened: 0,
        closed: 0,
        refused: items.map(({ key }) => ({ key, code: 'ACCESS_DENIED' })),
      }),
    );
    expect(await run()).toEqual({ processed: 4, failed: 0 });
    const warned = ctx.logs.filter(({ level }) => level === 'warn');
    expect(warned.map(({ message }) => message)).toEqual([
      `open-polis не взял задачу projects.acceptGoal ${FORM}: ACCESS_DENIED`,
      `open-polis не взял задачу projects.reworkGoal ${CHECK}: ACCESS_DENIED`,
    ]);
  });

  it('сверка одного вида сорвалась — другой сверен', async () => {
    projects.answer(SyncAppTasksUcDef, (input) => {
      if (input.kind === 'projects.acceptGoal') {
        return CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'projects' });
      }
      sent.push(input);
      return ok({ opened: 1, closed: 0, refused: [] });
    });
    expect(await run()).toEqual({ processed: 3, failed: 1 });
    expect(keys()).toEqual([['projects.reworkGoal', [CHECK]]]);
  });

  it('сделанное закрывается выполненным до сверки, ждущее не тронуто', async () => {
    others = [goal(OLD, { state: 'completed', step: 'accepted' })];
    open = [task(FORM), task(OLD), task(FORM, 'projects.reworkGoal')];
    expect(await run()).toEqual({ processed: 4, failed: 0 });
    expect(closed).toEqual([
      { kind: 'projects.acceptGoal', key: OLD, outcome: 'done' },
      { kind: 'projects.reworkGoal', key: FORM, outcome: 'done' },
    ]);
    const order = projects.received.map(({ def }) => def);
    expect(order.indexOf(CloseAppTaskUcDef)).toBeLessThan(
      order.indexOf(SyncAppTasksUcDef),
    );
  });

  it('цель остановили, закрыло приложение или её больше нет — задачу отменит сверка', async () => {
    others = [
      goal(OLD, { state: 'stopped', step: 'submitted' }),
      goal(FORM, { state: 'completed', step: 'done' }),
    ];
    awaiting = [];
    open = [task(OLD), task(FORM), task(testUuid('gone'))];
    expect(await run()).toEqual({ processed: 4, failed: 0 });
    expect(closed).toEqual([]);
    expect(keys()).toEqual([
      ['projects.acceptGoal', []],
      ['projects.reworkGoal', []],
    ]);
  });

  it('цель задачи не прочитать — вид не сверяем: записал бы отменённым', async () => {
    projects.answer(GetProjectUcDef, () =>
      CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'projects' }),
    );
    open = [task(OLD)];
    expect(await run()).toEqual({ processed: 3, failed: 1 });
    expect(keys()).toEqual([['projects.reworkGoal', [CHECK]]]);
  });

  it('сделанное не закрылось — вид не сверяем: записал бы отменённым', async () => {
    projects.answer(CloseAppTaskUcDef, () =>
      CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'projects' }),
    );
    awaiting = [returned(FORM)];
    open = [task(FORM)];
    expect(await run()).toEqual({ processed: 3, failed: 1 });
    expect(keys()).toEqual([['projects.reworkGoal', [FORM]]]);
  });
});
