import { F } from 'dmg-core';
import * as v from 'valibot';

/** Что сверка кладёт в задачу о стадии и получает обратно; значения — строки. */
export const StageTaskRefs = v.object({
  projectId: F.uuid('проекта'),
  stage: v.pipe(v.string(), v.toNumber(), v.integer(), v.minValue(1)),
});
