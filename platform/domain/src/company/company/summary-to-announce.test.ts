import { describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import { type DaySummary, summaryToAnnounce } from './summary-to-announce';

// Уральск — UTC+5: пять утра там — полночь по UTC, девять — четыре.

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
/** Пять утра 30 декабря в Уральске: кончился день «29 декабря». */
const CLOSED = Date.UTC(2026, 11, 30);
const NINE = CLOSED + 4 * HOUR;

const summary = (id: string, more: Partial<DaySummary> = {}): DaySummary => ({
  id: testUuid(id),
  day: '2026-12-29',
  to: CLOSED,
  timeZone: 'Asia/Oral',
  made: 'model',
  ...more,
});
const LAST = summary('last');

/** Чей итог выбран, по имени. */
const chosen = (
  summaries: readonly DaySummary[],
  at: number,
  announcedTo?: number,
) => summaryToAnnounce(summaries, announcedTo, at)?.id;

describe('пора ли сказать об итоге дня', () => {
  it.each([
    ['08:59 — рано', NINE - 1, undefined],
    ['09:00 — пора', NINE, LAST.id],
    ['20:59 — ещё можно', NINE + 12 * HOUR - 1, LAST.id],
    ['21:00 — поздно', NINE + 12 * HOUR, undefined],
  ])('%s', (_, at, id) => {
    expect(chosen([LAST], at)).toBe(id);
  });

  it('час — по поясу компании, а не сервера', () => {
    const tokyo = summary('tokyo', { timeZone: 'Asia/Tokyo' });
    // В Токио на четыре часа больше: девять там раньше.
    expect(chosen([tokyo], NINE - 4 * HOUR)).toBe(tokyo.id);
    expect(chosen([LAST], NINE - 4 * HOUR)).toBeUndefined();
  });

  it('опоздал к девяти — скажем, как будет готов', () => {
    expect(chosen([], NINE)).toBeUndefined();
    expect(chosen([LAST], NINE + 2 * HOUR)).toBe(LAST.id);
  });
});

describe('какой итог', () => {
  it('о нём уже говорили — второй раз нет', () => {
    expect(chosen([LAST], NINE, CLOSED)).toBeUndefined();
  });

  it('пропустили несколько дней — только последний, как бы ни стояли', () => {
    const older = summary('older', { day: '2026-12-28', to: CLOSED - DAY });
    expect(chosen([older, LAST], NINE)).toBe(LAST.id);
    expect(chosen([LAST, older], NINE)).toBe(LAST.id);
  });

  it('прежний после нового не уходит', () => {
    const older = summary('older', { day: '2026-12-28', to: CLOSED - DAY });
    expect(chosen([older], NINE, CLOSED)).toBeUndefined();
  });

  it('два итога за один день: второй не потерян', () => {
    const second = summary('second', { to: CLOSED + 5 * HOUR });
    expect(chosen([LAST, second], NINE + 2 * HOUR, CLOSED)).toBe(second.id);
  });

  it('итог цели — не итог компании', () => {
    const goal = summary('goal', {
      goal: { projectId: testUuid('bakery'), name: 'Сайт пекарни' },
      to: CLOSED + HOUR,
    });
    expect(chosen([goal], NINE)).toBeUndefined();
    expect(chosen([LAST, goal], NINE)).toBe(LAST.id);
  });

  it('«Данных нет» не шлём', () => {
    expect(chosen([summary('none', { made: 'none' })], NINE)).toBeUndefined();
  });

  it('старый не шлём: первый запуск не достаёт давнее', () => {
    expect(chosen([LAST], CLOSED + 2 * DAY)).toBeUndefined();
    const evening = summary('evening', { to: CLOSED + 9 * HOUR });
    expect(chosen([evening], CLOSED + 2 * DAY + 5 * HOUR)).toBe(evening.id);
    expect(chosen([evening], CLOSED + 3 * DAY + 5 * HOUR)).toBeUndefined();
  });
});
