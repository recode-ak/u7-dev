import {
  MyRecordScreenDef,
  ReceptionUiModuleDef,
  WelcomeScreenDef,
} from '@u7-dev/ui';
import { CodeLoader, CodeLoaders } from 'dmg-ui';
import type { OwnCompany } from './shared/company-facts.types';
// gen:imports

/**
 * Реестр кода раздела «Приём». Функция, а не константа: какая компания наша и
 * куда писать об ошибке настройки, знает раннер, а платформа коду экрана этого
 * не передаёт.
 */
export const receptionCodes = (company: OwnCompany): CodeLoaders =>
  CodeLoaders.of(ReceptionUiModuleDef, [
    CodeLoader.screen(
      WelcomeScreenDef,
      async () =>
        new (await import('./meet-company/welcome.scode')).WelcomeScreenCode(
          company,
        ),
    ),
    CodeLoader.screen(
      MyRecordScreenDef,
      async () =>
        new (await import('./meet-company/my-record.scode')).MyRecordScreenCode(
          company,
        ),
    ),
    // gen:codes
  ]);
