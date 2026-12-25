import {
  GetCompanyTextsUcDef,
  STARTING_INVITATION,
} from '@u7-dev/domain/company/contract';
import type { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import type { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import type { LeaderScreenDef } from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import type { DataOf, ReadPort } from 'dmg-ui';
import type { OwnCompany } from './company-facts.types';
import { leaderContact } from './leader-contact';
import { readCompany } from './read-company';

/** Чтение, которому открыты компания, люди и тексты. */
export type CardRead = ReadPort<{
  readonly reads: readonly [
    typeof GetPolisUcDef,
    typeof GetUsersByIdsUcDef,
    typeof GetCompanyTextsUcDef,
  ];
}>;

/** Карточка руководителя. */
export type LeaderCard = DataOf<typeof LeaderScreenDef>;

/** Начальное приглашение говорит от имени первого руководителя, другому оно чужое. */
const foreign = (invitation: string | undefined, name: string | undefined) =>
  invitation === STARTING_INVITATION &&
  (name === undefined || !invitation.includes(`Я ${name},`));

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
  const { invitation, phone, replyTime } = texts.value;
  const own = {
    ...(phone === undefined ? {} : { phone }),
    ...(replyTime === undefined ? {} : { replyTime }),
  };
  const polis = await readCompany(company, read);
  const invited = invitation === undefined ? {} : { invitation };
  if (polis === undefined) {
    return ok({ ...invited, ...own, contact: 'later' });
  }
  const { personId, name } = polis.leader;
  return ok({
    ...(foreign(invitation, name) ? {} : invited),
    ...own,
    ...(name === undefined ? {} : { leader: name }),
    ...(await leaderContact(company, read, personId)),
  });
};
