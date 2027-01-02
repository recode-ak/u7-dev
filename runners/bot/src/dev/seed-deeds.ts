import type { App } from '@u7-dev/assembly';
import { ProjectsModuleDef } from '@u7-dev/domain/projects/contract';
import type { Timestamp } from 'dmg-core';
import { DevGoals } from './dev-goals';
import {
  BAKERY,
  devCurrent,
  devCurrentTasks,
  devGoals,
  devProjectTasks,
  type Whose,
} from './dev-projects';

/**
 * Учебные цели и задачи — командами, уже в собранном приложении. Источник в
 * памяти подписывает запрос своим именем, а не каналом: на время команды
 * агента имя меняем, иначе его задачу не поставить.
 */
export const seedDeeds = async (
  { api }: App,
  source: { app: string },
  whose: Whose,
  now: Timestamp,
): Promise<void> => {
  const { app } = source;
  const goals = new DevGoals(async (command, caller, trace) => {
    source.app = trace.channel?.name ?? app;
    try {
      return await api.dispatch(ProjectsModuleDef, command, caller, trace);
    } finally {
      source.app = app;
    }
  }, whose.member);
  await goals.add(BAKERY, devGoals(whose, now));
  await goals.addTasks(devProjectTasks(whose), BAKERY);
  await goals.addCurrent(devCurrent(whose));
  await goals.addTasks(devCurrentTasks(whose));
};
