import { describe, expect, it } from 'bun:test';
import { U7DevUiSetDef, WelcomeScreenDef } from '@u7-dev/ui';
import { AppCodeLoaders } from 'dmg-ui';
import { RuntimeKit, requestTrace } from 'dmg-ui/testing/fixtures';
import { receptionCodes } from '../reception-codes';

// Код «Старта»: имя — у субъекта беседы; компанию читать пока неоткуда.

const SAULE = {
  uuid: '1b2c3d4e-5f60-4a7b-8c9d-0e1f2a3b4c5d',
  hasRole: () => false,
};

async function open(subject?: object) {
  const codes = AppCodeLoaders.ofSet(U7DevUiSetDef, [receptionCodes]);
  const kit = new RuntimeKit(codes);
  const screen = await kit.runtime.open(
    WelcomeScreenDef.at({}),
    RuntimeKit.options({ subject }),
  );
  return { kit, screen, view: screen.view() };
}

describe('экран welcome', () => {
  it('узнанный: имя субъекта, сведений о компании нет', async () => {
    const { kit, view } = await open({ ...SAULE, name: 'Сауле' });

    expect(view.data).toEqual({
      recognized: true,
      name: 'Сауле',
    });
    expect(kit.ucs.calls).toEqual([]);
  });

  it('имени нет — поля нет', async () => {
    const { view } = await open(SAULE);

    expect(view.data).toEqual({ recognized: true });
  });

  it('субъекта нет — человека не узнали, кнопки записи нет', async () => {
    const { view } = await open(undefined);

    expect(view.data).toEqual({ recognized: false });
    expect(view.actions).toEqual([]);
  });

  it('кнопка ведёт на «Что обо мне записано»', async () => {
    const { screen } = await open(SAULE);

    const outcome = await screen.act({
      action: 'record',
      revision: 1,
      trace: requestTrace('r-act'),
    });

    expect(outcome).toMatchObject({
      kind: 'moved',
      address: { screen: 'u7DevUi/reception/myRecord' },
    });
  });
});
