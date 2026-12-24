import { describe, expect, it } from 'bun:test';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import { HaveTaskScreenDef } from '@u7-dev/ui';
import { CoreErrors, ErrorDef, err, ok } from 'dmg-core';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import {
  COMPANY,
  LEADER,
  MEMBER,
  OUTSIDER,
  PHONE,
  receptionKit,
  subjectOf,
} from '../reception-kit.fixture';

// Код «Хочу заказать»: ник и телефон того, кто руководит. Ветки чтения ника — в
// leader.scode.test.ts.

const SILENT = err(
  ErrorDef.serialize(CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'any' })),
);
const people = (nick?: string) =>
  ok({
    users: [
      { uuid: LEADER, createdAt: 1, name: 'Нурболат', telegramId: 1, nick },
    ],
    unavailable: [],
  });

async function data({ users = people('0_nurbolat'), polis }: Answers = {}) {
  const { kit } = receptionKit();
  kit.ucs.answer(GetUsersByIdsUcDef, users as never);
  if (polis !== undefined) kit.ucs.answer(GetPolisUcDef, polis as never);
  const screen = await kit.runtime.open(
    HaveTaskScreenDef.at({}),
    RuntimeKit.options({ subject: subjectOf(OUTSIDER) }),
  );
  return screen.view().data;
}

type Answers = { readonly users?: unknown; readonly polis?: unknown };

describe('экран haveTask', () => {
  it('ник и телефон руководителя — на странице', async () => {
    expect(await data()).toEqual({ nick: '0_nurbolat', phone: PHONE });
  });

  it('руководит другой — телефона автора приглашения нет', async () => {
    const polis = ok({ ...COMPANY, leader: { personId: MEMBER } });

    expect(await data({ polis })).toEqual({ nick: '0_nurbolat' });
  });

  it.each([
    ['ника нет', { users: people() }],
    ['open-users молчит', { users: SILENT }],
    ['open-polis молчит', { polis: SILENT }],
  ])('%s — остаётся телефон, не отказ', async (_title, answers) => {
    expect(await data(answers)).toEqual({ phone: PHONE });
  });
});
