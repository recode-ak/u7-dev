import { expect, it } from 'bun:test';
import { progress } from './progress';

it.each([
  ['open', 0, 'Принято стадий: 1 из 6'],
  ['open', 2, 'Принято стадий: 1 из 6, ждут приёмки: 2'],
  ['stopped', 2, 'Принято стадий: 1 из 6'],
] as const)('%s, сдано %i — «%s»', (state, submitted, text) => {
  expect(progress({ state, accepted: 1, submitted, total: 6 })).toBe(text);
});
