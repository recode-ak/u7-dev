import { AppDef } from 'dmg-core';
import { CompanyModuleDef } from './company/contract';
import { HistoryModuleDef } from './history/contract';
import { LaborModuleDef } from './labor/contract';
import { PolisModuleDef } from './polis/contract';
import { ProjectsModuleDef } from './projects/contract';
import { UserModuleDef } from './user/contract';
// gen:imports

/** Манифест приложения: полный состав модулей (MAN-15). */
export const U7DevAppDef = AppDef.define({
  name: 'u7-dev',
  label: 'u7-dev',
  description:
    'Компания разработки приложений в Уральске: люди приходят через бота компании',
  modules: [
    UserModuleDef,
    PolisModuleDef,
    ProjectsModuleDef,
    LaborModuleDef,
    HistoryModuleDef,
    CompanyModuleDef,
    // gen:modules
  ],
});
