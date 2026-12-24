import type { TextBuilder } from 'dmg-ui/chat-ui';

/** Пара звёздочек в одной строке; одинокая остаётся звёздочкой. */
const MARKED = /\*([^*\n]+)\*/;

/** Дописывает текст руководителя: слова между *звёздочками* — жирные. */
export const marked = (text: TextBuilder, source: string): TextBuilder => {
  for (const [index, part] of source.split(MARKED).entries()) {
    if (index % 2 === 1) text.bold(part);
    else if (part !== '') text.text(part);
  }
  return text;
};
