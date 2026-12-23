import {
  MyRecordScreenDef,
  ReceptionUiModuleDef,
  WelcomeScreenDef,
} from '@u7-dev/ui';
import { CodeLoader, CodeLoaders } from 'dmg-ui';
// gen:imports

/** Реестр кода раздела «Приём». */
export const receptionCodes: CodeLoaders = CodeLoaders.of(
  ReceptionUiModuleDef,
  [
    CodeLoader.screen(
      WelcomeScreenDef,
      async () =>
        new (await import('./meet-company/welcome.scode')).WelcomeScreenCode(),
    ),
    CodeLoader.screen(
      MyRecordScreenDef,
      async () =>
        new (
          await import('./meet-company/my-record.scode')
        ).MyRecordScreenCode(),
    ),
    // gen:codes
  ],
);
