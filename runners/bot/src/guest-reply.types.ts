import type { AppUser } from '@u7-dev/kernel';
import type { AppCodeLoaders, Place, UiObserver } from 'dmg-ui';
import type { AppChatViews } from 'dmg-ui/chat-ui';
import type { UiServer } from 'dmg-ui/server';
import type { TelegramMessenger } from 'dmg-ui/tg-bot';

export type GuestReplySpec = {
  readonly server: UiServer<AppUser>;
  readonly codes: AppCodeLoaders;
  readonly views: AppChatViews;
  readonly messenger: TelegramMessenger;
  readonly observer: UiObserver;
  readonly place: Place;
};
