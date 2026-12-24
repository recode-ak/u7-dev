import { AppDef } from 'dmg-core';
import { CompanyModuleDef } from './company/contract';
import { PolisModuleDef } from './polis/contract';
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
    CompanyModuleDef,
    // gen:modules
  ],
});
