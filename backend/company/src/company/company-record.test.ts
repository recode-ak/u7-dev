import { beforeEach, describe, expect, it } from 'bun:test';
import { CompanyModuleDef, type CompanyRecord } from '@u7-dev/domain/company';
import {
  DescribePolisUcDef,
  GetPolisUcDef,
  PolisErrors,
  PolisModuleDef,
  SetVoicePathUcDef,
} from '@u7-dev/domain/polis/contract';
import { CoreErrors, ok, UserCaller } from 'dmg-core';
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
import { EditRecordUc } from './uc/edit-record.uc';

// Кому можно править запись компании в open-polis и что туда уходит.

const ID = testUuid('u7-dev');
const NURBOLAT = testUuid('nurbolat');
const NURLAN = testUuid('nurlan');
const trace = Trace.fromRequest({ requestId: 'r-1' });

let polis: StubFacade<typeof PolisModuleDef>;
let sent: unknown[];
let deps: CompanyDeps;

const edit = (part: CompanyRecord, text: string, who = NURBOLAT) =>
  new EditRecordUc(deps, CompanyModuleDef).handle(
    { companyId: ID, part, text },
    new UserCaller({ uuid: who }),
    trace,
  );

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
  polis.answer(DescribePolisUcDef, (input) => {
    sent.push(['describePolis', input]);
    return ok({});
  });
  polis.answer(SetVoicePathUcDef, (input) => {
    sent.push(['setVoicePath', input]);
    return ok({});
  });
  deps = {
    app: testAppContext().app,
    facades: new ModuleFacades([polis]),
    companyRepo: new CompanyRepoFake(),
  };
});

describe('editRecord', () => {
  it('описание уходит описанием, слова о Голосе — путём к голосу', async () => {
    expectOk(await edit('description', 'Делаем приложения.'));
    expectOk(await edit('voicePath', 'Сделай дело.'));

    expect(sent).toEqual([
      ['describePolis', { polisId: ID, description: 'Делаем приложения.' }],
      ['setVoicePath', { polisId: ID, text: 'Сделай дело.' }],
    ]);
  });

  it('не руководитель — отказ, в open-polis ничего не ушло', async () => {
    expectErr(await edit('description', 'Моё.', NURLAN), 'ACCESS_DENIED');
    expect(sent).toEqual([]);
  });

  it('предел — 3000 знаков: ровно столько уходит, больше — нет', async () => {
    expectOk(await edit('description', 'я'.repeat(3000)));
    expectErr(await edit('voicePath', 'я'.repeat(3001)), 'INPUT_VALIDATION');
    expect(sent).toHaveLength(1);
  });

  it('то же самое — отказ open-polis доходит как есть', async () => {
    polis.answer(DescribePolisUcDef, () => PolisErrors.DESCRIPTION_SAME.err());
    polis.answer(SetVoicePathUcDef, () => PolisErrors.VOICE_PATH_SAME.err());

    expectErr(await edit('description', 'Так же.'), 'POLIS_DESCRIPTION_SAME');
    expectErr(await edit('voicePath', 'Так же.'), 'POLIS_VOICE_PATH_SAME');
  });

  it('open-polis молчит до записи — точно не записано', async () => {
    polis.answer(GetPolisUcDef, () =>
      CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'polis' }),
    );
    expectErr(await edit('description', 'Новое.'), 'COMPANY_NOT_SENT');
    expect(sent).toEqual([]);
  });

  it.each([
    [
      'не ответил',
      () => CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'polis' }),
    ],
    ['ответил непонятно', () => CoreErrors.SERVER_INTERNAL.err()],
  ])('на запись %s — исход неизвестен', async (_how, answer) => {
    polis.answer(DescribePolisUcDef, answer);
    polis.answer(SetVoicePathUcDef, answer);

    for (const part of ['description', 'voicePath'] as const) {
      expect(
        expectErr(await edit(part, 'Новое.'), 'SERVICE_UNAVAILABLE'),
      ).toMatchObject({
        payload: { service: 'polis' },
      });
    }
  });
});
