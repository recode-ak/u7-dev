import type { AppUser } from '@u7-dev/kernel';
import {
  AboutCompanyScreenDef,
  HaveTaskScreenDef,
  HowWeWorkScreenDef,
  LeaderScreenDef,
  type LobbyScreenDef,
  WorkWithUsScreenDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { companyFacts } from '../shared/company-facts';
import type { OwnCompany } from '../shared/company-facts.types';

type Screen = typeof LobbyScreenDef;

/** Код «Приёмной»: компания и место в ней того, кто смотрит. */
export class LobbyScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    about: { done: () => AboutCompanyScreenDef.at({}) },
    task: { done: () => HaveTaskScreenDef.at({}) },
    work: { done: () => WorkWithUsScreenDef.at({}) },
    howWeWork: { done: () => HowWeWorkScreenDef.at({}) },
    leader: { done: () => LeaderScreenDef.at({}) },
  };

  override async load({
    read,
    context: { subject },
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const company = await companyFacts(this.company, read, subject?.uuid);
    return ok(company === undefined ? {} : { company });
  }
}
