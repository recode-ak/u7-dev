import {
  EditTextsStoryDef,
  MeetCompanyStoryDef,
  U7DevUiSetDef,
  WelcomeScreenDef,
} from '@u7-dev/ui';
import { UiAppDef } from 'dmg-ui';
import { DIALOG_CHANNEL } from 'dmg-ui/chat-ui';

/** Бот компании: знакомство, правка текстов руководителем и вход «в начало». */
export const U7DevBotUiAppDef = UiAppDef.define({
  name: 'u7DevBot',
  label: 'Бот компании u7-dev',
  description:
    'Знакомит с компанией в Telegram: узнаёт человека, записывает нового, рассказывает о компании и помогает написать руководителю.',
  set: U7DevUiSetDef,
  channel: DIALOG_CHANNEL,
  stories: [MeetCompanyStoryDef, EditTextsStoryDef],
  notifications: [],
  entries: {
    start: {
      label: 'В начало',
      description: 'Приёмная и помощь',
      address: WelcomeScreenDef.at({}),
    },
  },
});
