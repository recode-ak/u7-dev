import { F } from 'dmg-core';
import * as v from 'valibot';

/** Где стоит дело: ступени сверху вниз, само дело сюда не входит. */
export const DeedPath = v.array(
  v.object({
    kind: v.pipe(
      v.picklist(['project', 'goal']),
      v.description('Проект или цель внутри него'),
    ),
    name: v.pipe(v.string(), v.description('Имя проекта или цели')),
  }),
);

/** Ступень прямо над делом: что откроет кнопка вверх. */
export const DeedAbove = v.object({
  goalId: v.pipe(
    v.optional(F.uuid('проекта или цели')),
    v.description(
      'Внутри чего стоит цель выше; нет — выше сам проект или цель из «Текущих»',
    ),
  ),
  projectId: F.uuid('проекта или цели выше'),
  current: v.pipe(
    v.optional(v.literal(true)),
    v.description(
      'Выше — цель из «Текущих»: её, как и проект, открывает его карточка; нет — не она',
    ),
  ),
});
