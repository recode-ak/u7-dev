import { describe, expect, it } from 'bun:test';
import { goalsInOrder } from './goals-in-order';

const GOALS = [
  { no: 1, state: 'completed', step: 'accepted', due: '2026-12-01' },
  { no: 2, state: 'open', step: 'next', due: '2027-03-01' },
  { no: 3, state: 'open', step: 'started', due: '2027-01-03' },
  { no: 4, state: 'open', step: 'submitted' },
  { no: 5, state: 'open', step: 'next', due: '2027-01-03' },
  { no: 6, state: 'stopped', step: 'submitted' },
] as const;

describe('порядок целей', () => {
  it.each([
    [undefined, [4, 3, 2, 5, 6, 1]],
    ['priority', [4, 3, 2, 5, 6, 1]],
    ['plan', [1, 2, 3, 4, 5, 6]],
    ['due', [3, 5, 2, 4, 1, 6]],
  ] as const)('%s', (order, expected) => {
    expect(goalsInOrder(GOALS, order).map(({ no }) => no)).toEqual([
      ...expected,
    ]);
  });
});
