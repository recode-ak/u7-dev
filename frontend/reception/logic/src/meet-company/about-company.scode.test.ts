import { describe, expect, it } from 'bun:test';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { AboutCompanyScreenDef } from '@u7-dev/ui';
import { CoreErrors, ErrorDef, err, ok } from 'dmg-core';
import { testUuid } from 'dmg-core/testing';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import {
  COMPANY,
  OUTSIDER,
  receptionKit,
  subjectOf,
} from '../reception-kit.fixture';

// Код «О компании»: что из ответа open-polis уходит на экран.

const [FIRST] = COMPANY.members;

const team = (...names: (string | undefined)[]) =>
  names.map((name, index) => ({
    ...FIRST,
    person: {
      personId: testUuid(`m${index}`),
      ...(name === undefined ? {} : { name }),
    },
  }));
const crowd = (count: number) =>
  Array.from({ length: count }, (_, index) => `Имя${index + 1}`);

async function open(polis: unknown = ok(COMPANY)) {
  const { kit, logger } = receptionKit();
  kit.ucs.answer(GetPolisUcDef, polis as never);
  const screen = await kit.runtime.open(
    AboutCompanyScreenDef.at({}),
    RuntimeKit.options({ subject: subjectOf(OUTSIDER) }),
  );
  return { logger, data: screen.view().data };
}

describe('экран aboutCompany', () => {
  it('постороннему — всё записанное; ни uuid, ни голосов', async () => {
    const { data } = await open();

    expect(data).toEqual({
      company: {
        name: 'u7-dev',
        description: 'Делаем приложения',
        leader: 'Нурболат',
        voicePath: 'Сделать дело',
        members: 3,
        names: ['Нурболат', 'Нурлан'],
        more: 1,
      },
    });
  });

  it.each([
    ['один', crowd(1), 1, 0],
    ['десять — названы все', crowd(10), 10, 0],
    ['одиннадцать — один в «ещё»', crowd(11), 10, 1],
    ['все безымянные — только счёт', [undefined, undefined], 0, 0],
  ])('членов %s', async (_title, names, named, more) => {
    const { data } = await open(ok({ ...COMPANY, members: team(...names) }));

    expect(data).toMatchObject({
      company: { members: names.length, names: names.slice(0, named), more },
    });
  });

  it('описания, пути и имени руководителя нет — полей нет', async () => {
    const { description, voicePath, ...rest } = COMPANY;
    const { data } = await open(
      ok({ ...rest, leader: { personId: COMPANY.leader.personId } }),
    );

    expect(data).toEqual({
      company: {
        name: 'u7-dev',
        members: 3,
        names: ['Нурболат', 'Нурлан'],
        more: 1,
      },
    });
  });

  it('open-polis молчит — страница без сведений, не отказ', async () => {
    const error = CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' });
    const { data, logger } = await open(err(ErrorDef.serialize(error)));

    expect(data).toEqual({});
    expect(logger.records).toEqual([]);
  });
});
