import type { AppUser } from '@u7-dev/kernel';
import { AboutCompanyScreenDef, type WorkContactScreenDef } from '@u7-dev/ui';
import { type ActionSteps, type LoadContext, ScreenCode } from 'dmg-ui';
import type { OwnCompany } from '../shared/company-facts.types';
import { contactPage } from '../shared/contact-page';

type Screen = typeof WorkContactScreenDef;

/** Код «Обсудить работу»: кто ответит и как с ним связаться. */
export class WorkContactScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    about: { done: () => AboutCompanyScreenDef.at({}) },
  };

  override load({ read }: LoadContext<Screen, AppUser>) {
    return contactPage(this.company, read, 'workContact');
  }
}
