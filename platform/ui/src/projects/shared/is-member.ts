import * as v from 'valibot';

/** В «Проектах» сотруднику не показывают «Хочу заказать»; в «Приёмной» она у всех. */
export const IsMember = v.pipe(
  v.boolean(),
  v.description('Сотрудник ли это; не узнать — нет'),
);
