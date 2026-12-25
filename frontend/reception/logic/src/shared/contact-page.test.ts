import { describe, expect, it } from 'bun:test';
import {
  GetCompanyTextsUcDef,
  STARTING_INVITATION,
  STARTING_TEXTS,
} from '@u7-dev/domain/company/contract';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import {
  LeaderScreenDef,
  OrderContactScreenDef,
  WorkContactScreenDef,
} from '@u7-dev/ui';
import { CoreErrors, type DomainError, ErrorDef, err, ok } from 'dmg-core';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import {
  COMPANY,
  LEADER,
  OUTSIDER,
  receptionKit,
  subjectOf,
  TEXTS,
} from '../reception-kit.fixture';

// Коды трёх страниц с контактами: «Обсудить заказ», «Обсудить работу»,
// «Руководитель». Ветки чтения компании — в welcome.scode.test.ts.

const refused = (error: DomainError) => err(ErrorDef.serialize(error));
const SILENT = refused(CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'any' }));
const people = (nick?: string) =>
  ok({
    users: [
      { uuid: LEADER, createdAt: 1, name: 'Нурболат', telegramId: 1, nick },
    ],
    unavailable: [],
  });
const ledBy = (name?: string) =>
  ok({
    ...COMPANY,
    leader: { personId: LEADER, ...(name === undefined ? {} : { name }) },
  });

type Answers = {
  readonly users?: unknown;
  readonly polis?: unknown;
  readonly texts?: object;
};
type Address = Parameters<
  ReturnType<typeof receptionKit>['kit']['runtime']['open']
>[0];

const open = async (
  address: Address,
  { users = people('0_nurbolat'), polis, texts = {} }: Answers = {},
) => {
  const { kit, logger } = receptionKit();
  kit.ucs.answer(GetUsersByIdsUcDef, users as never);
  kit.ucs.answer(GetCompanyTextsUcDef, ok({ ...TEXTS, ...texts }) as never);
  if (polis !== undefined) kit.ucs.answer(GetPolisUcDef, polis as never);
  const screen = await kit.runtime.open(
    address,
    RuntimeKit.options({ subject: subjectOf(OUTSIDER) }),
  );
  return { data: screen.view().data, asked: kit.ucs.names(), logger };
};

const leaderPage = LeaderScreenDef.at({});
const orderPage = OrderContactScreenDef.at({});

describe.each([
  ['invitation', leaderPage, STARTING_INVITATION],
  ['orderContact', orderPage, STARTING_TEXTS.orderContact],
  ['workContact', WorkContactScreenDef.at({}), STARTING_TEXTS.workContact],
] as const)('страница %s', (part, address, starting) => {
  it('своего текста нет — начальный и ник руководителя', async () => {
    const { data } = await open(address, { texts: { [part]: starting } });

    expect(data).toEqual({
      text: starting,
      contact: 'nick',
      leader: 'Нурболат',
      nick: '0_nurbolat',
    });
  });

  it('человек написал свой — только он, никого больше не спрашиваем', async () => {
    const text = 'Ответит Нурлан, +70000000000';
    const { data, asked } = await open(address, { texts: { [part]: text } });

    expect(data).toEqual({ text, contact: 'inText' });
    expect(asked).toEqual(['getCompanyTexts']);
  });

  it('open-polis молчит — текст есть, контактов нет', async () => {
    const { data } = await open(address, {
      polis: SILENT,
      texts: { [part]: starting },
    });

    expect(data).toEqual({ text: starting, contact: 'none' });
  });
});

describe('приглашение и новый руководитель', () => {
  it.each([
    ['Алия', { leader: 'Алия' }],
    [undefined, {}],
  ])(
    'руководит %s: начальное приглашение чужое, есть только ник',
    async (name, named) => {
      const { data } = await open(leaderPage, {
        polis: ledBy(name),
        texts: { invitation: STARTING_INVITATION },
      });

      expect(data).toEqual({ ...named, contact: 'nick', nick: '0_nurbolat' });
    },
  );

  it('о себе не написал — имя и ник', async () => {
    const { data } = await open(leaderPage, {
      polis: ledBy('Алия'),
      texts: { invitation: undefined },
    });

    expect(data).toEqual({
      leader: 'Алия',
      contact: 'nick',
      nick: '0_nurbolat',
    });
  });
});

describe('ник', () => {
  it.each([
    ['его нет', people()],
    ['выход к другому адресу', people('../evil.kz?x=')],
    ['параметр', people('aliya?x=1')],
    ['точка', people('a.b')],
    ['кириллица', people('алия')],
    ['open-users молчит', SILENT],
    ['записи нет', ok({ users: [], unavailable: [LEADER] })],
  ])('%s — контактов нет, в журнале не ошибка', async (_title, users) => {
    const { data, logger } = await open(orderPage, { users });

    expect(data).toEqual({
      text: STARTING_TEXTS.orderContact,
      leader: 'Нурболат',
      contact: 'none',
    });
    expect(logger.records).toEqual([]);
  });

  it('open-users ответил не по договору — ошибка с одним кодом', async () => {
    const error = CoreErrors.SERVER_INTERNAL.make();
    const { data, logger } = await open(orderPage, { users: refused(error) });

    expect(data).toMatchObject({ contact: 'none' });
    expect(logger.records).toEqual([
      {
        level: 'error',
        source: 'leaderNick',
        message: 'ник руководителя не прочитан',
        meta: { code: error.code },
      },
    ]);
  });
});
