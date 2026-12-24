import { describe, expect, it } from 'bun:test';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import { LeaderScreenDef } from '@u7-dev/ui';
import { CoreErrors, type DomainError, ErrorDef, err, ok } from 'dmg-core';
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

// Код «Руководителя»: чьё приглашение и можно ли написать. Ветки чтения
// компании — в welcome.scode.test.ts, тексты — у представления.

const RECORD = {
  uuid: LEADER,
  createdAt: 1,
  name: 'Нурболат',
  telegramId: 1003,
  nick: '0_nurbolat',
};
const SILENT = CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'user' });

const refused = (error: DomainError) => err(ErrorDef.serialize(error));
const people = (...users: object[]) => ok({ users, unavailable: [] }) as never;

type Answers = { readonly users?: unknown; readonly polis?: unknown };

async function open({ users = people(RECORD), polis }: Answers = {}) {
  const { kit, logger } = receptionKit();
  kit.ucs.answer(GetUsersByIdsUcDef, users as never);
  if (polis !== undefined) kit.ucs.answer(GetPolisUcDef, polis as never);
  const screen = await kit.runtime.open(
    LeaderScreenDef.at({}),
    RuntimeKit.options({ subject: subjectOf(OUTSIDER) }),
  );
  return { kit, logger, view: screen.view() };
}

describe('экран leader', () => {
  it('руководит автор — приглашение, ник и телефон; спрашиваем только его ник', async () => {
    const { kit, view } = await open();

    expect(kit.ucs.names()).toEqual(['getPolis', 'getUsersByIds']);
    expect(kit.ucs.calls[1]).toMatchObject({ input: { userIds: [LEADER] } });
    expect(view.data).toEqual({
      invitation: true,
      leader: 'Нурболат',
      contact: 'open',
      nick: '0_nurbolat',
      phone: PHONE,
    });
  });

  it.each([
    ['с именем', { personId: MEMBER, name: 'Алия' }, { leader: 'Алия' }],
    ['без имени', { personId: MEMBER }, {}],
  ])(
    'руководит другой, %s — чужих приглашения и телефона нет, ник его',
    async (_title, leader, named) => {
      const { view } = await open({
        polis: ok({ ...COMPANY, leader }),
        users: people({ ...RECORD, uuid: MEMBER, nick: '0_aliya' }),
      });

      expect(view.data).toEqual({
        invitation: false,
        ...named,
        contact: 'open',
        nick: '0_aliya',
      });
    },
  );

  it.each([
    ['ника нет', undefined],
    ['в нике выход к другому адресу', '../evil.kz?x='],
    ['в нике параметр', 'aliya?x=1'],
    ['в нике путь', 'a/b'],
    ['в нике точка', 'a.b'],
    ['в нике кириллица', 'алия'],
  ])('%s — написать нельзя, ника на экране нет', async (_title, nick) => {
    const { view } = await open({ users: people({ ...RECORD, nick }) });

    expect(view.data).toEqual({
      invitation: true,
      leader: 'Нурболат',
      contact: 'noNick',
      phone: PHONE,
    });
  });

  it.each([
    ['open-users молчит', refused(SILENT)],
    [
      'open-users молчит, в копии нет',
      ok({ users: [], unavailable: [LEADER] }),
    ],
    ['записи о руководителе нет', people()],
  ])('%s — «позже», в журнале не ошибка', async (_title, users) => {
    const { view, logger } = await open({ users });

    expect(view.data).toEqual({
      invitation: true,
      leader: 'Нурболат',
      contact: 'later',
      phone: PHONE,
    });
    expect(logger.records).toEqual([]);
  });

  it('open-users ответил не по договору — «позже» и ошибка с одним кодом', async () => {
    const error = CoreErrors.SERVER_INTERNAL.make();
    const { view, logger } = await open({ users: refused(error) });

    expect(view.data).toMatchObject({ contact: 'later' });
    expect(logger.records).toEqual([
      {
        level: 'error',
        source: 'leaderContact',
        message: 'ник руководителя не прочитан',
        meta: { code: error.code },
      },
    ]);
  });

  it('open-polis молчит — приглашение и телефон есть, людей не спрашиваем', async () => {
    const { kit, view } = await open({ polis: refused(SILENT) });

    expect(kit.ucs.names()).toEqual(['getPolis']);
    expect(view.data).toEqual({
      invitation: true,
      contact: 'later',
      phone: PHONE,
    });
  });
});
