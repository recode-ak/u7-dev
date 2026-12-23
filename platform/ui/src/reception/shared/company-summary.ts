import * as v from 'valibot';

/** Место человека в компании: руководит, состоит, не состоит. */
export const CompanyPlace = v.pipe(
  v.picklist(['leader', 'member', 'none']),
  v.description(
    'Место человека в компании: leader — руководитель, member — член, none — не состоит',
  ),
);

export type CompanyPlace = v.InferOutput<typeof CompanyPlace>;

/** Сведения о компании, какими их показывает раздел. */
export const CompanySummary = v.object({
  name: v.pipe(v.string(), v.description('Имя компании')),
  description: v.pipe(
    v.optional(v.string()),
    v.description('Чем занимается, словами компании; нет — не описана'),
  ),
  leader: v.pipe(
    v.optional(v.string()),
    v.description('Имя руководителя; нет — имя неизвестно'),
  ),
  members: v.pipe(
    v.number(),
    v.integer(),
    v.minValue(1),
    v.description('Сколько людей состоит в компании'),
  ),
  place: CompanyPlace,
});

export type CompanySummary = v.InferOutput<typeof CompanySummary>;
