import { F } from 'dmg-core';
import * as v from 'valibot';

/** Где стоит цель: одинаково в обеих карточках задач. */
export const GoalStanding = {
  topId: F.uuid('проекта, внутри которого цель, на любой глубине'),
  project: v.pipe(v.string(), v.description('Имя этого проекта')),
  name: v.pipe(v.string(), v.description('Имя цели')),
};
