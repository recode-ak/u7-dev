import {
  type CompanyAr,
  type CompanyModuleDef,
  CompanyPart,
  CompanyPolicy,
  GetCompanyTextsUcDef,
} from '@u7-dev/domain/company';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { type Caller, type Identified, ok, type Trace } from 'dmg-core';
import {
  type ParsedInputOf,
  type UnitOfWork,
  UseCaseFromDef,
} from 'dmg-core/app';
import type { CompanyDeps } from '../../company.module';
import { companyOf } from '../company-access';

type Input = ParsedInputOf<typeof GetCompanyTextsUcDef>;
type Loaded = { readonly company: CompanyAr };
/** Кто руководит; open-polis не ответил — не знаем. */
type Fetched = { readonly leaderId: string | undefined };

export class GetCompanyTextsUc extends UseCaseFromDef<
  typeof GetCompanyTextsUcDef,
  CompanyDeps,
  Loaded,
  Identified,
  Fetched
> {
  constructor(deps: CompanyDeps, module: typeof CompanyModuleDef) {
    super(GetCompanyTextsUcDef, deps, module);
  }

  protected async load({ companyId }: Input) {
    const { companyRepo } = this.resolve;
    return ok({ company: await companyOf(companyRepo, companyId, this.now()) });
  }

  /** Отказ open-polis — не наш: свои тексты человек видит и без него. */
  protected override async fetch(
    { companyId }: Input,
    _loaded: Loaded,
    caller: Caller<Identified>,
    trace: Trace,
  ) {
    const polis = await this.call(
      GetPolisUcDef,
      { polisId: companyId },
      caller,
      trace,
    );
    return ok({ leaderId: polis.ok ? polis.value.leader.personId : undefined });
  }

  protected async execute(
    _input: Input,
    { company, leaderId }: Loaded & Fetched,
    _uow: UnitOfWork,
    caller: Caller<Identified>,
  ) {
    const text = (part: CompanyPart) => company.textOf(part, leaderId);
    const { canEditTexts } = CompanyPolicy.rules;
    return ok({
      invitation: text('invitation'),
      order: company.pageOf('order'),
      orderContact: company.pageOf('orderContact'),
      work: company.pageOf('work'),
      workContact: company.pageOf('workContact'),
      howWeWork: company.pageOf('howWeWork'),
      restorable: CompanyPart.options.filter((part) =>
        company.canRestore(part, leaderId),
      ),
      canEdit:
        leaderId !== undefined &&
        canEditTexts.evaluate(caller.subject(), { leaderId }).allowed,
    });
  }
}
