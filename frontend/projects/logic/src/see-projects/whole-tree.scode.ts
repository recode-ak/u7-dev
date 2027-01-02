import {
  GetProjectUcDef,
  ListNestedGoalsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  GoalCardScreenDef,
  ProjectCardScreenDef,
  ProjectListScreenDef,
  TaskCardScreenDef,
  WholeTreeScreenDef,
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
import { answered } from '../shared/answered';
import { unreadOf } from '../shared/deed-rows';
import type { NestedGoal } from '../shared/goal.types';
import { pageOf } from '../shared/page-of';
import type { ProjectsSource } from '../shared/projects-source.types';
import { carried } from '../shared/projects-view';
import { shownIf } from '../shared/shown-if';
import { OpenTree } from './open-tree';

type Screen = typeof WholeTreeScreenDef;
type Data = DataOf<Screen>;
type Params = ParamsOf<Screen>;
type Place = { readonly params: Params; readonly data: Data };
type Read = LoadContext<Screen, AppUser>['read'];

/** Порядок «Дел»: едет с человеком, пока он смотрит проекты. */
const viewOf = ({ projectId, page, ...view }: Params) => view;

const turn = ({ params }: Place, page: number) =>
  WholeTreeScreenDef.at({ ...params, page });

/** Проект и цель из «Текущих» открывает одна карточка, подписи — разные. */
const topOf = ({ params }: Place) =>
  ProjectCardScreenDef.at({ ...viewOf(params), projectId: params.projectId });

/** Код «Всего дерева»: открытое в проекте на любой глубине. */
export class WholeTreeScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    open: {
      done: ({ params, data: { deeds }, input: { id } }) => {
        const goalId = deeds.find((deed) => deed.id === id)?.goalId;
        return goalId === undefined
          ? TaskCardScreenDef.at({ ...carried(params), taskId: id })
          : GoalCardScreenDef.at({ ...carried(params), goalId, projectId: id });
      },
    },
    first: { done: (place) => turn(place, 1) },
    more: { done: (place) => turn(place, (place.data.page ?? 1) + 1) },
    toGoal: { done: topOf },
    toProject: { done: topOf },
    all: { done: ({ params }) => ProjectListScreenDef.at(viewOf(params)) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    first: shownIf(({ page = 1 }) => page > 1),
    more: shownIf(({ more }) => more === true),
    toGoal: shownIf(({ current }) => current === true),
    toProject: shownIf(({ current }) => current !== true),
  };

  override async load({
    params: { projectId, page },
    read,
    context: { subject },
  }: LoadContext<Screen, AppUser>): Promise<Result<Data, DomainError>> {
    const { polisId } = this.source;
    const [found, nested, listed] = await Promise.all([
      read(GetProjectUcDef, { projectId }),
      read(ListNestedGoalsUcDef, { polisId }),
      read(ListTasksUcDef, { polisId }),
    ]);
    const project = answered(this.source, 'проект', found);
    const about = project && {
      name: project.name,
      ...(project.current ? { current: true as const } : {}),
    };
    if (project !== undefined && project.state !== 'open') {
      return ok({ ...about, closed: project.state, deeds: [] });
    }
    const goals = answered(this.source, 'цели полиса', nested);
    const tasks = answered(this.source, 'задачи полиса', listed);
    const tree = new OpenTree(goals ?? [], tasks ?? []);
    const forks = tree.forks(projectId);
    const plans = await this.plansOf(read, forks);
    const rows = tree.rows(projectId, plans, subject?.uuid);
    const { items, place } = pageOf(rows, { page });
    const inside = items[0]?.path ?? [];
    return ok({
      ...about,
      deeds: items.map(({ deed }) => deed),
      ...(inside.length === 0 ? {} : { inside: [...inside] }),
      ...place,
      ...unreadOf(plans.size < forks.length ? undefined : goals, tasks),
    });
  }

  private async plansOf(
    read: Read,
    ids: readonly string[],
  ): Promise<ReadonlyMap<string, readonly NestedGoal[]>> {
    const plans = await Promise.all(
      ids.map(async (goalId) => {
        const found = await read(ListNestedGoalsUcDef, { goalId });
        return [goalId, answered(this.source, 'порядок целей', found)] as const;
      }),
    );
    return new Map(
      plans.flatMap(([id, plan]) => (plan === undefined ? [] : [[id, plan]])),
    );
  }
}
