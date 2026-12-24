import { GetUsersByIdsUcDef } from '@u7-dev/domain/user/contract';
import type { AppUser } from '@u7-dev/kernel';
import type { LeaderScreenDef } from '@u7-dev/ui';
import { CoreErrors, type DomainError, ok, type Result } from 'dmg-core';
import { type DataOf, type LoadContext, ScreenCode } from 'dmg-ui';
import type { OwnCompany } from '../shared/company-facts.types';
import { readCompany } from '../shared/read-company';

type Screen = typeof LeaderScreenDef;
type Read = LoadContext<Screen, AppUser>['read'];
type Contact = Pick<DataOf<Screen>, 'contact' | 'url'>;

/** Ник, из которого выходит адрес Telegram, а не чужая ссылка. */
const NICK = /^\w+$/;

/**
 * Код «Руководителя»: кто руководит — из open-polis, ник — из open-users.
 * Молчит open-polis — приглашение остаётся: другого автора у бота нет.
 */
export class LeaderScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override async load({
    read,
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const polis = await readCompany(this.company, read);
    if (polis === undefined) return ok({ invitation: true, contact: 'later' });
    const { personId, name } = polis.leader;
    return ok({
      invitation: personId === this.company.invitationAuthorId,
      ...(name === undefined ? {} : { leader: name }),
      ...(await this.contact(read, personId)),
    });
  }

  private async contact(read: Read, personId: string): Promise<Contact> {
    const found = await read(GetUsersByIdsUcDef, { userIds: [personId] });
    if (!found.ok) {
      const { code } = found.error;
      if (code !== CoreErrors.SERVICE_UNAVAILABLE.code) {
        const { logger } = this.company;
        logger.error('leaderContact', 'ник руководителя не прочитан', { code });
      }
      return { contact: 'later' };
    }
    const [record] = found.value.users;
    // Записи нет — про ник мы не знаем: «ника нет» было бы неправдой.
    if (record === undefined) return { contact: 'later' };
    const { nick } = record;
    if (nick === undefined || !NICK.test(nick)) return { contact: 'noNick' };
    return { contact: 'open', url: `https://t.me/${nick}` };
  }
}
