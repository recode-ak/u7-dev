import { ModuleDef } from 'dmg-core';
import { PolisModuleDef } from '../polis/contract';
import { CompanyArDef } from './company/company.ar';
import { EditTextUcDef } from './company/uc/edit-text.uc';
import { GetCompanyTextsUcDef } from './company/uc/get-company-texts.uc';
import { RestoreTextUcDef } from './company/uc/restore-text.uc';
// gen:defs:imports

export const CompanyModuleDef = ModuleDef.define({
  name: 'company',
  label: 'Компания',
  description:
    'Хранит, что компания говорит о себе в «Приёмной», и даёт руководителю это править.',
  dependsOn: [
    PolisModuleDef,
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
    // gen:defs:useCases
  ],
  reactions: [
    // gen:defs:reactions
  ],
  jobs: [
    // gen:defs:jobs
  ],
});
