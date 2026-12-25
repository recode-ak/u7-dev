import { describe, expect, it } from 'bun:test';
import { GetPolisUcDef, PolisErrors } from '@u7-dev/domain/polis/contract';
import { LobbyScreenDef } from '@u7-dev/ui';
import {
  CoreErrors,
  ErrorDef,
  err,
  type OutputOf,
  type SerializedResult,
} from 'dmg-core';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import {
  LEADER,
  MEMBER,
  OUTSIDER,
  POLIS_ID,
  receptionKit,
  subjectOf,
} from '../reception-kit.fixture';

// Код «Приёмной»: кому видна правка текстов. Здесь же все ветки чтения компании:
// у экранов раздела оно одно.

const SAULE = subjectOf(OUTSIDER, 'Сауле');

type Company = OutputOf<typeof GetPolisUcDef>;

async function open(subject?: object, answer?: SerializedResult<Company>) {
  const { kit, logger } = receptionKit();
  if (answer !== undefined) kit.ucs.answer(GetPolisUcDef, answer);
  const screen = await kit.runtime.open(
    LobbyScreenDef.at({}),
    RuntimeKit.options({ subject }),
  );
  return { logger, view: screen.view() };
}

describe('экран lobby', () => {
  it.each([
    ['руководителю', LEADER, true],
    ['члену компании', MEMBER, false],
    ['постороннему', OUTSIDER, false],
  ])('правка текстов %s', async (_title, uuid, canEdit) => {
    const { view } = await open(subjectOf(uuid));

    expect(view.data).toEqual({ canEdit });
    expect(view.actions.some(({ name }) => name === 'editTexts')).toBe(canEdit);
  });

  it('open-polis молчит — страницы на месте, своей записи в журнале нет', async () => {
    const { view, logger } = await open(
      SAULE,
      err(
        ErrorDef.serialize(
          CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' }),
        ),
      ),
    );

    expect(view.data).toEqual({ canEdit: false });
    expect(logger.records).toEqual([]);
  });

  it.each([
    ['компании нет', PolisErrors.NOT_FOUND.make({ polisId: POLIS_ID })],
    ['ответ не по договору', CoreErrors.SERVER_INTERNAL.make()],
  ])(
    '%s — экран тот же, в журнале ошибка с одним кодом',
    async (_title, error) => {
      const { view, logger } = await open(
        SAULE,
        err(ErrorDef.serialize(error)),
      );

      expect(view.data).toEqual({ canEdit: false });
      expect(logger.records).toEqual([
        {
          level: 'error',
          source: 'companyFacts',
          message: 'компания не прочитана',
          meta: { code: error.code },
        },
      ]);
    },
  );
});
