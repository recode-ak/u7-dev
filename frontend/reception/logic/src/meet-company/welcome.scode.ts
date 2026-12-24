import type { AppUser } from '@u7-dev/kernel';
import {
  AboutCompanyScreenDef,
  HaveTaskScreenDef,
  HowWeWorkScreenDef,
  LeaderScreenDef,
  MyRecordScreenDef,
  type WelcomeScreenDef,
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

type Screen = typeof WelcomeScreenDef;

/** Неузнанному отвечает раннер разовым сообщением: кнопки бы не сработали. */
const recognizedOnly = ({ data }: { readonly data: DataOf<Screen> }) =>
  data.recognized ? Availability.yes() : Availability.hidden();

/**
 * Код «Старта». Имя — у субъекта беседы: его назвал open-users, когда узнал
 * человека. Субъекта нет — не узнали: ни имени, ни кнопок.
 */
export class WelcomeScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    about: { done: () => AboutCompanyScreenDef.at({}) },
    work: { done: () => WorkWithUsScreenDef.at({}) },
    howWeWork: { done: () => HowWeWorkScreenDef.at({}) },
    task: { done: () => HaveTaskScreenDef.at({}) },
    leader: { done: () => LeaderScreenDef.at({}) },
    record: { done: () => MyRecordScreenDef.at({}) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    about: recognizedOnly,
    task: recognizedOnly,
    work: recognizedOnly,
    howWeWork: recognizedOnly,
    leader: recognizedOnly,
    record: recognizedOnly,
  };

  override async load({
    read,
    context: { subject },
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const company = await companyFacts(this.company, read, subject?.uuid);
    return ok({
      recognized: subject !== undefined,
      ...(subject?.name === undefined ? {} : { name: subject.name }),
      ...(company === undefined ? {} : { company }),
    });
  }
}
