import type { AppUser } from '@u7-dev/kernel';
import {
  type LeaderScreenDef,
  OrderContactScreenDef,
  WorkContactScreenDef,
} from '@u7-dev/ui';
import { type ActionSteps, type LoadContext, ScreenCode } from 'dmg-ui';
import type { OwnCompany } from '../shared/company-facts.types';
import { contactPage } from '../shared/contact-page';

type Screen = typeof LeaderScreenDef;

/** Код «Руководителя»: кто руководит, его приглашение и как с ним связаться. */
export class LeaderScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    talkOrder: { done: () => OrderContactScreenDef.at({}) },
    talkWork: { done: () => WorkContactScreenDef.at({}) },
  };

  override load({ read }: LoadContext<Screen, AppUser>) {
    return contactPage(this.company, read, 'invitation');
  }
}
