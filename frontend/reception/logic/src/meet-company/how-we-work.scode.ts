import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  AboutCompanyScreenDef,
  type HowWeWorkScreenDef,
  OrderContactScreenDef,
  WorkContactScreenDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import type { OwnCompany } from '../shared/company-facts.types';

type Screen = typeof HowWeWorkScreenDef;

/** Код «Как мы работаем»: текст страницы и переходы. */
export class HowWeWorkScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    talkOrder: { done: () => OrderContactScreenDef.at({}) },
    talkWork: { done: () => WorkContactScreenDef.at({}) },
    about: { done: () => AboutCompanyScreenDef.at({}) },
  };

  override async load({
    read,
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const { polisId: companyId } = this.company;
    const texts = await read(GetCompanyTextsUcDef, { companyId });
    return texts.ok ? ok({ text: texts.value.howWeWork }) : texts;
  }
}
