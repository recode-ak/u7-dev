// API домена модуля company для своего пакета реализации (включая контракт).

export {
  CompanyAr,
  CompanyArDef,
  type CreateCompany,
} from './company/company.ar';
export {
  type CompanyCtx,
  type CompanyGoalCtx,
  CompanyPolicy,
  type CompanyProjectCtx,
} from './company/company.policy';
export {
  type AwaitingGoal,
  GoalTaskKind,
  type GoalTasks,
  goalTasks,
  isGoalTaskDone,
  RETIRED_TASK_KINDS,
} from './company/goal-tasks';
export { AnnounceSummaryJobDef } from './company/job/announce-summary.job';
export { SyncGoalTasksJobDef } from './company/job/sync-goal-tasks.job';
export { ANNOUNCE_WITHIN_MS } from './company/summary-to-announce';
export * from './contract';
// gen:exports
