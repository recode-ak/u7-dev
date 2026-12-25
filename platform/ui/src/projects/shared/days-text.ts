import { F } from 'dmg-core';
import * as v from 'valibot';

/** День отсчёта: дата ГГГГ-ММ-ДД или сколько последних дней, считая сегодня. */
export type DayPoint = { readonly iso: string } | { readonly last: number };

/** `to` нет — один день или последние дни до сегодня. */
export type DaysAsked = { readonly from: DayPoint; readonly to?: DayPoint };

const AGO = /^([1-9]\d{0,2})\s?([dwдн])$/i;
const DATE = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/;
const WEEKS = ['w', 'н'];

const point = (text: string): DayPoint | undefined => {
  const [, count, unit] = AGO.exec(text) ?? [];
  if (count !== undefined && unit !== undefined) {
    const weeks = WEEKS.includes(unit.toLowerCase());
    return { last: Number(count) * (weeks ? 7 : 1) };
  }
  const [, day, month, year] = DATE.exec(text) ?? [];
  if (day === undefined || month === undefined || year === undefined) {
    return undefined;
  }
  const iso = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  // 31 февраля само стало бы мартом: такой даты человек не называл.
  const real = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(real.getTime()) && real.toISOString().startsWith(iso)
    ? { iso }
    : undefined;
};

/** Дни словами человека: `3d`, `2w - 1w`, `10.01.2027`; не понять — `undefined`. */
export const parseDays = (text: string): DaysAsked | undefined => {
  const [first = '', second, ...rest] = text.trim().split(/\s*[-–—]\s*/);
  const from = point(first);
  if (from === undefined || rest.length > 0) return undefined;
  if (second === undefined) return { from };
  const to = point(second);
  if (to === undefined) return undefined;
  if ('last' in from && 'last' in to) {
    // «1w - 1w» — ни одного дня; «1w - 2w» — то же, что «2w - 1w».
    if (from.last === to.last) return undefined;
    if (from.last < to.last) return { from: to, to: from };
  }
  return { from, to };
};

/** Поле «какие дни»: одна строка вместо двух дат по шагам. */
export const DaysText = F.meaning(
  v.pipe(
    v.string(),
    v.description('Дни одной строкой: 3d, 2w - 1w, дата или две через дефис'),
    v.check(
      (text) => parseDays(text) !== undefined,
      'Не понял дни. Пришли, например: 3d, 2w - 1w или 10.01.2027',
    ),
  ),
  {
    label: 'Дни',
    hint: 'Какие дни показать? Пришли одним сообщением:\n• 3d — последние три дня, 2w — две недели\n• 2w - 1w — неделя перед последней\n• 10.01.2027 — один день\n• 10.01.2027 - 15.01.2027 — с какого по какой',
  },
);
