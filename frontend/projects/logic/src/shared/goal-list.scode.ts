import { ListNestedGoalsUcDef } from '@u7-dev/domain/projects/contract';
import {
  GOAL_STEPS,
  GoalCardScreenDef,
  type GoalListScreenDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { answered } from './answered';
import type { NestedGoal } from './goal.types';
import { goalsInOrder } from './goals-in-order';
import { namedLine } from './named-line';
import type { ProjectsSource } from './projects-source.types';

type Screen = typeof GoalListScreenDef;

/** Остановлена: ждать и работать уже некому. */
const LEFT = {
  next: 'не начата',
  started: 'не закончена',
  submitted: 'не принята',
  accepted: GOAL_STEPS.accepted.one,
  done: GOAL_STEPS.done.one,
} as const;

/** Номер, имя и состояние; не помещаются — короче становится имя. */
const lineOf = (number: number, { name, state, step }: NestedGoal) => {
  const words = state === 'stopped' ? LEFT[step] : GOAL_STEPS[step].one;
  return namedLine(name, words, `${number}. `);
};

/** Код «Всех целей»: номер — по плану, место — по выбранному порядку. */
export class GoalListScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
    open: {
      done: ({ params, input }) =>
        GoalCardScreenDef.at({ ...params, projectId: input.projectId }),
    },
  };

  override async load({
    params: { goalId, order },
    read,
  }: LoadContext<Screen>): Promise<Result<DataOf<Screen>, DomainError>> {
    const goals = answered(
      this.source,
      'цели',
      await read(ListNestedGoalsUcDef, { goalId }),
    );
    if (goals === undefined) return ok({});
    const within = goals[0]?.within.at(-1)?.name;
    return ok({
      ...(within === undefined ? {} : { within }),
      goals: goalsInOrder(goals, order).map((goal) => ({
        projectId: goal.projectId,
        line: lineOf(goals.indexOf(goal) + 1, goal),
      })),
    });
  }
}
