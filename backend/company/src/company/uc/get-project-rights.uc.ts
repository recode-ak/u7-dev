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
  readonly memberIds: readonly string[];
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
      memberIds: polis.ok
        ? polis.value.members.map(({ person }) => person.personId)
        : [],
      project: project?.ok ? project.value : undefined,
    });
  }

  protected async execute(
    { companyId }: Input,
    { leaderId, memberIds, project }: Fetched,
    _uow: UnitOfWork,
    caller: Caller<Identified>,
  ) {
    if (leaderId === undefined) return ok({});
    const { canStartProject, canEditProject, canAcceptGoal } =
      CompanyPolicy.rules;
    const subject = caller.subject();
    const canStart = canStartProject.evaluate(subject, { leaderId }).allowed;
    const uuid = subject?.uuid;
    const isMember =
      uuid !== undefined && (uuid === leaderId || memberIds.includes(uuid));
    if (project === undefined) return ok({ isMember, canStart });
    const { state, polis, manager, managerLeft, nested } = project;
    const acceptors = nested?.acceptors ?? [];
    const ours = state === 'open' && polis.polisId === companyId;
    return ok({
      isMember,
      canStart,
      canAccept:
        ours &&
        canAcceptGoal.evaluate(subject, {
          acceptorIds: acceptors.map(({ personId }) => personId),
        }).allowed,
      canEdit:
        ours &&
        canEditProject.evaluate(subject, {
          leaderId,
          managerId: manager.personId,
          managerLeft,
        }).allowed,
    });
  }
}
