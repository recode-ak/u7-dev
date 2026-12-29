import { describe, expect, it } from 'bun:test';
import { parseHour, parseWeekTime } from './week-time-text';

describe('час итога дня', () => {
  it.each([
    ['5', 5],
    [' 05 ', 5],
    ['5:00', 5],
    ['23', 23],
    ['0', 0],
  ])('%p — %p', (text, hour) => {
    expect(parseHour(text)).toBe(hour);
  });

  it.each(['24', '5:30', '-1', 'утром', '', '5 6'])('%p — не час', (text) => {
    expect(parseHour(text)).toBeUndefined();
  });
});

describe('день и час итога недели', () => {
  it.each([
    ['пн 9', 1, 9],
    ['Вс 9:00', 7, 9],
    ['ср, 18', 3, 18],
    ['понедельник 9', 1, 9],
    ['в среду в 10', 3, 10],
    ['во вторник 10', 2, 10],
    ['в пятницу 10:00', 5, 10],
  ])('%p — день %p, час %p', (text, weekday, hour) => {
    expect(parseWeekTime(text)).toEqual({ weekday, hour });
  });

  it.each(['пн', '9', 'пн 24', 'пн 9:30', 'вчера 9', 'пнд 9', 'пн 9 10'])(
    '%p — не понять',
    (text) => {
      expect(parseWeekTime(text)).toBeUndefined();
    },
  );
});
