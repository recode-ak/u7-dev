import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import type { AppUser } from '@u7-dev/kernel';
import { TextPartScreenDef } from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionEditing,
  type ActionSteps,
  Availability,
  type AvailabilityFns,
  type DataOf,
  type FieldValues,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import type { OwnCompany } from '../shared/company-facts.types';
import { nickBelow, unreachable } from '../shared/starting-contacts';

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
      data.canEdit ? Availability.yes() : Availability.hidden(),
    restore: ({ data }) =>
      data.canEdit && data.restorable
        ? Availability.yes()
        : Availability.hidden(),
  };

  /** Прежний текст приходит в чат: его копируют и правят, а не пишут заново. */
  override defaults(name: string, { text }: DataOf<Screen>): FieldValues {
    return name === 'edit' && text !== undefined ? { text } : {};
  }

  override editing(
    name: string,
    { text }: DataOf<Screen>,
  ): ActionEditing | undefined {
    return name === 'edit' && text !== undefined ? {} : undefined;
  }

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
      nickBelow: nickBelow(part, text),
      unreachable: unreachable(part, text),
      restorable: restorable.includes(part),
      canEdit,
    });
  }
}
