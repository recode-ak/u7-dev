import { UiModuleDef } from 'dmg-ui';
import { DiscussOrderStoryDef } from './discuss-order/discuss-order.story';
import { CompanyRecordScreenDef } from './edit-texts/company-record.screen';
import { EditTextsStoryDef } from './edit-texts/edit-texts.story';
import { TextListScreenDef } from './edit-texts/text-list.screen';
import { TextPartScreenDef } from './edit-texts/text-part.screen';
import { AboutCompanyScreenDef } from './meet-company/about-company.screen';
import { HelpScreenDef } from './meet-company/help.screen';
import { HowWeWorkScreenDef } from './meet-company/how-we-work.screen';
import { LeaderScreenDef } from './meet-company/leader.screen';
import { LobbyScreenDef } from './meet-company/lobby.screen';
import { MeetCompanyStoryDef } from './meet-company/meet-company.story';
import { WelcomeScreenDef } from './meet-company/welcome.screen';
import { WorkContactScreenDef } from './meet-company/work-contact.screen';
import { WorkWithUsScreenDef } from './meet-company/work-with-us.screen';
import { HaveTaskScreenDef } from './shared/have-task.screen';
import { OrderContactScreenDef } from './shared/order-contact.screen';
// gen:imports

/**
 * Раздел «Приёмная»: с чего начинается знакомство с компанией. Тексты
 * хранит модуль `company`, людей и компанию — внешние модули.
 */
export const ReceptionUiModuleDef = UiModuleDef.define({
  name: 'reception',
  label: 'Приёмная',
  description: 'Встречает человека: рассказывает о компании и даёт контакты.',
  screens: [
    WelcomeScreenDef,
    LobbyScreenDef,
    AboutCompanyScreenDef,
    HaveTaskScreenDef,
    WorkWithUsScreenDef,
    HowWeWorkScreenDef,
    LeaderScreenDef,
    OrderContactScreenDef,
    WorkContactScreenDef,
    HelpScreenDef,
    TextListScreenDef,
    TextPartScreenDef,
    CompanyRecordScreenDef,
    // gen:screens
  ],
  stories: [
    MeetCompanyStoryDef,
    DiscussOrderStoryDef,
    EditTextsStoryDef,
    // gen:stories
  ],
  notifications: [
    // gen:notifications
  ],
  sockets: [
    // gen:sockets
  ],
  plugs: [
    // gen:plugs
  ],
});
