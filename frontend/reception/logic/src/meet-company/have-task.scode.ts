import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  AboutCompanyScreenDef,
  type HaveTaskScreenDef,
  HowWeWorkScreenDef,
  OrderContactScreenDef,
  ProjectCardScreenDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import type { OwnCompany } from '../shared/company-facts.types';

type Screen = typeof HaveTaskScreenDef;

/** Код «Хочу заказать»: текст страницы и переходы. */
export class HaveTaskScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    talkOrder: { done: () => OrderContactScreenDef.at({}) },
    howWeWork: { done: () => HowWeWorkScreenDef.at({}) },
    projects: { done: () => ProjectCardScreenDef.at({}) },
    about: { done: () => AboutCompanyScreenDef.at({}) },
  };

  override async load({
    read,
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const { polisId: companyId } = this.company;
    const texts = await read(GetCompanyTextsUcDef, { companyId });
    return texts.ok ? ok({ text: texts.value.order }) : texts;
  }
}
