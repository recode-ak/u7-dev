import type {
  GetTaskUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import type { OutputOf } from 'dmg-core';

/** Задача целиком, как её отдаёт open-polis. */
export type Task = OutputOf<typeof GetTaskUcDef>;

/** Она же строкой списка задач цели. */
export type ListedTask = OutputOf<typeof ListTasksUcDef>[number];
