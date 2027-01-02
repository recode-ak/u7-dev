import {
  DaySummaryNotificationDef,
  EditTextsStoryDef,
  MeetCompanyStoryDef,
  OpenProjectStoryDef,
  RunProjectsStoryDef,
  SeeProjectsStoryDef,
  U7DevUiSetDef,
  WeekReportNotificationDef,
  WelcomeScreenDef,
} from '@u7-dev/ui';
import { UiAppDef } from 'dmg-ui';
import { DIALOG_CHANNEL } from 'dmg-ui/chat-ui';
import {
  AuthoredTasksScreenDef,
  GiveTaskStoryDef,
  HandleTaskStoryDef,
  MyReportsScreenDef,
  MyTasksScreenDef,
  RecordDoneStoryDef,
  TaskOpenedNotificationDef,
  TaskRefusedNotificationDef,
  TaskSettledNotificationDef,
  ViewAuthoredTasksStoryDef,
  ViewMyTasksStoryDef,
} from 'open-polis/tasks-ui';

/** Бот компании: знакомство, дела, правка текстов руководителем и вход «в начало». */
export const U7DevBotUiAppDef = UiAppDef.define({
  name: 'u7DevBot',
  label: 'Бот компании u7-dev',
  description:
    'Знакомит с компанией в Telegram: узнаёт человека, записывает нового, рассказывает о компании и помогает написать руководителю.',
  set: U7DevUiSetDef,
  channel: DIALOG_CHANNEL,
  stories: [
    MeetCompanyStoryDef,
    EditTextsStoryDef,
    SeeProjectsStoryDef,
    OpenProjectStoryDef,
    RunProjectsStoryDef,
    ViewMyTasksStoryDef,
    HandleTaskStoryDef,
    ViewAuthoredTasksStoryDef,
    GiveTaskStoryDef,
    RecordDoneStoryDef,
  ],
  notifications: [
    TaskOpenedNotificationDef,
    TaskSettledNotificationDef,
    TaskRefusedNotificationDef,
    DaySummaryNotificationDef,
    WeekReportNotificationDef,
  ],
  entries: {
    start: {
      label: 'В начало',
      description: 'Приёмная, дела и помощь',
      address: WelcomeScreenDef.at({}),
    },
    tasks: {
      label: 'На мне',
      description: 'Задачи, которые делать мне',
      address: MyTasksScreenDef.at({}),
    },
    authored: {
      label: 'Я поручил',
      description: 'Задачи, которые я поставил другим',
      address: AuthoredTasksScreenDef.at({}),
    },
    done: {
      label: 'Сделано мной',
      description: 'Что я сделал без поручения',
      address: MyReportsScreenDef.at({}),
    },
  },
});
