import { OUR_APP } from '@u7-dev/domain/company/contract';
import type { GetCurrentUcDef } from '@u7-dev/domain/projects/contract';
import type { OutputOf } from 'dmg-core';

type Current = OutputOf<typeof GetCurrentUcDef>;

/**
 * Открытое вне проектов. Задачи нашего приложения — напоминания людям о том,
 * что и так видно в «Делах»: их здесь нет.
 */
export const currentDeeds = ({ goals, tasks }: Current): Current => ({
  goals,
  tasks: tasks.filter(({ app }) => app?.name !== OUR_APP),
});
