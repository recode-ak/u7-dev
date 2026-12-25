import { ListProjectsUcDef } from '@u7-dev/domain/projects/contract';
import {
  OrderContactScreenDef,
  ProjectCardScreenDef,
  type ProjectListScreenDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { answered } from '../shared/answered';
import { inOrder } from '../shared/in-order';
import type { ProjectsSource } from '../shared/projects-source.types';

type Screen = typeof ProjectListScreenDef;

/** Код «Проектов»: открытые сверху, внутри — в порядке заведения. */
export class ProjectListScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
    open: { done: ({ input }) => ProjectCardScreenDef.at(input) },
    talkOrder: { done: () => OrderContactScreenDef.at({}) },
  };

  override async load({
    read,
  }: LoadContext<Screen>): Promise<Result<DataOf<Screen>, DomainError>> {
    const { polisId } = this.source;
    const found = answered(
      this.source,
      'проекты',
      await read(ListProjectsUcDef, { polisId }),
    );
    if (found === undefined) return ok({ readable: false, projects: [] });
    return ok({
      readable: true,
      projects: inOrder(found).map(({ projectId, name }) => ({
        projectId,
        name,
      })),
    });
  }
}
