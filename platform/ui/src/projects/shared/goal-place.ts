import { F } from 'dmg-core';
import * as v from 'valibot';
import { ProjectsView } from './projects-place';

/** В каком порядке цели стоят в списке. */
export const GoalOrder = v.pipe(
  v.picklist(['priority', 'plan', 'due']),
  v.description('По приоритету, по плану или по сроку'),
);

/** Чьи цели и настройки списка: едут в адресе, пока смотрят цели. */
export const GoalsPlace = {
  ...ProjectsView,
  goalId: F.uuid('проекта или цели, внутри которой смотрят'),
  order: v.pipe(
    v.optional(GoalOrder),
    v.description('Порядок целей; нет — по приоритету'),
  ),
  closed: v.pipe(
    v.optional(v.boolean()),
    v.description(
      'Показывать ли закрытые цели; нет — список показывает, а карточка без цели в адресе открывает открытую',
    ),
  ),
};

/** Номер страницы списка в адресе; прежние адреса — без него. */
export const pageNumber = (list: string) =>
  v.pipe(
    v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))),
    v.description(`Страница ${list}, с единицы; нет — первая`),
  );

/** Ещё и сама цель и страница дел внутри неё. */
export const GoalPlace = {
  ...GoalsPlace,
  projectId: v.pipe(
    v.optional(F.uuid('цели')),
    v.description('Какая цель; нет — первая по порядку'),
  ),
  page: pageNumber('дел внутри цели'),
};
