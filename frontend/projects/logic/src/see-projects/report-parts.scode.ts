import {
  DaySummariesScreenDef,
  type ReportPartsScreenDef,
  WeekReportsScreenDef,
} from '@u7-dev/ui';
import { type DomainError, ok, type Result } from 'dmg-core';
import {
  type ActionSteps,
  type DataOf,
  type LoadContext,
  ScreenCode,
} from 'dmg-ui';
import { Calendar } from '../shared/calendar';
import type { ProjectsSource } from '../shared/projects-source.types';
import { insideOf } from './inside';
import { named, nameOf, summariesOf, weeksOf } from './levels';
import { nameIn, weekInside } from './week-report';

type Screen = typeof ReportPartsScreenDef;
type Load = LoadContext<Screen>;
type Shown = DataOf<Screen>;

/** Строки и сколько не поместилось; внутри пусто — строк нет, но итог прочли. */
const listed = (
  inside: ReturnType<typeof insideOf>,
): Pick<Shown, 'kind' | 'parts' | 'more'> => {
  if (inside === undefined) return { parts: [] };
  const { more, ...shown } = inside;
  return { ...shown, ...(more === undefined ? {} : { more }) };
};

/** Код «Итогов внутри»: строки того итога, с которого пришли. */
export class ReportPartsScreenCode extends ScreenCode<Screen> {
  constructor(private readonly source: ProjectsSource) {
    super();
  }

  override readonly actions: Partial<ActionSteps<Screen>> = {
    open: {
      done: ({ params: { day }, input: { id }, data }) => {
        const { parts = [], week, from, to } = data;
        const own = parts.some((part) => part.id === id && part.own);
        const whose = own ? { polisId: id } : { projectId: id };
        return week
          ? WeekReportsScreenDef.at({ ...whose, day, from })
          : DaySummariesScreenDef.at({ ...whose, day, near: to });
      },
    },
  };

  override async load({
    params,
    read,
    context,
  }: Load): Promise<Result<Shown, DomainError>> {
    const calendar = new Calendar(context, this.source.clock());
    return ok(
      await (params.week
        ? this.ofWeek(params, read, calendar)
        : this.ofDay(params, read, calendar)),
    );
  }

  private async ofDay(
    { day, summaryId, kind, ...whose }: Load['params'],
    read: Load['read'],
    calendar: Calendar,
  ): Promise<Shown> {
    const words = calendar.day(day);
    const days = { from: day, to: day };
    const found = await summariesOf(this.source, whose, days, read);
    if (found === undefined) return { day: words };
    const summary = found.all.find(({ id }) => id === summaryId);
    if (summary === undefined) return { day: words, parts: [] };
    return {
      name: summary.goal?.name ?? summary.polis.name,
      day: words,
      to: summary.to,
      ...listed(insideOf(summary.deeds ?? {}, 'day', kind)),
    };
  }

  private async ofWeek(
    { day, summaryId, kind, ...whose }: Load['params'],
    read: Load['read'],
    calendar: Calendar,
  ): Promise<Shown> {
    const days = { from: day, to: day };
    const weeks = await weeksOf(this.source, whose, days, read);
    const silent = { week: true, day: calendar.day(day) } as const;
    if (weeks === undefined) return silent;
    const week = weeks.find(({ reports }) =>
      reports.some(({ id }) => id === summaryId),
    );
    if (week === undefined) return { ...silent, parts: [] };
    const name = nameIn(week) ?? (await nameOf(this.source, whose, read));
    return {
      ...named(name),
      week: true,
      day: calendar.span(week),
      from: week.from,
      ...listed(insideOf(weekInside(week), 'week', kind)),
    };
  }
}
