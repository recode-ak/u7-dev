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
import { Calendar } from '../shared/calendar';
import { inOrder } from '../shared/in-order';
import { projectFacts } from '../shared/project-facts';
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
    context,
  }: LoadContext<Screen>): Promise<Result<DataOf<Screen>, DomainError>> {
    const { polisId, clock } = this.source;
    const found = answered(
      this.source,
      'проекты',
      await read(ListProjectsUcDef, { polisId }),
    );
    if (found === undefined) return ok({ readable: false, projects: [] });
    const calendar = new Calendar(context, clock());
    return ok({
      readable: true,
      projects: inOrder(found).map((project) => ({
        projectId: project.projectId,
        ...projectFacts(project, calendar),
      })),
    });
  }
}
