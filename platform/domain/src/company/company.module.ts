import { ModuleDef } from 'dmg-core';
import { PolisModuleDef } from '../polis/contract';
import { ProjectsModuleDef } from '../projects/contract';
import { CompanyArDef } from './company/company.ar';
import { SyncGoalTasksJobDef } from './company/job/sync-goal-tasks.job';
import { AcceptGoalUcDef } from './company/uc/accept-goal.uc';
import { EditProjectUcDef } from './company/uc/edit-project.uc';
import { EditRecordUcDef } from './company/uc/edit-record.uc';
import { EditTextUcDef } from './company/uc/edit-text.uc';
import { GetCompanyTextsUcDef } from './company/uc/get-company-texts.uc';
import { GetProjectRightsUcDef } from './company/uc/get-project-rights.uc';
import { RestoreTextUcDef } from './company/uc/restore-text.uc';
import { ReturnGoalUcDef } from './company/uc/return-goal.uc';
import { StartProjectUcDef } from './company/uc/start-project.uc';
// gen:defs:imports

export const CompanyModuleDef = ModuleDef.define({
  name: 'company',
  label: 'Компания',
  description:
    'Хранит, что компания говорит о себе в «Приёмной», и решает, кому править это и её запись в open-polis, кому заводить и менять проекты и принимать цели внутри них.',
  dependsOn: [
    PolisModuleDef,
    ProjectsModuleDef,
    // gen:defs:dependsOn
  ],
  aggregates: [
    CompanyArDef,
    // gen:defs:aggregates
  ],
  useCases: [
    EditTextUcDef,
    RestoreTextUcDef,
    EditRecordUcDef,
    GetCompanyTextsUcDef,
    StartProjectUcDef,
    EditProjectUcDef,
    AcceptGoalUcDef,
    ReturnGoalUcDef,
    GetProjectRightsUcDef,
    // gen:defs:useCases
  ],
  reactions: [
    // gen:defs:reactions
  ],
  jobs: [
    SyncGoalTasksJobDef,
    // gen:defs:jobs
  ],
});
