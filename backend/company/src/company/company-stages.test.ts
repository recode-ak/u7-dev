import { beforeEach, describe, expect, it } from 'bun:test';
import { CompanyModuleDef } from '@u7-dev/domain/company';
import { GetPolisUcDef, PolisModuleDef } from '@u7-dev/domain/polis/contract';
import {
  AcceptStageUcDef,
  GetProjectUcDef,
  ProjectErrors,
  ProjectsModuleDef,
  ReturnStageUcDef,
} from '@u7-dev/domain/projects/contract';
import { CoreErrors, type OutputOf, ok, UserCaller } from 'dmg-core';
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
import { AcceptStageUc } from './uc/accept-stage.uc';
import { GetProjectRightsUc } from './uc/get-project-rights.uc';
import { ReturnStageUc } from './uc/return-stage.uc';

// Кому можно решать о стадии и что уходит в open-polis.

const ID = testUuid('u7-dev');
const NURBOLAT = testUuid('nurbolat');
const NURLAN = testUuid('nurlan');
const PROJECT = testUuid('bakery');
const OPEN: OutputOf<typeof GetProjectUcDef> = {
  projectId: PROJECT,
  polis: { polisId: ID, name: 'u7-dev' },
  name: 'Сайт пекарни',
  result: 'Заказы приходят с сайта.',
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
const STAGE = { projectId: PROJECT, stage: 2, words: 'Проверил.' };

let polis: StubFacade<typeof PolisModuleDef>;
let projects: StubFacade<typeof ProjectsModuleDef>;
let sent: unknown[];
let deps: CompanyDeps;

const accept = (who: string) =>
  new AcceptStageUc(deps, CompanyModuleDef).handle(
    { companyId: ID, ...STAGE, basis: 'own' },
    as(who),
    trace,
  );
const giveBack = (who: string) =>
  new ReturnStageUc(deps, CompanyModuleDef).handle(
    { companyId: ID, ...STAGE },
    as(who),
    trace,
  );
const canAccept = async (who: string) =>
  expectOk(
    await new GetProjectRightsUc(deps, CompanyModuleDef).handle(
      { companyId: ID, projectId: PROJECT },
      as(who),
      trace,
    ),
  ).canAccept;
const project = (now: object) =>
  projects.answer(GetProjectUcDef, () => ok({ ...OPEN, ...now }));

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
  projects.answer(AcceptStageUcDef, (input) => {
    sent.push(input);
    return ok({});
  });
  projects.answer(ReturnStageUcDef, (input) => {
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

describe('решение о стадии', () => {
  it('координатор принимает: номер, слова и кто проверил уходят', async () => {
    expectOk(await accept(NURBOLAT));
    expect(sent).toEqual([{ ...STAGE, basis: 'own' }]);
  });

  it('координатор возвращает: уходит, что доделать', async () => {
    expectOk(await giveBack(NURBOLAT));
    expect(sent).toEqual([STAGE]);
  });

  it('ведёт проект, но не координатор — отказ, ничего не ушло', async () => {
    expectErr(await accept(NURLAN), 'ACCESS_DENIED');
    expectErr(await giveBack(NURLAN), 'ACCESS_DENIED');
    expect(sent).toEqual([]);
  });

  it('проект другой компании — такого у нас нет', async () => {
    project({ polis: { polisId: testUuid('чужая'), name: 'Чужая' } });
    expectErr(await accept(NURBOLAT), 'PROJECT_NOT_FOUND');
    expectErr(await giveBack(NURBOLAT), 'PROJECT_NOT_FOUND');
    expect(sent).toEqual([]);
  });

  it('open-polis молчит до записи — точно не записано', async () => {
    polis.answer(GetPolisUcDef, () =>
      CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'polis' }),
    );
    expectErr(await accept(NURBOLAT), 'COMPANY_NOT_SENT');
    expectErr(await giveBack(NURBOLAT), 'COMPANY_NOT_SENT');
    expect(sent).toEqual([]);
  });

  it('на запись ответил непонятно — исход неизвестен', async () => {
    projects.answer(AcceptStageUcDef, () => CoreErrors.SERVER_INTERNAL.err());
    projects.answer(ReturnStageUcDef, () => CoreErrors.SERVER_INTERNAL.err());
    expectErr(await accept(NURBOLAT), 'SERVICE_UNAVAILABLE');
    expectErr(await giveBack(NURBOLAT), 'SERVICE_UNAVAILABLE');
  });

  it('проект закрыли — отказ open-polis доходит как есть', async () => {
    const closed = () => ProjectErrors.CLOSED.err({ state: 'completed' });
    projects.answer(AcceptStageUcDef, closed);
    projects.answer(ReturnStageUcDef, closed);
    expectErr(await accept(NURBOLAT), 'PROJECT_CLOSED');
    expectErr(await giveBack(NURBOLAT), 'PROJECT_CLOSED');
  });
});

describe('canAccept', () => {
  it('координатору — да, ведущему — нет', async () => {
    expect(await canAccept(NURBOLAT)).toBe(true);
    expect(await canAccept(NURLAN)).toBe(false);
  });

  it('назван принимающий — только ему, и решение тоже', async () => {
    project({ acceptor: { personId: NURLAN } });
    expect(await canAccept(NURLAN)).toBe(true);
    expect(await canAccept(NURBOLAT)).toBe(false);
    expectErr(await accept(NURBOLAT), 'ACCESS_DENIED');
    expectErr(await giveBack(NURBOLAT), 'ACCESS_DENIED');
    expect(sent).toEqual([]);
    expectOk(await accept(NURLAN));
    expectOk(await giveBack(NURLAN));
    expect(sent).toHaveLength(2);
  });

  it('у проекта своя команда — решает она, координатор нет', async () => {
    project({ ownPolisId: testUuid('bakery-team') });
    expect(await canAccept(NURBOLAT)).toBe(false);
    expectErr(await accept(NURBOLAT), 'ACCESS_DENIED');
    expect(sent).toEqual([]);
  });

  it('проект закрыт — никому', async () => {
    project({ state: 'completed' });
    expect(await canAccept(NURBOLAT)).toBe(false);
  });
});
