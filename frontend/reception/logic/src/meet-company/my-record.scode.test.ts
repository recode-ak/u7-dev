import { describe, expect, it } from 'bun:test';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import {
  GetUsersByIdsUcDef,
  USER_NAME_DEFAULT,
} from '@u7-dev/domain/user/contract';
import { MyRecordScreenDef } from '@u7-dev/ui';
import { CoreErrors, ErrorDef, err, ok } from 'dmg-core';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import {
  MEMBER,
  OUTSIDER,
  receptionKit,
  subjectOf,
} from '../reception-kit.fixture';

// Код «Что обо мне записано»: читает только свою запись — uuid у субъекта — и
// место в компании. Ветки чтения компании — в welcome.scode.test.ts.

const SINCE = Date.UTC(2026, 11, 24, 21);
const RECORD = {
  uuid: OUTSIDER,
  createdAt: SINCE,
  name: 'Сауле',
  telegramId: 1001,
  nick: 'saule',
};

async function open(
  answer: object,
  context: object = { subject: subjectOf(OUTSIDER) },
  silent = false,
) {
  const { kit } = receptionKit();
  kit.ucs.answer(GetUsersByIdsUcDef, ok({ users: [], ...answer } as never));
  if (silent) {
    const error = CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' });
    kit.ucs.answer(GetPolisUcDef, err(ErrorDef.serialize(error)));
  }
  const screen = await kit.runtime.open(
    MyRecordScreenDef.at({}),
    RuntimeKit.options(context),
  );
  return { kit, view: screen.view() };
}

describe('экран myRecord', () => {
  it('своя запись: спрашиваем только себя; в компании не состоит', async () => {
    const { kit, view } = await open({
      users: [{ ...RECORD, timeZone: 'Asia/Oral' }],
      unavailable: [],
    });

    expect(kit.ucs.names()).toEqual(['getUsersByIds', 'getPolis']);
    expect(kit.ucs.calls[0]).toMatchObject({
      module: 'user',
      input: { userIds: [OUTSIDER] },
    });
    expect(view.data).toEqual({
      name: 'Сауле',
      telegramId: 1001,
      nick: 'saule',
      timeZone: 'Asia/Oral',
      since: SINCE,
      place: 'none',
    });
  });

  it('состоит в компании — место есть', async () => {
    const { view } = await open(
      { users: [{ ...RECORD, uuid: MEMBER }], unavailable: [] },
      { subject: subjectOf(MEMBER) },
    );

    expect(view.data).toMatchObject({ place: 'member' });
  });

  it('open-polis молчит — запись есть, места не знаем', async () => {
    const { view } = await open(
      { users: [RECORD], unavailable: [] },
      undefined,
      true,
    );

    expect(view.data).toMatchObject({ name: 'Сауле' });
    expect(view.data).not.toHaveProperty('place');
  });

  it('имя-заглушка, нет ника и пояса — полей нет', async () => {
    const { nick: _none, ...bare } = RECORD;
    const { view } = await open({
      users: [{ ...bare, name: USER_NAME_DEFAULT, nameSource: 'default' }],
      unavailable: [],
    });

    expect(view.data).toEqual({
      telegramId: 1001,
      since: SINCE,
      place: 'none',
    });
  });

  it('open-users молчит, в копии записи нет — отказ «позже», компанию не спрашиваем', async () => {
    const { kit, view } = await open({ unavailable: [OUTSIDER] });

    expect(kit.ucs.names()).toEqual(['getUsersByIds']);

    expect(view).toMatchObject({
      status: 'refused',
      refusal: { code: 'SERVICE_UNAVAILABLE', caught: true },
    });
  });

  it('open-users человека уже не знает — отказ, а не пустая запись', async () => {
    const { view } = await open({ unavailable: [] });

    expect(view).toMatchObject({
      status: 'refused',
      refusal: { code: 'SERVICE_UNAVAILABLE', caught: true },
    });
  });

  it('субъекта нет — тот же отказ, никого не спрашиваем', async () => {
    const { kit, view } = await open(
      { unavailable: [] },
      { subject: undefined },
    );

    expect(view).toMatchObject({
      status: 'refused',
      refusal: { code: 'SERVICE_UNAVAILABLE' },
    });
    expect(kit.ucs.calls).toEqual([]);
  });
});
