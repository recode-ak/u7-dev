import { fact } from '@u7-dev/chat-kit';
import type { GoalCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';
import { cut } from './cut';
import { countGoals } from './goal-count';
import { GOAL_SIGN } from './path-lines';

type Data = DataOf<typeof GoalCardScreenDef>;
type Deed = NonNullable<Data['deeds']>[number];

const TITLES = {
  goals: 'Цели внутри',
  tasks: 'Задачи',
  closedGoals: 'Закрытые цели внутри',
} as const;
const UNREAD = {
  goals: 'Цели внутри сейчас не открываются, загляни чуть позже.',
  tasks: 'Задачи сейчас не открываются, загляни чуть позже.',
} as const;

/** Длиннее — на своей карточке: там имя целиком. */
const NAME = 120;

const lineOf = ({ group, number, name, words }: Deed) =>
  `${number}. ${group === 'tasks' ? '' : `${GOAL_SIGN} `}${cut(name, NAME)} · ${words}`;

/** Дела внутри цели: списки этой страницы, счёт и что не прочиталось. */
export const goalInside = (
  text: TextBuilder,
  { deeds = [], tasks, unread = [], goal }: Data,
) => {
  const section = (group: Deed['group']) => {
    const shown = deeds.filter((deed) => deed.group === group);
    if (shown.length === 0) return false;
    text.paragraph().bold(TITLES[group]);
    for (const deed of shown) text.line().text(lineOf(deed));
    return true;
  };
  section('goals');
  const listed = section('tasks');
  if (tasks !== undefined) {
    const { done, total } = tasks;
    fact(
      listed ? text.line() : text.paragraph(),
      'Сделано задач',
      `${done} из ${total}`,
    );
  }
  section('closedGoals');
  if (goal?.goals !== undefined) countGoals(text, goal.goals);
  for (const what of unread) text.paragraph().text(UNREAD[what]);
};
