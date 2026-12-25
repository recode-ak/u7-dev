import type { TextBuilder } from 'dmg-ui/chat-ui';

/** Пара звёздочек в одной строке; одинокая остаётся звёздочкой. */
const MARKED = /\*([^*\n]+)\*/;
/** Номер с плюсом, как его пишут: пробелы, скобки, дефисы. */
const PHONE = /(\+7(?:[ ()-]{0,2}\d){10}|\+\d(?:[ ()-]{0,2}\d){10,14})(?!\d)/;

/**
 * Дописывает текст руководителя: слова между *звёздочками* — жирные, номер —
 * строчным кодом: в Telegram он копируется нажатием (Нурболат, 2026-12-25).
 */
export const marked = (text: TextBuilder, source: string): TextBuilder => {
  for (const [index, part] of source.split(MARKED).entries()) {
    for (const [place, piece] of part.split(PHONE).entries()) {
      if (piece === '') continue;
      if (place % 2 === 1) text.code(piece);
      else if (index % 2 === 1) text.bold(piece);
      else text.text(piece);
    }
  }
  return text;
};
