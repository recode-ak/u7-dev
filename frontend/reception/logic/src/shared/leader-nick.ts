import { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import { CoreErrors } from 'dmg-core';
import type { ReadPort } from 'dmg-ui';
import type { OwnCompany } from './company-facts.types';

/** Чтение, которому открыты люди. */
export type PeopleRead = ReadPort<{
  readonly reads: readonly [typeof GetUsersByIdsUcDef];
}>;

/** Ник Telegram, а не чужая ссылка: представление строит из него адрес. */
const NICK = /^\w+$/;

/**
 * Ник руководителя из open-users — единственное место, где раздел его читает.
 * Ника нет или сейчас не узнать — `undefined`.
 */
export const leaderNick = async (
  { logger }: OwnCompany,
  read: PeopleRead,
  personId: string,
): Promise<string | undefined> => {
  const found = await read(GetUsersByIdsUcDef, { userIds: [personId] });
  if (!found.ok) {
    const { code } = found.error;
    if (code !== CoreErrors.SERVICE_UNAVAILABLE.code) {
      logger.error('leaderNick', 'ник руководителя не прочитан', { code });
    }
    return undefined;
  }
  const nick = found.value.users[0]?.nick;
  return nick !== undefined && NICK.test(nick) ? nick : undefined;
};
