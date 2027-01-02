import {
  AcceptGoalUcDef,
  AddGoalUcDef,
  CancelTaskUcDef,
  CompleteTaskUcDef,
  CreateProjectUcDef,
  CreateTaskUcDef,
  StartGoalUcDef,
  StopProjectUcDef,
  SubmitGoalUcDef,
} from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import { UserCaller } from 'dmg-core';
import { Trace } from 'dmg-core/app';
import type {
  DevCurrent,
  DevGoal,
  DevTask,
  GoalSender,
} from './dev-goals.types';

/** Канал агента: так open-polis узнаёт, что пишет он, а не человек сам. */
const AGENT = 'agent';

/**
 * Заводит учебные цели командами того, кто ведёт проект: он же их и
 * принимает. Примеры open-polis вложенных целей и задач не умеют.
 */
export class DevGoals {
  constructor(
    private readonly send: GoalSender,
    private readonly manager: string,
    /** Останавливает цели он: тому, кто ведёт, этого нельзя. */
    private readonly organizer = manager,
  ) {}

  /** Цели по порядку плана; что внутри — раньше сдачи: открытое ей мешает. */
  async add(goalId: string, goals: readonly DevGoal[]): Promise<void> {
    for (const { step, goals: inner = [], tasks = [], ...goal } of goals) {
      const { projectId } = goal;
      await this.act(AddGoalUcDef.command({ goalId, ...goal }));
      await this.addTasks(tasks, projectId);
      if (step === 'next') continue;
      await this.act(StartGoalUcDef.command({ projectId }));
      await this.add(projectId, inner);
      if (step === 'started') continue;
      if (step === 'stopped') {
        await this.act(
          StopProjectUcDef.command({ projectId, reason: 'Решили не делать.' }),
          this.organizer,
        );
        continue;
      }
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

  /** Цель в «Текущие» и её задачи. */
  async addCurrent({ authorId, tasks, ...goal }: DevCurrent): Promise<void> {
    await this.act(
      CreateProjectUcDef.command({ ...goal, current: true }),
      authorId,
    );
    await this.addTasks(tasks, goal.projectId);
  }

  /** Задачи в цель или проект; `goalId` нет — в «Текущие». */
  async addTasks(tasks: readonly DevTask[], goalId?: string): Promise<void> {
    for (const { authorId, done, cancelled, personIds, ...task } of tasks) {
      const taskId = crypto.randomUUID();
      const isOfAgent = !task.assigneeId && !personIds;
      await this.act(
        CreateTaskUcDef.command({
          taskId,
          ...task,
          ...(goalId === undefined ? {} : { goalId }),
          ...(personIds === undefined ? {} : { personIds: [...personIds] }),
        }),
        authorId,
        isOfAgent ? AGENT : undefined,
      );
      if (cancelled !== undefined) {
        await this.act(
          CancelTaskUcDef.command({ taskId, reason: cancelled }),
          authorId,
        );
      }
      if (done === undefined) continue;
      await this.act(
        CompleteTaskUcDef.command({ taskId, words: done }),
        task.assigneeId,
      );
    }
  }

  private async act(
    command: Parameters<GoalSender>[0],
    by = this.manager,
    channel?: string,
  ): Promise<void> {
    const sent = await this.send(
      command,
      new UserCaller<AppUser>({ uuid: by, hasRole: () => false }),
      Trace.fromRequest({
        requestId: crypto.randomUUID(),
        ...(channel === undefined ? {} : { channel: { name: channel } }),
      }),
    );
    if (!sent.ok) throw new Error(`учебные дела: ${sent.error.code}`);
  }
}
