import { F } from 'dmg-core';
import * as v from 'valibot';

export const DeedId = F.uuid('цели или задачи');

/** Дело строкой списка: в тексте — имя и слово, на кнопке — они же короче. */
export const DeedRow = {
  id: DeedId,
  number: v.pipe(
    v.optional(v.number()),
    v.description('Которая цель по плану, закрытые в счёт; нет — это задача'),
  ),
  name: v.pipe(v.string(), v.description('Имя цели или что сделать')),
  words: v.pipe(v.string(), v.description('Чей ход или что с целью')),
  line: v.pipe(v.string(), v.description('То же одной короткой строкой')),
};

/** Чего из дел сейчас не прочитать. */
export const DeedsUnread = v.pipe(
  v.optional(v.array(v.picklist(['goals', 'tasks']))),
  v.description('Что внутри сейчас не прочитать; нет — прочитано всё'),
);
