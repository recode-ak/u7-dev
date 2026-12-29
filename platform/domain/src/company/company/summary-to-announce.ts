import type { OutputOf, Timestamp } from 'dmg-core';
import type { ListDaySummariesUcDef } from '../../reports/contract';

/** Пишем с девяти утра до девяти вечера по часам компании: ночью сообщение будит. */
export const ANNOUNCE_FROM_HOUR = 9;
export const ANNOUNCE_UNTIL_HOUR = 21;

/**
 * Дольше двух суток после конца дня итог — уже не новость: он есть на экране.
 * Сутки мало: дню, который кончился поздно вечером, ждать утра.
 */
export const ANNOUNCE_WITHIN_MS = 2 * 24 * 60 * 60 * 1000;

/** Что из итога дня open-polis нужно правилу. */
export type DaySummary = Pick<
  OutputOf<typeof ListDaySummariesUcDef>['summaries'][number],
  'id' | 'goal' | 'day' | 'to' | 'timeZone' | 'made' | 'week'
>;

/** Свой итог компании, а не цели в ней, и рассказать в нём есть что. */
const isTold = ({ goal, made }: DaySummary) =>
  goal === undefined && made !== 'none';

/** Днём ли это по часам компании: в другое время не пишем. */
export const isDaytime = (at: Timestamp, timeZone: string): boolean => {
  const { hour } =
    Temporal.Instant.fromEpochMilliseconds(at).toZonedDateTimeISO(timeZone);
  return hour >= ANNOUNCE_FROM_HOUR && hour < ANNOUNCE_UNTIL_HOUR;
};

/**
 * Итог, о котором пора сказать: только последний, прежние пропущены. Порядок —
 * по концу дня, `to`: сменили час — за один `day` итогов два.
 */
export const summaryToAnnounce = (
  summaries: readonly DaySummary[],
  announcedTo: Timestamp | undefined,
  at: Timestamp,
): DaySummary | undefined => {
  const last = summaries
    .filter(isTold)
    .reduce<DaySummary | undefined>(
      (found, one) => (found && found.to >= one.to ? found : one),
      undefined,
    );
  if (last === undefined) return undefined;
  if (announcedTo !== undefined && last.to <= announcedTo) return undefined;
  if (at - last.to > ANNOUNCE_WITHIN_MS) return undefined;
  return isDaytime(at, last.timeZone) ? last : undefined;
};
