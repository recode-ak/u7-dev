import {
  GetProjectUcDef,
  ListProjectsUcDef,
} from '@u7-dev/domain/projects/contract';
import {
  OrderContactScreenDef,
  ProjectCardScreenDef,
  ProjectListScreenDef,
  ProjectWorkScreenDef,
} from '@u7-dev/ui';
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
import { inOrder } from '../shared/in-order';
import { projectFacts } from '../shared/project-facts';
import type { ProjectsSource } from '../shared/projects-source.types';

type Screen = typeof ProjectCardScreenDef;

const card = (
  project: OutputOf<typeof GetProjectUcDef>,
  calendar: Calendar,
): NonNullable<DataOf<Screen>['project']> => {
  const { result, manager, managerLeft, dueMoves, closed, stages } = project;
  return {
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
  };
};

const place = (projectId: string | undefined) =>
  projectId === undefined ? {} : { projectId };

const shownIf =
  (seen: (data: DataOf<Screen>) => boolean) =>
  ({ data }: { readonly data: DataOf<Screen> }) =>
    seen(data) ? Availability.yes() : Availability.hidden();

/** Код страницы проекта: сам проект и соседи по списку. */
export class ProjectCardScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
    work: {
      done: ({ data: { projectId } }) =>
        projectId === undefined
          ? ProjectListScreenDef.at({})
          : ProjectWorkScreenDef.at({ projectId, period: 'week' }),
    },
    previous: {
      done: ({ data }) => ProjectCardScreenDef.at(place(data.previous)),
    },
    next: { done: ({ data }) => ProjectCardScreenDef.at(place(data.next)) },
    list: { done: () => ProjectListScreenDef.at({}) },
    talkOrder: { done: () => OrderContactScreenDef.at({}) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    work: shownIf(({ project }) => project !== undefined),
    previous: shownIf(({ previous }) => previous !== undefined),
    next: shownIf(({ next }) => next !== undefined),
    list: shownIf(
      ({ projectId, project, previous, next }) =>
        previous !== undefined ||
        next !== undefined ||
        // Не открылся или его больше нет: путь дальше — через список.
        (projectId !== undefined && project === undefined),
    ),
  };

  override async load({
    params,
    read,
    context,
  }: LoadContext<Screen>): Promise<Result<DataOf<Screen>, DomainError>> {
    const { polisId, clock } = this.source;
    const found = answered(
      this.source,
      'проекты',
      await read(ListProjectsUcDef, { polisId }),
    );
    const ids = inOrder(found ?? []).map(({ projectId }) => projectId);
    const projectId = params.projectId ?? ids[0];
    if (projectId === undefined) return ok({ empty: found !== undefined });
    const project = answered(
      this.source,
      'проект',
      await read(GetProjectUcDef, { projectId }),
    );
    const index = ids.indexOf(projectId);
    const previous = index > 0 ? ids[index - 1] : undefined;
    const next = index < 0 ? undefined : ids[index + 1];
    return ok({
      empty: false,
      projectId,
      ...(previous === undefined ? {} : { previous }),
      ...(next === undefined ? {} : { next }),
      ...(project === undefined
        ? {}
        : { project: card(project, new Calendar(context, clock())) }),
    });
  }
}
