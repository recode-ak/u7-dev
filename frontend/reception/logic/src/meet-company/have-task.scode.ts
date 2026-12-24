import type { AppUser } from '@u7-dev/kernel';
import {
  type HaveTaskScreenDef,
  HowWeWorkScreenDef,
  LeaderScreenDef,
} from '@u7-dev/ui';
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

type Screen = typeof HaveTaskScreenDef;

/** Код «Хочу заказать»: ник руководителя, чтобы написать ему прямо отсюда. */
export class HaveTaskScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    howWeWork: { done: () => HowWeWorkScreenDef.at({}) },
    leader: { done: () => LeaderScreenDef.at({}) },
  };

  override async load({
    read,
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const polis = await readCompany(this.company, read);
    if (polis === undefined) return ok({});
    const { personId } = polis.leader;
    const found = await leaderContact(this.company, read, personId);
    return ok(found.contact === 'open' ? { nick: found.nick } : {});
  }
}
