import * as v from 'valibot';

/** Что о проекте говорят и список, и его страница. */
export const ProjectFacts = {
  name: v.pipe(v.string(), v.description('Имя проекта')),
  customer: v.pipe(
    v.optional(v.string()),
    v.description('Для кого; нет — проект компании для себя'),
  ),
  state: v.pipe(
    v.picklist(['open', 'completed', 'stopped']),
    v.description('Идёт, выполнен или остановлен'),
  ),
  due: v.pipe(
    v.optional(v.string()),
    v.description('Срок, день словами; нет — не называли'),
  ),
  accepted: v.pipe(v.number(), v.description('Сколько частей принято')),
  submitted: v.pipe(
    v.number(),
    v.description('Сколько частей сделано и ждёт приёмки'),
  ),
  total: v.pipe(v.number(), v.description('Сколько частей в плане')),
};
