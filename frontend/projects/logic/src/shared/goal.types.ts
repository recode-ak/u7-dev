import type { ListNestedGoalsUcDef } from '@u7-dev/domain/projects/contract';
import type { OutputOf } from 'dmg-core';

/** Цель внутри проекта или другой цели, как её отдаёт open-polis. */
export type NestedGoal = OutputOf<typeof ListNestedGoalsUcDef>[number];
