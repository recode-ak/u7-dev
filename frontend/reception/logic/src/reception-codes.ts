import {
  AboutCompanyScreenDef,
  CompanyRecordScreenDef,
  HaveTaskScreenDef,
  HelpScreenDef,
  HowWeWorkScreenDef,
  LeaderScreenDef,
  LobbyScreenDef,
  OrderContactScreenDef,
  ReceptionUiModuleDef,
  TextListScreenDef,
  TextPartScreenDef,
  WelcomeScreenDef,
  WorkContactScreenDef,
  WorkWithUsScreenDef,
} from '@u7-dev/ui';
import { CodeLoader, CodeLoaders } from 'dmg-ui';
import type { OwnCompany } from './shared/company-facts.types';
// gen:imports

/**
 * Реестр кода раздела «Приёмная». Функция, а не константа: какая компания
 * наша и куда писать об ошибке настройки, знает
 * раннер, а платформа коду экрана этого не передаёт.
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
      AboutCompanyScreenDef,
      async () =>
        new (
          await import('./meet-company/about-company.scode')
        ).AboutCompanyScreenCode(company),
    ),
    CodeLoader.screen(
      WorkWithUsScreenDef,
      async () =>
        new (
          await import('./meet-company/work-with-us.scode')
        ).WorkWithUsScreenCode(company),
    ),
    CodeLoader.screen(
      HowWeWorkScreenDef,
      async () =>
        new (
          await import('./meet-company/how-we-work.scode')
        ).HowWeWorkScreenCode(company),
    ),
    CodeLoader.screen(
      HaveTaskScreenDef,
      async () =>
        new (await import('./shared/have-task.scode')).HaveTaskScreenCode(
          company,
        ),
    ),
    CodeLoader.screen(
      OrderContactScreenDef,
      async () =>
        new (
          await import('./shared/order-contact.scode')
        ).OrderContactScreenCode(company),
    ),
    CodeLoader.screen(
      WorkContactScreenDef,
      async () =>
        new (
          await import('./meet-company/work-contact.scode')
        ).WorkContactScreenCode(company),
    ),
    CodeLoader.screen(
      LeaderScreenDef,
      async () =>
        new (await import('./meet-company/leader.scode')).LeaderScreenCode(
          company,
        ),
    ),
    CodeLoader.screen(
      LobbyScreenDef,
      async () =>
        new (await import('./meet-company/lobby.scode')).LobbyScreenCode(
          company,
        ),
    ),
    CodeLoader.screen(
      HelpScreenDef,
      async () =>
        new (await import('./meet-company/help.scode')).HelpScreenCode(company),
    ),
    CodeLoader.screen(
      TextListScreenDef,
      async () =>
        new (await import('./edit-texts/text-list.scode')).TextListScreenCode(
          company,
        ),
    ),
    CodeLoader.screen(
      TextPartScreenDef,
      async () =>
        new (await import('./edit-texts/text-part.scode')).TextPartScreenCode(
          company,
        ),
    ),
    CodeLoader.screen(
      CompanyRecordScreenDef,
      async () =>
        new (
          await import('./edit-texts/company-record.scode')
        ).CompanyRecordScreenCode(company),
    ),
    // gen:codes
  ]);
