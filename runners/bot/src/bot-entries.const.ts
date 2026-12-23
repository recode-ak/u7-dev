import type { ChatEntryPointSpec } from 'dmg-ui/chat-ui';
import { TELEGRAM_VIA } from 'dmg-ui/tg-bot';

/** Команды бота: одна, «в начало». */
export const ENTRY_POINTS = [
  { entry: 'start', via: TELEGRAM_VIA.menu, key: 'start' },
] as const satisfies readonly ChatEntryPointSpec[];
