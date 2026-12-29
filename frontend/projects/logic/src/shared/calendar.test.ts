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

  it.each([
    ['20.12.2026 - 22.12.2026', 20, 23, '20 декабря – 22 декабря', false],
    ['22.12.2026 - 20.12.2026', 20, 23, '20 декабря – 22 декабря', false],
    ['20.12.2026', 20, 21, '20 декабря', false],
    ['1d', 24, 25, '24 декабря', true],
    ['3d', 22, 25, '22 декабря – 24 декабря', true],
    ['2w - 1w', 11, 18, '11 декабря – 17 декабря', false],
    ['1w - 2w', 11, 18, '11 декабря – 17 декабря', false],
    ['20.12.2026 - 1d', 20, 24, '20 декабря – 23 декабря', false],
    [
      '24.12.2026 - 02.01.2027',
      24,
      34,
      '24 декабря 2026 – 2 января 2027',
      true,
    ],
  ])('дни «%s»: последний входит', (text, from, to, words, current) => {
    expect(new Calendar(ORAL, midnight(24)).days(text)).toEqual({
      from: midnight(from),
      to: midnight(to),
      words,
      current,
    });
  });

  it.each([
    ['2026-12-21', '2026-12-27', '21 – 27 декабря'],
    ['2026-11-30', '2026-12-06', '30 ноября – 6 декабря'],
    ['2026-12-27', '2026-12-27', '27 декабря'],
    ['2026-12-28', '2027-01-03', '28 декабря – 3 января 2027'],
  ])('неделя %s — %s словами', (from, to, words) => {
    expect(new Calendar(ORAL, midnight(24)).span({ from, to })).toBe(words);
  });

  it('год назад — не больше 366 дней: столько polis отдаёт за раз', () => {
    expect(new Calendar(ORAL, midnight(24)).yearBefore()).toEqual({
      from: '2025-12-25',
      to: '2026-12-25',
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
