import { describe, expect, it } from 'bun:test';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import { OrderContactScreenDef, WorkContactScreenDef } from '@u7-dev/ui';
import { CoreErrors, ErrorDef, err, ok } from 'dmg-core';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import {
  LEADER,
  OUTSIDER,
  receptionKit,
  subjectOf,
  TEXTS,
} from '../reception-kit.fixture';

// Коды «Обсудить заказ» и «Обсудить работу». Ветки чтения ника — в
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
const { phone, replyTime } = TEXTS;

type Answers = { readonly users?: unknown; readonly polis?: unknown };

describe.each([
  ['orderContact', OrderContactScreenDef.at({})],
  ['workContact', WorkContactScreenDef.at({})],
] as const)('экран %s', (_name, address) => {
  const data = async ({
    users = people('0_nurbolat'),
    polis,
  }: Answers = {}) => {
    const { kit } = receptionKit();
    kit.ucs.answer(GetUsersByIdsUcDef, users as never);
    if (polis !== undefined) kit.ucs.answer(GetPolisUcDef, polis as never);
    const screen = await kit.runtime.open(
      address,
      RuntimeKit.options({ subject: subjectOf(OUTSIDER) }),
    );
    return screen.view().data;
  };

  it('кто ответит, ник, телефон и срок ответа', async () => {
    expect(await data()).toEqual({
      name: 'Нурболат',
      nick: '0_nurbolat',
      phone,
      replyTime,
    });
  });

  it.each([
    ['ника нет', { users: people() }, { name: 'Нурболат' }],
    ['open-users молчит', { users: SILENT }, { name: 'Нурболат' }],
    ['open-polis молчит', { polis: SILENT }, {}],
  ])('%s — остаётся телефон, не отказ', async (_title, answers, named) => {
    expect(await data(answers)).toEqual({ ...named, phone, replyTime });
  });
});
