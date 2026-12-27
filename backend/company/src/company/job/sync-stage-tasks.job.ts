import {
  type CompanyModuleDef,
  isStageTaskDone,
  OUR_APP,
  StageTaskKind,
  type StageTasks,
  SyncStageTasksJobDef,
  stageTasks,
} from '@u7-dev/domain/company';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import {
  CloseAppTaskUcDef,
  GetProjectUcDef,
  ListAppTasksUcDef,
  ListProjectsUcDef,
  ProjectErrors,
  SyncAppTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { type OutputOf, ok } from 'dmg-core';
import {
  JobFromDef,
  type JobReport,
  type JobRun,
  type Trace,
} from 'dmg-core/app';
import type { CompanyDeps } from '../../company.module';

type Project = OutputOf<typeof GetProjectUcDef>;
type Kind = keyof StageTasks;

/** Виды по одному: отказ сверки одного не мешает другому. */
const KINDS = ['accept', 'rework'] as const satisfies Kind[];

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
    const { trace } = job;
    const projects = await this.openProjects(companyId, trace);
    return job.forEach(KINDS, async (kind) => {
      if (!projects.ok) return projects;
      const { leaderId, byId } = projects.value;
      // Раньше сверки: она закрыла бы сделанное как отменённое.
      const closed = await this.closeDone(kind, byId, trace);
      if (!closed.ok) return closed;
      const items = [...byId.values()].flatMap(
        (project) => stageTasks(project, { leaderId })[kind],
      );
      return this.sync(StageTaskKind[kind], items, trace);
    });
  }

  /** Все открытые проекты компании со стадиями — целиком или отказ. */
  private async openProjects(polisId: string, trace: Trace) {
    const [polis, projects] = await Promise.all([
      this.call(GetPolisUcDef, { polisId }, this.caller, trace),
      this.call(ListProjectsUcDef, { polisId }, this.caller, trace),
    ]);
    if (!polis.ok) return polis;
    if (!projects.ok) return projects;
    const byId = new Map<string, Project>();
    for (const { projectId, state } of projects.value) {
      if (state !== 'open') continue;
      const project = await this.project(projectId, trace);
      if (!project.ok) return project;
      byId.set(projectId, project.value);
    }
    return ok({ leaderId: polis.value.leader.personId, byId });
  }

  private async closeDone(
    kind: Kind,
    open: ReadonlyMap<string, Project>,
    trace: Trace,
  ) {
    const name = StageTaskKind[kind];
    const tasks = await this.call(
      ListAppTasksUcDef,
      { app: OUR_APP, kind: name },
      this.caller,
      trace,
    );
    if (!tasks.ok) return tasks;
    for (const { app } of tasks.value) {
      const projectId = app?.refs?.projectId;
      if (app === undefined || projectId === undefined) continue;
      const known = open.get(projectId);
      const project = known ? ok(known) : await this.project(projectId, trace);
      if (!project.ok) {
        // Проекта больше нет — задачу отменит сверка.
        if (project.error.code === ProjectErrors.NOT_FOUND.code) continue;
        return project;
      }
      if (!isStageTaskDone(kind, project.value, app)) continue;
      const closed = await this.call(
        CloseAppTaskUcDef,
        { kind: name, key: app.key, outcome: 'done' },
        this.caller,
        trace,
      );
      if (!closed.ok) return closed;
    }
    return ok();
  }

  private project(projectId: string, trace: Trace) {
    return this.call(GetProjectUcDef, { projectId }, this.caller, trace);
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
