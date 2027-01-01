import type { Deeds } from '@u7-dev/ui';
import { type FormattedText, TextBuilder } from 'dmg-ui/chat-ui';
import { FULL, type Size } from './company-text';

// Итог из дел одним сообщением — о дне и о неделе: не влезло — короче, но у
// каждого показанного проекта остаются имя и число помех.

/** Сообщение — одно: у Telegram предел 4096 знаков, а приложение пишет до 4000. */
export const MAX = 4000;

/** Ещё — слова о самой компании и помехи прошлых недель: их знает неделя. */
type MessageSize = Size & { readonly text: number; readonly carried: number };
/** Не влезло — по три имени в состоянии, потом одни числа. */
const NUMBERS: MessageSize = { names: 0, brief: 0, text: 200, carried: 0 };
const SIZES: readonly MessageSize[] = [
  { names: FULL.names, brief: 200, text: 1500, carried: FULL.names },
  { names: 3, brief: 60, text: 400, carried: 3 },
  NUMBERS,
];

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

/** Числами не влезло — последние проекты остаются счётом. */
export const deedsMessage = (
  deeds: Deeds,
  write: (text: TextBuilder, deeds: Deeds, size: MessageSize) => void,
): FormattedText => {
  const { projects = [], moreProjects = 0, ...own } = deeds;
  const told = (size: MessageSize, count = projects.length) => {
    const text = new TextBuilder();
    const more = moreProjects + projects.length - count;
    write(
      text,
      {
        ...own,
        // Пустого списка не даём: о пришедшем без дел так и скажут.
        ...(count === 0 ? {} : { projects: projects.slice(0, count) }),
        ...(more === 0 ? {} : { moreProjects: more }),
      },
      size,
    );
    return text.build();
  };
  for (const size of SIZES) {
    const text = told(size);
    if (fits(text)) return text;
  }
  let count = projects.length;
  while (count > 0 && !fits(told(NUMBERS, count))) count -= 1;
  const text = told(NUMBERS, count);
  return fits(text) ? text : byLines(text);
};
