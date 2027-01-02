import { ListNestedGoalsUcDef } from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  GoalCardScreenDef,
  GoalListScreenDef,
  GoalOptionsScreenDef,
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
import { answered } from './answered';
import { aboveOf } from './deed-above';
import { goalLine } from './goal-words';
import { goalsInOrder } from './goals-in-order';
import { pageOf } from './page-of';
import type { ProjectsSource } from './projects-source.types';
import { projectsView } from './projects-view';
import { shownIf } from './shown-if';

type Screen = typeof GoalListScreenDef;
type Place = {
  readonly params: ParamsOf<Screen>;
  readonly data: DataOf<Screen>;
};

/** Чьи цели и настройки; страница — только этого списка. */
const settingsOf = ({ page, ...settings }: ParamsOf<Screen>) => settings;

const turn = ({ params }: Place, page: number) =>
  GoalListScreenDef.at({ ...params, page });

/** Код «Всех целей»: номер — по плану, место — по выбранному порядку. */
export class GoalListScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    open: {
      done: ({ params, input }) =>
        GoalCardScreenDef.at({
          ...settingsOf(params),
          projectId: input.projectId,
        }),
    },
    first: { done: (place) => turn(place, 1) },
    more: { done: (place) => turn(place, (place.data.page ?? 1) + 1) },
    options: {
      done: ({ params }) => GoalOptionsScreenDef.at(settingsOf(params)),
    },
    toGoal: {
      done: ({ params, data: { above } }) =>
        GoalCardScreenDef.at({ ...settingsOf(params), ...above }),
    },
    toProject: {
      done: ({ params }) =>
        ProjectCardScreenDef.at({
          ...projectsView(params),
          projectId: params.goalId,
        }),
    },
    all: {
      done: ({ params }) => ProjectListScreenDef.at(projectsView(params)),
    },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    first: shownIf(({ page = 1 }) => page > 1),
    more: shownIf(({ more }) => more === true),
    options: shownIf(
      ({ goals = [], hidden = 0 }: DataOf<Screen>) => goals.length + hidden > 0,
    ),
    toGoal: shownIf(({ above }) => above?.goalId !== undefined),
    toProject: shownIf(
      ({ above }) => above !== undefined && above.goalId === undefined,
    ),
  };

  override async load({
    params: { goalId, order, closed = true, page },
    read,
    context: { subject },
  }: LoadContext<Screen, AppUser>): Promise<
    Result<DataOf<Screen>, DomainError>
  > {
    const goals = answered(
      this.source,
      'цели',
      await read(ListNestedGoalsUcDef, { goalId }),
    );
    if (goals === undefined) return ok({});
    const path = goals[0]?.within ?? [];
    const within = path.at(-1)?.name;
    const seen = goals.filter(({ state }) => closed || state === 'open');
    const hidden = goals.length - seen.length;
    const { items, place } = pageOf(goalsInOrder(seen, order), { page });
    return ok({
      ...(within === undefined ? {} : { within }),
      ...aboveOf(path),
      goals: items.map((goal) => ({
        projectId: goal.projectId,
        line: goalLine(goals.indexOf(goal) + 1, goal, subject?.uuid),
      })),
      ...(hidden === 0 ? {} : { hidden }),
      ...place,
    });
  }
}
