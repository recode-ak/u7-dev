import { describe, expect, it } from 'bun:test';
import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import { GetPolisUcDef, PolisErrors } from '@u7-dev/domain/polis/contract';
import { LobbyScreenDef } from '@u7-dev/ui';
import {
  CoreErrors,
  ErrorDef,
  err,
  type OutputOf,
  ok,
  type SerializedResult,
} from 'dmg-core';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import {
  COMPANY,
  LEADER,
  MEMBER,
  OUTSIDER,
  POLIS_ID,
  receptionKit,
  subjectOf,
  TEXTS,
} from '../reception-kit.fixture';

// Код «Приёмной»: компания и место в ней. Здесь же все ветки чтения компании:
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

const SUMMARY = { name: 'u7-dev', leader: 'Нурболат', members: 3 };

describe('экран lobby', () => {
  it('постороннему — сводка целиком: ни членов, ни их uuid, ни голосов', async () => {
    const { view } = await open(SAULE);

    expect(view.data).toEqual({
      company: { ...SUMMARY, place: 'none' },
      unwritten: [],
    });
  });

  it.each([
    ['руководитель, хотя он и среди членов', LEADER, 'leader'],
    ['член компании', MEMBER, 'member'],
  ])('смотрит %s — его место', async (_title, uuid, place) => {
    const { view } = await open(subjectOf(uuid));

    expect(view.data).toMatchObject({ company: { ...SUMMARY, place } });
  });

  it('руководитель написал о себе не всё — чего нет; кнопка правки у него одного', async () => {
    const { kit } = receptionKit();
    const { phone: _phone, ...texts } = TEXTS;
    kit.ucs.answer(GetCompanyTextsUcDef, ok(texts));
    const see = async (uuid: string) =>
      (
        await kit.runtime.open(
          LobbyScreenDef.at({}),
          RuntimeKit.options({ subject: subjectOf(uuid) }),
        )
      ).view();
    const editable = (view: Awaited<ReturnType<typeof see>>) =>
      view.actions.some(({ name }) => name === 'editTexts');

    const leader = await see(LEADER);
    expect(leader.data).toMatchObject({ unwritten: ['phone'] });
    expect(editable(leader)).toBe(true);
    for (const other of [MEMBER, OUTSIDER]) {
      const view = await see(other);
      expect(view.data).toMatchObject({ unwritten: [] });
      expect(editable(view)).toBe(false);
    }
  });

  it('имени руководителя open-polis не знает — поля нет', async () => {
    const { view } = await open(
      SAULE,
      ok({ ...COMPANY, leader: { personId: LEADER } }),
    );

    expect(view.data).toEqual({
      company: { name: 'u7-dev', members: 3, place: 'none' },
      unwritten: [],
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

    expect(view.data).toEqual({ unwritten: [] });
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

      expect(view.data).toEqual({ unwritten: [] });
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
