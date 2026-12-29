import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ListNestedGoalsUcDef,
  ListProjectsUcDef,
} from '@u7-dev/domain/projects/contract';
import {
  DaySummariesScreenDef,
  EditProjectScreenDef,
  GoalCardScreenDef,
  HaveTaskScreenDef,
  NewProjectScreenDef,
  ProjectCardScreenDef,
  ProjectHistoryScreenDef,
  ProjectListScreenDef,
  ProjectOptionsScreenDef,
  ProjectWorkScreenDef,
} from '@u7-dev/ui';
import { type DomainError, type OutputOf, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  Availability,
  type AvailabilityFns,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { answered } from './answered';
import { Calendar } from './calendar';
import type { NestedGoal } from './goal.types';
import { inOrder } from './in-order';
import { projectFacts } from './project-facts';
import type { ProjectsSource } from './projects-source.types';

type Screen = typeof ProjectCardScreenDef;

/** Имена целей по ходу; проект закрыт — ждать и работать уже некому. */
const named = (goals: readonly NestedGoal[], wanted: NestedGoal['step']) =>
  goals.flatMap(({ name, state, step }) =>
    state === 'open' && step === wanted ? [name] : [],
  );

/** `goals` нет — целей не прочитать: имена остаются неизвестны, прочее видно. */
const card = (
  project: OutputOf<typeof GetProjectUcDef>,
  goals: readonly NestedGoal[] | undefined,
  calendar: Calendar,
): NonNullable<DataOf<Screen>['project']> => {
  const { polis, result, manager, managerLeft, dueMoves, closed } = project;
  return {
    ...projectFacts(project, calendar),
    company: polis.name,
    result,
    ...(manager.name === undefined ? {} : { manager: manager.name }),
    managerLeft,
    dueMoves,
    ...(closed === undefined ? {} : { closed: calendar.at(closed.at) }),
    ...(closed?.reason === undefined ? {} : { reason: closed.reason.text }),
    ...(goals === undefined
      ? {}
      : {
          waiting: named(goals, 'submitted'),
          started: named(goals, 'started'),
        }),
  };
};

const place = (projectId: string | undefined) =>
  projectId === undefined ? {} : { projectId };

const shownIf =
  (seen: (data: DataOf<Screen>) => boolean) =>
  ({ data }: { readonly data: DataOf<Screen> }) =>
    seen(data) ? Availability.yes() : Availability.hidden();

/** Код страницы проекта: сам проект и соседи по списку. */
export class ProjectCardScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
    goals: {
      done: ({ data: { projectId } }) =>
        projectId === undefined
          ? ProjectListScreenDef.at({})
          : GoalCardScreenDef.at({ goalId: projectId }),
    },
    work: {
      done: ({ data: { projectId } }) =>
        projectId === undefined
          ? ProjectListScreenDef.at({})
          : ProjectWorkScreenDef.at({ projectId, period: 'week' }),
    },
    days: {
      done: ({ data: { projectId } }) =>
        projectId === undefined
          ? ProjectListScreenDef.at({})
          : DaySummariesScreenDef.at({ projectId }),
    },
    previous: {
      done: ({ params, data }) =>
        ProjectCardScreenDef.at({ ...params, ...place(data.previous) }),
    },
    next: {
      done: ({ params, data }) =>
        ProjectCardScreenDef.at({ ...params, ...place(data.next) }),
    },
    list: {
      done: ({ params: { projectId: _, ...view } }) =>
        ProjectListScreenDef.at(view),
    },
    options: {
      done: ({ params, data }) =>
        ProjectOptionsScreenDef.at({ ...params, ...place(data.projectId) }),
    },
    history: {
      done: ({ data: { projectId } }) =>
        projectId === undefined
          ? ProjectListScreenDef.at({})
          : ProjectHistoryScreenDef.at({ projectId }),
    },
    edit: {
      done: ({ params, data: { projectId } }) =>
        projectId === undefined
          ? ProjectListScreenDef.at({})
          : EditProjectScreenDef.at({ ...params, projectId }),
    },
    start: { done: () => NewProjectScreenDef.at({}) },
    wantOrder: { done: () => HaveTaskScreenDef.at({}) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    goals: shownIf(({ project }) => project?.goals !== undefined),
    work: shownIf(({ project }) => project !== undefined),
    days: shownIf(({ project }) => project !== undefined),
    history: shownIf(({ project }) => project !== undefined),
    edit: shownIf(({ canEdit }) => canEdit),
    // На странице проекта — только о нём: завести и заказать — в списке.
    start: shownIf(
      ({ projectId, canStart }) => projectId === undefined && canStart,
    ),
    wantOrder: shownIf(
      ({ projectId, isMember }) => projectId === undefined && !isMember,
    ),
    previous: shownIf(({ previous }) => previous !== undefined),
    next: shownIf(({ next }) => next !== undefined),
    list: shownIf(({ projectId }) => projectId !== undefined),
    options: shownIf(({ projectId }) => projectId !== undefined),
  };

  override async load({
    params,
    read,
    context,
  }: LoadContext<Screen>): Promise<Result<DataOf<Screen>, DomainError>> {
    const { polisId, clock } = this.source;
    const found = answered(
      this.source,
      'проекты',
      await read(ListProjectsUcDef, { polisId }),
    );
    const all = inOrder(found ?? [], params.order);
    const going = all.filter(({ state }) => state === 'open');
    // Открытых нет — показываем закрытые: пустая страница соврала бы.
    const turned = params.closed || going.length === 0 ? all : going;
    const ids = turned.map(({ projectId }) => projectId);
    const projectId = params.projectId ?? ids[0];
    const [opened, may] = await Promise.all([
      projectId === undefined
        ? undefined
        : read(GetProjectUcDef, { projectId }),
      read(GetProjectRightsUcDef, { companyId: polisId, ...place(projectId) }),
    ]);
    const {
      canStart = false,
      canEdit = false,
      isMember = false,
    } = answered(this.source, 'права на проекты', may) ?? {};
    if (projectId === undefined || opened === undefined) {
      return ok({ empty: found !== undefined, canStart, isMember, canEdit });
    }
    const project = answered(this.source, 'проект', opened);
    const goals =
      project?.goals === undefined || project.state !== 'open'
        ? []
        : answered(
            this.source,
            'цели',
            await read(ListNestedGoalsUcDef, { goalId: projectId }),
          );
    const index = ids.indexOf(projectId);
    const previous = index > 0 ? ids[index - 1] : undefined;
    const next = ids[index + 1];
    return ok({
      empty: false,
      canStart,
      isMember,
      canEdit: canEdit && project !== undefined,
      projectId,
      ...(previous === undefined ? {} : { previous }),
      ...(next === undefined ? {} : { next }),
      ...(index < 0 ? {} : { place: { number: index + 1, of: ids.length } }),
      ...(project === undefined
        ? {}
        : { project: card(project, goals, new Calendar(context, clock())) }),
    });
  }
}
