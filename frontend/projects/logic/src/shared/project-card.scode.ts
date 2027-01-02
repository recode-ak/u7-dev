import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ListNestedGoalsUcDef,
  ListProjectsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  CurrentDeedsScreenDef,
  DaySummariesScreenDef,
  GoalCardScreenDef,
  HaveTaskScreenDef,
  NewProjectScreenDef,
  ProjectCardScreenDef,
  ProjectListScreenDef,
  ProjectMoreScreenDef,
  TaskCardScreenDef,
  WholeTreeScreenDef,
} from '@u7-dev/ui';
import { type DomainError, type OutputOf, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  type AvailabilityFns,
  type DataOf,
  type LoadContext,
  type ParamsOf,
  ScreenCode,
} from 'dmg-ui';
import { answered } from './answered';
import { Calendar } from './calendar';
import { inOrder } from './in-order';
import { ownProjects } from './own-projects';
import { projectInside } from './project-deeds';
import { projectFacts } from './project-facts';
import type { ProjectsSource } from './projects-source.types';
import { carried } from './projects-view';
import { shownIf } from './shown-if';

type Screen = typeof ProjectCardScreenDef;
type Data = DataOf<Screen>;
type Params = ParamsOf<Screen>;
type Place = { readonly params: Params; readonly data: Data };
type Read = LoadContext<Screen, AppUser>['read'];
type Project = OutputOf<typeof GetProjectUcDef>;

const card = (
  project: Project,
  calendar: Calendar,
): NonNullable<Data['project']> => {
  const { polis, result, manager, managerLeft, dueMoves, closed } = project;
  return {
    ...projectFacts(project, calendar),
    company: polis.name,
    result,
    ...(manager.name === undefined ? {} : { manager: manager.name }),
    managerLeft,
    dueMoves,
    ...(closed === undefined ? {} : { closed: calendar.at(closed.at) }),
    ...(closed?.reason === undefined ? {} : { reason: closed.reason.text }),
  };
};

/** Порядок списка: едет с человеком, пока он смотрит проекты. */
const viewOf = ({ projectId, page, ...view }: Params) => view;

/** Тот же проект, другая страница целей. */
const turn = ({ params, data: { projectId } }: Place, page: number) =>
  ProjectCardScreenDef.at({
    ...params,
    ...(projectId === undefined ? {} : { projectId }),
    page,
  });

const opened = shownIf(({ projectId }: Data) => projectId !== undefined);

/** Код карточки проекта: сам проект и открытые дела внутри. */
export class ProjectCardScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    open: {
      done: ({ params, data: { projectId, deeds }, input: { id } }) =>
        projectId === undefined ||
        deeds?.find((deed) => deed.id === id)?.group === 'tasks'
          ? TaskCardScreenDef.at({ ...carried(params), taskId: id })
          : GoalCardScreenDef.at({
              ...carried(params),
              goalId: projectId,
              projectId: id,
            }),
    },
    first: { done: (place) => turn(place, 1) },
    more: { done: (place) => turn(place, (place.data.page ?? 1) + 1) },
    days: {
      done: ({ params, data: { projectId } }) =>
        projectId === undefined
          ? ProjectListScreenDef.at(viewOf(params))
          : DaySummariesScreenDef.at({ projectId }),
    },
    wholeTree: {
      done: ({ params, data: { projectId } }) =>
        projectId === undefined
          ? ProjectListScreenDef.at(viewOf(params))
          : WholeTreeScreenDef.at({ ...viewOf(params), projectId }),
    },
    about: {
      done: ({ params, data: { projectId } }) =>
        projectId === undefined
          ? ProjectListScreenDef.at(viewOf(params))
          : ProjectMoreScreenDef.at({ ...viewOf(params), projectId }),
    },
    current: {
      done: ({ params }) => CurrentDeedsScreenDef.at(viewOf(params)),
    },
    list: { done: ({ params }) => ProjectListScreenDef.at(viewOf(params)) },
    start: { done: () => NewProjectScreenDef.at({}) },
    wantOrder: { done: () => HaveTaskScreenDef.at({}) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    first: shownIf(({ page = 1 }) => page > 1),
    more: shownIf(({ more }) => more === true),
    days: shownIf(({ project }) => project !== undefined),
    wholeTree: shownIf(({ beyond }) => beyond === true),
    about: opened,
    current: shownIf(({ current }) => current === true),
    list: opened,
    // На карточке проекта — только о нём: завести и заказать — в списке.
    start: shownIf(
      ({ projectId, canStart }) => projectId === undefined && canStart,
    ),
    wantOrder: shownIf(
      ({ projectId, isMember }) => projectId === undefined && !isMember,
    ),
  };

  override async load({
    params,
    read,
    context,
  }: LoadContext<Screen, AppUser>): Promise<Result<Data, DomainError>> {
    const { polisId, clock } = this.source;
    const first =
      params.projectId === undefined
        ? await this.firstOf(read, params)
        : { projectId: params.projectId, empty: false };
    const { projectId, empty } = first;
    const [found, may] = await Promise.all([
      projectId === undefined
        ? undefined
        : read(GetProjectUcDef, { projectId }),
      read(GetProjectRightsUcDef, { companyId: polisId }),
    ]);
    const { canStart = false, isMember = false } =
      answered(this.source, 'права на проекты', may) ?? {};
    const seen = { empty, canStart, isMember };
    if (projectId === undefined || found === undefined) return ok(seen);
    const project = answered(this.source, 'проект', found);
    if (project === undefined) return ok({ ...seen, projectId });
    return ok({
      ...seen,
      projectId,
      project: card(project, new Calendar(context, clock())),
      ...(project.current ? { current: true as const } : {}),
      ...(project.state === 'open'
        ? await this.inside(read, project, {
            projectId,
            page: params.page,
            reader: context.subject?.uuid,
          })
        : {}),
    });
  }

  /** Проект не назван — первый на «Делах»: закрытый, только когда открытых нет. */
  private async firstOf(
    read: Read,
    { order }: Params,
  ): Promise<{ projectId?: string; empty: boolean }> {
    const found = answered(
      this.source,
      'проекты',
      await read(ListProjectsUcDef, { polisId: this.source.polisId }),
    );
    const [first] = inOrder(ownProjects(found ?? []), order);
    return first === undefined
      ? { empty: found !== undefined }
      : { projectId: first.projectId, empty: false };
  }

  private async inside(
    read: Read,
    { goals: count }: Project,
    place: Parameters<typeof projectInside>[2],
  ) {
    const [goals, tasks] = await Promise.all([
      // Целей не заводили — спрашивать не о чем.
      count === undefined
        ? ok([])
        : read(ListNestedGoalsUcDef, { goalId: place.projectId }),
      read(ListTasksUcDef, { polisId: this.source.polisId }),
    ]);
    return projectInside(
      answered(this.source, 'цели проекта', goals),
      answered(this.source, 'задачи проекта', tasks),
      place,
    );
  }
}
