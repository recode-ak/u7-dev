import { type DayPoint, parseDays } from '@u7-dev/ui';
import type { Timestamp } from 'dmg-core';

type Place = { readonly locale: string; readonly timeZone: string };

/** Промежуток, о котором спрашивают open-polis: `to` не входит. */
export type Span = { readonly from: Timestamp; readonly to?: Timestamp };

/** Дни подряд ГГГГ-ММ-ДД, оба входят. */
export type Days = { readonly from: string; readonly to: string };

/** Дни, которые назвал человек. */
export type Chosen = Span & {
  readonly words: string;
  /** Среди них сегодня: свежее ещё может добавиться. */
  readonly current: boolean;
};

/** Дни человека: начинаются в полночь его пояса, а не сервера. */
export class Calendar {
  private readonly today: Temporal.PlainDate;

  constructor(
    private readonly place: Place,
    now: Timestamp,
  ) {
    this.today = this.dayOf(now);
  }

  /** Сегодня и шесть дней до него. */
  week(): Span {
    return { from: this.midnight(this.today.subtract({ days: 6 })) };
  }

  yesterday(): Span {
    return {
      from: this.midnight(this.today.subtract({ days: 1 })),
      to: this.midnight(this.today),
    };
  }

  /**
   * Дни, которые читают ради итога за `day`: месяц до него и месяц после.
   * День не назван — последний месяц; завтра — если у компании оно уже настало.
   */
  around(day: string | undefined): Days {
    const middle = this.untilTomorrow(
      day === undefined ? this.tomorrow : Temporal.PlainDate.from(day),
    );
    return {
      from: middle.subtract({ months: 1 }).toString(),
      to: this.untilTomorrow(middle.add({ months: 1 })).toString(),
    };
  }

  /** Месяц прямо перед этими днями. */
  before({ from }: Days): Days {
    const first = Temporal.PlainDate.from(from);
    return {
      from: first.subtract({ months: 1 }).toString(),
      to: first.subtract({ days: 1 }).toString(),
    };
  }

  /** Месяц сразу после этих дней; дошли до завтра — его нет. */
  after({ to }: Days): Days | undefined {
    const last = Temporal.PlainDate.from(to);
    if (Temporal.PlainDate.compare(last, this.tomorrow) >= 0) return undefined;
    return {
      from: last.add({ days: 1 }).toString(),
      to: this.untilTomorrow(last.add({ months: 1 })).toString(),
    };
  }

  /** Дни, по которым видно неделю этого дня и обе соседние: длиннее семи дней недели нет. */
  weekBeside(day: string): Days {
    const middle = Temporal.PlainDate.from(day);
    return {
      from: middle.subtract({ days: 7 }).toString(),
      to: middle.add({ days: 7 }).toString(),
    };
  }

  /** Год до завтрашнего дня: дольше за раз не спрашивают. */
  yearBefore(): Days {
    return {
      from: this.tomorrow.subtract({ days: 365 }).toString(),
      to: this.tomorrow.toString(),
    };
  }

  /** Дни подряд словами: «28 декабря – 3 января», в одном месяце — «4 – 10 января». */
  span({ from, to }: Days): string {
    const [first, last] = [from, to].map((day) =>
      Temporal.PlainDate.from(day),
    ) as [Temporal.PlainDate, Temporal.PlainDate];
    if (first.equals(last)) return this.words(last);
    const sameMonth = first.month === last.month && first.year === last.year;
    const start = sameMonth
      ? `${first.day}`
      : this.words(
          first,
          first.year !== last.year && first.year < this.today.year - 1,
        );
    return `${start} – ${this.words(last)}`;
  }

  private get tomorrow(): Temporal.PlainDate {
    return this.today.add({ days: 1 });
  }

  private untilTomorrow(day: Temporal.PlainDate): Temporal.PlainDate {
    const { compare } = Temporal.PlainDate;
    return compare(day, this.tomorrow) < 0 ? day : this.tomorrow;
  }

  /** Момент словами: «18:00 30 декабря». */
  moment(at: Timestamp): string {
    const { hour, minute } = Temporal.Instant.fromEpochMilliseconds(
      at,
    ).toZonedDateTimeISO(this.place.timeZone);
    return `${hour}:${String(minute).padStart(2, '0')} ${this.at(at)}`;
  }

  /** Дни словами человека; наоборот — меняем местами. Не дни — `undefined`. */
  days(text: string): Chosen | undefined {
    const asked = parseDays(text);
    if (asked === undefined) return undefined;
    const { from: first, to: last } = asked;
    if (last !== undefined)
      return this.between(this.start(first), this.end(last));
    const only = this.start(first);
    return this.between(only, 'iso' in first ? only : this.today);
  }

  /** «Последние N дней» начинаются за N−1 до сегодня. */
  private start(point: DayPoint): Temporal.PlainDate {
    return 'iso' in point
      ? Temporal.PlainDate.from(point.iso)
      : this.today.subtract({ days: point.last - 1 });
  }

  /** «… - 1w» кончается перед последней неделей. */
  private end(point: DayPoint): Temporal.PlainDate {
    return 'iso' in point
      ? Temporal.PlainDate.from(point.iso)
      : this.today.subtract({ days: point.last });
  }

  /** Дни подряд, последний входит. */
  private between(one: Temporal.PlainDate, other: Temporal.PlainDate): Chosen {
    const [from, to] = [one, other].sort(Temporal.PlainDate.compare) as [
      Temporal.PlainDate,
      Temporal.PlainDate,
    ];
    const { compare } = Temporal.PlainDate;
    const years = from.year !== to.year;
    return {
      from: this.midnight(from),
      to: this.midnight(to.add({ days: 1 })),
      current: compare(from, this.today) <= 0 && compare(this.today, to) <= 0,
      words: from.equals(to)
        ? this.words(from)
        : `${this.words(from, years)} – ${this.words(to, years)}`,
    };
  }

  /** День момента словами: «12 января», чужого года — с годом. */
  at(moment: Timestamp): string {
    return this.words(this.dayOf(moment));
  }

  /** То же для дня ГГГГ-ММ-ДД. */
  day(iso: string): string {
    return this.words(Temporal.PlainDate.from(iso));
  }

  private words(
    day: Temporal.PlainDate,
    year = day.year !== this.today.year,
  ): string {
    const words = day.toLocaleString(this.place.locale, {
      day: 'numeric',
      month: 'long',
      ...(year ? { year: 'numeric' as const } : {}),
    });
    // Русский год идёт с «г.», а дата стоит и перед точкой.
    return words.replace(/\sг\.$/, '');
  }

  private dayOf(moment: Timestamp): Temporal.PlainDate {
    return Temporal.Instant.fromEpochMilliseconds(moment)
      .toZonedDateTimeISO(this.place.timeZone)
      .toPlainDate();
  }

  private midnight(day: Temporal.PlainDate): Timestamp {
    return day.toZonedDateTime(this.place.timeZone).epochMilliseconds;
  }
}
