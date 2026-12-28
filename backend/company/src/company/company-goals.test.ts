import { beforeEach, describe, expect, it } from 'bun:test';
import { CompanyModuleDef } from '@u7-dev/domain/company';
import { GetPolisUcDef, PolisModuleDef } from '@u7-dev/domain/polis/contract';
import {
  AcceptGoalUcDef,
  GetProjectUcDef,
  ProjectErrors,
  ProjectsModuleDef,
  ReturnGoalUcDef,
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
import { AcceptGoalUc } from './uc/accept-goal.uc';
import { GetProjectRightsUc } from './uc/get-project-rights.uc';
import { ReturnGoalUc } from './uc/return-goal.uc';

// Кому можно решать о цели внутри проекта и что уходит в open-polis.

type Project = OutputOf<typeof GetProjectUcDef>;

const ID = testUuid('u7-dev');
const NURBOLAT = testUuid('nurbolat');
const NURLAN = testUuid('nurlan');
const BAKERY = testUuid('bakery');
const FORM = testUuid('form');
const AT = Date.UTC(2026, 11, 24);
const SHARED = {
  projectId: FORM,
  name: 'Форма заказа',
  result: 'Заказы приходят с сайта.',
  manager: { personId: NURLAN },
  managerLeft: false,
  state: 'open' as const,
  dueMoves: 0,
  since: AT,
};
const NESTED: NonNullable<Project['nested']> = {
  ...SHARED,
  goalId: BAKERY,
  step: 'submitted',
  within: [{ projectId: BAKERY, name: 'Сайт пекарни' }],
  acceptors: [{ personId: NURBOLAT }],
};
const OPEN: Project = {
  ...SHARED,
  polis: { polisId: ID, name: 'u7-dev' },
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
  stages: [],
  dropped: [],
  nested: NESTED,
};
const trace = Trace.fromRequest({ requestId: 'r-1' });
const as = (uuid: string) => new UserCaller({ uuid });
const GOAL = { projectId: FORM, words: 'Проверил.' };

let polis: StubFacade<typeof PolisModuleDef>;
let projects: StubFacade<typeof ProjectsModuleDef>;
let sent: unknown[];
let deps: CompanyDeps;

const accept = (who: string) =>
  new AcceptGoalUc(deps, CompanyModuleDef).handle(
    { companyId: ID, ...GOAL, basis: 'own' },
    as(who),
    trace,
  );
const giveBack = (who: string) =>
  new ReturnGoalUc(deps, CompanyModuleDef).handle(
    { companyId: ID, ...GOAL },
    as(who),
    trace,
  );
const canAccept = async (who: string) =>
  expectOk(
    await new GetProjectRightsUc(deps, CompanyModuleDef).handle(
      { companyId: ID, projectId: FORM },
      as(who),
      trace,
    ),
  ).canAccept;
const project = (now: Partial<Project>) =>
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
  projects.answer(AcceptGoalUcDef, (input) => {
    sent.push(input);
    return ok({});
  });
  projects.answer(ReturnGoalUcDef, (input) => {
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

describe('решение о цели', () => {
  it('принимающий по open-polis принимает: слова и кто проверил уходят', async () => {
    expectOk(await accept(NURBOLAT));
    expect(sent).toEqual([{ ...GOAL, basis: 'own' }]);
  });

  it('он же возвращает: уходит, что доделать', async () => {
    expectOk(await giveBack(NURBOLAT));
    expect(sent).toEqual([GOAL]);
  });

  it('среди принимающих его нет — отказ, ничего не ушло, хоть он и координатор', async () => {
    project({ nested: { ...NESTED, acceptors: [{ personId: NURLAN }] } });
    expectErr(await accept(NURBOLAT), 'ACCESS_DENIED');
    expectErr(await giveBack(NURBOLAT), 'ACCESS_DENIED');
    expect(sent).toEqual([]);
    expectOk(await accept(NURLAN));
  });

  it('принимающий ушёл, решать некому — отказ', async () => {
    project({ nested: { ...NESTED, acceptors: [] } });
    expectErr(await accept(NURBOLAT), 'ACCESS_DENIED');
    expect(sent).toEqual([]);
  });

  it('цель другой компании — такой у нас нет', async () => {
    project({ polis: { polisId: testUuid('чужая'), name: 'Чужая' } });
    expectErr(await accept(NURBOLAT), 'PROJECT_NOT_FOUND');
    expectErr(await giveBack(NURBOLAT), 'PROJECT_NOT_FOUND');
    expect(sent).toEqual([]);
  });

  it('это сам проект, а не цель в нём — отказ', async () => {
    project({ nested: undefined });
    expectErr(await accept(NURBOLAT), 'PROJECT_NOT_NESTED');
    expect(sent).toEqual([]);
  });

  it('open-polis молчит до записи — точно не записано', async () => {
    projects.answer(GetProjectUcDef, () =>
      CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'projects' }),
    );
    expectErr(await accept(NURBOLAT), 'COMPANY_NOT_SENT');
    expectErr(await giveBack(NURBOLAT), 'COMPANY_NOT_SENT');
    expect(sent).toEqual([]);
  });

  it('на запись ответил непонятно — исход неизвестен', async () => {
    projects.answer(AcceptGoalUcDef, () => CoreErrors.SERVER_INTERNAL.err());
    projects.answer(ReturnGoalUcDef, () => CoreErrors.SERVER_INTERNAL.err());
    expectErr(await accept(NURBOLAT), 'SERVICE_UNAVAILABLE');
    expectErr(await giveBack(NURBOLAT), 'SERVICE_UNAVAILABLE');
  });

  it('цель закрыли — отказ open-polis доходит как есть', async () => {
    const closed = () => ProjectErrors.CLOSED.err({ state: 'completed' });
    projects.answer(AcceptGoalUcDef, closed);
    projects.answer(ReturnGoalUcDef, closed);
    expectErr(await accept(NURBOLAT), 'PROJECT_CLOSED');
    expectErr(await giveBack(NURBOLAT), 'PROJECT_CLOSED');
  });
});

describe('canAccept', () => {
  it('только тому, кого назвал open-polis', async () => {
    expect(await canAccept(NURBOLAT)).toBe(true);
    expect(await canAccept(NURLAN)).toBe(false);
  });

  it('цель закрыта, чужая или это сам проект — никому', async () => {
    project({ state: 'completed' });
    expect(await canAccept(NURBOLAT)).toBe(false);
    project({ polis: { polisId: testUuid('чужая'), name: 'Чужая' } });
    expect(await canAccept(NURBOLAT)).toBe(false);
    project({ nested: undefined });
    expect(await canAccept(NURBOLAT)).toBe(false);
  });
});
