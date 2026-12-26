import { beforeEach, describe, expect, it } from 'bun:test';
import { CompanyModuleDef } from '@u7-dev/domain/company';
import { GetPolisUcDef, PolisModuleDef } from '@u7-dev/domain/polis/contract';
import {
  ChangeProjectUcDef,
  CreateProjectUcDef,
  GetProjectUcDef,
  ProjectErrors,
  ProjectsModuleDef,
} from '@u7-dev/domain/projects/contract';
import {
  CoreErrors,
  GuestCaller,
  type OutputOf,
  ok,
  UserCaller,
} from 'dmg-core';
import { ModuleFacades, Trace } from 'dmg-core/app';
import {
  expectErr,
  expectOk,
  StubFacade,
  testAppContext,
  testUuid,
} from 'dmg-core/testing';
import type { CompanyDeps } from '../company.module';
import { CompanyRepoFake } from './company.repo.fake';
import { EditProjectUc } from './uc/edit-project.uc';
import { GetProjectRightsUc } from './uc/get-project-rights.uc';
import { StartProjectUc } from './uc/start-project.uc';

// Кому можно заводить проекты и что уходит в open-polis.

const ID = testUuid('u7-dev');
const NURBOLAT = testUuid('nurbolat');
const NURLAN = testUuid('nurlan');
const PROJECT = testUuid('bakery');
const SITE = { name: 'Сайт пекарни', result: 'Заказы приходят с сайта.' };
const OPEN: OutputOf<typeof GetProjectUcDef> = {
  projectId: PROJECT,
  polis: { polisId: ID, name: 'u7-dev' },
  ...SITE,
  manager: { personId: NURLAN },
  managerLeft: false,
  state: 'open',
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
  since: Date.UTC(2026, 11, 24),
  stages: [],
  dropped: [],
};
const trace = Trace.fromRequest({ requestId: 'r-1' });
const as = (uuid: string) => new UserCaller({ uuid });

let polis: StubFacade<typeof PolisModuleDef>;
let projects: StubFacade<typeof ProjectsModuleDef>;
let sent: unknown[];
let deps: CompanyDeps;

const start = (who: string, project: object = SITE) =>
  new StartProjectUc(deps, CompanyModuleDef).handle(
    { companyId: ID, ...SITE, ...project },
    as(who),
    trace,
  );
const edit = (who: string, change: object = { name: 'Сайт' }) =>
  new EditProjectUc(deps, CompanyModuleDef).handle(
    { companyId: ID, projectId: PROJECT, reason: 'Передумали.', ...change },
    as(who),
    trace,
  );
const canEdit = async (who?: string) =>
  expectOk(
    await new GetProjectRightsUc(deps, CompanyModuleDef).handle(
      { companyId: ID, projectId: PROJECT },
      who === undefined ? new GuestCaller() : as(who),
      trace,
    ),
  ).canEdit;
const project = (now: object) =>
  projects.answer(GetProjectUcDef, () => ok({ ...OPEN, ...now }));
const rights = async (who?: string) =>
  expectOk(
    await new GetProjectRightsUc(deps, CompanyModuleDef).handle(
      { companyId: ID },
      who === undefined ? new GuestCaller() : as(who),
      trace,
    ),
  );
const canStart = async (who?: string) => (await rights(who)).canStart;

beforeEach(() => {
  sent = [];
  polis = new StubFacade(PolisModuleDef);
  polis.answer(GetPolisUcDef, () =>
    ok({
      polisId: ID,
      name: 'u7-dev',
      since: Date.UTC(2026, 11, 24),
      leader: { personId: NURBOLAT },
      members: [{ person: { personId: NURLAN }, since: 0, voice: false }],
      kind: 'company',
      inside: [],
    }),
  );
  projects = new StubFacade(ProjectsModuleDef);
  projects.answer(CreateProjectUcDef, (input) => {
    sent.push(input);
    return ok({ projectId: PROJECT });
  });
  projects.answer(ChangeProjectUcDef, (input) => {
    sent.push(input);
    return ok({});
  });
  project({});
  deps = {
    app: testAppContext().app,
    facades: new ModuleFacades([polis, projects]),
    companyRepo: new CompanyRepoFake(),
  };
});

describe('startProject', () => {
  it('координатор заводит и сам ведёт', async () => {
    const project = { ...SITE, customer: 'Пекарня', due: '2027-06-01' };

    expect(expectOk(await start(NURBOLAT, project))).toEqual({
      projectId: PROJECT,
    });
    expect(sent).toEqual([{ ...project, polisId: ID, managerId: NURBOLAT }]);
  });

  it('не координатор — отказ, open-polis о проекте не спрошен', async () => {
    expectErr(await start(NURLAN), 'ACCESS_DENIED');
    expect(sent).toEqual([]);
  });

  it('имя занято — отказ open-polis доходит как есть', async () => {
    projects.answer(CreateProjectUcDef, () =>
      ProjectErrors.NAME_TAKEN.err({ name: SITE.name }),
    );
    expectErr(await start(NURBOLAT), 'PROJECT_NAME_TAKEN');
  });

  it('open-polis не ответил на запись — так и сказано, не «готово»', async () => {
    projects.answer(CreateProjectUcDef, () =>
      CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'polis' }),
    );
    expectErr(await start(NURBOLAT), 'SERVICE_UNAVAILABLE');
  });

  it.each([
    ['имя', { name: 'я'.repeat(61) }],
    ['результат', { result: 'я'.repeat(1001) }],
  ])('длиннее предела — %s не уходит', async (_what, project) => {
    expectErr(await start(NURBOLAT, project), 'INPUT_VALIDATION');
    expect(sent).toEqual([]);
  });
});

describe('open-polis подвёл', () => {
  const silent = () => CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'polis' });

  it('молчит до записи — точно не записано', async () => {
    polis.answer(GetPolisUcDef, silent);
    expectErr(await start(NURBOLAT), 'COMPANY_PROJECT_NOT_SENT');
    expectErr(await edit(NURBOLAT), 'COMPANY_PROJECT_NOT_SENT');
    expect(sent).toEqual([]);
  });

  it('проект не прочитать — правка не ушла', async () => {
    projects.answer(GetProjectUcDef, silent);
    expectErr(await edit(NURBOLAT), 'COMPANY_PROJECT_NOT_SENT');
    expect(sent).toEqual([]);
  });

  it('на запись ответил непонятно — исход неизвестен', async () => {
    projects.answer(CreateProjectUcDef, () => CoreErrors.SERVER_INTERNAL.err());
    projects.answer(ChangeProjectUcDef, () => CoreErrors.SERVER_INTERNAL.err());
    expectErr(await start(NURBOLAT), 'SERVICE_UNAVAILABLE');
    expectErr(await edit(NURBOLAT), 'SERVICE_UNAVAILABLE');
  });
});

describe('editProject', () => {
  it.each([
    ['координатор', NURBOLAT],
    ['тот, кто ведёт', NURLAN],
  ])('%s меняет: уходит только названное', async (_who, uuid) => {
    expectOk(await edit(uuid, { due: null }));
    expect(sent).toEqual([
      { projectId: PROJECT, due: null, reason: 'Передумали.' },
    ]);
  });

  it.each([
    ['посторонний', testUuid('saule'), {}],
    ['ведущий, который вышел', NURLAN, { managerLeft: true }],
    ['ведущий другого проекта', NURLAN, { manager: { personId: NURBOLAT } }],
  ])('%s — отказ, правка не ушла', async (_who, uuid, now) => {
    project(now);
    expectErr(await edit(uuid), 'ACCESS_DENIED');
    expect(sent).toEqual([]);
  });

  it('проект другой компании — такого у нас нет', async () => {
    project({ polis: { polisId: testUuid('чужая'), name: 'Чужая' } });
    expectErr(await edit(NURBOLAT), 'PROJECT_NOT_FOUND');
    expect(sent).toEqual([]);
  });

  it('предел — только у того, что меняют: старое длиннее не мешает', async () => {
    project({ name: 'я'.repeat(90) });
    expectOk(await edit(NURBOLAT, { customer: 'Пекарня' }));
    expectErr(
      await edit(NURBOLAT, { name: 'я'.repeat(61) }),
      'INPUT_VALIDATION',
    );
  });

  it('отказ open-polis доходит как есть', async () => {
    projects.answer(ChangeProjectUcDef, () =>
      ProjectErrors.NOTHING_CHANGED.err(),
    );
    expectErr(await edit(NURBOLAT), 'PROJECT_NOTHING_CHANGED');
  });
});

describe('getProjectRights', () => {
  it('менять — координатор и тот, кто ведёт; закрытый и чужой — никто', async () => {
    expect(await canEdit(NURBOLAT)).toBe(true);
    expect(await canEdit(NURLAN)).toBe(true);
    expect(await canEdit(testUuid('saule'))).toBe(false);
    expect(await canEdit()).toBe(false);
    project({ managerLeft: true });
    expect(await canEdit(NURLAN)).toBe(false);
    project({ state: 'completed' });
    expect(await canEdit(NURBOLAT)).toBe(false);
    project({ polis: { polisId: testUuid('чужая'), name: 'Чужая' } });
    expect(await canEdit(NURBOLAT)).toBe(false);
  });

  it('заводить может только координатор; гость — нет', async () => {
    expect(await canStart(NURBOLAT)).toBe(true);
    expect(await canStart(NURLAN)).toBe(false);
    expect(await canStart()).toBe(false);
  });

  it.each([
    ['руководитель', NURBOLAT, true],
    ['член компании', NURLAN, true],
    ['посторонний', testUuid('saule'), false],
    ['гость', undefined, false],
  ])('сотрудник ли: %s', async (_who, uuid, isMember) => {
    expect((await rights(uuid)).isMember).toBe(isMember);
  });

  it('open-polis молчит — ни да, ни нет, но и не отказ', async () => {
    polis.answer(GetPolisUcDef, () =>
      CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'polis' }),
    );
    expect(await rights(NURBOLAT)).toEqual({});
    expect(await canEdit(NURBOLAT)).toBeUndefined();
  });
});
