import { GetProjectWorkUcDef } from '@u7-dev/domain/labor/contract';
import {
  GetProjectUcDef,
  ListNestedGoalsUcDef,
} from '@u7-dev/domain/projects/contract';
import { ProjectWorkScreenDef, TOPICS_MAX } from '@u7-dev/ui';
import { type DomainError, type OutputOf, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  Availability,
  type AvailabilityFns,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { answered } from '../shared/answered';
import { Calendar } from '../shared/calendar';
import type { ProjectsSource } from '../shared/projects-source.types';

type Screen = typeof ProjectWorkScreenDef;
type Work = OutputOf<typeof GetProjectWorkUcDef>;
type Topic = Work['topics'][number];
/** Имена вложенных целей по id. */
type GoalNames = ReadonlyMap<string, string>;

/** Начатая минута — минута: сделанное за полминуты не «0 мин». */
const minutes = (ms: number) => Math.ceil(ms / 60_000);

/** О теме — последнее, что по ней сделали: записи идут новыми сверху. */
const latest =
  (goals: GoalNames) =>
  ({ topic, blocker, works: [last] }: Topic) => {
    if (last === undefined) return [];
    const goal = last.projectId && goals.get(last.projectId);
    return [
      {
        topic,
        ...(goal === undefined ? {} : { goal }),
        phrase: last.phrase,
        ...(blocker === undefined ? {} : { blocker }),
      },
    ];
  };

/** Помеха важнее новизны: тему, где что-то мешает, под «Ещё тем» не прячем. */
const stuckFirst = (topics: readonly Topic[]) => [
  ...topics.filter(({ blocker }) => blocker !== undefined),
  ...topics.filter(({ blocker }) => blocker === undefined),
];
const shownTopics = ({ topics }: Work) =>
  stuckFirst(topics).slice(0, TOPICS_MAX);

const summary = (work: Work, goals: GoalNames, calendar: Calendar) => {
  const { running, movedAt, topics, time, people, waiting } = work;
  const names = people.flatMap(({ name }) => name ?? []);
  return {
    running,
    ...(movedAt === undefined ? {} : { movedAt: calendar.at(movedAt) }),
    topics: shownTopics(work).flatMap(latest(goals)),
    more: Math.max(0, topics.length - TOPICS_MAX),
    human: minutes(time.human),
    shared: minutes(time.shared),
    agents: minutes(time.agents),
    people: names,
    unnamed: people.length - names.length,
    waiting: waiting !== undefined,
  };
};

/** Кнопка промежутка: своя на экране не нужна. */
const other =
  (period: DataOf<Screen>['period']) =>
  ({ data }: { readonly data: DataOf<Screen> }) =>
    data.period === period ? Availability.hidden() : Availability.yes();

/** Код «Работы по датам». */
export class ProjectWorkScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
    yesterday: {
      done: ({ params: { projectId } }) =>
        ProjectWorkScreenDef.at({ projectId, period: 'yesterday' }),
    },
    week: {
      done: ({ params: { projectId } }) =>
        ProjectWorkScreenDef.at({ projectId, period: 'week' }),
    },
    days: {
      done: ({ params: { projectId }, input: { days } }) =>
        ProjectWorkScreenDef.at({ projectId, period: 'days', days }),
    },
  };

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    yesterday: other('yesterday'),
    week: other('week'),
  };

  override async load({
    params: { projectId, period, days },
    read,
    context,
  }: LoadContext<Screen>): Promise<Result<DataOf<Screen>, DomainError>> {
    const calendar = new Calendar(context, this.source.clock());
    // Адрес без дней (старая кнопка) открывает неделю.
    const chosen =
      period === 'days' && days !== undefined ? calendar.days(days) : undefined;
    const shown = period === 'days' && chosen === undefined ? 'week' : period;
    const { from: since, to: until } =
      chosen ?? calendar[shown === 'yesterday' ? 'yesterday' : 'week']();
    const [project, work] = await Promise.all([
      read(GetProjectUcDef, { projectId }),
      read(GetProjectWorkUcDef, {
        projectId,
        // Работу делают во вложенных целях: без них страница внешней пуста.
        nested: true,
        from: since,
        ...(until === undefined ? {} : { to: until }),
      }),
    ]);
    const opened = answered(this.source, 'имя проекта', project);
    const name = opened?.name;
    const done = answered(this.source, 'работа по проекту', work);
    // Одну тему ведут и в двух целях: без имени цели их не различить.
    const nested =
      done !== undefined &&
      shownTopics(done).some(
        ({ works: [last] }) =>
          last?.projectId !== undefined && last.projectId !== projectId,
      );
    const goals = nested
      ? answered(
          this.source,
          'имена вложенных целей',
          await read(ListNestedGoalsUcDef, {
            polisId: opened?.polis.polisId ?? this.source.polisId,
          }),
        )
      : undefined;
    const names: GoalNames = new Map(
      goals
        ?.filter((goal) => goal.projectId !== projectId)
        .map((goal) => [goal.projectId, goal.name]),
    );
    // Прошедшим дням «прямо сейчас» и свежая работа не принадлежат.
    const past = chosen?.current === false && {
      running: false,
      waiting: false,
    };
    return ok({
      period: shown,
      ...(chosen === undefined ? {} : { span: chosen.words }),
      ...(name === undefined ? {} : { name }),
      ...(done === undefined
        ? {}
        : { work: { ...summary(done, names, calendar), ...past } }),
    });
  }
}
