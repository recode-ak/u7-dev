import { expect, it } from 'bun:test';
import { duration } from './duration';

it.each([
  [0, '0 мин'],
  [40, '40 мин'],
  [60, '1 ч'],
  [65, '1 ч 5 мин'],
  [1500, '25 ч'],
])('%d мин — «%s»', (minutes, words) => {
  expect(duration(minutes)).toBe(words);
});
