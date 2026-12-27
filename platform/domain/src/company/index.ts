// API домена модуля company для своего пакета реализации (включая контракт).

export {
  CompanyAr,
  CompanyArDef,
  type CreateCompany,
} from './company/company.ar';
export { CompanyEvents } from './company/company.events';
export {
  type CompanyCtx,
  CompanyPolicy,
  type CompanyProjectCtx,
  type CompanyStageCtx,
} from './company/company.policy';
export { SyncStageTasksJobDef } from './company/job/sync-stage-tasks.job';
export {
  isStageTaskDone,
  StageTaskKind,
  type StageTasks,
  stageTasks,
} from './company/stage-tasks';
export * from './contract';
// gen:exports
