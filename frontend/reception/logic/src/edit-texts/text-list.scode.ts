import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  CompanyRecordScreenDef,
  type TextListScreenDef,
  TextPartScreenDef,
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

type Screen = typeof TextListScreenDef;

const forLeader = ({ data }: { readonly data: DataOf<Screen> }) =>
  data.canEdit ? Availability.yes() : Availability.hidden();

/** Код «Править тексты»: выбор части; не руководителю — без кнопок. */
export class TextListScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    invitation: { done: () => TextPartScreenDef.at({ part: 'invitation' }) },
    order: { done: () => TextPartScreenDef.at({ part: 'order' }) },
    orderContact: {
      done: () => TextPartScreenDef.at({ part: 'orderContact' }),
    },
    work: { done: () => TextPartScreenDef.at({ part: 'work' }) },
    workContact: { done: () => TextPartScreenDef.at({ part: 'workContact' }) },
    howWeWork: { done: () => TextPartScreenDef.at({ part: 'howWeWork' }) },
    description: {
      done: () => CompanyRecordScreenDef.at({ part: 'description' }),
    },
    voicePath: { done: () => CompanyRecordScreenDef.at({ part: 'voicePath' }) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    invitation: forLeader,
    order: forLeader,
    orderContact: forLeader,
    work: forLeader,
    workContact: forLeader,
    howWeWork: forLeader,
    description: forLeader,
    voicePath: forLeader,
  };

  override async load({
    read,
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const { polisId: companyId } = this.company;
    const texts = await read(GetCompanyTextsUcDef, { companyId });
    return texts.ok ? ok({ canEdit: texts.value.canEdit }) : texts;
  }
}
