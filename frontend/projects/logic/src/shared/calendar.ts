import type { Timestamp } from 'dmg-core';

type Place = { readonly locale: string; readonly timeZone: string };

/** Промежуток, о котором спрашивают open-polis: `to` не входит. */
export type Span = { readonly from: Timestamp; readonly to?: Timestamp };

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

  /** Дни подряд, последний входит; назвали наоборот — меняем местами. */
  days(one: string, other: string): Span & { readonly words: string } {
    const [from, to] = [one, other]
      .map((iso) => Temporal.PlainDate.from(iso))
      .sort(Temporal.PlainDate.compare) as [
      Temporal.PlainDate,
      Temporal.PlainDate,
    ];
    return {
      from: this.midnight(from),
      to: this.midnight(to.add({ days: 1 })),
      words: from.equals(to)
        ? this.words(from)
        : `${this.words(from)} – ${this.words(to)}`,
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

  private words(day: Temporal.PlainDate): string {
    const words = day.toLocaleString(this.place.locale, {
      day: 'numeric',
      month: 'long',
      ...(day.year === this.today.year ? {} : { year: 'numeric' }),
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
