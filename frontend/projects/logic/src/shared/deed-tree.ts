import { OUR_APP } from '@u7-dev/domain/company/contract';
import type {
  GetCurrentUcDef,
  ListProjectsUcDef,
} from '@u7-dev/domain/projects/contract';
import { CurrentDeedsScreenDef } from '@u7-dev/ui';
import type { OutputOf } from 'dmg-core';
import type { DataOf } from 'dmg-ui';
import type { NestedGoal } from './goal.types';
import { goalWords, waitsFor } from './goal-words';
import { goalsInOrder } from './goals-in-order';
import { GOAL_MARK, namedLine, shortName, TASK_MARK } from './named-line';
import { pageOf } from './page-of';
import type { ListedTask } from './task.types';
import { isOffered, openTasks, taskWords } from './task-words';

/** Ступеней на экране; глубже — на карточке самого дела. */
const LEVELS = 3;
/** Строк на экране: больше — меньше ступеней, а на одной ступени — страницы. */
const ROWS = 15;

type Row = NonNullable<DataOf<typeof CurrentDeedsScreenDef>['deeds']>[number];
type Project = OutputOf<typeof ListProjectsUcDef>[number];
type Current = OutputOf<typeof GetCurrentUcDef>;

/** Дело на своём месте и видимое под ним. */
export type DeedNode = Pick<
  Row,
  'kind' | 'id' | 'goalId' | 'name' | 'words' | 'place'
> & {
  /** Слова для кнопки: имя исполнителя короче. */
  readonly brief?: string;
  /** Идёт в счёт «внутри N». */
  readonly isOpen?: boolean;
  /** Ждёт того, кто смотрит. */
  readonly isYours?: boolean;
  readonly inside: readonly DeedNode[];
};

const MARKS = {
  current: '',
  project: '📁 ',
  goal: GOAL_MARK,
  task: TASK_MARK,
} as const;
const CLOSED = { completed: 'выполнен', stopped: 'остановлен' } as const;

const PLURAL = new Intl.PluralRules('ru');

const count = (
  nodes: readonly DeedNode[],
  is: (node: DeedNode) => boolean | undefined,
): number =>
  nodes.reduce(
    (sum, node) => sum + (is(node) ? 1 : 0) + count(node.inside, is),
    0,
  );

const insideWords = (nodes: readonly DeedNode[]): string => {
  const open = `внутри ${count(nodes, ({ isOpen }) => isOpen)}`;
  const yours = count(nodes, ({ isYours }) => isYours);
  if (yours === 0) return open;
  const wait = PLURAL.select(yours) === 'one' ? 'ждёт' : 'ждут';
  return `${open}, ${wait} тебя ${yours}`;
};

const rowsTo = (nodes: readonly DeedNode[], level: number): number =>
  level === 0
    ? 0
    : nodes.reduce((sum, { inside }) => sum + 1 + rowsTo(inside, level - 1), 0);

/** Наибольшая глубина, с которой всё дерево помещается; не помещается — одна ступень. */
const depthOf = (nodes: readonly DeedNode[], level = LEVELS): number =>
  level === 1 || rowsTo(nodes, level) <= ROWS
    ? level
    : depthOf(nodes, level - 1);

/** Открытые дела компании: раскладывает их по местам и по строкам экрана. */
export class DeedTree {
  private readonly goals: ReadonlyMap<string, readonly NestedGoal[]>;
  private readonly tasks: ReadonlyMap<
    string | undefined,
    readonly ListedTask[]
  >;
  /** Чего не прочитать: счёт без этого был бы неполным. */
  readonly unread: readonly ('goals' | 'tasks')[];

  constructor(
    {
      goals,
      tasks,
    }: {
      readonly goals: readonly NestedGoal[] | undefined;
      readonly tasks: readonly ListedTask[] | undefined;
    },
    private readonly reader: string | undefined,
  ) {
    this.goals = Map.groupBy(goals ?? [], ({ goalId }) => goalId);
    this.tasks = Map.groupBy(
      openTasks(tasks ?? []),
      ({ goal }) => goal?.projectId,
    );
    this.unread = [
      ...(goals === undefined ? (['goals'] as const) : []),
      ...(tasks === undefined ? (['tasks'] as const) : []),
    ];
  }

  /** То же полем данных экрана; прочитано всё — поля нет. */
  get missing() {
    return this.unread.length === 0 ? {} : { unread: [...this.unread] };
  }

  /** Открытое прямо внутри проекта или цели и закрытые цели, где оно лежит. */
  inside(id: string): readonly DeedNode[] {
    return [
      ...goalsInOrder(this.goals.get(id) ?? [])
        .map((goal) => this.goal(goal))
        // Без закрытой цели у открытого под ней не было бы места.
        .filter(({ isOpen, inside }) => isOpen || inside.length > 0),
      ...(this.tasks.get(id) ?? []).map((task) => this.task(task)),
    ];
  }

  project({ projectId: id, name, state }: Project): DeedNode {
    return {
      kind: 'project',
      id,
      name,
      ...(state === 'open' ? {} : { words: CLOSED[state] }),
      inside: this.inside(id),
    };
  }

  /**
   * Открытое вне проектов. Задачи нашего приложения — напоминания людям о том,
   * что и так видно в «Делах»: их здесь нет.
   */
  outside({ goals, tasks }: Current): readonly DeedNode[] {
    return [
      ...goals.map(
        ({ projectId: id, name }): DeedNode => ({
          kind: 'goal',
          id,
          name,
          isOpen: true,
          inside: this.inside(id),
        }),
      ),
      ...tasks
        .filter(({ app }) => app?.name !== OUR_APP)
        .map((task) => this.task(task)),
    ];
  }

  /** «Текущие» строкой «Дел»: своего номера у них нет, он — полиса. */
  current(polisId: string, found: Current): DeedNode {
    return {
      kind: 'current',
      id: polisId,
      name: CurrentDeedsScreenDef.label,
      inside: this.outside(found),
    };
  }

  /** Строки экрана; листать приходится, только когда не влезла и одна ступень. */
  page(nodes: readonly DeedNode[], page?: number) {
    const rows = this.rows(nodes, depthOf(nodes));
    const { items, place } = pageOf(rows, { page, size: ROWS });
    return { deeds: [...items], ...place };
  }

  private rows(
    nodes: readonly DeedNode[],
    depth: number,
    above: readonly number[] = [],
  ): readonly Row[] {
    const level = above.length + 1;
    return nodes.flatMap((node, index) => {
      const place = [...above, index + 1];
      const row = this.row(node, place, level === depth);
      return level === depth
        ? [row]
        : [row, ...this.rows(node.inside, depth, place)];
    });
  }

  private row(
    { kind, id, goalId, name, words, brief = words, place, inside }: DeedNode,
    numbers: readonly number[],
    isLast: boolean,
  ): Row {
    const number = numbers.join('.');
    const hidden =
      isLast && inside.length > 0 && this.unread.length === 0
        ? insideWords(inside)
        : undefined;
    const said = [brief, hidden].filter((part) => part !== undefined);
    return {
      kind,
      id,
      ...(goalId === undefined ? {} : { goalId }),
      number,
      level: numbers.length,
      name,
      ...(words === undefined ? {} : { words }),
      ...(hidden === undefined ? {} : { inside: hidden }),
      ...(place === undefined ? {} : { place }),
      line: namedLine(
        name,
        said.length === 0 ? undefined : said.join(' · '),
        `${number}${numbers.length === 1 ? '.' : ''} ${MARKS[kind]}`,
      ),
    };
  }

  private goal(goal: NestedGoal): DeedNode {
    const { projectId: id, goalId, name, state } = goal;
    return {
      kind: 'goal',
      id,
      goalId,
      name,
      words: goalWords(goal, this.reader),
      isOpen: state === 'open',
      isYours: waitsFor(goal, this.reader),
      inside: this.inside(id),
    };
  }

  private task(task: Omit<ListedTask, 'goal'>): DeedNode {
    return {
      kind: 'task',
      id: task.taskId,
      name: task.text,
      words: taskWords(task, this.reader),
      brief: taskWords(task, this.reader, shortName),
      isOpen: true,
      isYours: isOffered(task, this.reader),
      inside: [],
    };
  }
}
