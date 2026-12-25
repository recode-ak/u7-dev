import { describe, expect, it } from 'bun:test';
import { parseDays } from './days-text';

describe('parseDays', () => {
  it.each([
    ['3d', { from: { last: 3 } }],
    [' 2W ', { from: { last: 14 } }],
    ['3д', { from: { last: 3 } }],
    ['2н', { from: { last: 14 } }],
    ['2w - 1w', { from: { last: 14 }, to: { last: 7 } }],
    ['1w - 2w', { from: { last: 14 }, to: { last: 7 } }],
    ['2w-3d', { from: { last: 14 }, to: { last: 3 } }],
    ['10.01.2027', { from: { iso: '2027-01-10' } }],
    [
      '1.1.2027 – 10.01.2027',
      { from: { iso: '2027-01-01' }, to: { iso: '2027-01-10' } },
    ],
  ])('«%s» — понятно', (text, asked) => {
    expect(parseDays(text)).toEqual(asked);
  });

  it.each([
    '',
    'вчера',
    '0d',
    '3',
    '31.02.2027',
    '10.13.2027',
    '1w - 1w',
    '3d - 2d - 1d',
    '3d -',
  ])('«%s» — не дни', (text) => {
    expect(parseDays(text)).toBeUndefined();
  });
});
