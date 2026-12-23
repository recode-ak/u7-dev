import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import type { CompanyPlace, CompanySummary } from '@u7-dev/ui';
import { CoreErrors, type OutputOf } from 'dmg-core';
import type { ReadPort } from 'dmg-ui';
import type { OwnCompany } from './company-facts.types';

type Polis = OutputOf<typeof GetPolisUcDef>;

const placeOf = (
  { leader, members }: Polis,
  personId: string | undefined,
): CompanyPlace => {
  if (personId === undefined) return 'none';
  if (leader.personId === personId) return 'leader';
  const isMember = members.some(({ person }) => person.personId === personId);
  return isMember ? 'member' : 'none';
};

/**
 * Сведения о компании — единственное место, где раздел читает open-polis;
 * `personId` — чьё место в компании назвать, нет — гость. Не прочитать —
 * `undefined`: экран покажет остальное. Дальше уходит только то, что видит
 * человек: членов с uuid и голосом экран не получает.
 *
 * Молчание сервиса — не наша ошибка, его записал транспорт. Любой другой
 * отказ — ошибка: неверный uuid в настройке или разошедшийся договор.
 */
export const companyFacts = async (
  { polisId, logger }: OwnCompany,
  read: ReadPort<{ readonly reads: readonly [typeof GetPolisUcDef] }>,
  personId: string | undefined,
): Promise<CompanySummary | undefined> => {
  const found = await read(GetPolisUcDef, { polisId });
  if (!found.ok) {
    const { code } = found.error;
    if (code !== CoreErrors.SERVICE_UNAVAILABLE.code) {
      logger.error('companyFacts', 'компания не прочитана', { code });
    }
    return undefined;
  }
  const { name, description, leader, members } = found.value;
  return {
    name,
    ...(description === undefined ? {} : { description: description.text }),
    ...(leader.name === undefined ? {} : { leader: leader.name }),
    members: members.length,
    place: placeOf(found.value, personId),
  };
};
