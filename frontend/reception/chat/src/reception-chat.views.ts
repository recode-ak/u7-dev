import { ReceptionUiModuleDef } from '@u7-dev/ui';
import { ChatViews } from 'dmg-ui/chat-ui';
import { AboutCompanyView } from './meet-company/about-company.view';
import { HaveTaskView } from './meet-company/have-task.view';
import { HowWeWorkView } from './meet-company/how-we-work.view';
import { LeaderView } from './meet-company/leader.view';
import { MyRecordView } from './meet-company/my-record.view';
import { WelcomeView } from './meet-company/welcome.view';
import { WorkWithUsView } from './meet-company/work-with-us.view';
// gen:imports

/** Представления модуля `reception` в канале `chat`. */
export const receptionChatViews = ChatViews.of(ReceptionUiModuleDef, [
  WelcomeView,
  AboutCompanyView,
  HaveTaskView,
  WorkWithUsView,
  HowWeWorkView,
  LeaderView,
  MyRecordView,
  // gen:views
]);
