import type { ChatEntryPointSpec } from 'dmg-ui/chat-ui';
import { TELEGRAM_VIA } from 'dmg-ui/tg-bot';

/** Команды бота: «в начало», «На мне» и «Я поручил». */
export const ENTRY_POINTS = [
  { entry: 'start', via: TELEGRAM_VIA.menu, key: 'start' },
  { entry: 'tasks', via: TELEGRAM_VIA.menu, key: 'tasks' },
  { entry: 'authored', via: TELEGRAM_VIA.menu, key: 'authored' },
] as const satisfies readonly ChatEntryPointSpec[];
