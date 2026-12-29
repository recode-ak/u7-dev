import { CompanyModuleDef } from '@u7-dev/domain/company';
import type { Identified } from 'dmg-core';
import { type ModuleDeps, ModuleFromDef, type ModuleMap } from 'dmg-core/app';
import type { CompanyRepo } from './company/company.repo';
import { AnnounceSummaryJob } from './company/job/announce-summary.job';
import { SyncGoalTasksJob } from './company/job/sync-goal-tasks.job';
import { AcceptGoalUc } from './company/uc/accept-goal.uc';
import { EditProjectUc } from './company/uc/edit-project.uc';
import { EditRecordUc } from './company/uc/edit-record.uc';
import { EditTextUc } from './company/uc/edit-text.uc';
import { GetCompanyTextsUc } from './company/uc/get-company-texts.uc';
import { GetProjectRightsUc } from './company/uc/get-project-rights.uc';
import { RestoreTextUc } from './company/uc/restore-text.uc';
import { ReturnGoalUc } from './company/uc/return-goal.uc';
import { StartProjectUc } from './company/uc/start-project.uc';
// gen:defs:imports

/** Резолвер модуля: зависимости фреймворка (`ModuleDeps`) + репозитории. */
export type CompanyDeps = ModuleDeps & {
  readonly companyRepo: CompanyRepo;
  /** Наша компания: о ней задания; нет — им нечего делать. */
  readonly companyId?: string | undefined;
  // gen:deps
};

/** Карта «Def → класс» модуля company (API-05). */
export const companyMap = {
  useCases: {
    editText: EditTextUc,
    restoreText: RestoreTextUc,
    editRecord: EditRecordUc,
    getCompanyTexts: GetCompanyTextsUc,
    startProject: StartProjectUc,
    editProject: EditProjectUc,
    acceptGoal: AcceptGoalUc,
    returnGoal: ReturnGoalUc,
    getProjectRights: GetProjectRightsUc,
    // gen:defs:useCases
  },
  reactions: {
    // gen:defs:reactions
  },
  jobs: {
    syncGoalTasks: SyncGoalTasksJob,
    announceSummary: AnnounceSummaryJob,
    // gen:defs:jobs
  },
} satisfies ModuleMap<typeof CompanyModuleDef, CompanyDeps, Identified>;

/** Модуль company с зависимостями — для сборки приложения. */
export function createCompanyModule(deps: CompanyDeps) {
  return new ModuleFromDef<typeof CompanyModuleDef, CompanyDeps, Identified>(
    CompanyModuleDef,
    companyMap,
    deps,
  );
}
