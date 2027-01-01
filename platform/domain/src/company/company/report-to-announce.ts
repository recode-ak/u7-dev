import type { OutputOf, Timestamp } from 'dmg-core';
import { type ListWeeksUcDef, mainStory } from '../../reports/contract';
import {
  type DaySummary,
  isDaytime,
  summaryToAnnounce,
} from './summary-to-announce';

/** Дольше двух дней после последнего дня неделя — уже не новость. */
const ANNOUNCE_WITHIN_DAYS = 2;

/** Что из недели open-polis нужно правилу. */
export type WeekReport = Pick<
  OutputOf<typeof ListWeeksUcDef>['weeks'][number],
  'from' | 'to' | 'pending'
> & { readonly reports: Parameters<typeof mainStory>[0] };

/** Что open-polis знает о последних днях и неделях компании. */
export type CompanyReports = {
  readonly summaries: readonly DaySummary[];
  readonly weeks: readonly WeekReport[];
  readonly timeZone: string;
};

/** О чём организаторам уже сказано: до какого конца дня и до какой недели. */
export type AnnouncedMarks = {
  readonly announcedTo?: Timestamp | undefined;
  readonly announcedWeek?: string | undefined;
};

/** Одно сообщение: о неделе, о дне или о неделе вместе с её последним днём. */
export type ReportToAnnounce = {
  readonly week?: WeekReport;
  readonly summary?: DaySummary;
};

/**
 * Есть ли что читать. Тихая неделя — не новость, хотя строки в ней есть: они о
 * том, что стоит. Одно число записей — тоже: оно останется на странице недели.
 */
const isNews = ({ reports }: WeekReport): boolean => {
  const story = mainStory(reports);
  if (story === undefined || story.quiet) return false;
  const { words, deeds, rows = [], outside, other } = story;
  return (
    words !== undefined ||
    deeds !== undefined ||
    rows.length > 0 ||
    other?.blockers !== undefined ||
    (outside?.tasks?.done ?? 0) > 0
  );
};

/** Последняя собранная неделя, о которой ещё не говорили и ещё не поздно. */
const weekToAnnounce = (
  { weeks, timeZone }: CompanyReports,
  announced: string | undefined,
  at: Timestamp,
): WeekReport | undefined => {
  if (!isDaytime(at, timeZone)) return undefined;
  const last = weeks
    .filter((one) => !one.pending && isNews(one))
    .reduce<WeekReport | undefined>(
      (found, one) => (found && found.to >= one.to ? found : one),
      undefined,
    );
  if (last === undefined) return undefined;
  if (announced !== undefined && last.to <= announced) return undefined;
  const oldest = Temporal.Instant.fromEpochMilliseconds(at)
    .toZonedDateTimeISO(timeZone)
    .toPlainDate()
    .subtract({ days: ANNOUNCE_WITHIN_DAYS });
  return last.to < oldest.toString() ? undefined : last;
};

/** Этим днём кончается неделя, и её вот-вот соберут. */
const awaitsWeek = ({ week }: DaySummary, at: Timestamp): boolean =>
  week?.gatherAt !== undefined &&
  week.waitUntil !== undefined &&
  at >= week.gatherAt &&
  at < week.waitUntil;

/**
 * О чём пора сказать. Неделя главнее дня: последний её день — в том же
 * сообщении, а день новее неё подождёт следующего прогона.
 */
export const reportToAnnounce = (
  reports: CompanyReports,
  { announcedTo, announcedWeek }: AnnouncedMarks,
  at: Timestamp,
): ReportToAnnounce | undefined => {
  const week = weekToAnnounce(reports, announcedWeek, at);
  const summary = summaryToAnnounce(reports.summaries, announcedTo, at);
  if (week !== undefined) {
    return summary && summary.day <= week.to ? { week, summary } : { week };
  }
  if (summary === undefined || awaitsWeek(summary, at)) return undefined;
  return { summary };
};
