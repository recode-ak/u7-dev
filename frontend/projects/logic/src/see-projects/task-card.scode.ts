import { OUR_APP } from '@u7-dev/domain/company/contract';
import { ListPolisesUcDef } from '@u7-dev/domain/polis/contract';
import {
  GetProjectUcDef,
  GetTaskUcDef,
  TaskErrors,
} from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  CurrentDeedsScreenDef,
  GoalCardScreenDef,
  ProjectCardScreenDef,
  ProjectListScreenDef,
  type TaskCardScreenDef,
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
import { OwnTasks, TaskScreenDef, taskActions } from 'open-polis/tasks-ui';
import { answered } from '../shared/answered';
import { Calendar } from '../shared/calendar';
import { readTop, type TopKind } from '../shared/deed-above';
import { deedPath } from '../shared/deed-path';
import type { ProjectsSource } from '../shared/projects-source.types';
import { carried, projectsView } from '../shared/projects-view';
import { shownIf } from '../shared/shown-if';
import type { Task } from '../shared/task.types';
import { taskWords } from '../shared/task-words';

type Screen = typeof TaskCardScreenDef;
type Data = DataOf<Screen>;
type Place = { readonly params: ParamsOf<Screen>; readonly data: Data };
type Read = LoadContext<Screen, AppUser>['read'];
type Project = OutputOf<typeof GetProjectUcDef>;

/**
 * Задача стоит в проекте прямо — или в цели, и тогда над ней вся лестница. Цель
 * из «Текущих» ни во что не вложена: её, как и проект, открывает его карточка.
 */
const placeOf = (
  { projectId, name, nested }: Project,
  top: TopKind,
): Pick<Data, 'path' | 'above'> => ({
  path: deedPath([...(nested?.within ?? []), { projectId, name }], top),
  above:
    nested === undefined ? { projectId } : { goalId: nested.goalId, projectId },
});

const projectOf = ({ params, data: { above } }: Place) =>
  above === undefined
    ? ProjectListScreenDef.at(projectsView(params))
    : ProjectCardScreenDef.at({
        ...projectsView(params),
        projectId: above.projectId,
      });

const standsIn = ({ path }: Data) => path?.at(-1)?.kind;

/** Код карточки задачи: где стоит, чей ход и можно ли здесь что-то сделать. */
export class TaskCardScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    act: { done: ({ params: { taskId } }) => TaskScreenDef.at({ taskId }) },
    toGoal: {
      done: ({ params, data }) => {
        const { above } = data;
        return above?.goalId === undefined
          ? projectOf({ params, data })
          : GoalCardScreenDef.at({
              ...carried(projectsView(params)),
              goalId: above.goalId,
              projectId: above.projectId,
            });
      },
    },
    toProject: { done: projectOf },
    current: {
      done: ({ params }) => CurrentDeedsScreenDef.at(projectsView(params)),
    },
    all: {
      done: ({ params }) => ProjectListScreenDef.at(projectsView(params)),
    },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    act: shownIf(({ actions }: Data) => actions === 'some'),
    toGoal: shownIf((data: Data) => standsIn(data) === 'goal'),
    toProject: shownIf((data: Data) => standsIn(data) === 'project'),
    current: shownIf(
      ({ task, path, pathUnread }: Data) =>
        task !== undefined && path === undefined && !pathUnread,
    ),
  };

  override async load({
    params: { taskId },
    read,
    context,
  }: LoadContext<Screen, AppUser>): Promise<Result<Data, DomainError>> {
    const found = await read(GetTaskUcDef, { taskId });
    if (!found.ok && found.error.code === TaskErrors.NOT_FOUND.code) {
      return ok({ gone: true, actions: 'none' });
    }
    const task = answered(this.source, 'задача', found);
    if (task === undefined) return ok({ actions: 'none' });
    const reader = context.subject?.uuid;
    const [place, actions] = await Promise.all([
      this.place(task, read),
      this.allowed(task, reader, read),
    ]);
    const { text, author, since, due } = task;
    const calendar = new Calendar(context, this.source.clock());
    return ok({
      task: {
        text,
        words: taskWords(task, reader),
        ...(author?.name === undefined ? {} : { author: author.name }),
        since: calendar.at(since),
        ...(due === undefined ? {} : { due: calendar.day(due) }),
      },
      ...place,
      actions,
    });
  }

  private async place(
    { goal }: Task,
    read: Read,
  ): Promise<Pick<Data, 'path' | 'above' | 'pathUnread'>> {
    if (goal === undefined) return {};
    const project = answered(
      this.source,
      'путь задачи',
      await read(GetProjectUcDef, { projectId: goal.projectId }),
    );
    if (project === undefined) return { pathUnread: true };
    return placeOf(project, await this.topOf(project, read));
  }

  /** Цель внутри чего-то верхней ступени не знает — спрашиваем саму ступень. */
  private async topOf(
    { nested, current }: Project,
    read: Read,
  ): Promise<TopKind> {
    if (nested !== undefined) return readTop(this.source, read, nested.within);
    return current ? 'goal' : 'project';
  }

  /** Чужую задачу экран open-polis покажет как несуществующую: туда не зовём. */
  private async allowed(
    task: Task,
    reader: string | undefined,
    read: Read,
  ): Promise<Data['actions']> {
    if (!Object.values(taskActions(task, reader)).includes(true)) return 'none';
    const polises = answered(
      this.source,
      'хозяева полисов',
      await read(ListPolisesUcDef, {}),
    );
    if (polises === undefined) return 'unread';
    return new OwnTasks(OUR_APP, polises).has(task) ? 'some' : 'none';
  }
}
