import { cut } from './cut';
import { GOAL_SIGN } from './path-lines';

/** Длиннее — на своей карточке: там имя целиком. */
const NAME = 120;

type Brief = { readonly name: string; readonly words?: string | undefined };

/** Дело и чей ход, если известен, — без номера: своей кнопки у него здесь нет. */
export const briefLine = ({ name, words }: Brief): string =>
  words === undefined ? cut(name, NAME) : `${cut(name, NAME)} · ${words}`;

/** Дело строкой, как на кнопке: номер в плане есть только у цели. */
export const deedLine = (
  deed: Brief & { readonly number?: number | undefined },
): string => {
  const start =
    deed.number === undefined ? '–' : `${deed.number}. ${GOAL_SIGN}`;
  return `${start} ${briefLine(deed)}`;
};

/** Дело в списке, где плана нет: цели из разных мест, и номера спорили бы. */
export const pointLine = (deed: Brief, isGoal: boolean): string =>
  `• ${isGoal ? `${GOAL_SIGN} ` : ''}${briefLine(deed)}`;
