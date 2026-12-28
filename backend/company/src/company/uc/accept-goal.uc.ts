import {
  AcceptGoalUcDef,
  type CompanyGoalCtx,
  type CompanyModuleDef,
} from '@u7-dev/domain/company';
import {
  AcceptGoalUcDef as ExternalAcceptGoalUcDef,
  GetProjectUcDef,
} from '@u7-dev/domain/projects/contract';
import { type Caller, type Identified, ok, type Trace } from 'dmg-core';
import { type ParsedInputOf, UseCaseFromDef } from 'dmg-core/app';
import type { CompanyDeps } from '../../company.module';
import { goalAccess } from '../goal-access';
import { ofWrite } from '../write-outcome';

type Input = ParsedInputOf<typeof AcceptGoalUcDef>;

export class AcceptGoalUc extends UseCaseFromDef<
  typeof AcceptGoalUcDef,
  CompanyDeps,
  CompanyGoalCtx,
  Identified,
  object
> {
  constructor(deps: CompanyDeps, module: typeof CompanyModuleDef) {
    super(AcceptGoalUcDef, deps, module);
  }

  protected async load(
    { companyId, projectId }: Input,
    caller: Caller<Identified>,
    trace: Trace,
  ) {
    return goalAccess(
      companyId,
      projectId,
      // biome-ignore lint/plugin: API-07 — чья цель и кто её принимает, нужно праву
      await this.call(GetProjectUcDef, { projectId }, caller, trace),
    );
  }

  /** Запись — у open-polis, своей нет. */
  protected override async fetch(
    { companyId: _, ...decision }: Input,
    _loaded: CompanyGoalCtx,
    caller: Caller<Identified>,
    trace: Trace,
  ) {
    const sent = await this.call(
      ExternalAcceptGoalUcDef,
      decision,
      caller,
      trace,
    );
    return sent.ok ? ok({}) : ofWrite(sent, 'projects');
  }

  protected async execute() {
    return ok({});
  }
}
