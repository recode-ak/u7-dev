import { type CompanyModuleDef, EditRecordUcDef } from '@u7-dev/domain/company';
import {
  DescribePolisUcDef,
  GetPolisUcDef,
  SetVoicePathUcDef,
} from '@u7-dev/domain/polis/contract';
import { type Caller, type Identified, ok, type Trace } from 'dmg-core';
import { type ParsedInputOf, UseCaseFromDef } from 'dmg-core/app';
import type { CompanyDeps } from '../../company.module';
import { beforeWrite, ofWrite } from '../write-outcome';

type Input = ParsedInputOf<typeof EditRecordUcDef>;
type Loaded = { readonly leaderId: string };

export class EditRecordUc extends UseCaseFromDef<
  typeof EditRecordUcDef,
  CompanyDeps,
  Loaded,
  Identified,
  object
> {
  constructor(deps: CompanyDeps, module: typeof CompanyModuleDef) {
    super(EditRecordUcDef, deps, module);
  }

  protected async load(
    { companyId: polisId }: Input,
    caller: Caller<Identified>,
    trace: Trace,
  ) {
    // biome-ignore lint/plugin: API-07 — кто руководит, нужно праву
    const polis = await this.call(GetPolisUcDef, { polisId }, caller, trace);
    return polis.ok
      ? ok({ leaderId: polis.value.leader.personId })
      : beforeWrite(polis);
  }

  /** Запись — у open-polis, своей нет. */
  protected override async fetch(
    { companyId: polisId, part, text }: Input,
    _loaded: Loaded,
    caller: Caller<Identified>,
    trace: Trace,
  ) {
    const written =
      part === 'description'
        ? await this.call(
            DescribePolisUcDef,
            { polisId, description: text },
            caller,
            trace,
          )
        : await this.call(SetVoicePathUcDef, { polisId, text }, caller, trace);
    return written.ok ? ok({}) : ofWrite(written, 'polis');
  }

  protected async execute() {
    return ok({});
  }
}
