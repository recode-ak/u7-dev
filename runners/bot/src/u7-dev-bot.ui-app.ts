import {
  EditTextsStoryDef,
  MeetCompanyStoryDef,
  RunProjectsStoryDef,
  SeeProjectsStoryDef,
  U7DevUiSetDef,
  WelcomeScreenDef,
} from '@u7-dev/ui';
import { UiAppDef } from 'dmg-ui';
import { DIALOG_CHANNEL } from 'dmg-ui/chat-ui';

/** Бот компании: знакомство, проекты, правка текстов руководителем и вход «в начало». */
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
    RunProjectsStoryDef,
  ],
  notifications: [],
  entries: {
    start: {
      label: 'В начало',
      description: 'Приёмная, проекты и помощь',
      address: WelcomeScreenDef.at({}),
    },
  },
});
