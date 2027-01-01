import { F } from 'dmg-core';
import * as v from 'valibot';

// Куда с итога идут вниз и вверх: одно у дня и у недели.

export const Inside = v.pipe(
  v.optional(
    v.object({
      kind: v.pipe(
        v.picklist(['projects', 'goals', 'both']),
        v.description(
          'Что внутри; `both` — у проекта и свои цели, и проекты внутри',
        ),
      ),
      summaryId: F.uuid('итога'),
    }),
  ),
  v.description('Чьи итоги внутри; нет — показать нечего'),
);

export const Above = v.pipe(
  v.optional(
    v.object({
      kind: v.pipe(
        v.picklist(['company', 'department', 'project', 'upper']),
        v.description(
          'Кто это; `upper` — неизвестно, проект или подразделение',
        ),
      ),
      projectId: v.optional(F.uuid('проекта')),
      polisId: v.optional(F.uuid('полиса')),
    }),
  ),
  v.description('Чей итог ступенью выше; нет — выше некуда или неизвестно'),
);
