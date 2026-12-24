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
import { leaderCard } from '../shared/leader-card';

type Screen = typeof HaveTaskScreenDef;

/** Код «Хочу заказать»: ник и телефон руководителя, чтобы связаться прямо отсюда. */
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
    const { nick, phone } = await leaderCard(this.company, read);
    return ok({
      ...(nick === undefined ? {} : { nick }),
      ...(phone === undefined ? {} : { phone }),
    });
  }
}
