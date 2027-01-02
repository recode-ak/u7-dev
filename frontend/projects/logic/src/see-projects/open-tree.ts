import type { WholeTreeScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { GOAL_MARK, openTasks, taskRow } from '../shared/deed-rows';
import type { NestedGoal } from '../shared/goal.types';
import { goalLine, goalWords } from '../shared/goal-words';
import type { ListedTask } from '../shared/task.types';

type Data = DataOf<typeof WholeTreeScreenDef>;
type Path = NonNullable<Data['inside']>;
/** Дело и цели над ним, сверху вниз. */
type Row = { readonly deed: Data['deeds'][number]; readonly path: Path };
/** Цели внутри каждой внешней — по плану; нет ключа — порядка не прочитать. */
type Plans = ReadonlyMap<string, readonly NestedGoal[]>;

/** Открытое внутри проекта на любой глубине и закрытые цели, где оно лежит. */
export class OpenTree {
  private readonly inner: Map<string, NestedGoal[]>;
  private readonly tasks: Map<string | undefined, ListedTask[]>;

  constructor(goals: readonly NestedGoal[], tasks: readonly ListedTask[]) {
    this.inner = Map.groupBy(goals, ({ goalId }) => goalId);
    this.tasks = Map.groupBy(openTasks(tasks), ({ goal }) => goal?.projectId);
  }

  /**
   * Где целей несколько и есть что показать: цели полиса приходят в порядке
   * заведения, а номер — место в плане, и его спрашивают у самой внешней.
   */
  forks(id: string): readonly string[] {
    const inner = this.goalsIn(id);
    const seen = inner.filter((goal) => this.isSeen(goal));
    return [
      ...(seen.length > 0 && inner.length > 1 ? [id] : []),
      ...seen.flatMap(({ projectId }) => this.forks(projectId)),
    ];
  }

  /** Строки сверху вниз: задачи — перед целями той же ступени. */
  rows(
    id: string,
    plans: Plans,
    reader: string | undefined,
    path: Path = [],
  ): readonly Row[] {
    const depth = path.length;
    const inner = this.goalsIn(id);
    // Одна внутри — первая и по плану. Без порядка целей нет: номер соврал бы.
    const plan = inner.length > 1 ? (plans.get(id) ?? []) : inner;
    return [
      ...(this.tasks.get(id) ?? []).map((task) => ({
        deed: { ...taskRow(task, reader), depth },
        path,
      })),
      ...plan.flatMap((goal, index) => {
        if (!this.isSeen(goal)) return [];
        const { projectId, name } = goal;
        const outer = path.at(-1)?.number;
        const number = `${outer === undefined ? '' : `${outer}.`}${index + 1}`;
        const deed = {
          id: projectId,
          goalId: id,
          depth,
          number,
          name,
          words: goalWords(goal, reader),
          line: goalLine(number, goal, reader, GOAL_MARK),
        };
        return [
          { deed, path },
          ...this.rows(projectId, plans, reader, [...path, { number, name }]),
        ];
      }),
    ];
  }

  private goalsIn(id: string): readonly NestedGoal[] {
    return this.inner.get(id) ?? [];
  }

  /** Открыта сама или держит открытое: без неё у того не было бы места. */
  private isSeen({ projectId, state }: NestedGoal): boolean {
    return (
      state === 'open' ||
      this.tasks.has(projectId) ||
      this.goalsIn(projectId).some((goal) => this.isSeen(goal))
    );
  }
}
