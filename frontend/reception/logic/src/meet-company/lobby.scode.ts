import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  AboutCompanyScreenDef,
  HaveTaskScreenDef,
  HowWeWorkScreenDef,
  LeaderScreenDef,
  type LobbyScreenDef,
  TextListScreenDef,
  WorkWithUsScreenDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  Availability,
  type AvailabilityFns,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { companyFacts } from '../shared/company-facts';
import type { OwnCompany } from '../shared/company-facts.types';

type Screen = typeof LobbyScreenDef;

/** Личное руководителя: бот напомнит, чего ещё нет. */
const PERSONAL = ['invitation', 'phone', 'replyTime'] as const;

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
    editTexts: { done: () => TextListScreenDef.at({}) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    editTexts: ({ data }) =>
      data.company?.place === 'leader'
        ? Availability.yes()
        : Availability.hidden(),
  };

  override async load({
    read,
    context: { subject },
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const company = await companyFacts(this.company, read, subject?.uuid);
    if (company === undefined) return ok({ unwritten: [] });
    if (company.place !== 'leader') return ok({ company, unwritten: [] });
    const { polisId: companyId } = this.company;
    const texts = await read(GetCompanyTextsUcDef, { companyId });
    if (!texts.ok) return texts;
    const unwritten = PERSONAL.filter(
      (part) => texts.value[part] === undefined,
    );
    return ok({ company, unwritten });
  }
}
