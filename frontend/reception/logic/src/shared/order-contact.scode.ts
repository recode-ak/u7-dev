import type { AppUser } from '@u7-dev/kernel';
import { HowWeWorkScreenDef, type OrderContactScreenDef } from '@u7-dev/ui';
import { type ActionSteps, type LoadContext, ScreenCode } from 'dmg-ui';
import type { OwnCompany } from './company-facts.types';
import { contactPage } from './contact-page';

type Screen = typeof OrderContactScreenDef;

/** Код «Обсудить заказ»: кто ответит и как с ним связаться. */
export class OrderContactScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    howWeWork: { done: () => HowWeWorkScreenDef.at({}) },
  };

  override load({ read }: LoadContext<Screen, AppUser>) {
    return contactPage(this.company, read, 'orderContact');
  }
}
