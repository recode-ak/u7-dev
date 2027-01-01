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

const REST = '\n\nОстальное — на экране, открой «Подробнее».';

/** Заголовок — строка, выделенная целиком: у прочих за подписью есть слова. */
const isTitle = (text: FormattedText, from: number, to: number): boolean => {
  let at = 0;
  return text.every((part) => {
    const start = at;
    at += part.text.length;
    return at <= from || start >= to || part.styles.includes('bold');
  });
};

/**
 * Не влезло и самое короткое: целые строки, сколько поместится. Заголовок, под
 * которым ничего не осталось, — не строка.
 */
const byLines = (text: FormattedText): FormattedText => {
  const plain = text.map((part) => part.text).join('');
  const endOf = (end: number): number => {
    const left = plain.slice(0, end).trimEnd().length;
    const start = plain.lastIndexOf('\n', left - 1) + 1;
    return isTitle(text, start, left) ? endOf(start) : left;
  };
  let left = endOf(plain.lastIndexOf('\n', MAX - REST.length));
  const kept = text.map((part) => {
    const said = part.text.slice(0, left);
    left -= said.length;
    return { ...part, text: said };
  });
  return [
    ...kept.filter((part) => part.text !== ''),
    { text: REST, styles: [] },
  ];
};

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
  const text = told(last, count);
  return fits(text) ? text : byLines(text);
};

/** «Итог дня» в беседе. */
export const DaySummaryView = NotificationPresenter.for(
  DaySummaryNotificationDef,
  (data) =>
    data.deeds === undefined
      ? daySummaryText(data)
      : dayDeedsText(data.day, data.deeds),
);
