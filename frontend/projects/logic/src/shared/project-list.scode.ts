import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { ListProjectsUcDef } from '@u7-dev/domain/projects/contract';
import {
  NewProjectScreenDef,
  OrderContactScreenDef,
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
    open: { done: ({ input }) => ProjectCardScreenDef.at(input) },
    start: { done: () => NewProjectScreenDef.at({}) },
    talkOrder: { done: () => OrderContactScreenDef.at({}) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    start: ({ data }) =>
      data.canStart ? Availability.yes() : Availability.hidden(),
    // Координатору на пустой странице — завести, а не искать контакты.
    talkOrder: ({ data: { readable, canStart, projects } }) =>
      readable && canStart && projects.length === 0
        ? Availability.hidden()
        : Availability.yes(),
  };

  override async load({
    read,
  }: LoadContext<Screen>): Promise<Result<DataOf<Screen>, DomainError>> {
    const { polisId } = this.source;
    const rights = await read(GetProjectRightsUcDef, { companyId: polisId });
    const canStart =
      answered(this.source, 'права на проекты', rights)?.canStart ?? false;
    const found = answered(
      this.source,
      'проекты',
      await read(ListProjectsUcDef, { polisId }),
    );
    if (found === undefined)
      return ok({ readable: false, canStart, projects: [] });
    return ok({
      readable: true,
      canStart,
      projects: inOrder(found).map(({ projectId, name }) => ({
        projectId,
        name,
      })),
    });
  }
}
