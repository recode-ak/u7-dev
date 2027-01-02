import type { App } from '@u7-dev/assembly';
import { ProjectsModuleDef } from '@u7-dev/domain/projects/contract';
import type { Timestamp } from 'dmg-core';
import { bakeryGoals, bakeryTasks } from './dev-bakery';
import { DevGoals } from './dev-goals';
import type { GoalSender } from './dev-goals.types';
import {
  BAKERY,
  devCurrent,
  devCurrentTasks,
  devOwnGoals,
  OWN,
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
  /** Перед каждой командой: стоячие часы мира тестов двигает он сам. */
  tick: () => void = () => {},
): Promise<void> => {
  const { app } = source;
  const send: GoalSender = async (command, caller, trace) => {
    tick();
    source.app = trace.channel?.name ?? app;
    try {
      return await api.dispatch(ProjectsModuleDef, command, caller, trace);
    } finally {
      source.app = app;
    }
  };
  const goals = new DevGoals(send, whose.member, whose.leader);
  await goals.add(BAKERY, bakeryGoals(whose, now));
  await goals.addTasks(bakeryTasks(whose), BAKERY);
  await new DevGoals(send, whose.leader).add(OWN, devOwnGoals(whose));
  await goals.addCurrent(devCurrent(whose));
  await goals.addTasks(devCurrentTasks(whose));
};
