import { describe, expect, it } from 'bun:test';
import {
  GetUsersByIdsUcDef,
  USER_NAME_DEFAULT,
} from '@u7-dev/domain/user/contract';
import { MyRecordScreenDef, U7DevUiSetDef } from '@u7-dev/ui';
import { ok } from 'dmg-core';
import { AppCodeLoaders } from 'dmg-ui';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import { receptionCodes } from '../reception-codes';

// Код «Что обо мне записано»: читает только свою запись — uuid у субъекта.

const SAULE = '1b2c3d4e-5f60-4a7b-8c9d-0e1f2a3b4c5d';
const SINCE = Date.UTC(2026, 11, 24, 21);
const RECORD = {
  uuid: SAULE,
  createdAt: SINCE,
  name: 'Сауле',
  telegramId: 1001,
  nick: 'saule',
};

const subject = { uuid: SAULE, hasRole: () => false };

async function open(answer: object, context: object = { subject }) {
  const kit = new RuntimeKit(
    AppCodeLoaders.ofSet(U7DevUiSetDef, [receptionCodes]),
  );
  kit.ucs.answer(GetUsersByIdsUcDef, ok({ users: [], ...answer } as never));
  const screen = await kit.runtime.open(
    MyRecordScreenDef.at({}),
    RuntimeKit.options(context),
  );
  return { kit, view: screen.view() };
}

describe('экран myRecord', () => {
  it('своя запись: спрашиваем только себя, места в компании не знаем', async () => {
    const { kit, view } = await open({
      users: [{ ...RECORD, timeZone: 'Asia/Oral' }],
      unavailable: [],
    });

    expect(kit.ucs.calls).toEqual([
      expect.objectContaining({
        module: 'user',
        uc: 'getUsersByIds',
        input: { userIds: [SAULE] },
      }),
    ]);
    expect(view.data).toEqual({
      name: 'Сауле',
      telegramId: 1001,
      nick: 'saule',
      timeZone: 'Asia/Oral',
      since: SINCE,
    });
  });

  it('имя-заглушка, нет ника и пояса — полей нет', async () => {
    const { nick: _none, ...bare } = RECORD;
    const { view } = await open({
      users: [{ ...bare, name: USER_NAME_DEFAULT, nameSource: 'default' }],
      unavailable: [],
    });

    expect(view.data).toEqual({ telegramId: 1001, since: SINCE });
  });

  it('open-users молчит, в копии записи нет — отказ «позже»', async () => {
    const { view } = await open({ unavailable: [SAULE] });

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
