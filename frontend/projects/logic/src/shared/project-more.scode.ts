import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import {
  DaySummariesScreenDef,
  EditProjectScreenDef,
  GoalListScreenDef,
  ProjectCardScreenDef,
  ProjectHistoryScreenDef,
  ProjectListScreenDef,
  type ProjectMoreScreenDef,
  ProjectWorkScreenDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  type AvailabilityFns,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { answered } from './answered';
import { Calendar } from './calendar';
import type { ProjectsSource } from './projects-source.types';
import { carried } from './projects-view';
import { shownIf } from './shown-if';

type Screen = typeof ProjectMoreScreenDef;

const readable = shownIf(({ name }: DataOf<Screen>) => name !== undefined);

/** Код «Ещё о проекте»: порядок списка едет дальше и возвращается с человеком. */
export class ProjectMoreScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
    days: {
      done: ({ params: { projectId } }) =>
        DaySummariesScreenDef.at({ projectId }),
    },
    work: {
      done: ({ params: { projectId } }) =>
        ProjectWorkScreenDef.at({ projectId, period: 'week' }),
    },
    history: {
      done: ({ params: { projectId } }) =>
        ProjectHistoryScreenDef.at({ projectId }),
    },
    goals: {
      done: ({ params: { projectId, ...view } }) =>
        GoalListScreenDef.at({ goalId: projectId, ...carried(view) }),
    },
    edit: { done: ({ params }) => EditProjectScreenDef.at(params) },
    toProject: { done: ({ params }) => ProjectCardScreenDef.at(params) },
    all: {
      done: ({ params: { projectId: _, ...view } }) =>
        ProjectListScreenDef.at(view),
    },
  };

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    days: readable,
    work: readable,
    history: readable,
    goals: shownIf(({ hasGoals }) => hasGoals),
    edit: shownIf(({ canEdit }) => canEdit),
  };

  override async load({
    params: { projectId },
    read,
    context,
  }: LoadContext<Screen>): Promise<Result<DataOf<Screen>, DomainError>> {
    const { polisId: companyId, clock } = this.source;
    const [found, may] = await Promise.all([
      read(GetProjectUcDef, { projectId }),
      read(GetProjectRightsUcDef, { companyId, projectId }),
    ]);
    const project = answered(this.source, 'проект', found);
    const rights = answered(this.source, 'права на проекты', may);
    if (project === undefined) return ok({ hasGoals: false, canEdit: false });
    const { name, polis, customer, result, due, dueMoves } = project;
    return ok({
      name,
      customer: customer ?? polis.name,
      result,
      ...(due === undefined
        ? {}
        : { due: new Calendar(context, clock()).day(due) }),
      ...(dueMoves === 0 ? {} : { dueMoves }),
      ...(project.current ? { current: true as const } : {}),
      hasGoals: project.goals !== undefined,
      canEdit: rights?.canEdit === true,
    });
  }
}
