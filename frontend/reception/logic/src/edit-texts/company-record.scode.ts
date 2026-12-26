import { GetCompanyTextsUcDef } from '@u7-dev/domain/company/contract';
import type { AppUser } from '@u7-dev/kernel';
import { CompanyRecordScreenDef } from '@u7-dev/ui';
import { CoreErrors, type DomainError, ok, type Result } from 'dmg-core';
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

type Screen = typeof CompanyRecordScreenDef;

const { edited, same, editUnknown } = CompanyRecordScreenDef.notes;

/** Код записи о компании: показать и изменить; хранит её open-polis. */
export class CompanyRecordScreenCode extends ScreenCode<Screen, AppUser> {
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
        to: CompanyRecordScreenDef.at(params),
        note: edited.with(),
      }),
      caught: ({ params }, { code }) => ({
        to: CompanyRecordScreenDef.at(params),
        note:
          code === CoreErrors.SERVICE_UNAVAILABLE.code
            ? editUnknown.with()
            : same.with(),
      }),
    },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    edit: ({ data: { readable, canEdit } }) =>
      readable && canEdit ? Availability.yes() : Availability.hidden(),
  };

  override async load({
    params: { part },
    read,
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const { polisId: companyId } = this.company;
    const [polis, texts] = await Promise.all([
      readCompany(this.company, read),
      read(GetCompanyTextsUcDef, { companyId }),
    ]);
    if (!texts.ok) return texts;
    const text = polis?.[part]?.text;
    return ok({
      part,
      readable: polis !== undefined,
      ...(text === undefined ? {} : { text }),
      canEdit: texts.value.canEdit,
    });
  }
}
