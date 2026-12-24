import { UiModuleDef } from 'dmg-ui';
import { AboutCompanyScreenDef } from './meet-company/about-company.screen';
import { HaveTaskScreenDef } from './meet-company/have-task.screen';
import { HelpScreenDef } from './meet-company/help.screen';
import { HowWeWorkScreenDef } from './meet-company/how-we-work.screen';
import { LeaderScreenDef } from './meet-company/leader.screen';
import { LobbyScreenDef } from './meet-company/lobby.screen';
import { MeetCompanyStoryDef } from './meet-company/meet-company.story';
import { WelcomeScreenDef } from './meet-company/welcome.screen';
import { WorkWithUsScreenDef } from './meet-company/work-with-us.screen';
// gen:imports

/**
 * Раздел «Приёмная»: с чего начинается знакомство с компанией. Своих записей нет —
 * экраны читают операции внешних модулей.
 */
export const ReceptionUiModuleDef = UiModuleDef.define({
  name: 'reception',
  label: 'Приёмная',
  description:
    'Встречает человека: рассказывает о компании и помогает написать руководителю.',
  screens: [
    WelcomeScreenDef,
    LobbyScreenDef,
    AboutCompanyScreenDef,
    HaveTaskScreenDef,
    WorkWithUsScreenDef,
    HowWeWorkScreenDef,
    LeaderScreenDef,
    HelpScreenDef,
    // gen:screens
  ],
  stories: [
    MeetCompanyStoryDef,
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
