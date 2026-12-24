import { ReceptionUiModuleDef } from '@u7-dev/ui';
import { ChatViews } from 'dmg-ui/chat-ui';
import { TextListView } from './edit-texts/text-list.view';
import { TextPartView } from './edit-texts/text-part.view';
import { AboutCompanyView } from './meet-company/about-company.view';
import { HaveTaskView } from './meet-company/have-task.view';
import { HelpView } from './meet-company/help.view';
import { HowWeWorkView } from './meet-company/how-we-work.view';
import { LeaderView } from './meet-company/leader.view';
import { LobbyView } from './meet-company/lobby.view';
import { WelcomeView } from './meet-company/welcome.view';
import { WorkWithUsView } from './meet-company/work-with-us.view';
// gen:imports

/** Представления модуля `reception` в канале `chat`. */
export const receptionChatViews = ChatViews.of(ReceptionUiModuleDef, [
  WelcomeView,
  LobbyView,
  AboutCompanyView,
  HaveTaskView,
  WorkWithUsView,
  HowWeWorkView,
  LeaderView,
  HelpView,
  TextListView,
  TextPartView,
  // gen:views
]);
