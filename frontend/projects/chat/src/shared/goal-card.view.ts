import { fact, NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import { GoalCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { countGoals } from './goal-count';

type Data = DataOf<typeof GoalCardScreenDef>;
type Goal = NonNullable<Data['goal']>;

const SILENT = 'Цели сейчас не открываются, загляни чуть позже.';
const NONE = 'Целей внутри пока нет.';

const STEPS = {
  next: 'Впереди',
  started: 'В работе',
  submitted: 'Сдана, ждёт приёмки',
  accepted: 'Принята',
  done: 'Сделана',
} as const;

/** Остановлена: «в работе» и «впереди» уже неправда. */
const LEFT = {
  ...STEPS,
  next: 'Остановлена, не начата',
  started: 'Остановлена, не закончена',
  submitted: 'Остановлена, сдана, но не принята',
} as const;

const about = (goal: Goal, outer: Data['outer']) => {
  const { state, step, due, manager, managerLeft, goals } = goal;
  const agentFor =
    goal.agentFor ?? (goal.agentForUnknown && 'имя не открывается');
  const text = new TextBuilder()
    .bold(`${goal.number}. ${goal.name}`)
    .line()
    .text((state === 'stopped' ? LEFT : STEPS)[step]);
  if (outer !== undefined) fact(text.line(), 'Внутри цели', outer.name);
  if (due !== undefined && state === 'open') fact(text.line(), 'Срок', due);
  if (manager !== undefined) {
    const left = managerLeft ? ', уже не в компании' : '';
    fact(text.line(), 'Ведёт', `${manager}${left}`);
  }
  if (agentFor !== undefined) {
    fact(text.line(), 'Сдал', `агент по поручению — ${agentFor}`);
  }
  const said = (label: string, what: string | undefined) => {
    if (what !== undefined) text.paragraph().bold(label).line().text(what);
  };
  said('Обещали', goal.result);
  said('Как проверить', goal.check);
  said('Готово', goal.ready);
  said('Где посмотреть', goal.where);
  const again = state === 'open' && step === 'started';
  said(again ? 'Что доделать' : 'Просили доделать', goal.remark);
  said('Слова приёмки', goal.words);
  if (goal.acceptedFor !== undefined) {
    fact(text.line(), 'Приняли со слов', goal.acceptedFor);
  }
  said('Чем кончилось', goal.outcome);
  said('Почему остановили', goal.reason);
  if (goals !== undefined) countGoals(text, goals);
  return text.build();
};

/** Карточка цели в беседе. */
export const GoalCardView = ScreenPresenter.of(GoalCardScreenDef, {
  render: ({ data }, kit) => {
    const { options } = ViewRows.of(kit.options)
      .join('decide', ['accept', 'acceptOrdered', 'giveBack'])
      .join('turn', ['previous', 'next'])
      .join('more', ['list', 'options'])
      .join('depth', ['inside', 'outer']);
    if (data?.total === undefined) return kit.message(SILENT);
    if (data.goal === undefined) return kit.message(NONE);
    return whole(kit, about(data.goal, data.outer), options, NOTE_ROOM);
  },
});
