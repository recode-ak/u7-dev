import { F } from 'dmg-core';
import * as v from 'valibot';

export const DeedId = F.uuid('дела, проекта или компании');

/** Строка дерева дел: в тексте — целиком, на кнопке — номер. */
export const DeedRow = v.object({
  kind: v.pipe(
    v.picklist(['current', 'project', 'goal', 'task']),
    v.description('«Текущие», проект, цель или задача'),
  ),
  id: v.pipe(
    DeedId,
    v.description('Что откроет строка; у «Текущих» — компания'),
  ),
  goalId: v.pipe(
    v.optional(F.uuid('проекта или цели')),
    v.description('Внутри чего стоит цель; нет — ни внутри чего или не цель'),
  ),
  number: v.pipe(
    v.string(),
    v.description(
      'Номер на этом экране: 1, 1.1, 1.1.1; места в плане не значит',
    ),
  ),
  level: v.pipe(v.number(), v.description('Ступень, с единицы')),
  name: v.pipe(v.string(), v.description('Имя проекта или цели, что сделать')),
  words: v.pipe(
    v.optional(v.string()),
    v.description(
      'Чей ход, что с целью или чем кончился проект; нет — сказать нечего',
    ),
  ),
  inside: v.pipe(
    v.optional(v.string()),
    v.description(
      'Сколько открытого под строкой и сколько из него ждёт читателя; нет — внутри пусто, всё видно или не сосчитать',
    ),
  ),
  place: v.pipe(
    v.optional(v.string()),
    v.description(
      'В какой цели лежит, когда по ступеням этого не видно; нет — видно',
    ),
  ),
  line: v.pipe(v.string(), v.description('Вся строка коротко')),
});
export type DeedRow = v.InferOutput<typeof DeedRow>;

/** Дерево дел на экране: страница строк сверху вниз. */
export const DeedsPage = {
  deeds: v.pipe(
    v.optional(v.array(DeedRow)),
    v.description(
      'Открытое сверху вниз, цели раньше задач; пусто — его нет; нет поля — не прочитать',
    ),
  ),
  page: v.pipe(
    v.optional(v.number()),
    v.description('Какая это страница, с единицы; нет — она одна'),
  ),
  more: v.pipe(
    v.optional(v.literal(true)),
    v.description('Есть и следующая страница'),
  ),
};

/** Чего из дел сейчас не прочитать. */
export const DeedsUnread = v.pipe(
  v.optional(v.array(v.picklist(['goals', 'tasks']))),
  v.description('Что внутри сейчас не прочитать; нет — прочитано всё'),
);

/** Что на карточке известно о закрытом внутри, на любой глубине. */
export const ClosedInside = {
  hasClosed: v.pipe(
    v.optional(v.literal(true)),
    v.description('Внутри есть закрытое; нет — его нет или не прочитать'),
  ),
  closedCount: v.pipe(
    v.optional(v.number()),
    v.description(
      'Сколько закрытого внутри; нет — ничего или прочиталось не всё',
    ),
  ),
};
