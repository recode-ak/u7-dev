import { fact } from '@u7-dev/chat-kit';
import {
  DaySummaryNotificationDef,
  type Deeds,
  type SummaryBlockers,
} from '@u7-dev/ui';
import type { NotificationDataOf } from 'dmg-ui';
import {
  type FormattedText,
  NotificationPresenter,
  TextBuilder,
} from 'dmg-ui/chat-ui';
import { cut } from '../shared/cut';
import { blockerText } from './blocker-text';
import { FULL, type Size } from './company-text';
import { deedsText } from './deeds-text';

/** Сообщение — одно: у Telegram предел 4096 знаков, а приложение пишет до 4000. */
const MAX = 4000;
/** Меньше от рассказа не оставляем, сколько бы помех ни было. */
const TEXT_MIN = 1000;

/** Не влезло — по три имени в состоянии, потом одни числа. */
const SIZES = [
  { names: FULL.names, brief: 200 },
  { names: 3, brief: 60 },
  { names: 0, brief: 0 },
] as const satisfies readonly Size[];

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
  const title = `Итог дня: ${day}`;
  if (words === undefined) return `${title}\n${UNREAD}`;
  const tail = blockers(words.blockers);
  const room = Math.max(TEXT_MIN, MAX - title.length - 1 - tail.length);
  return cut(`${title}\n${cut(words.text, room)}${tail}`, MAX);
};

const fits = (text: FormattedText) =>
  text.reduce((sum, part) => sum + part.text.length, 0) <= MAX;

/** То же из дел; числами не влезло — последние проекты остаются счётом. */
export const dayDeedsText = (day: string, deeds: Deeds): FormattedText => {
  const { projects = [], moreProjects = 0 } = deeds;
  const told = (size: Size, count = projects.length) => {
    const text = new TextBuilder();
    fact(text, 'Итог дня', day);
    const more = moreProjects + projects.length - count;
    const shown = {
      ...deeds,
      projects: projects.slice(0, count),
      ...(more === 0 ? {} : { moreProjects: more }),
    };
    deedsText(text, shown, undefined, size);
    return text.build();
  };
  for (const size of SIZES) {
    const text = told(size);
    if (fits(text)) return text;
  }
  const last = SIZES[2];
  let count = projects.length;
  while (count > 0 && !fits(told(last, count))) count -= 1;
  return told(last, count);
};

/** «Итог дня» в беседе. */
export const DaySummaryView = NotificationPresenter.for(
  DaySummaryNotificationDef,
  (data) =>
    data.deeds === undefined
      ? daySummaryText(data)
      : dayDeedsText(data.day, data.deeds),
);
