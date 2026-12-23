import type { AppUser } from '@u7-dev/kernel';
import { MyRecordScreenDef, type WelcomeScreenDef } from '@u7-dev/ui';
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

/**
 * Код «Старта». Имя — у субъекта беседы: его назвал open-users, когда узнал
 * человека. Субъекта нет — не узнали: ни имени, ни кнопки своей записи.
 */
export class WelcomeScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    record: { done: () => MyRecordScreenDef.at({}) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    record: ({ data }) =>
      data.recognized ? Availability.yes() : Availability.hidden(),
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
