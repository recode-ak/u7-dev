import {
  type CompanyModuleDef,
  CompanyPolicy,
  GetProjectRightsUcDef,
} from '@u7-dev/domain/company';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import {
  type Caller,
  type Identified,
  type OutputOf,
  ok,
  type Trace,
} from 'dmg-core';
import {
  type ParsedInputOf,
  type UnitOfWork,
  UseCaseFromDef,
} from 'dmg-core/app';
import type { CompanyDeps } from '../../company.module';

type Input = ParsedInputOf<typeof GetProjectRightsUcDef>;
/** Кто руководит и что за проект; open-polis не ответил — не знаем. */
type Fetched = {
  readonly leaderId: string | undefined;
  readonly project: OutputOf<typeof GetProjectUcDef> | undefined;
};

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
    { companyId: polisId, projectId }: Input,
    _loaded: undefined,
    caller: Caller<Identified>,
    trace: Trace,
  ) {
    const [polis, project] = await Promise.all([
      this.call(GetPolisUcDef, { polisId }, caller, trace),
      projectId === undefined
        ? undefined
        : this.call(GetProjectUcDef, { projectId }, caller, trace),
    ]);
    return ok({
      leaderId: polis.ok ? polis.value.leader.personId : undefined,
      project: project?.ok ? project.value : undefined,
    });
  }

  protected async execute(
    { companyId }: Input,
    { leaderId, project }: Fetched,
    _uow: UnitOfWork,
    caller: Caller<Identified>,
  ) {
    if (leaderId === undefined) return ok({});
    const { canStartProject, canEditProject } = CompanyPolicy.rules;
    const subject = caller.subject();
    const canStart = canStartProject.evaluate(subject, { leaderId }).allowed;
    if (project === undefined) return ok({ canStart });
    const { state, polis, manager, managerLeft } = project;
    return ok({
      canStart,
      canEdit:
        state === 'open' &&
        polis.polisId === companyId &&
        canEditProject.evaluate(subject, {
          leaderId,
          managerId: manager.personId,
          managerLeft,
        }).allowed,
    });
  }
}
