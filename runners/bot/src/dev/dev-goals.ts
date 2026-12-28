import {
  AcceptGoalUcDef,
  AddGoalUcDef,
  StartGoalUcDef,
  SubmitGoalUcDef,
} from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import { UserCaller } from 'dmg-core';
import { Trace } from 'dmg-core/app';
import type { DevGoal, GoalSender } from './dev-goals.types';

/**
 * Заводит учебные цели командами того, кто ведёт проект: он же их и
 * принимает. Примеры open-polis вложенных целей не умеют.
 */
export class DevGoals {
  private readonly caller: UserCaller<AppUser>;

  constructor(
    private readonly send: GoalSender,
    manager: string,
  ) {
    this.caller = new UserCaller({ uuid: manager, hasRole: () => false });
  }

  /** Цели по порядку плана; что внутри — раньше сдачи: открытое ей мешает. */
  async add(goalId: string, goals: readonly DevGoal[]): Promise<void> {
    for (const { step, goals: inner = [], ...goal } of goals) {
      const { projectId } = goal;
      await this.act(AddGoalUcDef.command({ goalId, ...goal }));
      if (step === 'next') continue;
      await this.act(StartGoalUcDef.command({ projectId }));
      await this.add(projectId, inner);
      if (step === 'started') continue;
      await this.act(
        SubmitGoalUcDef.command({
          projectId,
          ready: 'Готово.',
          where: 'На тестовом сайте.',
        }),
      );
      if (step === 'submitted') continue;
      await this.act(
        AcceptGoalUcDef.command({
          projectId,
          words: 'Проверено, всё работает.',
          basis: 'own',
        }),
      );
    }
  }

  private async act(command: Parameters<GoalSender>[0]): Promise<void> {
    const trace = Trace.fromRequest({ requestId: crypto.randomUUID() });
    const done = await this.send(command, this.caller, trace);
    if (!done.ok) throw new Error(`учебная цель: ${done.error.code}`);
  }
}
