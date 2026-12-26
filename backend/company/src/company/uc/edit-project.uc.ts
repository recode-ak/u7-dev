import {
  type CompanyModuleDef,
  type CompanyProjectCtx,
  EditProjectUcDef,
} from '@u7-dev/domain/company';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import {
  ChangeProjectUcDef,
  GetProjectUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import { type Caller, type Identified, ok, type Trace } from 'dmg-core';
import { type ParsedInputOf, UseCaseFromDef } from 'dmg-core/app';
import type { CompanyDeps } from '../../company.module';
import { beforeWrite, ofWrite } from '../write-outcome';

type Input = ParsedInputOf<typeof EditProjectUcDef>;

export class EditProjectUc extends UseCaseFromDef<
  typeof EditProjectUcDef,
  CompanyDeps,
  CompanyProjectCtx,
  Identified,
  object
> {
  constructor(deps: CompanyDeps, module: typeof CompanyModuleDef) {
    super(EditProjectUcDef, deps, module);
  }

  protected async load(
    { companyId: polisId, projectId }: Input,
    caller: Caller<Identified>,
    trace: Trace,
  ) {
    const [polis, project] = await Promise.all([
      // biome-ignore lint/plugin: API-07 — кто координатор, нужно праву
      this.call(GetPolisUcDef, { polisId }, caller, trace),
      // biome-ignore lint/plugin: API-07 — кто ведёт проект, нужно праву
      this.call(GetProjectUcDef, { projectId }, caller, trace),
    ]);
    if (!polis.ok) return beforeWrite(polis);
    if (!project.ok) return beforeWrite(project);
    const { manager, managerLeft } = project.value;
    // Чужой проект: наш координатор ему никто.
    if (project.value.polis.polisId !== polisId) {
      return ProjectErrors.NOT_FOUND.err({ projectId });
    }
    return ok({
      leaderId: polis.value.leader.personId,
      managerId: manager.personId,
      managerLeft,
    });
  }

  /** Запись — у open-polis, своей нет. */
  protected override async fetch(
    { companyId: _, ...change }: Input,
    _loaded: CompanyProjectCtx,
    caller: Caller<Identified>,
    trace: Trace,
  ) {
    const changed = await this.call(ChangeProjectUcDef, change, caller, trace);
    return changed.ok ? ok({}) : ofWrite(changed, 'projects');
  }

  protected async execute() {
    return ok({});
  }
}
