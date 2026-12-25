import { describe, expect, it } from 'bun:test';
import {
  GetCompanyTextsUcDef,
  STARTING_INVITATION,
  STARTING_TEXTS,
} from '@u7-dev/domain/company/contract';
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
  receptionKit,
  subjectOf,
  TEXTS,
} from '../reception-kit.fixture';

// Код «Руководителя»: что он о себе написал и можно ли написать. Ветки чтения
// компании — в welcome.scode.test.ts, тексты — у представления.

const RECORD = {
  uuid: LEADER,
  createdAt: 1,
  name: 'Нурболат',
  telegramId: 1003,
  nick: '0_nurbolat',
};
const SILENT = CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'user' });

/** Что руководитель написал о себе. */
const { invitation, phone, replyTime } = TEXTS;
const OWN = { invitation, phone, replyTime };

const refused = (error: DomainError) => err(ErrorDef.serialize(error));
const people = (...users: object[]) => ok({ users, unavailable: [] }) as never;

type Answers = {
  readonly users?: unknown;
  readonly polis?: unknown;
  readonly texts?: unknown;
};

async function open({ users = people(RECORD), polis, texts }: Answers = {}) {
  const { kit, logger } = receptionKit();
  kit.ucs.answer(GetUsersByIdsUcDef, users as never);
  if (polis !== undefined) kit.ucs.answer(GetPolisUcDef, polis as never);
  if (texts !== undefined) kit.ucs.answer(GetCompanyTextsUcDef, texts as never);
  const screen = await kit.runtime.open(
    LeaderScreenDef.at({}),
    RuntimeKit.options({ subject: subjectOf(OUTSIDER) }),
  );
  return { kit, logger, view: screen.view() };
}

describe('экран leader', () => {
  it('руководитель написал о себе всё; спрашиваем только его ник', async () => {
    const { kit, view } = await open();

    expect(kit.ucs.names()).toEqual([
      'getCompanyTexts',
      'getPolis',
      'getUsersByIds',
    ]);
    expect(kit.ucs.calls[2]).toMatchObject({ input: { userIds: [LEADER] } });
    expect(view.data).toEqual({
      ...OWN,
      leader: 'Нурболат',
      contact: 'open',
      nick: '0_nurbolat',
    });
  });

  it.each([
    ['с именем', { personId: MEMBER, name: 'Алия' }, { leader: 'Алия' }],
    ['без имени', { personId: MEMBER }, {}],
  ])(
    'новый руководитель, %s, о себе не написал — есть только ник',
    async (_title, leader, named) => {
      const { view } = await open({
        polis: ok({ ...COMPANY, leader }),
        users: people({ ...RECORD, uuid: MEMBER, nick: '0_aliya' }),
        texts: ok({ ...STARTING_TEXTS, restorable: [], canEdit: false }),
      });

      expect(view.data).toEqual({
        ...named,
        contact: 'open',
        nick: '0_aliya',
      });
    },
  );

  it.each([
    ['Нурболат', { invitation: STARTING_INVITATION }],
    ['Алия', {}],
  ])(
    'начальное приглашение, руководит %s: чужих слов о себе нет',
    async (name, shown) => {
      const { view } = await open({
        polis: ok({ ...COMPANY, leader: { personId: LEADER, name } }),
        texts: ok({
          ...STARTING_TEXTS,
          invitation: STARTING_INVITATION,
          restorable: [],
          canEdit: false,
        }),
      });

      expect(view.data).toEqual({
        ...shown,
        leader: name,
        contact: 'open',
        nick: '0_nurbolat',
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
      ...OWN,
      leader: 'Нурболат',
      contact: 'noNick',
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
      ...OWN,
      leader: 'Нурболат',
      contact: 'later',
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

    expect(kit.ucs.names()).toEqual(['getCompanyTexts', 'getPolis']);
    expect(view.data).toEqual({
      ...OWN,
      contact: 'later',
    });
  });
});
