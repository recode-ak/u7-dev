import { beforeEach, describe, expect, it } from 'bun:test';
import {
  CompanyModuleDef,
  type CompanyPart,
  STARTING_INVITATION,
  STARTING_TEXTS,
} from '@u7-dev/domain/company';
import { GetPolisUcDef, PolisModuleDef } from '@u7-dev/domain/polis/contract';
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
import { EditTextUc } from './uc/edit-text.uc';
import { GetCompanyTextsUc } from './uc/get-company-texts.uc';
import { RestoreTextUc } from './uc/restore-text.uc';

// Три операции модуля: кому можно, что видно и что записано. Правила самих
// текстов — в company.ar.test.ts.

const ID = testUuid('u7-dev');
const NURBOLAT = testUuid('nurbolat');
const ALIYA = testUuid('aliya');
const SINCE = Date.UTC(2026, 11, 24);
const trace = Trace.fromRequest({ requestId: 'r-1' });
const as = (uuid: string) => new UserCaller({ uuid });

let repo: CompanyRepoFake;
let polis: StubFacade<typeof PolisModuleDef>;
let deps: CompanyDeps;

const ledBy = (personId: string) =>
  polis.answer(GetPolisUcDef, () =>
    ok({
      polisId: ID,
      name: 'u7-dev',
      since: SINCE,
      leader: { personId },
      members: [],
    }),
  );
const silent = () =>
  polis.answer(GetPolisUcDef, () =>
    CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'polis' }),
  );

const edit = (part: CompanyPart, text: string, who = NURBOLAT) =>
  new EditTextUc(deps, CompanyModuleDef).handle(
    { companyId: ID, part, text },
    as(who),
    trace,
  );
const restore = (part: CompanyPart, who = NURBOLAT) =>
  new RestoreTextUc(deps, CompanyModuleDef).handle(
    { companyId: ID, part },
    as(who),
    trace,
  );
const texts = async (who?: string) =>
  expectOk(
    await new GetCompanyTextsUc(deps, CompanyModuleDef).handle(
      { companyId: ID },
      who === undefined ? new GuestCaller() : as(who),
      trace,
    ),
  );

beforeEach(() => {
  repo = new CompanyRepoFake();
  polis = new StubFacade(PolisModuleDef);
  ledBy(NURBOLAT);
  deps = {
    app: testAppContext().app,
    facades: new ModuleFacades([polis]),
    companyRepo: repo,
  };
});

describe('getCompanyTexts', () => {
  it('правок не было — гость видит начальные тексты, запись не заводится', async () => {
    expect(await texts()).toEqual({
      ...STARTING_TEXTS,
      invitation: STARTING_INVITATION,
      restorable: [],
      canEdit: false,
    });
    expect(repo.saved).toEqual([]);
  });

  it('править может только руководитель', async () => {
    expect((await texts(NURBOLAT)).canEdit).toBe(true);
    expect((await texts(ALIYA)).canEdit).toBe(false);
  });

  it('open-polis молчит — видно последнее записанное, править нельзя', async () => {
    expectOk(await edit('phone', '+70000000000'));
    silent();

    expect(await texts(NURBOLAT)).toMatchObject({
      phone: '+70000000000',
      canEdit: false,
    });
  });
});

describe('editText', () => {
  it('руководитель написал — видят все, есть что вернуть', async () => {
    expectOk(await edit('order', '  Пиши  '));

    expect(await texts()).toMatchObject({
      order: 'Пиши',
      work: STARTING_TEXTS.work,
      restorable: ['order'],
    });
  });

  it('одни пробелы — отказ, ничего не записано', async () => {
    expectErr(await edit('order', ' \n '), 'INPUT_VALIDATION');
    expect(repo.saved).toEqual([]);
  });

  it('не руководитель — отказ, ничего не записано', async () => {
    expectErr(await edit('order', 'Пиши', ALIYA), 'ACCESS_DENIED');
    expect(repo.saved).toEqual([]);
  });

  it('open-polis молчит — отказ, ничего не записано', async () => {
    silent();

    expectErr(await edit('order', 'Пиши'), 'SERVICE_UNAVAILABLE');
    expect(repo.saved).toEqual([]);
  });

  it('негодный телефон — отказ, ничего не записано', async () => {
    expectErr(await edit('phone', '8701000'), 'COMPANY_BAD_PHONE');
    expect(repo.saved).toEqual([]);
  });

  it('руководитель сменился — личное прежнего людям не отдаём', async () => {
    expectOk(await edit('phone', '+70000000000'));
    expectOk(await edit('work', 'Приходи'));
    ledBy(ALIYA);

    const seen = await texts(ALIYA);
    expect(seen).toMatchObject({ work: 'Приходи', restorable: ['work'] });
    expect(seen.phone).toBeUndefined();

    ledBy(NURBOLAT);
    expect((await texts()).phone).toBe('+70000000000');
  });
});

describe('restoreText', () => {
  it('руководитель вернул прежний текст', async () => {
    expectOk(await edit('order', 'Пиши'));
    expectOk(await restore('order'));

    expect((await texts()).order).toBe(STARTING_TEXTS.order);
  });

  it('не руководитель — отказ; возвращать нечего — отказ', async () => {
    expectErr(await restore('order', ALIYA), 'ACCESS_DENIED');
    expectErr(await restore('order'), 'COMPANY_NOTHING_TO_RESTORE');
  });
});
