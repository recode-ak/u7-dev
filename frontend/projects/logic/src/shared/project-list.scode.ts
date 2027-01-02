import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { ListProjectsUcDef } from '@u7-dev/domain/projects/contract';
import {
  HaveTaskScreenDef,
  NewProjectScreenDef,
  ProjectCardScreenDef,
  ProjectListScreenDef,
  ProjectOptionsScreenDef,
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
import { inOrder } from './in-order';
import { namedLine } from './named-line';
import { ownProjects } from './own-projects';
import { pageOf } from './page-of';
import { projectWords } from './project-words';
import type { ProjectsSource } from './projects-source.types';
import { shownIf } from './shown-if';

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

/** Код «Дел»: проекты по выбранному порядку и чего ждут их цели. */
export class ProjectListScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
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

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    first: shownIf(({ page = 1 }) => page > 1),
    more: shownIf(({ more }) => more === true),
    start: shownIf(({ canStart }) => canStart),
    wantOrder: shownIf(({ isMember }) => !isMember),
    options: shownIf(({ projects }: Data) => projects.length > 0),
  };

  override async load({
    params: { order, closed = false, page },
    read,
  }: LoadContext<Screen>): Promise<Result<Data, DomainError>> {
    const { polisId } = this.source;
    const [may, polis, listed] = await Promise.all([
      read(GetProjectRightsUcDef, { companyId: polisId }),
      read(GetPolisUcDef, { polisId }),
      read(ListProjectsUcDef, { polisId }),
    ]);
    const { canStart = false, isMember = false } =
      answered(this.source, 'права на проекты', may) ?? {};
    const company = answered(this.source, 'компания', polis)?.name;
    const found = answered(this.source, 'проекты', listed);
    const common = {
      canStart,
      isMember,
      ...(company === undefined ? {} : { company }),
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
}
