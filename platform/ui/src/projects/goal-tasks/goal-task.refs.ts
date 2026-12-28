import { F } from 'dmg-core';
import * as v from 'valibot';

/** Что сверка кладёт в задачу о цели и получает обратно; значения — строки. */
export const GoalTaskRefs = v.object({
  projectId: F.uuid('цели'),
});
