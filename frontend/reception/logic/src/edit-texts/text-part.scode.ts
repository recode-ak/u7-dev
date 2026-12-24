import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import type { AppUser } from '@u7-dev/kernel';
import { TextPartScreenDef } from '@u7-dev/ui';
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

type Screen = typeof TextPartScreenDef;

const { edited, restored } = TextPartScreenDef.notes;

/** Код одной части: показать, изменить, вернуть прежний текст. */
export class TextPartScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly company: OwnCompany) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    edit: {
      command: ({ params: { part }, input: { text } }) => ({
        companyId: this.company.polisId,
        part,
        text,
      }),
      done: ({ params }) => ({
        to: TextPartScreenDef.at(params),
        note: edited.with(),
      }),
    },
    editPhone: {
      command: ({ params: { part }, input: { text } }) => ({
        companyId: this.company.polisId,
        part,
        text,
      }),
      done: ({ params }) => ({
        to: TextPartScreenDef.at(params),
        note: edited.with(),
      }),
    },
    restore: {
      command: ({ params: { part } }) => ({
        companyId: this.company.polisId,
        part,
      }),
      done: ({ params }) => ({
        to: TextPartScreenDef.at(params),
        note: restored.with(),
      }),
    },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    edit: ({ data }) =>
      data.canEdit && data.part !== 'phone'
        ? Availability.yes()
        : Availability.hidden(),
    editPhone: ({ data }) =>
      data.canEdit && data.part === 'phone'
        ? Availability.yes()
        : Availability.hidden(),
    restore: ({ data }) =>
      data.canEdit && data.restorable
        ? Availability.yes()
        : Availability.hidden(),
  };

  override async load({
    params: { part },
    read,
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const { polisId: companyId } = this.company;
    const texts = await read(GetCompanyTextsUcDef, { companyId });
    if (!texts.ok) return texts;
    const { [part]: text, restorable, canEdit } = texts.value;
    return ok({
      part,
      ...(text === undefined ? {} : { text }),
      restorable: restorable.includes(part),
      canEdit,
    });
  }
}
