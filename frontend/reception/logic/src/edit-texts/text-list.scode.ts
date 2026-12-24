import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import type { AppUser } from '@u7-dev/kernel';
import { type TextListScreenDef, TextPartScreenDef } from '@u7-dev/ui';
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
    phone: { done: () => TextPartScreenDef.at({ part: 'phone' }) },
    replyTime: { done: () => TextPartScreenDef.at({ part: 'replyTime' }) },
    order: { done: () => TextPartScreenDef.at({ part: 'order' }) },
    work: { done: () => TextPartScreenDef.at({ part: 'work' }) },
    howWeWork: { done: () => TextPartScreenDef.at({ part: 'howWeWork' }) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    invitation: forLeader,
    phone: forLeader,
    replyTime: forLeader,
    order: forLeader,
    work: forLeader,
    howWeWork: forLeader,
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
