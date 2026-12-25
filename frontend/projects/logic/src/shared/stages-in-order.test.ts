import { describe, expect, it } from 'bun:test';
import { stagesInOrder } from './stages-in-order';

const STAGES = [
  { stage: 1, state: 'accepted' },
  { stage: 2, state: 'next', due: '2027-03-01' },
  { stage: 3, state: 'started', due: '2027-01-03' },
  { stage: 4, state: 'submitted' },
  { stage: 5, state: 'next', due: '2027-01-03' },
] as const;

describe('порядок стадий', () => {
  it.each([
    [undefined, [4, 3, 2, 5, 1]],
    ['priority', [4, 3, 2, 5, 1]],
    ['plan', [1, 2, 3, 4, 5]],
    ['due', [3, 5, 2, 1, 4]],
  ] as const)('%s', (order, expected) => {
    expect(stagesInOrder(STAGES, order).map(({ stage }) => stage)).toEqual([
      ...expected,
    ]);
  });
});
