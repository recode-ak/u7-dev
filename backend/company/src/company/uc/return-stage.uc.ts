import {
  type CompanyModuleDef,
  type CompanyStageCtx,
  ReturnStageUcDef,
} from '@u7-dev/domain/company';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import {
  ReturnStageUcDef as ExternalReturnStageUcDef,
  GetProjectUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import { type Caller, type Identified, ok, type Trace } from 'dmg-core';
import { type ParsedInputOf, UseCaseFromDef } from 'dmg-core/app';
import type { CompanyDeps } from '../../company.module';
import { beforeWrite, ofWrite } from '../write-outcome';

type Input = ParsedInputOf<typeof ReturnStageUcDef>;

export class ReturnStageUc extends UseCaseFromDef<
  typeof ReturnStageUcDef,
  CompanyDeps,
  CompanyStageCtx,
  Identified,
  object
> {
  constructor(deps: CompanyDeps, module: typeof CompanyModuleDef) {
    super(ReturnStageUcDef, deps, module);
  }

  protected async load(
    { companyId: polisId, projectId }: Input,
    caller: Caller<Identified>,
    trace: Trace,
  ) {
    const [polis, project] = await Promise.all([
      // biome-ignore lint/plugin: API-07 — кто координатор, нужно праву
      this.call(GetPolisUcDef, { polisId }, caller, trace),
      // biome-ignore lint/plugin: API-07 — чей проект, нужно праву
      this.call(GetProjectUcDef, { projectId }, caller, trace),
    ]);
    if (!polis.ok) return beforeWrite(polis);
    if (!project.ok) return beforeWrite(project);
    // Чужой проект: наш координатор ему никто.
    if (project.value.polis.polisId !== polisId) {
      return ProjectErrors.NOT_FOUND.err({ projectId });
    }
    const { acceptor, ownPolisId } = project.value;
    return ok({
      leaderId: polis.value.leader.personId,
      acceptorId: acceptor?.personId,
      ownPolisId,
    });
  }

  /** Запись — у open-polis, своей нет. */
  protected override async fetch(
    { companyId: _, ...decision }: Input,
    _loaded: CompanyStageCtx,
    caller: Caller<Identified>,
    trace: Trace,
  ) {
    const sent = await this.call(
      ExternalReturnStageUcDef,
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
