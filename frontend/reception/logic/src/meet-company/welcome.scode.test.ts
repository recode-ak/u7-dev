import { describe, expect, it } from 'bun:test';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { WelcomeScreenDef } from '@u7-dev/ui';
import {
  CoreErrors,
  ErrorDef,
  err,
  type OutputOf,
  ok,
  type SerializedResult,
} from 'dmg-core';
import { RuntimeKit, requestTrace } from 'dmg-ui/testing/fixtures';
import {
  COMPANY,
  OUTSIDER,
  POLIS_ID,
  receptionKit,
  subjectOf,
} from '../reception-kit.fixture';

// Код «Старта»: имя — у субъекта беседы, компания — из open-polis.
// Ветки чтения компании — в lobby.scode.test.ts.

const SAULE = subjectOf(OUTSIDER, 'Сауле');

type Company = OutputOf<typeof GetPolisUcDef>;

async function open(subject?: object, answer?: SerializedResult<Company>) {
  const { kit, logger } = receptionKit();
  if (answer !== undefined) kit.ucs.answer(GetPolisUcDef, answer);
  const screen = await kit.runtime.open(
    WelcomeScreenDef.at({}),
    RuntimeKit.options({ subject }),
  );
  return { kit, logger, screen, view: screen.view() };
}

const BRIEF = { name: 'u7-dev', description: 'Делаем приложения' };

describe('экран welcome', () => {
  it('узнанный: имя субъекта и компания, прочитанная по uuid из настройки', async () => {
    const { kit, logger, view } = await open(SAULE);

    expect(kit.ucs.calls).toEqual([
      expect.objectContaining({
        module: 'polis',
        uc: 'getPolis',
        input: { polisId: POLIS_ID },
      }),
    ]);
    // Целиком: ни членов, ни их uuid, ни голосов на экране нет.
    expect(view.data).toEqual({
      recognized: true,
      ours: false,
      name: 'Сауле',
      company: BRIEF,
    });
    expect(logger.records).toEqual([]);
  });

  it('имени нет — поля нет', async () => {
    const { view } = await open(subjectOf(OUTSIDER));

    expect(view.data).toMatchObject({ recognized: true });
    expect(view.data).not.toHaveProperty('name');
  });

  it('субъекта нет — человека не узнали: компания есть, кнопок нет', async () => {
    const { view } = await open(undefined);

    expect(view.data).toEqual({
      recognized: false,
      ours: false,
      company: BRIEF,
    });
    expect(view.actions).toEqual([]);
  });

  it.each(['lobby', 'help'] as const)('кнопка ведёт на %s', async (action) => {
    const { screen } = await open(SAULE);

    const outcome = await screen.act({
      action,
      revision: 1,
      trace: requestTrace('r-act'),
    });

    expect(outcome).toMatchObject({
      kind: 'moved',
      address: { screen: `u7DevUi/reception/${action}` },
    });
  });

  it('описания нет — поля нет; компании нет — тоже', async () => {
    const { description: _none, ...bare } = COMPANY;
    const { view } = await open(SAULE, ok(bare));
    const silent = await open(
      SAULE,
      err(
        ErrorDef.serialize(
          CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' }),
        ),
      ),
    );

    expect(view.data).toEqual({
      recognized: true,
      ours: false,
      name: 'Сауле',
      company: { name: 'u7-dev' },
    });
    // Свой ли — не узнать: кнопка остаётся.
    expect(silent.view.data).toEqual({
      recognized: true,
      ours: true,
      name: 'Сауле',
    });
  });
});
