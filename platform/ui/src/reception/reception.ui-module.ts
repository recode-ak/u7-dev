import { UiModuleDef } from 'dmg-ui';
import { HaveTaskScreenDef } from './meet-company/have-task.screen';
import { LeaderScreenDef } from './meet-company/leader.screen';
import { MeetCompanyStoryDef } from './meet-company/meet-company.story';
import { MyRecordScreenDef } from './meet-company/my-record.screen';
import { WelcomeScreenDef } from './meet-company/welcome.screen';
// gen:imports

/**
 * Раздел «Приём»: с чего начинается знакомство с компанией. Своих записей нет —
 * экраны читают операции внешних модулей.
 */
export const ReceptionUiModuleDef = UiModuleDef.define({
  name: 'reception',
  label: 'Приём',
  description:
    'Встречает человека: рассказывает о компании и показывает, что о нём записано.',
  screens: [
    WelcomeScreenDef,
    HaveTaskScreenDef,
    LeaderScreenDef,
    MyRecordScreenDef,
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
