import type { AppUser } from '@u7-dev/kernel';
import { HaveTaskScreenDef, type LeaderScreenDef } from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import type { OwnCompany } from '../shared/company-facts.types';
import { leaderContact } from '../shared/leader-contact';
import { readCompany } from '../shared/read-company';

type Screen = typeof LeaderScreenDef;

/**
 * Код «Руководителя»: кто руководит — из open-polis, ник — из open-users.
 * Молчит open-polis — приглашение и телефон остаются: другого автора у бота нет.
 */
export class LeaderScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    task: { done: () => HaveTaskScreenDef.at({}) },
  };

  override async load({
    read,
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const polis = await readCompany(this.company, read);
    const { invitationAuthorId, invitationPhone } = this.company;
    const phone =
      invitationPhone === undefined ? {} : { phone: invitationPhone };
    if (polis === undefined) {
      return ok({ invitation: true, contact: 'later', ...phone });
    }
    const { personId, name } = polis.leader;
    const invitation = personId === invitationAuthorId;
    return ok({
      invitation,
      ...(name === undefined ? {} : { leader: name }),
      ...(await leaderContact(this.company, read, personId)),
      ...(invitation ? phone : {}),
    });
  }
}
