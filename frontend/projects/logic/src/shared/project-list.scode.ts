import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import {
  GetCurrentUcDef,
  ListProjectsUcDef,
} from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  CurrentDeedsScreenDef,
  HaveTaskScreenDef,
  NewProjectScreenDef,
  ProjectCardScreenDef,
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
import { currentDeeds } from './current-deeds';
import { inOrder } from './in-order';
import { namedLine } from './named-line';
import { ownProjects } from './own-projects';
import { pageOf } from './page-of';
import { projectWords } from './project-words';
import type { ProjectsSource } from './projects-source.types';
import { shownIf } from './shown-if';
import { readWaitingDeeds } from './waiting-deeds';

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

/** Сколько ждущих дел видно сразу; остальные — на своём экране. */
const FIRST = 3;

/**
 * Ждущие дела — началом и числом. Не ответили цели или задачи — ни того ни
 * другого: неполное число соврало бы.
 */
const waitingOf = ({
  deeds,
  unread,
}: Awaited<ReturnType<typeof readWaitingDeeds>>): {
  waiting?: NonNullable<Data['waiting']>;
  unread: NonNullable<Data['unread']>;
} => {
  if (unread.some((what) => what !== 'places')) return { unread: ['waiting'] };
  if (deeds.length === 0) return { unread: [] };
  const first = deeds.slice(0, FIRST).map(({ kind, name, alone, place }) => ({
    kind,
    name,
    words: alone,
    ...(place === undefined ? {} : { place }),
  }));
  return {
    waiting: { total: deeds.length, first },
    unread: first.every(({ place }) => place) ? [] : ['places'],
  };
};

/**
 * Код «Дел»: кого ждут, сколько дел вне проектов и проекты по выбранному
 * порядку.
 */
export class ProjectListScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    waiting: {
      done: ({ params }) => WaitingDeedsScreenDef.at(viewOf(params)),
    },
    current: {
      done: ({ params }) => CurrentDeedsScreenDef.at(viewOf(params)),
    },
    open: {
      done: ({ params, input }) =>
        ProjectCardScreenDef.at({ ...viewOf(params), ...input }),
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
    current: shownIf(({ current }) => current !== undefined),
    first: shownIf(({ page = 1 }) => page > 1),
    more: shownIf(({ more }) => more === true),
    start: shownIf(({ canStart }) => canStart),
    wantOrder: shownIf(({ isMember }) => !isMember),
    options: shownIf(({ projects }: Data) => projects.length > 0),
  };

  override async load({
    params: { order, closed = false, page },
    read,
    context: { subject },
  }: LoadContext<Screen, AppUser>): Promise<Result<Data, DomainError>> {
    const { polisId } = this.source;
    const [may, polis, listed, awaited, outside] = await Promise.all([
      read(GetProjectRightsUcDef, { companyId: polisId }),
      read(GetPolisUcDef, { polisId }),
      read(ListProjectsUcDef, { polisId }),
      readWaitingDeeds(this.source, read, subject?.uuid),
      read(GetCurrentUcDef, { polisId }),
    ]);
    const { canStart = false, isMember = false } =
      answered(this.source, 'права на проекты', may) ?? {};
    const company = answered(this.source, 'компания', polis)?.name;
    const found = answered(this.source, 'проекты', listed);
    const { waiting, unread } = waitingOf(awaited);
    const current = this.currentCount(outside);
    if (current === undefined) unread.push('current');
    const common = {
      canStart,
      isMember,
      ...(company === undefined ? {} : { company }),
      ...(waiting === undefined ? {} : { waiting }),
      ...(current ? { current } : {}),
      ...(unread.length === 0 ? {} : { unread }),
    };
    if (found === undefined)
      return ok({ ...common, readable: false, projects: [] });
    const all = inOrder(seen(ownProjects(found), closed), order);
    const { items, place } = pageOf(all, { page });
    return ok({
      ...common,
      readable: true,
      projects: items.map((project) => {
        const { projectId, name } = project;
        const number = all.indexOf(project) + 1;
        const words = projectWords(project);
        return {
          projectId,
          number,
          name,
          line: namedLine(name, undefined, `${number}. `),
          ...(words === undefined ? {} : { words }),
        };
      }),
      ...place,
    });
  }

  private currentCount(
    outside: Result<OutputOf<typeof GetCurrentUcDef>, DomainError>,
  ): number | undefined {
    const found = answered(this.source, '«Текущие»', outside);
    if (found === undefined) return undefined;
    const { goals, tasks } = currentDeeds(found);
    return goals.length + tasks.length;
  }
}
