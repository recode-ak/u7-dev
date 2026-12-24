import type { AppUser } from '@u7-dev/kernel';
import { type AboutCompanyScreenDef, LeaderScreenDef } from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { companyCard } from '../shared/company-card';
import type { OwnCompany } from '../shared/company-facts.types';
import { readCompany } from '../shared/read-company';

type Screen = typeof AboutCompanyScreenDef;

/** Код «О компании»: open-polis молчит — страница без сведений, не отказ. */
export class AboutCompanyScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    leader: { done: () => LeaderScreenDef.at({}) },
  };

  override async load({
    read,
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const polis = await readCompany(this.company, read);
    return ok(polis === undefined ? {} : { company: companyCard(polis) });
  }
}
