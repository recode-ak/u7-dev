import type { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import type { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import type { LeaderScreenDef } from '@u7-dev/ui';
import type { DataOf, ReadPort } from 'dmg-ui';
import type { OwnCompany } from './company-facts.types';
import { leaderContact } from './leader-contact';
import { readCompany } from './read-company';

type CardRead = ReadPort<{
  readonly reads: readonly [typeof GetPolisUcDef, typeof GetUsersByIdsUcDef];
}>;

/**
 * Кто руководит и как с ним связаться: ник — из open-users, приглашение
 * и телефон — только их автора. Молчит open-polis — они остаются: другого
 * автора у бота нет.
 */
export const leaderCard = async (
  company: OwnCompany,
  read: CardRead,
): Promise<DataOf<typeof LeaderScreenDef>> => {
  const { invitationAuthorId, invitationPhone } = company;
  const phone = invitationPhone === undefined ? {} : { phone: invitationPhone };
  const polis = await readCompany(company, read);
  if (polis === undefined) {
    return { invitation: true, contact: 'later', ...phone };
  }
  const { personId, name } = polis.leader;
  const invitation = personId === invitationAuthorId;
  return {
    invitation,
    ...(name === undefined ? {} : { leader: name }),
    ...(await leaderContact(company, read, personId)),
    ...(invitation ? phone : {}),
  };
};
