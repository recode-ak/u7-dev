import * as v from 'valibot';

/** Счёт целей за всё время, а не за день или неделю. */
export const GoalCount = v.object({
  accepted: v.pipe(v.number(), v.description('Сколько приняли люди')),
  done: v.pipe(
    v.number(),
    v.description('Сколько выполнило приложение, без приёмки'),
  ),
  total: v.pipe(v.number(), v.description('Сколько всего')),
});
