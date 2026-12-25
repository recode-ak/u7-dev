import { ModuleDef } from 'dmg-core';
import { PolisModuleDef } from '../polis/contract';
import { ProjectsModuleDef } from '../projects/contract';
import { CompanyArDef } from './company/company.ar';
import { EditTextUcDef } from './company/uc/edit-text.uc';
import { GetCompanyTextsUcDef } from './company/uc/get-company-texts.uc';
import { GetProjectRightsUcDef } from './company/uc/get-project-rights.uc';
import { RestoreTextUcDef } from './company/uc/restore-text.uc';
import { StartProjectUcDef } from './company/uc/start-project.uc';
// gen:defs:imports

export const CompanyModuleDef = ModuleDef.define({
  name: 'company',
  label: 'Компания',
  description:
    'Хранит, что компания говорит о себе в «Приёмной», и решает, кому это править и кому заводить проекты.',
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
    GetCompanyTextsUcDef,
    StartProjectUcDef,
    GetProjectRightsUcDef,
    // gen:defs:useCases
  ],
  reactions: [
    // gen:defs:reactions
  ],
  jobs: [
    // gen:defs:jobs
  ],
});
