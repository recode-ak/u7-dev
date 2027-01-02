import { fact, NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import { GoalCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { goalInside } from './goal-inside';
import { GOAL_SIGN, pathLines } from './path-lines';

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

/** Ждёт решения читателя — так и сказано. */
const YOURS = 'Сдана, ждёт твоей приёмки';

const about = (goal: Goal, data: Data) => {
  const { state, step, due, manager, managerLeft, yours } = goal;
  const agentFor =
    goal.agentFor ?? (goal.agentForUnknown && 'имя не открывается');
  const text = pathLines(new TextBuilder(), data.path)
    .bold(`${GOAL_SIGN} ${goal.number}. ${goal.name}`)
    .line()
    .text(yours ? YOURS : (state === 'stopped' ? LEFT : STEPS)[step]);
  if (due !== undefined && state === 'open') fact(text.line(), 'Срок', due);
  if (manager !== undefined) {
    const left = managerLeft ? ', уже не в компании' : '';
    fact(text.line(), 'Ведёт', `${manager}${left}`);
  }
  if (agentFor !== undefined) {
    fact(text.line(), 'Сдал', `агент по поручению — ${agentFor}`);
  }
  goalInside(text, data);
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
  return text.build();
};

/** Карточка цели в беседе. */
export const GoalCardView = ScreenPresenter.of(GoalCardScreenDef, {
  render: ({ data }, kit) => {
    const { options } = ViewRows.of(kit.options)
      .join('decide', ['accept', 'acceptOrdered', 'giveBack'])
      .join('pages', ['first', 'more'])
      .join('about', ['list', 'history'])
      .join('up', ['toGoal', 'toProject', 'all']);
    if (data?.total === undefined) return kit.message(SILENT, options);
    if (data.goal === undefined) return kit.message(NONE, options);
    return whole(kit, about(data.goal, data), options, NOTE_ROOM);
  },
});
