import { cut } from './cut';
import { GOAL_SIGN, TASK_SIGN } from './path-lines';

/** Длиннее — на своей карточке: там имя целиком. */
const NAME = 120;

type Brief = { readonly name: string; readonly words?: string | undefined };

/** Дело и чей ход, если известен. */
export const briefLine = ({ name, words }: Brief): string =>
  words === undefined ? cut(name, NAME) : `${cut(name, NAME)} · ${words}`;

/** Дело в списке, где плана нет: цели из разных мест, и номера спорили бы. */
export const pointLine = (deed: Brief, isGoal: boolean): string =>
  `• ${isGoal ? GOAL_SIGN : TASK_SIGN} ${briefLine(deed)}`;
