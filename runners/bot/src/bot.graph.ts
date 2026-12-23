import { U7DevUiSetDef } from '@u7-dev/ui';
import type { GraphApp } from 'dmg-core/graph';
import { ChatGraphProvider } from 'dmg-ui/chat-ui';
import { UiGraphProvider } from 'dmg-ui/graph';
import { TELEGRAM_CAPABILITIES, TelegramGraphProvider } from 'dmg-ui/tg-bot';
import { ENTRY_POINTS } from './bot-entries.const';
import { U7DevBotUiAppDef } from './u7-dev-bot.ui-app';

/** Поставщики графа от UI бота: набор и приложение, беседа, меню Telegram. */
export const BotGraph = {
  providers: [
    new UiGraphProvider({
      set: U7DevUiSetDef,
      apps: [U7DevBotUiAppDef],
      channels: [{ name: 'chat' }],
    }),
    new ChatGraphProvider({
      apps: [
        {
          app: U7DevBotUiAppDef,
          capabilities: TELEGRAM_CAPABILITIES,
          entryPoints: ENTRY_POINTS,
        },
      ],
    }),
    new TelegramGraphProvider(),
  ],
} satisfies Pick<GraphApp, 'providers'>;
