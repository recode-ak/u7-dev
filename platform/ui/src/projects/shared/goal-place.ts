import { F } from 'dmg-core';
import * as v from 'valibot';

/** В каком порядке листают и показывают список. */
export const GoalOrder = v.pipe(
  v.picklist(['priority', 'plan', 'due']),
  v.description('По приоритету, по плану или по сроку'),
);

/** Чьи цели и настройки просмотра: едут в адресе, пока смотрят цели. */
export const GoalsPlace = {
  goalId: F.uuid('проекта или цели, внутри которой смотрят'),
  order: v.pipe(
    v.optional(GoalOrder),
    v.description('Порядок целей; нет — по приоритету'),
  ),
  closed: v.pipe(
    v.optional(v.boolean()),
    v.description(
      'Листать ли и закрытые цели; нет — только открытые, пока они есть',
    ),
  ),
};

/** Ещё и цель, с которой пришли. */
export const GoalPlace = {
  ...GoalsPlace,
  projectId: v.pipe(
    v.optional(F.uuid('цели')),
    v.description('Какая цель; нет — первая по порядку'),
  ),
};
