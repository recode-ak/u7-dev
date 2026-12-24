import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import type { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import type { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import type { LeaderScreenDef } from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import type { DataOf, ReadPort } from 'dmg-ui';
import type { OwnCompany } from './company-facts.types';
import { leaderContact } from './leader-contact';
import { readCompany } from './read-company';

type CardRead = ReadPort<{
  readonly reads: readonly [
    typeof GetPolisUcDef,
    typeof GetUsersByIdsUcDef,
    typeof GetCompanyTextsUcDef,
  ];
}>;

/** Карточка руководителя и текст страницы заказчика — одним чтением. */
export type LeaderCard = DataOf<typeof LeaderScreenDef> & {
  readonly order: string;
};

/**
 * Кто руководит и как с ним связаться: ник — из open-users, остальное он
 * написал о себе сам. Чужое личное отсеивает `getCompanyTexts`.
 */
export const leaderCard = async (
  company: OwnCompany,
  read: CardRead,
): Promise<Result<LeaderCard, DomainError>> => {
  const { polisId: companyId } = company;
  const texts = await read(GetCompanyTextsUcDef, { companyId });
  if (!texts.ok) return texts;
  const { invitation, phone, replyTime, order } = texts.value;
  const own = {
    order,
    ...(invitation === undefined ? {} : { invitation }),
    ...(phone === undefined ? {} : { phone }),
    ...(replyTime === undefined ? {} : { replyTime }),
  };
  const polis = await readCompany(company, read);
  if (polis === undefined) return ok({ ...own, contact: 'later' });
  const { personId, name } = polis.leader;
  return ok({
    ...own,
    ...(name === undefined ? {} : { leader: name }),
    ...(await leaderContact(company, read, personId)),
  });
};
