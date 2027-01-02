import { cut } from './cut';
import { GOAL_SIGN } from './path-lines';

/** Длиннее — на своей карточке: там имя целиком. */
const NAME = 120;

type Brief = { readonly name: string; readonly words?: string | undefined };

/** Дело и чей ход, если известен, — без номера: своей кнопки у него здесь нет. */
export const briefLine = ({ name, words }: Brief): string =>
  words === undefined ? cut(name, NAME) : `${cut(name, NAME)} · ${words}`;

/** Дело строкой под тем же номером, что на кнопке. */
export const deedLine = (
  deed: Brief & { readonly number: number; readonly group: string },
): string => {
  const sign = deed.group === 'tasks' ? '' : `${GOAL_SIGN} `;
  return `${deed.number}. ${sign}${briefLine(deed)}`;
};
