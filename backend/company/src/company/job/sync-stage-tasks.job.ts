import {
  type CompanyModuleDef,
  StageTaskKind,
  type StageTasks,
  SyncStageTasksJobDef,
  stageTasks,
} from '@u7-dev/domain/company';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import {
  GetProjectUcDef,
  ListProjectsUcDef,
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

/** Виды по одному: отказ сверки одного не мешает другому. */
const KINDS = ['accept', 'rework'] as const satisfies (keyof StageTasks)[];

export class SyncStageTasksJob extends JobFromDef<
  typeof SyncStageTasksJobDef,
  CompanyDeps
> {
  constructor(deps: CompanyDeps, module: typeof CompanyModuleDef) {
    super(SyncStageTasksJobDef, deps, module);
  }

  /** Нашей компании раннер не назвал — сверять нечего. */
  protected async run(job: JobRun): Promise<JobReport> {
    const { companyId } = this.resolve;
    if (companyId === undefined) return job.forEach([], async () => ok());
    const tasks = await this.collect(companyId, job.trace);
    return job.forEach(KINDS, async (kind) =>
      tasks.ok
        ? this.sync(StageTaskKind[kind], tasks.value[kind], job.trace)
        : tasks,
    );
  }

  /** Кого ждут стадии всех открытых проектов — целиком или отказ. */
  private async collect(polisId: string, trace: Trace) {
    const [polis, projects] = await Promise.all([
      this.call(GetPolisUcDef, { polisId }, this.caller, trace),
      this.call(ListProjectsUcDef, { polisId }, this.caller, trace),
    ]);
    if (!polis.ok) return polis;
    if (!projects.ok) return projects;
    const leaderId = polis.value.leader.personId;
    const accept: StageTasks['accept'][number][] = [];
    const rework: StageTasks['rework'][number][] = [];
    for (const { projectId, state } of projects.value) {
      if (state !== 'open') continue;
      const project = await this.call(
        GetProjectUcDef,
        { projectId },
        this.caller,
        trace,
      );
      if (!project.ok) return project;
      const its = stageTasks(project.value, { leaderId });
      accept.push(...its.accept);
      rework.push(...its.rework);
    }
    return ok({ accept, rework });
  }

  private async sync(kind: string, items: StageTasks['accept'], trace: Trace) {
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
