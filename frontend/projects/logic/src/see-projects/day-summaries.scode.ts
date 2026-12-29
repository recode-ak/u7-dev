import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import {
  GetSummaryTimeUcDef,
  ListDaySummariesUcDef,
} from '@u7-dev/domain/reports/contract';
import { DaySummariesScreenDef } from '@u7-dev/ui';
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
import { type DaySummary, summaryBlockers } from './summary-blockers';

type Screen = typeof DaySummariesScreenDef;
type Shown = NonNullable<DataOf<Screen>['summary']>;
type Load = LoadContext<Screen>;

/** Незнакомое — как пересказ: предупредить о неточности честнее, чем смолчать. */
const MADE: ReadonlyMap<string, Shown['made']> = new Map([
  ['list', 'listed'],
  ['record', 'asIs'],
  ['app', 'asIs'],
  ['none', 'asIs'],
]);

const standing = (
  { due, accepted, done = 0, total }: NonNullable<DaySummary['standing']>,
  calendar: Calendar,
) => ({
  ...(due === undefined ? {} : { due: calendar.day(due) }),
  ...(accepted === undefined || total === undefined
    ? {}
    : { goals: { accepted, done, total } }),
});

const shown = (
  summary: DaySummary,
  all: readonly DaySummary[],
  calendar: Calendar,
  locale: string,
): Shown => {
  const { day, from, to, timeZone, words, made, missed } = summary;
  // Границы — по часам компании: в них её и назвали.
  const own = new Calendar({ locale, timeZone }, to);
  const twice = all.filter((one) => one.day === day).length > 1;
  return {
    day: calendar.day(day),
    ...(twice ? { span: `с ${own.moment(from)} до ${own.moment(to)}` } : {}),
    text: words.text,
    made: MADE.get(made) ?? 'retold',
    people: (words.people ?? []).map(({ person: { name }, text }) => ({
      ...(name === undefined ? {} : { name }),
      ...(text === undefined ? {} : { text }),
    })),
    blockers: summaryBlockers(summary),
    ...(summary.standing === undefined
      ? {}
      : standing(summary.standing, calendar)),
    missed,
  };
};

const turn = (key: 'earlier' | 'later', summary: DaySummary | undefined) =>
  summary === undefined
    ? {}
    : { [key]: { day: summary.day, summaryId: summary.id } };

const named = (name: string | undefined) =>
  name === undefined ? {} : { name };

const known =
  (side: 'earlier' | 'later') =>
  ({ data }: { readonly data: DataOf<Screen> }) =>
    data[side] === undefined ? Availability.hidden() : Availability.yes();

/** Код «Итоги дней». */
export class DaySummariesScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
    earlier: {
      done: ({ params, data }) =>
        DaySummariesScreenDef.at({ ...params, ...data.earlier }),
    },
    later: {
      done: ({ params, data }) =>
        DaySummariesScreenDef.at({ ...params, ...data.later }),
    },
  };

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    earlier: known('earlier'),
    later: known('later'),
  };

  override async load({
    params: { projectId, day, summaryId },
    read,
    context,
  }: Load): Promise<Result<DataOf<Screen>, DomainError>> {
    const { polisId, clock } = this.source;
    const calendar = new Calendar(context, clock());
    const days = calendar.around(day);
    const [opened, listed] = await Promise.all([
      projectId === undefined
        ? undefined
        : read(GetProjectUcDef, { projectId }),
      read(
        ListDaySummariesUcDef,
        projectId === undefined
          ? { polisId, ...days }
          : { goalId: projectId, ...days },
      ),
    ]);
    const project = opened && answered(this.source, 'имя проекта', opened);
    const found = answered(this.source, 'итоги дней', listed);
    if (found === undefined) return ok(named(project?.name));
    // О компании — только её собственные: у целей свои страницы.
    const all = found.summaries.filter(
      ({ goal }) => projectId !== undefined || goal === undefined,
    );
    const asked = all.findIndex(({ id }) => id === summaryId);
    const index = asked < 0 ? all.length - 1 : asked;
    const summary = all[index];
    if (summary === undefined) {
      return ok(
        await this.empty(project, found.upTo !== undefined, read, context),
      );
    }
    return ok({
      ...named(projectId === undefined ? summary.polis.name : project?.name),
      summary: shown(summary, all, calendar, context.locale),
      ...turn('earlier', all[index - 1]),
      ...turn('later', all[index + 1]),
    });
  }

  /** Показать нечего — тогда когда ждать: час свой у каждой компании. */
  private async empty(
    project: OutputOf<typeof GetProjectUcDef> | undefined,
    ever: boolean,
    read: Load['read'],
    { locale }: Load['context'],
  ): Promise<DataOf<Screen>> {
    const time = answered(
      this.source,
      'час итога дня',
      await read(GetSummaryTimeUcDef, {
        polisId: project?.polis.polisId ?? this.source.polisId,
      }),
    );
    if (time === undefined) return { ...named(project?.name), empty: { ever } };
    const { company, next, timeZone } = time;
    const calendar = new Calendar({ locale, timeZone }, this.source.clock());
    return {
      name: project?.name ?? company.name,
      empty: { ever, next: calendar.moment(next) },
    };
  }
}
