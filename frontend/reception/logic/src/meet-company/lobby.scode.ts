import type { AppUser } from '@u7-dev/kernel';
import {
  AboutCompanyScreenDef,
  HaveTaskScreenDef,
  HowWeWorkScreenDef,
  LeaderScreenDef,
  type LobbyScreenDef,
  ProjectCardScreenDef,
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
import type { OwnCompany } from '../shared/company-facts.types';
import { readCompany } from '../shared/read-company';

type Screen = typeof LobbyScreenDef;

/** Код «Приёмной»: вход на страницы; правка — руководителю. */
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
    projects: { done: () => ProjectCardScreenDef.at({}) },
    editTexts: { done: () => TextListScreenDef.at({}) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    editTexts: ({ data }) =>
      data.canEdit ? Availability.yes() : Availability.hidden(),
  };

  override async load({
    read,
    context: { subject },
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const polis = await readCompany(this.company, read);
    const canEdit =
      polis !== undefined && polis.leader.personId === subject?.uuid;
    return ok({ canEdit });
  }
}
