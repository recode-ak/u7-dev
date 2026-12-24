import { ReceptionUiModuleDef } from '@u7-dev/ui';
import { ChatViews } from 'dmg-ui/chat-ui';
import { HaveTaskView } from './meet-company/have-task.view';
import { LeaderView } from './meet-company/leader.view';
import { MyRecordView } from './meet-company/my-record.view';
import { WelcomeView } from './meet-company/welcome.view';
// gen:imports

/** Представления модуля `reception` в канале `chat`. */
export const receptionChatViews = ChatViews.of(ReceptionUiModuleDef, [
  WelcomeView,
  HaveTaskView,
  LeaderView,
  MyRecordView,
  // gen:views
]);
