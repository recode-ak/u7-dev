import type { CompanyPlace, CompanySummary } from '@u7-dev/ui';
import type { OwnCompany } from './company-facts.types';
import { type CompanyRead, type Polis, readCompany } from './read-company';

const placeOf = (
  { leader, members }: Polis,
  personId: string | undefined,
): CompanyPlace => {
  if (leader.personId === personId) return 'leader';
  const isMember = members.some(({ person }) => person.personId === personId);
  return isMember ? 'member' : 'none';
};

/**
 * Сведения о компании для «Старта» и своей записи; `personId` — чьё место в
 * компании назвать, нет — гость. Не прочитать — `undefined`. Дальше уходит
 * только то, что видит человек: членов с uuid и голосом экран не получает.
 */
export const companyFacts = async (
  company: OwnCompany,
  read: CompanyRead,
  personId: string | undefined,
): Promise<CompanySummary | undefined> => {
  const polis = await readCompany(company, read);
  if (polis === undefined) return undefined;
  const { name, description, leader, members } = polis;
  return {
    name,
    ...(description === undefined ? {} : { description: description.text }),
    ...(leader.name === undefined ? {} : { leader: leader.name }),
    members: members.length,
    place: placeOf(polis, personId),
  };
};
