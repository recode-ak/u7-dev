import * as v from 'valibot';

/** Цель сдал агент: одинаково в «На мне» и на карточке цели. */
export const ByAgent = {
  agentFor: v.pipe(
    v.optional(v.string()),
    v.description(
      'По чьему поручению сдал агент; нет — сдал сам человек, не сдавали или имени не прочитать',
    ),
  ),
  agentForUnknown: v.pipe(
    v.optional(v.literal(true)),
    v.description('Сдал агент, а имени того, кто поручил, не прочитать'),
  ),
};
