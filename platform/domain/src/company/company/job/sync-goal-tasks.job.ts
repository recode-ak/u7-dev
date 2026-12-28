import { JobDef } from 'dmg-core';
import {
  CloseAppTaskUcDef,
  GetProjectUcDef,
  ListAppTasksUcDef,
  ListAwaitingGoalsUcDef,
  SyncAppTasksUcDef,
} from '../../../projects/contract';

/**
 * Час: о смене того, кто принимает вложенную, open-polis не сообщает, и до
 * сверки задача висит у прежнего.
 */
export const SYNC_GOAL_TASKS_INTERVAL_MS = 60 * 60 * 1000;

export const SyncGoalTasksJobDef = JobDef.define({
  name: 'syncGoalTasks',
  label: 'Сверить задачи о целях',
  description:
    'При старте и раз в час приводит задачи «Прими цель» и «Доделай цель» в open-polis к тому, что ждёт в проектах компании: сделанные закрывает выполненными, недостающие открывает, лишние отменяет. Цели не прочитаны — их задачи не меняет: неполный список закрыл бы нужные. Задачи о стадиях, которые остались от прежнего бота, отменяет.',
  schedule: {
    kind: 'interval',
    intervalMs: SYNC_GOAL_TASKS_INTERVAL_MS,
    runAtStart: true,
  },
  calls: [
    ListAwaitingGoalsUcDef,
    GetProjectUcDef,
    ListAppTasksUcDef,
    CloseAppTaskUcDef,
    SyncAppTasksUcDef,
  ],
});
