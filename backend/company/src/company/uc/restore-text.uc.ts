import {
  type CompanyModuleDef,
  RestoreTextUcDef,
} from '@u7-dev/domain/company';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { type Caller, type Identified, ok, type Trace } from 'dmg-core';
import {
  type ParsedInputOf,
  type UnitOfWork,
  UseCaseFromDef,
} from 'dmg-core/app';
import type { CompanyDeps } from '../../company.module';
import {
  type CompanyAccess,
  companyAccess,
  companyOf,
} from '../company-access';

type Input = ParsedInputOf<typeof RestoreTextUcDef>;

export class RestoreTextUc extends UseCaseFromDef<
  typeof RestoreTextUcDef,
  CompanyDeps,
  CompanyAccess
> {
  constructor(deps: CompanyDeps, module: typeof CompanyModuleDef) {
    super(RestoreTextUcDef, deps, module);
  }

  protected async load(
    { companyId }: Input,
    caller: Caller<Identified>,
    trace: Trace,
  ) {
    return companyAccess(
      () => companyOf(this.resolve.companyRepo, companyId, this.now()),
      () =>
        // biome-ignore lint/plugin: API-07 — кто руководит, нужно праву
        this.call(GetPolisUcDef, { polisId: companyId }, caller, trace),
    );
  }

  protected async execute(
    { part }: Input,
    { company }: CompanyAccess,
    uow: UnitOfWork,
    caller: Caller<Identified>,
  ) {
    const author = this.subject(caller).uuid;
    const restored = company.restore(part, author, this.now());
    if (!restored.ok) return restored;
    uow.register(company, this.resolve.companyRepo);
    return ok({});
  }
}
