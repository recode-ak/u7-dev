import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import {
  GetCurrentUcDef,
  ListAwaitingGoalsUcDef,
  ListProjectsUcDef,
} from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  HaveTaskScreenDef,
  NewProjectScreenDef,
  ProjectListScreenDef,
  ProjectOptionsScreenDef,
  WaitingDeedsScreenDef,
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
import { DeedTree } from './deed-tree';
import { inOrder } from './in-order';
import { openDeed } from './open-deed';
import { ownProjects } from './own-projects';
import type { ProjectsSource } from './projects-source.types';
import { readInside } from './read-inside';
import { shownIf } from './shown-if';
import { waitingCount } from './waiting-deeds';

type Screen = typeof ProjectListScreenDef;
type Data = DataOf<Screen>;
type Params = ParamsOf<Screen>;
type Place = { readonly params: Params; readonly data: Data };
type Project = OutputOf<typeof ListProjectsUcDef>[number];

/** Порядок и закрытые; страница — только этого списка. */
const viewOf = ({ page, ...view }: Params) => view;

const turn = ({ params }: Place, page: number) =>
  ProjectListScreenDef.at({ ...params, page });

/** Открытых нет — закрытые: пустой экран соврал бы. */
const seen = (projects: readonly Project[], closed: boolean) => {
  const open = projects.filter(({ state }) => state === 'open');
  return closed || open.length === 0 ? projects : open;
};

/** Код «Дел»: «Текущие» и проекты по выбранному порядку — одним деревом. */
export class ProjectListScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    waiting: {
      done: ({ params }) => WaitingDeedsScreenDef.at(viewOf(params)),
    },
    open: {
      done: ({ params, data: { deeds }, input: { id } }) =>
        openDeed(deeds, id, viewOf(params)),
    },
    first: { done: (place) => turn(place, 1) },
    more: { done: (place) => turn(place, (place.data.page ?? 1) + 1) },
    start: { done: () => NewProjectScreenDef.at({}) },
    wantOrder: { done: () => HaveTaskScreenDef.at({}) },
    options: {
      done: ({ params }) => ProjectOptionsScreenDef.at(viewOf(params)),
    },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    waiting: shownIf(({ waiting }) => waiting !== undefined),
    first: shownIf(({ page = 1 }) => page > 1),
    more: shownIf(({ more }) => more === true),
    start: shownIf(({ canStart }) => canStart),
    wantOrder: shownIf(({ isMember }) => !isMember),
    options: shownIf(
      ({ deeds }: Data) =>
        deeds?.some(({ kind }) => kind === 'project') === true,
    ),
  };

  override async load({
    params: { order, closed = false, page },
    read,
    context: { subject },
  }: LoadContext<Screen, AppUser>): Promise<Result<Data, DomainError>> {
    const { polisId } = this.source;
    const [may, polis, listed, awaiting, outside, inside] = await Promise.all([
      read(GetProjectRightsUcDef, { companyId: polisId }),
      read(GetPolisUcDef, { polisId }),
      read(ListProjectsUcDef, { polisId }),
      read(ListAwaitingGoalsUcDef, { polisId }),
      read(GetCurrentUcDef, { polisId }),
      readInside(this.source, read),
    ]);
    const { canStart = false, isMember = false } =
      answered(this.source, 'права на проекты', may) ?? {};
    const company = answered(this.source, 'компания', polis)?.name;
    const found = answered(this.source, 'проекты', listed);
    const submitted = answered(this.source, 'сданные цели', awaiting);
    const current = answered(this.source, '«Текущие»', outside);
    const tree = new DeedTree(inside, subject?.uuid);
    // Не ответили цели или задачи — числа нет: неполное соврало бы.
    const waiting =
      submitted === undefined || inside.tasks === undefined
        ? undefined
        : waitingCount({ goals: submitted, tasks: inside.tasks });
    const errands =
      current === undefined ? undefined : tree.current(polisId, current);
    const unread = [
      ...(waiting === undefined ? (['waiting'] as const) : []),
      ...(current === undefined ? (['current'] as const) : []),
      ...tree.unread,
    ];
    return ok({
      canStart,
      isMember,
      readable: found !== undefined,
      ...(company === undefined ? {} : { company }),
      ...(waiting ? { waiting } : {}),
      ...(unread.length === 0 ? {} : { unread }),
      ...tree.page(
        [
          ...(errands === undefined || errands.inside.length === 0
            ? []
            : [errands]),
          ...inOrder(seen(ownProjects(found ?? []), closed), order).map(
            (project) => tree.project(project),
          ),
        ],
        page,
      ),
    });
  }
}
