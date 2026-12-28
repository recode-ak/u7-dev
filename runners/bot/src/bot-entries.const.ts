import type { ChatEntryPointSpec } from 'dmg-ui/chat-ui';
import { TELEGRAM_VIA } from 'dmg-ui/tg-bot';

/** Команды бота: «в начало» и «Мои задачи». */
export const ENTRY_POINTS = [
  { entry: 'start', via: TELEGRAM_VIA.menu, key: 'start' },
  { entry: 'tasks', via: TELEGRAM_VIA.menu, key: 'tasks' },
] as const satisfies readonly ChatEntryPointSpec[];
