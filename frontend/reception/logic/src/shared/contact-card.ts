import type { ContactCard } from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import type { OwnCompany } from './company-facts.types';
import { type CardRead, leaderCard } from './leader-card';

/**
 * Кто отвечает на обращения. Сейчас и по заказам, и по работе это
 * руководитель; появится второй человек — выбор будет здесь.
 */
export const contactCard = async (
  company: OwnCompany,
  read: CardRead,
): Promise<Result<ContactCard, DomainError>> => {
  const card = await leaderCard(company, read);
  if (!card.ok) return card;
  const { leader, nick, phone, replyTime } = card.value;
  return ok({
    ...(leader === undefined ? {} : { name: leader }),
    ...(nick === undefined ? {} : { nick }),
    ...(phone === undefined ? {} : { phone }),
    ...(replyTime === undefined ? {} : { replyTime }),
  });
};
