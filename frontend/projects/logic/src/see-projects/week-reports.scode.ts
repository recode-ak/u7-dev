import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import { ListWeeksUcDef, mainStory } from '@u7-dev/domain/reports/contract';
import {
  DaySummariesScreenDef,
  SummaryTimesScreenDef,
  WeekReportsScreenDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result, type Timestamp } from 'dmg-core';
import {
  type ActionSteps,
  Availability,
  type AvailabilityFns,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { answered } from '../shared/answered';
import { Calendar, type Days } from '../shared/calendar';
import type { ProjectsSource } from '../shared/projects-source.types';
import { carriedBlockers, type Week, weekReport } from './week-report';

type Screen = typeof WeekReportsScreenDef;
type Load = LoadContext<Screen>;
type Shown = NonNullable<DataOf<Screen>['week']>;
type Read = (days: Days) => Promise<readonly Week[] | undefined>;

const isTold = (week: Week) => mainStory(week.reports) !== undefined;

/** Неделя названного дня; не назван — последняя с итогом, нет такой — последняя. */
const pick = (
  weeks: readonly Week[],
  day: string | undefined,
): Week | undefined =>
  day === undefined
    ? (weeks.findLast(isTold) ?? weeks.at(-1))
    : (weeks.find(({ from, to }) => from <= day && day <= to) ??
      weeks.findLast(({ to }) => to < day) ??
      weeks[0]);

type Day = Week['days'][number];
/** День с рассказом; «Данных нет» — не рассказ, вести к нему незачем. */
const isDayTold = ({ summaries }: Day) =>
  summaries.some(({ made }) => made !== 'none');

/** Рассказать нечего: не было записей — или нам их не прислали. */
const quietOf = ({ days }: Week): Pick<Shown, 'quiet'> => {
  if (days.some((day) => day.count > 0 || isDayTold(day))) return {};
  const isMarked = days.some(({ summaries }) => summaries.length > 0);
  return { quiet: isMarked ? 'noData' : 'noRecords' };
};

/** Итога ещё нет, но будет: когда — или уже собирают. */
const waiting = (
  week: Week,
  calendar: Calendar,
  now: Timestamp,
): Pick<Shown, 'wait'> => {
  const { pending, gatherAt } = week;
  if (isTold(week) || !pending) return {};
  return gatherAt === undefined || gatherAt <= now
    ? { wait: {} }
    : { wait: { gather: calendar.moment(gatherAt) } };
};

const known =
  (side: 'earlier' | 'later') =>
  ({ data }: { readonly data: DataOf<Screen> }) =>
    data[side] === undefined ? Availability.hidden() : Availability.yes();

/** Код «Итоги недель». */
export class WeekReportsScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
    earlier: {
      done: ({ params: { projectId }, data: { earlier } }) =>
        WeekReportsScreenDef.at({ projectId, day: earlier }),
    },
    later: {
      done: ({ params: { projectId }, data: { later } }) =>
        WeekReportsScreenDef.at({ projectId, day: later }),
    },
    days: {
      done: ({ params: { projectId }, data: { week } }) =>
        DaySummariesScreenDef.at({ projectId, day: week?.told }),
    },
    times: { done: () => SummaryTimesScreenDef.at({}) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen>> = {
    earlier: known('earlier'),
    later: known('later'),
    days: ({ data: { week } }) =>
      week?.told === undefined ? Availability.hidden() : Availability.yes(),
    times: ({ params: { projectId } }) =>
      projectId === undefined ? Availability.yes() : Availability.hidden(),
  };

  override async load({
    params: { projectId, day },
    read,
    context,
  }: Load): Promise<Result<DataOf<Screen>, DomainError>> {
    const calendar = new Calendar(context, this.source.clock());
    const readWeeks = this.reader(projectId, read);
    const [opened, near] = await Promise.all([
      projectId === undefined
        ? undefined
        : read(GetProjectUcDef, { projectId }),
      readWeeks(calendar.around(day)),
    ]);
    const project = opened && answered(this.source, 'имя проекта', opened);
    const name = project === undefined ? {} : { name: project.name };
    if (near === undefined) return ok({ ...name, empty: false });
    // За месяц итога нет — ищем за год, одним запросом: это редкость.
    const weeks =
      day !== undefined || near.some(isTold)
        ? near
        : [
            ...((await readWeeks(calendar.yearBefore())) ?? []).filter(
              ({ from }) => near[0] === undefined || from < near[0].from,
            ),
            ...near,
          ];
    const week = pick(weeks, day);
    if (week === undefined) return ok({ ...name, empty: true });
    const index = weeks.indexOf(week);
    const [before, after] = [weeks[index - 1], weeks[index + 1]];
    return ok({
      ...name,
      week: this.shown(week, project?.name, calendar),
      empty: false,
      ...(before && { earlier: before.to }),
      ...(after && { later: after.from }),
    });
  }

  private shown(
    week: Week,
    about: string | undefined,
    calendar: Calendar,
  ): Shown {
    const report = weekReport(week, about, calendar);
    const told = week.days.findLast(isDayTold);
    return {
      words: calendar.span(week),
      ...(told && { told: told.day }),
      ...(report && { report }),
      ...waiting(week, calendar, this.source.clock()),
      ...quietOf(week),
      carried: carriedBlockers(week, about, calendar),
    };
  }

  private reader(projectId: string | undefined, read: Load['read']): Read {
    const whose =
      projectId === undefined
        ? { polisId: this.source.polisId }
        : { goalId: projectId };
    return async (days) =>
      answered(
        this.source,
        'итоги недель',
        await read(ListWeeksUcDef, { ...whose, ...days }),
      )?.weeks;
  }
}
