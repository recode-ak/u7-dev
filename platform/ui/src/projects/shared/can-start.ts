import * as v from 'valibot';

/** Показать ли «Завести проект»: на странице проекта и в списке. */
export const CanStart = v.pipe(
  v.boolean(),
  v.description('Может ли человек заводить проекты'),
);
