import { describe, expect, it } from 'bun:test';
import { Calendar } from './calendar';

// В Уральске UTC+5: 24 декабря там наступает в 19:00 UTC 23-го.

const ORAL = { locale: 'ru-RU', timeZone: 'Asia/Oral' };
const midnight = (day: number) => Date.UTC(2026, 11, day - 1, 19);

describe('Calendar', () => {
  it.each([
    ['сразу после полуночи', midnight(24)],
    ['за миг до следующей', midnight(25) - 1],
  ])('%s — тот же день Уральска', (_when, now) => {
    const calendar = new Calendar(ORAL, now);

    expect(calendar.week()).toEqual({ from: midnight(18) });
    expect(calendar.yesterday()).toEqual({
      from: midnight(23),
      to: midnight(24),
    });
  });

  it('выбранные дни: последний входит, порядок не важен', () => {
    const calendar = new Calendar(ORAL, midnight(24));
    const chosen = {
      from: midnight(20),
      to: midnight(23),
      words: '20 декабря – 22 декабря',
      current: false,
    };

    expect(calendar.days('2026-12-20', '2026-12-22')).toEqual(chosen);
    expect(calendar.days('2026-12-22', '2026-12-20')).toEqual(chosen);
    expect(calendar.days('2026-12-20', '2026-12-20')).toEqual({
      from: midnight(20),
      to: midnight(21),
      words: '20 декабря',
      current: false,
    });
    expect(calendar.days('2026-12-24', '2027-01-02')).toMatchObject({
      words: '24 декабря 2026 – 2 января 2027',
      current: true,
    });
  });

  it('день словами: свой год не называет, чужой — называет', () => {
    const calendar = new Calendar(ORAL, midnight(24));

    expect(calendar.at(midnight(24) - 1)).toBe('23 декабря');
    expect(calendar.at(midnight(24))).toBe('24 декабря');
    expect(calendar.day('2026-06-01')).toBe('1 июня');
    expect(calendar.day('2027-01-12')).toBe('12 января 2027');
  });
});
