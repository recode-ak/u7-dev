import { mainStory } from '@u7-dev/domain/reports/contract';
import type { AppUser } from '@u7-dev/kernel';
import {
  CurrentDeedsScreenDef,
  DaySummariesScreenDef,
  ReportPartsScreenDef,
  SummaryTimesScreenDef,
  WeekReportsScreenDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result, type Timestamp } from 'dmg-core';
import {
  type ActionSteps,
  type AvailabilityFns,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { Calendar, type Days } from '../shared/calendar';
import type { ProjectsSource } from '../shared/projects-source.types';
import { kindOf } from './inside';
import {
  cardOf,
  companyName,
  isCompany,
  listOf,
  named,
  present,
  shownIf,
  ways,
  weeksOf,
  whoseOf,
} from './levels';
import {
  type Asker,
  carriedBlockers,
  insideId,
  isFresh,
  leadsDown,
  nameIn,
  type Week,
  weekInside,
  weekReport,
} from './week-report';

type Screen = typeof WeekReportsScreenDef;
type Load = LoadContext<Screen, AppUser>;
type Address = Load['params'];
type Shown = NonNullable<DataOf<Screen>['week']>;

const isTold = (week: Week) => mainStory(week.reports) !== undefined;

const holds =
  (day: string) =>
  ({ from, to }: Week) =>
    from <= day && day <= to;

/** Неделя названного дня; не назван — последняя с итогом, нет такой — последняя. */
const pick = (
  weeks: readonly Week[],
  day: string | undefined,
): Week | undefined =>
  day === undefined
    ? (weeks.findLast(isTold) ?? weeks.at(-1))
    : (weeks.find(holds(day)) ??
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

type Acting = { readonly params: Address; readonly data: DataOf<Screen> };
/** К строкам итога, что на экране. */
const down = (kind: 'projects' | 'goals') => ({
  done: ({ params, data: { week, inside } }: Acting) =>
    ReportPartsScreenDef.at({
      ...whoseOf(params),
      day: present(week?.to),
      week: true,
      ...listOf(kind, inside),
    }),
});

/** Ступенью выше — за ту же неделю, и если её итога здесь нет. */
const up = {
  done: ({ params: { day, from }, data: { above, week } }: Acting) =>
    WeekReportsScreenDef.at({
      projectId: above?.projectId,
      polisId: above?.polisId,
      day: week?.to ?? day,
      from: week?.from ?? from,
    }),
};

/** Код «Итоги недель». */
export class WeekReportsScreenCode extends ScreenCode<Screen, AppUser> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen, AppUser>> = {
    earlier: {
      done: ({ params, data: { earlier } }) =>
        WeekReportsScreenDef.at({ ...whoseOf(params), day: earlier }),
    },
    later: {
      done: ({ params, data: { later } }) =>
        WeekReportsScreenDef.at({ ...whoseOf(params), day: later }),
    },
    projects: down('projects'),
    goals: down('goals'),
    company: up,
    department: up,
    project: up,
    upper: up,
    days: {
      done: ({ params, data: { week } }) =>
        DaySummariesScreenDef.at({ ...whoseOf(params), day: week?.told }),
    },
    current: { done: () => CurrentDeedsScreenDef.at({}) },
    times: { done: () => SummaryTimesScreenDef.at({}) },
  };

  override readonly availability: Partial<AvailabilityFns<Screen, AppUser>> = {
    ...ways,
    days: ({ data: { week } }) => shownIf(week?.told !== undefined),
    current: ({ params, data: { week } }) =>
      shownIf(
        isCompany(this.source, params) &&
          week?.report?.deeds?.current !== undefined,
      ),
    times: ({ params }) => shownIf(isCompany(this.source, params)),
  };

  override async load({
    params,
    read,
    context,
  }: Load): Promise<Result<DataOf<Screen>, DomainError>> {
    const { projectId, day, from } = params;
    const calendar = new Calendar(context, this.source.clock());
    const readWeeks = (days: Days) => weeksOf(this.source, params, days, read);
    const [card, near] = await Promise.all([
      cardOf(this.source, params, read),
      readWeeks(calendar.around(day)),
    ]);
    const company = isCompany(this.source, params);
    const nameFor = async (week?: Week) =>
      projectId === undefined
        ? ((week && nameIn(week)) ??
          (company ? await companyName(this.source, read) : card.name))
        : card.name;
    if (near === undefined) {
      return ok({
        ...named(company ? undefined : await nameFor()),
        empty: false,
      });
    }
    const above = card.above === undefined ? {} : { above: card.above };
    // Перешли с другой ступени: чужую неделю вместо этой молча не открываем.
    if (from !== undefined && day !== undefined && !near.some(holds(day))) {
      return ok({
        ...named(await nameFor()),
        empty: false,
        missing: calendar.span({ from, to: day }),
        ...above,
      });
    }
    // За месяц итога нет — ищем за год, одним запросом: это редкость.
    const weeks =
      day !== undefined || near.some(isTold)
        ? near
        : [
            ...((await readWeeks(calendar.yearBefore())) ?? []).filter(
              (one) => near[0] === undefined || one.from < near[0].from,
            ),
            ...near,
          ];
    const week = pick(weeks, day);
    if (week === undefined) {
      return ok({
        ...named(company ? undefined : await nameFor()),
        empty: true,
      });
    }
    // К прежней неделе компании не прибавляем ни имени, ни «вверх».
    const fresh = isFresh(week);
    const name = company && !fresh ? undefined : await nameFor(week);
    const asker: Asker = {
      about:
        projectId === undefined
          ? { polis: { polisId: params.polisId ?? this.source.polisId } }
          : { goal: { projectId } },
      ofCompany: company,
      name: company ? undefined : name,
      reader: context.subject?.uuid,
    };
    const inside = leadsDown(week) ? kindOf(weekInside(week)) : undefined;
    const summaryId = insideId(week);
    const levels = {
      ...(inside === undefined || summaryId === undefined
        ? {}
        : { inside: { kind: inside, summaryId } }),
      ...(fresh || from !== undefined ? above : {}),
    };
    const index = weeks.indexOf(week);
    const [before, after] = [weeks[index - 1], weeks[index + 1]];
    return ok({
      ...named(name),
      week: {
        ...this.shown(week, asker, calendar),
        ...(Object.keys(levels).length === 0
          ? {}
          : { from: week.from, to: week.to }),
      },
      empty: false,
      ...levels,
      ...(before && { earlier: before.to }),
      ...(after && { later: after.from }),
    });
  }

  private shown(week: Week, asker: Asker, calendar: Calendar): Shown {
    const report = weekReport(week, asker, calendar);
    const told = week.days.findLast(isDayTold);
    return {
      words: calendar.span(week),
      ...(told && { told: told.day }),
      ...(report && { report }),
      ...waiting(week, calendar, this.source.clock()),
      ...quietOf(week),
      carried: carriedBlockers(week, asker.name, calendar),
    };
  }
}
