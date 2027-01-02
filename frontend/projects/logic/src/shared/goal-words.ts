import { GOAL_STEPS, YOURS_TO_ACCEPT } from '@u7-dev/ui';
import type { NestedGoal } from './goal.types';
import { namedLine } from './named-line';

type Reader = string | undefined;

export const waits = (
  goal: Pick<NestedGoal, 'state' | 'step'> | undefined,
): boolean => goal?.state === 'open' && goal.step === 'submitted';

/** Ждёт решения того, кто смотрит. */
export const waitsFor = (goal: NestedGoal, reader: Reader): boolean =>
  waits(goal) && goal.acceptors.some(({ personId }) => personId === reader);

/** Что с целью — одним словом, теми же, что в итогах. */
export const goalWords = (goal: NestedGoal, reader: Reader): string => {
  if (goal.state === 'stopped') return GOAL_STEPS.stopped.one;
  return waitsFor(goal, reader) ? YOURS_TO_ACCEPT : GOAL_STEPS[goal.step].one;
};

const OR = new Intl.ListFormat('ru', { type: 'disjunction' });

/** Сданная цель — ещё и кто её примет: безымянных не называем. */
export const acceptorWords = (goal: NestedGoal, reader: Reader): string => {
  const words = goalWords(goal, reader);
  if (waitsFor(goal, reader)) return words;
  const names = goal.acceptors.flatMap(({ name }) => name ?? []);
  return names.length === 0 ? words : `${words}, примет ${OR.format(names)}`;
};

/** Кнопка цели: номер по плану, имя и состояние. */
export const goalLine = (
  number: number,
  goal: NestedGoal,
  reader: Reader,
  mark = '',
): string =>
  namedLine(goal.name, goalWords(goal, reader), `${number}. ${mark}`);
