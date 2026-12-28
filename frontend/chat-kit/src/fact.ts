import type { TextBuilder } from 'dmg-ui/chat-ui';

/** Строка «**Подпись:** значение»: подпись — жирным, во всём боте одинаково. */
export const fact = (
  text: TextBuilder,
  label: string,
  value: string | number,
): TextBuilder => text.bold(`${label}:`).text(` ${value}`);
