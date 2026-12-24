import {
  MeetCompanyStoryDef,
  U7DevUiSetDef,
  WelcomeScreenDef,
} from '@u7-dev/ui';
import { UiAppDef } from 'dmg-ui';
import { DIALOG_CHANNEL } from 'dmg-ui/chat-ui';

/** Бот компании: одна сторис знакомства и вход «в начало». */
export const U7DevBotUiAppDef = UiAppDef.define({
  name: 'u7DevBot',
  label: 'Бот компании u7-dev',
  description:
    'Знакомит с компанией в Telegram: узнаёт человека, записывает нового, рассказывает о компании и помогает написать руководителю.',
  set: U7DevUiSetDef,
  channel: DIALOG_CHANNEL,
  stories: [MeetCompanyStoryDef],
  notifications: [],
  entries: {
    start: {
      label: 'В начало',
      description: 'О компании и о том, что о тебе записано',
      address: WelcomeScreenDef.at({}),
    },
  },
});
