import {
  type CompanyModuleDef,
  CompanyPolicy,
  GetProjectRightsUcDef,
} from '@u7-dev/domain/company';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { type Caller, type Identified, ok, type Trace } from 'dmg-core';
import {
  type ParsedInputOf,
  type UnitOfWork,
  UseCaseFromDef,
} from 'dmg-core/app';
import type { CompanyDeps } from '../../company.module';

type Input = ParsedInputOf<typeof GetProjectRightsUcDef>;
/** Кто руководит; open-polis не ответил — не знаем. */
type Fetched = { readonly leaderId: string | undefined };

export class GetProjectRightsUc extends UseCaseFromDef<
  typeof GetProjectRightsUcDef,
  CompanyDeps,
  undefined,
  Identified,
  Fetched
> {
  constructor(deps: CompanyDeps, module: typeof CompanyModuleDef) {
    super(GetProjectRightsUcDef, deps, module);
  }

  protected async load() {
    return ok(undefined);
  }

  protected override async fetch(
    { companyId: polisId }: Input,
    _loaded: undefined,
    caller: Caller<Identified>,
    trace: Trace,
  ) {
    const polis = await this.call(GetPolisUcDef, { polisId }, caller, trace);
    return ok({ leaderId: polis.ok ? polis.value.leader.personId : undefined });
  }

  protected async execute(
    _input: Input,
    { leaderId }: Fetched,
    _uow: UnitOfWork,
    caller: Caller<Identified>,
  ) {
    const { canStartProject } = CompanyPolicy.rules;
    return ok({
      canStart:
        leaderId !== undefined &&
        canStartProject.evaluate(caller.subject(), { leaderId }).allowed,
    });
  }
}
