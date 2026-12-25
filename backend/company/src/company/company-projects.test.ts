import { beforeEach, describe, expect, it } from 'bun:test';
import { CompanyModuleDef } from '@u7-dev/domain/company';
import { GetPolisUcDef, PolisModuleDef } from '@u7-dev/domain/polis/contract';
import {
  CreateProjectUcDef,
  ProjectErrors,
  ProjectsModuleDef,
} from '@u7-dev/domain/projects/contract';
import { CoreErrors, GuestCaller, ok, UserCaller } from 'dmg-core';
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
import { GetProjectRightsUc } from './uc/get-project-rights.uc';
import { StartProjectUc } from './uc/start-project.uc';

// Кому можно заводить проекты и что уходит в open-polis.

const ID = testUuid('u7-dev');
const NURBOLAT = testUuid('nurbolat');
const NURLAN = testUuid('nurlan');
const PROJECT = testUuid('bakery');
const SITE = { name: 'Сайт пекарни', result: 'Заказы приходят с сайта.' };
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
const canStart = async (who?: string) =>
  expectOk(
    await new GetProjectRightsUc(deps, CompanyModuleDef).handle(
      { companyId: ID },
      who === undefined ? new GuestCaller() : as(who),
      trace,
    ),
  ).canStart;

beforeEach(() => {
  sent = [];
  polis = new StubFacade(PolisModuleDef);
  polis.answer(GetPolisUcDef, () =>
    ok({
      polisId: ID,
      name: 'u7-dev',
      since: Date.UTC(2026, 11, 24),
      leader: { personId: NURBOLAT },
      members: [],
    }),
  );
  projects = new StubFacade(ProjectsModuleDef);
  projects.answer(CreateProjectUcDef, (input) => {
    sent.push(input);
    return ok({ projectId: PROJECT });
  });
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

describe('getProjectRights', () => {
  it('заводить может только координатор; гость — нет', async () => {
    expect(await canStart(NURBOLAT)).toBe(true);
    expect(await canStart(NURLAN)).toBe(false);
    expect(await canStart()).toBe(false);
  });

  it('open-polis молчит — нельзя, но и не отказ', async () => {
    polis.answer(GetPolisUcDef, () =>
      CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'polis' }),
    );
    expect(await canStart(NURBOLAT)).toBe(false);
  });
});
