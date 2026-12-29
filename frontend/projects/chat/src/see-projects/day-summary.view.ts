import { DaySummaryNotificationDef, type SummaryBlockers } from '@u7-dev/ui';
import type { NotificationDataOf } from 'dmg-ui';
import { NotificationPresenter } from 'dmg-ui/chat-ui';
import { blockerText } from './blocker-text';

/** Сообщение — одно: у Telegram предел 4096 знаков, а приложение пишет до 4000. */
const MAX = 4000;
/** Меньше от рассказа не оставляем, сколько бы помех ни было. */
const TEXT_MIN = 1000;

const UNREAD = 'Прочитать его сейчас не вышло — открой «Подробнее».';

const blockers = ({ shown, more }: SummaryBlockers): string => {
  if (shown.length === 0 && more === 0) return '';
  const rest = more > 0 ? [`И ещё: ${more}`] : [];
  const lines = [...shown.map(blockerText), ...rest];
  return `\n\nМешает:${lines.length === 1 ? ' ' : '\n'}${lines.join('\n')}`;
};

const cut = (text: string, room: number): string =>
  text.length > room ? `${text.slice(0, room - 1).trimEnd()}…` : text;

/** Текст сообщения; итог целиком — на экране, за «Подробнее». */
export const daySummaryText = ({
  day,
  words,
}: NotificationDataOf<typeof DaySummaryNotificationDef>): string => {
  const title = `Итог дня: ${day}`;
  if (words === undefined) return `${title}\n${UNREAD}`;
  const tail = blockers(words.blockers);
  const room = Math.max(TEXT_MIN, MAX - title.length - 1 - tail.length);
  return cut(`${title}\n${cut(words.text, room)}${tail}`, MAX);
};

/** «Итог дня» в беседе. */
export const DaySummaryView = NotificationPresenter.for(
  DaySummaryNotificationDef,
  daySummaryText,
);
