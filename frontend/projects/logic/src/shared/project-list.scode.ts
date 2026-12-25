import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { ListProjectsUcDef } from '@u7-dev/domain/projects/contract';
import {
  HaveTaskScreenDef,
  NewProjectScreenDef,
  ProjectCardScreenDef,
  type ProjectListScreenDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  Availability,
  type AvailabilityFns,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { answered } from './answered';
import { inOrder } from './in-order';
import type { ProjectsSource } from './projects-source.types';

type Screen = typeof ProjectListScreenDef;

/** Код «Проектов»: открытые сверху, внутри — в порядке заведения. */
export class ProjectListScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
    open: {
      done: ({ params, input }) =>
        ProjectCardScreenDef.at({ ...params, ...input }),
    },
    start: { done: () => NewProjectScreenDef.at({}) },
    wantOrder: { done: () => HaveTaskScreenDef.at({}) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    start: ({ data }) =>
      data.canStart ? Availability.yes() : Availability.hidden(),
    wantOrder: ({ data }) =>
      data.isMember ? Availability.hidden() : Availability.yes(),
  };

  override async load({
    params: { order },
    read,
  }: LoadContext<Screen>): Promise<Result<DataOf<Screen>, DomainError>> {
    const { polisId } = this.source;
    const rights = await read(GetProjectRightsUcDef, { companyId: polisId });
    const { canStart = false, isMember = false } =
      answered(this.source, 'права на проекты', rights) ?? {};
    const found = answered(
      this.source,
      'проекты',
      await read(ListProjectsUcDef, { polisId }),
    );
    if (found === undefined)
      return ok({ readable: false, canStart, isMember, projects: [] });
    return ok({
      readable: true,
      canStart,
      isMember,
      projects: inOrder(found, order).map(({ projectId, name }) => ({
        projectId,
        name,
      })),
    });
  }
}
