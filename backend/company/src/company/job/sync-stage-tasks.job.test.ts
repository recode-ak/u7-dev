import { beforeEach, describe, expect, it } from 'bun:test';
import { CompanyModuleDef, SyncStageTasksJobDef } from '@u7-dev/domain/company';
import { GetPolisUcDef, PolisModuleDef } from '@u7-dev/domain/polis/contract';
import {
  CloseAppTaskUcDef,
  GetProjectUcDef,
  ListAppTasksUcDef,
  ListProjectsUcDef,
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
import { CompanyRepoFake } from '../company.repo.fake';
import { SyncStageTasksJob } from './sync-stage-tasks.job';

// Сверка: что уходит в open-polis и когда не уходит ничего. Кого какая стадия
// ждёт — stage-tasks.test.ts.

type Project = OutputOf<typeof GetProjectUcDef>;
type Synced = InputOf<typeof SyncAppTasksUcDef>;

const ID = testUuid('u7-dev');
const NURBOLAT = testUuid('nurbolat');
const NURLAN = testUuid('nurlan');
const BAKERY = testUuid('bakery');
const GYM = testUuid('gym');
const OLD = testUuid('old');
const AT = Date.UTC(2026, 11, 26);

const project = (projectId: string, more: Partial<Project> = {}): Project => ({
  projectId,
  polis: { polisId: ID, name: 'u7-dev' },
  name: 'Сайт',
  result: 'Есть.',
  manager: { personId: NURLAN },
  managerLeft: false,
  state: 'open',
  dueMoves: 0,
  progress: {
    accepted: 0,
    total: 1,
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
  ...more,
});
const stage = { stage: 1, name: 'Макет', result: 'Есть.', check: 'Открыть.' };
const said = (text: string) => ({ text, at: AT });
const submitted: Project['stages'][number] = {
  ...stage,
  state: 'submitted',
  submission: {
    by: { personId: NURLAN },
    at: AT,
    ready: said('Готово.'),
    where: said('Тут.'),
  },
};
const returned: Project['stages'][number] = {
  ...stage,
  state: 'started',
  returned: {
    by: { personId: NURBOLAT },
    at: AT,
    times: 1,
    words: said('Нет фото.'),
    basis: 'own',
  },
};

let all: Project[];
let projects: StubFacade<typeof ProjectsModuleDef>;
let polis: StubFacade<typeof PolisModuleDef>;
let sent: Synced[];
let closed: InputOf<typeof CloseAppTaskUcDef>[];
let open: OutputOf<typeof ListAppTasksUcDef>;
let ctx: ReturnType<typeof testAppContext>;

beforeEach(() => {
  all = [
    project(BAKERY, { stages: [submitted] }),
    project(GYM, { stages: [returned] }),
    project(OLD, { state: 'completed', stages: [submitted] }),
  ];
  sent = [];
  closed = [];
  open = [];
  ctx = testAppContext();
  polis = new StubFacade(PolisModuleDef).answer(GetPolisUcDef, () =>
    ok({
      polisId: ID,
      name: 'u7-dev',
      since: AT,
      leader: { personId: NURBOLAT },
      members: [],
      kind: 'company',
      inside: [],
    }),
  );
  projects = new StubFacade(ProjectsModuleDef);
  projects.answer(ListProjectsUcDef, () =>
    ok(all.map(({ stages: _, dropped: __, ...listed }) => listed)),
  );
  projects.answer(GetProjectUcDef, ({ projectId }) => {
    const one = all.find((it) => it.projectId === projectId);
    return one ? ok(one) : CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'x' });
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
  kind = 'projects.acceptStage',
): (typeof open)[number] => ({
  taskId: testUuid(`${kind} ${projectId}`),
  polis: { polisId: ID, name: 'u7-dev' },
  text: 'Стадия',
  state: 'open',
  since: AT,
  people: [],
  vacant: false,
  app: {
    name: 'u7-dev',
    kind,
    key: `${projectId}:1`,
    refs: { projectId, stage: '1' },
    since: AT,
  },
});

const run = async (companyId: string | undefined = ID) =>
  expectOk(
    await new SyncStageTasksJob(
      {
        app: ctx.app,
        facades: new ModuleFacades([polis, projects]),
        companyRepo: new CompanyRepoFake(),
        companyId,
      },
      CompanyModuleDef,
    ).handle(Trace.forJob(SyncStageTasksJobDef)),
  );
const keys = () =>
  sent.map(({ kind, items }) => [kind, items.map(({ key }) => key)]);

describe('сверка задач о стадиях', () => {
  it('оба вида уходят списком по всем открытым проектам, закрытый не спрошен', async () => {
    expect(await run()).toEqual({ processed: 2, failed: 0 });
    expect(keys()).toEqual([
      ['projects.acceptStage', [`${BAKERY}:1`]],
      ['projects.reworkStage', [`${GYM}:1`]],
    ]);
    const asked = projects.received.filter(
      ({ def }) => def === GetProjectUcDef,
    );
    expect(asked).toHaveLength(2);
  });

  it('никто ничего не ждёт — уходят пустые списки: лишнее закроется', async () => {
    all = [project(BAKERY)];
    await run();
    expect(keys()).toEqual([
      ['projects.acceptStage', []],
      ['projects.reworkStage', []],
    ]);
  });

  it('один проект не прочитан — не уходит ничего', async () => {
    projects.answer(GetProjectUcDef, ({ projectId }) =>
      projectId === GYM
        ? CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'projects' })
        : ok(project(projectId, { stages: [submitted] })),
    );
    expect(await run()).toEqual({ processed: 0, failed: 2 });
    expect(sent).toEqual([]);
  });

  it('строку не взяли — предупреждение с ключом и кодом', async () => {
    projects.answer(SyncAppTasksUcDef, ({ items }) =>
      ok({
        opened: 0,
        closed: 0,
        refused: items.map(({ key }) => ({ key, code: 'ACCESS_DENIED' })),
      }),
    );
    expect(await run()).toEqual({ processed: 2, failed: 0 });
    const warned = ctx.logs.filter(({ level }) => level === 'warn');
    expect(warned.map(({ message }) => message)).toEqual([
      `open-polis не взял задачу projects.acceptStage ${BAKERY}:1: ACCESS_DENIED`,
      `open-polis не взял задачу projects.reworkStage ${GYM}:1: ACCESS_DENIED`,
    ]);
  });

  it('сверка одного вида сорвалась — другой сверен', async () => {
    projects.answer(SyncAppTasksUcDef, (input) => {
      if (input.kind === 'projects.acceptStage') {
        return CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'projects' });
      }
      sent.push(input);
      return ok({ opened: 1, closed: 0, refused: [] });
    });
    expect(await run()).toEqual({ processed: 1, failed: 1 });
    expect(keys()).toEqual([['projects.reworkStage', [`${GYM}:1`]]]);
  });

  it('сделанное закрывается выполненным до сверки, ждущее не тронуто', async () => {
    const accepted = { ...stage, state: 'accepted' as const };
    all = [
      project(BAKERY, { stages: [submitted] }),
      project(OLD, { state: 'completed', stages: [accepted] }),
    ];
    open = [task(BAKERY), task(OLD), task(BAKERY, 'projects.reworkStage')];
    expect(await run()).toEqual({ processed: 2, failed: 0 });
    expect(closed).toEqual([
      { kind: 'projects.acceptStage', key: `${OLD}:1`, outcome: 'done' },
      { kind: 'projects.reworkStage', key: `${BAKERY}:1`, outcome: 'done' },
    ]);
    const order = projects.received.map(({ def }) => def);
    expect(order.indexOf(CloseAppTaskUcDef)).toBeLessThan(
      order.indexOf(SyncAppTasksUcDef),
    );
  });

  it('проекта задачи больше нет — её отменит сверка', async () => {
    projects.answer(GetProjectUcDef, ({ projectId }) =>
      projectId === OLD
        ? ProjectErrors.NOT_FOUND.err({ projectId })
        : ok(project(projectId)),
    );
    open = [task(OLD)];
    expect(await run()).toEqual({ processed: 2, failed: 0 });
    expect(closed).toEqual([]);
    expect(sent).toHaveLength(2);
  });

  it('стадий у проекта больше нет — задачи о них отменит сверка', async () => {
    all = [project(BAKERY)];
    open = [task(BAKERY), task(BAKERY, 'projects.reworkStage')];
    expect(await run()).toEqual({ processed: 2, failed: 0 });
    expect(closed).toEqual([]);
    expect(keys()).toEqual([
      ['projects.acceptStage', []],
      ['projects.reworkStage', []],
    ]);
  });

  it('сделанное не закрылось — вид не сверяем: записал бы отменённым', async () => {
    projects.answer(CloseAppTaskUcDef, () =>
      CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'projects' }),
    );
    all = [project(BAKERY, { stages: [returned] })];
    open = [task(BAKERY)];
    expect(await run()).toEqual({ processed: 1, failed: 1 });
    expect(keys()).toEqual([['projects.reworkStage', [`${BAKERY}:1`]]]);
  });
});
