import { fact } from '@u7-dev/chat-kit';
import {
  DaySummaryNotificationDef,
  type Deeds,
  SPANS,
  type SummaryBlockers,
} from '@u7-dev/ui';
import type { NotificationDataOf } from 'dmg-ui';
import { type FormattedText, NotificationPresenter } from 'dmg-ui/chat-ui';
import { cut } from '../shared/cut';
import { blockerText } from './blocker-text';
import { deedsMessage, MAX } from './deeds-message';
import { deedsText } from './deeds-text';

/** Меньше от рассказа не оставляем, сколько бы помех ни было. */
const TEXT_MIN = 1000;

const UNREAD = 'Прочитать его сейчас не вышло — открой «Подробнее».';

const blockers = ({ shown, more }: SummaryBlockers): string => {
  if (shown.length === 0 && more === 0) return '';
  const rest = more > 0 ? [`И ещё: ${more}`] : [];
  const lines = [...shown.map(blockerText), ...rest];
  return `\n\nМешает:${lines.length === 1 ? ' ' : '\n'}${lines.join('\n')}`;
};

/** Текст сообщения; итог целиком — на экране, за «Подробнее». */
export const daySummaryText = ({
  day,
  words,
}: NotificationDataOf<typeof DaySummaryNotificationDef>): string => {
  const title = `${SPANS.day.title}: ${day}`;
  if (words === undefined) return `${title}\n${UNREAD}`;
  const tail = blockers(words.blockers);
  const room = Math.max(TEXT_MIN, MAX - title.length - 1 - tail.length);
  return cut(`${title}\n${cut(words.text, room)}${tail}`, MAX);
};

/** То же из дел. */
export const dayDeedsText = (day: string, deeds: Deeds): FormattedText =>
  deedsMessage(deeds, (text, shown, size) => {
    fact(text, SPANS.day.title, day);
    deedsText(text, shown, undefined, { size });
  });

/** «Итог дня» в беседе. */
export const DaySummaryView = NotificationPresenter.for(
  DaySummaryNotificationDef,
  (data) =>
    data.deeds === undefined
      ? daySummaryText(data)
      : dayDeedsText(data.day, data.deeds),
);
