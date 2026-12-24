import { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import { CoreErrors } from 'dmg-core';
import type { ReadPort } from 'dmg-ui';
import type { OwnCompany } from './company-facts.types';

/** Чтение, которому открыты люди. */
export type PeopleRead = ReadPort<{
  readonly reads: readonly [typeof GetUsersByIdsUcDef];
}>;

/** Можно ли написать руководителю: `later` — сейчас не узнать. */
export type LeaderContact =
  | { readonly contact: 'open'; readonly nick: string }
  | { readonly contact: 'noNick' | 'later' };

/** Ник Telegram, а не чужая ссылка: представление строит из него адрес. */
const NICK = /^\w+$/;

/** Ник руководителя из open-users — единственное место, где раздел его читает. */
export const leaderContact = async (
  { logger }: OwnCompany,
  read: PeopleRead,
  personId: string,
): Promise<LeaderContact> => {
  const found = await read(GetUsersByIdsUcDef, { userIds: [personId] });
  if (!found.ok) {
    const { code } = found.error;
    if (code !== CoreErrors.SERVICE_UNAVAILABLE.code) {
      logger.error('leaderContact', 'ник руководителя не прочитан', { code });
    }
    return { contact: 'later' };
  }
  const [record] = found.value.users;
  // Записи нет — про ник мы не знаем: «ника нет» было бы неправдой.
  if (record === undefined) return { contact: 'later' };
  const { nick } = record;
  if (nick === undefined || !NICK.test(nick)) return { contact: 'noNick' };
  return { contact: 'open', nick };
};
