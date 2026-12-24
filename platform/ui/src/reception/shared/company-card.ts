import * as v from 'valibot';

/** Сколько имён называем; остальные — числом. */
export const NAMES_MAX = 10;

const count = (min: number, description: string) =>
  v.pipe(v.number(), v.integer(), v.minValue(min), v.description(description));

/** Компания целиком, какой её записали в open-polis; uuid и голосов здесь нет. */
export const CompanyCard = v.object({
  name: v.pipe(v.string(), v.description('Имя компании')),
  description: v.pipe(
    v.optional(v.string()),
    v.description('Чем занимается, словами компании; нет — не описана'),
  ),
  leader: v.pipe(
    v.optional(v.string()),
    v.description('Имя руководителя; нет — имя неизвестно'),
  ),
  voicePath: v.pipe(
    v.optional(v.string()),
    v.description('Как получить голос, словами компании; нет — не записано'),
  ),
  members: count(1, 'Сколько людей состоит в компании'),
  names: v.pipe(
    v.array(v.string()),
    v.maxLength(NAMES_MAX),
    v.description('Имена членов, первые по порядку; пусто — имён не знаем'),
  ),
  more: count(0, 'Сколько людей сверх названных; никого не назвали — ноль'),
});

export type CompanyCard = v.InferOutput<typeof CompanyCard>;
