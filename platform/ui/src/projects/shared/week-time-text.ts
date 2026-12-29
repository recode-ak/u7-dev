import { F } from 'dmg-core';
import * as v from 'valibot';

export type WeekTime = { readonly weekday: number; readonly hour: number };

/** Как называют дни, с понедельника; вторая форма — «в среду». */
const WEEKDAYS: readonly (readonly string[])[] = [
  ['пн', 'понедельник'],
  ['вт', 'вторник'],
  ['ср', 'среда', 'среду'],
  ['чт', 'четверг'],
  ['пт', 'пятница', 'пятницу'],
  ['сб', 'суббота', 'субботу'],
  ['вс', 'воскресенье'],
];

const HOUR = /^(\d{1,2})(:00)?$/;
const WEEK_TIME = /^(?:во?\s+)?([а-я]+),?\s+(?:в\s+)?(\S+)$/;

/** Час словами человека: `5`, `05`, `5:00`; минут нет — `undefined`. */
export const parseHour = (text: string): number | undefined => {
  const hour = Number(HOUR.exec(text.trim())?.[1] ?? Number.NaN);
  return hour <= 23 ? hour : undefined;
};

/** День недели и час: `пн 9`, `в среду в 18:00`; не понять — `undefined`. */
export const parseWeekTime = (text: string): WeekTime | undefined => {
  const [, day = '', time = ''] =
    WEEK_TIME.exec(text.trim().toLowerCase()) ?? [];
  const weekday = WEEKDAYS.findIndex((names) => names.includes(day)) + 1;
  const hour = parseHour(time);
  return weekday === 0 || hour === undefined ? undefined : { weekday, hour };
};

/** Поле «во сколько собирать итог дня». */
export const HourText = F.meaning(
  v.pipe(
    v.string(),
    v.description('Час одной строкой: 5 или 5:00'),
    v.check(
      (text) => parseHour(text) !== undefined,
      'Не понял час. Пришли целый час от 0 до 23, например: 5',
    ),
  ),
  {
    label: 'Час',
    hint: 'Во сколько собирать итог дня? Пришли час одним сообщением, например: 5. В итог войдёт всё, что записали до этого часа.',
  },
);

/** Поле «когда собирать итог недели»: одна строка вместо двух шагов. */
export const WeekTimeText = F.meaning(
  v.pipe(
    v.string(),
    v.description('День недели и час одной строкой: пн 9'),
    v.check(
      (text) => parseWeekTime(text) !== undefined,
      'Не понял день и час. Пришли, например: пн 9 или вс 18',
    ),
  ),
  {
    label: 'День и час',
    hint: 'Когда собирать итог недели? Пришли день и час одним сообщением, например: пн 9 или вс 18. В неделю войдут дни, которые к этому часу закончились.',
  },
);
