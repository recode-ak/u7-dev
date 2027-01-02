import type { AppUser } from '@u7-dev/kernel';
import {
  ClosedDeedsScreenDef,
  GoalCardScreenDef,
  ProjectCardScreenDef,
  ProjectListScreenDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  type AvailabilityFns,
  type DataOf,
  type LoadContext,
  type ParamsOf,
  ScreenCode,
} from 'dmg-ui';
import { Calendar } from '../shared/calendar';
import { closedInside } from '../shared/closed-deeds';
import { DeedTree } from '../shared/deed-tree';
import { openDeed } from '../shared/open-deed';
import type { ProjectsSource } from '../shared/projects-source.types';
import { carried, projectsView } from '../shared/projects-view';
import { readInside } from '../shared/read-inside';
import { shownIf } from '../shared/shown-if';

type Screen = typeof ClosedDeedsScreenDef;
type Data = DataOf<Screen>;
type Params = ParamsOf<Screen>;
type Place = { readonly params: Params; readonly data: Data };
type Inside = Awaited<ReturnType<typeof readInside>>;

const turn = ({ params }: Place, page: number) =>
  ClosedDeedsScreenDef.at({ ...params, page });

/** Проект и цель из «Текущих» открывает одна карточка. */
const topOf = ({ params }: Place) =>
  ProjectCardScreenDef.at({
    ...projectsView(params),
    projectId: params.projectId,
  });

/** Имя места говорит всё, что в нём лежит: отдельного чтения ради него нет. */
const nameOf = ({ goals = [], tasks = [] }: Inside, id: string) =>
  goals.find(({ goalId }) => goalId === id)?.within.at(-1)?.name ??
  tasks.find(({ goal }) => goal?.projectId === id)?.goal?.name ??
  goals.find(({ projectId }) => projectId === id)?.name;

const kindOf = ({ goalId, current }: Params) =>
  goalId === undefined && !current ? 'project' : 'goal';

/** Код «Закрытых». */
export class ClosedDeedsScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    open: {
      done: ({ params, data: { deeds }, input: { id } }) =>
        openDeed(deeds, id, projectsView(params)),
    },
    first: { done: (place) => turn(place, 1) },
    more: { done: (place) => turn(place, (place.data.page ?? 1) + 1) },
    toGoal: {
      done: (place) => {
        const { goalId, projectId, ...rest } = place.params;
        return goalId === undefined
          ? topOf(place)
          : GoalCardScreenDef.at({
              ...carried(projectsView(rest)),
              goalId,
              projectId,
            });
      },
    },
    toProject: { done: topOf },
    all: {
      done: ({ params }) => ProjectListScreenDef.at(projectsView(params)),
    },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    first: shownIf(({ page = 1 }) => page > 1),
    more: shownIf(({ more }) => more === true),
    toGoal: shownIf(({ place }) => place.kind === 'goal'),
    toProject: shownIf(({ place }) => place.kind === 'project'),
  };

  override async load({
    params,
    read,
    context,
  }: LoadContext<Screen, AppUser>): Promise<Result<Data, DomainError>> {
    const { projectId, page } = params;
    const inside = await readInside(this.source, read);
    const tree = new DeedTree(inside, context.subject?.uuid);
    const calendar = new Calendar(context, this.source.clock());
    const name = nameOf(inside, projectId);
    return ok({
      place: { kind: kindOf(params), ...(name === undefined ? {} : { name }) },
      ...tree.page(closedInside(inside, projectId, calendar), page),
      ...tree.missing,
    });
  }
}
