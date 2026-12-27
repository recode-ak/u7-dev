import { JobDef } from 'dmg-core';
import { GetPolisUcDef } from '../../../polis/contract';
import {
  CloseAppTaskUcDef,
  GetProjectUcDef,
  ListAppTasksUcDef,
  ListProjectsUcDef,
  SyncAppTasksUcDef,
} from '../../../projects/contract';

export const SYNC_STAGE_TASKS_INTERVAL_MS = 24 * 60 * 60 * 1000;

export const SyncStageTasksJobDef = JobDef.define({
  name: 'syncStageTasks',
  label: 'Сверить задачи о стадиях',
  description:
    'При старте и раз в сутки приводит задачи «Прими стадию» и «Доделай стадию» в open-polis к тому, что сейчас в проектах компании: сделанные закрывает выполненными, недостающие открывает, лишние отменяет. Хоть один проект не прочитан — не меняет ничего: неполный список закрыл бы нужные.',
  schedule: {
    kind: 'interval',
    intervalMs: SYNC_STAGE_TASKS_INTERVAL_MS,
    runAtStart: true,
  },
  calls: [
    GetPolisUcDef,
    ListProjectsUcDef,
    GetProjectUcDef,
    ListAppTasksUcDef,
    CloseAppTaskUcDef,
    SyncAppTasksUcDef,
  ],
});
