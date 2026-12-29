import * as v from 'valibot';

/** Что мешает к концу дня: одно и то же на экране и в сообщении. */
export const SummaryBlockers = v.object({
  shown: v.pipe(
    v.array(
      v.object({
        text: v.pipe(v.string(), v.description('Что мешает, как записано')),
        place: v.pipe(
          v.optional(v.string()),
          v.description('Проект или цель, где мешает; нет — сам, о ком итог'),
        ),
        said: v.pipe(
          v.optional(v.string()),
          v.description('Когда сказали, словами; есть у прежних помех'),
        ),
        maybeCleared: v.pipe(
          v.boolean(),
          v.description('Возможно, снята: точно не известно'),
        ),
      }),
    ),
    v.description('Сперва те, что мешают, потом «возможно, снятые»'),
  ),
  more: v.pipe(v.number(), v.description('Сколько помех не поместилось')),
});

export type SummaryBlockers = v.InferOutput<typeof SummaryBlockers>;
