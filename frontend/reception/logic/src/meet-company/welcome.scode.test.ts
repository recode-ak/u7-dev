import { describe, expect, it } from 'bun:test';
import { GetPolisUcDef, PolisErrors } from '@u7-dev/domain/polis/contract';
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
  LEADER,
  MEMBER,
  OUTSIDER,
  POLIS_ID,
  receptionKit,
  subjectOf,
} from '../reception-kit.fixture';

// Код «Старта»: имя — у субъекта беседы, компания — из open-polis. Здесь же
// все ветки чтения компании: у обоих экранов оно одно.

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

const SUMMARY = {
  name: 'u7-dev',
  description: 'Делаем приложения',
  leader: 'Нурболат',
  members: 3,
};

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
      name: 'Сауле',
      company: { ...SUMMARY, place: 'none' },
    });
    expect(logger.records).toEqual([]);
  });

  it('имени нет — поля нет', async () => {
    const { view } = await open(subjectOf(OUTSIDER));

    expect(view.data).toMatchObject({ recognized: true });
    expect(view.data).not.toHaveProperty('name');
  });

  it('субъекта нет — человека не узнали: компания есть, кнопки записи нет', async () => {
    const { view } = await open(undefined);

    expect(view.data).toEqual({
      recognized: false,
      company: { ...SUMMARY, place: 'none' },
    });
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

describe('сведения о компании', () => {
  it.each([
    ['руководитель, хотя он и среди членов', LEADER, 'leader'],
    ['член компании', MEMBER, 'member'],
  ])('смотрит %s — его место', async (_title, uuid, place) => {
    const { view } = await open(subjectOf(uuid));

    expect(view.data).toMatchObject({ company: { ...SUMMARY, place } });
  });

  it('описания нет, имени руководителя open-polis не знает — полей нет', async () => {
    const { description: _none, ...bare } = COMPANY;
    const { view } = await open(
      SAULE,
      ok({ ...bare, leader: { personId: LEADER } }),
    );

    expect(view.data).toEqual({
      recognized: true,
      name: 'Сауле',
      company: { name: 'u7-dev', members: 3, place: 'none' },
    });
  });

  it('open-polis молчит — сведений нет, своей записи в журнале тоже', async () => {
    const { view, logger } = await open(
      SAULE,
      err(
        ErrorDef.serialize(
          CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' }),
        ),
      ),
    );

    expect(view.data).toEqual({ recognized: true, name: 'Сауле' });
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

      expect(view.data).toEqual({ recognized: true, name: 'Сауле' });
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
