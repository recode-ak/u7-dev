import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ListProjectsUcDef,
} from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  ClosedDeedsScreenDef,
  CurrentDeedsScreenDef,
  HaveTaskScreenDef,
  NewProjectScreenDef,
  ProjectCardScreenDef,
  ProjectListScreenDef,
  ProjectMoreScreenDef,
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
import { closedButton } from './closed-deeds';
import { DeedTree } from './deed-tree';
import { inOrder } from './in-order';
import { openDeed } from './open-deed';
import { ownProjects } from './own-projects';
import type { ProjectsSource } from './projects-source.types';
import { carried } from './projects-view';
import { readInside } from './read-inside';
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
  const { name, polis, state, due, manager, managerLeft, closed } = project;
  return {
    name,
    company: polis.name,
    state,
    ...(due === undefined ? {} : { due: calendar.day(due) }),
    ...(manager.name === undefined ? {} : { manager: manager.name }),
    managerLeft,
    ...(closed === undefined ? {} : { closed: calendar.at(closed.at) }),
    ...(closed?.reason === undefined ? {} : { reason: closed.reason.text }),
  };
};

/** Порядок списка: едет с человеком, пока он смотрит проекты. */
const viewOf = ({ projectId, page, ...view }: Params) => view;

/** Тот же проект, другая страница дел. */
const turn = ({ params, data: { projectId } }: Place, page: number) =>
  ProjectCardScreenDef.at({
    ...params,
    ...(projectId === undefined ? {} : { projectId }),
    page,
  });

const opened = shownIf(({ projectId }: Data) => projectId !== undefined);

/** Код карточки проекта: сам проект и дерево открытых дел внутри. */
export class ProjectCardScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    open: {
      done: ({ params, data: { deeds }, input: { id } }) =>
        openDeed(deeds, id, viewOf(params)),
    },
    first: { done: (place) => turn(place, 1) },
    more: { done: (place) => turn(place, (place.data.page ?? 1) + 1) },
    closed: {
      done: ({ params, data: { projectId, current } }) =>
        projectId === undefined
          ? ProjectListScreenDef.at(viewOf(params))
          : ClosedDeedsScreenDef.at({
              ...carried(viewOf(params)),
              projectId,
              ...(current ? { current } : {}),
            }),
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
    closed: shownIf(({ hasClosed }) => hasClosed === true),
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
    const [found, may, inside] = await Promise.all([
      projectId === undefined
        ? undefined
        : read(GetProjectUcDef, { projectId }),
      read(GetProjectRightsUcDef, { companyId: polisId }),
      projectId === undefined ? undefined : readInside(this.source, read),
    ]);
    const { canStart = false, isMember = false } =
      answered(this.source, 'права на проекты', may) ?? {};
    const seen = { empty, canStart, isMember };
    if (!projectId || !found || !inside) return ok(seen);
    const project = answered(this.source, 'проект', found);
    if (project === undefined) return ok({ ...seen, projectId });
    const tree = new DeedTree(inside, context.subject?.uuid);
    const calendar = new Calendar(context, clock());
    return ok({
      ...seen,
      projectId,
      project: card(project, calendar),
      ...(project.current ? { current: true as const } : {}),
      ...tree.page(tree.inside(projectId), params.page),
      ...tree.missing,
      ...closedButton(inside, projectId, calendar, tree),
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
}
