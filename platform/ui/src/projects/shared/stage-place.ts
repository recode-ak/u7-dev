import { AcceptStageUcDef } from '@u7-dev/domain/company/contract';
import { F } from 'dmg-core';
import * as v from 'valibot';

export const StageNumber = AcceptStageUcDef.input.entries.stage;

/** В каком порядке листают и показывают список. */
export const StageOrder = v.pipe(
  v.picklist(['priority', 'plan', 'due']),
  v.description('По приоритету, по плану или по сроку'),
);

/** Проект и настройки просмотра: едут в адресе, пока смотрят стадии. */
export const StagesPlace = {
  projectId: F.uuid('проекта'),
  order: v.pipe(
    v.optional(StageOrder),
    v.description('Порядок стадий; нет — по приоритету'),
  ),
  accepted: v.pipe(
    v.optional(v.boolean()),
    v.description('Листать ли и принятые стадии; нет — только непринятые'),
  ),
};

/** Ещё и стадия, с которой пришли. */
export const StagePlace = {
  ...StagesPlace,
  stage: v.pipe(
    v.optional(StageNumber),
    v.description('Номер стадии; нет — первая по порядку'),
  ),
};
