import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import { type ProjectCardScreenDef, ProjectWorkScreenDef } from '@u7-dev/ui';
import { type DomainError, type OutputOf, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  Availability,
  type AvailabilityFns,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { answered } from '../shared/answered';
import { Calendar } from '../shared/calendar';
import { projectFacts } from '../shared/project-facts';
import type { ProjectsSource } from '../shared/projects-source.types';

type Screen = typeof ProjectCardScreenDef;

const card = (
  project: OutputOf<typeof GetProjectUcDef>,
  calendar: Calendar,
): DataOf<Screen> => {
  const { result, manager, managerLeft, dueMoves, closed, stages } = project;
  return {
    project: {
      ...projectFacts(project, calendar),
      result,
      ...(manager.name === undefined ? {} : { manager: manager.name }),
      managerLeft,
      dueMoves,
      ...(closed === undefined ? {} : { closed: calendar.at(closed.at) }),
      ...(closed?.reason === undefined ? {} : { reason: closed.reason.text }),
      parts: stages.map(({ name, state, due }) => ({
        name,
        state,
        ...(due === undefined ? {} : { due: calendar.day(due) }),
      })),
    },
  };
};

/** Код страницы проекта. */
export class ProjectCardScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
    work: {
      done: ({ params: { projectId } }) =>
        ProjectWorkScreenDef.at({ projectId, period: 'week' }),
    },
  };

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    work: ({ data }) =>
      data.project === undefined ? Availability.hidden() : Availability.yes(),
  };

  override async load({
    params: { projectId },
    read,
    context,
  }: LoadContext<Screen>): Promise<Result<DataOf<Screen>, DomainError>> {
    const project = answered(
      this.source,
      'проект',
      await read(GetProjectUcDef, { projectId }),
    );
    if (project === undefined) return ok({});
    return ok(card(project, new Calendar(context, this.source.clock())));
  }
}
