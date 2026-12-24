import type { AppUser } from '@u7-dev/kernel';
import type { LeaderScreenDef } from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import { type DataOf, type LoadContext, ScreenCode } from 'dmg-ui';
import type { OwnCompany } from '../shared/company-facts.types';
import { leaderCard } from '../shared/leader-card';

type Screen = typeof LeaderScreenDef;

/** Код «Руководителя»: кто руководит, его приглашение и как с ним связаться. */
export class LeaderScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override async load({
    read,
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const card = await leaderCard(this.company, read);
    if (!card.ok) return card;
    const { order: _order, ...leader } = card.value;
    return ok(leader);
  }
}
