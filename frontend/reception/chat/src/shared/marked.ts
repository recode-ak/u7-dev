import type { TextBuilder } from 'dmg-ui/chat-ui';
import { type MarkedFragment, MarkedText } from 'dmg-ui/text';

/** Номер с плюсом, как его пишут: пробелы, скобки, дефисы. */
const PHONE = /(\+7(?:[ ()-]{0,2}\d){10}|\+\d(?:[ ()-]{0,2}\d){10,14})(?!\d)/;

/** Номер — кодом; в коде и в ссылке он уже нажимается по-своему. */
const withPhones = (fragment: MarkedFragment): readonly MarkedFragment[] => {
  const { text, styles, link } = fragment;
  if (
    link !== undefined ||
    styles.includes('code') ||
    styles.includes('codeBlock')
  ) {
    return [fragment];
  }
  const quote = styles.filter((style) => style === 'quote');
  return text
    .split(PHONE)
    .map(
      (piece, place): MarkedFragment => ({
        text: piece,
        styles: place % 2 === 1 ? ['code', ...quote] : styles,
      }),
    )
    .filter((piece) => piece.text !== '');
};

/**
 * Дописывает текст руководителя с его оформлением, а номер — строчным кодом:
 * в Telegram он копируется нажатием (Нурболат, 2026-12-25).
 */
export const marked = (text: TextBuilder, source: string): TextBuilder =>
  text.marked(MarkedText.write(MarkedText.parse(source).flatMap(withPhones)));
