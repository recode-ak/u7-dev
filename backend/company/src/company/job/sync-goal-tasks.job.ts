import {
  type AwaitingGoal,
  type CompanyModuleDef,
  GoalTaskKind,
  type GoalTasks,
  goalTasks,
  isGoalTaskDone,
  OUR_APP,
  RETIRED_TASK_KINDS,
  SyncGoalTasksJobDef,
} from '@u7-dev/domain/company';
import {
  CloseAppTaskUcDef,
  GetProjectUcDef,
  ListAppTasksUcDef,
  ListAwaitingGoalsUcDef,
  ProjectErrors,
  SyncAppTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { ok } from 'dmg-core';
import {
  JobFromDef,
  type JobReport,
  type JobRun,
  type Trace,
} from 'dmg-core/app';
import type { CompanyDeps } from '../../company.module';

type Kind = keyof GoalTasks;

/** Виды по одному: отказ сверки одного не мешает другому. */
const KINDS = ['accept', 'rework'] as const satisfies Kind[];

/**
 * Прогоны идут по одному, откуда бы ни позвали — расписание, весть, потеря
 * вестей: очередь держит сам `JobFromDef`, а open-polis требует её от сбора
 * списка до ответа сверки.
 */
export class SyncGoalTasksJob extends JobFromDef<
  typeof SyncGoalTasksJobDef,
  CompanyDeps
> {
  constructor(deps: CompanyDeps, module: typeof CompanyModuleDef) {
    super(SyncGoalTasksJobDef, deps, module);
  }

  /** Нашей компании раннер не назвал — сверять нечего. */
  protected async run(job: JobRun): Promise<JobReport> {
    const { companyId: polisId } = this.resolve;
    if (polisId === undefined) return job.forEach([], async () => ok());
    const { trace } = job;
    const goals = await this.call(
      ListAwaitingGoalsUcDef,
      { polisId },
      this.caller,
      trace,
    );
    const steps = [
      ...KINDS.map((kind) => async () => {
        if (!goals.ok) return goals;
        // Раньше сверки: она закрыла бы сделанное как отменённое.
        const closed = await this.closeDone(kind, goals.value, trace);
        if (!closed.ok) return closed;
        const items = goalTasks(goals.value, { polisId })[kind];
        return this.sync(GoalTaskKind[kind], items, trace);
      }),
      ...RETIRED_TASK_KINDS.map((kind) => () => this.sync(kind, [], trace)),
    ];
    return job.forEach(steps, (step) => step());
  }

  private async closeDone(
    kind: Kind,
    awaiting: readonly AwaitingGoal[],
    trace: Trace,
  ) {
    const name = GoalTaskKind[kind];
    const tasks = await this.call(
      ListAppTasksUcDef,
      { app: OUR_APP, kind: name },
      this.caller,
      trace,
    );
    if (!tasks.ok) return tasks;
    for (const { app } of tasks.value) {
      if (app === undefined) continue;
      const { key, since } = app;
      const known = awaiting.find(({ projectId }) => projectId === key);
      const goal = known ? ok(known) : await this.goal(key, trace);
      if (!goal.ok) {
        // Цели больше нет — задачу отменит сверка.
        if (goal.error.code === ProjectErrors.NOT_FOUND.code) continue;
        return goal;
      }
      if (!goal.value || !isGoalTaskDone(kind, goal.value, since)) continue;
      const closed = await this.call(
        CloseAppTaskUcDef,
        { kind: name, key, outcome: 'done' },
        this.caller,
        trace,
      );
      if (!closed.ok) return closed;
    }
    return ok();
  }

  /** Цель, которая больше ничего не ждёт: среди ждущих её нет. */
  private async goal(projectId: string, trace: Trace) {
    const found = await this.call(
      GetProjectUcDef,
      { projectId },
      this.caller,
      trace,
    );
    return found.ok ? ok(found.value.nested) : found;
  }

  private async sync(kind: string, items: GoalTasks['accept'], trace: Trace) {
    const synced = await this.call(
      SyncAppTasksUcDef,
      { kind, items: [...items] },
      this.caller,
      trace,
    );
    if (!synced.ok) return synced;
    // Строки, которых open-polis не взял: сверка прошла, а человек не узнает.
    for (const { key, code } of synced.value.refused) {
      this.resolve.app.logger.warn(
        this.def.name,
        `open-polis не взял задачу ${kind} ${key}: ${code}`,
      );
    }
    return ok();
  }
}
